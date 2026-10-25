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
  const wires = [
    ["POWER.R", "PB1.1"],
    ["PB1.2", "RL.X1"],
    ["RL.X2", "POWER.T"],
  ];
  assert.deepEqual(runBoard(lampButtonProblem, wires, [{}]).wireSides, ["R", null, "T"]);
});

test("self-holding works on a correctly wired board", () => {
  const wires = chainWiring(selfHoldingProblem.answerNets);
  const result = runBoard(selfHoldingProblem, wires, [{ pressed: ["PB1"] }, {}]);
  // EOCR 전원(6-12)은 늘 켜져 있다.
  assert.deepEqual([...result.energized].sort(), ["EOCR", "MC", "RL"]);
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

for (const problem of PROBLEMS.filter(({ ladder }) => ladder)) {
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

  const wireBetween = (x, y) =>
    wires.findIndex(([a, b]) => (a === x && b === y) || (a === y && b === x));
  const flowingBetween = (x, y) => result.flowing[wireBetween(x, y)];
  const netOf = (terminal) => selfHoldingProblem.answerNets.find((net) => net.includes(terminal));

  // 정지 상태: EOCR 전원과 GL만 켜져 있다.
  assert.deepEqual([...result.energized].sort(), ["EOCR", "GL"]);
  // GL로 가는 길(MC 5-11 → GL)에는 전류가 흐른다.
  const glNet = netOf("GL.X1");
  assert.equal(flowingBetween(glNet[0], glNet[1]), true);
  // 트립 접점(10-5)은 떨어져 있으니 YL 쪽 가지에는 흐르지 않는다.
  const ylNet = netOf("YL.X1");
  assert.equal(flowingBetween(ylNet[0], ylNet[1]), false);
  // MC 코일 쪽도 PB1이 떨어져 있으니 흐르지 않는다.
  const coilNet = netOf("MC.6");
  assert.equal(flowingBetween(coilNet[0], coilNet[1]), false);
});

test("selector, floatless switch, flicker relay and limit switch contacts", async () => {
  const { a, coil, fa, fb, lamp, buzzer, sel, h, v, rails } = await import(
    "../src/domain/schematic/draw.ts"
  );
  const { answerNetsOf } = await import("../src/domain/schematic/nets.ts");
  // 자동(A): FLS 4-3 → RL / 수동(M): LS1 → GL / FR 8-6 → YL, 8-5 → BZ
  const schematic = {
    width: 10,
    height: 8,
    parts: [
      sel("SS", ["C", "A"], "A", 1, 0),
      sel("SS", ["C", "M"], "M", 3, 0),
      coil("FLS", ["6", "5"], 0, 6),
      a("FLS", ["4", "3"], 1, 2),
      lamp("RL", ["X1", "X2"], 1, 6),
      a("LS1", ["1", "2"], 3, 2),
      lamp("GL", ["X1", "X2"], 3, 6),
      coil("FR", ["2", "7"], 5, 6),
      fa("FR", ["8", "6"], 7, 0),
      lamp("YL", ["X1", "X2"], 7, 6),
      fb("FR", ["8", "5"], 9, 0),
      buzzer("BZ", ["1", "2"], 9, 6),
    ],
    wires: [...rails(10, 8), h(2, 0, 1), v(0, 2, 6), v(1, 4, 6), v(3, 4, 6), v(5, 0, 6), v(7, 2, 6), v(9, 2, 6)],
  };
  const problem = {
    devices: [
      { id: "POWER", kind: "POWER" },
      { id: "SS", kind: "SS" },
      { id: "FLS", kind: "FLS" },
      { id: "LS1", kind: "LS" },
      { id: "FR", kind: "FR" },
      { id: "RL", kind: "LAMP" },
      { id: "GL", kind: "LAMP" },
      { id: "YL", kind: "LAMP" },
      { id: "BZ", kind: "BZ" },
    ],
  };
  const wires = chainWiring(answerNetsOf(schematic));
  const run = (step) =>
    [...simulateBoard(problem, wires, { ...inputs(step), ...step.extra }).energized].sort();

  // 수동(M) 기본: LS1을 눌러야 GL. FR은 늘 켜져 있고 기본 박자에서는 BZ만.
  assert.deepEqual(run({ pressed: ["LS1"] }), ["BZ", "FR", "GL"]);
  // 자동(A) + FLS 감지 → RL
  assert.deepEqual(
    run({ extra: { selectors: { SS: "A" }, levels: new Set(["FLS"]) } }),
    ["BZ", "FLS", "FR", "RL"],
  );
  // 플리커가 '붙은' 박자면 YL, 아니면 BZ
  assert.deepEqual(run({ extra: { flickerOn: true } }), ["FR", "YL"]);
});
