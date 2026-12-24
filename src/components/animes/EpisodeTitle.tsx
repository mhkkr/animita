"use client";

import Const from "~/constants";
import { useFinalEpisodeLabel } from "~/libs/useFinalEpisodeLabel";

export default function EpisodeTitle({ title, isFinal }: { title: string | null | undefined; isFinal: boolean }) {
  const showLabel = useFinalEpisodeLabel();
  const text = title || Const.EPISODE_TITLE_UNDEFINED;
  // 登録タイトルにすでに【最終回】が付いている場合は重複させない
  if (!showLabel || !isFinal || text.includes("【最終回】")) return <>{text}</>;

  return (
    <>
      {/* 【 の左と 】 の右にある半角分の余白を詰める。フォントの対応に左右されないよう palt / halt は使わない */}
      <span className="-mx-[.5em] whitespace-nowrap [text-spacing-trim:space-all]">【最終回】</span>
      {text}
    </>
  );
}
