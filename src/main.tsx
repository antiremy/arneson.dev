import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import type { PostSource } from "./data/posts";
import { createRoutes } from "./routes";

import "./global.css";

// Served by server/posts.ts.
const postsApi: PostSource = {
  async list() {
    try {
      const res = await fetch("/api/posts");
      return res.ok ? await res.json() : [];
    } catch {
      return [];
    }
  },
  async get(slug, signal) {
    const res = await fetch(`/api/posts/${encodeURIComponent(slug)}`, {
      signal,
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`/api/posts replied ${res.status}`);
    return res.json();
  },
};

// Built pages arrive rendered, with the data they were rendered from (see
// src/entry-server.tsx); the dev server serves the bare index.html, which only
// has placeholder comments.
const data = document.getElementById("app-data")?.textContent;

const router = createBrowserRouter(createRoutes(postsApi), {
  hydrationData: data ? { loaderData: JSON.parse(data) } : undefined,
});

const app = (
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);

const container = document.getElementById("root")!;
if (data) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
