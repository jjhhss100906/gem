import { answerNetsOf } from "../schematic/nets.ts";
import type { DeviceInstance, DeviceKind, Problem } from "../types.ts";

// 회로도로 문제를 만든다. 정답 결선은 회로도에서 계산해서, 그림과 정답이 따로 놀지 않는다.
export const fromSchematic = (
  problem: Omit<Problem, "answerNets">,
): Problem => ({ ...problem, answerNets: answerNetsOf(problem.schematic) });

// 기구가 많은 문제의 제어판 배치: 적힌 순서대로 한 줄에 columns개씩 놓는다.
export const placeDevices = (
  devices: readonly (readonly [id: string, kind: DeviceKind, label: string])[],
  columns = 4,
): DeviceInstance[] =>
  devices.map(([id, kind, label], index) => ({
    id,
    kind,
    label,
    position: { col: index % columns, row: Math.floor(index / columns) },
  }));
