import { a, b, buzzer, coil, fa, fb, h, lamp, sel, ta, v } from "../../schematic/draw.ts";
import { fromSchematic, placeDevices } from "../define.ts";
import { EXAM_CONTROL_POWER, EXAM_MAIN, EXAM_MAIN_DEVICES } from "../examMain.ts";

// 전기기능사 실기 공개문제 3번 (제어회로 + 공통 주회로)
//
// 동작
// - 트립: EOCR 10-5 → YL · BZ 동시 동작
// - X 8-6 → FR 8-5 → MC1(RL), FR 8-6 → MC2(GL)
// - 자동(SS A): FLS 4-3 → FR 여자
// - 수동(SS M): PB0 → PB1 (T 1-3 자기유지) → T 여자, 시간이 지나면 T 8-6 → X 여자
export const public03Problem = fromSchematic({
  id: "public-03",
  level: 4,
  title: "공개문제 3번",
  description:
    "X 8-6이 붙으면 FR 접점을 거쳐 MC1(RL) 또는 MC2(GL)가 켜져요. 자동(A)은 FLS로 FR을 켜고, 수동(M)은 PB1로 타이머 T를 켜서 시간이 지나면 X가 켜져요. EOCR이 트립되면 YL과 BZ가 동작해요.",
  uncertain: "작은 그림에서 옮겨서 X 8-6과 FR 접점(8-5 · 8-6)의 연결을 다시 확인해 주세요.",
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
      lamp("YL", ["X1", "X2"], 3, 12),
      buzzer("BZ", ["1", "2"], 5, 12),
      // X 8-6 → FR 접점 → MC1 · MC2
      a("X", ["8", "6"], 9, 0),
      fb("FR", ["8", "5"], 7, 2),
      coil("MC1", ["6", "12"], 7, 12),
      fa("FR", ["8", "6"], 9, 2),
      coil("MC2", ["6", "12"], 9, 12),
      // 자동(A)
      sel("SS", ["C", "A"], "A", 11, 0),
      a("FLS", ["4", "3"], 11, 2),
      coil("FR", ["7", "2"], 11, 12),
      coil("FLS", ["6", "5"], 13, 12),
      // 수동(M)
      sel("SS", ["C", "M"], "M", 15, 0),
      b("PB0", ["1", "2"], 15, 2),
      a("PB1", ["1", "2"], 15, 4),
      a("T", ["1", "3"], 17, 4),
      coil("T", ["7", "2"], 15, 12),
      ta("T", ["8", "6"], 19, 6),
      coil("X", ["7", "2"], 19, 12),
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
      h(4, 3, 5),
      v(5, 4, 12),
      h(2, 7, 9),
      v(7, 4, 12),
      v(9, 4, 12),
      v(11, 4, 12),
      h(2, 11, 13),
      v(13, 2, 12),
      h(4, 15, 17),
      h(6, 15, 19),
      v(15, 6, 12),
      v(19, 8, 12),
      v(21, 2, 12),
      v(23, 2, 12),
    ],
  },
});
