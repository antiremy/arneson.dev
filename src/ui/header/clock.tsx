import { useEffect, useState } from "react";

import "./clock.css";

const HOME_TIME_ZONE = "America/New_York";

function nth(d: number) {
  if (d > 3 && d < 21) return "th";
  switch (d % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}

// Only two timeZone values are ever passed in (home vs. the visitor's), so
// caching the formatter avoids rebuilding it on every render of a
// once-per-second tick.
const formatterCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(timeZone: string | undefined): Intl.DateTimeFormat {
  const key = timeZone ?? "";
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZoneName: "short",
    });
    formatterCache.set(key, formatter);
  }
  return formatter;
}

// Reads the wall-clock fields for `date` as they appear in `timeZone`, rather
// than round-tripping through a locale string, which relies on non-standard
// Date parsing and cannot report the target zone's DST state.
function getZonedParts(date: Date, timeZone: string | undefined) {
  const parts = getFormatter(timeZone).formatToParts(date);

  const find = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return {
    month: find("month"),
    day: Number(find("day")),
    year: find("year"),
    hours: Number(find("hour")),
    minutes: Number(find("minute")),
    seconds: Number(find("second")),
    timeZoneName: find("timeZoneName"),
  };
}

function Hand(props: { className: string; angle: number }) {
  const [state, setState] = useState({ angle: props.angle, snap: false });

  if (state.angle !== props.angle) {
    setState({ angle: props.angle, snap: props.angle < state.angle });
  }

  return (
    <div
      className={`hand ${props.className}`}
      data-snap={state.snap}
      style={{ transform: `rotate(${props.angle}deg)` }}
    />
  );
}

export default function Clock(props: { mouseOver: boolean }) {
  // Pages are prerendered at build time, so the time is only known once
  // mounted; rendering it any earlier would flash the build's timestamp.
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    // Re-render once per second, aligned to the next second boundary, instead
    // of polling every 100ms for a value that only changes 1x/sec.
    const tick = () => {
      const date = new Date();
      setNow(date);
      timeout = setTimeout(tick, 1000 - (date.getTime() % 1000));
    };

    tick();

    return () => clearTimeout(timeout);
  }, []);

  if (!now) {
    // Reserves the clock row's height so the header doesn't shift on mount.
    return <div className="mt-1 h-5" />;
  }

  // Hovering swaps the display from Remington's time to the visitor's own.
  const { month, day, year, hours, minutes, seconds, timeZoneName } =
    getZonedParts(now, props.mouseOver ? undefined : HOME_TIME_ZONE);

  const date = `${month} ${day}${nth(day)}, ${year}`;
  const hours12 = hours % 12 || 12;
  const hourHand = (hours % 12) * 30 + minutes / 2;
  const minuteHand = minutes * 6;
  const secondHand = seconds * 6;

  return (
    <div className="mt-1 flex flex-row items-center">
      <div
        aria-hidden="true"
        className="relative mr-1 size-5 rounded-full border border-slate-800 bg-white dark:border-white/70 dark:bg-white/10"
      >
        <Hand className="hour" angle={hourHand} />
        <Hand className="minute" angle={minuteHand} />
        <Hand className="second" angle={secondHand} />
      </div>
      <time dateTime={now.toISOString()}>
        {date} •{" "}
        <span className="inline-block max-w-[56px] min-w-[56px]">
          {`${hours12.toString().padStart(2, "0")}:${minutes
            .toString()
            .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`}
        </span>
        &nbsp;
        {hours >= 12 ? "PM " : "AM "}
        {timeZoneName}
      </time>
    </div>
  );
}
