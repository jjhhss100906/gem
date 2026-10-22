import type { Lesson } from "../types.ts";
import { problemCircuit } from "./circuits.ts";

export const timerCircuitsLesson: Lesson = {
  id: "lesson-timer-circuits",
  title: "타이머 회로 두 가지",
  icon: "⏲️",
  questions: [
    {
      type: "choice",
      prompt: "PB1을 눌렀다 떼면 RL은 언제 켜질까요? 직접 해 보세요.",
      circuit: problemCircuit("timer-delay-on"),
      choices: [
        { id: "later", text: "3초쯤 뒤에 켜진다" },
        { id: "now", text: "누르자마자 켜진다" },
        { id: "never", text: "켜지지 않는다" },
      ],
      answer: "later",
      explain: "타이머가 시간을 다 세면 한시 a접점(8-6)이 붙어서 RL이 늦게 켜져요.",
    },
    {
      type: "choice",
      prompt: "이번 회로에서 PB1을 눌렀다 떼고 3초 기다리면 MC는 어떻게 될까요?",
      circuit: problemCircuit("timer-stop"),
      choices: [
        { id: "off", text: "저절로 꺼진다" },
        { id: "on", text: "계속 켜져 있다" },
      ],
      answer: "off",
      explain: "시간이 지나면 한시 b접점(8-5)이 떨어져서 MC로 가는 길이 끊겨요.",
    },
    {
      type: "choice",
      prompt: "'일정 시간 뒤에 켜기'에는 어떤 접점을 쓸까요?",
      choices: [
        { id: "a", text: "한시 a접점 (8-6)" },
        { id: "b", text: "한시 b접점 (8-5)" },
      ],
      answer: "a",
      explain: "시간이 지나면 붙는 한시 a접점을 써야 늦게 켜져요.",
    },
    {
      type: "choice",
      prompt: "'일정 시간 뒤에 끄기'에는 어떤 접점을 쓸까요?",
      choices: [
        { id: "b", text: "한시 b접점 (8-5)" },
        { id: "a", text: "한시 a접점 (8-6)" },
      ],
      answer: "b",
      explain: "시간이 지나면 떨어지는 한시 b접점을 길 중간에 넣으면 저절로 꺼져요.",
    },
    {
      type: "terminal",
      prompt: "타이머의 한시 a접점 단자 두 개를 골라 보세요.",
      device: "TIMER",
      answer: ["8", "6"],
      explain: "8번이 공통이고 8-6이 한시 a접점이에요.",
    },
  ],
};
