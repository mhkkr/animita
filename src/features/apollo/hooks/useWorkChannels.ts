import { useEffect, useRef, useState } from "react";
import { useApolloClient } from "@apollo/client/react";

import { workChannelsGql } from "~/features/apollo/gql/query/workChannelsGql";
import { channelsOf, type WorkChannel } from "~/libs/channels";

/** 1作品あたりの放送枠が多いので、少しずつ取得する */
const CHUNK_SIZE = 15;

/** 作品の annictId ごとのチャンネル。未取得は undefined、取得失敗は null */
export function useWorkChannels(annictIds: number[], enabled: boolean) {
  const client = useApolloClient();
  const [byWork, setByWork] = useState<Record<number, WorkChannel[] | null>>({});
  const loaded = useRef(new Set<number>());
  const key = annictIds.join(",");

  useEffect(() => {
    if (!enabled || !key) return;
    let cancelled = false;
    const pending = key.split(",").map(Number).filter((id) => !loaded.current.has(id));

    async function load() {
      for (let index = 0; index < pending.length && !cancelled; index += CHUNK_SIZE) {
        const ids = pending.slice(index, index + CHUNK_SIZE);
        const next: Record<number, WorkChannel[] | null> = {};
        try {
          const { data } = await client.query({
            query: workChannelsGql,
            variables: { annictIds: ids, first: ids.length },
            errorPolicy: "all",
          });
          const works = data?.searchWorks?.nodes;
          for (const id of ids) {
            const work = works?.find((node) => node?.annictId === id);
            next[id] = work?.programs ? channelsOf(work.programs) : null;
            if (next[id]) loaded.current.add(id);
          }
        } catch {
          for (const id of ids) next[id] = null;
        }
        setByWork((current) => ({ ...current, ...next }));
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [client, enabled, key]);

  return byWork;
}
