import type { Problem } from "../types.ts";

// 기본: 자기유지 + 운전 · 정지 표시 (EOCR 없이)
export const selfHoldingLampsProblem: Problem = {
  id: "self-holding-lamps",
  level: 2,
  title: "자기유지 + 운전 · 정지 표시",
  description:
    "자기유지 회로에 표시등 두 개를 더해요. MC 13-14는 자기유지, 43-44는 RL(운전), 21-22는 GL(정지)에 써요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 2, row: 0 } },
    { id: "MC", kind: "MC", label: "MC", position: { col: 0, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 1, row: 1 } },
    { id: "GL", kind: "LAMP", label: "GL (정지)", position: { col: 2, row: 1 } },
  ],
  answerNets: [
    ["POWER.R", "PB0.1", "MC.43", "MC.21"],
    ["PB0.2", "PB1.1", "MC.13"],
    ["PB1.2", "MC.14", "MC.A1"],
    ["MC.44", "RL.X1"],
    ["MC.22", "GL.X1"],
    ["POWER.T", "MC.A2", "RL.X2", "GL.X2"],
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
    {
      note: "정지 표시",
      segments: [
        { type: "contact", ref: "MC", normally: "NC", label: "MC" },
        { type: "lamp", ref: "GL", label: "GL" },
      ],
    },
  ],
};
