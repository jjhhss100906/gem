import { a, b, buzzer, coil, fa, fb, h, lamp, sel, ta, tb, v } from "../../schematic/draw.ts";
import { fromSchematic, placeDevices } from "../define.ts";
import { EXAM_CONTROL_POWER, EXAM_MAIN, EXAM_MAIN_DEVICES } from "../examMain.ts";

// 전기기능사 실기 공개문제 6번 (제어회로 + 공통 주회로)
//
// 동작
// - 트립: EOCR 10-5 → YL · BZ 동시 동작
// - 자동(SS A): FLS 4-3 → X 여자
// - 수동(SS M): PB0 → PB1 (T 1-3 자기유지) → X 8-5(b) → T 여자
// - X 8-6 → 갈림점: RL 점등, T 8-6(한시 a) → FR, FR 8-5 → MC1, T 8-5(한시 b) → GL, FR 8-6 → MC2
export const public06Problem = fromSchematic({
  id: "public-06",
  level: 4,
  title: "공개문제 6번",
  description:
    "자동(A)은 FLS로 X를, 수동(M)은 PB1로 타이머 T를 켜요. X 8-6 뒤에서 RL, 타이머 접점으로 GL과 FR, FR 접점으로 MC1 · MC2가 갈라져요. EOCR이 트립되면 YL과 BZ가 동작해요.",
  uncertain:
    "작은 그림에서 옮겨서 확신이 낮아요. 특히 X 8-6 뒤 갈림점(RL · GL · FR · MC1 · MC2)의 연결을 시험지와 꼭 비교해 주세요.",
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
      coil("FLS", ["6", "5"], 7, 12),
      sel("SS", ["C", "A"], "A", 9, 0),
      a("FLS", ["4", "3"], 9, 2),
      coil("X", ["7", "2"], 9, 12),
      sel("SS", ["C", "M"], "M", 11, 0),
      b("PB0", ["1", "2"], 11, 2),
      a("PB1", ["1", "2"], 11, 4),
      a("T", ["1", "3"], 13, 4),
      b("X", ["8", "5"], 11, 6),
      coil("T", ["7", "2"], 11, 12),
      a("X", ["8", "6"], 15, 0),
      ta("T", ["8", "6"], 15, 2),
      coil("FR", ["7", "2"], 15, 12),
      fb("FR", ["8", "5"], 17, 2),
      coil("MC1", ["6", "12"], 17, 12),
      lamp("RL", ["X1", "X2"], 19, 12),
      tb("T", ["8", "5"], 21, 2),
      lamp("GL", ["X1", "X2"], 21, 12),
      fa("FR", ["8", "6"], 23, 2),
      coil("MC2", ["6", "12"], 23, 12),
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
      v(7, 2, 12),
      v(9, 4, 12),
      h(4, 11, 13),
      h(6, 11, 13),
      v(11, 8, 12),
      h(2, 15, 23),
      v(15, 4, 12),
      v(17, 4, 12),
      v(19, 2, 12),
      v(21, 4, 12),
      v(23, 4, 12),
    ],
  },
});
