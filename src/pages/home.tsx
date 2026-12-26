import type { ReactNode } from "react";
import { Link } from "react-router";
import { formatPostDate, postPath, posts } from "../data/posts";
import HereAndNow from "../ui/hereAndNow";
import { LocalAiDrawing, NetworkDrawing, StorageDrawing } from "../ui/machines";
import WorkList from "../ui/workList";

const container = "mx-auto max-w-[73rem] px-6";

function Section(props: { title: string; to: string; children: ReactNode }) {
  return (
    <section
      className={`${container} grid gap-x-20 gap-y-6 pt-22 md:grid-cols-[12rem_1fr]`}
    >
      <h2 className="text-[1.625rem] leading-7 font-bold tracking-[-0.02em]">
        <Link to={props.to} className="hover:text-mark">
          {props.title}
        </Link>
      </h2>
      {props.children}
    </section>
  );
}

export default function Home() {
  return (
    <>
      <section
        className={`${container} flex flex-wrap items-end gap-x-20 gap-y-8 pt-14 pb-20`}
      >
        <h1 className="flex-[1_1_28rem] text-[clamp(3.25rem,8.2vw,6.5rem)] leading-[0.95] font-bold tracking-[-0.035em]">
          Remington <br />
          Arneson
        </h1>
        <div className="flex max-w-[25rem] flex-[1_1_20rem] flex-col gap-4">
          <p className="text-[1.3125rem] leading-[1.45] text-pretty">
            I&apos;m a software engineer at Rocket. One of the computers below
            sent you this page.
          </p>
          <HereAndNow />
        </div>
      </section>

      <Link
        to="/homelab"
        aria-label="Homelab"
        data-umami-event="Homelab from home"
        className={`${container} flex items-end justify-between gap-[7%]`}
      >
        {/* Grow follows each drawing's width, keeping one scale in the row. */}
        <div className="flex-[376_1_0]">
          <NetworkDrawing />
        </div>
        <div className="flex-[366_1_0]">
          <LocalAiDrawing floor={false} />
        </div>
        <div className="flex-[196_1_0]">
          <StorageDrawing floor={false} />
        </div>
      </Link>

      <Section title="Work" to="/work">
        <WorkList />
      </Section>

      {posts.length > 0 && (
        <Section title="Writing" to="/writing">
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
                  className="text-muted whitespace-nowrap sm:w-48"
                >
                  {formatPostDate(post)}
                </time>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
