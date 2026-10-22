import assert from "node:assert/strict";
import test from "node:test";
import {
  addWire,
  parseStoredWires,
  removeWire,
} from "../src/features/board/wiring.ts";
import { getBoardSize, getTerminalPoints } from "../src/features/board/geometry.ts";
import { PROBLEMS } from "../src/domain/problems/index.ts";

test("adds a wire once regardless of direction", () => {
  const once = addWire([], "MC.A1", "PB1.2");
  assert.deepEqual(addWire(once, "PB1.2", "MC.A1"), once);
  assert.deepEqual(addWire(once, "MC.A1", "MC.A1"), once);
});

test("removes a wire regardless of direction", () => {
  const wires = addWire(addWire([], "MC.A1", "PB1.2"), "MC.13", "PB0.2");
  assert.deepEqual(removeWire(wires, ["PB1.2", "MC.A1"]), [["MC.13", "PB0.2"]]);
});

test("restores only well-formed stored wires", () => {
  assert.deepEqual(parseStoredWires(null), []);
  assert.deepEqual(parseStoredWires("not json"), []);
  assert.deepEqual(
    parseStoredWires(JSON.stringify([["MC.A1", "PB1.2"], ["bad"], [1, 2]])),
    [["MC.A1", "PB1.2"]],
  );
});

for (const problem of PROBLEMS) {
  test(`places every terminal of "${problem.id}" inside the board without overlap`, () => {
    const { width, height } = getBoardSize(problem);
    const points = [...getTerminalPoints(problem).values()];
    const keys = new Set(points.map(({ x, y }) => `${x},${y}`));

    assert.equal(keys.size, points.length);
    for (const { x, y } of points) {
      assert.ok(x > 0 && x < width && y > 0 && y < height);
    }
  });
}

test("reflows devices into fewer columns for narrow screens", async () => {
  const { reflowDevices } = await import("../src/features/board/geometry.ts");
  for (const problem of PROBLEMS) {
    const narrow = reflowDevices(problem, 2);
    assert.ok(narrow.devices.every(({ position }) => position.col < 2));
    assert.equal(narrow.devices.length, problem.devices.length);
    const cells = new Set(narrow.devices.map(({ position }) => `${position.col},${position.row}`));
    assert.equal(cells.size, narrow.devices.length);
  }
});
