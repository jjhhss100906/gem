"use client";

import { simulateBoard } from "../../domain/boardSimulate.ts";
import type { Problem, Wire } from "../../domain/types.ts";
import SimulationControls from "../simulation/SimulationControls";
import { useSimulation } from "../simulation/useSimulation";
import WiringBoard, { type TerminalHighlights } from "./WiringBoard";

const NO_HIGHLIGHTS: TerminalHighlights = {
  missing: new Set(),
  short: new Set(),
  hint: new Set(),
};

const noop = () => {};

// 전원을 넣은 제어판: 내가 이은 전선 그대로 버튼을 눌러 동작을 시험한다.
export default function PoweredBoard({
  problem,
  wires,
}: {
  problem: Problem;
  wires: readonly Wire[];
}) {
  const simulation = useSimulation(
    problem.devices,
    (inputs, previous) => simulateBoard(problem, wires, inputs, previous).energized,
  );
  // 안정된 상태를 이어 받아 한 번 더 계산하면 같은 결과와 함께 전선 상태를 얻는다.
  const power = simulateBoard(problem, wires, simulation.inputs, simulation.energized);

  return (
    <div className="space-y-3">
      <SimulationControls devices={problem.devices} simulation={simulation} reversed={power.reversed} />

      {power.shorted && (
        <p className="rounded-xl border-2 border-red-300 bg-red-50 px-4 py-3 text-sm font-bold text-red-800" role="alert">
          ⚡ 단락! R과 T가 코일이나 램프 없이 바로 이어졌어요. 실제로는 차단기가 떨어지는
          위험한 상태예요. 전원을 끄고 전선을 확인해 보세요.
        </p>
      )}

      {power.mainShorted && (
        <p className="rounded-xl border-2 border-red-300 bg-red-50 px-4 py-3 text-sm font-bold text-red-800" role="alert">
          ⚡ 주회로 단락! R · S · T 중 두 상이 바로 이어졌어요. 실제로는 MCCB가 떨어지는
          위험한 상태예요. 상마다 따로 이어졌는지 확인해 보세요.
        </p>
      )}
      {power.reversed.size > 0 && (
        <p className="rounded-xl border-2 border-amber-300 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900" role="status">
          🔄 전동기가 거꾸로 돌아요! 주회로에서 두 상이 바뀌었어요. R-U, S-V, T-W 순서를 확인해 보세요.
        </p>
      )}

      <WiringBoard
        problem={problem}
        wires={wires}
        pending={null}
        highlights={NO_HIGHLIGHTS}
        onTerminalClick={noop}
        onWireClick={noop}
        power={power}
      />
      <p className="text-xs text-slate-500">
        노란 점선이 움직이는 전선으로 전기가 흐르고 있어요. 램프가 안 켜지면 어디서 길이
        끊겼는지 따라가 보세요.
      </p>
    </div>
  );
}
