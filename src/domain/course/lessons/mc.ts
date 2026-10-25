import type { Lesson } from "../types.ts";

export const mcLesson: Lesson = {
  id: "lesson-mc",
  title: "MC 전자접촉기",
  icon: "🧲",
  questions: [
    {
      type: "terminal",
      prompt: "MC(12핀)의 코일 단자 두 개를 골라 보세요.",
      device: "MC12",
      answer: ["6", "12"],
      explain: "6-12가 코일이에요. 여기에 전기가 들어가면 MC가 동작해요.",
    },
    {
      type: "choice",
      prompt: "MC 코일에 전기가 들어가면 보조 a접점 4-10은 어떻게 될까요?",
      choices: [
        { id: "close", text: "붙는다" },
        { id: "open", text: "떨어진다" },
        { id: "same", text: "그대로다" },
      ],
      answer: "close",
      explain: "MC가 동작하면 a접점(4-10)은 붙고, b접점(5-11)은 떨어져요.",
    },
    {
      type: "terminal",
      prompt: "MC의 보조 b접점 단자 두 개를 골라 보세요.",
      device: "MC12",
      answer: ["5", "11"],
      explain: "5-11이 b접점이에요. 평소엔 붙어 있다가 MC가 동작하면 떨어져요.",
    },
    {
      type: "choice",
      prompt: "12핀 MC에서 윗줄 번호와 아랫줄 번호는 어떤 관계일까요?",
      choices: [
        { id: "plus6", text: "윗줄 번호에 6을 더하면 짝인 아랫줄 번호예요" },
        { id: "same", text: "윗줄과 아랫줄 번호가 같아요" },
        { id: "random", text: "정해진 관계가 없어요" },
      ],
      answer: "plus6",
      explain: "1-7, 2-8, 3-9(주접점), 4-10(a접점), 5-11(b접점), 6-12(코일)처럼 위아래가 짝이에요.",
    },
    {
      type: "terminal",
      prompt: "모터로 가는 주접점 중 1번과 짝인 단자를 함께 골라 보세요.",
      device: "MC12",
      answer: ["1", "7"],
      explain: "1-7, 2-8, 3-9가 주접점이에요. 제어회로가 아니라 모터 쪽 주회로에 써요.",
    },
    {
      type: "choice",
      prompt: "12핀 MC의 보조 a접점은 몇 개일까요?",
      choices: [
        { id: "one", text: "하나 (4-10)" },
        { id: "two", text: "둘 (4-10, 5-11)" },
        { id: "three", text: "셋" },
      ],
      answer: "one",
      explain: "보조 접점은 a접점 4-10, b접점 5-11 하나씩이에요. 더 필요하면 릴레이(X)나 타이머 접점을 써요.",
    },
  ],
};
