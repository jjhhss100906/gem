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
  // PB1.2가 들어 있는 묶음의 첫 전선을 빼면, 맨 앞 단자 하나만 떨어진다.
  const net = problem.answerNets.find((item) => item.includes("PB1.2"));
  const wires = chainWiring(problem.answerNets).filter(
    ([a, b]) => !(a === net[0] && b === net[1]),
  );
  const result = gradeWiring(problem, wires);

  assert.equal(result.isCorrect, false);
  assert.equal(result.missing.length, 1);
  assert.deepEqual(
    result.missing[0].fragments.map((fragment) => [...fragment].sort()),
    [[net[0]], net.slice(1).sort()],
  );
});

test("reports a short between two different nets", () => {
  // GL 쪽(MC 5-11)과 RL 쪽 단자를 잘못 이으면 두 묶음이 섞인다.
  const wires = [...chainWiring(problem.answerNets), ["MC.11", "RL.X1"]];
  const result = gradeWiring(problem, wires);
  const netOf = (terminal) => problem.answerNets.findIndex((net) => net.includes(terminal));

  assert.equal(result.isCorrect, false);
  assert.equal(result.shorts.length, 1);
  assert.deepEqual(
    [...result.shorts[0].netIndexes].sort(),
    [netOf("MC.11"), netOf("RL.X1")].sort(),
  );
});

test("warns when more than two wires land on one terminal", () => {
  // T 모선 묶음을 한 단자에서 별 모양으로 모두 이으면 그 단자에 3가닥 이상이 물린다.
  const net = problem.answerNets.find((item) => item.includes("POWER.T"));
  const wires = net.slice(1).map((terminal) => [net[0], terminal]);
  const result = gradeWiring(problem, wires);

  assert.ok(net.length >= 4);
  assert.deepEqual(
    result.overloadedTerminals.map(({ terminal }) => terminal),
    [net[0]],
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
