import type { Lesson } from "../types.ts";
import { lessonCircuit } from "./circuits.ts";

export const selfHoldingLesson: Lesson = {
  id: "lesson-self-holding",
  title: "자기유지",
  icon: "🔒",
  questions: [
    {
      type: "choice",
      prompt: "PB1을 눌렀다가 손을 떼면 MC는 어떻게 될까요? 직접 해 보세요.",
      circuit: lessonCircuit("self-holding"),
      choices: [
        { id: "keep", text: "계속 켜져 있다" },
        { id: "off", text: "꺼진다" },
      ],
      answer: "keep",
      explain: "MC가 켜지면 PB1 옆의 MC a접점이 붙어서, 손을 떼도 그 접점이 길을 이어 줘요.",
    },
    {
      type: "choice",
      prompt: "자기유지를 만들려면 PB1과 나란히(병렬로) 무엇을 달아야 할까요?",
      choices: [
        { id: "mcA", text: "MC a접점" },
        { id: "mcB", text: "MC b접점" },
        { id: "pb0", text: "PB0" },
      ],
      answer: "mcA",
      explain: "MC가 켜졌을 때 붙는 MC a접점을 달아야 PB1 대신 길을 이어 줄 수 있어요.",
    },
    {
      type: "choice",
      prompt: "자기유지로 켜져 있는 MC를 끄려면 어떻게 해야 할까요?",
      choices: [
        { id: "pb0", text: "PB0(정지)을 누른다" },
        { id: "pb1", text: "PB1을 한 번 더 누른다" },
      ],
      answer: "pb0",
      explain: "PB0 b접점이 떨어지면 길이 끊겨 MC가 꺼지고, MC a접점도 떨어져 자기유지가 풀려요.",
    },
    {
      type: "terminal",
      prompt: "자기유지에 주로 쓰는 MC a접점 단자를 골라 보세요.",
      device: "MC12",
      answer: ["4", "10"],
      explain: "12핀 MC의 a접점은 4-10 하나뿐이라 자기유지에 써요. 표시등은 MC 코일과 나란히 달거나 릴레이 접점으로 켜요.",
    },
  ],
};
