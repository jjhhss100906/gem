import type { Problem } from "../types.ts";

// 입문: 버튼 하나로 램프 켜기
//
// 동작
// - PB1을 누르고 있는 동안만 RL이 켜진다.
export const lampButtonProblem: Problem = {
  id: "lamp-button",
  level: 1,
  title: "버튼으로 램프 켜기",
  description:
    "가장 쉬운 회로예요. PB1을 누르고 있는 동안만 RL이 켜져요. 전원 R → PB1 → RL → 전원 T 순서로 이어 보세요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1", position: { col: 1, row: 0 } },
    { id: "RL", kind: "LAMP", label: "RL", position: { col: 2, row: 0 } },
  ],
  answerNets: [
    ["POWER.R", "PB1.1"],
    ["PB1.2", "RL.X1"],
    ["RL.X2", "POWER.T"],
  ],
  ladder: [
    {
      note: "누르는 동안 점등",
      segments: [
        { type: "contact", ref: "PB1", normally: "NO", label: "PB1" },
        { type: "lamp", ref: "RL", label: "RL" },
      ],
    },
  ],
};
