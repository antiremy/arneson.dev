import { useRouteLoaderData } from "react-router";

export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  updatedAt: string;
  html: string;
}

// What every page gets: enough to list the posts, without their text.
export type PostSummary = Omit<Post, "html">;

// Where the routes' loaders read posts from: the server's memory when a page is
// rendered, /api/posts in the browser. Newest first.
export interface PostSource {
  list(): PostSummary[] | Promise<PostSummary[]>;
  // null when there is no such post.
  get(slug: string, signal: AbortSignal): Post | null | Promise<Post | null>;
}

export const ROOT_ROUTE_ID = "root";

export function usePosts(): PostSummary[] {
  return useRouteLoaderData<PostSummary[]>(ROOT_ROUTE_ID) ?? [];
}

export function summarize(post: Post): PostSummary {
  const { slug, title, excerpt, publishedAt, updatedAt } = post;
  return { slug, title, excerpt, publishedAt, updatedAt };
}

export function postPath(post: PostSummary): string {
  return `/writing/${post.slug}`;
}

// UTC, so the server's date matches the one rendered in the browser.
const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

export function formatPostDate(post: PostSummary): string {
  return dateFormat.format(new Date(post.publishedAt));
}
