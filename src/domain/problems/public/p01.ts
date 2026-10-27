import { a, b, buzzer, coil, fa, fb, h, lamp, sel, ta, v } from "../../schematic/draw.ts";
import { fromSchematic, placeDevices } from "../define.ts";
import { EXAM_CONTROL_POWER, EXAM_MAIN, EXAM_MAIN_DEVICES } from "../examMain.ts";

// 전기기능사 실기 공개문제 1번 (제어회로 + 공통 주회로)
//
// 동작
// - 트립: EOCR 10-5 → FR 여자, FR 8-6 → YL, FR 8-5 → BZ (번갈아 동작)
// - 자동(SS A): FLS 전원이 들어가고, FLS 4-3 → X 여자 → X 1-3 → MC1 → MC1 4-10 → RL
// - 수동(SS M): PB0 → PB1 (T 1-3 자기유지) → X 8-5(b) → T 여자,
//   시간이 지나면 T 8-6 → MC2 → MC2 4-10 → GL
export const public01Problem = fromSchematic({
  id: "public-01",
  level: 4,
  title: "공개문제 1번",
  description:
    "셀렉터 자동(A)에서는 FLS → X → MC1(RL), 수동(M)에서는 PB1 → 타이머 T → 시간이 지나면 MC2(GL)가 동작해요. EOCR이 트립되면 FR로 YL과 BZ가 번갈아 동작해요.",
  devices: placeDevices([
    ...EXAM_MAIN_DEVICES,
    ["EOCR", "EOCR", "EOCR"],
    ["FR", "FR", "FR"],
    ["FLS", "FLS", "FLS"],
    ["SS", "SS", "SS (A · M)"],
    ["X", "RELAY", "X (릴레이)"],
    ["T", "TIMER", "T (타이머)"],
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
      // EOCR: 전원 6-12, 맨 위 선의 10-4(b), 트립 경보 10-5(a)
      b("EOCR", ["10", "4"], 2, 0, { horizontal: true }),
      coil("EOCR", ["12", "6"], 1, 12),
      a("EOCR", ["10", "5"], 3, 2),
      coil("FR", ["7", "2"], 3, 12),
      fa("FR", ["8", "6"], 5, 4),
      lamp("YL", ["X1", "X2"], 5, 12),
      fb("FR", ["8", "5"], 7, 4),
      buzzer("BZ", ["1", "2"], 7, 12),
      // 자동(A): FLS
      sel("SS", ["C", "A"], "A", 11, 0),
      coil("FLS", ["6", "5"], 9, 12),
      a("FLS", ["4", "3"], 11, 4),
      coil("X", ["7", "2"], 11, 12),
      // 수동(M): PB0 · PB1 · T
      sel("SS", ["C", "M"], "M", 13, 0),
      b("PB0", ["1", "2"], 13, 2),
      a("PB1", ["1", "2"], 13, 4),
      a("T", ["1", "3"], 15, 4),
      b("X", ["8", "5"], 13, 6),
      coil("T", ["7", "2"], 13, 12),
      // MC1 · MC2
      a("X", ["1", "3"], 17, 0),
      coil("MC1", ["6", "12"], 17, 12),
      ta("T", ["8", "6"], 19, 6),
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
      // EOCR 전원 · 경보
      v(1, 0, 12),
      h(2, 1, 3),
      v(3, 4, 12),
      h(4, 3, 7),
      v(5, 6, 12),
      v(7, 6, 12),
      // 자동(A)
      h(2, 9, 11),
      v(9, 2, 12),
      v(11, 2, 4),
      v(11, 6, 12),
      // 수동(M)
      h(4, 13, 15),
      h(6, 13, 19),
      v(13, 8, 12),
      // MC1 · MC2 · 표시등
      v(17, 2, 12),
      v(19, 8, 12),
      v(21, 2, 12),
      v(23, 2, 12),
    ],
  },
});
