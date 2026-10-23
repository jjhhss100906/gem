import assert from "node:assert/strict";
import test from "node:test";
import { simulateLadder } from "../src/domain/simulate.ts";
import { selfHoldingProblem } from "../src/domain/problems/selfHolding.ts";
import { timerStopProblem } from "../src/domain/problems/timerStop.ts";

const kindsOf = (problem) =>
  Object.fromEntries(problem.devices.map(({ id, kind }) => [id, kind]));

const inputs = ({ pressed = [], tripped = [], timersDone = [] } = {}) => ({
  pressed: new Set(pressed),
  tripped: new Set(tripped),
  timersDone: new Set(timersDone),
});

// 입력을 차례로 넣으며 매번 이전 상태를 이어 받는다.
const run = (problem, steps) => {
  let state = new Set();
  for (const step of steps) {
    state = simulateLadder(problem.ladder, kindsOf(problem), inputs(step), state);
  }
  return [...state].sort();
};

test("self-holding: idle shows only the stop lamp", () => {
  assert.deepEqual(run(selfHoldingProblem, [{}]), ["GL"]);
});

test("self-holding: MC stays on after PB1 is released", () => {
  assert.deepEqual(run(selfHoldingProblem, [{ pressed: ["PB1"] }]), ["MC", "RL"]);
  assert.deepEqual(run(selfHoldingProblem, [{ pressed: ["PB1"] }, {}]), ["MC", "RL"]);
});

test("self-holding: PB0 stops the motor", () => {
  assert.deepEqual(
    run(selfHoldingProblem, [{ pressed: ["PB1"] }, {}, { pressed: ["PB0"] }, {}]),
    ["GL"],
  );
});

test("self-holding: EOCR trip cuts the circuit and lights YL", () => {
  assert.deepEqual(
    run(selfHoldingProblem, [{ pressed: ["PB1"] }, { tripped: ["EOCR"] }]),
    ["YL"],
  );
});

test("timer-stop: timer runs with MC and stops it when time is up", () => {
  assert.deepEqual(run(timerStopProblem, [{ pressed: ["PB1"] }, {}]), ["MC", "RL", "T"]);
  assert.deepEqual(
    run(timerStopProblem, [{ pressed: ["PB1"] }, {}, { timersDone: ["T"] }]),
    ["GL"],
  );
});

test("lessons behave as their instructions describe", async () => {
  const { LESSONS } = await import("../src/domain/lessons.ts");
  const lesson = (id) => {
    const found = LESSONS.find((item) => item.id === id);
    return { ladder: found.rungs, devices: found.devices };
  };

  assert.deepEqual(run(lesson("path"), [{ pressed: ["PB1"] }]), ["RL"]);
  assert.deepEqual(run(lesson("path"), [{ pressed: ["PB1"] }, {}]), []);
  assert.deepEqual(run(lesson("contacts"), [{}]), ["GL"]);
  assert.deepEqual(run(lesson("coil"), [{ pressed: ["PB1"] }]), ["MC", "RL"]);
  assert.deepEqual(run(lesson("self-holding"), [{ pressed: ["PB1"] }, {}]), ["MC", "RL"]);
  assert.deepEqual(
    run(lesson("timer"), [{ pressed: ["PB1"] }, {}, { timersDone: ["T"] }]),
    ["MC", "RL", "T"],
  );
});

test("sequential start: MC2 starts only after MC1, and PB0 stops both", async () => {
  const { sequentialStartProblem } = await import("../src/domain/problems/sequentialStart.ts");
  assert.deepEqual(run(sequentialStartProblem, [{ pressed: ["PB2"] }, {}]), []);
  assert.deepEqual(
    run(sequentialStartProblem, [{ pressed: ["PB1"] }, {}, { pressed: ["PB2"] }, {}]),
    ["MC1", "MC2", "RL"],
  );
  assert.deepEqual(
    run(sequentialStartProblem, [
      { pressed: ["PB1"] },
      {},
      { pressed: ["PB2"] },
      {},
      { pressed: ["PB0"] },
      {},
    ]),
    [],
  );
});

test("timer sequential: MC2 starts by itself after the timer, PB0 stops everything", async () => {
  const { timerSequentialProblem: problem } = await import(
    "../src/domain/problems/timerSequential.ts"
  );
  assert.deepEqual(run(problem, [{ pressed: ["PB1"] }, {}]), ["MC1", "T"]);
  assert.deepEqual(
    run(problem, [{ pressed: ["PB1"] }, {}, { timersDone: ["T"] }]),
    ["MC1", "MC2", "RL", "T"],
  );
  assert.deepEqual(
    run(problem, [{ pressed: ["PB1"] }, {}, { timersDone: ["T"] }, { pressed: ["PB0"] }]),
    [],
  );
});

test("two stop points: either stop button turns the motor off", async () => {
  const { twoStopPointsProblem: problem } = await import("../src/domain/problems/twoStopPoints.ts");
  assert.deepEqual(run(problem, [{ pressed: ["PB1"] }, {}]), ["MC", "RL"]);
  assert.deepEqual(run(problem, [{ pressed: ["PB1"] }, {}, { pressed: ["PB0"] }, {}]), []);
  assert.deepEqual(run(problem, [{ pressed: ["PB1"] }, {}, { pressed: ["PB2"] }, {}]), []);
});
