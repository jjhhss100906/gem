import { a, b, coil, h, lamp, rails, v } from "../schematic/draw.ts";
import { fromSchematic } from "./define.ts";

// 시험형: 순차 기동 — MC1이 켜져 있어야 MC2를 켤 수 있다
//
// 동작
// - PB1로 MC1이 켜지고 MC1 4-10으로 자기유지된다.
// - MC2 줄은 MC1 자기유지 뒤쪽(코일 쪽)에서 갈라져서, MC1이 켜져 있을 때만 PB2로 MC2를 켤 수 있다.
// - PB0을 누르면 MC1이 꺼지고 MC2 줄도 전기가 끊겨 함께 꺼진다.
export const sequentialStartProblem = fromSchematic({
  id: "sequential-start",
  level: 3,
  title: "순차 기동 회로",
  description:
    "MC1이 먼저 켜져 있어야 MC2를 켤 수 있는 회로예요. MC2 줄이 MC1 자기유지 뒤쪽에서 갈라져 나와서, MC1이 꺼져 있으면 전기가 오지 않아요. PB0을 누르면 둘 다 꺼져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (MC1 기동)", position: { col: 2, row: 0 } },
    { id: "PB2", kind: "PB_NO", label: "PB2 (MC2 기동)", position: { col: 3, row: 0 } },
    { id: "MC1", kind: "MC12", label: "MC1", position: { col: 0, row: 1 } },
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
      a("PB2", ["1", "2"], 5, 4),
      a("MC2", ["4", "10"], 7, 4),
      coil("MC2", ["6", "12"], 5, 8),
      lamp("RL", ["X1", "X2"], 7, 8),
    ],
    wires: [
      ...rails(8, 10),
      h(2, 1, 3),
      h(4, 1, 7),
      v(1, 4, 8),
      h(6, 5, 7),
      v(5, 6, 8),
      v(7, 6, 8),
    ],
  },
});
