// Runs last in the build: renders every page into the client build's index.html
// template so each route ships complete HTML (and its own <head> tags for
// crawlers and link previews). There are no posts at this point; the server
// renders the pages again once it has them, from the template kept beside it.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";

const clientDir = new URL("../dist/client/", import.meta.url);
const serverDir = new URL("../dist/server/", import.meta.url);
const ssrDir = new URL("../dist/ssr/", import.meta.url);

const { renderSite } = await import(new URL("entry-server.js", ssrDir).href);
const template = await readFile(new URL("index.html", clientDir), "utf8");
await writeFile(new URL("template.html", serverDir), template);

for (const { path, file, body } of await renderSite(template, [])) {
  const out = new URL(file, clientDir);
  await mkdir(new URL(".", out), { recursive: true });
  await writeFile(out, body);
  console.log(`prerendered ${path} -> ${file}`);
}

await rm(ssrDir, { recursive: true, force: true });
