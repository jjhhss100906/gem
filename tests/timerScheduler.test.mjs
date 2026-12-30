import assert from "node:assert/strict";
import test from "node:test";
import { createTimerScheduler } from "../src/features/simulation/timerScheduler.ts";

const setup = (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const done = [];
  return { done, scheduler: createTimerScheduler((id) => done.push(id), 3000) };
};

test("starting another timer does not restart a running one", (t) => {
  const { done, scheduler } = setup(t);
  scheduler.sync(["T1"]);
  t.mock.timers.tick(2000);
  scheduler.sync(["T1", "T2"]);
  t.mock.timers.tick(1000);
  assert.deepEqual(done, ["T1"]);
  scheduler.sync(["T2"]);
  t.mock.timers.tick(2000);
  assert.deepEqual(done, ["T1", "T2"]);
});

test("a timer that turns off starts over when it turns on again", (t) => {
  const { done, scheduler } = setup(t);
  scheduler.sync(["T1"]);
  t.mock.timers.tick(2000);
  scheduler.sync([]);
  scheduler.sync(["T1"]);
  t.mock.timers.tick(2999);
  assert.deepEqual(done, []);
  t.mock.timers.tick(1);
  assert.deepEqual(done, ["T1"]);
});

test("clear stops every timer and sync can start them again", (t) => {
  const { done, scheduler } = setup(t);
  scheduler.sync(["T1", "T2"]);
  scheduler.clear();
  t.mock.timers.tick(3000);
  assert.deepEqual(done, []);
  scheduler.sync(["T1"]);
  t.mock.timers.tick(3000);
  assert.deepEqual(done, ["T1"]);
});
