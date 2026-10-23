import assert from "node:assert/strict";
import test from "node:test";
import {
  ATTENDANCE_CYCLE,
  checkIn,
  currentAttendance,
  hasCheckedIn,
} from "../src/domain/attendance.ts";
import { EMPTY_PROGRESS } from "../src/domain/progress.ts";

const dayOf = (n) => {
  const date = new Date(Date.UTC(2026, 0, 1 + n));
  return date.toISOString().slice(0, 10);
};

// 첫날부터 days일 동안 하루도 빠짐없이 출석한다.
const attendDays = (days, start = EMPTY_PROGRESS) => {
  let progress = start;
  const rewards = [];
  for (let i = 0; i < days; i += 1) {
    const result = checkIn(progress, dayOf(i));
    progress = result.progress;
    rewards.push(result.reward);
  }
  return { progress, rewards };
};

test("first check-in gives the day-1 reward and only once a day", () => {
  const first = checkIn(EMPTY_PROGRESS, "2026-10-23");
  assert.equal(first.reward.count, 1);
  assert.equal(first.reward.xp, ATTENDANCE_CYCLE[0].xp);
  assert.equal(first.progress.xp, ATTENDANCE_CYCLE[0].xp);
  assert.equal(hasCheckedIn(first.progress, "2026-10-23"), true);

  const again = checkIn(first.progress, "2026-10-23");
  assert.equal(again.reward, null);
  assert.equal(again.progress, first.progress);
});

test("rewards grow each consecutive day and day 7 adds a streak freeze", () => {
  const { progress, rewards } = attendDays(7);
  assert.deepEqual(
    rewards.map(({ xp }) => xp),
    ATTENDANCE_CYCLE.map(({ xp }) => xp),
  );
  assert.equal(rewards[6].freeze, true);
  assert.equal(progress.streak.freezes, 1);
  assert.equal(progress.attendance.count, 7);
});

test("missing a day starts the count over", () => {
  let { progress } = attendDays(3);
  progress = checkIn(progress, dayOf(5)).progress;
  assert.equal(progress.attendance.count, 1);
  assert.equal(progress.attendance.best, 3);
  assert.equal(progress.attendance.total, 4);
  assert.equal(currentAttendance(progress, dayOf(7)), 0);
});

test("long attendance streaks unlock the special items", () => {
  const week = attendDays(7);
  assert.deepEqual(week.rewards[6].items.map(({ id }) => id), ["hat-medal"]);
  assert.ok(week.progress.shop.owned.includes("hat-medal"));

  const month = attendDays(30);
  assert.deepEqual(
    month.rewards.flatMap(({ items }) => items.map(({ id }) => id)),
    ["hat-medal", "wire-gold", "hat-star"],
  );
});

test("gives lightning instead of a freeze when freezes are full", () => {
  const full = { ...EMPTY_PROGRESS, streak: { ...EMPTY_PROGRESS.streak, freezes: 2 } };
  const { rewards } = attendDays(7, full);
  assert.equal(rewards[6].freeze, false);
  assert.equal(rewards[6].xp, ATTENDANCE_CYCLE[6].xp + 20);
});
