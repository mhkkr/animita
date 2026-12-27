import type { ChannelSetting } from "~/types/settings";

/** 作品を放送・配信するチャンネルと、その開始日時 */
export type WorkChannel = ChannelSetting & {
  startedAt: string;
};

type ProgramLike = {
  startedAt: string;
  channel: ChannelSetting;
} | null;

/** 放送枠をチャンネルごとにまとめ、開始の早い順に並べる */
export function channelsOf(programs?: { nodes?: ReadonlyArray<ProgramLike> | null } | null): WorkChannel[] {
  const channels = new Map<number, WorkChannel>();
  for (const program of programs?.nodes ?? []) {
    if (!program) continue;
    const { annictId, name } = program.channel;
    const known = channels.get(annictId);
    if (!known || new Date(program.startedAt) < new Date(known.startedAt)) {
      channels.set(annictId, { annictId, name, startedAt: program.startedAt });
    }
  }
  return [...channels.values()].sort(byStartedAt);
}

export function byStartedAt(a: WorkChannel, b: WorkChannel) {
  return new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime();
}

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];
const HALF_YEAR_MS = 183 * 24 * 60 * 60 * 1000;

/** 「1/13(水) 23:00〜」。半年以上離れているときだけ年を付ける */
export function startedAtLabel(startedAt: string, now = Date.now()) {
  const date = new Date(startedAt);
  const year = Math.abs(date.getTime() - now) > HALF_YEAR_MS ? `${date.getFullYear()}/` : "";
  const time = `${date.getHours()}:${date.getMinutes().toString().padStart(2, "0")}`;
  return `${year}${date.getMonth() + 1}/${date.getDate()}(${WEEKDAYS[date.getDay()]}) ${time}〜`;
}
