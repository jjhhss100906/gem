import { a, b, coil, h, lamp, rails, v } from "../schematic/draw.ts";
import { fromSchematic } from "./define.ts";

// 기본: 두 곳에서 기동 — 기동 버튼(a접점) 두 개와 자기유지 접점을 병렬로
export const twoStartPointsProblem = fromSchematic({
  id: "two-start-points",
  level: 2,
  title: "두 곳에서 기동하기",
  description:
    "기동 버튼을 두 곳에 둬요. a접점인 PB1, PB2와 자기유지용 MC 4-10을 모두 나란히(병렬로) 이으면 어느 버튼으로든 켤 수 있어요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동 1)", position: { col: 2, row: 0 } },
    { id: "PB2", kind: "PB_NO", label: "PB2 (기동 2)", position: { col: 3, row: 0 } },
    { id: "MC", kind: "MC12", label: "MC", position: { col: 0, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 1, row: 1 } },
  ],
  schematic: {
    width: 6,
    height: 8,
    parts: [
      b("PB0", ["1", "2"], 1, 0),
      a("PB1", ["1", "2"], 1, 2),
      a("PB2", ["1", "2"], 3, 2),
      a("MC", ["4", "10"], 5, 2),
      coil("MC", ["6", "12"], 1, 6),
      lamp("RL", ["X1", "X2"], 3, 6),
    ],
    wires: [
      ...rails(6, 8),
      h(2, 1, 5),
      h(4, 1, 5),
      v(1, 4, 6),
      v(3, 4, 6),
    ],
  },
});
