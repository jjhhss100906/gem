import type { Schematic } from "../schematic/types.ts";
import type { DeviceKind, LadderElement, LadderRung } from "../types.ts";

export interface Choice {
  id: string;
  text: string;
  // 글 대신(또는 글과 함께) 보여 줄 회로도 기호
  symbol?: LadderElement;
}

// 문제에 붙여 직접 눌러 볼 수 있게 하는 작은 회로
export interface QuizCircuit {
  devices: { id: string; kind: DeviceKind; label: string }[];
  // 옛 가로형 회로도 또는 시험지형 세로 회로도 중 하나
  rungs?: LadderRung[];
  schematic?: Schematic;
}

export type Question =
  // 객관식: 기호를 보여 주거나, 회로를 직접 눌러 보고 답할 수도 있다.
  | {
      type: "choice";
      prompt: string;
      symbol?: LadderElement;
      circuit?: QuizCircuit;
      choices: Choice[];
      answer: string;
      explain: string;
    }
  // 기구 그림에서 알맞은 단자를 모두 눌러 고르기
  | {
      type: "terminal";
      prompt: string;
      device: DeviceKind;
      answer: string[];
      explain: string;
    };

export interface Lesson {
  id: string;
  title: string;
  icon: string;
  questions: Question[];
}

// 학습 지도의 칸 하나: 퀴즈 레슨 또는 결선 문제
export type PathItem =
  | { kind: "lesson"; lesson: Lesson }
  | { kind: "practice"; problemId: string; title: string; icon: string };

export interface Unit {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  // 유닛 색 (Tailwind 색 이름과 맞춘 키)
  color: "blue" | "green" | "purple" | "rose" | "amber";
  items: PathItem[];
}
