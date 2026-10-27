import type { TerminalRef } from "../types.ts";

// 시험지 회로도(세로형 시퀀스도)를 점과 선으로 표현한다.
// 좌표는 격자 단위: x는 오른쪽, y는 아래로 커진다. 맨 위 선은 R, 맨 아래 선은 T.
export type SchematicPoint = readonly [number, number];

// 제어회로 전원: 맨 위 · 맨 아래 선이 이어지는 단자와 그림에 적을 이름
export interface ControlPower {
  top: TerminalRef;
  bottom: TerminalRef;
  labels: readonly [string, string];
}

interface PartBase {
  // 기구 ID (예: "MC1")
  ref: string;
  // 기구의 두 단자 번호. 첫 번째가 at[0], 두 번째가 at[1]에 놓인다.
  pins: readonly [string, string];
  // 부품 양 끝의 위치. 같은 x(세로) 또는 같은 y(가로)여야 한다.
  at: readonly [SchematicPoint, SchematicPoint];
  // 그림에 적을 이름 (없으면 ref)
  label?: string;
}

export type SchematicPart =
  | (PartBase & {
      kind: "contact";
      normally: "NO" | "NC";
      // 타이머 한시 접점
      timed?: boolean;
      // 플리커 릴레이 접점
      flicker?: boolean;
    })
  // 셀렉터 스위치 한쪽 접점: 손잡이가 position에 있을 때 붙는다.
  | (PartBase & { kind: "selector"; position: "A" | "M" })
  // 코일 · 램프 · 부저처럼 전기가 들어가면 동작하는 것
  | (PartBase & { kind: "coil" | "lamp" | "buzzer" });

export interface Schematic {
  width: number;
  height: number;
  parts: SchematicPart[];
  // 전선 (끝점끼리, 그리고 선 위에 놓인 점과 이어진다)
  wires: (readonly [SchematicPoint, SchematicPoint])[];
  // 제어회로 전원 (없으면 제어 전원 단자대 R · T)
  power?: ControlPower;
}
