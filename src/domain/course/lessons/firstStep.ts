import type { Lesson } from "../types.ts";
import { lessonCircuit } from "./circuits.ts";

// 맨 처음 레슨: 전기가 흐르는 길과 앱 사용법만 아주 쉽게
export const firstStepLesson: Lesson = {
  id: "lesson-first-step",
  title: "전기 첫걸음",
  icon: "⚡",
  questions: [
    {
      type: "choice",
      prompt: "램프에 불이 켜지려면 전기가 어떻게 흘러야 할까요?",
      choices: [
        { id: "loop", text: "R에서 나와 램프를 지나 T까지 끊김 없이 이어져야 해요" },
        { id: "half", text: "R하고만 이어져 있으면 돼요" },
        { id: "none", text: "램프만 있으면 저절로 켜져요" },
      ],
      answer: "loop",
      explain: "전기는 R에서 출발해 T로 돌아가는 길이 다 이어져야 흘러요. 중간에 하나라도 끊기면 안 켜져요.",
    },
    {
      type: "choice",
      prompt: "버튼(스위치)은 무슨 일을 할까요?",
      choices: [
        { id: "switch", text: "전기 길을 이었다 끊었다 해요" },
        { id: "make", text: "전기를 만들어요" },
        { id: "light", text: "불빛을 내요" },
      ],
      answer: "switch",
      explain: "버튼은 길 중간의 문 같은 거예요. 문이 닫히면(붙으면) 전기가 지나가고, 열리면 막혀요.",
    },
    {
      type: "choice",
      prompt: "아래 버튼을 누르고 있어 보세요. 무엇이 켜지나요?",
      circuit: lessonCircuit("path"),
      choices: [
        { id: "RL", text: "RL 램프" },
        { id: "none", text: "아무것도 안 켜져요" },
      ],
      answer: "RL",
      explain: "버튼을 누르면 길이 이어져서 RL이 켜져요. 손을 떼면 다시 꺼져요.",
    },
    {
      type: "choice",
      prompt: "이 앱의 제어판에서 전선은 어떻게 이을까요?",
      choices: [
        { id: "tap", text: "단자 두 개를 차례로 누르면 이어져요" },
        { id: "drag", text: "기구를 끌어서 옮겨요" },
        { id: "type", text: "단자 번호를 글자로 적어요" },
      ],
      answer: "tap",
      explain: "단자 하나를 누르고, 이을 단자를 또 누르면 전선이 생겨요. 전선을 누르면 지워져요.",
    },
    {
      type: "choice",
      prompt: "한 단자에 전선은 몇 가닥까지 물리는 게 좋을까요?",
      choices: [
        { id: "2", text: "2가닥까지" },
        { id: "5", text: "5가닥까지" },
        { id: "any", text: "상관없어요" },
      ],
      answer: "2",
      explain: "실기에서는 한 단자에 3가닥 이상 물리면 감점될 수 있어요. 2가닥까지만 써요.",
    },
  ],
};
