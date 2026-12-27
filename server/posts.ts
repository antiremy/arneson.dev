import { createHash } from "node:crypto";
import {
  access,
  constants,
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";
import type { Post } from "../src/data/posts.ts";

// Reads the blog from Ghost's Content API every minute. The posts are held in
// memory, and a copy is kept in DATA_DIR with the images they use, so visitors
// never wait on Ghost and a restart doesn't need it.

const CHECK_INTERVAL_MS = 60_000;
const TIMEOUT_MS = 15_000;
// How long a start with no saved copy waits for the first posts.
const FIRST_LOAD_MS = 10_000;

const IMAGE_EXTENSIONS: Record<string, string> = {
  "image/avif": ".avif",
  "image/gif": ".gif",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/svg+xml": ".svg",
  "image/webp": ".webp",
};

interface GhostPost {
  slug: string;
  title: string;
  html: string | null;
  custom_excerpt: string | null;
  excerpt: string | null;
  published_at: string;
  updated_at: string;
}

interface Saved {
  posts: Post[];
  // Image address in Ghost -> file name in DATA_DIR/images.
  images: Record<string, string>;
}

let ghostUrl: string;
let imageDir: string;
let savedFile: string;
let saved: Saved = { posts: [], images: {} };
// Whether `saved` still has to reach the disk.
let unsaved = false;
// Ghost's answer as of the last complete update; unchanged means no work.
let lastSource: string | undefined;

async function fetchSource(key: string): Promise<GhostPost[]> {
  const posts: GhostPost[] = [];
  for (let page: number | null = 1; page;) {
    const url = new URL(`${ghostUrl}/ghost/api/content/posts/`);
    url.search = new URLSearchParams({
      key,
      filter: "visibility:public",
      order: "published_at desc",
      limit: "100",
      page: String(page),
    }).toString();

    const res = await fetch(url, {
      headers: { "Accept-Version": "v5.0" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      // The URL holds the key, so it is kept out of the message.
      throw new Error(`Ghost replied ${res.status} to page ${page} of posts`);
    }

    const body = await res.json();
    // Only what the site uses, so nothing else counts as a change.
    for (const post of body.posts as GhostPost[]) {
      posts.push({
        slug: post.slug,
        title: post.title,
        html: post.html,
        custom_excerpt: post.custom_excerpt,
        excerpt: post.excerpt,
        published_at: post.published_at,
        updated_at: post.updated_at,
      });
    }
    page = body.meta.pagination.next;
  }
  return posts;
}

// Named by content hash, so browsers can cache them forever.
async function downloadImage(src: string): Promise<string> {
  const known = saved.images[src];
  if (known) {
    try {
      await access(join(imageDir, known));
      return known;
    } catch {
      // Gone from disk; fetch it again.
    }
  }

  const url = new URL(src, ghostUrl);
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`it replied ${res.status}`);

  const type = res.headers.get("content-type")?.split(";")[0] ?? "";
  const fromPath = extname(url.pathname).toLowerCase().replace("jpeg", "jpg");
  const extension =
    IMAGE_EXTENSIONS[type] ??
    Object.values(IMAGE_EXTENSIONS).find((known) => known === fromPath);
  if (!extension) throw new Error(`it is ${type || "of no known type"}`);

  const bytes = Buffer.from(await res.arrayBuffer());
  const hash = createHash("sha256").update(bytes).digest("hex");
  const name = `${hash.slice(0, 16)}${extension}`;
  await writeFile(join(imageDir, name), bytes);
  return name;
}

async function prepareHtml(
  post: GhostPost,
  slugs: Set<string>,
  images: Record<string, string>,
  problems: string[],
): Promise<string> {
  let html = post.html ?? "";

  for (const tag of new Set(html.match(/<img\b[^>]*>/gi) ?? [])) {
    const src = tag.match(/\ssrc="([^"]+)"/i)?.[1].replaceAll("&amp;", "&");
    if (!src || src.startsWith("data:")) continue;
    try {
      images[src] ??= await downloadImage(src);
    } catch (e) {
      // The rest of the post is still worth showing.
      problems.push(`image ${src} in "${post.title}": ${reason(e)}`);
      continue;
    }
    // srcset points at Ghost's resized copies, which aren't downloaded.
    const local = tag
      .replace(/\s(?:srcset|sizes)="[^"]*"/gi, "")
      .replace(/\ssrc="[^"]+"/i, () => ` src="/blog-images/${images[src]}"`);
    html = html.replaceAll(tag, () => local);
  }

  // Links between posts should stay on this site.
  html = html.replace(/\shref="([^"]+)"/gi, (match, href: string) => {
    if (!href.startsWith(`${ghostUrl}/`)) return match;
    const [, slug, rest] =
      href.slice(ghostUrl.length).match(/^\/([^/?#]+)\/?(#.*)?$/) ?? [];
    return slugs.has(slug) ? ` href="/writing/${slug}${rest ?? ""}"` : match;
  });

  // Ghost opens its toggle cards with a script; <details> needs none.
  html = html.replace(
    /<div class="kg-card kg-toggle-card"[^>]*>\s*<div class="kg-toggle-heading">\s*<h4[^>]*>([\s\S]*?)<\/h4>[\s\S]*?<div class="kg-toggle-content">([\s\S]*?)<\/div>\s*<\/div>/g,
    (_, heading, content) =>
      `<details class="kg-toggle-card"><summary>${heading}</summary>${content}</details>`,
  );

  const blocked = html.match(/<(?:iframe|script|video|audio)\b/gi);
  if (blocked) {
    console.warn(
      `"${post.title}" uses ${[...new Set(blocked)].join(", ")}, which the Content-Security-Policy in server/index.ts blocks`,
    );
  }

  return html;
}

function reason(e: unknown): string {
  if (!(e instanceof Error)) return String(e);
  return e.cause instanceof Error
    ? `${e.message} (${e.cause.message})`
    : e.message;
}

async function save(next: Saved) {
  // Renamed into place, so a crash can't leave half a file.
  await writeFile(`${savedFile}.tmp`, JSON.stringify(next));
  await rename(`${savedFile}.tmp`, savedFile);

  const used = new Set(Object.values(next.images));
  for (const name of await readdir(imageDir)) {
    if (!used.has(name)) await rm(join(imageDir, name), { force: true });
  }
}

type OnChange = (posts: Post[]) => void | Promise<void>;

async function update(key: string, onChange: OnChange) {
  const source = await fetchSource(key);
  const fingerprint = JSON.stringify(source);
  if (fingerprint === lastSource) return;

  const slugs = new Set(source.map((post) => post.slug));
  const images: Record<string, string> = {};
  const problems: string[] = [];
  const posts: Post[] = [];
  for (const post of source) {
    posts.push({
      slug: post.slug,
      title: post.title,
      excerpt: post.custom_excerpt ?? post.excerpt ?? "",
      publishedAt: post.published_at,
      updatedAt: post.updated_at,
      html: await prepareHtml(post, slugs, images, problems),
    });
  }

  if (JSON.stringify(posts) !== JSON.stringify(saved.posts)) {
    // First, so posts that can't be rendered never replace ones that can.
    await onChange(posts);
    saved = { posts, images };
    console.log(`Posts updated: ${posts.length} published`);
    unsaved = true;
  }
  if (unsaved) {
    await save(saved);
    unsaved = false;
  }

  // Leaves lastSource alone, so the next check tries again.
  if (problems.length > 0) {
    throw new Error(`Couldn't copy ${problems.join("; ")}`);
  }
  lastSource = fingerprint;
}

async function prepareDataDir(dir: string): Promise<string> {
  try {
    await mkdir(join(dir, "images"), { recursive: true });
    await access(dir, constants.W_OK);
    await access(join(dir, "images"), constants.W_OK);
    return dir;
  } catch (e) {
    console.error(
      `Can't write to ${dir}, so posts won't survive a restart: ${reason(e)}`,
    );
    const fallback = await mkdtemp(join(tmpdir(), "arneson-dev-"));
    await mkdir(join(fallback, "images"));
    return fallback;
  }
}

// Loads the saved posts, then keeps them in step with Ghost. Resolves once
// there is something to serve, or Ghost has had a fair chance to answer.
export async function startPosts(onChange: OnChange = () => {}) {
  const key = process.env.GHOST_CONTENT_API_KEY;
  if (!key) {
    console.warn("GHOST_CONTENT_API_KEY is not set; running without posts");
    return;
  }
  ghostUrl = (process.env.GHOST_URL || "https://blog.arneson.dev").replace(
    /\/+$/,
    "",
  );
  const dataDir = await prepareDataDir(
    resolve(process.env.DATA_DIR || ".data"),
  );
  imageDir = join(dataDir, "images");
  savedFile = join(dataDir, "posts.json");

  let restored = false;
  try {
    const copy: Saved = JSON.parse(await readFile(savedFile, "utf8"));
    await onChange(copy.posts);
    saved = copy;
    restored = true;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") {
      console.error(`Ignoring the saved posts: ${reason(e)}`);
    }
  }

  let lastProblem: string | undefined;
  const check = async () => {
    try {
      await update(key, onChange);
      if (lastProblem) console.log("Ghost is back in step");
      lastProblem = undefined;
    } catch (e) {
      // Once per problem, not once a minute.
      const problem = reason(e);
      if (problem !== lastProblem) console.error(`Checking Ghost: ${problem}`);
      lastProblem = problem;
    }
    setTimeout(check, CHECK_INTERVAL_MS).unref();
  };

  const first = check();
  if (!restored) {
    await Promise.race([
      first,
      new Promise((done) => setTimeout(done, FIRST_LOAD_MS).unref()),
    ]);
  }
}

// The file behind /blog-images/<name>, or null.
export function blogImagePath(pathname: string): string | null {
  const name = pathname.match(/^\/blog-images\/([0-9a-f]{16}\.[a-z]+)$/)?.[1];
  return name && imageDir ? join(imageDir, name) : null;
}

// /api/posts lists the posts and /api/posts/<slug> has one in full. Returns
// false for any other address.
export function handlePostsApi(
  pathname: string,
  req: IncomingMessage,
  res: ServerResponse,
): boolean {
  const match = pathname.match(/^\/api\/posts(?:\/([^/]+))?$/);
  if (!match) return false;

  const [, slug] = match;
  const found = slug
    ? saved.posts.find((post) => encodeURIComponent(post.slug) === slug)
    : saved.posts.map((post) => ({ ...post, html: undefined }));
  const body = JSON.stringify(found ?? null);

  res.writeHead(found ? 200 : 404, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-cache",
  });
  res.end(req.method === "HEAD" ? undefined : body);
  return true;
}
