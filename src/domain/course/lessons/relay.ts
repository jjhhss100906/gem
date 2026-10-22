import type { Lesson } from "../types.ts";
import { problemCircuit } from "./circuits.ts";

export const relayLesson: Lesson = {
  id: "lesson-relay",
  title: "릴레이",
  icon: "🔀",
  questions: [
    {
      type: "choice",
      prompt: "릴레이는 어떤 기구일까요?",
      choices: [
        { id: "small-mc", text: "MC처럼 코일이 켜지면 접점이 바뀌는 작은 스위치" },
        { id: "timer", text: "시간이 지나면 접점이 바뀌는 기구" },
        { id: "lamp", text: "불이 켜지는 기구" },
      ],
      answer: "small-mc",
      explain: "릴레이는 MC를 작게 만든 것 같은 기구예요. 코일이 켜지면 a접점은 붙고 b접점은 떨어져요.",
    },
    {
      type: "terminal",
      prompt: "릴레이의 코일 단자 두 개를 골라 보세요.",
      device: "RELAY",
      answer: ["2", "7"],
      explain: "8핀 릴레이는 보통 2-7이 코일이에요. 타이머와 같은 자리예요.",
    },
    {
      type: "choice",
      prompt: "릴레이 1번 단자는 무엇일까요?",
      choices: [
        { id: "common", text: "공통 단자 (a접점 · b접점이 같이 씀)" },
        { id: "coil", text: "코일" },
        { id: "power", text: "전원 T" },
      ],
      answer: "common",
      explain: "1번은 공통이에요. 1-3은 a접점, 1-4는 b접점이에요. 8번도 공통이고 8-6이 a, 8-5가 b예요.",
    },
    {
      type: "terminal",
      prompt: "공통 1번과 함께 a접점이 되는 단자 두 개를 골라 보세요.",
      device: "RELAY",
      answer: ["1", "3"],
      explain: "1-3이 a접점이에요. 코일이 켜지면 붙어요.",
    },
    {
      type: "choice",
      prompt: "PB1을 누르고 있으면 어떤 램프가 켜질까요? 직접 눌러 보세요.",
      circuit: problemCircuit("relay-lamps"),
      choices: [
        { id: "RL", text: "RL" },
        { id: "GL", text: "GL" },
        { id: "both", text: "둘 다" },
      ],
      answer: "RL",
      explain: "X 코일이 켜지면 1-3(a접점)이 붙어 RL이 켜지고, 1-4(b접점)가 떨어져 GL은 꺼져요.",
    },
  ],
};
