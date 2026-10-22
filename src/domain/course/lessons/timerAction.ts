import type { Lesson } from "../types.ts";
import { lessonCircuit } from "./circuits.ts";

export const timerActionLesson: Lesson = {
  id: "lesson-timer-action",
  title: "타이머 동작",
  icon: "⏳",
  questions: [
    {
      type: "choice",
      prompt: "PB1을 눌렀다 떼고 3초 기다리면 RL은 어떻게 될까요? 직접 해 보세요.",
      circuit: lessonCircuit("timer"),
      choices: [
        { id: "on", text: "늦게 켜진다" },
        { id: "off", text: "계속 꺼져 있다" },
        { id: "now", text: "누르자마자 켜진다" },
      ],
      answer: "on",
      explain: "타이머 코일이 켜지고 3초가 지나면 한시 a접점이 붙어서 RL이 켜져요.",
    },
    {
      type: "choice",
      prompt: "타이머 한시 b접점은 설정 시간이 지나면 어떻게 될까요?",
      choices: [
        { id: "open", text: "떨어진다" },
        { id: "close", text: "붙는다" },
      ],
      answer: "open",
      explain: "b접점은 동작하면 떨어져요. 그래서 '일정 시간 뒤 자동 정지'에 써요.",
    },
  ],
};
