import { a, b, coil, h, lamp, ta, tb, v } from "../../schematic/draw.ts";
import { fromSchematic, placeDevices } from "../define.ts";
import { EXAM_CONTROL_POWER, EXAM_MAIN, EXAM_MAIN_DEVICES } from "../examMain.ts";

// 전기기능사 실기 공개문제 17번 (제어회로 + 공통 주회로)
//
// 동작 (맨 위 선에 EOCR 10-4와 PB0이 차례로 들어간다)
// - 트립: EOCR 10-5 → YL
// - LS1 → X1, LS2 → X2
// - PB1 (T1 1-3 자기유지) → [X1 8-6 → X2 5-8(b)] 또는 [X1 1-4(b) → X2 3-1] → MC1 · T1
// - PB2 (T2 1-3 자기유지) → T1 8-6(한시 a) → T2 8-5(한시 b) → MC2, T2 8-6(한시 a) → WL, T2
// - MC1 4-10 → RL, MC2 4-10 → GL
export const public17Problem = fromSchematic({
  id: "public-17",
  level: 4,
  title: "공개문제 17번",
  description:
    "리밋 스위치 LS1 · LS2가 X1 · X2를 켜요. LS1과 LS2 중 딱 하나만 눌려 있을 때 PB1을 누르면 MC1(RL)과 T1이 켜지고 자기유지해요. T1이 시간을 다 센 뒤 PB2를 누르면 MC2(GL)가 켜지고, T2가 시간을 다 세면 MC2가 멈추고 WL이 켜져요.",
  devices: placeDevices([
    ...EXAM_MAIN_DEVICES,
    ["EOCR", "EOCR", "EOCR"],
    ["X1", "RELAY", "X1"],
    ["X2", "RELAY", "X2"],
    ["T1", "TIMER", "T1"],
    ["T2", "TIMER", "T2"],
    ["MC1", "MC", "MC1"],
    ["MC2", "MC", "MC2"],
    ["PB0", "PB_NC", "PB0 (정지)"],
    ["PB1", "PB_NO", "PB1"],
    ["PB2", "PB_NO", "PB2"],
    ["LS1", "LS", "LS1"],
    ["LS2", "LS", "LS2"],
    ["RL", "LAMP", "RL"],
    ["GL", "LAMP", "GL"],
    ["WL", "LAMP", "WL"],
    ["YL", "LAMP", "YL"],
  ]),
  main: EXAM_MAIN,
  schematic: {
    power: EXAM_CONTROL_POWER,
    width: 26,
    height: 14,
    parts: [
      b("EOCR", ["10", "4"], 2, 0, { horizontal: true }),
      b("PB0", ["1", "2"], 5, 0, { horizontal: true }),
      coil("EOCR", ["12", "6"], 1, 12),
      a("EOCR", ["10", "5"], 3, 2),
      lamp("YL", ["X1", "X2"], 3, 12),
      a("LS1", ["1", "2"], 9, 0),
      coil("X1", ["7", "2"], 9, 12),
      a("LS2", ["1", "2"], 11, 0),
      coil("X2", ["7", "2"], 11, 12),
      // MC1 줄
      a("PB1", ["1", "2"], 13, 0),
      a("T1", ["1", "3"], 15, 0),
      a("X1", ["8", "6"], 13, 2),
      b("X2", ["5", "8"], 13, 4),
      b("X1", ["1", "4"], 15, 2),
      a("X2", ["3", "1"], 15, 4),
      coil("MC1", ["6", "12"], 13, 12),
      coil("T1", ["7", "2"], 15, 12),
      a("MC1", ["4", "10"], 17, 0),
      lamp("RL", ["X1", "X2"], 17, 12),
      // MC2 줄
      a("PB2", ["1", "2"], 19, 0),
      a("T2", ["1", "3"], 21, 0),
      ta("T1", ["8", "6"], 19, 2),
      tb("T2", ["8", "5"], 19, 4),
      coil("MC2", ["6", "12"], 19, 12),
      ta("T2", ["8", "6"], 21, 4),
      lamp("WL", ["X1", "X2"], 21, 12),
      coil("T2", ["7", "2"], 23, 12),
      a("MC2", ["4", "10"], 25, 0),
      lamp("GL", ["X1", "X2"], 25, 12),
    ],
    wires: [
      h(0, 0, 2),
      h(0, 4, 5),
      h(0, 7, 26),
      h(14, 0, 26),
      v(1, 0, 12),
      h(2, 1, 3),
      v(3, 4, 12),
      v(9, 2, 12),
      v(11, 2, 12),
      h(2, 13, 15),
      h(6, 13, 15),
      v(13, 6, 12),
      h(8, 13, 15),
      v(15, 8, 12),
      v(17, 2, 12),
      h(2, 19, 21),
      h(4, 19, 23),
      v(19, 6, 12),
      v(21, 6, 12),
      v(23, 4, 12),
      v(25, 2, 12),
    ],
  },
});
