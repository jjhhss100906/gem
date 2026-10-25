import { a, h, lamp, rails, v } from "../schematic/draw.ts";
import { fromSchematic } from "./define.ts";

// 입문: 병렬 — 버튼 둘 중 하나만 눌러도 켜진다
export const parallelOrProblem = fromSchematic({
  id: "parallel-or",
  level: 1,
  title: "둘 중 하나만 눌러도 켜기 (병렬)",
  description:
    "PB1과 PB2를 나란히(병렬로) 이어요. 길이 두 갈래라서 둘 중 하나만 눌러도 RL이 켜져요. 양쪽 1번끼리, 2번끼리 이어 주면 돼요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1", position: { col: 1, row: 0 } },
    { id: "PB2", kind: "PB_NO", label: "PB2", position: { col: 2, row: 0 } },
    { id: "RL", kind: "LAMP", label: "RL", position: { col: 3, row: 0 } },
  ],
  schematic: {
    width: 4,
    height: 6,
    parts: [
      a("PB1", ["1", "2"], 1, 0),
      a("PB2", ["1", "2"], 3, 0),
      lamp("RL", ["X1", "X2"], 1, 4),
    ],
    wires: [
      ...rails(4, 6),
      h(2, 1, 3),
      v(1, 2, 4),
    ],
  },
});
