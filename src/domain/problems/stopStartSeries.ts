import type { Problem } from "../types.ts";

// 입문: b접점(정지)과 a접점(기동)을 한 줄로
export const stopStartSeriesProblem: Problem = {
  id: "stop-start-series",
  level: 1,
  title: "정지 버튼과 기동 버튼 함께 쓰기",
  description:
    "PB0(b접점)과 PB1(a접점)을 한 줄로 이어요. PB1을 누르는 동안 RL이 켜지지만, PB0을 같이 누르면 길이 끊겨 꺼져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 2, row: 0 } },
    { id: "RL", kind: "LAMP", label: "RL", position: { col: 3, row: 0 } },
  ],
  answerNets: [
    ["POWER.R", "PB0.1"],
    ["PB0.2", "PB1.1"],
    ["PB1.2", "RL.X1"],
    ["RL.X2", "POWER.T"],
  ],
  ladder: [
    {
      note: "정지 + 기동",
      segments: [
        { type: "contact", ref: "PB0", normally: "NC", label: "PB0" },
        { type: "contact", ref: "PB1", normally: "NO", label: "PB1" },
        { type: "lamp", ref: "RL", label: "RL" },
      ],
    },
  ],
};
