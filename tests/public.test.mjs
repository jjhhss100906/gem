import assert from "node:assert/strict";
import test from "node:test";
import { simulateBoard } from "../src/domain/boardSimulate.ts";
import { referenceWires } from "../src/domain/schematic/nets.ts";
import { answerNetsOf, schematicProblems } from "../src/domain/schematic/nets.ts";

// 공개문제 회로를 회로도대로(정답대로) 이은 뒤 입력을 차례로 넣고, 켜진 것을 본다.
// EOCR 전원은 늘 켜져 있으니 뺀다. 주회로도 정답대로 이었으니 MC1이 켜져 있으면 M1이,
// MC2가 켜져 있으면 M2가 돌아야 한다. 이를 확인한 뒤 전동기도 뺀다.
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
    for (const [mc, motor] of [["MC1", "M1"], ["MC2", "M2"]]) {
      assert.equal(energized.has(motor), energized.has(mc), `${problem.id}: ${mc} → ${motor}`);
    }
  }
  return [...energized].filter((id) => !["EOCR", "M1", "M2"].includes(id)).sort();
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

const load = async (n) => {
  const loaded = await import(`../src/domain/problems/public/p${String(n).padStart(2, "0")}.ts`);
  return Object.values(loaded)[0];
};

test("public 02: X · T, then FR alternates MC1 and MC2", async () => {
  const p = await load(2);
  assert.deepEqual(schematicProblems(p.schematic), []);
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, {}]), ["T", "X"]);
  const later = [{ pressed: ["PB1"] }, {}, { timersDone: ["T"] }];
  assert.deepEqual(runPublic(p, later), ["FR", "MC1", "RL", "T", "X"]);
  assert.deepEqual(
    runPublic(p, [...later, { timersDone: ["T"], flickerOn: true }]),
    ["FR", "GL", "MC2", "T", "X"],
  );
  assert.deepEqual(runPublic(p, [{ tripped: ["EOCR"] }]), ["BZ", "YL"]);
});

test("public 03: timer turns X on, then FR contacts pick MC1 or MC2", async () => {
  const p = await load(3);
  assert.deepEqual(schematicProblems(p.schematic), []);
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, {}]), ["T"]);
  assert.deepEqual(
    runPublic(p, [{ pressed: ["PB1"] }, {}, { timersDone: ["T"] }]),
    ["MC1", "RL", "T", "X"],
  );
  assert.deepEqual(runPublic(p, [{ selectors: { SS: "A" }, levels: ["FLS"] }]), ["FLS", "FR"]);
});

test("public 04: X 1-3 feeds MC1 through FR b and MC2 through T b", async () => {
  const p = await load(4);
  assert.deepEqual(schematicProblems(p.schematic), []);
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, {}]), ["FR", "MC1", "RL", "X"]);
  assert.deepEqual(
    runPublic(p, [{ pressed: ["PB1"] }, { flickerOn: true }]),
    ["FR", "GL", "MC2", "T", "X"],
  );
});

test("public 05: FR alternates while timing, then MC2 keeps running", async () => {
  const p = await load(5);
  assert.deepEqual(schematicProblems(p.schematic), []);
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, {}]), ["FR", "MC1", "RL", "T", "X"]);
  assert.deepEqual(
    runPublic(p, [{ pressed: ["PB1"] }, {}, { timersDone: ["T"] }]),
    ["GL", "MC1", "MC2", "RL", "T", "X"],
  );
});

test("public 06: drawing is consistent", async () => {
  const p = await load(6);
  assert.deepEqual(schematicProblems(p.schematic), []);
  assert.deepEqual(
    runPublic(p, [{ selectors: { SS: "A" }, levels: ["FLS"] }]),
    ["FLS", "GL", "MC1", "RL", "X"],
  );
});

test("public 07: FR picks the timer path, then T switches MC1 to MC2", async () => {
  const p = await load(7);
  assert.deepEqual(schematicProblems(p.schematic), []);
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, {}]), ["FR", "MC1", "RL", "T", "X"]);
  assert.deepEqual(
    runPublic(p, [{ pressed: ["PB1"] }, {}, { timersDone: ["T"] }]),
    ["FR", "GL", "MC2", "T", "X"],
  );
  assert.deepEqual(runPublic(p, [{ tripped: ["EOCR"] }]), ["BZ", "YL"]);
});

