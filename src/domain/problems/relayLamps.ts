import { a, b, coil, lamp, rails, v } from "../schematic/draw.ts";
import { fromSchematic } from "./define.ts";

// 기본: 릴레이 공통 단자(1)로 a접점 · b접점 쓰기
export const relayLampsProblem = fromSchematic({
  id: "relay-lamps",
  level: 2,
  title: "릴레이로 램프 바꾸기",
  description:
    "PB1을 누르는 동안 릴레이 X가 켜져요. 공통 단자 1번에서 1-3(a접점)으로 RL, 1-4(b접점)로 GL을 켜요. 공통 단자 하나를 두 접점이 같이 쓰는 게 포인트예요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1", position: { col: 1, row: 0 } },
    { id: "X", kind: "RELAY", label: "X (릴레이)", position: { col: 2, row: 0 } },
    { id: "RL", kind: "LAMP", label: "RL", position: { col: 0, row: 1 } },
    { id: "GL", kind: "LAMP", label: "GL", position: { col: 1, row: 1 } },
  ],
  schematic: {
    width: 6,
    height: 6,
    parts: [
      a("PB1", ["1", "2"], 1, 0),
      coil("X", ["2", "7"], 1, 4),
      a("X", ["1", "3"], 3, 0),
      lamp("RL", ["X1", "X2"], 3, 4),
      b("X", ["1", "4"], 5, 0),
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
