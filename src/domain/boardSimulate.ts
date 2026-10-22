import { DEVICE_INTERNALS, type InternalContact } from "./deviceInternals.ts";
import { toTerminalRef } from "./devices.ts";
import type { SimulationInputs } from "./simulate.ts";
import type { DeviceInstance, Problem, TerminalRef, Wire } from "./types.ts";
import { UnionFind } from "./unionFind.ts";

export interface BoardSimulation {
  // 코일 · 램프에 전기가 들어간 기구 ID
  energized: Set<string>;
  // R과 T가 부하 없이 바로 이어진 단락 상태
  shorted: boolean;
  // 전선마다 R 쪽인지 T 쪽인지 (어느 쪽에도 안 이어졌으면 null). wires와 같은 순서.
  wireSides: ("R" | "T" | null)[];
  // 켜진 코일 · 램프로 전기를 보내고 있는 전선. wires와 같은 순서.
  flowing: boolean[];
}

function isContactClosed(
  device: DeviceInstance,
  contact: InternalContact,
  inputs: SimulationInputs,
  energized: ReadonlySet<string>,
): boolean {
  let actuated: boolean;
  if (device.kind === "PB_NO" || device.kind === "PB_NC") {
    actuated = inputs.pressed.has(device.id);
  } else if (device.kind === "EOCR") {
    actuated = inputs.tripped.has(device.id);
  } else if (contact.timed) {
    actuated = energized.has(device.id) && inputs.timersDone.has(device.id);
  } else {
    actuated = energized.has(device.id);
  }
  return contact.normally === "NO" ? actuated : !actuated;
}

// 이전 여자 상태로 접점을 판단해 전기 길을 묶고, 새로 여자되는 기구를 구한다.
function evaluate(
  problem: Problem,
  wires: readonly Wire[],
  inputs: SimulationInputs,
  energized: ReadonlySet<string>,
) {
  const unionFind = new UnionFind();
  for (const [a, b] of wires) unionFind.union(a, b);
  for (const device of problem.devices) {
    for (const contact of DEVICE_INTERNALS[device.kind].contacts) {
      if (isContactClosed(device, contact, inputs, energized)) {
        unionFind.union(
          toTerminalRef(device.id, contact.pins[0]),
          toTerminalRef(device.id, contact.pins[1]),
        );
      }
    }
  }

  const power = problem.devices.find(({ kind }) => kind === "POWER");
  const rootR = power ? unionFind.find(toTerminalRef(power.id, "R")) : null;
  const rootT = power ? unionFind.find(toTerminalRef(power.id, "T")) : null;
  const shorted = rootR !== null && rootR === rootT;

  const next = new Set<string>();
  if (rootR !== null && !shorted) {
    for (const device of problem.devices) {
      const load = DEVICE_INTERNALS[device.kind].load;
      if (!load) continue;
      const sideA = unionFind.find(toTerminalRef(device.id, load[0]));
      const sideB = unionFind.find(toTerminalRef(device.id, load[1]));
      if ((sideA === rootR && sideB === rootT) || (sideA === rootT && sideB === rootR)) {
        next.add(device.id);
      }
    }
  }
  return { next, unionFind, rootR, rootT, shorted };
}

const sameSet = (a: ReadonlySet<string>, b: ReadonlySet<string>): boolean =>
  a.size === b.size && [...a].every((item) => b.has(item));

// 입력이 바뀐 뒤 회로가 안정될 때까지 반복한다. previous를 이어 받아야 자기유지가 표현된다.
export function simulateBoard(
  problem: Problem,
  wires: readonly Wire[],
  inputs: SimulationInputs,
  previous: ReadonlySet<string> = new Set(),
): BoardSimulation {
  let energized = new Set(previous);
  let result = evaluate(problem, wires, inputs, energized);
  for (let step = 0; step < 20 && !sameSet(result.next, energized); step += 1) {
    energized = result.next;
    result = evaluate(problem, wires, inputs, energized);
  }

  const { unionFind, rootR, rootT, shorted, next } = result;

  // 켜진 부하의 단자가 들어 있는 묶음 = 지금 전기가 흐르는 길
  const flowingRoots = new Set<string>();
  for (const device of problem.devices) {
    const load = DEVICE_INTERNALS[device.kind].load;
    if (!load || !next.has(device.id)) continue;
    for (const pin of load) flowingRoots.add(unionFind.find(toTerminalRef(device.id, pin)));
  }

  const sideOf = (terminal: TerminalRef): "R" | "T" | null => {
    const root = unionFind.find(terminal);
    if (root === rootR) return "R";
    if (root === rootT) return "T";
    return null;
  };

  return {
    energized: next,
    shorted,
    wireSides: wires.map(([a]) => sideOf(a)),
    flowing: wires.map(([a]) => !shorted && flowingRoots.has(unionFind.find(a))),
  };
}
