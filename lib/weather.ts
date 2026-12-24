/**
 * The wind this site moves in: a live reading for Mumbai from Open-Meteo.
 * No key and no visitor data involved; the only thing sent is the city's coordinates.
 */
export type WindReading = {
  /** km/h */
  speed: number;
  gust: number;
  /** degrees the wind blows FROM, meteorological convention */
  from: number;
  /** "17:45", Mumbai time. Null when the feed was unreachable. */
  at: string | null;
};

/** Used if the feed is down. Labelled as such in the UI, never passed off as live. */
export const STILL_AIR: WindReading = { speed: 12, gust: 22, from: 285, at: null };

const FEED =
  "https://api.open-meteo.com/v1/forecast?latitude=19.076&longitude=72.8777" +
  "&current=wind_speed_10m,wind_direction_10m,wind_gusts_10m&timezone=Asia%2FKolkata";

export async function mumbaiWind(): Promise<WindReading> {
  try {
    const res = await fetch(FEED, {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return STILL_AIR;
    const { current } = await res.json();
    const speed = Number(current.wind_speed_10m);
    const from = Number(current.wind_direction_10m);
    if (!Number.isFinite(speed) || !Number.isFinite(from)) return STILL_AIR;
    return {
      speed: Math.round(speed),
      gust: Math.round(Number(current.wind_gusts_10m) || speed),
      from,
      at: String(current.time).slice(11, 16),
    };
  } catch {
    return STILL_AIR;
  }
}

const POINTS = [
  "north", "north-east", "east", "south-east",
  "south", "south-west", "west", "north-west",
];
export const compass = (deg: number) => POINTS[Math.round(deg / 45) % 8];
