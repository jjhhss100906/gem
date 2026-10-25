import assert from "node:assert/strict";
import test from "node:test";
import { simulateBoard } from "../src/domain/boardSimulate.ts";
import { simulateLadder } from "../src/domain/simulate.ts";
import { referenceWires } from "../src/domain/schematic/nets.ts";
import { selfHoldingProblem } from "../src/domain/problems/selfHolding.ts";
import { sequentialStartProblem } from "../src/domain/problems/sequentialStart.ts";
import { timerSequentialProblem } from "../src/domain/problems/timerSequential.ts";
import { timerStopProblem } from "../src/domain/problems/timerStop.ts";
import { twoStopPointsProblem } from "../src/domain/problems/twoStopPoints.ts";

const inputs = ({ pressed = [], tripped = [], timersDone = [] } = {}) => ({
  pressed: new Set(pressed),
  tripped: new Set(tripped),
  timersDone: new Set(timersDone),
});

// 회로도대로(정답대로) 이은 제어판에 입력을 차례로 넣고, 마지막에 켜진 코일 · 램프를 본다.
// EOCR 전원(6-12)은 늘 켜져 있으니 결과에서 뺀다.
const run = (problem, steps) => {
  const wires = referenceWires(problem.answerNets);
  let energized = new Set();
  for (const step of steps) {
    energized = simulateBoard(problem, wires, inputs(step), energized).energized;
  }
  return [...energized].filter((id) => id !== "EOCR").sort();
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
  // GL도 EOCR 10-4 뒤에 있으므로 트립되면 YL만 켜진다.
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

test("sequential start: MC2 starts only after MC1, and PB0 stops both", () => {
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

test("timer sequential: MC2 starts by itself after the timer, PB0 stops everything", () => {
  const problem = timerSequentialProblem;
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

test("two stop points: either stop button turns the motor off", () => {
  const problem = twoStopPointsProblem;
  assert.deepEqual(run(problem, [{ pressed: ["PB1"] }, {}]), ["MC", "RL"]);
  assert.deepEqual(run(problem, [{ pressed: ["PB1"] }, {}, { pressed: ["PB0"] }, {}]), []);
  assert.deepEqual(run(problem, [{ pressed: ["PB1"] }, {}, { pressed: ["PB2"] }, {}]), []);
});

test("lessons behave as their instructions describe", async () => {
  const { LESSONS } = await import("../src/domain/lessons.ts");
  const runLesson = (id, steps) => {
    const lesson = LESSONS.find((item) => item.id === id);
    const kinds = Object.fromEntries(lesson.devices.map(({ id: device, kind }) => [device, kind]));
    let state = new Set();
    for (const step of steps) state = simulateLadder(lesson.rungs, kinds, inputs(step), state);
    return [...state].sort();
  };

  assert.deepEqual(runLesson("path", [{ pressed: ["PB1"] }]), ["RL"]);
  assert.deepEqual(runLesson("path", [{ pressed: ["PB1"] }, {}]), []);
  assert.deepEqual(runLesson("contacts", [{}]), ["GL"]);
  assert.deepEqual(runLesson("coil", [{ pressed: ["PB1"] }]), ["MC", "RL"]);
  assert.deepEqual(runLesson("self-holding", [{ pressed: ["PB1"] }, {}]), ["MC", "RL"]);
  assert.deepEqual(
    runLesson("timer", [{ pressed: ["PB1"] }, {}, { timersDone: ["T"] }]),
    ["MC", "RL", "T"],
  );
});
