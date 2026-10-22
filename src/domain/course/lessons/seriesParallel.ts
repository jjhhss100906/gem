import type { Lesson } from "../types.ts";
import { problemCircuit } from "./circuits.ts";

export const seriesParallelLesson: Lesson = {
  id: "lesson-series-parallel",
  title: "직렬과 병렬",
  icon: "🪢",
  questions: [
    {
      type: "choice",
      prompt: "접점 두 개를 한 줄로 이어서, 둘 다 붙어야 전기가 지나가는 연결은?",
      choices: [
        { id: "series", text: "직렬" },
        { id: "parallel", text: "병렬" },
      ],
      answer: "series",
      explain: "한 줄로 쭉 이으면 직렬이에요. 하나라도 떨어지면 길이 끊겨요.",
    },
    {
      type: "choice",
      prompt: "아래 회로에서 PB1만 누르면 RL은 어떻게 될까요? 직접 눌러 보세요.",
      circuit: problemCircuit("series-and"),
      choices: [
        { id: "off", text: "안 켜진다" },
        { id: "on", text: "켜진다" },
      ],
      answer: "off",
      explain: "직렬이라 PB2도 붙어야 해요. PB1만 누르면 PB2에서 길이 끊겨요.",
    },
    {
      type: "choice",
      prompt: "아래 회로에서 PB2만 눌러도 RL이 켜질까요? 직접 눌러 보세요.",
      circuit: problemCircuit("parallel-or"),
      choices: [
        { id: "on", text: "켜진다" },
        { id: "off", text: "안 켜진다" },
      ],
      answer: "on",
      explain: "병렬은 길이 두 갈래예요. 둘 중 한 길만 이어져도 전기가 지나가요.",
    },
    {
      type: "choice",
      prompt: "PB1과 PB2를 병렬로 이을 때 단자는 어떻게 이어요?",
      choices: [
        { id: "same", text: "1번은 1번끼리, 2번은 2번끼리" },
        { id: "cross", text: "PB1 2번과 PB2 1번을 이어요" },
      ],
      answer: "same",
      explain: "양쪽 시작을 한데 모으고, 양쪽 끝을 한데 모으면 병렬이에요. PB1 2번과 PB2 1번을 이으면 직렬이 돼요.",
    },
    {
      type: "choice",
      prompt: "자기유지 회로에서 PB1과 MC a접점은 어떻게 연결되어 있을까요?",
      choices: [
        { id: "parallel", text: "병렬" },
        { id: "series", text: "직렬" },
      ],
      answer: "parallel",
      explain: "PB1 옆에 나란히(병렬로) MC a접점이 있어서, PB1에서 손을 떼도 MC a접점 쪽 길로 전기가 지나가요.",
    },
  ],
};
