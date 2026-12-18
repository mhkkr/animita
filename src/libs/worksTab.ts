import { currentSeason, seasonFromKey, shiftSeason, type Season } from "~/libs/season";

/** 以前の URL（/works/previous, /works/next）を今の期からの差に置き換える */
const LEGACY_OFFSETS: Record<string, number> = { previous: -1, next: 1 };

/** URL の区切りから表示する期を得る。不正なら null */
export function worksSeasonFromSegments(segments: string[] | undefined, date = new Date()): Season | null {
  if (!segments || segments.length === 0) return currentSeason(date);
  if (segments.length !== 1) return null;
  const segment = decodeURIComponent(segments[0]);
  if (segment in LEGACY_OFFSETS) return shiftSeason(currentSeason(date), LEGACY_OFFSETS[segment]);
  return seasonFromKey(segment);
}

export function worksSeasonFromPathname(pathname: string, date = new Date()): Season | null {
  if (pathname === "/works") return currentSeason(date);
  if (!pathname.startsWith("/works/")) return null;
  return worksSeasonFromSegments(pathname.slice("/works/".length).split("/"), date);
}

export function worksSeasonHref(season: Season, date = new Date()) {
  if (season.key === currentSeason(date).key) return "/works";
  return `/works/${season.key}`;
}
