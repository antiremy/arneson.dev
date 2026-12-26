import type { ReactNode } from "react";
import { Link } from "react-router";
import { localAi, network, storage, type Machine } from "../data/homelab";
import { posts } from "../data/posts";
import HereAndNow from "../ui/hereAndNow";
import { LocalAiDrawing, NetworkDrawing, StorageDrawing } from "../ui/machines";
import PostList from "../ui/postList";
import Timeline from "../ui/timeline";
import MonitrPingsTable from "../ui/images/originals/MonitrPingsTable.png?format=webp&as=metadata";
import WrathDashboard from "../ui/images/originals/WrathDashboard.png?format=webp&as=metadata";

const section = "mx-auto max-w-[73rem] px-6";
const heading = "text-[2.5rem] leading-tight font-bold tracking-[-0.02em]";

function Figure(props: {
  machine: Machine;
  // Grow and basis follow each drawing's width, keeping one scale in a row.
  className: string;
  children: ReactNode;
}) {
  return (
    <figure className={props.className}>
      {props.children}
      <figcaption className="pt-5 text-base">
        <strong>{props.machine.name}.</strong> {props.machine.caption}
      </figcaption>
    </figure>
  );
}

const projects = [
  {
    name: "Monitr",
    path: "/monitr",
    image: MonitrPingsTable,
    alt: "Monitr's restock feed, listing products with store, price and action buttons",
    caption: "Monitr's restock feed.",
  },
  {
    name: "Wrath",
    path: "/wrath",
    image: WrathDashboard,
    alt: "Wrath's desktop dashboard with order totals and a monthly spending chart",
    caption: "Wrath 3.0's dashboard.",
  },
];

export default function Home() {
  return (
    <>
      <section
        className={`${section} flex flex-wrap items-end gap-x-20 gap-y-8 pt-18 pb-22`}
      >
        <h1 className="flex-[1_1_28rem] text-[clamp(3.25rem,8.2vw,6.5rem)] leading-[0.95] font-bold tracking-[-0.035em]">
          Remington <br />
          Arneson
        </h1>
        <div className="flex max-w-[27.5rem] flex-[1_1_20rem] flex-col gap-4">
          <p className="text-[1.3125rem] leading-[1.45] text-pretty">
            I&apos;m a software engineer at Rocket. I do web development and
            reverse engineering, and I run too many computers at home. One of
            the ones below sent you this page.
          </p>
          <p>
            <a
              href="mailto:remington@arneson.dev"
              data-umami-event="Email link"
              className="link"
            >
              remington@arneson.dev
            </a>
          </p>
          <HereAndNow />
        </div>
      </section>

      <section
        aria-label="Homelab"
        className={`${section} flex flex-wrap items-start gap-x-20 gap-y-14`}
      >
        <Figure
          machine={network}
          className="max-w-[26.25rem] flex-[376_1_300px]"
        >
          <NetworkDrawing />
        </Figure>
        <Figure
          machine={localAi}
          className="max-w-[25.625rem] flex-[366_1_292px]"
        >
          <LocalAiDrawing floor={false} />
        </Figure>
        <Figure
          machine={storage}
          className="max-w-[14.375rem] flex-[196_1_156px]"
        >
          <StorageDrawing floor={false} />
        </Figure>
        <p className="basis-full lg:-mt-6">
          <Link
            to="/homelab"
            data-umami-event="Homelab from home"
            className="link"
          >
            See what all of it runs
          </Link>
        </p>
      </section>

      <section id="work" className={`${section} pt-30`}>
        <h2 className={heading}>Work</h2>
        <p className="mt-3 mb-9 max-w-[35rem] text-pretty">
          Companies I&apos;ve worked for are on the left. Companies I helped
          build are on the right. For a couple of years I was doing both.
        </p>
        <Timeline />
        <div className="grid gap-x-8 gap-y-10 pt-18 md:grid-cols-2">
          {projects.map(({ name, path, image, alt, caption }) => (
            <figure key={name}>
              <img
                src={image.src}
                width={image.width}
                height={image.height}
                alt={alt}
                loading="lazy"
                decoding="async"
                className="aspect-16/10 w-full object-cover object-top"
              />
              <figcaption className="pt-3 text-base">
                {caption}{" "}
                <Link
                  to={path}
                  data-umami-event={`${name} card`}
                  className="link"
                >
                  Read about {name}
                </Link>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {posts.length > 0 && (
        <section className={`${section} pt-30`}>
          <h2 className={`${heading} mb-7`}>Writing</h2>
          <PostList posts={posts.slice(0, 3)} />
          {posts.length > 3 && (
            <p className="pt-12">
              <Link to="/writing" className="link">
                All posts
              </Link>
            </p>
          )}
        </section>
      )}
    </>
  );
}
