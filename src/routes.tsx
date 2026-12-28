import type { RouteObject } from "react-router";
import {
  postPath,
  ROOT_ROUTE_ID,
  type Post,
  type PostSource,
} from "./data/posts";
import { siteDescription, type PageMeta, type RouteMeta } from "./metadata";
import Home from "./pages/home";
import Homelab from "./pages/homelab";
import NotFound from "./pages/notFound";
import Monitr from "./pages/projects/monitr";
import { projectMeta } from "./pages/projects/projects";
import Wrath from "./pages/projects/wrath";
import Root from "./pages/root";
import SideProjects from "./pages/sideProjects";
import Writing from "./pages/writing";
import PostPage from "./pages/writing/post";
import PostError from "./pages/writing/postError";
import Layout from "./ui/layout";

const homeMeta: PageMeta = { description: siteDescription, path: "/" };

const homelabMeta: PageMeta = {
  title: "Homelab",
  description:
    "The network, local AI rig and storage server in my homelab, and what they run.",
  path: "/homelab",
};

const sideProjectsMeta: PageMeta = {
  title: "Projects",
  description:
    "Things I make in my spare time: a game download cache, an AI wardrobe planner and a Proxmox kernel for Macs.",
  path: "/projects",
};

const writingMeta: PageMeta = {
  title: "Writing",
  description: "Notes on things I've built, broken or moved.",
  path: "/writing",
};

export const notFoundMeta: PageMeta = {
  title: "404: This page could not be found.",
  description: siteDescription,
  path: "/404",
  noindex: true,
};

const postMeta: RouteMeta = (loaderData) => {
  const post = loaderData as Post | null | undefined;
  if (!post) return notFoundMeta;
  return {
    title: post.title,
    description: post.excerpt || writingMeta.description,
    path: postPath(post),
  };
};

export function createRoutes(posts: PostSource): RouteObject[] {
  return [
    {
      id: ROOT_ROUTE_ID,
      Component: Root,
      // Only runs in the browser under the dev server; built pages carry it.
      HydrateFallback: () => null,
      loader: () => posts.list(),
      children: [
        {
          Component: Layout,
          children: [
            { index: true, Component: Home, handle: homeMeta },
            { path: "homelab", Component: Homelab, handle: homelabMeta },
            {
              path: "projects",
              Component: SideProjects,
              handle: sideProjectsMeta,
            },
            {
              path: "monitr",
              Component: Monitr,
              handle: projectMeta("monitr"),
            },
            { path: "wrath", Component: Wrath, handle: projectMeta("wrath") },
            { path: "writing", Component: Writing, handle: writingMeta },
            {
              path: "writing/:slug",
              Component: PostPage,
              ErrorBoundary: PostError,
              handle: postMeta,
              loader: ({ params, request }) =>
                posts.get(params.slug!, request.signal),
            },
            { path: "*", Component: NotFound, handle: notFoundMeta },
          ],
        },
      ],
    },
  ];
}
