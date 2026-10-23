import type { Problem } from "../types.ts";

// 기본: 두 곳에서 정지 — 정지 버튼(b접점) 두 개를 직렬로
export const twoStopPointsProblem: Problem = {
  id: "two-stop-points",
  level: 2,
  title: "두 곳에서 정지하기",
  description:
    "정지 버튼을 두 곳에 둬요. b접점인 PB0과 PB2를 한 줄로(직렬로) 이으면 둘 중 아무거나 눌러도 길이 끊겨 MC가 꺼져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지 1)", position: { col: 1, row: 0 } },
    { id: "PB2", kind: "PB_NC", label: "PB2 (정지 2)", position: { col: 2, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 3, row: 0 } },
    { id: "MC", kind: "MC", label: "MC", position: { col: 0, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 1, row: 1 } },
  ],
  answerNets: [
    ["POWER.R", "PB0.1", "MC.43"],
    ["PB0.2", "PB2.1"],
    ["PB2.2", "PB1.1", "MC.13"],
    ["PB1.2", "MC.14", "MC.A1"],
    ["MC.44", "RL.X1"],
    ["POWER.T", "MC.A2", "RL.X2"],
  ],
  ladder: [
    {
      note: "두 곳 정지",
      segments: [
        { type: "contact", ref: "PB0", normally: "NC", label: "PB0" },
        { type: "contact", ref: "PB2", normally: "NC", label: "PB2" },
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
