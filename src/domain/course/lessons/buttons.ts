import type { Lesson } from "../types.ts";
import { SYMBOL } from "./symbols.ts";

export const buttonsLesson: Lesson = {
  id: "lesson-buttons",
  title: "버튼과 램프",
  icon: "🔘",
  questions: [
    {
      type: "choice",
      prompt: "누르고 있는 동안만 전기가 통하는 버튼은 어느 것일까요?",
      choices: [
        { id: "no", text: "a접점 버튼 (PB NO)" },
        { id: "nc", text: "b접점 버튼 (PB NC)" },
      ],
      answer: "no",
      explain: "a접점은 평소엔 떨어져 있다가 누르면 붙어요. 그래서 기동 버튼으로 써요.",
    },
    {
      type: "choice",
      prompt: "정지 버튼으로 주로 쓰는 접점은 무엇일까요?",
      choices: [
        { id: "a", text: "a접점" },
        { id: "b", text: "b접점" },
      ],
      answer: "b",
      explain: "b접점은 평소엔 붙어 있다가 누르면 떨어져서 전기를 끊어요. 그래서 정지 버튼에 써요.",
    },
    {
      type: "choice",
      prompt: "이 기호의 이름은 무엇일까요?",
      symbol: SYMBOL.a,
      choices: [
        { id: "a", text: "a접점" },
        { id: "b", text: "b접점" },
        { id: "coil", text: "코일" },
      ],
      answer: "a",
      explain: "세로 막대 두 개가 떨어져 있으면 a접점이에요.",
    },
    {
      type: "choice",
      prompt: "이 기호의 이름은 무엇일까요?",
      symbol: SYMBOL.b,
      choices: [
        { id: "a", text: "a접점" },
        { id: "b", text: "b접점" },
        { id: "lamp", text: "표시등" },
      ],
      answer: "b",
      explain: "막대 사이에 빗금이 그어져 있으면 b접점이에요.",
    },
    {
      type: "choice",
      prompt: "표시등 기호는 어느 것일까요?",
      choices: [
        { id: "coil", text: "", symbol: SYMBOL.coil },
        { id: "lamp", text: "", symbol: SYMBOL.lamp },
        { id: "a", text: "", symbol: SYMBOL.a },
      ],
      answer: "lamp",
      explain: "동그라미 안에 X가 있으면 표시등이에요. 빈 동그라미는 코일이에요.",
    },
    {
      type: "choice",
      prompt: "보통 '운전 중'을 알려 주는 표시등은 무엇일까요?",
      choices: [
        { id: "RL", text: "RL (빨간 등)" },
        { id: "GL", text: "GL (초록 등)" },
        { id: "YL", text: "YL (노란 등)" },
      ],
      answer: "RL",
      explain: "보통 RL은 운전, GL은 정지, YL은 경보(트립)를 나타내요.",
    },
  ],
};
