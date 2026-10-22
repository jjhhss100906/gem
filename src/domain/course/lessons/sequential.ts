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
      explain: "MC2로 가는 길 앞에 MC1 a접점이 있어서, MC1이 꺼져 있으면 길이 막혀요.",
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
      explain: "MC1이 켜지면 MC1 a접점이 붙어 MC2 쪽 길이 열려요. 그래서 PB2로 MC2를 켤 수 있어요.",
    },
    {
      type: "choice",
      prompt: "MC2가 MC1보다 먼저 켜지지 못하게 막아 주는 것은?",
      choices: [
        { id: "mc1a", text: "MC2 줄 맨 앞의 MC1 a접점" },
        { id: "pb0", text: "PB0" },
        { id: "mc2b", text: "MC2 b접점" },
      ],
      answer: "mc1a",
      explain: "MC1이 켜져야 붙는 MC1 a접점이 MC2 줄의 문 역할을 해요.",
    },
    {
      type: "choice",
      prompt: "둘 다 켜진 상태에서 PB0을 누르면 어떻게 될까요?",
      choices: [
        { id: "both", text: "MC1과 MC2가 모두 꺼진다" },
        { id: "mc1", text: "MC1만 꺼진다" },
      ],
      answer: "both",
      explain: "MC1이 꺼지면 MC1 a접점이 떨어져서 MC2 줄도 끊겨요. 그래서 함께 꺼져요.",
    },
  ],
};
