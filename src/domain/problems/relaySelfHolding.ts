import { a, b, coil, h, lamp, rails, v } from "../schematic/draw.ts";
import { fromSchematic } from "./define.ts";

// 기본: 릴레이로 자기유지 (1-3 자기유지, 8-6 표시등)
export const relaySelfHoldingProblem = fromSchematic({
  id: "relay-self-holding",
  level: 2,
  title: "릴레이 자기유지",
  description:
    "MC 대신 릴레이 X로 자기유지를 만들어요. 코일은 2-7, 자기유지는 a접점 1-3, RL은 다른 a접점 8-6으로 켜요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 2, row: 0 } },
    { id: "X", kind: "RELAY", label: "X (릴레이)", position: { col: 0, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL", position: { col: 1, row: 1 } },
  ],
  schematic: {
    width: 6,
    height: 8,
    parts: [
      b("PB0", ["1", "2"], 1, 0),
      a("PB1", ["1", "2"], 1, 2),
      a("X", ["1", "3"], 3, 2),
      coil("X", ["2", "7"], 1, 6),
      a("X", ["8", "6"], 5, 0),
      lamp("RL", ["X1", "X2"], 5, 6),
    ],
    wires: [
      ...rails(6, 8),
      h(2, 1, 3),
      h(4, 1, 3),
      v(1, 4, 6),
      v(5, 2, 6),
    ],
  },
});
