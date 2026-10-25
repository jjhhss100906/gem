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
      prompt: "EOCR(12핀)에서 평소에 붙어 있는 접점(b접점)의 단자 두 개를 골라 보세요.",
      device: "EOCR12",
      answer: ["10", "4"],
      explain: "10번이 공통이고, 10-4가 평소에 붙어 있다가 트립되면 떨어지는 b접점이에요.",
    },
    {
      type: "choice",
      prompt: "EOCR이 트립되면 경보(YL · BZ)를 켜는 접점은 어느 것일까요?",
      choices: [
        { id: "104", text: "10-4" },
        { id: "105", text: "10-5" },
        { id: "612", text: "6-12" },
      ],
      answer: "105",
      explain: "10-5는 평소엔 떨어져 있다가 트립되면 붙어서 경보를 켜요. 6-12는 EOCR 전원이에요.",
    },
    {
      type: "terminal",
      prompt: "EOCR에 전원을 넣는 단자 두 개를 골라 보세요.",
      device: "EOCR12",
      answer: ["6", "12"],
      explain: "EOCR도 6-12가 전원이에요. MC 코일(6-12)과 번호가 같아서 외우기 쉬워요.",
    },
    {
      type: "choice",
      prompt: "EOCR 10-4는 공개문제 회로도에서 보통 어디에 있을까요?",
      choices: [
        { id: "top", text: "맨 위 선(R) 바로 다음, 회로 맨 앞" },
        { id: "bottom", text: "맨 아래 선(T) 바로 앞" },
        { id: "lamp", text: "램프 옆" },
      ],
      answer: "top",
      explain: "맨 앞에 두어야 트립됐을 때 뒤쪽 회로 전체가 한꺼번에 끊겨요. 회로도 아래 '10-5-4'는 공통 10, a접점 5, b접점 4를 뜻해요.",
    },
  ],
};
