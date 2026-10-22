import type { Problem } from "../types.ts";

// 샘플: MC 자기유지 + 운전(RL) · 정지(GL) 표시 + EOCR 트립 경보(YL)
//
// 동작
// - PB1을 누르면 MC가 여자되고 MC 13-14로 자기유지된다. RL 점등, GL 소등.
// - PB0을 누르면 MC가 소자된다. RL 소등, GL 점등.
// - 과전류로 EOCR이 트립되면 95-96이 열려 회로가 차단되고 97-98로 YL이 점등된다.
export const selfHoldingProblem: Problem = {
  id: "self-holding",
  level: 3,
  title: "자기유지 회로와 표시등 · EOCR",
  description:
    "자기유지 회로에 표시등과 EOCR을 더한 시험형 회로예요. PB1로 켜고 PB0으로 꺼요. 운전 중에는 RL, 정지 중에는 GL이 켜지고, EOCR이 트립되면 YL이 켜져요.",
  devices: [
    { id: "POWER", kind: "POWER", label: "전원", position: { col: 0, row: 0 } },
    { id: "EOCR", kind: "EOCR", label: "EOCR", position: { col: 1, row: 0 } },
    { id: "MC", kind: "MC", label: "MC", position: { col: 2, row: 0 } },
    { id: "PB0", kind: "PB_NC", label: "PB0 (정지)", position: { col: 0, row: 1 } },
    { id: "PB1", kind: "PB_NO", label: "PB1 (기동)", position: { col: 1, row: 1 } },
    { id: "RL", kind: "LAMP", label: "RL (운전)", position: { col: 0, row: 2 } },
    { id: "GL", kind: "LAMP", label: "GL (정지)", position: { col: 1, row: 2 } },
    { id: "YL", kind: "LAMP", label: "YL (트립)", position: { col: 2, row: 2 } },
  ],
  answerNets: [
    ["POWER.R", "EOCR.95", "EOCR.97"],
    ["EOCR.96", "PB0.1", "MC.43", "MC.21"],
    ["PB0.2", "PB1.1", "MC.13"],
    ["PB1.2", "MC.14", "MC.A1"],
    ["POWER.T", "MC.A2", "RL.X2", "GL.X2", "YL.X2"],
    ["MC.44", "RL.X1"],
    ["MC.22", "GL.X1"],
    ["EOCR.98", "YL.X1"],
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
      note: "운전 표시",
      segments: [
        { type: "contact", ref: "EOCR", normally: "NC", label: "EOCR" },
        { type: "contact", ref: "MC", normally: "NO", label: "MC" },
        { type: "lamp", ref: "RL", label: "RL" },
      ],
    },
    {
      note: "정지 표시",
      segments: [
        { type: "contact", ref: "EOCR", normally: "NC", label: "EOCR" },
        { type: "contact", ref: "MC", normally: "NC", label: "MC" },
        { type: "lamp", ref: "GL", label: "GL" },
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
