# arneson.dev

React 19 + Vite 8 + Tailwind 4, with React Router 8 in data mode. There is no
Next.js, and no page is rendered per request:

- `renderSite` in `src/entry-server.tsx` renders every route to HTML.
  `scripts/prerender.mjs` runs it at build time with no posts; the server runs
  it again, into memory, when the posts change. `src/main.tsx` hydrates it.
- Per-page `<head>` tags come from each route's `handle` (`PageMeta`), rendered
  by `src/head.tsx`.
- `server/index.ts` is the runtime: a `node:http` server for the pages,
  `dist/client`, `/api/weather` and `/api/posts`. Vite bundles everything it
  imports, so the runtime image needs no `node_modules`; keep it that way.
- Blog posts come from Ghost while the server runs: `server/posts.ts` checks
  every minute and keeps a copy in `DATA_DIR`. Routes get them from loaders
  (`PostSource` in `src/data/posts.ts`). The site must build and run without
  them.
- Homelab, work history and side project content lives in `src/data`; the machine drawings
  and the work timeline are generated from it.
- Colors are CSS variables in `src/global.css`, redefined there for dark mode.
- Node.js version lives in `.node-version` (CI and Docker both read it).
