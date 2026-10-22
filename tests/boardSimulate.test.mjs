import assert from "node:assert/strict";
import test from "node:test";
import { simulateBoard } from "../src/domain/boardSimulate.ts";
import { PROBLEMS } from "../src/domain/problems/index.ts";
import { simulateLadder } from "../src/domain/simulate.ts";
import { lampButtonProblem } from "../src/domain/problems/lampButton.ts";
import { selfHoldingProblem } from "../src/domain/problems/selfHolding.ts";

const chainWiring = (nets) =>
  nets.flatMap((net) => net.slice(1).map((terminal, i) => [net[i], terminal]));

const inputs = ({ pressed = [], tripped = [], timersDone = [] } = {}) => ({
  pressed: new Set(pressed),
  tripped: new Set(tripped),
  timersDone: new Set(timersDone),
});

const runBoard = (problem, wires, steps) => {
  let energized = new Set();
  let result;
  for (const step of steps) {
    result = simulateBoard(problem, wires, inputs(step), energized);
    energized = result.energized;
  }
  return result;
};

test("a correctly wired lamp lights only while the button is pressed", () => {
  const wires = chainWiring(lampButtonProblem.answerNets);
  assert.deepEqual([...runBoard(lampButtonProblem, wires, [{}]).energized], []);

  const pressed = runBoard(lampButtonProblem, wires, [{ pressed: ["PB1"] }]);
  assert.deepEqual([...pressed.energized], ["RL"]);
  assert.ok(pressed.flowing.every(Boolean));
});

test("a missing wire keeps the lamp off", () => {
  const wires = chainWiring(lampButtonProblem.answerNets).slice(1);
  assert.deepEqual([...runBoard(lampButtonProblem, wires, [{ pressed: ["PB1"] }]).energized], []);
});

test("joining R and T directly is reported as a short circuit", () => {
  const result = runBoard(lampButtonProblem, [["POWER.R", "POWER.T"]], [{}]);
  assert.equal(result.shorted, true);
  assert.deepEqual([...result.energized], []);
});

test("marks which side of the supply each wire is on", () => {
  const wires = chainWiring(lampButtonProblem.answerNets);
  // R-PB1.1 / PB1.2-RL.X1 / RL.X2-T
  assert.deepEqual(runBoard(lampButtonProblem, wires, [{}]).wireSides, ["R", null, "T"]);
});

test("self-holding works on a correctly wired board", () => {
  const wires = chainWiring(selfHoldingProblem.answerNets);
  const result = runBoard(selfHoldingProblem, wires, [{ pressed: ["PB1"] }, {}]);
  assert.deepEqual([...result.energized].sort(), ["MC", "RL"]);
});

// 정답 결선이면 제어판 시뮬레이션과 회로도 시뮬레이션이 같은 결과를 내야 한다.
const SCENARIOS = [
  [{}],
  [{ pressed: ["PB1"] }],
  [{ pressed: ["PB1"] }, {}],
  [{ pressed: ["PB1"] }, {}, { pressed: ["PB0"] }],
  [{ pressed: ["PB1"] }, { tripped: ["EOCR"] }],
  [{ pressed: ["PB1"] }, {}, { timersDone: ["T"] }],
  [{ pressed: ["PB2"] }],
  [{ pressed: ["PB1"] }, {}, { pressed: ["PB2"] }, {}],
  [{ pressed: ["PB1"] }, {}, { pressed: ["PB2"] }, {}, { pressed: ["PB0"] }],
  [{ pressed: ["PB1", "PB2"] }],
];

for (const problem of PROBLEMS) {
  test(`board and ladder agree for the reference wiring of "${problem.id}"`, () => {
    const kinds = Object.fromEntries(problem.devices.map(({ id, kind }) => [id, kind]));
    const wires = chainWiring(problem.answerNets);
    for (const steps of SCENARIOS) {
      let ladder = new Set();
      for (const step of steps) ladder = simulateLadder(problem.ladder, kinds, inputs(step), ladder);
      const board = runBoard(problem, wires, steps);
      assert.deepEqual([...board.energized].sort(), [...ladder].sort(), JSON.stringify(steps));
    }
  });
}

test("shows current only on the path that feeds a lit load, not on dead-end branches", () => {
  const wires = chainWiring(selfHoldingProblem.answerNets);
  const result = runBoard(selfHoldingProblem, wires, [{}]);
  const flowing = (a, b) =>
    result.flowing[wires.findIndex(([x, y]) => x === a && y === b)];

  // 정지 상태: GL만 켜져 있다.
  assert.deepEqual([...result.energized], ["GL"]);
  assert.equal(flowing("POWER.R", "EOCR.95"), true);
  assert.equal(flowing("MC.22", "GL.X1"), true);
  // 트립 접점(97-98)은 떨어져 있으니 95-97 가지에는 전류가 없다.
  assert.equal(flowing("EOCR.95", "EOCR.97"), false);
  // MC 코일 쪽 길도 PB1이 떨어져 있으니 흐르지 않는다.
  assert.equal(flowing("PB1.2", "MC.14"), false);
});
