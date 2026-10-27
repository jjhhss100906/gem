import { a, b, buzzer, coil, fa, fb, h, lamp, sel, ta, tb, v } from "../../schematic/draw.ts";
import { fromSchematic, placeDevices } from "../define.ts";
import { EXAM_CONTROL_POWER, EXAM_MAIN, EXAM_MAIN_DEVICES } from "../examMain.ts";

// 전기기능사 실기 공개문제 5번 (제어회로 + 공통 주회로)
//
// 동작
// - 트립: EOCR 10-5 → YL · BZ 동시 동작
// - 자동(SS A): FLS 4-3 / 수동(SS M): PB0 → PB1 (X 8-6 자기유지) → 갈림점
// - 갈림점 → X · T 여자, T 8-5(한시 b) → FR 여자
// - FR 8-5 → MC1(RL), FR 8-6 또는 T 8-6(한시 a) → MC2(GL)
// - 시간이 지나면 T 8-5가 열려 FR이 멈추고, MC1(FR b접점) · MC2(T 8-6)가 함께 운전
export const public05Problem = fromSchematic({
  id: "public-05",
  level: 4,
  title: "공개문제 5번",
  description:
    "자동(A)은 FLS, 수동(M)은 PB1로 X와 타이머 T를 켜요. 시간을 세는 동안에는 FR이 MC1(RL)과 MC2(GL)를 번갈아 켜고, 시간이 지나면 FR이 멈춰서 FR b접점으로 MC1, T 8-6으로 MC2가 함께 운전해요. EOCR이 트립되면 YL과 BZ가 동작해요.",
  uncertain: "작은 그림에서 옮겨서 T 8-5 · T 8-6과 FR 접점이 갈라지는 연결을 다시 확인해 주세요.",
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
      a("X", ["8", "6"], 13, 4),
      coil("T", ["7", "2"], 11, 12),
      tb("T", ["8", "5"], 13, 6),
      coil("FR", ["7", "2"], 13, 12),
      fb("FR", ["8", "5"], 15, 6),
      coil("MC1", ["6", "12"], 15, 12),
      fa("FR", ["8", "6"], 17, 6),
      coil("MC2", ["6", "12"], 17, 12),
      ta("T", ["8", "6"], 19, 6),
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
      v(9, 4, 12),
      h(4, 11, 13),
      h(6, 9, 19),
      v(11, 6, 12),
      v(13, 8, 12),
      v(15, 8, 12),
      v(17, 8, 12),
      h(8, 17, 19),
      v(21, 2, 12),
      v(23, 2, 12),
    ],
  },
});
