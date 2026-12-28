import { useEffect, useState } from "react";
import type { SimplifiedWeatherData, WeatherResponse } from "./types";

const HOME_PLACE = "Fort Lauderdale, FL";
const HOME_TIME_ZONE = "America/New_York";
const NO_WEATHER: WeatherResponse = { local: undefined, remington: undefined };

function formatTime(date: Date, timeZone?: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

const celsius = (fahrenheit: number) => Math.round(((fahrenheit - 32) * 5) / 9);

function Line(props: {
  place: string;
  time: string;
  weather: SimplifiedWeatherData | undefined;
}) {
  const { place, time, weather } = props;

  return (
    <p>
      {time} {place}
      {weather && (
        <>
          ,{" "}
          <span title={`${celsius(weather.temp)}°C`}>
            {Math.round(weather.temp)}°F
          </span>{" "}
          and {weather.condition_desc.replace(/^clear sky$/, "clear")}
        </>
      )}
    </p>
  );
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
    // Room for both lines, each wrapped once, is reserved so the page doesn't
    // move when they arrive.
    <div className="text-muted min-h-24 text-base">
      {now && (
        <Line
          place={`in ${HOME_PLACE}`}
          time={formatTime(now, HOME_TIME_ZONE)}
          weather={remington}
        />
      )}
      {/* Missing when Cloudflare sends no visitor location, as in dev. */}
      {now && local && (
        <Line
          place={`in ${local.location}`}
          time={formatTime(now)}
          weather={local}
        />
      )}
    </div>
  );
}
