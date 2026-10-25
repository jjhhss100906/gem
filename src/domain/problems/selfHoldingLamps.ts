import { a, b, coil, h, lamp, rails, v } from "../schematic/draw.ts";
import { fromSchematic } from "./define.ts";

// 기본: 자기유지 + 운전 · 정지 표시
export const selfHoldingLampsProblem = fromSchematic({
  id: "self-holding-lamps",
  level: 2,
  title: "자기유지 + 운전 · 정지 표시",
  description:
    "자기유지 회로에 표시등 두 개를 더해요. MC 4-10은 자기유지에 쓰고, RL은 MC 코일과 나란히, GL은 MC b접점(5-11)으로 켜요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 2, row: 0 } },
    { id: "MC", kind: "MC12", label: "MC", position: { col: 0, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 1, row: 1 } },
    { id: "GL", kind: "LAMP", label: "GL (정지)", position: { col: 2, row: 1 } },
  ],
  schematic: {
    width: 6,
    height: 8,
    parts: [
      b("PB0", ["1", "2"], 1, 0),
      a("PB1", ["1", "2"], 1, 2),
      a("MC", ["4", "10"], 3, 2),
      coil("MC", ["6", "12"], 1, 6),
      lamp("RL", ["X1", "X2"], 3, 6),
      b("MC", ["5", "11"], 5, 0),
      lamp("GL", ["X1", "X2"], 5, 6),
    ],
    wires: [
      ...rails(6, 8),
      h(2, 1, 3),
      h(4, 1, 3),
      v(1, 4, 6),
      v(3, 4, 6),
      v(5, 2, 6),
    ],
  },
});
