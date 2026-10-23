import assert from "node:assert/strict";
import test from "node:test";
import { layoutLadder, SLOT_WIDTH } from "../src/features/ladder/ladderLayout.ts";
import { PROBLEMS } from "../src/domain/problems/index.ts";
import { selfHoldingProblem as problem } from "../src/domain/problems/selfHolding.ts";

const ladderElements = (rungs) =>
  rungs.flatMap((rung) =>
    rung.segments.flatMap((segment) =>
      segment.type === "parallel" ? segment.branches.flat() : [segment],
    ),
  );

test("every ladder element refers to a device on the board", () => {
  for (const item of PROBLEMS.filter(({ ladder }) => ladder)) {
    const deviceIds = new Set(item.devices.map(({ id }) => id));
    for (const element of ladderElements(item.ladder)) {
      assert.ok(deviceIds.has(element.ref), `${item.id}: ${element.ref}`);
    }
  }
});

test("places every element once, between the rails", () => {
  const layout = layoutLadder(problem.ladder);

  assert.equal(layout.elements.length, ladderElements(problem.ladder).length);
  for (const { x, y } of layout.elements) {
    assert.ok(x - SLOT_WIDTH / 2 >= layout.leftRailX);
    assert.ok(x + SLOT_WIDTH / 2 <= layout.rightRailX);
    assert.ok(y > layout.railTop && y < layout.railBottom);
  }
  const keys = new Set(layout.elements.map(({ x, y }) => `${x},${y}`));
  assert.equal(keys.size, layout.elements.length);
});

test("puts coils and lamps right before the right rail", () => {
  const layout = layoutLadder(problem.ladder);
  const loads = layout.elements.filter(({ element }) => element.type !== "contact");

  assert.equal(loads.length, problem.ladder.length);
  for (const { x } of loads) {
    assert.equal(x, layout.rightRailX - SLOT_WIDTH / 2);
  }
});

test("joins parallel branches with vertical lines", () => {
  const layout = layoutLadder([
    {
      segments: [
        {
          type: "parallel",
          branches: [
            [{ type: "contact", ref: "A", normally: "NO", label: "A" }],
            [
              { type: "contact", ref: "B", normally: "NO", label: "B" },
              { type: "contact", ref: "C", normally: "NC", label: "C" },
            ],
          ],
        },
        { type: "coil", ref: "X", label: "X" },
      ],
    },
  ]);

  const vertical = layout.lines.filter(({ x1, x2 }) => x1 === x2);
  assert.deepEqual(
    vertical.map(({ x1 }) => x1),
    [layout.leftRailX, layout.leftRailX + 2 * SLOT_WIDTH],
  );
  // 짧은 가지(A)는 블록 끝까지 선으로 이어진다.
  assert.ok(
    layout.lines.some(
      ({ x1, x2, y1, y2 }) =>
        y1 === y2 &&
        x1 === layout.leftRailX + SLOT_WIDTH &&
        x2 === layout.leftRailX + 2 * SLOT_WIDTH,
    ),
  );
});

test("aligns a trailing block of parallel coils to the right rail", () => {
  const layout = layoutLadder([
    {
      segments: [
        { type: "contact", ref: "A", normally: "NO", label: "A" },
        {
          type: "parallel",
          branches: [
            [
              { type: "contact", ref: "T", normally: "NC", label: "T", timed: true },
              { type: "coil", ref: "MC", label: "MC" },
            ],
            [{ type: "coil", ref: "T", label: "T" }],
          ],
        },
      ],
    },
  ]);

  const coils = layout.elements.filter(({ element }) => element.type === "coil");
  assert.deepEqual(
    coils.map(({ x }) => x),
    [layout.rightRailX - SLOT_WIDTH / 2, layout.rightRailX - SLOT_WIDTH / 2],
  );
  // 블록 왼쪽만 세로선으로 잇고 오른쪽은 모선이 대신한다.
  const vertical = layout.lines.filter(({ x1, x2 }) => x1 === x2);
  assert.deepEqual(
    vertical.map(({ x1 }) => x1),
    [layout.leftRailX + SLOT_WIDTH],
  );
});
