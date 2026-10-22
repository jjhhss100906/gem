import type { Problem } from "../types.ts";

// 시험형: 순차 기동 — MC1이 켜져 있어야 MC2를 켤 수 있다
//
// 동작
// - PB1로 MC1이 켜지고 자기유지된다.
// - MC1이 켜진 뒤에만 PB2로 MC2를 켤 수 있다(MC1 43-44가 길을 열어 줌). MC2가 켜지면 RL 점등.
// - PB0을 누르면 MC1이 꺼지고, MC1 43-44가 떨어져 MC2도 함께 꺼진다.
export const sequentialStartProblem: Problem = {
  id: "sequential-start",
  level: 3,
  title: "순차 기동 회로",
  description:
    "MC1이 먼저 켜져 있어야 MC2를 켤 수 있는 회로예요. MC1 a접점(43-44)이 MC2 쪽 길을 열어 줘요. PB0을 누르면 둘 다 꺼져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (MC1 기동)", position: { col: 2, row: 0 } },
    { id: "PB2", kind: "PB_NO", label: "PB2 (MC2 기동)", position: { col: 3, row: 0 } },
    { id: "MC1", kind: "MC", label: "MC1", position: { col: 0, row: 1 } },
    { id: "MC2", kind: "MC", label: "MC2", position: { col: 1, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (MC2 운전)", position: { col: 2, row: 1 } },
  ],
  answerNets: [
    ["POWER.R", "PB0.1", "MC1.43", "MC2.43"],
    ["PB0.2", "PB1.1", "MC1.13"],
    ["PB1.2", "MC1.14", "MC1.A1"],
    ["MC1.44", "PB2.1", "MC2.13"],
    ["PB2.2", "MC2.14", "MC2.A1"],
    ["MC2.44", "RL.X1"],
    ["POWER.T", "MC1.A2", "MC2.A2", "RL.X2"],
  ],
  ladder: [
    {
      note: "MC1 기동",
      segments: [
        { type: "contact", ref: "PB0", normally: "NC", label: "PB0" },
        {
          type: "parallel",
          branches: [
            [{ type: "contact", ref: "PB1", normally: "NO", label: "PB1" }],
            [{ type: "contact", ref: "MC1", normally: "NO", label: "MC1" }],
          ],
        },
        { type: "coil", ref: "MC1", label: "MC1" },
      ],
    },
    {
      note: "MC2 기동",
      segments: [
        { type: "contact", ref: "MC1", normally: "NO", label: "MC1" },
        {
          type: "parallel",
          branches: [
            [{ type: "contact", ref: "PB2", normally: "NO", label: "PB2" }],
            [{ type: "contact", ref: "MC2", normally: "NO", label: "MC2" }],
          ],
        },
        { type: "coil", ref: "MC2", label: "MC2" },
      ],
    },
    {
      note: "MC2 운전 표시",
      segments: [
        { type: "contact", ref: "MC2", normally: "NO", label: "MC2" },
        { type: "lamp", ref: "RL", label: "RL" },
      ],
    },
  ],
};
