import assert from "node:assert/strict";
import test from "node:test";
import { gradeWiring } from "../src/domain/grading.ts";
import { getNextHint } from "../src/domain/hint.ts";
import { PROBLEMS } from "../src/domain/problems/index.ts";
import { lampButtonProblem as problem } from "../src/domain/problems/lampButton.ts";

test("suggests a connection on an empty board", () => {
  assert.deepEqual(getNextHint(problem, []), {
    type: "connect",
    from: "POWER.R",
    to: "PB1.1",
  });
});

test("asks to remove a wrong wire first", () => {
  const wrong = ["POWER.R", "RL.X1"];
  assert.deepEqual(getNextHint(problem, [["PB1.2", "RL.X1"], wrong]), {
    type: "remove",
    wire: wrong,
  });
});

test("says done when the wiring is complete", () => {
  const wires = [
    ["POWER.R", "PB1.1"],
    ["PB1.2", "RL.X1"],
    ["RL.X2", "POWER.T"],
  ];
  assert.deepEqual(getNextHint(problem, wires), { type: "done" });
});

for (const item of PROBLEMS) {
  test(`following hints solves "${item.id}" within the wire limit`, () => {
    let wires = [];
    for (let step = 0; step < 120; step += 1) {
      const hint = getNextHint(item, wires);
      if (hint.type === "done") break;
      assert.equal(hint.type, "connect");
      wires = [...wires, [hint.from, hint.to]];
    }
    const result = gradeWiring(item, wires);
    assert.equal(result.isCorrect, true);
    assert.deepEqual(result.overloadedTerminals, []);
  });
}

test("counts how many of the needed wires are already in place", async () => {
  const { getWiringProgress } = await import("../src/domain/hint.ts");
  assert.deepEqual(getWiringProgress(problem, []), { done: 0, total: 3 });
  assert.deepEqual(getWiringProgress(problem, [["POWER.R", "PB1.1"]]), { done: 1, total: 3 });
  assert.deepEqual(
    getWiringProgress(problem, [
      ["POWER.R", "PB1.1"],
      ["PB1.2", "RL.X1"],
      ["RL.X2", "POWER.T"],
    ]),
    { done: 3, total: 3 },
  );
});
