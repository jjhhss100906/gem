import type { Lesson } from "../types.ts";
import { lessonCircuit } from "./circuits.ts";

export const pathLesson: Lesson = {
  id: "lesson-path",
  title: "전기가 지나가는 길",
  icon: "🛤️",
  questions: [
    {
      type: "choice",
      prompt: "공개문제 회로도에서 맨 위 가로선은 전원의 어느 쪽일까요?",
      choices: [
        { id: "R", text: "R" },
        { id: "T", text: "T" },
      ],
      answer: "R",
      explain: "위가 R, 아래가 T예요. 전기가 위(R)에서 출발해 아래(T)로 간다고 생각하면 쉬워요.",
    },
    {
      type: "choice",
      prompt: "아래 회로에서 PB1을 누르고 있으면 RL은 어떻게 될까요? 직접 눌러 봐도 돼요.",
      circuit: lessonCircuit("path"),
      choices: [
        { id: "on", text: "켜진다" },
        { id: "off", text: "꺼져 있다" },
      ],
      answer: "on",
      explain: "PB1 a접점이 붙으면 R에서 RL을 지나 T까지 길이 이어져서 켜져요.",
    },
    {
      type: "choice",
      prompt: "아무것도 누르지 않았을 때 켜져 있는 램프는 무엇일까요?",
      circuit: lessonCircuit("contacts"),
      choices: [
        { id: "RL", text: "RL" },
        { id: "GL", text: "GL" },
        { id: "both", text: "둘 다" },
        { id: "none", text: "없음" },
      ],
      answer: "GL",
      explain: "PB0은 b접점이라 평소에 붙어 있어요. 그래서 누르지 않아도 GL이 켜져요.",
    },
    {
      type: "choice",
      prompt: "한 줄 끝의 램프가 켜지려면 그 줄의 접점이 어떻게 되어야 할까요?",
      choices: [
        { id: "all", text: "모두 붙어 있어야 한다" },
        { id: "one", text: "하나만 붙어도 된다" },
      ],
      answer: "all",
      explain: "한 줄에 나란히(직렬로) 있는 접점은 하나라도 떨어지면 길이 끊겨요.",
    },
  ],
};
