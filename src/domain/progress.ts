// 학습 진행 상황: 경험치(XP), 연속 학습일, 끝낸 레슨 · 문제, 상점에서 산 물건
export interface Progress {
  // 지금까지 모은 전체 XP (⚡). 상점에서 쓴 만큼은 spent에 쌓인다.
  xp: number;
  // 끝낸 레슨 ID와 정답을 맞힌 결선 문제 ID
  completed: string[];
  streak: {
    count: number;
    // 마지막으로 학습한 날 (YYYY-MM-DD, 사용자 시간대 기준)
    lastDate: string | null;
    // 가장 길었던 연속 학습일 (상점의 특별 아이템 조건)
    best: number;
    // 하루를 빠져도 연속 기록을 지켜 주는 🧊 개수
    freezes: number;
  };
  shop: {
    spent: number;
    owned: string[];
    equipped: { hat: string | null; wire: string | null };
  };
  // 출석 체크 (공부와 상관없이 하루 한 번)
  attendance: {
    lastDate: string | null;
    // 연속 출석일
    count: number;
    best: number;
    total: number;
  };
  // 오늘 이미 복습해서 ⚡를 받은 레슨 · 문제 (날짜가 바뀌면 비운다)
  reviews: { date: string | null; ids: string[] };
  // 오답 노트: 틀린 퀴즈 문제("레슨ID#번호")와 틀린 결선 문제
  mistakes: {
    quiz: Record<string, MistakeRecord>;
    practice: Record<string, MistakeRecord>;
  };
  // 실전 모드 기록 (결선 문제 ID별)
  exams: Record<string, { bestSeconds: number; passes: number }>;
}

export interface MistakeRecord {
  count: number;
  lastDate: string;
}

export const EMPTY_PROGRESS: Progress = {
  xp: 0,
  completed: [],
  streak: { count: 0, lastDate: null, best: 0, freezes: 0 },
  shop: { spent: 0, owned: [], equipped: { hat: null, wire: null } },
  attendance: { lastDate: null, count: 0, best: 0, total: 0 },
  reviews: { date: null, ids: [] },
  mistakes: { quiz: {}, practice: {} },
  exams: {},
};

// 복습으로 받는 ⚡. 같은 칸은 하루 한 번만 받아서 쉬운 레슨만 반복해 ⚡를 쌓을 수 없다.
export const REVIEW_XP = 2;

// 날짜 문자열 사이의 일 수 (b - a)
export const daysBetween = (a: string, b: string): number =>
  Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);

export const toDateKey = (date: Date): string => {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

// 쓸 수 있는 전기(⚡) = 모은 XP - 쓴 XP
export const balanceOf = (progress: Progress): number =>
  Math.max(0, progress.xp - progress.shop.spent);

// 오늘 학습했다고 기록한다. 어제도 했으면 연속 일수를 늘린다.
// 하루 이상 빠졌어도 빠진 날만큼 🧊가 있으면 그걸 써서 연속 기록을 지킨다.
export function recordStudy(progress: Progress, today: string): Progress {
  const { lastDate, count, best, freezes } = progress.streak;
  if (lastDate === today) return progress;
  const missed = lastDate === null ? Infinity : daysBetween(lastDate, today) - 1;
  const protectedByFreeze = missed >= 1 && missed <= freezes;
  const continues = missed === 0 || protectedByFreeze;
  const nextCount = continues ? count + 1 : 1;
  return {
    ...progress,
    streak: {
      count: nextCount,
      lastDate: today,
      best: Math.max(best, nextCount),
      freezes: protectedByFreeze ? freezes - missed : freezes,
    },
  };
}

// 이번에 끝내면 받을 ⚡. 처음이면 전부, 복습이면 그날 처음 복습할 때만 조금.
export function xpForCompletion(
  progress: Progress,
  itemId: string,
  xp: number,
  today: string,
): number {
  if (!progress.completed.includes(itemId)) return xp;
  const reviewedToday = progress.reviews.date === today && progress.reviews.ids.includes(itemId);
  return reviewedToday ? 0 : REVIEW_XP;
}

// 레슨이나 문제를 끝냈을 때 기록한다.
export function completeItem(
  progress: Progress,
  itemId: string,
  xp: number,
  today: string,
): Progress {
  const isFirst = !progress.completed.includes(itemId);
  const gained = xpForCompletion(progress, itemId, xp, today);
  const studied = recordStudy(progress, today);
  const todaysReviews = studied.reviews.date === today ? studied.reviews.ids : [];
  return {
    ...studied,
    xp: studied.xp + gained,
    completed: isFirst ? [...studied.completed, itemId] : studied.completed,
    reviews: isFirst
      ? studied.reviews
      : { date: today, ids: [...new Set([...todaysReviews, itemId])] },
  };
}

// 오늘 학습하지 않았어도, 빠진 날을 🧊로 메울 수 있으면 연속 기록이 살아 있다.
export function currentStreak(progress: Progress, today: string): number {
  const { lastDate, count, freezes } = progress.streak;
  if (lastDate === null) return 0;
  const missed = daysBetween(lastDate, today) - 1;
  return missed <= freezes ? count : 0;
}

const numberOr = (value: unknown, fallback: number): number =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

const stringsOf = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

const stringOrNull = (value: unknown): string | null =>
  typeof value === "string" ? value : null;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const mistakesOf = (value: unknown): Record<string, MistakeRecord> => {
  if (!isRecord(value)) return {};
  const result: Record<string, MistakeRecord> = {};
  for (const [key, item] of Object.entries(value)) {
    if (isRecord(item) && typeof item.lastDate === "string") {
      result[key] = { count: numberOr(item.count, 1), lastDate: item.lastDate };
    }
  }
  return result;
};

const examsOf = (value: unknown): Progress["exams"] => {
  if (!isRecord(value)) return {};
  const result: Progress["exams"] = {};
  for (const [key, item] of Object.entries(value)) {
    if (isRecord(item) && typeof item.bestSeconds === "number") {
      result[key] = { bestSeconds: item.bestSeconds, passes: numberOr(item.passes, 1) };
    }
  }
  return result;
};

// 예전 버전에서 저장한 기록(상점 정보 없음)도 그대로 읽는다.
export function parseProgress(raw: string | null): Progress {
  if (!raw) return EMPTY_PROGRESS;
  try {
    const value = JSON.parse(raw);
    const count = numberOr(value?.streak?.count, 0);
    return {
      xp: numberOr(value?.xp, 0),
      completed: stringsOf(value?.completed),
      streak: {
        count,
        lastDate: stringOrNull(value?.streak?.lastDate),
        best: Math.max(count, numberOr(value?.streak?.best, 0)),
        freezes: numberOr(value?.streak?.freezes, 0),
      },
      shop: {
        spent: numberOr(value?.shop?.spent, 0),
        owned: stringsOf(value?.shop?.owned),
        equipped: {
          hat: stringOrNull(value?.shop?.equipped?.hat),
          wire: stringOrNull(value?.shop?.equipped?.wire),
        },
      },
      attendance: {
        lastDate: stringOrNull(value?.attendance?.lastDate),
        count: numberOr(value?.attendance?.count, 0),
        best: numberOr(value?.attendance?.best, 0),
        total: numberOr(value?.attendance?.total, 0),
      },
      reviews: {
        date: stringOrNull(value?.reviews?.date),
        ids: stringsOf(value?.reviews?.ids),
      },
      mistakes: {
        quiz: mistakesOf(value?.mistakes?.quiz),
        practice: mistakesOf(value?.mistakes?.practice),
      },
      exams: examsOf(value?.exams),
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}
