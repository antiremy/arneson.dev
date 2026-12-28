## arneson.dev

This is the personal website of Remington Arneson hosted at https://arneson.dev. Built using React, Vite, and Tailwind CSS.

Every page is prerendered to static HTML at build time. A small Node server (`server/`), bundled so it needs no `node_modules`, serves those files plus `/api/weather`, which keeps the OpenWeather key server-side.

The blog is written in Ghost at https://blog.arneson.dev. The server checks its Content API every minute and, when posts change, renders the site again in memory with them under `/writing`, so publishing needs no deploy. It keeps the posts and their images in `DATA_DIR` (`/data` in the Docker image; mount a volume there), so Ghost can be down without taking the blog with it. This needs `GHOST_CONTENT_API_KEY` in the server's environment, from a custom integration in Ghost Admin; without it the site has no posts and hides the Writing links.

Homelab hardware, models and services are listed in `src/data/homelab.ts`, jobs in `src/data/experience.ts`, and side projects in `src/data/sideProjects.ts`.

- `pnpm dev` — Vite dev server, including `/api/weather` and the posts (reads `OPEN_WEATHER_API_KEY` and `GHOST_CONTENT_API_KEY` from `.env.local`)
- `pnpm build` — writes `dist/client` and `dist/server`
- `pnpm start` — runs the production server against the build

To upgrade Node.js, change `.node-version`; CI and the Docker image both read it.

New Paseo worktrees install dependencies and copy `.env.local` from the main checkout. `paseo.json` also defines the `dev`, `preview` and `check` scripts.
