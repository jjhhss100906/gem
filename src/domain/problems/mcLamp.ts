import { a, coil, lamp, rails, v } from "../schematic/draw.ts";
import { fromSchematic } from "./define.ts";

// 입문: MC 코일을 켜고 MC a접점으로 램프 켜기
//
// 동작
// - PB1을 누르고 있는 동안 MC 코일(6-12)이 여자되고, MC 4-10이 붙어 RL이 켜진다.
export const mcLampProblem = fromSchematic({
  id: "mc-lamp",
  level: 1,
  title: "MC로 램프 켜기",
  description:
    "PB1을 누르면 MC 코일(6-12)이 켜지고, MC a접점(4-10)이 붙어서 RL이 켜져요. 코일과 접점이 따로따로 연결된다는 걸 익혀 보세요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1", position: { col: 1, row: 0 } },
    { id: "MC", kind: "MC12", label: "MC", position: { col: 2, row: 0 } },
    { id: "RL", kind: "LAMP", label: "RL", position: { col: 1, row: 1 } },
  ],
  schematic: {
    width: 4,
    height: 6,
    parts: [
      a("PB1", ["1", "2"], 1, 0),
      coil("MC", ["6", "12"], 1, 4),
      a("MC", ["4", "10"], 3, 0),
      lamp("RL", ["X1", "X2"], 3, 4),
    ],
    wires: [
      ...rails(4, 6),
      v(1, 2, 4),
      v(3, 2, 4),
    ],
  },
});
