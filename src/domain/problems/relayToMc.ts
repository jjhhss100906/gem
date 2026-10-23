import type { Problem } from "../types.ts";

// 기본: 릴레이가 자기유지되고, 릴레이 접점으로 MC를 켠다
//
// 동작
// - PB1을 누르면 X가 1-3으로 자기유지된다.
// - X 8-6이 붙어 MC 코일이 켜지고, MC 13-14로 RL이 켜진다. PB0을 누르면 모두 꺼진다.
export const relayToMcProblem: Problem = {
  id: "relay-to-mc",
  level: 2,
  title: "릴레이로 MC 켜기",
  description:
    "버튼은 릴레이 X를 켜고, X 접점(8-6)이 다시 MC를 켜요. 이어서 MC 접점(13-14)이 RL을 켜요. 전기가 차례로 이어지는 걸 따라가 봐요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 2, row: 0 } },
    { id: "X", kind: "RELAY", label: "X (릴레이)", position: { col: 0, row: 1 } },
    { id: "MC", kind: "MC", label: "MC", position: { col: 1, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 2, row: 1 } },
  ],
  answerNets: [
    ["POWER.R", "PB0.1", "X.8", "MC.13"],
    ["PB0.2", "PB1.1", "X.1"],
    ["PB1.2", "X.3", "X.2"],
    ["X.6", "MC.A1"],
    ["MC.14", "RL.X1"],
    ["POWER.T", "X.7", "MC.A2", "RL.X2"],
  ],
  ladder: [
    {
      note: "릴레이 자기유지",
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
      note: "X로 MC 켜기",
      segments: [
        { type: "contact", ref: "X", normally: "NO", label: "X" },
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
