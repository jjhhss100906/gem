import { a, b, coil, h, lamp, tb, v } from "../../schematic/draw.ts";
import { fromSchematic, placeDevices } from "../define.ts";
import { EXAM_CONTROL_POWER, EXAM_MAIN, EXAM_MAIN_DEVICES } from "../examMain.ts";

// 전기기능사 실기 공개문제 14번 (제어회로 + 공통 주회로)
//
// 동작 (맨 위 선에 EOCR 10-4와 PB0이 차례로 들어간다)
// - 트립: EOCR 10-5 → YL
// - LS1 → X1, LS2 → X2
// - PB1 (T1 1-3 자기유지) → X1 8-6 → X2 8-6 → T1 8-5(한시 b) → MC1 · T1
// - PB2 (T2 1-3 자기유지) → X1 1-3 또는 X2 1-3 → T2 8-5(한시 b) → MC2 · T2
// - MC1 4-10 → RL, MC2 4-10 → GL, MC1 5-11(b) · MC2 5-11(b) → WL
export const public14Problem = fromSchematic({
  id: "public-14",
  level: 4,
  title: "공개문제 14번",
  description:
    "리밋 스위치 LS1 · LS2가 각각 X1 · X2를 켜요. LS1과 LS2가 모두 눌린 상태에서 PB1을 누르면 MC1(RL)이 정해진 시간 동안 운전하고, 둘 중 하나라도 눌린 상태에서 PB2를 누르면 MC2(GL)가 정해진 시간 동안 운전해요. 두 MC가 모두 꺼져 있으면 WL이 켜져요.",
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
      a("X2", ["6", "8"], 13, 4),
      tb("T1", ["8", "5"], 13, 6),
      coil("MC1", ["6", "12"], 13, 12),
      coil("T1", ["7", "2"], 15, 12),
      a("MC1", ["4", "10"], 17, 0),
      lamp("RL", ["X1", "X2"], 17, 12),
      // MC2 줄
      a("PB2", ["1", "2"], 19, 0),
      a("T2", ["1", "3"], 21, 0),
      a("X1", ["1", "3"], 19, 2),
      a("X2", ["1", "3"], 21, 2),
      tb("T2", ["8", "5"], 19, 4),
      coil("MC2", ["6", "12"], 19, 12),
      coil("T2", ["7", "2"], 21, 12),
      a("MC2", ["4", "10"], 23, 0),
      lamp("GL", ["X1", "X2"], 23, 12),
      // WL
      b("MC1", ["5", "11"], 25, 0),
      b("MC2", ["11", "5"], 25, 2),
      lamp("WL", ["X1", "X2"], 25, 12),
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
      v(13, 8, 12),
      h(8, 13, 15),
      v(15, 8, 12),
      v(17, 2, 12),
      h(2, 19, 21),
      h(4, 19, 21),
      v(19, 6, 12),
      h(8, 19, 21),
      v(21, 8, 12),
      v(23, 2, 12),
      v(25, 4, 12),
    ],
  },
});
