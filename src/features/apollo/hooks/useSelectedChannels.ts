import { useMemo } from "react";
import { useQuery } from "@apollo/client/react";

import { viewerProgramsGql } from "~/features/apollo/gql/query/viewerProgramsGql";
import { channelsOf, type WorkChannel } from "~/libs/channels";

const VIEWER_PROGRAMS_LIMIT = 1000;

export type SelectedChannels = {
  /** 作品の annictId ごとの、Annict で選んだチャンネル */
  byWork: Map<number, WorkChannel[]>;
  /** すべて取得できたか。false のときは「未選択」と言い切れない */
  complete: boolean;
  loading: boolean;
  refetch: () => void;
};

/** 「見たい」「見てる」の作品について、Annict で選んだチャンネルを返す */
export function useSelectedChannels(): SelectedChannels {
  const { data, loading, error, refetch } = useQuery(viewerProgramsGql, {
    variables: { first: VIEWER_PROGRAMS_LIMIT },
    // チャンネルは Annict 側で選ぶので、キャッシュだけだと古いままになる
    fetchPolicy: "cache-and-network",
    // 削除された作品が混ざるとエラーになるが、残りは使える
    errorPolicy: "all",
  });

  const programs = data?.viewer?.programs;

  const byWork = useMemo(() => {
    type Nodes = NonNullable<NonNullable<typeof programs>["nodes"]>;
    const grouped = new Map<number, Nodes>();
    for (const node of programs?.nodes ?? []) {
      if (!node) continue;
      const nodes = grouped.get(node.work.annictId);
      if (nodes) nodes.push(node);
      else grouped.set(node.work.annictId, [node]);
    }
    return new Map([...grouped].map(([annictId, nodes]) => [annictId, channelsOf({ nodes })]));
  }, [programs]);

  return {
    byWork,
    complete: !!programs && !error && !programs.pageInfo.hasNextPage,
    loading: loading && !data,
    refetch: () => {
      refetch().catch(() => {});
    },
  };
}
