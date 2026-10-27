import assert from "node:assert/strict";
import test from "node:test";
import { simulateBoard } from "../src/domain/boardSimulate.ts";
import { gradeWiring } from "../src/domain/grading.ts";
import { mainMotorProblem } from "../src/domain/problems/mainMotor.ts";
import { mainTwoMotorsProblem } from "../src/domain/problems/mainTwoMotors.ts";
import { PUBLIC_PROBLEMS } from "../src/domain/problems/public/index.ts";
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

const motorIds = (problem) => new Set(problem.devices.filter(({ kind }) => kind === "MOTOR").map(({ id }) => id));
const running = (problem, result) => [...result.energized].filter((id) => motorIds(problem).has(id)).sort();

test("main circuit nets follow the phases from supply to motor, with the fuse tap and earth", () => {
  assert.deepEqual(mainNets(mainMotorProblem.main), [
    ["SUPPLY.L1", "MCCB.1"],
    ["SUPPLY.L2", "MCCB.3"],
    ["SUPPLY.L3", "MCCB.5"],
    ["MCCB.2", "EOCR.1", "F.1"],
    ["MCCB.4", "EOCR.2", "F.2"],
    ["MCCB.6", "EOCR.3"],
    ["EOCR.7", "MC.1"],
    ["EOCR.8", "MC.2"],
    ["EOCR.9", "MC.3"],
    ["MC.7", "M.U"],
    ["MC.8", "M.V"],
    ["MC.9", "M.W"],
    ["SUPPLY.PE", "M.PE"],
  ]);
});

test("a branch joins each phase to every following stage", () => {
  const nets = mainNets(mainTwoMotorsProblem.main);
  assert.ok(nets.some((net) => net.join() === "EOCR.7,MC1.1,MC2.1"));
  assert.ok(nets.some((net) => net.join() === "MC2.9,M2.W"));
  assert.ok(nets.some((net) => net.join() === "SUPPLY.PE,M1.PE,M2.PE"));
});

test("the control circuit rails hang off the fuse outputs", () => {
  for (const problem of [mainMotorProblem, mainTwoMotorsProblem, ...PUBLIC_PROBLEMS]) {
    assert.ok(!problem.devices.some(({ kind }) => kind === "POWER"), problem.id);
    const top = problem.answerNets.find((net) => net.includes("F.3"));
    const bottom = problem.answerNets.find((net) => net.includes("F.4"));
    assert.ok(top.length >= 2 && bottom.length >= 2, problem.id);
    assert.notEqual(top, bottom);
  }
});

test("main circuit problems have clean control schematics and include main wiring in the answer", () => {
  for (const problem of [mainMotorProblem, mainTwoMotorsProblem]) {
    assert.deepEqual(schematicProblems(problem.schematic), []);
    for (const net of mainNets(problem.main)) {
      assert.ok(problem.answerNets.some((answer) => net.every((t) => answer.includes(t))), net.join());
    }
  }
  // 접지를 빼먹으면 정답이 아니다.
  const noEarth = referenceWires(mainMotorProblem.answerNets).filter(([a]) => a !== "SUPPLY.PE");
  assert.equal(gradeWiring(mainMotorProblem, noEarth).isCorrect, false);
});

test("the motor turns only while MC is held and the breaker is on", () => {
  const p = mainMotorProblem;
  const wires = referenceWires(p.answerNets);
  assert.deepEqual(running(p, run(p, wires, [{}])), []);
  const started = run(p, wires, [{ pressed: ["PB1"] }, {}]);
  assert.deepEqual(running(p, started), ["M"]);
  assert.equal(started.reversed.size, 0);
  // 주회로 전선에도 전기가 흐른다.
  const flowing = wires.filter((_, i) => started.flowing[i]).map(([a]) => a);
  assert.ok(flowing.includes("SUPPLY.L1") && flowing.includes("MC.7"));
  // MCCB를 내리면 제어회로도 꺼져서 다시 올려도 멈춰 있다.
  assert.deepEqual(running(p, run(p, wires, [{ pressed: ["PB1"] }, {}, { breakersOff: ["MCCB"] }, {}])), []);
  assert.deepEqual([...run(p, wires, [{ breakersOff: ["MCCB"] }]).energized], []);
  // EOCR이 트립되면 MC가 꺼져 멈춘다.
  assert.deepEqual(running(p, run(p, wires, [{ pressed: ["PB1"] }, {}, { tripped: ["EOCR"] }])), []);
});

test("swapping two phases makes the motor turn backwards", () => {
  const p = mainMotorProblem;
  const wires = referenceWires(p.answerNets).map(([a, b]) => {
    if (a === "MC.7" && b === "M.U") return ["MC.7", "M.V"];
    if (a === "MC.8" && b === "M.V") return ["MC.8", "M.U"];
    return [a, b];
  });
  const result = run(p, wires, [{ pressed: ["PB1"] }, {}]);
  assert.deepEqual(running(p, result), ["M"]);
  assert.deepEqual([...result.reversed], ["M"]);
  assert.equal(gradeWiring(p, wires).isCorrect, false);
});

test("joining two phases, or a phase and earth, is a main circuit short", () => {
  const wires = referenceWires(mainMotorProblem.answerNets);
  for (const extra of [["SUPPLY.L3", "MCCB.3"], ["M.W", "M.PE"]]) {
    const result = run(mainMotorProblem, [...wires, extra], [{ pressed: ["PB1"] }, {}]);
    assert.equal(result.mainShorted, true, extra.join());
    assert.deepEqual(running(mainMotorProblem, result), []);
  }
});

test("two motors start in order", () => {
  const p = mainTwoMotorsProblem;
  const wires = referenceWires(p.answerNets);
  assert.deepEqual(running(p, run(p, wires, [{ pressed: ["PB2"] }, {}])), []);
  assert.deepEqual(running(p, run(p, wires, [{ pressed: ["PB1"] }, {}])), ["M1"]);
  const both = [{ pressed: ["PB1"] }, {}, { pressed: ["PB2"] }, {}];
  assert.deepEqual(running(p, run(p, wires, both)), ["M1", "M2"]);
  assert.deepEqual(running(p, run(p, wires, [...both, { pressed: ["PB0"] }])), []);
});
