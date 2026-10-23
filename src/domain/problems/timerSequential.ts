import type { Problem } from "../types.ts";

// 시험형: 타이머 지연 기동 — MC1이 켜지고 일정 시간 뒤 MC2가 저절로 켜진다
//
// 동작
// - PB1을 누르면 MC1이 자기유지되고 타이머 T가 시간을 센다.
// - 설정 시간이 지나면 T 8-6이 붙어 MC2가 켜지고, MC2 43-44로 RL이 켜진다.
// - PB0을 누르면 MC1과 T가 꺼지고, T 8-6이 떨어져 MC2도 꺼진다.
export const timerSequentialProblem: Problem = {
  id: "timer-sequential",
  level: 3,
  title: "타이머 지연 기동 회로",
  description:
    "PB1로 MC1을 켜면 타이머가 시간을 세고, 시간이 지나면 한시 a접점(8-6)으로 MC2가 저절로 켜져요. MC2가 켜지면 RL이 켜지고, PB0을 누르면 모두 꺼져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 2, row: 0 } },
    { id: "MC1", kind: "MC", label: "MC1", position: { col: 3, row: 0 } },
    { id: "T", kind: "TIMER", label: "T (타이머)", position: { col: 0, row: 1 } },
    { id: "MC2", kind: "MC", label: "MC2", position: { col: 1, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (MC2 운전)", position: { col: 2, row: 1 } },
  ],
  answerNets: [
    ["POWER.R", "PB0.1", "T.8", "MC2.43"],
    ["PB0.2", "PB1.1", "MC1.13"],
    ["PB1.2", "MC1.14", "MC1.A1", "T.2"],
    ["T.6", "MC2.A1"],
    ["MC2.44", "RL.X1"],
    ["POWER.T", "MC1.A2", "T.7", "MC2.A2", "RL.X2"],
  ],
  ladder: [
    {
      note: "MC1 · 타이머",
      segments: [
        { type: "contact", ref: "PB0", normally: "NC", label: "PB0" },
        {
          type: "parallel",
          branches: [
            [{ type: "contact", ref: "PB1", normally: "NO", label: "PB1" }],
            [{ type: "contact", ref: "MC1", normally: "NO", label: "MC1" }],
          ],
        },
        {
          type: "parallel",
          branches: [
            [{ type: "coil", ref: "MC1", label: "MC1" }],
            [{ type: "coil", ref: "T", label: "T" }],
          ],
        },
      ],
    },
    {
      note: "늦게 MC2 기동",
      segments: [
        { type: "contact", ref: "T", normally: "NO", label: "T", timed: true },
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
