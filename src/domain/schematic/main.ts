import type { TerminalRef } from "../types.ts";

// 3상 주회로: 주회로 전원(R · S · T)에서 MCCB · EOCR · MC 주접점을 지나 전동기 단자대(U · V · W)까지.
// 한 단에서 여러 갈래로 나뉠 수 있다 (예: EOCR 뒤에서 MC1 · MC2로).
export type MainStageKind = "MCCB" | "EOCR" | "MC" | "MOTOR";

export interface MainStage {
  kind: MainStageKind;
  // 기구 ID (예: "MC1")
  ref: string;
  // 그림에 적을 이름 (없으면 ref)
  label?: string;
  // 이 단 뒤에 이어지는 단들
  next?: MainStage[];
}

export interface MainCircuit {
  // 주회로 전원 단자대 ID
  supply: string;
  next: MainStage[];
}

type Phases = readonly [string, string, string];

// 상마다 들어오는 단자 · 나가는 단자 (R · S · T 순서)
export const SUPPLY_PINS: Phases = ["R", "S", "T"];
export const STAGE_PINS: Record<MainStageKind, { in: Phases; out: Phases | null }> = {
  MCCB: { in: ["1", "3", "5"], out: ["2", "4", "6"] },
  EOCR: { in: ["1", "2", "3"], out: ["7", "8", "9"] },
  MC: { in: ["1", "2", "3"], out: ["7", "8", "9"] },
  MOTOR: { in: ["U", "V", "W"], out: null },
};

// 주회로 정답 결선: 앞 단의 나가는 단자와 뒤 단들의 들어오는 단자를 상마다 묶는다.
export function mainNets(main: MainCircuit): TerminalRef[][] {
  const nets: TerminalRef[][] = [];
  const link = (from: string, out: Phases, next: readonly MainStage[]) => {
    if (next.length === 0) return;
    out.forEach((pin, phase) => {
      nets.push([
        `${from}.${pin}`,
        ...next.map((stage): TerminalRef => `${stage.ref}.${STAGE_PINS[stage.kind].in[phase]}`),
      ]);
    });
    for (const stage of next) {
      const stageOut = STAGE_PINS[stage.kind].out;
      if (stageOut) link(stage.ref, stageOut, stage.next ?? []);
    }
  };
  link(main.supply, SUPPLY_PINS, main.next);
  return nets;
}
