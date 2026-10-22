import type { Problem } from "../types.ts";

// 입문: 병렬 — 버튼 둘 중 하나만 눌러도 켜진다
export const parallelOrProblem: Problem = {
  id: "parallel-or",
  level: 1,
  title: "둘 중 하나만 눌러도 켜기 (병렬)",
  description:
    "PB1과 PB2를 나란히(병렬로) 이어요. 길이 두 갈래라서 둘 중 하나만 눌러도 RL이 켜져요. 양쪽 1번끼리, 2번끼리 이어 주면 돼요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1", position: { col: 1, row: 0 } },
    { id: "PB2", kind: "PB_NO", label: "PB2", position: { col: 2, row: 0 } },
    { id: "RL", kind: "LAMP", label: "RL", position: { col: 3, row: 0 } },
  ],
  answerNets: [
    ["POWER.R", "PB1.1", "PB2.1"],
    ["PB1.2", "PB2.2", "RL.X1"],
    ["RL.X2", "POWER.T"],
  ],
  ladder: [
    {
      note: "하나만 눌러도 점등",
      segments: [
        {
          type: "parallel",
          branches: [
            [{ type: "contact", ref: "PB1", normally: "NO", label: "PB1" }],
            [{ type: "contact", ref: "PB2", normally: "NO", label: "PB2" }],
          ],
        },
        { type: "lamp", ref: "RL", label: "RL" },
      ],
    },
  ],
};
