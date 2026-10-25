import { a, b, coil, h, lamp, v } from "../schematic/draw.ts";
import { fromSchematic } from "./define.ts";

// 시험형: MC 자기유지 + 운전(RL) · 정지(GL) 표시 + EOCR 트립 경보(YL)
//
// 동작
// - PB1을 누르면 MC가 여자되고 MC 4-10으로 자기유지된다. RL 점등, GL 소등.
// - PB0을 누르면 MC가 소자된다. RL 소등, GL 점등.
// - 과전류로 EOCR이 트립되면 10-4가 열려 회로가 차단되고 10-5로 YL이 점등된다.
// 맨 위 선 가운데에 EOCR b접점(10-4)을 가로로 넣고, EOCR 전원 · 10-5는 그 앞에서 갈라진다.
export const selfHoldingProblem = fromSchematic({
  id: "self-holding",
  level: 3,
  title: "자기유지 회로와 표시등 · EOCR",
  description:
    "자기유지 회로에 표시등과 EOCR을 더한 시험형 회로예요. PB1로 켜고 PB0으로 꺼요. 운전 중에는 RL, 정지 중에는 GL이 켜지고, EOCR이 트립되면 YL이 켜져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "EOCR", kind: "EOCR12", label: "EOCR", position: { col: 1, row: 0 } },
    { id: "MC", kind: "MC12", label: "MC", position: { col: 2, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 0, row: 1 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 1, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 0, row: 2 } },
    { id: "GL", kind: "LAMP", label: "GL (정지)", position: { col: 1, row: 2 } },
    { id: "YL", kind: "LAMP", label: "YL (트립)", position: { col: 2, row: 2 } },
  ],
  schematic: {
    width: 10,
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
      lamp("RL", ["X1", "X2"], 7, 6),
      b("MC", ["5", "11"], 9, 0),
      lamp("GL", ["X1", "X2"], 9, 6),
    ],
    wires: [
      h(0, 0, 2),
      h(0, 4, 10),
      h(8, 0, 10),
      v(1, 0, 6),
      h(2, 1, 3),
      v(3, 4, 6),
      h(2, 5, 7),
      h(4, 5, 7),
      v(5, 4, 6),
      v(7, 4, 6),
      v(9, 2, 6),
    ],
  },
});
