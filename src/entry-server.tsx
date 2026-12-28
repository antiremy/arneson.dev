import { renderToStaticMarkup, renderToString } from "react-dom/server";
import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
} from "react-router";
import { postPath, summarize, type Post } from "./data/posts";
import { Head } from "./head";
import { resolveMeta, siteUrl, type RouteMeta } from "./metadata";
import { projects } from "./pages/projects/projects";
import { createRoutes, notFoundMeta } from "./routes";
import { rssXml } from "./rss";
import { sitemapXml } from "./sitemap";

export interface SiteFile {
  // The address it answers.
  path: string;
  // Where scripts/prerender.mjs writes it under dist/client.
  file: string;
  body: string;
}

// Served with a 404 for /writing/<anything that isn't a post>. The browser
// matches those addresses to the post route, so they can't share /404's page.
export const MISSING_POST_PATH = "/writing/404";

// Renders every page of the site. scripts/prerender.mjs runs this at build
// time without posts, and server/index.ts again whenever the posts change.
export async function renderSite(
  template: string,
  posts: Post[],
): Promise<SiteFile[]> {
  const summaries = posts.map(summarize);
  const { query, dataRoutes } = createStaticHandler(
    createRoutes({
      list: () => summaries,
      get: (slug) => posts.find((post) => post.slug === slug) ?? null,
    }),
  );

  async function renderPage(path: string): Promise<string> {
    const context = await query(new Request(new URL(path, siteUrl)));
    if (context instanceof Response) {
      throw new Error(`Rendering ${path} returned a ${context.status}`);
    }
    if (context.errors) {
      throw Object.values(context.errors)[0];
    }

    const { route } = context.matches.at(-1)!;
    const meta = resolveMeta(
      route.handle as RouteMeta,
      context.loaderData[route.id],
    );
    // Not JavaScript, so the CSP lets it through without a hash. With every "<"
    // escaped, nothing in a post can close the tag.
    const data = JSON.stringify(context.loaderData).replaceAll("<", "\\u003c");
    const html = renderToString(
      // hydrate={false} omits React Router's own inline data script, which the
      // CSP would block.
      <StaticRouterProvider
        router={createStaticRouter(dataRoutes, context)}
        context={context}
        hydrate={false}
      />,
    );

    // Function replacers, so `$` sequences in the markup aren't treated as
    // replacement patterns. The page's own HTML goes last, so a post that
    // mentions a placeholder is left alone.
    return template
      .replace(
        "<!--app-data-->",
        () => `<script type="application/json" id="app-data">${data}</script>`,
      )
      .replace("<!--app-head-->", () =>
        renderToStaticMarkup(<Head meta={meta} />),
      )
      .replace("<!--app-html-->", () => html);
  }

  const files: SiteFile[] = [];
  for (const [path, file] of [
    ["/", "index.html"],
    ...[
      "/homelab",
      "/projects",
      "/writing",
      ...Object.keys(projects).map((slug) => `/${slug}`),
      ...posts.map(postPath),
    ].map((path) => [path, `${path.slice(1)}/index.html`]),
    [notFoundMeta.path, "404.html"],
    [MISSING_POST_PATH, "writing/404.html"],
  ]) {
    files.push({ path, file, body: await renderPage(path) });
  }

  return [
    ...files,
    { path: "/sitemap.xml", file: "sitemap.xml", body: sitemapXml(posts) },
    { path: "/rss.xml", file: "rss.xml", body: rssXml(posts) },
  ];
}
