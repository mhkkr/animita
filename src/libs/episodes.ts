import type { Episode } from "~/features/apollo/generated-types";

type EpisodeLike = Pick<Episode, "annictId" | "number" | "numberText" | "title">;

/** 閑話・総集編など、今期話数の対象外 */
const SPECIAL_EPISODE_PATTERN = /閑話|総集編|ダイジェスト|特別編|振り返り|ハイライト/;

export function isSpecialEpisode(episode: EpisodeLike | null | undefined) {
  if (!episode) return true;
  if (episode.number == null) return true;
  const text = `${episode.numberText ?? ""} ${episode.title ?? ""}`;
  return SPECIAL_EPISODE_PATTERN.test(text);
}

/** 今期の最初の話数。話数のあるエピソードがなければ null */
export function firstEpisodeNumber(episodes: EpisodeLike[]) {
  const numbers = episodes
    .filter((episode) => !isSpecialEpisode(episode))
    .map((episode) => episode.number as number);
  return numbers.length > 0 ? Math.min(...numbers) : null;
}

/**
 * 最終回の annictId。
 * Annict には放送途中だと一部の話しか登録されていないことがあるので、
 * 登録済みの最後の話ではなく、全話数に達した話を最終回とする。全話数が不明なら null
 */
export function finalEpisodeAnnictId(episodes: EpisodeLike[], totalEpisodes: number | null) {
  // 全1話の作品（映画など）には最終回の表示をしない
  if (!totalEpisodes || totalEpisodes < 2) return null;

  const firstNumber = firstEpisodeNumber(episodes);
  if (firstNumber == null) return null;

  const final = episodes.find((episode) => (
    !isSpecialEpisode(episode) && (episode.number as number) - firstNumber + 1 === totalEpisodes
  ));
  return final?.annictId ?? null;
}
