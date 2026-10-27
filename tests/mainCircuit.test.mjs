import assert from "node:assert/strict";
import test from "node:test";
import { simulateBoard } from "../src/domain/boardSimulate.ts";
import { gradeWiring } from "../src/domain/grading.ts";
import { mainMotorProblem } from "../src/domain/problems/mainMotor.ts";
import { mainTwoMotorsProblem } from "../src/domain/problems/mainTwoMotors.ts";
import { mainNets } from "../src/domain/schematic/main.ts";
import { referenceWires, schematicProblems } from "../src/domain/schematic/nets.ts";

// 입력을 차례로 넣고 마지막 결과를 돌려준다.
const run = (problem, wires, steps) => {
  let energized = new Set();
  let result;
  for (const step of steps) {
    const inputs = {
      pressed: new Set(step.pressed ?? []),
      tripped: new Set(step.tripped ?? []),
      timersDone: new Set(),
      breakersOff: new Set(step.breakersOff ?? []),
    };
    result = simulateBoard(problem, wires, inputs, energized);
    energized = result.energized;
  }
  return result;
};

const running = (result) =>
  [...result.energized].filter((id) => id.startsWith("M") && !id.startsWith("MC")).sort();

test("main circuit nets follow the phases from supply to motor", () => {
  assert.deepEqual(mainNets(mainMotorProblem.main), [
    ["SUPPLY.R", "MCCB.1"],
    ["SUPPLY.S", "MCCB.3"],
    ["SUPPLY.T", "MCCB.5"],
    ["MCCB.2", "EOCR.1"],
    ["MCCB.4", "EOCR.2"],
    ["MCCB.6", "EOCR.3"],
    ["EOCR.7", "MC.1"],
    ["EOCR.8", "MC.2"],
    ["EOCR.9", "MC.3"],
    ["MC.7", "M.U"],
    ["MC.8", "M.V"],
    ["MC.9", "M.W"],
  ]);
});

test("a branch joins each phase to every following stage", () => {
  const nets = mainNets(mainTwoMotorsProblem.main);
  assert.ok(nets.some((net) => net.join() === "EOCR.7,MC1.1,MC2.1"));
  assert.ok(nets.some((net) => net.join() === "MC2.9,M2.W"));
});

test("main circuit problems have clean control schematics and include main wiring in the answer", () => {
  for (const problem of [mainMotorProblem, mainTwoMotorsProblem]) {
    assert.deepEqual(schematicProblems(problem.schematic), []);
    for (const net of mainNets(problem.main)) {
      assert.ok(problem.answerNets.some((answer) => net.every((t) => answer.includes(t))), net.join());
    }
  }
  // 제어회로만 이으면 정답이 아니다.
  const controlOnly = referenceWires(mainMotorProblem.answerNets).filter(
    ([a]) => !a.startsWith("SUPPLY") && !a.startsWith("MCCB") && !a.startsWith("M.") && !/^(EOCR|MC)\.[1-9]$/.test(a),
  );
  assert.equal(gradeWiring(mainMotorProblem, controlOnly).isCorrect, false);
});

test("the motor turns only while MC is held and the breaker is on", () => {
  const wires = referenceWires(mainMotorProblem.answerNets);
  assert.deepEqual(running(run(mainMotorProblem, wires, [{}])), []);
  const started = run(mainMotorProblem, wires, [{ pressed: ["PB1"] }, {}]);
  assert.deepEqual(running(started), ["M"]);
  assert.equal(started.reversed.size, 0);
  // 주회로 전선에도 전기가 흐른다.
  const flowing = wires.filter((_, i) => started.flowing[i]).map(([a]) => a);
  assert.ok(flowing.includes("SUPPLY.R") && flowing.includes("MC.7"));
  // MCCB를 내리면 멈춘다.
  assert.deepEqual(running(run(mainMotorProblem, wires, [{ pressed: ["PB1"] }, { breakersOff: ["MCCB"] }])), []);
  // EOCR이 트립되면 MC가 꺼져 멈춘다.
  assert.deepEqual(running(run(mainMotorProblem, wires, [{ pressed: ["PB1"] }, {}, { tripped: ["EOCR"] }])), []);
});

test("swapping two phases makes the motor turn backwards", () => {
  const wires = referenceWires(mainMotorProblem.answerNets).map(([a, b]) => {
    if (a === "MC.7" && b === "M.U") return ["MC.7", "M.V"];
    if (a === "MC.8" && b === "M.V") return ["MC.8", "M.U"];
    return [a, b];
  });
  const result = run(mainMotorProblem, wires, [{ pressed: ["PB1"] }, {}]);
  assert.deepEqual(running(result), ["M"]);
  assert.deepEqual([...result.reversed], ["M"]);
  assert.equal(gradeWiring(mainMotorProblem, wires).isCorrect, false);
});

test("joining two phases is reported as a main circuit short", () => {
  const wires = [...referenceWires(mainMotorProblem.answerNets), ["SUPPLY.R", "SUPPLY.S"]];
  const result = run(mainMotorProblem, wires, [{ pressed: ["PB1"] }, {}]);
  assert.equal(result.mainShorted, true);
  assert.deepEqual(running(result), []);
});

test("two motors start in order", () => {
  const wires = referenceWires(mainTwoMotorsProblem.answerNets);
  assert.deepEqual(running(run(mainTwoMotorsProblem, wires, [{ pressed: ["PB2"] }, {}])), []);
  assert.deepEqual(running(run(mainTwoMotorsProblem, wires, [{ pressed: ["PB1"] }, {}])), ["M1"]);
  assert.deepEqual(
    running(run(mainTwoMotorsProblem, wires, [{ pressed: ["PB1"] }, {}, { pressed: ["PB2"] }, {}])),
    ["M1", "M2"],
  );
  assert.deepEqual(
    running(run(mainTwoMotorsProblem, wires, [{ pressed: ["PB1"] }, {}, { pressed: ["PB2"] }, {}, { pressed: ["PB0"] }])),
    [],
  );
});
