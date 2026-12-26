import type { RouteObject } from "react-router";
import { siteDescription, type PageMeta } from "./metadata";
import Home from "./pages/home";
import Homelab from "./pages/homelab";
import NotFound from "./pages/notFound";
import Monitr from "./pages/projects/monitr";
import { projectMeta } from "./pages/projects/projects";
import Wrath from "./pages/projects/wrath";
import Root from "./pages/root";
import Work from "./pages/work";
import Writing from "./pages/writing";
import PostPage from "./pages/writing/post";
import { postPath, posts } from "./data/posts";
import Layout from "./ui/layout";

const homeMeta: PageMeta = { description: siteDescription, path: "/" };

const workMeta: PageMeta = {
  title: "Work",
  description:
    "Where I've worked and the companies I helped build, from 2018 to now.",
  path: "/work",
};

const homelabMeta: PageMeta = {
  title: "Homelab",
  description:
    "The network, local AI rig and storage server in my homelab, and what they run.",
  path: "/homelab",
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

export const routes: RouteObject[] = [
  {
    Component: Root,
    children: [
      {
        Component: Layout,
        children: [
          { index: true, Component: Home, handle: homeMeta },
          { path: "work", Component: Work, handle: workMeta },
          { path: "homelab", Component: Homelab, handle: homelabMeta },
          { path: "monitr", Component: Monitr, handle: projectMeta("monitr") },
          { path: "wrath", Component: Wrath, handle: projectMeta("wrath") },
          { path: "writing", Component: Writing, handle: writingMeta },
          // One route per post, so each carries its own metadata.
          ...posts.map((post) => ({
            path: postPath(post).slice(1),
            element: <PostPage post={post} />,
            handle: {
              title: post.title,
              description: post.excerpt || writingMeta.description,
              path: postPath(post),
            } satisfies PageMeta,
          })),
          { path: "*", Component: NotFound, handle: notFoundMeta },
        ],
      },
    ],
  },
];
