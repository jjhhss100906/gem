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
  assert.deepEqual(progress.streak, { count: 1, lastDate: "2026-10-22" });
});

test("review gives half XP and does not duplicate completion", () => {
  let progress = completeItem(EMPTY_PROGRESS, "lesson-a", 10, "2026-10-22");
  progress = completeItem(progress, "lesson-a", 10, "2026-10-22");
  assert.equal(progress.xp, 15);
  assert.deepEqual(progress.completed, ["lesson-a"]);
  assert.equal(progress.streak.count, 1);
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
  assert.deepEqual(
    parseProgress(JSON.stringify({ xp: 5, completed: ["a", 3], streak: { count: 2 } })),
    { xp: 5, completed: ["a"], streak: { count: 2, lastDate: null } },
  );
});
