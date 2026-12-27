"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@apollo/client/react";

import { workChannelsGql } from "~/features/apollo/gql/query/workChannelsGql";
import { useSelectedChannels } from "~/features/apollo/hooks/useSelectedChannels";
import type { ChannelSetting } from "~/types/settings";

import { STREAM_GROUPS } from "~/libs/streams";
import { currentSeason } from "~/libs/season";
import { setMyChannels } from "~/libs/settings";
import { useMyChannels } from "~/libs/useMyChannels";

/** チャンネルの候補を集める作品数。今期の人気作品の番組情報から集める */
const SOURCE_WORKS = 15;

function byName(a: ChannelSetting, b: ChannelSetting) {
  return a.name.localeCompare(b.name, "ja");
}

export default function MyChannels() {
  const initial = useMyChannels(useSelectedChannels());
  const [edited, setEdited] = useState<ChannelSetting[] | null>(null);
  const mine = edited ?? initial;

  const [seasonKey, setSeasonKey] = useState<string | null>(null);
  useEffect(() => {
    setSeasonKey(currentSeason().key);
  }, []);

  const { data, loading, error } = useQuery(workChannelsGql, {
    variables: { seasons: seasonKey ? [seasonKey] : [], first: SOURCE_WORKS },
    skip: !seasonKey,
    errorPolicy: "all",
  });

  const { streams, others } = useMemo(() => {
    const streams = new Map<number, ChannelSetting>();
    const others = new Map<number, ChannelSetting>();
    for (const work of data?.searchWorks?.nodes ?? []) {
      for (const program of work?.programs?.nodes ?? []) {
        if (!program) continue;
        const { annictId, name, channelGroup } = program.channel;
        (STREAM_GROUPS.has(channelGroup.name) ? streams : others).set(annictId, { annictId, name });
      }
    }
    // 候補にない選択済みのチャンネルも外せるようにする
    for (const channel of initial ?? []) {
      if (!streams.has(channel.annictId) && !others.has(channel.annictId)) streams.set(channel.annictId, channel);
    }
    return { streams: [...streams.values()].sort(byName), others: [...others.values()].sort(byName) };
  }, [data, initial]);

  const toggle = (channel: ChannelSetting, checked: boolean) => {
    const rest = (mine ?? []).filter((item) => item.annictId !== channel.annictId);
    const next = checked ? [...rest, channel] : rest;
    setMyChannels(next);
    setEdited(next);
  };

  const renderList = (channels: ChannelSetting[]) => (
    <ul className="flex flex-wrap gap-x-4 gap-y-2">
      {channels.map((channel) => (
        <li key={channel.annictId}>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              className="size-4 accent-annict-100"
              checked={mine?.some((item) => item.annictId === channel.annictId) ?? false}
              onChange={(event) => toggle(channel, event.target.checked)}
            />
            {channel.name}
          </label>
        </li>
      ))}
    </ul>
  );

  const ready = mine !== null && !!seasonKey && !(loading && !data);

  return (
    <section id="channels" className="scroll-mt-14">
      <header className="px-4">
        <h1 className="text-lg font-bold">見るチャンネル</h1>
        <p className="mt-1 text-sm">
          「見つける」とアニメ詳細で、選んだチャンネルの番組情報があるかを表示します。
        </p>
        <p className="mt-1 pl-[1em] indent-[-1em] text-xs dark:text-white/70">
          ※Annict のチャンネル設定は API で取得できないため、ここで選んでください。選ぶまでは、「見たい」「見てる」の作品に Annict で選んだチャンネルを使います。
        </p>
      </header>

      <div className="mt-4 px-4">
        {!ready && <p>読み込み中…</p>}
        {ready && error && !data && <p className="mb-2 text-red-500">チャンネルの候補を取得できませんでした。</p>}
        {ready && renderList(streams)}
        {ready && others.length > 0 && (
          <details className="mt-4">
            <summary className="cursor-pointer">テレビ局など</summary>
            <div className="mt-2">{renderList(others)}</div>
          </details>
        )}
      </div>
    </section>
  );
}
