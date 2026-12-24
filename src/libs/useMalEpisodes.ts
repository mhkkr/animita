import { useState, useEffect } from "react";

import { targetMal, getMal, setMal, fetchJikanAnime } from "~/libs/mal";

/** MyAnimeList に登録されている全話数。取得中は 0、不明な場合は null */
export function useMalEpisodes(malAnimeId: string | null | undefined): number | null {
  const [episodes, setEpisodes] = useState<number | null>(0);

  useEffect(() => {
    if (!malAnimeId) return;

    const m = targetMal(malAnimeId, getMal());

    if (m) {
      setEpisodes(m.episodes || null);
    } else {
      fetchJikanAnime(malAnimeId)
        .then(response => {
          if (response && response.data) {
            // 全話数が不明でも保存し、同じ作品を何度も取りに行かないようにする
            setEpisodes(response.data.episodes || null);
            setMal(malAnimeId, response.data);
          } else {
            setEpisodes(null);
          }
        })
        .catch(() => {
          setEpisodes(null);
        });
    }
  }, [malAnimeId]);

  return malAnimeId ? episodes : null;
}
