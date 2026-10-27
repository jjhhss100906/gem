import { a, b, buzzer, coil, fa, fb, h, lamp, sel, ta, v } from "../../schematic/draw.ts";
import { fromSchematic, placeDevices } from "../define.ts";
import { EXAM_CONTROL_POWER, EXAM_MAIN, EXAM_MAIN_DEVICES } from "../examMain.ts";

// 전기기능사 실기 공개문제 9번 (제어회로 + 공통 주회로)
//
// 동작
// - 트립: EOCR 10-5 → FR 여자, FR 8-6 → YL, FR 8-5 → BZ (번갈아 동작)
// - MC1: 자동(SS A) FLS 4-3 또는 X 8-6 → MC1(RL)
// - 수동(SS M): PB0 → PB1 (X 1-3 자기유지) → X · T 여자
// - 시간이 지나면 T 8-6(한시 a) → MC2(GL)
export const public09Problem = fromSchematic({
  id: "public-09",
  level: 4,
  title: "공개문제 9번",
  description:
    "MC1은 자동(A)의 FLS 또는 X 8-6으로 켜져요. 수동(M)은 PB1로 X와 타이머 T를 켜서, X 8-6으로 MC1(RL)이 바로 켜지고 시간이 지나면 T 8-6으로 MC2(GL)도 켜져요. EOCR이 트립되면 FR로 YL과 BZ가 번갈아 동작해요.",
  devices: placeDevices([
    ...EXAM_MAIN_DEVICES,
    ["EOCR", "EOCR", "EOCR"],
    ["FLS", "FLS", "FLS"],
    ["SS", "SS", "SS (A · M)"],
    ["X", "RELAY", "X (릴레이)"],
    ["T", "TIMER", "T (타이머)"],
    ["FR", "FR", "FR"],
    ["MC1", "MC", "MC1"],
    ["MC2", "MC", "MC2"],
    ["PB0", "PB_NC", "PB0 (정지)"],
    ["PB1", "PB_NO", "PB1 (기동)"],
    ["RL", "LAMP", "RL"],
    ["GL", "LAMP", "GL"],
    ["YL", "LAMP", "YL"],
    ["BZ", "BZ", "BZ"],
  ]),
  main: EXAM_MAIN,
  schematic: {
    power: EXAM_CONTROL_POWER,
    width: 24,
    height: 14,
    parts: [
      b("EOCR", ["10", "4"], 2, 0, { horizontal: true }),
      coil("EOCR", ["12", "6"], 1, 12),
      a("EOCR", ["10", "5"], 3, 2),
      coil("FR", ["7", "2"], 3, 12),
      fa("FR", ["8", "6"], 5, 4),
      lamp("YL", ["X1", "X2"], 5, 12),
      fb("FR", ["8", "5"], 7, 4),
      buzzer("BZ", ["1", "2"], 7, 12),
      // MC1: X 8-6 또는 자동(A) FLS 4-3
      a("X", ["8", "6"], 9, 0),
      sel("SS", ["C", "A"], "A", 11, 0),
      a("FLS", ["4", "3"], 11, 2),
      coil("MC1", ["6", "12"], 11, 12),
      coil("FLS", ["6", "5"], 13, 12),
      // 수동(M)
      sel("SS", ["C", "M"], "M", 15, 0),
      b("PB0", ["1", "2"], 15, 2),
      a("PB1", ["1", "2"], 15, 4),
      a("X", ["1", "3"], 17, 4),
      coil("X", ["7", "2"], 15, 12),
      coil("T", ["7", "2"], 17, 12),
      ta("T", ["8", "6"], 19, 0),
      coil("MC2", ["6", "12"], 19, 12),
      a("MC1", ["4", "10"], 21, 0),
      lamp("RL", ["X1", "X2"], 21, 12),
      a("MC2", ["4", "10"], 23, 0),
      lamp("GL", ["X1", "X2"], 23, 12),
    ],
    wires: [
      h(0, 0, 2),
      h(0, 4, 24),
      h(14, 0, 24),
      v(1, 0, 12),
      h(2, 1, 3),
      v(3, 4, 12),
      h(4, 3, 7),
      v(5, 6, 12),
      v(7, 6, 12),
      v(9, 2, 6),
      h(6, 9, 11),
      h(2, 11, 13),
      v(13, 2, 12),
      v(11, 4, 12),
      h(4, 15, 17),
      h(6, 15, 17),
      v(15, 6, 12),
      v(17, 6, 12),
      v(19, 2, 12),
      v(21, 2, 12),
      v(23, 2, 12),
    ],
  },
});
