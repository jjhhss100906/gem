import { daysBetween, type Progress } from "./progress.ts";
import { MAX_FREEZES, SHOP_ITEMS, type ShopItem } from "./shop.ts";

// 7일 주기 출석 보상. 연속으로 출석할수록 커지고, 7일째에는 🧊도 준다.
export const ATTENDANCE_CYCLE: { xp: number; freeze?: boolean }[] = [
  { xp: 5 },
  { xp: 10 },
  { xp: 15 },
  { xp: 20 },
  { xp: 25 },
  { xp: 30 },
  { xp: 50, freeze: true },
];

// 🧊를 더 가질 수 없을 때 대신 주는 ⚡
const FREEZE_FALLBACK_XP = 20;

// 연속 출석일이 이만큼 되면 받는 특별 아이템 (상점에서 살 수 없음)
export const ATTENDANCE_MILESTONES: ShopItem[] = SHOP_ITEMS.filter(
  (item) => item.attendanceDays !== undefined,
).sort((a, b) => (a.attendanceDays ?? 0) - (b.attendanceDays ?? 0));

export interface AttendanceReward {
  // 이번 출석이 몇 일 연속인지
  count: number;
  xp: number;
  freeze: boolean;
  items: ShopItem[];
}

export const hasCheckedIn = (progress: Progress, today: string): boolean =>
  progress.attendance.lastDate === today;

// 오늘 출석하면 몇 일 연속이 되는지. 어제 출석했으면 이어지고, 아니면 1일부터.
export function nextAttendanceCount(progress: Progress, today: string): number {
  const { lastDate, count } = progress.attendance;
  if (lastDate === today) return count;
  return lastDate !== null && daysBetween(lastDate, today) === 1 ? count + 1 : 1;
}

// 지금 보여 줄 연속 출석일. 어제나 오늘 출석하지 않았으면 끊긴 것으로 본다.
export function currentAttendance(progress: Progress, today: string): number {
  const { lastDate, count } = progress.attendance;
  if (lastDate === null) return 0;
  return daysBetween(lastDate, today) <= 1 ? count : 0;
}

// n일째(1부터) 출석 보상
export const cycleRewardFor = (count: number) =>
  ATTENDANCE_CYCLE[(count - 1) % ATTENDANCE_CYCLE.length];

// 오늘 출석 체크. 이미 했으면 그대로 돌려준다.
export function checkIn(
  progress: Progress,
  today: string,
): { progress: Progress; reward: AttendanceReward | null } {
  if (hasCheckedIn(progress, today)) return { progress, reward: null };

  const count = nextAttendanceCount(progress, today);
  const cycle = cycleRewardFor(count);
  const canFreeze = cycle.freeze === true && progress.streak.freezes < MAX_FREEZES;
  const xp = cycle.xp + (cycle.freeze && !canFreeze ? FREEZE_FALLBACK_XP : 0);
  const items = ATTENDANCE_MILESTONES.filter(
    (item) => item.attendanceDays === count && !progress.shop.owned.includes(item.id),
  );

  return {
    progress: {
      ...progress,
      xp: progress.xp + xp,
      streak: {
        ...progress.streak,
        freezes: progress.streak.freezes + (canFreeze ? 1 : 0),
      },
      shop: { ...progress.shop, owned: [...progress.shop.owned, ...items.map(({ id }) => id)] },
      attendance: {
        lastDate: today,
        count,
        best: Math.max(progress.attendance.best, count),
        total: progress.attendance.total + 1,
      },
    },
    reward: { count, xp, freeze: canFreeze, items },
  };
}
