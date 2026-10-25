import { a, b, coil, h, lamp, rails, v } from "../schematic/draw.ts";
import { fromSchematic } from "./define.ts";

// 기본: 릴레이가 자기유지되고, 릴레이 접점으로 MC를 켠다
//
// 동작
// - PB1을 누르면 X가 1-3으로 자기유지된다.
// - X 8-6이 붙어 MC 코일이 켜지고, MC 4-10으로 RL이 켜진다. PB0을 누르면 모두 꺼진다.
export const relayToMcProblem = fromSchematic({
  id: "relay-to-mc",
  level: 2,
  title: "릴레이로 MC 켜기",
  description:
    "버튼은 릴레이 X를 켜고, X 접점(8-6)이 다시 MC를 켜요. 이어서 MC 접점(4-10)이 RL을 켜요. 전기가 차례로 이어지는 걸 따라가 봐요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 2, row: 0 } },
    { id: "X", kind: "RELAY", label: "X (릴레이)", position: { col: 0, row: 1 } },
    { id: "MC", kind: "MC12", label: "MC", position: { col: 1, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 2, row: 1 } },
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
      coil("MC", ["6", "12"], 5, 6),
      a("MC", ["4", "10"], 7, 0),
      lamp("RL", ["X1", "X2"], 7, 6),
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
