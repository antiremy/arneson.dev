import { useEffect, useState } from "react";
import type { WeatherResponse } from "./types";

const HOME_TIME_ZONE = "America/New_York";
const NO_WEATHER: WeatherResponse = { local: undefined, remington: undefined };

function formatTime(date: Date, timeZone?: string): string {
  const day = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "long" });
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
  return `${day.format(date)}, ${time.format(date)}`;
}

const celsius = (fahrenheit: number) => Math.round(((fahrenheit - 32) * 5) / 9);

// Remington's time and weather. Hovering or focusing swaps in the visitor's.
export default function HereAndNow() {
  // Pages are prerendered at build time, so the time is only known once
  // mounted; rendering it any earlier would flash the build's timestamp.
  const [now, setNow] = useState<Date | null>(null);
  const [weather, setWeather] = useState<WeatherResponse>(NO_WEATHER);
  const [showLocal, setShowLocal] = useState(false);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const tick = () => {
      const date = new Date();
      setNow(date);
      timeout = setTimeout(tick, 60_000 - (date.getTime() % 60_000));
    };
    tick();
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    // Served by server/index.ts, which keeps the OpenWeather key server-side
    // and reads the visitor's location from Cloudflare's request headers.
    fetch("/api/weather", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : NO_WEATHER))
      .catch(() => NO_WEATHER)
      .then((data: WeatherResponse) => {
        if (!controller.signal.aborted) setWeather(data);
      });

    return () => controller.abort();
  }, []);

  const current = showLocal ? weather.local : weather.remington;
  const place = showLocal
    ? `where you are${current ? ` in ${current.location}` : ""}`
    : "here";

  return (
    <p
      tabIndex={0}
      onMouseEnter={() => setShowLocal(true)}
      onMouseLeave={() => setShowLocal(false)}
      onFocus={() => setShowLocal(true)}
      onBlur={() => setShowLocal(false)}
      // Two lines are reserved so the swap doesn't move the page.
      className="text-muted min-h-12 text-base text-pretty"
    >
      {now && (
        <>
          It&apos;s {formatTime(now, showLocal ? undefined : HOME_TIME_ZONE)}{" "}
          {place}
          {current &&
            `, and ${Math.round(current.temp)}°F (${celsius(current.temp)}°C) with ${current.condition_desc.replace(/^clear sky$/, "clear skies")}`}
          .
        </>
      )}
    </p>
  );
}
