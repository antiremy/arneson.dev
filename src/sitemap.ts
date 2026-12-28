import { postPath, type PostSummary } from "./data/posts";
import { canonicalUrl } from "./metadata";
import { projects } from "./pages/projects/projects";

// Hardcoded so the sitemap reports when content actually changed, rather than
// claiming every URL changed at build time.
const homeLastModified = "2026-12-25";
const sideProjectsLastModified = "2026-12-27";
const projectLastModified = "2026-12-25";

export function sitemapXml(posts: PostSummary[]): string {
  const entries = [
    {
      path: "/",
      lastModified: homeLastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      path: "/homelab",
      lastModified: homeLastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      path: "/projects",
      lastModified: sideProjectsLastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...(posts.length > 0
      ? [
          {
            path: "/writing",
            lastModified: posts[0].publishedAt.slice(0, 10),
            changeFrequency: "weekly",
            priority: 0.8,
          },
        ]
      : []),
    ...posts.map((post) => ({
      path: postPath(post),
      lastModified: post.updatedAt.slice(0, 10),
      changeFrequency: "yearly",
      priority: 0.6,
    })),
    ...Object.keys(projects).map((slug) => ({
      path: `/${slug}`,
      lastModified: projectLastModified,
      changeFrequency: "yearly",
      priority: 0.8,
    })),
  ];

  const urls = entries.map(
    (entry) => `<url>
<loc>${canonicalUrl(entry.path)}</loc>
<lastmod>${entry.lastModified}</lastmod>
<changefreq>${entry.changeFrequency}</changefreq>
<priority>${entry.priority}</priority>
</url>`,
  );

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
}
