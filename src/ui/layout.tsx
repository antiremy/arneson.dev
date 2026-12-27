import { Link, NavLink, Outlet, ScrollRestoration } from "react-router";
import { usePosts } from "../data/posts";
import Logo from "./logo";

const container = "mx-auto w-full max-w-[73rem] px-6";
const navLink =
  "py-2.5 underline-offset-[5px] decoration-2 decoration-mark hover:text-mark aria-[current=page]:underline";

const externalLinks = [
  {
    label: "remington@arneson.dev",
    href: "mailto:remington@arneson.dev",
    event: "Email link",
  },
  {
    label: "GitHub",
    href: "https://github.com/antiremy",
    event: "GitHub button",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/remington-arneson",
    event: "LinkedIn button",
  },
];

export default function Layout() {
  const posts = usePosts();

  return (
    <div className="overflow-x-clip">
      <a
        href="#main"
        className="bg-ground sr-only z-10 p-3 focus:not-sr-only focus:absolute"
      >
        Skip to content
      </a>
      <header
        className={`${container} flex flex-wrap items-center gap-x-8 gap-y-1 py-5`}
      >
        <Link to="/" aria-label="Home" className="text-mark mr-auto py-1.5">
          <Logo className="h-9 w-[54px]" />
        </Link>
        <nav className="flex gap-x-6 sm:gap-x-8">
          <Link to="/#work" className={navLink}>
            Work
          </Link>
          <NavLink to="/homelab" className={navLink}>
            Homelab
          </NavLink>
          {posts.length > 0 && (
            <NavLink to="/writing" className={navLink}>
              Writing
            </NavLink>
          )}
        </nav>
      </header>
      <main id="main">
        <Outlet />
      </main>
      <footer
        className={`${container} flex flex-wrap gap-x-8 gap-y-2 pt-28 pb-12 text-base`}
      >
        {externalLinks.map(({ label, href, event }) => (
          <a
            key={href}
            href={href}
            data-umami-event={event}
            className="link py-2.5"
          >
            {label}
          </a>
        ))}
        <span className="text-muted py-2.5 sm:ml-auto">
          © {__BUILD_MONTH__.slice(0, 4)} Remington Arneson
        </span>
      </footer>
      {/* Every full page load has the key "default", so those are told apart by
          path; otherwise a page opens at the last one's scroll position. */}
      <ScrollRestoration
        getKey={({ key, pathname }) => (key === "default" ? pathname : key)}
      />
    </div>
  );
}
