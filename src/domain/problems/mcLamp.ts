import type { Problem } from "../types.ts";

// 입문: MC 코일을 켜고 MC a접점으로 램프 켜기
//
// 동작
// - PB1을 누르고 있는 동안 MC 코일이 여자되고, MC 13-14가 붙어 RL이 켜진다.
export const mcLampProblem: Problem = {
  id: "mc-lamp",
  level: 1,
  title: "MC로 램프 켜기",
  description:
    "PB1을 누르면 MC 코일(A1-A2)이 켜지고, MC a접점(13-14)이 붙어서 RL이 켜져요. 코일과 접점이 따로따로 연결된다는 걸 익혀 보세요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB1", kind: "PB_NO", label: "PB1", position: { col: 1, row: 0 } },
    { id: "MC", kind: "MC", label: "MC", position: { col: 2, row: 0 } },
    { id: "RL", kind: "LAMP", label: "RL", position: { col: 2, row: 1 } },
  ],
  answerNets: [
    ["POWER.R", "PB1.1", "MC.13"],
    ["PB1.2", "MC.A1"],
    ["MC.14", "RL.X1"],
    ["POWER.T", "MC.A2", "RL.X2"],
  ],
  ladder: [
    {
      note: "MC 코일",
      segments: [
        { type: "contact", ref: "PB1", normally: "NO", label: "PB1" },
        { type: "coil", ref: "MC", label: "MC" },
      ],
    },
    {
      note: "MC a접점으로 점등",
      segments: [
        { type: "contact", ref: "MC", normally: "NO", label: "MC" },
        { type: "lamp", ref: "RL", label: "RL" },
      ],
    },
  ],
};
