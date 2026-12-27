"use client";

import Link from "next/link";

import type { StatusState } from "~/features/apollo/generated-types";
import type { SelectedChannels } from "~/features/apollo/hooks/useSelectedChannels";
import type { ChannelSetting } from "~/types/settings";

import Icons from "~/components/icons/Icons";

import { byStartedAt, startedAtLabel, type WorkChannel } from "~/libs/channels";

/** Annict でチャンネルを選んで戻ってきたら、一度だけ callback を呼ぶ */
function onceReturned(callback: () => void) {
  const handle = () => {
    if (document.visibilityState !== "visible") return;
    document.removeEventListener("visibilitychange", handle);
    callback();
  };
  document.addEventListener("visibilitychange", handle);
}

export function ChannelSettingLink() {
  return <Link href="/mypage/setting#channels" className="underline">見るチャンネルを設定する</Link>;
}

/** 自分が見るチャンネルのうち、この作品の番組情報があるものと、Annict で選んだものを表示する */
export default function WorkChannels({
  annictId,
  statusState,
  channels,
  myChannels,
  selected,
  nextChannel,
}: {
  annictId: number;
  statusState?: StatusState | null;
  /** 作品のチャンネル。未取得は undefined、取得失敗は null */
  channels: WorkChannel[] | null | undefined;
  myChannels: ChannelSetting[] | null;
  selected: SelectedChannels;
  /** 次回の放送枠のチャンネル。selected で分からない「一時中断」などの作品に使う */
  nextChannel?: ChannelSetting;
}) {
  // 選んだチャンネルを取得できるのは「見たい」「見てる」だけ
  const selectable = statusState === "WANNA_WATCH" || statusState === "WATCHING";
  let chosen = (selectable && selected.byWork.get(annictId)) || [];
  if (chosen.length === 0 && nextChannel && !(selectable && selected.complete)) {
    chosen = (channels ?? []).filter((channel) => channel.annictId === nextChannel.annictId);
  }
  const chosenIds = new Set(chosen.map((channel) => channel.annictId));
  const myIds = new Set(myChannels?.map((channel) => channel.annictId));
  const available = (channels ?? []).filter((channel) => myIds.has(channel.annictId));
  const list = [...chosen, ...available.filter((channel) => !chosenIds.has(channel.annictId))].sort(byStartedAt);

  const pending = channels === undefined || myChannels === null;
  const canChoose = selectable && selected.complete && chosen.length === 0 && available.length > 0;

  return (
    <div className="grid gap-1 text-xs">
      {list.length > 0 && (
        <ul aria-label="チャンネル" className="flex flex-wrap gap-1">
          {list.map((channel) => {
            const isChosen = chosenIds.has(channel.annictId);
            return (
              <li
                key={channel.annictId}
                className={`flex items-center gap-1 px-1.5 py-0.5 border rounded ${isChosen ? "border-annict-100 bg-annict-100 text-white" : "border-stone-400 dark:border-stone-500"}`}
              >
                {isChosen && <Icons id="WATCHED" type="status_state" className="shrink-0" aria-hidden="true" />}
                <span className="font-bold">{channel.name}</span>
                <span className="tabular-nums">{startedAtLabel(channel.startedAt)}</span>
                {isChosen && <span className="sr-only">選択済み</span>}
              </li>
            );
          })}
        </ul>
      )}
      {pending && list.length === 0 && <p className="dark:text-white/70">チャンネルを確認中…</p>}
      {channels === null && <p className="dark:text-white/70">番組情報を取得できませんでした。</p>}
      {!pending && channels && list.length === 0 && myChannels.length > 0 && (
        <p className="dark:text-white/70 text-black/50">見るチャンネルの番組情報はありません。</p>
      )}
      {canChoose && (
        <p>
          <a
            href={`https://annict.com/works/${annictId}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onceReturned(selected.refetch)}
            className="relative z-1 inline-flex items-center gap-1 underline"
          >
            チャンネル未選択：Annict で選ぶ
            <Icons id="open_in_new" type="link" aria-hidden="true" />
          </a>
        </p>
      )}
    </div>
  );
}
