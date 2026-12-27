"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ApolloClient } from "@apollo/client";
import { useApolloClient } from "@apollo/client/react";

import {
  currentSeasonWorksGql,
  type SeasonWork,
} from "~/features/apollo/gql/query/currentSeasonWorksGql";
import type { StatusState } from "~/features/apollo/generated-types";
import { useSelectedChannels } from "~/features/apollo/hooks/useSelectedChannels";
import { useWorkChannels } from "~/features/apollo/hooks/useWorkChannels";

import Icons from "~/components/icons/Icons";
import { RingSpinner } from "~/components/spinners/Spinner";
import AnimeWorkItem from "~/components/animes/AnimeWorkItem";
import Status from "~/components/animes/AnimeStatus";
import WorkChannels, { ChannelSettingLink } from "~/components/animes/WorkChannels";

import Const from "~/constants";
import { worksSeasonFromPathname, worksSeasonHref } from "~/libs/worksTab";
import { currentSeason, seasonFromKey, seasonsBetween, shiftSeason, type Season } from "~/libs/season";
import { getWorksFilter, setWorksFilter } from "~/libs/settings";
import { useMyChannels } from "~/libs/useMyChannels";

const SEASON_WORKS_LIMIT = 500;

/** 期の選択肢に並べる範囲（年） */
const SEASON_SELECT_FIRST_YEAR = 1970;
const SEASON_SELECT_YEARS_AHEAD = 2;

function seasonIndex(season: Season) {
  return season.year * 4 + ["WINTER", "SPRING", "SUMMER", "AUTUMN"].indexOf(season.id);
}

/** 今期との差を「今期」「前期」「来期」「N期前」「N期先」で表す */
function relativeSeasonText(season: Season, current: Season) {
  const diff = seasonIndex(season) - seasonIndex(current);
  if (diff === 0) return "今期";
  if (diff === -1) return "前期";
  if (diff === 1) return "来期";
  return diff < 0 ? `${-diff}期前` : `${diff}期先`;
}

type MediaId = (typeof Const.MEDIA_FILTERS)[number]["id"];

const STATUS_FILTERS = [
  { id: "NO_STATE", label: "未選択" },
  ...Const.STATUS_STATE_LIST.map((state) => ({ id: state.id, label: state.label })),
];

const DEFAULT_STATUS_FILTERS = STATUS_FILTERS.map((filter) => filter.id);
const MEDIA_FILTER_IDS: MediaId[] = Const.MEDIA_FILTERS.map((filter) => filter.id);

function byPopularity(a: SeasonWork, b: SeasonWork) {
  return b.watchersCount - a.watchersCount || b.reviewsCount - a.reviewsCount;
}

function statusFilterId(work: SeasonWork) {
  if (!work.viewerStatusState || work.viewerStatusState === "NO_STATE") return "NO_STATE";
  return work.viewerStatusState;
}

function readSeasonWorks(client: ApolloClient, seasonKey: string) {
  try {
    const data = client.readQuery({
      query: currentSeasonWorksGql,
      variables: { seasons: [seasonKey], first: SEASON_WORKS_LIMIT },
    });
    if (!data?.searchWorks) return null;
    const collected: SeasonWork[] = [];
    for (const node of data.searchWorks.nodes ?? []) {
      if (node) collected.push(node);
    }
    return collected.sort(byPopularity);
  } catch {
    return null;
  }
}

