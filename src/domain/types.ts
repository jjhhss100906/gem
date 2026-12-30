import type { MainCircuit } from "./schematic/main.ts";
import type { Schematic } from "./schematic/types.ts";

// 기구 종류
export type DeviceKind =
  | "POWER"
  | "SUPPLY"
  | "MCCB"
  | "FUSE"
  | "MOTOR"
  | "EOCR"
  | "MC"
  | "RELAY"
  | "TIMER"
  | "FR"
  | "FLS"
  | "SS"
  | "PB_NO"
  | "PB_NC"
  | "LS"
  | "LAMP"
  | "BZ";

export interface TerminalSpec {
  // 기구 안에서 단자를 구분하는 값 (예: "6", "10", "X1")
  pin: string;
  // 단자 설명 (예: "코일", "NO 접점")
  description: string;
}

export interface DeviceSpec {
  kind: DeviceKind;
  name: string;
  terminals: TerminalSpec[];
  // 수험서 · 시험장 기구에 따라 핀 배치가 다를 수 있으면 true
  needsVerification?: boolean;
  // 제어판 그림에서 한 줄에 놓을 단자 수 (기본 4, 12핀 소켓은 6)
  perRow?: number;
}

// 문제에 배치된 기구 하나 (예: id "MC", kind "MC", label "MC")
export interface DeviceInstance {
  id: string;
  kind: DeviceKind;
  label: string;
  // 제어판 격자 위치 (열, 행)
  position: { col: number; row: number };
}

// "기구ID.핀" 형식의 단자 식별자 (예: "MC.6")
export type TerminalRef = `${string}.${string}`;

export type Wire = readonly [TerminalRef, TerminalRef];

// 회로도 한 줄(가로선)을 구성하는 요소
export type LadderElement =
  | {
      type: "contact";
      ref: string;
      normally: "NO" | "NC";
      label: string;
      // 타이머 한시 접점이면 true
      timed?: boolean;
    }
  | { type: "coil"; ref: string; label: string }
  | { type: "lamp"; ref: string; label: string };

// 가로선 안의 한 칸: 요소 하나, 또는 여러 가지가 나란히 갈라지는 병렬 블록
export type LadderSegment =
  | LadderElement
  | { type: "parallel"; branches: LadderElement[][] };

// 회로도 한 줄. 오른쪽 끝에 설명(note)을 붙일 수 있다.
export interface LadderRung {
  segments: LadderSegment[];
  note?: string;
}

// 문제 단계: 1 입문, 2 기본, 3 시험형, 4 전기기능사 실기 공개문제
export type ProblemLevel = 1 | 2 | 3 | 4;

export interface Problem {
  id: string;
  level: ProblemLevel;
  title: string;
  description: string;
  devices: DeviceInstance[];
  // 정답: 전기적으로 같은 점이어야 하는 단자 묶음
  answerNets: TerminalRef[][];
  // 시험지형 세로 회로도. 정답 결선은 여기서 계산한다.
  schematic: Schematic;
  // 3상 주회로 (전원 → MCCB → … → 전동기). 있으면 정답 결선에 함께 들어간다.
  main?: MainCircuit;
  // 공개문제 그림을 옮길 때 확실하지 않았던 부분 (있으면 화면에 확인 필요로 표시)
  uncertain?: string;
}
