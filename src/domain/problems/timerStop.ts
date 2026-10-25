import { a, b, coil, h, lamp, tb, v } from "../schematic/draw.ts";
import { fromSchematic } from "./define.ts";

// 시험형: 타이머 한시 b접점으로 일정 시간 뒤 MC 자동 정지 + 운전(RL) · 정지(GL) 표시
//
// 동작
// - PB1을 누르면 MC와 타이머 T가 함께 여자되고 MC 4-10으로 자기유지된다. RL 점등, GL 소등.
// - 설정 시간이 지나면 T 한시 b접점(8-5)이 열려 MC가 소자되고, 자기유지가 풀려 T도 복귀한다.
// - 동작 중 PB0을 누르거나 EOCR이 트립되면 즉시 정지한다.
// 맨 위 선 가운데에 EOCR b접점(10-4)을 가로로 넣고, EOCR 전원 · 10-5는 그 앞에서 갈라진다.
export const timerStopProblem = fromSchematic({
  id: "timer-stop",
  level: 3,
  title: "타이머 자동 정지 회로",
  description:
    "PB1로 MC를 켜면 타이머도 함께 시간을 세요. 정해 둔 시간이 지나면 타이머 한시 b접점(8-5)이 떨어져서 MC가 저절로 꺼져요. 운전 중 RL, 정지 중 GL이 켜져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "EOCR", kind: "EOCR12", label: "EOCR", position: { col: 1, row: 0 } },
    { id: "MC", kind: "MC12", label: "MC", position: { col: 2, row: 0 } },
    { id: "T", kind: "TIMER", label: "T (타이머)", position: { col: 3, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 0, row: 1 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 1, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 2, row: 1 } },
    { id: "GL", kind: "LAMP", label: "GL (정지)", position: { col: 3, row: 1 } },
  ],
  schematic: {
    width: 12,
    height: 10,
    parts: [
      b("EOCR", ["10", "4"], 2, 0, { horizontal: true }),
      coil("EOCR", ["12", "6"], 1, 8),
      b("PB0", ["1", "2"], 5, 0),
      a("PB1", ["1", "2"], 5, 2),
      a("MC", ["4", "10"], 7, 2),
      tb("T", ["8", "5"], 5, 4),
      coil("MC", ["6", "12"], 5, 8),
      coil("T", ["2", "7"], 7, 8),
      lamp("RL", ["X1", "X2"], 9, 8),
      b("MC", ["5", "11"], 11, 0),
      lamp("GL", ["X1", "X2"], 11, 8),
    ],
    wires: [
      h(0, 0, 2),
      h(0, 4, 12),
      h(10, 0, 12),
      v(1, 0, 8),
      h(2, 5, 7),
      h(4, 5, 7),
      v(5, 6, 8),
      v(7, 4, 8),
      h(6, 5, 9),
      v(9, 6, 8),
      v(11, 2, 8),
    ],
  },
});
