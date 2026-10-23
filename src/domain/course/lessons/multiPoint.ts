import type { Lesson } from "../types.ts";
import { problemCircuit } from "./circuits.ts";

export const multiPointLesson: Lesson = {
  id: "lesson-multi-point",
  title: "여러 곳에서 켜고 끄기",
  icon: "🎛️",
  questions: [
    {
      type: "choice",
      prompt: "정지 버튼을 두 곳에 두려면 b접점 두 개를 어떻게 이을까요?",
      choices: [
        { id: "series", text: "직렬 (한 줄로)" },
        { id: "parallel", text: "병렬 (나란히)" },
      ],
      answer: "series",
      explain: "한 줄로 이으면 둘 중 하나만 떨어져도 길이 끊겨요. 그래서 어디서든 끌 수 있어요.",
    },
    {
      type: "choice",
      prompt: "기동 버튼을 두 곳에 두려면 a접점 두 개를 어떻게 이을까요?",
      choices: [
        { id: "parallel", text: "병렬 (나란히)" },
        { id: "series", text: "직렬 (한 줄로)" },
      ],
      answer: "parallel",
      explain: "나란히 이으면 둘 중 하나만 붙어도 길이 이어져요. 그래서 어디서든 켤 수 있어요.",
    },
    {
      type: "choice",
      prompt: "PB1로 켠 다음 PB2를 눌러 보세요. MC는 어떻게 될까요?",
      circuit: problemCircuit("two-stop-points"),
      choices: [
        { id: "off", text: "꺼진다" },
        { id: "on", text: "계속 켜져 있다" },
      ],
      answer: "off",
      explain: "PB2도 정지용 b접점이라, 누르면 길이 끊겨 MC가 꺼져요.",
    },
    {
      type: "choice",
      prompt: "PB1을 눌렀다 떼 보세요. 무엇이 켜지나요?",
      circuit: problemCircuit("relay-to-mc"),
      choices: [
        { id: "chain", text: "X → MC → RL이 차례로 모두 켜져요" },
        { id: "x", text: "X만 켜져요" },
        { id: "rl", text: "RL만 켜져요" },
      ],
      answer: "chain",
      explain: "X가 켜지면 X 접점이 MC를 켜고, MC 접점이 RL을 켜요. 접점이 다음 코일을 켜는 식으로 이어져요.",
    },
    {
      type: "choice",
      prompt: "릴레이 공통 8번을 기준으로 8-6과 8-5는 무엇일까요?",
      choices: [
        { id: "right", text: "8-6은 a접점, 8-5는 b접점" },
        { id: "wrong", text: "8-6은 b접점, 8-5는 a접점" },
      ],
      answer: "right",
      explain: "8-6은 코일이 켜지면 붙고, 8-5는 떨어져요. 1-3, 1-4와 같은 짝이에요.",
    },
  ],
};
