import { a, b, coil, h, lamp, rails, ta, v } from "../schematic/draw.ts";
import { fromSchematic } from "./define.ts";

// 시험형: 타이머 지연 기동 — MC1이 켜지고 일정 시간 뒤 MC2가 저절로 켜진다
//
// 동작
// - PB1을 누르면 MC1이 자기유지되고 타이머 T가 시간을 센다.
// - 설정 시간이 지나면 T 8-6이 붙어 MC2가 켜지고, RL(MC2와 나란히)이 켜진다.
// - PB0을 누르면 MC1 · T가 꺼지고, T 8-6이 떨어져 MC2도 꺼진다.
export const timerSequentialProblem = fromSchematic({
  id: "timer-sequential",
  level: 3,
  title: "타이머 지연 기동 회로",
  description:
    "PB1로 MC1을 켜면 타이머가 시간을 세고, 시간이 지나면 한시 a접점(8-6)으로 MC2가 저절로 켜져요. MC2가 켜지면 RL도 켜지고, PB0을 누르면 모두 꺼져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 2, row: 0 } },
    { id: "MC1", kind: "MC12", label: "MC1", position: { col: 3, row: 0 } },
    { id: "T", kind: "TIMER", label: "T (타이머)", position: { col: 0, row: 1 } },
    { id: "MC2", kind: "MC12", label: "MC2", position: { col: 1, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (MC2 운전)", position: { col: 2, row: 1 } },
  ],
  schematic: {
    width: 8,
    height: 10,
    parts: [
      b("PB0", ["1", "2"], 1, 0),
      a("PB1", ["1", "2"], 1, 2),
      a("MC1", ["4", "10"], 3, 2),
      coil("MC1", ["6", "12"], 1, 8),
      coil("T", ["2", "7"], 3, 8),
      ta("T", ["8", "6"], 5, 4),
      coil("MC2", ["6", "12"], 5, 8),
      lamp("RL", ["X1", "X2"], 7, 8),
    ],
    wires: [
      ...rails(8, 10),
      h(2, 1, 3),
      h(4, 1, 5),
      v(1, 4, 8),
      v(3, 4, 8),
      v(5, 6, 8),
      h(6, 5, 7),
      v(7, 6, 8),
    ],
  },
});
