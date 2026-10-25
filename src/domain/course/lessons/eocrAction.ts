import type { Lesson } from "../types.ts";
import { problemCircuit } from "./circuits.ts";

export const eocrActionLesson: Lesson = {
  id: "lesson-eocr-action",
  title: "EOCR 동작",
  icon: "🚨",
  questions: [
    {
      type: "choice",
      prompt: "PB1로 MC를 켠 다음 EOCR을 트립시켜 보세요. 어떻게 될까요?",
      circuit: problemCircuit("eocr-alarm"),
      choices: [
        { id: "trip", text: "MC가 꺼지고 YL이 켜진다" },
        { id: "keep", text: "MC가 계속 켜져 있다" },
        { id: "none", text: "아무 변화가 없다" },
      ],
      answer: "trip",
      explain: "트립되면 10-4가 떨어져 MC로 가는 길이 끊기고, 10-5가 붙어 YL이 켜져요.",
    },
    {
      type: "choice",
      prompt: "트립된 EOCR을 다시 복귀시키면 MC는 저절로 다시 켜질까요? 직접 해 보세요.",
      circuit: problemCircuit("eocr-alarm"),
      choices: [
        { id: "no", text: "아니요, PB1을 다시 눌러야 켜져요" },
        { id: "yes", text: "네, 저절로 다시 켜져요" },
      ],
      answer: "no",
      explain: "트립될 때 MC가 꺼지면서 자기유지도 풀렸어요. 그래서 PB1을 다시 눌러야 해요.",
    },
    {
      type: "choice",
      prompt: "EOCR 10-5에는 보통 무엇을 이을까요?",
      choices: [
        { id: "yl", text: "경보 표시등 YL" },
        { id: "coil", text: "MC 코일" },
        { id: "pb", text: "기동 버튼 PB1" },
      ],
      answer: "yl",
      explain: "10-5는 트립되면 붙는 접점이라 경보를 알리는 YL이나 BZ에 써요.",
    },
  ],
};
