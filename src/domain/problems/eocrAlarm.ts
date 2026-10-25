import { a, b, coil, h, lamp, v } from "../schematic/draw.ts";
import { fromSchematic } from "./define.ts";

// 기본: EOCR 10-4로 회로 보호, 10-5로 트립 경보
// 맨 위 선 가운데에 EOCR b접점(10-4)을 가로로 넣고, EOCR 전원 · 10-5는 그 앞에서 갈라진다.
export const eocrAlarmProblem = fromSchematic({
  id: "eocr-alarm",
  level: 2,
  title: "EOCR 트립 경보",
  description:
    "맨 위 선에 EOCR b접점(10-4)을 넣고, 그 뒤에 자기유지 회로를 이어요. 트립되면 10-4가 떨어져 MC가 꺼지고, 10-5가 붙어 YL(경보)이 켜져요. EOCR 전원은 6-12예요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "EOCR", kind: "EOCR12", label: "EOCR", position: { col: 1, row: 0 } },
    { id: "MC", kind: "MC12", label: "MC", position: { col: 2, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 0, row: 1 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 1, row: 1 } },
    { id: "YL", kind: "LAMP", label: "YL (경보)", position: { col: 2, row: 1 } },
  ],
  schematic: {
    width: 8,
    height: 8,
    parts: [
      b("EOCR", ["10", "4"], 2, 0, { horizontal: true }),
      coil("EOCR", ["12", "6"], 1, 6),
      a("EOCR", ["10", "5"], 3, 2),
      lamp("YL", ["X1", "X2"], 3, 6),
      b("PB0", ["1", "2"], 5, 0),
      a("PB1", ["1", "2"], 5, 2),
      a("MC", ["4", "10"], 7, 2),
      coil("MC", ["6", "12"], 5, 6),
    ],
    wires: [
      h(0, 0, 2),
      h(0, 4, 8),
      h(8, 0, 8),
      v(1, 0, 6),
      h(2, 1, 3),
      v(3, 4, 6),
      h(2, 5, 7),
      h(4, 5, 7),
      v(5, 4, 6),
    ],
  },
});
