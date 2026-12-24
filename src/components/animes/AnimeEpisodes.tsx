'use client';

import type { Work, Episode } from '~/features/apollo/generated-types';
import type { LibraryEntriesData } from '~/types/libraryEntries';

import Icons from '~/components/icons/Icons';

import DisplayDate from '~/components/dates/DisplayDate';
import { RecordLink } from '~/components/animes/AnimeEpisode';
import EpisodeTitle from '~/components/animes/EpisodeTitle';

import Const from '~/constants';
import { finalEpisodeAnnictId, firstEpisodeNumber, isSpecialEpisode } from '~/libs/episodes';
import { useEpisodeRatings } from '~/libs/episodeRatings';
import { useEpisodeRatingColor } from '~/libs/useEpisodeRatingColor';
import { useMalEpisodes } from '~/libs/useMalEpisodes';
import { remainingLabel } from '~/libs/remainingTime';

// エピソードが視聴可能かの判定と配信開始時刻を返却する
function episodeStatus(libraryEntries: LibraryEntriesData, work: Work, episodeIndex: number, now: number) {
  if (!libraryEntries) return { available: true, startedAt: '' };

  const entry = libraryEntries?.viewer?.libraryEntries?.nodes?.find(node => node?.work.annictId === work.annictId);

  const channelSomePrograms = work.programs?.nodes?.filter(program => program?.channel.annictId === entry?.nextProgram?.channel.annictId);
  if (!channelSomePrograms) return { available: true, startedAt: '' };

  const program = channelSomePrograms[episodeIndex];
  if (!program) return { available: true, startedAt: '' };

  const startedAt = new Date(program?.startedAt);

  return {
    available: now > startedAt.getTime(),
    startedAt: startedAt
  };
}

export default function Episodes({ work, libraryEntries }: { work: Work, libraryEntries?: LibraryEntriesData }) {
  const episodes = (work.episodes?.nodes ? Array.from(work.episodes?.nodes) : []) as Episode[];
  const [episodeRatings] = useEpisodeRatings();
  const showRatingColor = useEpisodeRatingColor();
  const totalEpisodes = useMalEpisodes(work.malAnimeId);
  const now = Date.now();

  if (episodes.length === 0) {
    return <p className="px-4 py-2 dark:text-white/70">エピソードはありません。</p>;
  }

  episodes.sort((a, b) => (a?.sortNumber as number) - (b?.sortNumber as number));

  const minNumber = firstEpisodeNumber(episodes);
  const showSeasonOrdinal = minNumber != null && minNumber > 1;
  const finalAnnictId = finalEpisodeAnnictId(episodes, totalEpisodes);

  return (
    <table className="w-full">
      <tbody>
        {episodes.map((episode, episodeIndex) => {
          const status = episodeStatus(libraryEntries, work, episodeIndex, now);
          const ratingBg = showRatingColor
            ? Const.RATING_STATE_LIST.find(
              (state) => state.id === episodeRatings[String(episode?.annictId)],
            )?.bgColor
            : undefined;
          const seasonOrdinal = showSeasonOrdinal && !isSpecialEpisode(episode)
            ? (episode.number as number) - minNumber + 1
            : null;

          return (
            <tr key={episode?.annictId} className={`hover:bg-stone-500/30 ${!status.available && 'dark:text-white/70'}`}>
              <td className={`
                hidden sm:table-cell
                w-px whitespace-nowrap pl-4 py-1.5 pt-[.5rem] align-top
                ${!episode?.viewerDidTrack && '!w-0 !pl-2' /* 一話も視聴していない場合アイコンがすべて表示されないので幅の調整をしている */}
              `}>
                {episode?.viewerDidTrack && (
                  <span className="group relative inline-block" role="img" aria-label="視聴済み">
                    <Icons id="WATCHED_CURRENT" type="status_state" className="text-[1.25em] mt-[.15em]" />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded bg-stone-800 px-2 py-1 text-sm text-white opacity-0 transition-opacity group-hover:opacity-100 after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-4 after:border-transparent after:border-t-stone-800"
                    >
                      視聴済み
                    </span>
                  </span>
                )}
              </td>
              
              <td className="w-px whitespace-nowrap pl-4 sm:pl-2 align-top py-1.5 pt-[.5rem]">
                <div className="relative">
                  {seasonOrdinal != null && (
                    <span className="absolute bottom-full left-0 text-[.65rem] leading-tight dark:text-white/70">今期<span className="px-px">{seasonOrdinal}</span>話</span>
                  )}
                  {episode?.numberText}
                </div>
              </td>

              <td
                className={`pl-3 py-1.5 pt-[.5rem] align-top ${!status.available ? 'pr-4' : ''}`}
                colSpan={status.available ? 1 : 2 /* 未配信の場合は記録ボタンがないので記録セルと連結する */}
              >
                <div><EpisodeTitle title={episode?.title} isFinal={finalAnnictId != null && episode?.annictId === finalAnnictId} /></div>
                {!status.available && status.startedAt instanceof Date && (
                  <div className="flex flex-wrap gap-x-2 mt-1 text-sm">
                    <DisplayDate date={status.startedAt} />
                    <span className="shrink-0">あと{remainingLabel(status.startedAt, now)}</span>
                  </div>
                )}
              </td>

              {status.available && (
                <td className="w-px whitespace-nowrap pl-3 pr-4 align-top text-xs py-1.5">
                  <RecordLink
                    className={`inline-flex w-full px-2 py-1.5 border rounded-full ${
                      ratingBg
                        ? `${ratingBg} text-white border-transparent`
                        : `dark:border-stone-500 ${episode?.viewerDidTrack ? "bg-black text-white dark:bg-white dark:text-black" : ""}`
                    }`}
                    episodeAnnictId={episode.annictId}
                    workAnnictId={work.annictId}
                    scroll={false}
                  >
                    <Icons id="edit" type="form" className="text-[1.25em]" />
                    <span className="ml-0.5 mr-1">{episode?.viewerRecordsCount}</span>
                    <span className="flex-1 text-right">記録する</span>
                  </RecordLink>
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}