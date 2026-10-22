import type { Problem } from "../types.ts";

// 입문: 직렬 — 버튼 두 개를 모두 눌러야 켜진다
export const seriesAndProblem: Problem = {
  id: "series-and",
  level: 1,
  title: "버튼 두 개를 모두 눌러야 켜기 (직렬)",
  description:
    "PB1과 PB2를 한 줄로(직렬로) 이어요. 두 버튼이 모두 붙어야 길이 이어지니까, 둘 다 눌러야 RL이 켜져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1", position: { col: 1, row: 0 } },
    { id: "PB2", kind: "PB_NO", label: "PB2", position: { col: 2, row: 0 } },
    { id: "RL", kind: "LAMP", label: "RL", position: { col: 3, row: 0 } },
  ],
  answerNets: [
    ["POWER.R", "PB1.1"],
    ["PB1.2", "PB2.1"],
    ["PB2.2", "RL.X1"],
    ["RL.X2", "POWER.T"],
  ],
  ladder: [
    {
      note: "둘 다 눌러야 점등",
      segments: [
        { type: "contact", ref: "PB1", normally: "NO", label: "PB1" },
        { type: "contact", ref: "PB2", normally: "NO", label: "PB2" },
        { type: "lamp", ref: "RL", label: "RL" },
      ],
    },
  ],
};
