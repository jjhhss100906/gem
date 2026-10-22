import type { Problem } from "../types.ts";

// 기본: 릴레이 공통 단자(1)로 a접점 · b접점 쓰기
export const relayLampsProblem: Problem = {
  id: "relay-lamps",
  level: 2,
  title: "릴레이로 램프 바꾸기",
  description:
    "PB1을 누르는 동안 릴레이 X가 켜져요. 공통 단자 1번에서 1-3(a접점)으로 RL, 1-4(b접점)로 GL을 켜요. 공통 단자 하나를 두 접점이 같이 쓰는 게 포인트예요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1", position: { col: 1, row: 0 } },
    { id: "X", kind: "RELAY", label: "X (릴레이)", position: { col: 2, row: 0 } },
    { id: "RL", kind: "LAMP", label: "RL", position: { col: 0, row: 1 } },
    { id: "GL", kind: "LAMP", label: "GL", position: { col: 1, row: 1 } },
  ],
  answerNets: [
    ["POWER.R", "PB1.1", "X.1"],
    ["PB1.2", "X.2"],
    ["X.3", "RL.X1"],
    ["X.4", "GL.X1"],
    ["POWER.T", "X.7", "RL.X2", "GL.X2"],
  ],
  ladder: [
    {
      note: "릴레이 코일",
      segments: [
        { type: "contact", ref: "PB1", normally: "NO", label: "PB1" },
        { type: "coil", ref: "X", label: "X" },
      ],
    },
    {
      note: "X a접점",
      segments: [
        { type: "contact", ref: "X", normally: "NO", label: "X" },
        { type: "lamp", ref: "RL", label: "RL" },
      ],
    },
    {
      note: "X b접점",
      segments: [
        { type: "contact", ref: "X", normally: "NC", label: "X" },
        { type: "lamp", ref: "GL", label: "GL" },
      ],
    },
  ],
};
