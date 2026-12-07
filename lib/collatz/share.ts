import { PLAYBACK_SPEEDS, type PlaybackSpeed } from "@/lib/collatz/limits";

export function firstQueryValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parseScale(value: string | string[] | undefined): "linear" | "log" {
  return firstQueryValue(value) === "log" ? "log" : "linear";
}

export function parseSpeed(value: string | string[] | undefined): PlaybackSpeed {
  const numeric = Number(firstQueryValue(value));
  return PLAYBACK_SPEEDS.find((speed) => speed === numeric) ?? 1;
}

export function parseStartParam(value: string | string[] | undefined, fallback: string): string {
  const raw = firstQueryValue(value);
  if (!raw || !/^[1-9]\d*$/.test(raw)) return fallback;
  return raw;
}

export function parseStartList(value: string | string[] | undefined, fallback: string[]): string[] {
  const raw = firstQueryValue(value);
  if (!raw) return fallback;
  const unique = [
    ...new Set(
      raw
        .split(",")
        .map((part) => part.trim())
        .filter((part) => /^[1-9]\d*$/.test(part)),
    ),
  ].slice(0, 6);
  return unique.length > 0 ? unique : fallback;
}

export function studioQuery(start: string, scale: "linear" | "log", speed: number): string {
  const params = new URLSearchParams({
    n: start,
    scale,
    speed: String(speed),
  });
  return `/studio?${params.toString()}`;
}

export function compareQuery(starts: string[], scale: "linear" | "log"): string {
  const params = new URLSearchParams({
    n: starts.join(","),
    scale,
  });
  return `/compare?${params.toString()}`;
}
