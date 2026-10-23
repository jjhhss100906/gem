import type { Problem } from "../types.ts";

// 기본: 두 곳에서 기동 — 기동 버튼(a접점) 두 개와 자기유지 접점을 병렬로
export const twoStartPointsProblem: Problem = {
  id: "two-start-points",
  level: 2,
  title: "두 곳에서 기동하기",
  description:
    "기동 버튼을 두 곳에 둬요. a접점인 PB1, PB2와 자기유지용 MC 13-14를 모두 나란히(병렬로) 이으면 어느 버튼으로든 켤 수 있어요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동 1)", position: { col: 2, row: 0 } },
    { id: "PB2", kind: "PB_NO", label: "PB2 (기동 2)", position: { col: 3, row: 0 } },
    { id: "MC", kind: "MC", label: "MC", position: { col: 0, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 1, row: 1 } },
  ],
  answerNets: [
    ["POWER.R", "PB0.1", "MC.43"],
    ["PB0.2", "PB1.1", "PB2.1", "MC.13"],
    ["PB1.2", "PB2.2", "MC.14", "MC.A1"],
    ["MC.44", "RL.X1"],
    ["POWER.T", "MC.A2", "RL.X2"],
  ],
  ladder: [
    {
      note: "두 곳 기동",
      segments: [
        { type: "contact", ref: "PB0", normally: "NC", label: "PB0" },
        {
          type: "parallel",
          branches: [
            [{ type: "contact", ref: "PB1", normally: "NO", label: "PB1" }],
            [{ type: "contact", ref: "PB2", normally: "NO", label: "PB2" }],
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
