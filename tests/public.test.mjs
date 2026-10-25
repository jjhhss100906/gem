import assert from "node:assert/strict";
import test from "node:test";
import { simulateBoard } from "../src/domain/boardSimulate.ts";
import { referenceWires } from "../src/domain/schematic/nets.ts";
import { answerNetsOf, schematicProblems } from "../src/domain/schematic/nets.ts";

// 공개문제 회로를 회로도대로(정답대로) 이은 뒤 입력을 차례로 넣고, 켜진 것을 본다.
// EOCR 전원은 늘 켜져 있으니 뺀다.
export const runPublic = (problem, steps) => {
  const wires = referenceWires(problem.answerNets);
  let energized = new Set();
  for (const step of steps) {
    const inputs = {
      pressed: new Set(step.pressed ?? []),
      tripped: new Set(step.tripped ?? []),
      timersDone: new Set(step.timersDone ?? []),
      selectors: step.selectors ?? {},
      levels: new Set(step.levels ?? []),
      flickerOn: step.flickerOn ?? false,
    };
    energized = simulateBoard(problem, wires, inputs, energized).energized;
  }
  return [...energized].filter((id) => id !== "EOCR").sort();
};

test("public 01: auto, manual and trip behave as described", async () => {
  const { public01Problem: p } = await import("../src/domain/problems/public/p01.ts");
  assert.deepEqual(schematicProblems(p.schematic), []);
  assert.ok(answerNetsOf(p.schematic).length > 0);
  // 수동(기본): PB1 → T, 자기유지
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, {}]), ["T"]);
  // 시간이 지나면 MC2 · GL
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, {}, { timersDone: ["T"] }]), ["GL", "MC2", "T"]);
  // PB0으로 정지
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, {}, { pressed: ["PB0"] }, {}]), []);
  // 자동(A) + FLS 감지 → X · MC1 · RL
  assert.deepEqual(
    runPublic(p, [{ selectors: { SS: "A" }, levels: ["FLS"] }]),
    ["FLS", "MC1", "RL", "X"],
  );
  // 트립 → FR, 박자에 따라 BZ 또는 YL
  assert.deepEqual(runPublic(p, [{ tripped: ["EOCR"] }]), ["BZ", "FR"]);
  assert.deepEqual(runPublic(p, [{ tripped: ["EOCR"], flickerOn: true }]), ["FR", "YL"]);
});
