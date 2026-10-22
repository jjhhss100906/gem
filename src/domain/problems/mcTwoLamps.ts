import type { Problem } from "../types.ts";

// 기본: MC a접점 · b접점으로 운전 · 정지 표시등 바꾸기 (자기유지 없음)
export const mcTwoLampsProblem: Problem = {
  id: "mc-two-lamps",
  level: 2,
  title: "MC로 운전 · 정지 표시등 바꾸기",
  description:
    "PB1을 누르는 동안 MC가 켜져요. MC a접점(13-14)으로 RL을, MC b접점(21-22)으로 GL을 켜서, MC가 켜지면 RL, 꺼지면 GL이 켜지게 해요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1", position: { col: 1, row: 0 } },
    { id: "MC", kind: "MC", label: "MC", position: { col: 2, row: 0 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 0, row: 1 } },
    { id: "GL", kind: "LAMP", label: "GL (정지)", position: { col: 1, row: 1 } },
  ],
  answerNets: [
    ["POWER.R", "PB1.1", "MC.13", "MC.21"],
    ["PB1.2", "MC.A1"],
    ["MC.14", "RL.X1"],
    ["MC.22", "GL.X1"],
    ["POWER.T", "MC.A2", "RL.X2", "GL.X2"],
  ],
  ladder: [
    {
      note: "MC 코일",
      segments: [
        { type: "contact", ref: "PB1", normally: "NO", label: "PB1" },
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
