import type { Lesson } from "../types.ts";
import { SYMBOL } from "./symbols.ts";

export const timerLesson: Lesson = {
  id: "lesson-timer",
  title: "타이머",
  icon: "⏱️",
  questions: [
    {
      type: "choice",
      prompt: "타이머의 한시 접점은 언제 바뀔까요?",
      choices: [
        { id: "now", text: "전기가 들어가자마자" },
        { id: "later", text: "정해 둔 시간이 지난 뒤" },
        { id: "off", text: "전기가 끊긴 뒤" },
      ],
      answer: "later",
      explain: "'한시'는 시간을 두고 동작한다는 뜻이에요. 설정 시간이 지나야 바뀌어요.",
    },
    {
      type: "terminal",
      prompt: "타이머에 전원을 넣는 단자(코일) 두 개를 골라 보세요.",
      device: "TIMER",
      answer: ["2", "7"],
      explain: "8핀 타이머는 보통 2-7이 전원이에요. 시험장 기구의 내부 결선도로 꼭 확인하세요.",
    },
    {
      type: "choice",
      prompt: "이 기호는 무엇일까요?",
      symbol: SYMBOL.timedB,
      choices: [
        { id: "timedA", text: "한시 a접점" },
        { id: "timedB", text: "한시 b접점" },
        { id: "b", text: "그냥 b접점" },
      ],
      answer: "timedB",
      explain: "빗금이 있으니 b접점이고, 아래 반원 표시가 있으니 한시 접점이에요.",
    },
    {
      type: "terminal",
      prompt: "타이머의 한시 b접점 단자 두 개를 골라 보세요.",
      device: "TIMER",
      answer: ["8", "5"],
      explain: "8번이 공통이고, 8-5가 한시 b접점, 8-6이 한시 a접점이에요.",
    },
  ],
};
