import type { Lesson } from "../types.ts";
import { lessonCircuit } from "./circuits.ts";
import { SYMBOL } from "./symbols.ts";

export const coilLesson: Lesson = {
  id: "lesson-coil",
  title: "코일과 접점",
  icon: "🔁",
  questions: [
    {
      type: "choice",
      prompt: "이 기호는 무엇일까요?",
      symbol: SYMBOL.coil,
      choices: [
        { id: "coil", text: "코일" },
        { id: "lamp", text: "표시등" },
        { id: "a", text: "a접점" },
      ],
      answer: "coil",
      explain: "빈 동그라미는 코일이에요. 안에 X가 있으면 표시등이에요.",
    },
    {
      type: "choice",
      prompt: "PB1을 누르고 있으면 켜지는 램프는 무엇일까요? 직접 눌러 보세요.",
      circuit: lessonCircuit("coil"),
      choices: [
        { id: "RL", text: "RL" },
        { id: "GL", text: "GL" },
        { id: "both", text: "둘 다" },
      ],
      answer: "RL",
      explain: "MC 코일이 켜지면 MC a접점은 붙어서 RL이 켜지고, MC b접점은 떨어져서 GL이 꺼져요.",
    },
    {
      type: "choice",
      prompt: "MC 코일이 켜지면 회로도에 있는 MC b접점은 어떻게 될까요?",
      choices: [
        { id: "open", text: "떨어진다" },
        { id: "close", text: "붙는다" },
        { id: "same", text: "그대로다" },
      ],
      answer: "open",
      explain: "같은 이름의 접점은 코일을 따라 모두 바뀌어요. b접점은 떨어져요.",
    },
  ],
};
