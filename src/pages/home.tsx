import { Link } from "react-router";
import { formatPostDate, postPath, usePosts } from "../data/posts";
import ContactLinks from "../ui/contactLinks";
import HereAndNow from "../ui/hereAndNow";
import Timeline from "../ui/timeline";

const container = "mx-auto max-w-[73rem] px-6";

const heading = "text-[1.625rem] leading-tight font-bold tracking-[-0.02em]";

export default function Home() {
  const posts = usePosts();

  return (
    <>
      <section
        className={`${container} flex flex-wrap items-start gap-x-20 gap-y-8 pt-14 pb-20`}
      >
        <h1 className="flex-[1_1_28rem] text-[clamp(3.25rem,8.2vw,6.5rem)] leading-[0.95] font-bold tracking-[-0.035em]">
          Remington <br />
          Arneson
        </h1>
        <div className="flex max-w-[25rem] flex-[1_1_20rem] flex-col gap-4">
          <p className="text-[1.3125rem] leading-[1.45] text-pretty">
            I&apos;m a software engineer at Rocket. This page was sent to you by
            a computer in my{" "}
            <Link
              to="/homelab"
              data-umami-event="Homelab from home"
              className="link"
            >
              homelab
            </Link>
            .
          </p>
          <div className="flex flex-wrap gap-x-6">
            <ContactLinks />
          </div>
          <HereAndNow />
        </div>
      </section>

      <section id="work" className={container}>
        <h2 className={heading}>Work</h2>
        <p className="mt-2 mb-8 text-pretty">
          Companies I worked for on the left, companies I helped build on the
          right.
        </p>
        <Timeline />
      </section>

      {posts.length > 0 && (
        <section className={`${container} pt-22`}>
          <h2 className={`${heading} mb-6`}>Writing</h2>
          <ul className="flex flex-col gap-4">
            {posts.slice(0, 3).map((post) => (
              <li
                key={post.slug}
                className="flex flex-wrap justify-between gap-x-6"
              >
                <Link
                  to={postPath(post)}
                  data-umami-event={`Post ${post.slug}`}
                  className="link font-medium"
                >
                  {post.title}
                </Link>
                <time
                  dateTime={post.publishedAt}
                  className="text-muted whitespace-nowrap sm:w-48 sm:text-right"
                >
                  {formatPostDate(post)}
                </time>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
