import { Link } from "react-router";
import { experiences, type Experience } from "../data/experience";

const monthFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const monthName = (month: string) =>
  monthFormat.format(new Date(`${month}-01T00:00:00Z`));

function tenure({ roles }: Experience): string {
  const { end } = roles[0];
  return `${monthName(roles.at(-1)!.start)} to ${end ? monthName(end) : "now"}`;
}

// One line per company with the latest role; /work has the full history.
export default function WorkList() {
  return (
    <ul className="flex flex-col gap-4">
      {experiences.map((experience) => (
        <li
          key={experience.company}
          className="grid grid-cols-[1fr_auto] gap-x-6 sm:grid-cols-[1fr_1fr_auto]"
        >
          <Link
            to={experience.link}
            data-umami-event={`${experience.company} card`}
            className="link justify-self-start font-medium"
          >
            {experience.shortName ?? experience.company}
          </Link>
          <span className="max-sm:order-last max-sm:col-span-2">
            {experience.roles[0].title}
          </span>
          <span className="text-muted whitespace-nowrap sm:w-48">
            {tenure(experience)}
          </span>
        </li>
      ))}
    </ul>
  );
}
