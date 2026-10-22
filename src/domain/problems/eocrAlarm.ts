import type { Problem } from "../types.ts";

// 기본: EOCR 95-96으로 회로 보호, 97-98로 트립 경보
export const eocrAlarmProblem: Problem = {
  id: "eocr-alarm",
  level: 2,
  title: "EOCR 트립 경보",
  description:
    "자기유지 회로 맨 앞에 EOCR 95-96을 넣어요. 트립되면 95-96이 떨어져 MC가 꺼지고, 97-98이 붙어 YL(경보)이 켜져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "EOCR", kind: "EOCR", label: "EOCR", position: { col: 1, row: 0 } },
    { id: "MC", kind: "MC", label: "MC", position: { col: 2, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 0, row: 1 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 1, row: 1 } },
    { id: "YL", kind: "LAMP", label: "YL (경보)", position: { col: 2, row: 1 } },
  ],
  answerNets: [
    ["POWER.R", "EOCR.95", "EOCR.97"],
    ["EOCR.96", "PB0.1"],
    ["PB0.2", "PB1.1", "MC.13"],
    ["PB1.2", "MC.14", "MC.A1"],
    ["EOCR.98", "YL.X1"],
    ["POWER.T", "MC.A2", "YL.X2"],
  ],
  ladder: [
    {
      note: "기동 · 자기유지",
      segments: [
        { type: "contact", ref: "EOCR", normally: "NC", label: "EOCR" },
        { type: "contact", ref: "PB0", normally: "NC", label: "PB0" },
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
      note: "트립 경보",
      segments: [
        { type: "contact", ref: "EOCR", normally: "NO", label: "EOCR" },
        { type: "lamp", ref: "YL", label: "YL" },
      ],
    },
  ],
};
