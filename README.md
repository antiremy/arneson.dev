## arneson.dev

This is the personal website of Remington Arneson hosted at https://arneson.dev. Built using React, Vite, and Tailwind CSS.

Every page is prerendered to static HTML at build time. A small dependency-free Node server (`server/`) serves those files plus `/api/weather`, which keeps the OpenWeather key server-side.

The blog is written in Ghost at https://blog.arneson.dev. Each build pulls the public posts from its Content API and prerenders them under `/writing`, with their images copied in, so the running site never calls Ghost. A scheduled workflow (`.github/workflows/refresh-posts.yml`) redeploys when posts change. Both need a `GHOST_CONTENT_API_KEY` repository secret, from a custom integration in Ghost Admin; without one the site builds with no posts and hides the Writing links.

Homelab hardware, models and services are listed in `src/data/homelab.ts`, and jobs in `src/data/experience.ts`.

- `pnpm posts` — fetches the posts for local use (reads `GHOST_CONTENT_API_KEY` from `.env.local`)
- `pnpm dev` — Vite dev server, including `/api/weather` (reads `OPEN_WEATHER_API_KEY` from `.env.local`)
- `pnpm build` — fetches the posts, then writes `dist/client` and `dist/server`
- `pnpm start` — runs the production server against the build

To upgrade Node.js, change `.node-version`; CI and the Docker image both read it.
