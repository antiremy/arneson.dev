import { useEffect, useState } from "react";
import type { SimplifiedWeatherData, WeatherResponse } from "./types";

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

function describeWeather({ temp, condition_desc }: SimplifiedWeatherData) {
  const sky = condition_desc.replace(/^clear sky$/, "clear skies");
  return `${Math.round(temp)}°F (${celsius(temp)}°C) with ${sky}`;
}

// Remington's time and weather, then the visitor's.
export default function HereAndNow() {
  // Pages are prerendered at build time, so the time is only known once
  // mounted; rendering it any earlier would flash the build's timestamp.
  const [now, setNow] = useState<Date | null>(null);
  const [weather, setWeather] = useState<WeatherResponse>(NO_WEATHER);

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

  const { remington, local } = weather;

  return (
    // Room for all four lines is reserved, so the page doesn't move when the
    // weather arrives.
    <div className="text-muted flex min-h-26 flex-col gap-2 text-base text-pretty">
      {now && (
        <p>
          It&apos;s {formatTime(now, HOME_TIME_ZONE)} here
          {remington && `, and ${describeWeather(remington)}`}.
        </p>
      )}
      {/* Missing when Cloudflare sends no visitor location, as in dev. */}
      {now && local && (
        <p>
          It&apos;s {formatTime(now)} where you are in {local.location}, and{" "}
          {describeWeather(local)}.
        </p>
      )}
    </div>
  );
}
