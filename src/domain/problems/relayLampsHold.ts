import { a, b, coil, h, lamp, rails, v } from "../schematic/draw.ts";
import { fromSchematic } from "./define.ts";

// 기본: 릴레이 자기유지 + 공통 8번으로 운전 · 정지 표시
export const relayLampsHoldProblem = fromSchematic({
  id: "relay-lamps-hold",
  level: 2,
  title: "릴레이 자기유지 + 운전 · 정지 표시",
  description:
    "릴레이 X를 1-3으로 자기유지하고, 공통 8번에서 8-6(a접점)으로 RL, 8-5(b접점)로 GL을 켜요. 공통 단자 하나에서 두 램프가 갈라져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 2, row: 0 } },
    { id: "X", kind: "RELAY", label: "X (릴레이)", position: { col: 0, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 1, row: 1 } },
    { id: "GL", kind: "LAMP", label: "GL (정지)", position: { col: 2, row: 1 } },
  ],
  schematic: {
    width: 8,
    height: 8,
    parts: [
      b("PB0", ["1", "2"], 1, 0),
      a("PB1", ["1", "2"], 1, 2),
      a("X", ["1", "3"], 3, 2),
      coil("X", ["2", "7"], 1, 6),
      a("X", ["8", "6"], 5, 0),
      lamp("RL", ["X1", "X2"], 5, 6),
      b("X", ["8", "5"], 7, 0),
      lamp("GL", ["X1", "X2"], 7, 6),
    ],
    wires: [
      ...rails(8, 8),
      h(2, 1, 3),
      h(4, 1, 3),
      v(1, 4, 6),
      v(5, 2, 6),
      v(7, 2, 6),
    ],
  },
});
