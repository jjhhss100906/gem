import assert from "node:assert/strict";
import test from "node:test";
import {
  EMPTY_PROGRESS,
  completeItem,
  currentStreak,
  parseProgress,
  toDateKey,
} from "../src/domain/progress.ts";

test("first completion gives full XP and starts a streak", () => {
  const progress = completeItem(EMPTY_PROGRESS, "lesson-a", 10, "2026-10-22");
  assert.equal(progress.xp, 10);
  assert.deepEqual(progress.completed, ["lesson-a"]);
  assert.deepEqual(progress.streak, { count: 1, lastDate: "2026-10-22", best: 1, freezes: 0 });
});

test("review gives a little XP once a day and does not duplicate completion", () => {
  let progress = completeItem(EMPTY_PROGRESS, "lesson-a", 10, "2026-10-22");
  progress = completeItem(progress, "lesson-a", 10, "2026-10-22");
  assert.equal(progress.xp, 12);
  // 같은 날 또 복습하면 ⚡ 없음, 다음 날은 다시 받는다.
  progress = completeItem(progress, "lesson-a", 10, "2026-10-22");
  assert.equal(progress.xp, 12);
  progress = completeItem(progress, "lesson-a", 10, "2026-10-23");
  assert.equal(progress.xp, 14);
  assert.deepEqual(progress.completed, ["lesson-a"]);
  assert.equal(progress.streak.count, 2);
});

test("studying on consecutive days grows the streak, a gap resets it", () => {
  let progress = completeItem(EMPTY_PROGRESS, "a", 10, "2026-10-30");
  progress = completeItem(progress, "b", 10, "2026-10-31");
  progress = completeItem(progress, "c", 10, "2026-11-01");
  assert.equal(progress.streak.count, 3);

  progress = completeItem(progress, "d", 10, "2026-11-03");
  assert.equal(progress.streak.count, 1);
});

test("shows a broken streak as zero", () => {
  const progress = completeItem(EMPTY_PROGRESS, "a", 10, "2026-10-20");
  assert.equal(currentStreak(progress, "2026-10-21"), 1);
  assert.equal(currentStreak(progress, "2026-10-22"), 0);
});

test("formats local dates", () => {
  assert.equal(toDateKey(new Date(2026, 0, 5)), "2026-01-05");
});

test("restores only well-formed progress", () => {
  assert.deepEqual(parseProgress(null), EMPTY_PROGRESS);
  assert.deepEqual(parseProgress("oops"), EMPTY_PROGRESS);
  // 상점 정보가 없던 예전 기록도 읽힌다.
  assert.deepEqual(
    parseProgress(JSON.stringify({ xp: 5, completed: ["a", 3], streak: { count: 2 } })),
    {
      xp: 5,
      completed: ["a"],
      streak: { count: 2, lastDate: null, best: 2, freezes: 0 },
      shop: { spent: 0, owned: [], equipped: { hat: null, wire: null } },
      attendance: { lastDate: null, count: 0, best: 0, total: 0 },
      reviews: { date: null, ids: [] },
      mistakes: { quiz: {}, practice: {} },
      exams: {},
    },
  );
});

test("keeps the best streak even after the streak resets", () => {
  let progress = completeItem(EMPTY_PROGRESS, "a", 10, "2026-10-01");
  progress = completeItem(progress, "b", 10, "2026-10-02");
  progress = completeItem(progress, "c", 10, "2026-10-03");
  progress = completeItem(progress, "d", 10, "2026-10-10");
  assert.equal(progress.streak.count, 1);
  assert.equal(progress.streak.best, 3);
});

test("a streak freeze covers a missed day", () => {
  let progress = completeItem(EMPTY_PROGRESS, "a", 10, "2026-10-01");
  progress = { ...progress, streak: { ...progress.streak, freezes: 1 } };
  // 10월 2일을 빠져도 3일에 이어서 하면 🧊 하나를 쓰고 연속 기록이 이어진다.
  assert.equal(currentStreak(progress, "2026-10-03"), 1);
  progress = completeItem(progress, "b", 10, "2026-10-03");
  assert.equal(progress.streak.count, 2);
  assert.equal(progress.streak.freezes, 0);
  // 🧊가 없으면 다시 끊긴다.
  assert.equal(currentStreak(progress, "2026-10-05"), 0);
});
