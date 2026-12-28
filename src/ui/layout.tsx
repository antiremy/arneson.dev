import { Link, NavLink, Outlet, ScrollRestoration } from "react-router";
import { usePosts } from "../data/posts";
import ContactLinks from "./contactLinks";
import Logo from "./logo";

const container = "mx-auto w-full max-w-[73rem] px-6";
const navLink =
  "py-2.5 underline-offset-[5px] decoration-2 decoration-mark hover:text-mark aria-[current=page]:underline";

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
        <nav className="flex flex-wrap gap-x-5 sm:gap-x-8">
          <Link to="/#work" className={navLink}>
            Work
          </Link>
          <NavLink to="/homelab" className={navLink}>
            Homelab
          </NavLink>
          <NavLink to="/projects" className={navLink}>
            Projects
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
        <ContactLinks />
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
