import { a, b, coil, h, lamp, rails, v } from "../schematic/draw.ts";
import { fromSchematic } from "./define.ts";

// 기본: 자기유지만 연습
//
// 동작
// - PB1을 눌렀다 떼도 MC 4-10이 길을 이어 MC가 계속 켜진다(자기유지). RL은 MC 코일과 나란히 켜진다.
// - PB0을 누르면 길이 끊겨 MC가 꺼진다.
export const basicSelfHoldingProblem = fromSchematic({
  id: "basic-self-holding",
  level: 2,
  title: "자기유지 기본",
  description:
    "PB1을 눌렀다 떼도 MC가 계속 켜져 있도록 MC a접점(4-10)을 PB1과 나란히 이어요. PB0을 누르면 꺼져요. RL은 MC 코일과 나란히 달아서 MC가 켜져 있는 동안 켜져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 2, row: 0 } },
    { id: "MC", kind: "MC12", label: "MC", position: { col: 0, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 1, row: 1 } },
  ],
  schematic: {
    width: 4,
    height: 8,
    parts: [
      b("PB0", ["1", "2"], 1, 0),
      a("PB1", ["1", "2"], 1, 2),
      a("MC", ["4", "10"], 3, 2),
      coil("MC", ["6", "12"], 1, 6),
      lamp("RL", ["X1", "X2"], 3, 6),
    ],
    wires: [
      ...rails(4, 8),
      h(2, 1, 3),
      h(4, 1, 3),
      v(1, 4, 6),
      v(3, 4, 6),
    ],
  },
});
