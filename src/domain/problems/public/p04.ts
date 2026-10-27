import { a, b, buzzer, coil, fa, fb, h, lamp, sel, tb, v } from "../../schematic/draw.ts";
import { fromSchematic, placeDevices } from "../define.ts";
import { EXAM_CONTROL_POWER, EXAM_MAIN, EXAM_MAIN_DEVICES } from "../examMain.ts";

// 전기기능사 실기 공개문제 4번 (제어회로 + 공통 주회로)
//
// 동작
// - 트립: EOCR 10-5 → YL · BZ 동시 동작
// - 자동(SS A): FLS 4-3 → FR · X 여자
// - 수동(SS M): PB0 → PB1 (X 8-6 자기유지) → FR · X 여자
// - X 1-3 → FR 8-5 → MC1(RL) / FR 8-6 → T 여자, T 8-5 → MC2(GL)
export const public04Problem = fromSchematic({
  id: "public-04",
  level: 4,
  title: "공개문제 4번",
  description:
    "자동(A)은 FLS, 수동(M)은 PB1로 FR과 X를 켜요. X 1-3이 붙으면 FR 접점이 번갈아 바뀌면서 MC1(RL)과, 타이머 b접점을 거친 MC2(GL)가 동작해요. EOCR이 트립되면 YL과 BZ가 동작해요.",
  uncertain: "작은 그림에서 옮겨서 FR 8-6 뒤의 타이머 T 코일과 T 8-5 연결을 다시 확인해 주세요.",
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
      // 자동(A)
      coil("FLS", ["6", "5"], 7, 12),
      sel("SS", ["C", "A"], "A", 9, 0),
      a("FLS", ["4", "3"], 9, 2),
      coil("FR", ["7", "2"], 9, 12),
      // 수동(M)
      sel("SS", ["C", "M"], "M", 11, 0),
      b("PB0", ["1", "2"], 11, 2),
      a("PB1", ["1", "2"], 11, 4),
      a("X", ["8", "6"], 13, 4),
      coil("X", ["7", "2"], 11, 12),
      // MC1 · MC2 · T
      a("X", ["1", "3"], 15, 0),
      fb("FR", ["8", "5"], 15, 2),
      coil("MC1", ["6", "12"], 15, 12),
      fa("FR", ["8", "6"], 17, 2),
      tb("T", ["8", "5"], 17, 4),
      coil("MC2", ["6", "12"], 17, 12),
      coil("T", ["7", "2"], 19, 12),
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
      v(7, 2, 12),
      v(9, 4, 6),
      h(4, 11, 13),
      h(6, 9, 13),
      v(9, 6, 12),
      v(11, 6, 12),
      h(2, 15, 17),
      v(15, 4, 12),
      h(4, 17, 19),
      v(17, 6, 12),
      v(19, 4, 12),
      v(21, 2, 12),
      v(23, 2, 12),
    ],
  },
});
