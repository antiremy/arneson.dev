# arneson.dev

React 19 + Vite 8 + Tailwind 4, with React Router 8 in data mode. There is no
Next.js and no runtime SSR:

- `src/entry-server.tsx` + `scripts/prerender.mjs` prerender every route to
  static HTML at build time; `src/main.tsx` hydrates it.
- Per-page `<head>` tags come from each route's `handle` (`PageMeta`), rendered
  by `src/head.tsx`.
- `server/index.ts` is the only runtime code: a `node:http` server with no
  dependencies that serves `dist/client` and `/api/weather`. Keep it free of
  npm dependencies so the runtime image needs no `node_modules`.
- Blog posts come from Ghost at build time: `scripts/fetch-posts.mjs` writes
  `content/posts.json` and `public/blog-images` (both gitignored), and
  `src/data/posts.ts` reads them. The site must keep building without them.
- Homelab and work history content lives in `src/data`; the machine drawings
  and the work timeline are generated from it.
- Colors are CSS variables in `src/global.css`, redefined there for dark mode.
- Node.js version lives in `.node-version` (CI and Docker both read it).
