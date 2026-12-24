'use client';

import { RingSpinner } from '~/components/spinners/Spinner';

import { useMalEpisodes } from '~/libs/useMalEpisodes';

export default function AllEpisodes({ malAnimeId }: { malAnimeId: string }) {
  const episodes = useMalEpisodes(malAnimeId);

  if (episodes === null) {
    return (
      <span>（全話数不明）</span>
    );
  }

  return (
    <span>（全{episodes ? episodes : <div className="inline mx-2 text-annict-100"><RingSpinner /></div>}話）</span>
  );
}
