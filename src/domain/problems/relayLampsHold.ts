import type { Problem } from "../types.ts";

// 기본: 릴레이 자기유지 + 공통 8번으로 운전 · 정지 표시
export const relayLampsHoldProblem: Problem = {
  id: "relay-lamps-hold",
  level: 2,
  title: "릴레이 자기유지 + 운전 · 정지 표시",
  description:
    "릴레이 X를 1-3으로 자기유지하고, 공통 8번에서 8-6(a접점)으로 RL, 8-5(b접점)로 GL을 켜요. 공통 단자 하나에서 두 램프가 갈라져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 2, row: 0 } },
    { id: "X", kind: "RELAY", label: "X (릴레이)", position: { col: 0, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 1, row: 1 } },
    { id: "GL", kind: "LAMP", label: "GL (정지)", position: { col: 2, row: 1 } },
  ],
  answerNets: [
    ["POWER.R", "PB0.1", "X.8"],
    ["PB0.2", "PB1.1", "X.1"],
    ["PB1.2", "X.3", "X.2"],
    ["X.6", "RL.X1"],
    ["X.5", "GL.X1"],
    ["POWER.T", "X.7", "RL.X2", "GL.X2"],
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
    {
      note: "정지 표시",
      segments: [
        { type: "contact", ref: "X", normally: "NC", label: "X" },
        { type: "lamp", ref: "GL", label: "GL" },
      ],
    },
  ],
};
