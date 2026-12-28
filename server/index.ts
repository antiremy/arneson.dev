import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Post } from "../src/data/posts.ts";
import { MISSING_POST_PATH, renderSite } from "../src/entry-server.tsx";
import { blogImagePath, handlePostsApi, startPosts } from "./posts.ts";
import { getRequestLocation, getSimplifiedWeatherData } from "./weather.ts";

// The build writes this bundle to dist/server, with the template its pages are
// rendered into, and the prerendered site to dist/client; the runtime image
// keeps the same layout.
const STATIC_DIR = fileURLToPath(new URL("../client/", import.meta.url));
const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? "0.0.0.0";

const REVALIDATE = "public, max-age=0, must-revalidate";
const IMMUTABLE = "public, max-age=31536000, immutable";

const CONTENT_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".ttf": "font/ttf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".eot": "application/vnd.ms-fontobject",
};

// Applied to every response. The analytics origin serves Umami's tracker and
// session recorder; the recorder posts from a blob: worker. The cloudflareinsights
// origins are for the beacon Cloudflare injects at the edge. style-src-attr
// allows the style="" attributes React prerenders (see ui/timeline.tsx).
const SECURITY_HEADERS: Record<string, string> = {
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self' https://analytics.remy.lol https://static.cloudflareinsights.com",
    "connect-src 'self' https://analytics.remy.lol https://cloudflareinsights.com",
    "worker-src blob:",
    "style-src 'self'",
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join("; "),
  "Cross-Origin-Opener-Policy": "same-origin",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
};

interface StaticFile {
  path: string;
  size: number;
  etag: string;
}

interface Page {
  type: string;
  body: Buffer;
  etag: string;
}

// The site rendered with the current posts, by address. Empty while there are
// none, which is what the prerendered files in STATIC_DIR are for.
let pages = new Map<string, Page>();

async function renderPages(posts: Post[]) {
  const next = new Map<string, Page>();
  if (posts.length > 0) {
    const template = await readFile(
      new URL("template.html", import.meta.url),
      "utf8",
    );
    for (const { path, file, body } of await renderSite(template, posts)) {
      const hash = createHash("sha256").update(body).digest("base64url");
      next.set(path, {
        type: CONTENT_TYPES[extname(file)],
        body: Buffer.from(body),
        etag: `W/"${hash.slice(0, 22)}"`,
      });
    }
  }
  pages = next;
}

function sendPage(
  req: IncomingMessage,
  res: ServerResponse,
  page: Page,
  status: number,
) {
  res.setHeader("Content-Type", page.type);
  res.setHeader("Cache-Control", REVALIDATE);
  res.setHeader("ETag", page.etag);

  if (status === 200 && req.headers["if-none-match"] === page.etag) {
    res.writeHead(304).end();
    return;
  }

  res.writeHead(status, { "Content-Length": page.body.length });
  res.end(req.method === "HEAD" ? undefined : page.body);
}

async function statFile(path: string): Promise<StaticFile | null> {
  try {
    const stats = await stat(path);
    if (!stats.isFile()) return null;
    return {
      path,
      size: stats.size,
      etag: `W/"${stats.size.toString(16)}-${stats.mtimeMs.toString(16)}"`,
    };
  } catch {
    return null;
  }
}

async function findFile(pathname: string): Promise<StaticFile | null> {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (decoded.includes("\0")) {
    return null;
  }

  // Prerendered routes live at <route>/index.html, so /monitr resolves to
  // monitr/index.html the same way / resolves to index.html.
  for (const candidate of [decoded, join(decoded, "index.html")]) {
    // join() normalizes away any ../ segments; anything that still lands
    // outside the static root (which ends in a separator) is rejected.
    const path = join(STATIC_DIR, candidate);
    if (!path.startsWith(STATIC_DIR)) {
      return null;
    }

    const file = await statFile(path);
    if (file) return file;
  }

  return null;
}

function sendFile(
  req: IncomingMessage,
  res: ServerResponse,
  file: StaticFile,
  status: number,
  cacheControl: string,
) {
  res.setHeader(
    "Content-Type",
    CONTENT_TYPES[extname(file.path)] ?? "application/octet-stream",
  );
  res.setHeader("Cache-Control", cacheControl);
  res.setHeader("ETag", file.etag);

  if (status === 200 && req.headers["if-none-match"] === file.etag) {
    res.writeHead(304).end();
    return;
  }

  res.setHeader("Content-Length", file.size);
  res.writeHead(status);
  if (req.method === "HEAD") {
    res.end();
    return;
  }

  createReadStream(file.path)
    .on("error", (e) => {
      console.error(e);
      res.destroy();
    })
    .pipe(res);
}

async function handleWeather(req: IncomingMessage, res: ServerResponse) {
  const weather = await getSimplifiedWeatherData(
    getRequestLocation(req.headers),
  );
  const body = JSON.stringify(weather);

  res.writeHead(200, {
    "Content-Type": CONTENT_TYPES[".json"],
    "Content-Length": Buffer.byteLength(body),
    // The response is specific to the visitor's location.
    "Cache-Control": "private, no-store",
  });
  res.end(req.method === "HEAD" ? undefined : body);
}

async function handle(req: IncomingMessage, res: ServerResponse) {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    res.setHeader(name, value);
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  const url = new URL(req.url ?? "/", "http://localhost");
  const { pathname } = url;

  if (pathname === "/api/weather") {
    await handleWeather(req, res);
    return;
  }

  if (handlePostsApi(pathname, req, res)) {
    return;
  }

  // Match Next's canonical URLs by redirecting /monitr/ to /monitr. Leading
  // slashes are collapsed so //example.com/ can't become an off-site redirect.
  if (pathname.length > 1 && pathname.endsWith("/")) {
    const target = "/" + pathname.replace(/^\/+|\/+$/g, "");
    res.writeHead(308, { Location: target + url.search }).end();
    return;
  }

  const page = pages.get(pathname);
  if (page && pathname !== MISSING_POST_PATH) {
    sendPage(req, res, page, 200);
    return;
  }

  const imagePath = blogImagePath(pathname);
  const file = imagePath ? await statFile(imagePath) : await findFile(pathname);
  if (file) {
    // Everything under /assets (Vite) and /blog-images (server/posts.ts) is
    // named by content hash, so those never change.
    const hashed = imagePath || pathname.startsWith("/assets/");
    sendFile(req, res, file, 200, hashed ? IMMUTABLE : REVALIDATE);
    return;
  }

  const notFoundPath = /^\/writing\/[^/]+$/.test(pathname)
    ? MISSING_POST_PATH
    : "/404";
  const notFoundPage = pages.get(notFoundPath);
  if (notFoundPage) {
    sendPage(req, res, notFoundPage, 404);
    return;
  }
  const notFound = await findFile(`${notFoundPath}.html`);
  if (notFound) {
    sendFile(req, res, notFound, 404, REVALIDATE);
    return;
  }
  res.writeHead(404).end();
}

const server = createServer((req, res) => {
  handle(req, res).catch((e) => {
    console.error(e);
    if (!res.headersSent) {
      res.writeHead(500);
    }
    res.end();
  });
});

await startPosts(renderPages);

server.listen(PORT, HOST, () => {
  console.log(`Listening on http://${HOST}:${PORT}`);
});

// Docker sends SIGTERM on stop; finish in-flight requests rather than waiting
// out the 10 second kill timeout.
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    server.closeIdleConnections();
    setTimeout(() => process.exit(0), 5000).unref();
  });
}
