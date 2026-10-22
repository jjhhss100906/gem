import type { Problem } from "../types.ts";

// 입문: b접점 버튼은 평소에 붙어 있다
//
// 동작
// - 아무것도 누르지 않아도 GL이 켜져 있고, PB0을 누르는 동안만 꺼진다.
export const lampNcProblem: Problem = {
  id: "lamp-nc",
  level: 1,
  title: "b접점 버튼으로 램프 끄기",
  description:
    "PB0은 b접점이라 평소에 붙어 있어요. 그래서 아무것도 안 눌러도 GL이 켜져 있고, PB0을 누르는 동안만 꺼져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0", position: { col: 1, row: 0 } },
    { id: "GL", kind: "LAMP", label: "GL", position: { col: 2, row: 0 } },
  ],
  answerNets: [
    ["POWER.R", "PB0.1"],
    ["PB0.2", "GL.X1"],
    ["GL.X2", "POWER.T"],
  ],
  ladder: [
    {
      note: "누르면 꺼짐",
      segments: [
        { type: "contact", ref: "PB0", normally: "NC", label: "PB0" },
        { type: "lamp", ref: "GL", label: "GL" },
      ],
    },
  ],
};
