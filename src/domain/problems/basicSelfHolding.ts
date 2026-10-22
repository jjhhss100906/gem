import type { Problem } from "../types.ts";

// 기본: EOCR 없이 자기유지만 연습
//
// 동작
// - PB1을 눌렀다 떼도 MC 13-14가 길을 이어 MC가 계속 켜진다(자기유지). RL 점등.
// - PB0을 누르면 길이 끊겨 MC가 꺼진다.
export const basicSelfHoldingProblem: Problem = {
  id: "basic-self-holding",
  level: 2,
  title: "자기유지 기본",
  description:
    "PB1을 눌렀다 떼도 MC가 계속 켜져 있도록 MC a접점(13-14)을 PB1과 나란히 이어요. PB0을 누르면 꺼져요. MC가 켜져 있는 동안 RL이 켜져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 2, row: 0 } },
    { id: "MC", kind: "MC", label: "MC", position: { col: 0, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 1, row: 1 } },
  ],
  answerNets: [
    ["POWER.R", "PB0.1", "MC.43"],
    ["PB0.2", "PB1.1", "MC.13"],
    ["PB1.2", "MC.14", "MC.A1"],
    ["MC.44", "RL.X1"],
    ["POWER.T", "MC.A2", "RL.X2"],
  ],
  ladder: [
    {
      note: "기동 · 자기유지",
      segments: [
        { type: "contact", ref: "PB0", normally: "NC", label: "PB0" },
        {
          type: "parallel",
          branches: [
            [{ type: "contact", ref: "PB1", normally: "NO", label: "PB1" }],
            [{ type: "contact", ref: "MC", normally: "NO", label: "MC" }],
          ],
        },
        { type: "coil", ref: "MC", label: "MC" },
      ],
    },
    {
      note: "운전 표시",
      segments: [
        { type: "contact", ref: "MC", normally: "NO", label: "MC" },
        { type: "lamp", ref: "RL", label: "RL" },
      ],
    },
  ],
};