export default function AnimeWorks() {
  const client = useApolloClient();
  const router = useRouter();
  const current = currentSeason();
  const pathSeason = worksSeasonFromPathname(usePathname());
  const active = pathSeason !== null;
  const season = pathSeason ?? current;
  const previousSeason = shiftSeason(season, -1);
  const nextSeason = shiftSeason(season, 1);
  const seasonOptions = seasonsBetween(
    seasonFromKey(`${Math.min(SEASON_SELECT_FIRST_YEAR, season.year)}-winter`)!,
    seasonFromKey(`${Math.max(current.year + SEASON_SELECT_YEARS_AHEAD, season.year)}-autumn`)!,
  );
  const [mediaFilters, setMediaFilters] = useState<Set<MediaId>>(() => new Set<MediaId>(["TV"]));
  const [statusFilters, setStatusFilters] = useState<Set<string>>(() => new Set(DEFAULT_STATUS_FILTERS));
  const [filtersReady, setFiltersReady] = useState(false);
  const [works, setWorks] = useState<SeasonWork[]>(() => readSeasonWorks(client, season.key) ?? []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // ステータスを変えた作品は、絞り込みから外れても、絞り込み直すまで残す（続けてチャンネルを選べるように）
  const [changedIds, setChangedIds] = useState<Set<number>>(() => new Set());
  const [loadedSeasonKey, setLoadedSeasonKey] = useState(season.key);

  useEffect(() => {
    const media = getWorksFilter("media", MEDIA_FILTER_IDS);
    if (media) setMediaFilters(new Set(media as MediaId[]));
    const statuses = getWorksFilter("statuses", DEFAULT_STATUS_FILTERS);
    if (statuses) setStatusFilters(new Set(statuses));
    setFiltersReady(true);
  }, []);

  if (active && loadedSeasonKey !== season.key) {
    setLoadedSeasonKey(season.key);
    setWorks(readSeasonWorks(client, season.key) ?? []);
    setError(null);
    setLoading(true);
    setChangedIds(new Set());
  }

  useEffect(() => {
    let cancelled = false;

    if (!active) return;

    const cached = readSeasonWorks(client, season.key);
    if (cached) {
      setWorks(cached);
      setError(null);
    }
    setLoading(true);

    async function load() {
      try {
        const result = await client.query({
          query: currentSeasonWorksGql,
          variables: { seasons: [season.key], first: SEASON_WORKS_LIMIT },
          fetchPolicy: "network-only",
        });
        if (cancelled) return;
        if (result.error) {
          throw result.error;
        }

        const collected: SeasonWork[] = [];
        for (const node of result.data?.searchWorks?.nodes ?? []) {
          if (node) collected.push(node);
        }
        if (!cancelled) setWorks(collected.sort(byPopularity));
      } catch (cause) {
        if (!cancelled && !cached) {
          setError(cause instanceof Error ? cause.message : "取得に失敗しました");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [active, client, season.key]);

  const visibleWorks = works.filter((work) => (
    mediaFilters.has(work.media) && (statusFilters.has(statusFilterId(work)) || changedIds.has(work.annictId))
  ));
  const showLoading = !filtersReady || (loading && works.length === 0);

  const selectedChannels = useSelectedChannels();
  const myChannels = useMyChannels(selectedChannels);
  const workChannels = useWorkChannels(
    visibleWorks.map((work) => work.annictId),
    active && filtersReady && !!myChannels && myChannels.length > 0,
  );

  const handleStatusChanged = (annictId: number, state: StatusState) => {
    setWorks((current) => current.map((work) => (
      work.annictId === annictId ? { ...work, viewerStatusState: state } : work
    )));
    setChangedIds((current) => new Set(current).add(annictId));
    // 以前に選んだチャンネルが残っていることがあるので、取り直す
    selectedChannels.refetch();
  };

  const scrollToTop = () => {
    window.scrollTo(0, 0);
  };

  const toggleMedia = (id: MediaId) => {
    setMediaFilters((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      setWorksFilter("media", MEDIA_FILTER_IDS.filter((value) => next.has(value)));
      return next;
    });
    scrollToTop();
  };

  const toggleStatus = (id: string) => {
    setStatusFilters((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      setWorksFilter("statuses", DEFAULT_STATUS_FILTERS.filter((value) => next.has(value)));
      return next;
    });
    setChangedIds(new Set());
    scrollToTop();
  };

  if (!active) return null;

  return (
    <div className="relative">
      <header className="border-b dark:border-stone-700">
        <h1 className="flex items-center justify-center p-4 text-xl font-bold">
          <Icons id="explore" type="navigation" className="mr-2 text-[1.5em]" />
          <span>見つける</span>
        </h1>
        <p className="px-4 pb-4 -mt-2 text-center text-sm dark:text-white/70">
          {season.label}の作品を人気順に表示します。
        </p>
      </header>
      <div className="sticky top-0 z-10 border-b dark:border-stone-700 bg-white/60 dark:bg-black/60 backdrop-blur-md">
        <nav aria-label="配信時期" className="grid grid-cols-[1fr_auto_1fr] items-stretch border-b dark:border-stone-700">
          <Link
            href={worksSeasonHref(previousSeason)}
            className="flex items-center gap-0.5 px-2 py-2 text-sm dark:text-white/70 hover:text-annict-100"
          >
            <Icons id="chevron_left" type="navigation" className="shrink-0 text-[1.5em]" />
            <span>
              {relativeSeasonText(previousSeason, current)}
              <span className="mt-0.5 block text-xs text-black/50 dark:text-white/70">{previousSeason.label}</span>
            </span>
          </Link>
          <label className="relative flex items-center justify-center px-6 py-2 text-center text-sm font-bold cursor-pointer after:content-[''] after:block after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-8 after:h-1 after:bg-annict-100 after:rounded-full">
            <span className="relative">
              {relativeSeasonText(season, current)}
              <span className="mt-0.5 block text-xs font-normal text-black/50 dark:text-white/70">{season.label}</span>
              {/* ▼ は流れから外し、文字と下線を中央に揃える */}
              <Icons id="arrow_drop_down" type="navigation" className="absolute top-1/2 left-full -translate-y-1/2 text-[1.5em]" />
            </span>
            <select
              aria-label="配信時期を選ぶ"
              className="absolute inset-0 opacity-0 cursor-pointer font-normal text-black dark:text-white dark:scheme-dark"
              value={season.key}
              onChange={(event) => {
                const selected = seasonFromKey(event.target.value);
                if (selected) router.push(worksSeasonHref(selected));
              }}
            >
              {seasonOptions.map((option) => (
                <option key={option.key} value={option.key}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <Link
            href={worksSeasonHref(nextSeason)}
            className="flex items-center justify-end gap-0.5 px-2 py-2 text-right text-sm dark:text-white/70 hover:text-annict-100"
          >
            <span>
              {relativeSeasonText(nextSeason, current)}
              <span className="mt-0.5 block text-xs text-black/50 dark:text-white/70">{nextSeason.label}</span>
            </span>
            <Icons id="chevron_right" type="navigation" className="shrink-0 text-[1.5em]" />
          </Link>
        </nav>
        <div className="relative">
          {!filtersReady && (
            <div className="absolute inset-0 flex items-center justify-center text-2xl text-annict-100">
              <RingSpinner />
            </div>
          )}
          <div className={`grid gap-2 p-4 ${filtersReady ? "" : "invisible"}`} aria-hidden={!filtersReady}>
            <div role="group" aria-label="媒体" className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {Const.MEDIA_FILTERS.map((filter) => (
                <label key={filter.id} className="inline-flex items-center gap-1 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    className="size-3.5 accent-annict-100"
                    checked={mediaFilters.has(filter.id)}
                    onChange={() => toggleMedia(filter.id)}
                  />
                  {filter.label}
                </label>
              ))}
            </div>
            <div role="group" aria-label="視聴ステータス" className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {STATUS_FILTERS.map((filter) => (
                <label key={filter.id} className="inline-flex items-center gap-1 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    className="size-3.5 accent-annict-100"
                    checked={statusFilters.has(filter.id)}
                    onChange={() => toggleStatus(filter.id)}
                  />
                  {filter.label}
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showLoading && (
        <div className="mt-12 text-center text-5xl text-annict-100"><RingSpinner /></div>
      )}
      {error && <p className="p-4 text-red-500">{error}</p>}
      {!showLoading && !error && works.length === 0 && (
        <div className="px-4 pt-6 dark:text-white/70">
          <Icons id="unknow" type="notification" className="table mx-auto mb-4 text-2xl" />
          <p className="text-center">{season.label}の作品はありません。</p>
        </div>
      )}
      {!showLoading && !error && works.length > 0 && visibleWorks.length === 0 && (
        <p className="px-4 py-6 text-center dark:text-white/70">
          {mediaFilters.size === 0 && statusFilters.size === 0
            ? "媒体と視聴ステータスを選択してください。"
            : mediaFilters.size === 0
              ? "媒体を選択してください。"
              : statusFilters.size === 0
                ? "視聴ステータスを選択してください。"
                : "この条件の作品はありません。"}
        </p>
      )}
      {!showLoading && !error && visibleWorks.length > 0 && (
        <p className="px-4 pt-1.5 pb-2 bg-annict-100/70 text-white text-center text-sm tabular-nums">
          {visibleWorks.length.toLocaleString("ja-JP")}件が見つかりました。
        </p>
      )}
      {!showLoading && visibleWorks.length > 0 && myChannels?.length === 0 && (
        <p className="px-4 py-2 text-center text-xs border-b dark:border-stone-700">
          <ChannelSettingLink />と、番組情報があるかを一覧で確認できます。
        </p>
      )}
      {!showLoading && visibleWorks.length > 0 && (
        <ul>
          {visibleWorks.map((work) => (
            <li key={work.annictId} className="border-b dark:border-stone-700">
              <AnimeWorkItem work={work} showStatus={false}>
                <div className="relative z-1 mt-2 w-fit">
                  <Status
                    work={work}
                    compact
                    onChanged={(state) => handleStatusChanged(work.annictId, state)}
                  />
                </div>
                <div className="mt-2">
                  <WorkChannels
                    annictId={work.annictId}
                    statusState={work.viewerStatusState}
                    channels={myChannels?.length === 0 ? [] : workChannels[work.annictId]}
                    myChannels={myChannels}
                    selected={selectedChannels}
                  />
                </div>
              </AnimeWorkItem>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
