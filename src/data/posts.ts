export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  updatedAt: string;
  html: string;
}

// Written by scripts/fetch-posts.mjs before each build, newest first. A glob
// rather than an import, so the site still builds, typechecks and runs in dev
// when nothing has been fetched.
const files = import.meta.glob<Post[]>("/content/posts.json", {
  eager: true,
  import: "default",
});

export const posts: Post[] = Object.values(files)[0] ?? [];

export function postPath(post: Post): string {
  return `/writing/${post.slug}`;
}

// UTC, so the prerendered date matches the one rendered in the browser.
const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

export function formatPostDate(post: Post): string {
  return dateFormat.format(new Date(post.publishedAt));
}
