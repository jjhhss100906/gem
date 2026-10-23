import assert from "node:assert/strict";
import test from "node:test";
import { examTimeLimit, formatSeconds } from "../src/domain/exam.ts";
import { PROBLEMS } from "../src/domain/problems/index.ts";
import { lampButtonProblem } from "../src/domain/problems/lampButton.ts";
import { selfHoldingProblem } from "../src/domain/problems/selfHolding.ts";

test("time limits grow with the number of wires", () => {
  // 전선 3개 → 최소 2분
  assert.equal(examTimeLimit(lampButtonProblem), 120);
  // 전선 16개 → 640초 → 11분
  assert.equal(examTimeLimit(selfHoldingProblem), 660);
  for (const problem of PROBLEMS) {
    assert.ok(examTimeLimit(problem) % 60 === 0 && examTimeLimit(problem) >= 120);
  }
});

test("formats seconds as minutes and seconds", () => {
  assert.equal(formatSeconds(0), "0:00");
  assert.equal(formatSeconds(125), "2:05");
  assert.equal(formatSeconds(-3), "0:00");
});
