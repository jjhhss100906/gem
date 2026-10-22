import assert from "node:assert/strict";
import test from "node:test";
import {
  getProblemTerminals,
  gradeWiring,
} from "../src/domain/grading.ts";
import { PROBLEMS } from "../src/domain/problems/index.ts";
import { selfHoldingProblem as problem } from "../src/domain/problems/selfHolding.ts";

// 정답 묶음을 순서대로 이어 붙이는 결선 (A-B, B-C ...)
const chainWiring = (nets) =>
  nets.flatMap((net) => net.slice(1).map((terminal, i) => [net[i], terminal]));

test("accepts the reference wiring", () => {
  const result = gradeWiring(problem, chainWiring(problem.answerNets));

  assert.equal(result.isCorrect, true);
  assert.deepEqual(result.missing, []);
  assert.deepEqual(result.shorts, []);
});

test("accepts a different jumper topology with the same nets", () => {
  // 각 묶음을 첫 단자에 별(star) 모양으로 연결해도 전기적으로 같다.
  const starWiring = problem.answerNets.flatMap((net) =>
    net.slice(1).map((terminal) => [net[0], terminal]),
  );

  assert.equal(gradeWiring(problem, starWiring).isCorrect, true);
});

test("reports a missing connection with its disconnected fragments", () => {
  const wires = chainWiring(problem.answerNets).filter(
    ([a, b]) => !(a === "PB1.2" && b === "MC.14"),
  );
  const result = gradeWiring(problem, wires);

  assert.equal(result.isCorrect, false);
  assert.equal(result.missing.length, 1);
  assert.deepEqual(
    result.missing[0].fragments.map((fragment) => fragment.sort()),
    [["PB1.2"], ["MC.14", "MC.A1"].sort()],
  );
});

test("reports a short between two different nets", () => {
  const wires = [...chainWiring(problem.answerNets), ["MC.44", "MC.22"]];
  const result = gradeWiring(problem, wires);

  assert.equal(result.isCorrect, false);
  assert.equal(result.shorts.length, 1);
  assert.deepEqual(result.shorts[0].netIndexes.sort(), [5, 6]);
});

test("warns when more than two wires land on one terminal", () => {
  const net = problem.answerNets[4]; // T 모선
  const wires = net.slice(1).map((terminal) => [net[0], terminal]);
  const result = gradeWiring(problem, wires);

  assert.deepEqual(
    result.overloadedTerminals.map(({ terminal }) => terminal),
    ["POWER.T"],
  );
});

test("flags wires that point to terminals outside the problem", () => {
  const result = gradeWiring(problem, [
    ...chainWiring(problem.answerNets),
    ["MC.A1", "MC.99"],
  ]);

  assert.equal(result.isCorrect, false);
  assert.deepEqual(result.invalidWires, [["MC.A1", "MC.99"]]);
});

for (const item of PROBLEMS) {
  test(`problem "${item.id}" has consistent answer data`, () => {
    const terminals = new Set(getProblemTerminals(item));
    const seen = new Set();

    for (const net of item.answerNets) {
      assert.ok(net.length >= 2, `net ${net} must join at least two terminals`);
      for (const terminal of net) {
        assert.ok(terminals.has(terminal), `${terminal} is not on the board`);
        assert.ok(!seen.has(terminal), `${terminal} appears in two nets`);
        seen.add(terminal);
      }
    }
  });
}

for (const item of PROBLEMS) {
  test(`problem "${item.id}" accepts its reference wiring within the wire limit`, () => {
    const result = gradeWiring(item, chainWiring(item.answerNets));

    assert.equal(result.isCorrect, true);
    assert.deepEqual(result.overloadedTerminals, []);
  });
}

test("problems are ordered from easy to hard", () => {
  const levels = PROBLEMS.map(({ level }) => level);
  assert.deepEqual(levels, [...levels].sort((a, b) => a - b));
});
