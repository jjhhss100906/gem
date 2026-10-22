"use client";

import { isContactClosed, simulateLadder, type DeviceKinds } from "../../domain/simulate.ts";
import type { LadderElement, LadderRung } from "../../domain/types.ts";
import SimulationControls from "../simulation/SimulationControls";
import { useSimulation, type SimulatorDevice } from "../simulation/useSimulation";
import LadderDiagram from "./LadderDiagram";

export default function LadderSimulator({
  rungs,
  devices,
  label,
}: {
  rungs: LadderRung[];
  devices: SimulatorDevice[];
  label: string;
}) {
  const kinds: DeviceKinds = Object.fromEntries(devices.map(({ id, kind }) => [id, kind]));
  const simulation = useSimulation(devices, (inputs, previous) =>
    simulateLadder(rungs, kinds, inputs, previous),
  );

  const getActive = (element: LadderElement): boolean =>
    element.type === "contact"
      ? isContactClosed(element, kinds, simulation.inputs, simulation.energized)
      : simulation.energized.has(element.ref);

  return (
    <div className="space-y-3">
      <SimulationControls devices={devices} simulation={simulation} />
      <p className="text-xs text-slate-500">
        버튼은 <strong>누르고 있는 동안만</strong> 눌려요. 초록 접점은 붙어서 전기가 지나가고,
        회색 접점은 떨어져서 막혀요.
      </p>
      <LadderDiagram rungs={rungs} label={label} getActive={getActive} />
    </div>
  );
}
