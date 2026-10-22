import type { Problem } from "../types.ts";

// 샘플: 타이머 한시 b접점으로 일정 시간 뒤 MC 자동 정지 + 운전(RL) · 정지(GL) 표시
//
// 동작
// - PB1을 누르면 MC와 타이머 T가 함께 여자되고 MC 13-14로 자기유지된다. RL 점등, GL 소등.
// - 설정 시간이 지나면 T 한시 b접점(8-5)이 열려 MC가 소자되고, 자기유지가 풀려 T도 복귀한다.
// - 동작 중 PB0을 누르거나 EOCR이 트립되면 즉시 정지한다.
export const timerStopProblem: Problem = {
  id: "timer-stop",
  level: 3,
  title: "타이머 자동 정지 회로",
  description:
    "PB1로 MC를 켜면 타이머도 함께 시간을 세요. 정해 둔 시간이 지나면 타이머 한시 b접점(8-5)이 떨어져서 MC가 저절로 꺼져요. 운전 중 RL, 정지 중 GL이 켜져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "EOCR", kind: "EOCR", label: "EOCR", position: { col: 1, row: 0 } },
    { id: "MC", kind: "MC", label: "MC", position: { col: 2, row: 0 } },
    { id: "T", kind: "TIMER", label: "T (타이머)", position: { col: 3, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 0, row: 1 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 1, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 2, row: 1 } },
    { id: "GL", kind: "LAMP", label: "GL (정지)", position: { col: 3, row: 1 } },
  ],
  answerNets: [
    ["POWER.R", "EOCR.95"],
    ["EOCR.96", "PB0.1", "MC.43", "MC.21"],
    ["PB0.2", "PB1.1", "MC.13"],
    ["PB1.2", "MC.14", "T.2", "T.8"],
    ["T.5", "MC.A1"],
    ["POWER.T", "MC.A2", "T.7", "RL.X2", "GL.X2"],
    ["MC.44", "RL.X1"],
    ["MC.22", "GL.X1"],
  ],
  ladder: [
    {
      note: "기동 · 자동 정지",
      segments: [
        { type: "contact", ref: "EOCR", normally: "NC", label: "EOCR" },
        { type: "contact", ref: "PB0", normally: "NC", label: "PB0" },
        {
          type: "parallel",
          branches: [
            [{ type: "contact", ref: "PB1", normally: "NO", label: "PB1" }],
            [{ type: "contact", ref: "MC", normally: "NO", label: "MC" }],
          ],
        },
        {
          type: "parallel",
          branches: [
            [
              { type: "contact", ref: "T", normally: "NC", label: "T", timed: true },
              { type: "coil", ref: "MC", label: "MC" },
            ],
            [{ type: "coil", ref: "T", label: "T" }],
          ],
        },
      ],
    },
    {
      note: "운전 표시",
      segments: [
        { type: "contact", ref: "EOCR", normally: "NC", label: "EOCR" },
        { type: "contact", ref: "MC", normally: "NO", label: "MC" },
        { type: "lamp", ref: "RL", label: "RL" },
      ],
    },
    {
      note: "정지 표시",
      segments: [
        { type: "contact", ref: "EOCR", normally: "NC", label: "EOCR" },
        { type: "contact", ref: "MC", normally: "NC", label: "MC" },
        { type: "lamp", ref: "GL", label: "GL" },
      ],
    },
  ],
};
