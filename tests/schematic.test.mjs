import assert from "node:assert/strict";
import test from "node:test";
import { a, b, coil, h, lamp, rails, v } from "../src/domain/schematic/draw.ts";
import { answerNetsOf, schematicProblems } from "../src/domain/schematic/nets.ts";

const sorted = (nets) => nets.map((net) => [...net].sort()).sort((x, y) => x[0].localeCompare(y[0]));

// R ─ PB1(1-2) ─ RL(X1-X2) ─ T 를 세로로 그린 가장 간단한 회로
const simple = {
  width: 2,
  height: 6,
  parts: [a("PB1", ["1", "2"], 1, 0), lamp("RL", ["X1", "X2"], 1, 4)],
  wires: [...rails(2, 6), v(1, 2, 4)],
};

test("derives the answer nets from a simple vertical circuit", () => {
  assert.deepEqual(schematicProblems(simple), []);
  assert.deepEqual(
    sorted(answerNetsOf(simple)),
    sorted([
      ["POWER.R", "PB1.1"],
      ["PB1.2", "RL.X1"],
      ["RL.X2", "POWER.T"],
    ]),
  );
});

test("joins T-junctions but not plain crossings", () => {
  // x=1 기둥에서 y=3 가로선이 x=3 기둥으로 갈라진다(T자). x=2 세로선은 가로선과 엇갈리기만 한다.
  const schematic = {
    width: 4,
    height: 8,
    parts: [
      a("PB1", ["1", "2"], 1, 0),
      coil("MC", ["6", "12"], 1, 6),
      coil("X", ["2", "7"], 3, 6),
      lamp("RL", ["X1", "X2"], 2, 6),
    ],
    wires: [...rails(4, 8), v(1, 2, 6), h(3, 1, 3), v(3, 3, 6), v(2, 0, 6)],
  };
  const nets = sorted(answerNetsOf(schematic));
  assert.ok(nets.some((net) => net.join() === ["MC.6", "PB1.2", "X.2"].join()));
  // RL.X1은 R 쪽 세로선에만 이어지고, 엇갈린 가로선과는 이어지지 않는다.
  assert.ok(nets.some((net) => net.includes("RL.X1") && net.includes("POWER.R")));
  assert.ok(!nets.some((net) => net.includes("RL.X1") && net.includes("PB1.2")));
});

test("finds floating terminals and slanted wires", () => {
  const broken = {
    width: 2,
    height: 6,
    parts: [a("PB1", ["1", "2"], 1, 0), b("PB0", ["1", "2"], 1, 3)],
    wires: [...rails(2, 6), [[1, 2], [0, 3]]],
  };
  const problems = schematicProblems(broken);
  assert.ok(problems.some((text) => text.includes("기울어")));
  assert.ok(problems.some((text) => text.includes("PB0")));
});

test("the same terminal drawn twice counts as one terminal", () => {
  // EOCR 공통 10번을 b접점(10-4)과 a접점(10-5) 두 곳에 그린다.
  const schematic = {
    width: 4,
    height: 6,
    parts: [
      b("EOCR", ["10", "4"], 1, 0),
      a("EOCR", ["10", "5"], 3, 0),
      lamp("GL", ["X1", "X2"], 1, 4),
      lamp("YL", ["X1", "X2"], 3, 4),
    ],
    wires: [...rails(4, 6), v(1, 2, 4), v(3, 2, 4)],
  };
  assert.deepEqual(schematicProblems(schematic), []);
  const nets = answerNetsOf(schematic);
  assert.equal(nets.filter((net) => net.includes("EOCR.10")).length, 1);
});

test("problems drawn as schematics are valid and their answers come from the drawing", async () => {
  const { PROBLEMS } = await import("../src/domain/problems/index.ts");
  const { DEVICE_SPECS } = await import("../src/domain/devices.ts");
  const { mainNets } = await import("../src/domain/schematic/main.ts");
  for (const problem of PROBLEMS.filter(({ schematic }) => schematic)) {
    assert.deepEqual(schematicProblems(problem.schematic), [], problem.id);
    // 정답 = 제어회로 그림 + 주회로
    const main = problem.main ? mainNets(problem.main) : [];
    assert.deepEqual(sorted(problem.answerNets), sorted([...answerNetsOf(problem.schematic), ...main]));
    // 주회로 단자도 모두 제어판 기구에 있어야 한다.
    const terminals = new Set(
      problem.devices.flatMap(({ id, kind }) => DEVICE_SPECS[kind].terminals.map(({ pin }) => `${id}.${pin}`)),
    );
    for (const terminal of main.flat()) assert.ok(terminals.has(terminal), `${problem.id}: ${terminal}`);
    // 회로도에 나온 단자는 모두 제어판 기구에 있어야 한다.
    const kinds = Object.fromEntries(problem.devices.map(({ id, kind }) => [id, kind]));
    for (const part of problem.schematic.parts) {
      const spec = DEVICE_SPECS[kinds[part.ref]];
      assert.ok(spec, `${problem.id}: ${part.ref} 기구 없음`);
      for (const pin of part.pins) {
        assert.ok(spec.terminals.some((terminal) => terminal.pin === pin), `${problem.id}: ${part.ref}.${pin}`);
      }
    }
  }
});
