import { Link } from "react-router";
import PageIntro from "../ui/pageIntro";
import Timeline from "../ui/timeline";
import MonitrPingsTable from "../ui/images/originals/MonitrPingsTable.png?format=webp&as=metadata";
import WrathDashboard from "../ui/images/originals/WrathDashboard.png?format=webp&as=metadata";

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

export default function Work() {
  return (
    <>
      <PageIntro title="Work">
        Companies I&apos;ve worked for are on the left. Companies I helped build
        are on the right. For a couple of years I was doing both.
      </PageIntro>
      <div className="mx-auto max-w-[73rem] px-6">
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
      </div>
    </>
  );
}
