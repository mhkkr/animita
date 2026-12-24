'use client';

import { useState } from 'react';
import Link from 'next/link';

import { useAtomValue } from 'jotai';
import { statusStateIdAtom } from '~/atoms/statusStateIdAtom';

import { StatusState } from '~/features/apollo/generated-types';
import { useUpdateStatus } from '~/features/apollo/hooks/useUpdateStatus';

import Icons from '~/components/icons/Icons';
import { RingSpinner } from '~/components/spinners/Spinner';

import Const from '~/constants';

/** 最終回を記録したあとに、視聴ステータスを「見た」にするか尋ね、変更できたら作品の記録へ案内する */
export default function WatchedPrompt({
  workId,
  workAnnictId,
  onClose,
}: {
  workId: string;
  workAnnictId: number;
  onClose: () => void;
}) {
  const statusStateId = useAtomValue(statusStateIdAtom);
  const { updateStatus, loading, error } = useUpdateStatus(workId);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div role="status" className="mt-4 p-4 border dark:border-stone-500 rounded-md text-center">
        <p className="flex items-center justify-center">
          <Icons id="WATCHED_CURRENT" type="status_state" className="shrink-0 mr-2 text-[1.5em] text-green-500" />
          視聴ステータスを「見た」にしました。
        </p>
        <p className="mt-4 font-bold">続けて、作品全体の感想も書きませんか？</p>
        <Link
          href={`/anime/${workAnnictId}/records#${Const.WORK_RECORD_FORM_ID}`}
          className="mt-4 flex items-center justify-center px-4 py-2 rounded-md bg-pink-600 hover:bg-pink-700 text-white"
        >
          <Icons id="edit" type="form" className="mr-2 text-[1.25em]" />
          作品の記録を書く
        </Link>
      </div>
    );
  }

  if (statusStateId === StatusState.Watched) return null;

  const handleAccept = async () => {
    try {
      await updateStatus(StatusState.Watched);
      setDone(true);
    } catch {
      // エラーは error に入るので下で表示する
    }
  };

  return (
    <div role="status" className="mt-4 p-4 border dark:border-stone-500 rounded-md text-center">
      <p className="font-bold">最終回まで視聴おつかれさまでした！</p>
      <p className="mt-1">視聴ステータスを「見た」にしますか？</p>
      {error && <p className="mt-2 text-red-500">{error.message}</p>}
      <div className="mt-4 flex gap-2">
        <button
          onClick={onClose}
          className="flex-1 px-4 py-2 border dark:border-stone-500 rounded-md"
          type="button"
          disabled={loading}
        >
          そのままにする
        </button>
        <button
          onClick={handleAccept}
          className={`flex flex-1 items-center justify-center px-4 py-2 rounded-md bg-green-500 text-white ${loading ? 'cursor-not-allowed grayscale' : ''}`}
          type="button"
          disabled={loading}
        >
          {loading ?
            <span className="mr-2"><RingSpinner /></span> :
            <Icons id="WATCHED_CURRENT" type="status_state" className="mr-2 text-[1.25em]" />
          }
          見たにする
        </button>
      </div>
    </div>
  );
}
