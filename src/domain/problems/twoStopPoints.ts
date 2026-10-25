import { a, b, coil, h, lamp, rails, v } from "../schematic/draw.ts";
import { fromSchematic } from "./define.ts";

// 기본: 두 곳에서 정지 — 정지 버튼(b접점) 두 개를 직렬로
export const twoStopPointsProblem = fromSchematic({
  id: "two-stop-points",
  level: 2,
  title: "두 곳에서 정지하기",
  description:
    "정지 버튼을 두 곳에 둬요. b접점인 PB0과 PB2를 한 줄로(직렬로) 이으면 둘 중 아무거나 눌러도 길이 끊겨 MC가 꺼져요. RL은 MC 코일과 나란히 켜져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지 1)", position: { col: 1, row: 0 } },
    { id: "PB2", kind: "PB_NC", label: "PB2 (정지 2)", position: { col: 2, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 3, row: 0 } },
    { id: "MC", kind: "MC12", label: "MC", position: { col: 0, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 1, row: 1 } },
  ],
  schematic: {
    width: 4,
    height: 10,
    parts: [
      b("PB0", ["1", "2"], 1, 0),
      b("PB2", ["1", "2"], 1, 2),
      a("PB1", ["1", "2"], 1, 4),
      a("MC", ["4", "10"], 3, 4),
      coil("MC", ["6", "12"], 1, 8),
      lamp("RL", ["X1", "X2"], 3, 8),
    ],
    wires: [
      ...rails(4, 10),
      h(4, 1, 3),
      h(6, 1, 3),
      v(1, 6, 8),
      v(3, 6, 8),
    ],
  },
});
