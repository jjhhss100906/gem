// 학습 진행 상황: 경험치(XP), 연속 학습일, 끝낸 레슨 · 문제
export interface Progress {
  xp: number;
  // 끝낸 레슨 ID와 정답을 맞힌 결선 문제 ID
  completed: string[];
  streak: {
    count: number;
    // 마지막으로 학습한 날 (YYYY-MM-DD, 사용자 시간대 기준)
    lastDate: string | null;
  };
}

export const EMPTY_PROGRESS: Progress = {
  xp: 0,
  completed: [],
  streak: { count: 0, lastDate: null },
};

// 날짜 문자열 사이의 일 수 (b - a)
const daysBetween = (a: string, b: string): number =>
  Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);

export const toDateKey = (date: Date): string => {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

// 오늘 학습했다고 기록한다. 어제도 했으면 연속 일수를 늘리고, 하루라도 빠졌으면 1부터 다시 센다.
export function recordStudy(progress: Progress, today: string): Progress {
  const { lastDate, count } = progress.streak;
  if (lastDate === today) return progress;
  const continues = lastDate !== null && daysBetween(lastDate, today) === 1;
  return { ...progress, streak: { count: continues ? count + 1 : 1, lastDate: today } };
}

// 레슨이나 문제를 끝냈을 때. 처음 끝낸 것만 XP를 다 주고, 복습은 절반만 준다.
export function completeItem(
  progress: Progress,
  itemId: string,
  xp: number,
  today: string,
): Progress {
  const isFirst = !progress.completed.includes(itemId);
  const studied = recordStudy(progress, today);
  return {
    ...studied,
    xp: studied.xp + (isFirst ? xp : Math.ceil(xp / 2)),
    completed: isFirst ? [...studied.completed, itemId] : studied.completed,
  };
}

// 오늘 학습하지 않았고 어제도 안 했으면 연속 기록은 끊긴 것으로 보여 준다.
export function currentStreak(progress: Progress, today: string): number {
  const { lastDate, count } = progress.streak;
  if (lastDate === null) return 0;
  return daysBetween(lastDate, today) <= 1 ? count : 0;
}

export function parseProgress(raw: string | null): Progress {
  if (!raw) return EMPTY_PROGRESS;
  try {
    const value = JSON.parse(raw);
    return {
      xp: Number.isFinite(value?.xp) ? value.xp : 0,
      completed: Array.isArray(value?.completed)
        ? value.completed.filter((item: unknown) => typeof item === "string")
        : [],
      streak: {
        count: Number.isFinite(value?.streak?.count) ? value.streak.count : 0,
        lastDate:
          typeof value?.streak?.lastDate === "string" ? value.streak.lastDate : null,
      },
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}
