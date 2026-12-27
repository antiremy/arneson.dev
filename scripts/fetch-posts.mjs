// Runs before the build: pulls every public post from Ghost's Content API into
// content/posts.json and copies the images they use into public/blog-images,
// so the built site serves everything itself and never calls Ghost at runtime.
//
//   node scripts/fetch-posts.mjs             fetch posts and images
//   node scripts/fetch-posts.mjs --revision  only print the current revision
//
// The revision identifies the set of published posts. It ships with the site
// as /posts-revision.txt, and .github/workflows/refresh-posts.yml redeploys
// when it no longer matches Ghost.
import { createHash } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { extname } from "node:path";

const GHOST_URL = (process.env.GHOST_URL || "https://blog.arneson.dev").replace(
  /\/+$/,
  "",
);
const KEY = process.env.GHOST_CONTENT_API_KEY;
const TIMEOUT_MS = 15_000;

const contentDir = new URL("../content/", import.meta.url);
const publicDir = new URL("../public/", import.meta.url);
const imageDir = new URL("blog-images/", publicDir);

const IMAGE_EXTENSIONS = {
  "image/avif": ".avif",
  "image/gif": ".gif",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/svg+xml": ".svg",
  "image/webp": ".webp",
};

async function fetchPosts() {
  const posts = [];
  for (let page = 1; page;) {
    const url = new URL(`${GHOST_URL}/ghost/api/content/posts/`);
    url.search = new URLSearchParams({
      key: KEY,
      filter: "visibility:public",
      order: "published_at desc",
      limit: "100",
      page: String(page),
    });

    const res = await fetch(url, {
      headers: { "Accept-Version": "v5.0" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      // The URL holds the key, so it is kept out of the message.
      throw new Error(`Ghost replied ${res.status} to page ${page} of posts`);
    }

    const body = await res.json();
    posts.push(...body.posts);
    page = body.meta.pagination.next;
  }
  return posts;
}

function revisionOf(posts) {
  const ids = posts.map((post) => `${post.slug}@${post.updated_at}`).sort();
  return createHash("sha256").update(ids.join("\n")).digest("hex");
}

const decodeAmp = (value) => value.replaceAll("&amp;", "&");
const downloads = new Map();

// Named by content hash, so the server can cache them forever.
function localImage(src) {
  if (!downloads.has(src)) {
    downloads.set(
      src,
      (async () => {
        const res = await fetch(new URL(src, GHOST_URL), {
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (!res.ok) throw new Error(`${res.status} fetching image ${src}`);

        const bytes = Buffer.from(await res.arrayBuffer());
        const type = res.headers.get("content-type")?.split(";")[0];
        const extension =
          IMAGE_EXTENSIONS[type] ?? extname(new URL(src, GHOST_URL).pathname);
        const hash = createHash("sha256").update(bytes).digest("hex");
        const name = `${hash.slice(0, 16)}${extension}`;
        await writeFile(new URL(name, imageDir), bytes);
        return `/blog-images/${name}`;
      })(),
    );
  }
  return downloads.get(src);
}

async function localizeHtml(post, slugs) {
  let html = post.html ?? "";

  const tags = [...new Set(html.match(/<img\b[^>]*>/gi) ?? [])];
  for (const tag of tags) {
    const src = tag.match(/\ssrc="([^"]+)"/i)?.[1];
    if (!src || src.startsWith("data:")) continue;
    const local = await localImage(decodeAmp(src));
    // srcset points at Ghost's resized copies, which aren't downloaded.
    const replacement = tag
      .replace(/\s(?:srcset|sizes)="[^"]*"/gi, "")
      .replace(/\ssrc="[^"]+"/i, () => ` src="${local}"`);
    html = html.replaceAll(tag, () => replacement);
  }

  // Links between posts should stay on this site.
  html = html.replace(/\shref="([^"]+)"/gi, (match, href) => {
    if (!href.startsWith(`${GHOST_URL}/`)) return match;
    const [, slug, rest] =
      href.slice(GHOST_URL.length).match(/^\/([^/?#]+)\/?(#.*)?$/) ?? [];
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

if (process.argv.includes("--revision")) {
  if (!KEY) throw new Error("GHOST_CONTENT_API_KEY is not set");
  console.log(revisionOf(await fetchPosts()));
} else {
  await rm(contentDir, { recursive: true, force: true });
  await rm(imageDir, { recursive: true, force: true });
  await rm(new URL("posts-revision.txt", publicDir), { force: true });

  if (KEY) {
    await mkdir(contentDir, { recursive: true });
    await mkdir(imageDir, { recursive: true });

    // Any failure from here on fails the build: deploying without the posts
    // would be worse than not deploying.
    const source = await fetchPosts();
    const slugs = new Set(source.map((post) => post.slug));
    const posts = [];
    for (const post of source) {
      posts.push({
        slug: post.slug,
        title: post.title,
        excerpt: post.custom_excerpt ?? post.excerpt ?? "",
        publishedAt: post.published_at,
        updatedAt: post.updated_at,
        html: await localizeHtml(post, slugs),
      });
    }

    await writeFile(new URL("posts.json", contentDir), JSON.stringify(posts));
    await writeFile(
      new URL("posts-revision.txt", publicDir),
      `${revisionOf(source)}\n`,
    );
    console.log(`fetched ${posts.length} posts, ${downloads.size} images`);
  } else {
    console.warn("GHOST_CONTENT_API_KEY is not set; building without posts");
  }
}
