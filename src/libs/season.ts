import Const from "~/constants";

const SEASON_ORDER = ["WINTER", "SPRING", "SUMMER", "AUTUMN"] as const;

const SEASON_BY_MONTH = [
  { months: [1, 2, 3], id: "WINTER" },
  { months: [4, 5, 6], id: "SPRING" },
  { months: [7, 8, 9], id: "SUMMER" },
  { months: [10, 11, 12], id: "AUTUMN" },
] as const;

type SeasonId = (typeof SEASON_ORDER)[number];

export type Season = {
  year: number;
  id: SeasonId;
  label: string;
  key: string;
};

function seasonFromIndex(year: number, index: number): Season {
  const length = SEASON_ORDER.length;
  const yearOffset = Math.floor(index / length);
  const normalized = ((index % length) + length) % length;
  const id = SEASON_ORDER[normalized];
  const resolvedYear = year + yearOffset;
  const name = Const.SEASON_LIST.find((season) => season.id === id)?.label ?? "";

  return {
    year: resolvedYear,
    id,
    label: `${resolvedYear}年${name}`,
    key: `${resolvedYear}-${id.toLowerCase()}`,
  };
}

/** Annict のシーズン。冬は 1–3 月、春は 4–6 月、夏は 7–9 月、秋は 10–12 月 */
export function currentSeason(date = new Date()): Season {
  const month = date.getMonth() + 1;
  const id = SEASON_BY_MONTH.find((season) => (season.months as readonly number[]).includes(month))?.id ?? "WINTER";
  return seasonFromIndex(date.getFullYear(), SEASON_ORDER.indexOf(id));
}

export function adjacentSeasons(date = new Date()) {
  const current = currentSeason(date);
  const index = SEASON_ORDER.indexOf(current.id);
  return {
    previous: seasonFromIndex(current.year, index - 1),
    current,
    next: seasonFromIndex(current.year, index + 1),
  };
}

/** 指定した期から n 期ずらした期 */
export function shiftSeason(season: Season, n: number): Season {
  return seasonFromIndex(season.year, SEASON_ORDER.indexOf(season.id) + n);
}

/** "2026-autumn" 形式のキーから期を得る。不正なら null */
export function seasonFromKey(key: string): Season | null {
  const match = /^(\d{4})-(winter|spring|summer|autumn)$/.exec(key);
  if (!match) return null;
  const id = match[2].toUpperCase() as SeasonId;
  return seasonFromIndex(Number(match[1]), SEASON_ORDER.indexOf(id));
}

/** from から to までの期を新しい順に並べる */
export function seasonsBetween(from: Season, to: Season): Season[] {
  const list: Season[] = [];
  for (let season = to; season.year > from.year || (season.year === from.year && SEASON_ORDER.indexOf(season.id) >= SEASON_ORDER.indexOf(from.id)); season = shiftSeason(season, -1)) {
    list.push(season);
  }
  return list;
}
