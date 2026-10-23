"use client";

import { useMemo } from "react";
import { isPartClosed, simulateBoard } from "../../domain/boardSimulate.ts";
import { answerNetsOf, referenceWires } from "../../domain/schematic/nets.ts";
import type { Schematic, SchematicPart } from "../../domain/schematic/types.ts";
import SimulationControls from "../simulation/SimulationControls";
import { useSimulation, type SimulatorDevice } from "../simulation/useSimulation";
import SchematicDiagram from "./SchematicDiagram";

// 회로도 동작 체험: 회로도대로 이었을 때 전기가 어떻게 흐르는지 버튼으로 시험한다.
export default function SchematicSimulator({
  schematic,
  devices,
  label,
}: {
  schematic: Schematic;
  devices: SimulatorDevice[];
  label: string;
}) {
  const wires = useMemo(() => referenceWires(answerNetsOf(schematic)), [schematic]);
  const circuit = { devices };
  const simulation = useSimulation(
    devices,
    (inputs, previous) => simulateBoard(circuit, wires, inputs, previous).energized,
  );

  const getState = (part: SchematicPart): boolean | undefined => {
    if (part.kind === "coil" || part.kind === "lamp" || part.kind === "buzzer") {
      return simulation.energized.has(part.ref);
    }
    const device = devices.find(({ id }) => id === part.ref);
    if (!device) return undefined;
    return isPartClosed(device, part.pins, simulation.inputs, simulation.energized) ?? undefined;
  };

  return (
    <div className="space-y-3">
      <SimulationControls devices={devices} simulation={simulation} />
      <p className="text-xs text-slate-500">
        버튼은 <strong>누르고 있는 동안만</strong> 눌려요. 초록 접점은 붙어서 전기가 지나가고,
        회색 접점은 떨어져서 막혀요. 주황 상자는 기구의 단자 번호예요.
      </p>
      <SchematicDiagram schematic={schematic} label={label} getState={getState} />
    </div>
  );
}
