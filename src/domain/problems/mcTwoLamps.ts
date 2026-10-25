import { a, b, coil, lamp, rails, v } from "../schematic/draw.ts";
import { fromSchematic } from "./define.ts";

// 기본: MC a접점 · b접점으로 운전 · 정지 표시등 바꾸기 (자기유지 없음)
export const mcTwoLampsProblem = fromSchematic({
  id: "mc-two-lamps",
  level: 2,
  title: "MC로 운전 · 정지 표시등 바꾸기",
  description:
    "PB1을 누르는 동안 MC가 켜져요. MC a접점(4-10)으로 RL을, MC b접점(5-11)으로 GL을 켜서, MC가 켜지면 RL, 꺼지면 GL이 켜지게 해요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1", position: { col: 1, row: 0 } },
    { id: "MC", kind: "MC12", label: "MC", position: { col: 2, row: 0 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 0, row: 1 } },
    { id: "GL", kind: "LAMP", label: "GL (정지)", position: { col: 1, row: 1 } },
  ],
  schematic: {
    width: 6,
    height: 6,
    parts: [
      a("PB1", ["1", "2"], 1, 0),
      coil("MC", ["6", "12"], 1, 4),
      a("MC", ["4", "10"], 3, 0),
      lamp("RL", ["X1", "X2"], 3, 4),
      b("MC", ["5", "11"], 5, 0),
      lamp("GL", ["X1", "X2"], 5, 4),
    ],
    wires: [
      ...rails(6, 6),
      v(1, 2, 4),
      v(3, 2, 4),
      v(5, 2, 4),
    ],
  },
});
