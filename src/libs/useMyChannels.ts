"use client";

import { useEffect, useMemo, useState } from "react";

import type { SelectedChannels } from "~/features/apollo/hooks/useSelectedChannels";
import { getMyChannels } from "~/libs/settings";
import type { ChannelSetting } from "~/types/settings";

/**
 * 自分が見るチャンネル。Annict のチャンネル設定は API で取得できないので、アニみたの設定を使う。
 * 未設定なら、Annict で選んだことのあるチャンネルで代用する。準備ができるまでは null。
 */
export function useMyChannels(selected: SelectedChannels): ChannelSetting[] | null {
  const [saved, setSaved] = useState<ChannelSetting[] | null | undefined>(undefined);

  useEffect(() => {
    setSaved(getMyChannels());
  }, []);

  const { byWork, loading } = selected;

  return useMemo(() => {
    if (saved === undefined) return null;
    if (saved) return saved;
    if (loading) return null;
    const channels = new Map<number, ChannelSetting>();
    for (const list of byWork.values()) {
      for (const { annictId, name } of list) channels.set(annictId, { annictId, name });
    }
    return [...channels.values()];
  }, [saved, byWork, loading]);
}
