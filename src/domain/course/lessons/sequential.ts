import type { Lesson } from "../types.ts";
import { problemCircuit } from "./circuits.ts";

export const sequentialLesson: Lesson = {
  id: "lesson-sequential",
  title: "순차 기동",
  icon: "🪜",
  questions: [
    {
      type: "choice",
      prompt: "PB2를 먼저 눌러 보세요. MC2가 켜지나요?",
      circuit: problemCircuit("sequential-start"),
      choices: [
        { id: "no", text: "안 켜진다" },
        { id: "yes", text: "켜진다" },
      ],
      answer: "no",
      explain: "MC2 줄은 MC1 자기유지 뒤쪽에서 갈라져 나와요. MC1이 꺼져 있으면 그 지점까지 전기가 오지 않아요.",
    },
    {
      type: "choice",
      prompt: "이번엔 PB1을 눌렀다 떼고, 그다음 PB2를 눌러 보세요. RL은?",
      circuit: problemCircuit("sequential-start"),
      choices: [
        { id: "on", text: "켜진다" },
        { id: "off", text: "안 켜진다" },
      ],
      answer: "on",
      explain: "MC1이 켜지면 MC1 a접점(4-10)이 붙어 자기유지되고, 그 뒤쪽 갈림길까지 전기가 와요. 그래서 PB2로 MC2를 켤 수 있어요.",
    },
    {
      type: "choice",
      prompt: "MC2가 MC1보다 먼저 켜지지 못하게 막아 주는 것은?",
      choices: [
        { id: "branch", text: "MC2 줄이 MC1 자기유지 뒤쪽에서 갈라져 나와서" },
        { id: "pb0", text: "PB0이 MC2만 막아서" },
        { id: "mc2b", text: "MC2 b접점이 막아서" },
      ],
      answer: "branch",
      explain: "MC1이 켜져서 자기유지된 뒤에야 갈림길에 전기가 와요. 그래서 MC2는 MC1보다 먼저 켜질 수 없어요.",
    },
    {
      type: "choice",
      prompt: "둘 다 켜진 상태에서 PB0을 누르면 어떻게 될까요?",
      choices: [
        { id: "both", text: "MC1과 MC2가 모두 꺼진다" },
        { id: "mc1", text: "MC1만 꺼진다" },
      ],
      answer: "both",
      explain: "PB0은 MC1 · MC2 갈림길보다 위에 있어서, 누르면 두 줄 모두 전기가 끊겨요.",
    },
  ],
};
