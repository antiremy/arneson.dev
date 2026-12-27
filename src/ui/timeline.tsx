import { Link } from "react-router";
import { experiences, type Experience, type Role } from "../data/experience";

const PX_PER_MONTH = 7;

// Months since year 0, so spans are plain subtraction.
function monthIndex(month: string): number {
  const [year, m] = month.split("-").map(Number);
  return year * 12 + m - 1;
}

const monthFormat = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const monthName = (month: string) =>
  monthFormat.format(new Date(`${month}-01T00:00:00Z`));

// The top edge is the end of the build's month rather than the visitor's, so
// hydration matches the prerendered markup.
const top = monthIndex(__BUILD_MONTH__) + 1;
const offset = (month: number) => (top - month) * PX_PER_MONTH;

const startOf = (experience: Experience) =>
  monthIndex(experience.roles.at(-1)!.start);
const endOf = (experience: Experience) => {
  const { end } = experience.roles[0];
  return end ? monthIndex(end) + 1 : top;
};

const firstMonth = Math.min(...experiences.map(startOf));
const firstYear = Math.floor(firstMonth / 12);
const lastYear = Math.floor((top - 1) / 12);
const years = Array.from(
  { length: lastYear - firstYear + 1 },
  (_, i) => lastYear - i,
);
const height = offset(firstYear * 12) + 16;

function roleDates(role: Role, isLatest: boolean): string {
  if (!isLatest) return `from ${monthName(role.start)}`;
  if (!role.end) return `since ${monthName(role.start)}`;
  return `${monthName(role.start)} to ${monthName(role.end)}`;
}

function Entry({ experience }: { experience: Experience }) {
  const { company, shortName, description, link, own, roles } = experience;

  return (
    <li
      className={`absolute inset-x-0 p-2.5 sm:px-4.5 sm:py-3.5 ${own ? "bg-accent text-white" : "bg-tint"}`}
      style={{
        top: offset(endOf(experience)),
        // The 2px keeps back-to-back jobs apart.
        height: (endOf(experience) - startOf(experience)) * PX_PER_MONTH - 2,
      }}
    >
      <h3 className="text-xl leading-tight font-bold">
        <Link
          to={link}
          data-umami-event={`${company} timeline`}
          className={`underline decoration-2 underline-offset-[5px] ${own ? "" : "decoration-mark hover:text-mark"}`}
        >
          {shortName ? (
            <>
              <span className="sm:hidden">{shortName}</span>
              <span className="max-sm:hidden">{company}</span>
            </>
          ) : (
            company
          )}
        </Link>
      </h3>
      {roles.map((role, i) => (
        <p key={role.title} className="mt-1">
          {role.title}
          {/* The year axis covers this on phones, where it wouldn't fit. */}
          <span className="max-sm:sr-only">, {roleDates(role, i === 0)}</span>
        </p>
      ))}
      <p className="mt-2.5 max-w-[25rem] max-lg:sr-only">{description}</p>
    </li>
  );
}

export default function Timeline() {
  return (
    <div
      className="relative grid grid-cols-[2.75rem_minmax(0,1fr)_minmax(0,1fr)] gap-x-3 text-base leading-snug"
      style={{ height }}
    >
      <div
        aria-hidden="true"
        className="text-muted relative text-[0.9375rem] tabular-nums"
      >
        {years.map((year) => (
          <span
            key={year}
            className="absolute -translate-y-1/2"
            style={{ top: offset(year * 12) }}
          >
            {year}
          </span>
        ))}
      </div>
      {[false, true].map((own) => (
        <ul
          key={String(own)}
          aria-label={own ? "Companies I helped build" : "Employers"}
          className="relative"
        >
          {experiences
            .filter((experience) => experience.own === own)
            .map((experience) => (
              <Entry key={experience.company} experience={experience} />
            ))}
        </ul>
      ))}
    </div>
  );
}
