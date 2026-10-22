import type { Lesson } from "../types.ts";

export const wiringRulesLesson: Lesson = {
  id: "lesson-wiring-rules",
  title: "결선 규칙과 안전",
  icon: "🦺",
  questions: [
    {
      type: "choice",
      prompt: "전선을 잇거나 고치는 작업은 언제 해야 할까요?",
      choices: [
        { id: "off", text: "전원을 끈 상태에서" },
        { id: "on", text: "전원을 켠 상태에서" },
      ],
      answer: "off",
      explain: "전원이 켜진 채로 만지면 감전될 수 있어요. 결선은 항상 전원을 끄고 해요.",
    },
    {
      type: "choice",
      prompt: "R과 T를 코일이나 램프 없이 바로 이으면 어떻게 될까요?",
      choices: [
        { id: "short", text: "단락(쇼트)이 일어나 위험해요" },
        { id: "bright", text: "램프가 더 밝아져요" },
        { id: "nothing", text: "아무 일도 없어요" },
      ],
      answer: "short",
      explain: "부하 없이 R과 T가 바로 붙으면 큰 전류가 흘러 차단기가 떨어지는 위험한 상태가 돼요.",
    },
    {
      type: "choice",
      prompt: "회로도에서 여러 선이 만나는 점에 붙은 단자들은 어떻게 이을까요?",
      choices: [
        { id: "all", text: "모두 같은 전선 묶음으로 이어요" },
        { id: "one", text: "그중 하나만 골라서 이어요" },
      ],
      answer: "all",
      explain: "만나는 점은 전기적으로 한 곳이에요. A-B, B-C처럼 차례로 이어서 모두 연결해요.",
    },
    {
      type: "choice",
      prompt: "한 단자에 전선 3가닥이 필요해 보이면 어떻게 할까요?",
      choices: [
        { id: "split", text: "같은 묶음의 다른 단자로 건너 이어서 2가닥씩 나눠요" },
        { id: "three", text: "그냥 3가닥을 한 단자에 물려요" },
      ],
      answer: "split",
      explain: "같은 묶음이면 어느 단자에서 이어도 전기적으로 같아요. 한 단자에는 2가닥까지만 써요.",
    },
    {
      type: "choice",
      prompt: "결선을 다 했으면 전원을 넣기 전에 무엇을 할까요?",
      choices: [
        { id: "check", text: "회로도와 한 줄씩 대조해서 확인해요" },
        { id: "power", text: "바로 전원을 넣어 봐요" },
      ],
      answer: "check",
      explain: "빠진 선이나 잘못 이은 선을 먼저 찾아야 단락 같은 사고를 막을 수 있어요.",
    },
  ],
};
