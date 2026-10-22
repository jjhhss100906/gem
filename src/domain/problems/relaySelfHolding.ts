import type { Problem } from "../types.ts";

// 기본: 릴레이로 자기유지 (1-3 자기유지, 8-6 표시등)
export const relaySelfHoldingProblem: Problem = {
  id: "relay-self-holding",
  level: 2,
  title: "릴레이 자기유지",
  description:
    "MC 대신 릴레이 X로 자기유지를 만들어요. 코일은 2-7, 자기유지는 a접점 1-3, RL은 다른 a접점 8-6으로 켜요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 2, row: 0 } },
    { id: "X", kind: "RELAY", label: "X (릴레이)", position: { col: 0, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL", position: { col: 1, row: 1 } },
  ],
  answerNets: [
    ["POWER.R", "PB0.1", "X.8"],
    ["PB0.2", "PB1.1", "X.1"],
    ["PB1.2", "X.3", "X.2"],
    ["X.6", "RL.X1"],
    ["POWER.T", "X.7", "RL.X2"],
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
            [{ type: "contact", ref: "X", normally: "NO", label: "X" }],
          ],
        },
        { type: "coil", ref: "X", label: "X" },
      ],
    },
    {
      note: "운전 표시",
      segments: [
        { type: "contact", ref: "X", normally: "NO", label: "X" },
        { type: "lamp", ref: "RL", label: "RL" },
      ],
    },
  ],
};
