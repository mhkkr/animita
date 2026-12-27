'use client';

import { Listbox, ListboxOptions, ListboxOption, ListboxButton } from '@headlessui/react';

import { useUpdateStatus } from '~/features/apollo/hooks/useUpdateStatus';
import type { StatusState, Work } from '~/features/apollo/generated-types';

import Icons from '~/components/icons/Icons';
import { RingSpinner } from '~/components/spinners/Spinner';

import Const from '~/constants';

type State = {
  id: string,
  label: string,
  color?: string,
  bgColor?: string,
};

const NO_STATUS: State = { id: "NO_STATE", label: "未選択" };
const STATUS_CHOICES = [NO_STATUS, ...Const.STATUS_STATE_LIST];

function resolveStatus(statusId?: string | null): State {
  if (!statusId || statusId === NO_STATUS.id) {
    return NO_STATUS;
  }
  return Const.STATUS_STATE_LIST.find((state) => state.id === statusId) ?? NO_STATUS;
}

export default function Status({
  work,
  compact = false,
  onChanged,
}: {
  work: Pick<Work, 'id' | 'viewerStatusState'>;
  /** 一覧に並べる小さい表示 */
  compact?: boolean;
  onChanged?: (state: StatusState) => void;
}) {
  // 未選択もボタンに出す。
  const displayState = resolveStatus(work.viewerStatusState);

  const { updateStatus, loading: ul, error: ue } = useUpdateStatus(work.id);

  const buttonClass = displayState.bgColor
    ? `${displayState.bgColor} text-white`
    : "bg-black text-white dark:bg-white dark:text-gray-900";

  if (ul) return <div className={`text-center text-annict-100 ${compact ? "w-24 text-2xl" : "text-3xl"}`}><RingSpinner /></div>;
  if (ue && !compact) return <p className="text-red-500">{ue.message}</p>;

  return (
    <>
      <Listbox value={displayState}>
        <ListboxButton className={`flex items-center justify-center rounded-lg ${compact ? 'pr-3 pl-2 py-1 text-xs' : 'w-full pr-4 pl-3 py-2'} ${buttonClass}`}>
          <Icons id={`${displayState.id}_CURRENT`} type="status_state" className={`text-[1.5em] ${compact ? "mr-1" : "mr-2"}`} />
          <span>{displayState.label}</span>
        </ListboxButton>
        <ListboxOptions
          anchor={compact ? 'bottom start' : 'bottom'}
          transition
          className={`z-50 mt-2 ${compact ? 'w-40' : 'w-[calc(100%_-_2rem)] sm:w-auto'} border dark:border-stone-500 bg-white dark:bg-black rounded-lg overflow-hidden shadow-xl origin-top transition duration-200 ease-out data-[closed]:scale-95 data-[closed]:opacity-0`}
        >
          {STATUS_CHOICES.map((state) => (
            <ListboxOption
              key={state.id}
              onClick={() => {
                // 失敗時は error に入り、ボタンの代わりに表示する
                updateStatus(state.id as StatusState)
                  .then(() => onChanged?.(state.id as StatusState))
                  .catch(() => {});
              }}
              value={state}
              disabled={ul}
              className={`
                flex items-center p-2 w-full cursor-pointer
                hover:bg-stone-200 data-[focus]:bg-stone-200
                dark:hover:bg-white/20 dark:data-[focus]:bg-white/20
                ${displayState.id === state.id ? 'font-bold' : ''}
              `}
            >
              {displayState.id === state.id ?
                <Icons id={`${state.id}_CURRENT`} type="status_state" className="text-[1.5em] mr-2" /> :
                <Icons id={state.id} type="status_state" className="text-[1.5em] mr-2" />
              }
              <span>{state.label}</span>
            </ListboxOption>
          ))}
        </ListboxOptions>
      </Listbox>
      {ue && <p className="mt-1 text-xs text-red-500">{ue.message}</p>}
    </>
  )
}