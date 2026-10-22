import type { Lesson } from "../types.ts";

export const mcLesson: Lesson = {
  id: "lesson-mc",
  title: "MC 전자접촉기",
  icon: "🧲",
  questions: [
    {
      type: "terminal",
      prompt: "MC의 코일 단자 두 개를 골라 보세요.",
      device: "MC",
      answer: ["A1", "A2"],
      explain: "A1-A2가 코일이에요. 여기에 전기가 들어가면 MC가 동작해요.",
    },
    {
      type: "choice",
      prompt: "MC 코일에 전기가 들어가면 a접점 13-14는 어떻게 될까요?",
      choices: [
        { id: "close", text: "붙는다" },
        { id: "open", text: "떨어진다" },
        { id: "same", text: "그대로다" },
      ],
      answer: "close",
      explain: "MC가 동작하면 a접점은 붙고, b접점은 떨어져요.",
    },
    {
      type: "terminal",
      prompt: "MC의 b접점 단자 두 개를 골라 보세요.",
      device: "MC",
      answer: ["21", "22"],
      explain: "번호 끝자리가 1-2인 21-22가 b접점이에요.",
    },
    {
      type: "choice",
      prompt: "MC 단자 번호의 끝자리가 3-4이면 어떤 접점일까요?",
      choices: [
        { id: "a", text: "a접점" },
        { id: "b", text: "b접점" },
        { id: "coil", text: "코일" },
      ],
      answer: "a",
      explain: "끝자리 3-4(13-14, 43-44)는 a접점, 1-2(21-22)는 b접점이에요.",
    },
    {
      type: "terminal",
      prompt: "MC의 a접점 중 43-44를 골라 보세요.",
      device: "MC",
      answer: ["43", "44"],
      explain: "43-44도 13-14와 같은 a접점이에요. 표시등을 켤 때 자주 써요.",
    },
  ],
};
