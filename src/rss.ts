import { postPath, type Post } from "./data/posts";
import { canonicalUrl, siteName, siteUrl } from "./metadata";

const escapeXml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

// Feed readers resolve relative URLs unreliably, so they get absolute ones.
const absoluteUrls = (html: string) =>
  html.replace(/\s(src|href)="\/(?!\/)/g, ` $1="${siteUrl}/`);

export function rssXml(posts: Post[]): string {
  const items = posts.map((post) => {
    const url = canonicalUrl(postPath(post));
    return `<item>
<title>${escapeXml(post.title)}</title>
<link>${url}</link>
<guid>${url}</guid>
<pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
<description>${escapeXml(post.excerpt)}</description>
<content:encoded>${escapeXml(absoluteUrls(post.html))}</content:encoded>
</item>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${siteName}</title>
<link>${canonicalUrl("/writing")}</link>
<description>Notes on things I've built, broken or moved.</description>
<language>en</language>
<atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml"/>
${items.join("\n")}
</channel>
</rss>
`;
}
