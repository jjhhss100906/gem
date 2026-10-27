import { a, b, coil, h, lamp, ta, v } from "../../schematic/draw.ts";
import { fromSchematic, placeDevices } from "../define.ts";
import { EXAM_CONTROL_POWER, EXAM_MAIN, EXAM_MAIN_DEVICES } from "../examMain.ts";

// 전기기능사 실기 공개문제 11번 (제어회로 + 공통 주회로)
//
// 동작 (맨 위 선에 EOCR 10-4와 PB0이 차례로 들어간다)
// - 트립: EOCR 10-5 → YL
// - PB1 (T1 8-6 자기유지) → X1, LS1 → MC1, X2 8-5(b) → T1
// - PB2 (T2 8-6 자기유지) → X2, LS2 → MC2, X1 8-5(b) → T2
// - WL: X1 1-3 + MC1 5-11(b), 또는 X2 1-3 + MC2 5-11(b)
export const public11Problem = fromSchematic({
  id: "public-11",
  level: 4,
  title: "공개문제 11번",
  description:
    "PB1을 누르는 동안 X1이 켜지고 T1이 시간을 세서, 시간이 지나면 T1 8-6으로 자기유지돼요. 리밋 스위치 LS1이 눌리면 MC1(RL)이 켜져요. PB2 쪽(X2 · T2 · LS2 · MC2(GL))도 같은 모양이고, X1 · X2가 서로의 타이머를 막아요. EOCR이 트립되면 YL이 켜져요.",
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
    width: 28,
    height: 14,
    parts: [
      b("EOCR", ["10", "4"], 2, 0, { horizontal: true }),
      b("PB0", ["1", "2"], 5, 0, { horizontal: true }),
      coil("EOCR", ["12", "6"], 1, 12),
      a("EOCR", ["10", "5"], 3, 2),
      lamp("YL", ["X1", "X2"], 3, 12),
      // 1번 줄
      a("PB1", ["1", "2"], 9, 0),
      ta("T1", ["8", "6"], 11, 0),
      coil("X1", ["7", "2"], 9, 12),
      a("LS1", ["1", "2"], 11, 6),
      coil("MC1", ["6", "12"], 11, 12),
      b("X2", ["8", "5"], 13, 6),
      coil("T1", ["7", "2"], 13, 12),
      // 2번 줄
      a("PB2", ["1", "2"], 15, 0),
      ta("T2", ["8", "6"], 17, 0),
      coil("X2", ["7", "2"], 15, 12),
      a("LS2", ["1", "2"], 17, 6),
      coil("MC2", ["6", "12"], 17, 12),
      b("X1", ["8", "5"], 19, 6),
      coil("T2", ["7", "2"], 19, 12),
      // WL
      a("X1", ["1", "3"], 21, 0),
      b("MC1", ["5", "11"], 21, 2),
      a("X2", ["1", "3"], 23, 0),
      b("MC2", ["5", "11"], 23, 2),
      lamp("WL", ["X1", "X2"], 21, 12),
      a("MC1", ["4", "10"], 25, 0),
      lamp("RL", ["X1", "X2"], 25, 12),
      a("MC2", ["4", "10"], 27, 0),
      lamp("GL", ["X1", "X2"], 27, 12),
    ],
    wires: [
      h(0, 0, 2),
      h(0, 4, 5),
      h(0, 7, 28),
      h(14, 0, 28),
      v(1, 0, 12),
      h(2, 1, 3),
      v(3, 4, 12),
      h(2, 9, 11),
      v(9, 2, 12),
      h(6, 9, 13),
      v(11, 8, 12),
      v(13, 8, 12),
      h(2, 15, 17),
      v(15, 2, 12),
      h(6, 15, 19),
      v(17, 8, 12),
      v(19, 8, 12),
      h(4, 21, 23),
      v(21, 4, 12),
      v(25, 2, 12),
      v(27, 2, 12),
    ],
  },
});