test("public 08: manual runs both MCs until the timer ends", async () => {
  const p = await load(8);
  assert.deepEqual(schematicProblems(p.schematic), []);
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, {}]), ["GL", "MC1", "MC2", "RL", "T"]);
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, {}, { timersDone: ["T"] }]), ["T"]);
  assert.deepEqual(runPublic(p, [{ tripped: ["EOCR"] }]), ["BZ"]);
});

test("public 09: X runs MC1, timer adds MC2, trip alternates YL and BZ", async () => {
  const p = await load(9);
  assert.deepEqual(schematicProblems(p.schematic), []);
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, {}]), ["MC1", "RL", "T", "X"]);
  assert.deepEqual(
    runPublic(p, [{ pressed: ["PB1"] }, {}, { timersDone: ["T"] }]),
    ["GL", "MC1", "MC2", "RL", "T", "X"],
  );
  assert.deepEqual(runPublic(p, [{ selectors: { SS: "A" }, levels: ["FLS"] }]), ["FLS", "MC1", "RL"]);
  assert.deepEqual(runPublic(p, [{ tripped: ["EOCR"] }]), ["BZ", "FR"]);
  assert.deepEqual(runPublic(p, [{ tripped: ["EOCR"], flickerOn: true }]), ["FR", "YL"]);
});

test("public 10: LS starts a timer that turns the MC on", async () => {
  const p = await load(10);
  assert.deepEqual(schematicProblems(p.schematic), []);
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, {}]), ["WL", "X1"]);
  assert.deepEqual(
    runPublic(p, [{ pressed: ["PB1"] }, { pressed: ["LS1"] }, { pressed: ["LS1"], timersDone: ["T1"] }]),
    ["MC1", "RL", "T1", "X1"],
  );
  assert.deepEqual(
    runPublic(p, [{ pressed: ["PB2"] }, { pressed: ["LS2"] }, { pressed: ["LS2"], timersDone: ["T2"] }]),
    ["GL", "MC2", "T2", "X2"],
  );
  assert.deepEqual(runPublic(p, [{ tripped: ["EOCR"] }]), ["YL"]);
});

test("public 11: timer contact holds X1, and X2 cuts it off", async () => {
  const p = await load(11);
  assert.deepEqual(schematicProblems(p.schematic), []);
  // 시간이 지나기 전에 PB1을 떼면 유지되지 않는다
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, {}]), []);
  const held = [{ pressed: ["PB1"] }, { pressed: ["PB1"], timersDone: ["T1"] }];
  assert.deepEqual(runPublic(p, [...held, { timersDone: ["T1"] }]), ["T1", "WL", "X1"]);
  assert.deepEqual(runPublic(p, [...held, { pressed: ["LS1"], timersDone: ["T1"] }]), ["MC1", "RL", "T1", "X1"]);
  assert.deepEqual(runPublic(p, [...held, { pressed: ["PB2"], timersDone: ["T1"] }]), ["T2", "WL", "X2"]);
});

test("public 12: T1 starts X2 and MC2 without PB2", async () => {
  const p = await load(12);
  assert.deepEqual(schematicProblems(p.schematic), []);
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, {}]), ["T1", "WL", "X1"]);
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, { pressed: ["LS1"] }]), ["MC1", "RL", "X1"]);
  assert.deepEqual(
    runPublic(p, [{ pressed: ["PB1"] }, { timersDone: ["T1"] }]),
    ["GL", "MC2", "T1", "WL", "X1", "X2"],
  );
});

test("public 13: T2 ends the first line after T1 starts the second", async () => {
  const p = await load(13);
  assert.deepEqual(schematicProblems(p.schematic), []);
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, {}]), ["T1", "WL", "X1"]);
  const started = [{ pressed: ["PB1"] }, { timersDone: ["T1"] }];
  assert.deepEqual(runPublic(p, started), ["GL", "MC2", "T1", "T2", "WL", "X1", "X2"]);
  assert.deepEqual(runPublic(p, [...started, { timersDone: ["T1", "T2"] }]), ["GL", "MC2", "X2"]);
});

test("public 14: MC1 needs both LS, MC2 needs either", async () => {
  const p = await load(14);
  assert.deepEqual(schematicProblems(p.schematic), []);
  const both = [{ pressed: ["LS1", "LS2", "PB1"] }, { pressed: ["LS1", "LS2"] }];
  assert.deepEqual(runPublic(p, both), ["MC1", "RL", "T1", "X1", "X2"]);
  assert.deepEqual(runPublic(p, [{ pressed: ["LS1", "LS2", "PB1"] }, { pressed: ["LS1", "LS2"], timersDone: ["T1"] }]), ["WL", "X1", "X2"]);
  assert.deepEqual(runPublic(p, [{ pressed: ["LS1", "PB1"] }, { pressed: ["LS1"] }]), ["WL", "X1"]);
  assert.deepEqual(runPublic(p, [{ pressed: ["LS2", "PB2"] }, { pressed: ["LS2"] }]), ["GL", "MC2", "T2", "X2"]);
});

