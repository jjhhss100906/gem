import type { Lesson } from "../types.ts";

export const eocrLesson: Lesson = {
  id: "lesson-eocr",
  title: "EOCR 보호 장치",
  icon: "🛡️",
  questions: [
    {
      type: "choice",
      prompt: "EOCR은 어떤 일을 하는 기구일까요?",
      choices: [
        { id: "protect", text: "전류가 너무 많이 흐르면 회로를 끊어요" },
        { id: "delay", text: "정해 둔 시간이 지나면 접점을 바꿔요" },
        { id: "light", text: "전기가 들어오면 불을 켜요" },
      ],
      answer: "protect",
      explain: "EOCR은 과전류를 감지해서 회로를 끊는 보호 장치예요. 시간은 타이머가 맡아요.",
    },
    {
      type: "terminal",
      prompt: "EOCR에서 평소에 붙어 있는 접점(b접점) 단자를 골라 보세요.",
      device: "EOCR",
      answer: ["95", "96"],
      explain: "95-96은 평소에 붙어 있다가 트립되면 떨어져요.",
    },
    {
      type: "choice",
      prompt: "EOCR이 트립되면 경보등(YL)을 켜는 접점은 어느 것일까요?",
      choices: [
        { id: "9596", text: "95-96" },
        { id: "9798", text: "97-98" },
      ],
      answer: "9798",
      explain: "97-98은 평소엔 떨어져 있다가 트립되면 붙어서 YL을 켜요.",
    },
    {
      type: "choice",
      prompt: "EOCR 95-96은 회로도에서 보통 어디에 들어갈까요?",
      choices: [
        { id: "front", text: "R 바로 다음, 맨 앞" },
        { id: "end", text: "T 바로 앞, 맨 끝" },
        { id: "lamp", text: "램프 옆" },
      ],
      answer: "front",
      explain: "맨 앞에 두어야 트립됐을 때 뒤쪽 회로 전체가 한꺼번에 끊겨요.",
    },
  ],
};
