import type { Problem } from "../types.ts";

// 기본: 타이머 한시 a접점으로 늦게 켜기
//
// 동작
// - PB1을 누르면 MC가 자기유지되고 타이머 T도 시간을 센다.
// - 설정 시간이 지나면 T 8-6이 붙어 RL이 켜진다. PB0을 누르면 모두 꺼진다.
export const timerDelayOnProblem: Problem = {
  id: "timer-delay-on",
  level: 2,
  title: "타이머로 늦게 켜기",
  description:
    "PB1로 MC를 켜면 타이머도 함께 시간을 세요. 정해 둔 시간이 지나면 한시 a접점(8-6)이 붙어서 RL이 늦게 켜져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 1, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 2, row: 0 } },
    { id: "MC", kind: "MC", label: "MC", position: { col: 0, row: 1 } },
    { id: "T", kind: "TIMER", label: "T (타이머)", position: { col: 1, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL", position: { col: 2, row: 1 } },
  ],
  answerNets: [
    ["POWER.R", "PB0.1", "T.8"],
    ["PB0.2", "PB1.1", "MC.13"],
    ["PB1.2", "MC.14", "MC.A1", "T.2"],
    ["T.6", "RL.X1"],
    ["POWER.T", "MC.A2", "T.7", "RL.X2"],
  ],
  ladder: [
    {
      note: "MC · 타이머",
      segments: [
        { type: "contact", ref: "PB0", normally: "NC", label: "PB0" },
        {
          type: "parallel",
          branches: [
            [{ type: "contact", ref: "PB1", normally: "NO", label: "PB1" }],
            [{ type: "contact", ref: "MC", normally: "NO", label: "MC" }],
          ],
        },
        {
          type: "parallel",
          branches: [
            [{ type: "coil", ref: "MC", label: "MC" }],
            [{ type: "coil", ref: "T", label: "T" }],
          ],
        },
      ],
    },
    {
      note: "늦게 점등",
      segments: [
        { type: "contact", ref: "T", normally: "NO", label: "T", timed: true },
        { type: "lamp", ref: "RL", label: "RL" },
      ],
    },
  ],
};
