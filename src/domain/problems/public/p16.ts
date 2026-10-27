import { a, b, coil, h, lamp, ta, tb, v } from "../../schematic/draw.ts";
import { fromSchematic, placeDevices } from "../define.ts";
import { EXAM_CONTROL_POWER, EXAM_MAIN, EXAM_MAIN_DEVICES } from "../examMain.ts";

// 전기기능사 실기 공개문제 16번 (제어회로 + 공통 주회로)
//
// 동작 (맨 위 선에 EOCR 10-4와 PB0이 차례로 들어간다)
// - 트립: EOCR 10-5 → YL
// - LS1 → T1, LS2 → T2
// - PB1 · X1 8-6 · T1 8-6(한시 a) 병렬 → MC1 · X1, MC1 4-10 → RL
// - PB2 · X2 8-6 · T2 1-3 병렬 → T1 1-3 → T2 8-5(한시 b) → MC2, T2 8-6(한시 a) → WL, X2
// - MC2 4-10 → GL
export const public16Problem = fromSchematic({
  id: "public-16",
  level: 4,
  title: "공개문제 16번",
  description:
    "PB1로 MC1(RL)과 X1을 켜고 자기유지해요. 리밋 스위치 LS1이 눌리면 T1이 시간을 세서, 시간이 지나면 PB1 없이도 MC1이 켜져요. PB2는 T1이 동작 중일 때만 MC2(GL)를 켜고, LS2로 T2가 시간을 다 세면 MC2가 멈추고 WL이 켜져요. EOCR이 트립되면 YL이 켜져요.",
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
      a("LS1", ["1", "2"], 9, 0),
      coil("T1", ["7", "2"], 9, 12),
      a("LS2", ["1", "2"], 11, 0),
      coil("T2", ["7", "2"], 11, 12),
      // MC1 줄
      a("PB1", ["1", "2"], 13, 0),
      a("X1", ["8", "6"], 15, 0),
      ta("T1", ["8", "6"], 17, 0),
      coil("MC1", ["6", "12"], 13, 12),
      coil("X1", ["7", "2"], 15, 12),
      a("MC1", ["4", "10"], 19, 0),
      lamp("RL", ["X1", "X2"], 19, 12),
      // MC2 줄
      a("PB2", ["1", "2"], 21, 0),
      a("X2", ["8", "6"], 23, 0),
      a("T2", ["1", "3"], 25, 0),
      a("T1", ["1", "3"], 21, 2),
      tb("T2", ["8", "5"], 21, 6),
      coil("MC2", ["6", "12"], 21, 12),
      ta("T2", ["8", "6"], 23, 6),
      lamp("WL", ["X1", "X2"], 23, 12),
      coil("X2", ["7", "2"], 25, 12),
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
      v(9, 2, 12),
      v(11, 2, 12),
      h(2, 13, 17),
      v(13, 2, 12),
      h(8, 13, 15),
      v(15, 8, 12),
      v(19, 2, 12),
      h(2, 21, 25),
      v(21, 4, 6),
      h(6, 21, 25),
      v(21, 8, 12),
      v(23, 8, 12),
      v(25, 6, 12),
      v(27, 2, 12),
    ],
  },
});
