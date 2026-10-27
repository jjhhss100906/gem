import type { TerminalRef } from "../types.ts";
import type { ControlPower } from "./types.ts";

// 3상 주회로: 주회로 전원(L1 · L2 · L3)에서 MCCB · EOCR · MC 주접점을 지나 전동기 단자대(U · V · W)까지.
// 한 단에서 여러 갈래로 나뉠 수 있다 (예: EOCR 뒤에서 MC1 · MC2로).
export type MainStageKind = "MCCB" | "EOCR" | "MC" | "MOTOR";

export interface MainStage {
  kind: MainStageKind;
  // 기구 ID (예: "MC1")
  ref: string;
  // 그림에 적을 이름 (없으면 ref)
  label?: string;
  // 이 단의 L1 · L2 출력에서 제어회로용 퓨즈로 전원을 뽑으면 그 퓨즈 ID
  tap?: string;
  // 이 단 뒤에 이어지는 단들
  next?: MainStage[];
}

export interface MainCircuit {
  // 주회로 전원 단자대 ID
  supply: string;
  next: MainStage[];
}

type Phases = readonly [string, string, string];

// 상마다 들어오는 단자 · 나가는 단자 (L1 · L2 · L3 순서)
export const SUPPLY_PINS: Phases = ["L1", "L2", "L3"];
// 보호 접지: 전원 PE에서 전동기 PE마다
export const EARTH_PIN = "PE";
export const STAGE_PINS: Record<MainStageKind, { in: Phases; out: Phases | null }> = {
  MCCB: { in: ["1", "3", "5"], out: ["2", "4", "6"] },
  EOCR: { in: ["1", "2", "3"], out: ["7", "8", "9"] },
  MC: { in: ["1", "2", "3"], out: ["7", "8", "9"] },
  MOTOR: { in: ["U", "V", "W"], out: null },
};
// 퓨즈: L1 · L2가 들어오는 단자, 제어회로로 나가는 단자
export const FUSE_PINS = { in: ["1", "2"], out: ["3", "4"] } as const;

// 퓨즈를 거친 L1 · L2가 제어회로 맨 위 · 맨 아래 선이 된다.
export const fuseControlPower = (fuse: string): ControlPower => ({
  top: `${fuse}.${FUSE_PINS.out[0]}`,
  bottom: `${fuse}.${FUSE_PINS.out[1]}`,
  labels: ["L1", "L2"],
});

const motorsOf = (stages: readonly MainStage[]): MainStage[] =>
  stages.flatMap((stage) => (stage.kind === "MOTOR" ? [stage] : motorsOf(stage.next ?? [])));

// 주회로 정답 결선: 앞 단의 나가는 단자와 뒤 단들의 들어오는 단자를 상마다 묶는다.
export function mainNets(main: MainCircuit): TerminalRef[][] {
  const nets: TerminalRef[][] = [];
  const link = (from: string, out: Phases, next: readonly MainStage[], tap?: string) => {
    if (next.length === 0 && !tap) return;
    out.forEach((pin, phase) => {
      const fuse: TerminalRef[] = tap && phase < 2 ? [`${tap}.${FUSE_PINS.in[phase]}`] : [];
      nets.push([
        `${from}.${pin}`,
        ...next.map((stage): TerminalRef => `${stage.ref}.${STAGE_PINS[stage.kind].in[phase]}`),
        ...fuse,
      ]);
    });
    for (const stage of next) {
      const stageOut = STAGE_PINS[stage.kind].out;
      if (stageOut) link(stage.ref, stageOut, stage.next ?? [], stage.tap);
    }
  };
  link(main.supply, SUPPLY_PINS, main.next);

  const motors = motorsOf(main.next);
  if (motors.length > 0) {
    nets.push([`${main.supply}.${EARTH_PIN}`, ...motors.map((motor): TerminalRef => `${motor.ref}.${EARTH_PIN}`)]);
  }
  return nets;
}
