import { a, b, buzzer, coil, fb, h, lamp, sel, tb, v } from "../../schematic/draw.ts";
import { fromSchematic, placeDevices } from "../define.ts";
import { EXAM_CONTROL_POWER, EXAM_MAIN, EXAM_MAIN_DEVICES } from "../examMain.ts";

// 전기기능사 실기 공개문제 8번 (제어회로 + 공통 주회로)
//
// 동작
// - 트립: EOCR 10-5 → BZ
// - 자동(SS A): FLS 4-3 → X · FR 여자, FR 8-5 → YL (깜빡임)
// - 수동(SS M): PB0 → PB1 (T 1-3 자기유지) → X 8-5(b) → T 여자
// - X 1-3도 수동 쪽 갈림점에 이어진다. 갈림점 → T 8-5(한시 b) → MC1 · MC2
export const public08Problem = fromSchematic({
  id: "public-08",
  level: 4,
  title: "공개문제 8번",
  description:
    "자동(A)은 FLS로 X와 FR을 켜서 YL을 깜빡이게 하고, 수동(M)은 PB1로 타이머 T를 켜요. 갈림점에서 T 한시 b접점(8-5)을 거쳐 MC1(RL)과 MC2(GL)가 함께 운전하다가, 시간이 지나면 멈춰요. EOCR이 트립되면 BZ가 울려요.",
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
      buzzer("BZ", ["1", "2"], 3, 12),
      // 자동(A)
      coil("FLS", ["6", "5"], 5, 12),
      sel("SS", ["C", "A"], "A", 7, 0),
      a("FLS", ["4", "3"], 7, 2),
      coil("X", ["7", "2"], 7, 12),
      coil("FR", ["7", "2"], 9, 12),
      fb("FR", ["8", "5"], 11, 4),
      lamp("YL", ["X1", "X2"], 11, 12),
      // 수동(M)
      sel("SS", ["C", "M"], "M", 13, 0),
      b("PB0", ["1", "2"], 13, 2),
      a("PB1", ["1", "2"], 13, 4),
      a("T", ["1", "3"], 15, 4),
      b("X", ["8", "5"], 13, 6),
      coil("T", ["7", "2"], 13, 12),
      // X 1-3 · T 8-5 → MC1 · MC2
      a("X", ["1", "3"], 17, 0),
      tb("T", ["8", "5"], 19, 2),
      coil("MC1", ["6", "12"], 17, 12),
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
      h(2, 5, 7),
      v(5, 2, 12),
      h(4, 7, 11),
      v(7, 4, 12),
      v(9, 4, 12),
      v(11, 6, 12),
      h(4, 13, 15),
      h(6, 13, 17),
      v(13, 8, 12),
      v(17, 2, 6),
      h(2, 17, 19),
      v(19, 4, 10),
      h(10, 17, 19),
      v(17, 10, 12),
      v(19, 10, 12),
      v(21, 2, 12),
      v(23, 2, 12),
    ],
  },
});