test("public 15: MC1 needs either LS, MC2 needs both", async () => {
  const p = await load(15);
  assert.deepEqual(schematicProblems(p.schematic), []);
  assert.deepEqual(runPublic(p, [{}]), ["WL"]);
  const one = [{ pressed: ["LS1", "PB1"] }, { pressed: ["LS1"] }];
  assert.deepEqual(runPublic(p, one), ["MC1", "RL", "T1", "X1"]);
  assert.deepEqual(runPublic(p, [...one, { pressed: ["LS1"], timersDone: ["T1"] }]), ["WL", "X1"]);
  assert.deepEqual(runPublic(p, [{ pressed: ["LS1", "PB2"] }, { pressed: ["LS1"] }]), ["WL", "X1"]);
  assert.deepEqual(
    runPublic(p, [{ pressed: ["LS1", "LS2", "PB2"] }, { pressed: ["LS1", "LS2"] }]),
    ["GL", "MC2", "T2", "X1", "X2"],
  );
});

test("public 16: T1 lets PB2 start MC2, T2 swaps MC2 for WL", async () => {
  const p = await load(16);
  assert.deepEqual(schematicProblems(p.schematic), []);
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, {}]), ["MC1", "RL", "X1"]);
  assert.deepEqual(runPublic(p, [{ pressed: ["PB2"] }, {}]), []);
  const second = [{ pressed: ["LS1"] }, { pressed: ["LS1", "PB2"] }, { pressed: ["LS1"] }];
  assert.deepEqual(runPublic(p, second), ["GL", "MC2", "T1", "X2"]);
  assert.deepEqual(
    runPublic(p, [...second, { pressed: ["LS1", "LS2"] }, { pressed: ["LS1", "LS2"], timersDone: ["T2"] }]),
    ["T1", "T2", "WL", "X2"],
  );
});

test("public 17: only one LS lets PB1 start, then T1 and T2 run MC2", async () => {
  const p = await load(17);
  assert.deepEqual(schematicProblems(p.schematic), []);
  const first = [{ pressed: ["LS1", "PB1"] }, { pressed: ["LS1"] }];
  assert.deepEqual(runPublic(p, first), ["MC1", "RL", "T1", "X1"]);
  assert.deepEqual(runPublic(p, [{ pressed: ["LS1", "LS2", "PB1"] }, { pressed: ["LS1", "LS2"] }]), ["X1", "X2"]);
  const second = [
    ...first,
    { pressed: ["LS1"], timersDone: ["T1"] },
    { pressed: ["LS1", "PB2"], timersDone: ["T1"] },
  ];
  assert.deepEqual(runPublic(p, second), ["GL", "MC1", "MC2", "RL", "T1", "T2", "X1"]);
  assert.deepEqual(
    runPublic(p, [...second, { pressed: ["LS1"], timersDone: ["T1", "T2"] }]),
    ["MC1", "RL", "T1", "T2", "WL", "X1"],
  );
});

test("public 18: LS1 alone allows MC1, LS2 alone allows MC2", async () => {
  const p = await load(18);
  assert.deepEqual(schematicProblems(p.schematic), []);
  assert.deepEqual(runPublic(p, [{ pressed: ["PB1"] }, {}]), []);
  const first = [{ pressed: ["LS1", "PB1"] }, { pressed: ["LS1"] }];
  assert.deepEqual(runPublic(p, first), ["MC1", "RL", "T1", "X1"]);
  assert.deepEqual(runPublic(p, [{ pressed: ["LS1", "LS2", "PB1"] }, { pressed: ["LS1", "LS2"] }]), ["X1", "X2"]);
  assert.deepEqual(runPublic(p, [{ pressed: ["LS2", "PB2"] }, { pressed: ["LS2"] }]), ["GL", "MC2", "T2", "X2"]);
  assert.deepEqual(
    runPublic(p, [...first, { pressed: ["LS1"], timersDone: ["T1"] }]),
    ["MC1", "RL", "T1", "WL", "X1"],
  );
});
