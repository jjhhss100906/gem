import type { LadderElement } from "../../types.ts";

// 퀴즈 보기에 쓰는 회로도 기호 (이름표 없이 모양만)
export const SYMBOL = {
  a: { type: "contact", ref: "A", normally: "NO", label: "" },
  b: { type: "contact", ref: "B", normally: "NC", label: "" },
  timedA: { type: "contact", ref: "T", normally: "NO", label: "", timed: true },
  timedB: { type: "contact", ref: "T", normally: "NC", label: "", timed: true },
  coil: { type: "coil", ref: "C", label: "" },
  lamp: { type: "lamp", ref: "L", label: "" },
} satisfies Record<string, LadderElement>;
