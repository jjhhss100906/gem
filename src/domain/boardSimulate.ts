import { DEVICE_INTERNALS, type InternalContact } from "./deviceInternals.ts";
import { toTerminalRef } from "./devices.ts";
import { DEFAULT_SELECTOR, type SimulationInputs } from "./simulate.ts";
import type { DeviceInstance, TerminalRef, Wire } from "./types.ts";

// 시뮬레이션에는 기구 ID와 종류만 있으면 된다 (제어판 위치는 필요 없음).
type SimDevice = Pick<DeviceInstance, "id" | "kind">;
type SimCircuit = { devices: readonly SimDevice[] };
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
  device: SimDevice,
  contact: InternalContact,
  inputs: SimulationInputs,
  energized: ReadonlySet<string>,
): boolean {
  if (contact.selector) {
    return (inputs.selectors?.[device.id] ?? DEFAULT_SELECTOR) === contact.selector;
  }
  let actuated: boolean;
  if (device.kind === "PB_NO" || device.kind === "PB_NC" || device.kind === "LS") {
    actuated = inputs.pressed.has(device.id);
  } else if (device.kind === "EOCR" || device.kind === "EOCR12") {
    actuated = inputs.tripped.has(device.id);
  } else if (contact.timed) {
    actuated = energized.has(device.id) && inputs.timersDone.has(device.id);
  } else if (contact.flicker) {
    actuated = energized.has(device.id) && (inputs.flickerOn ?? false);
  } else if (contact.level) {
    actuated = energized.has(device.id) && (inputs.levels?.has(device.id) ?? false);
  } else {
    actuated = energized.has(device.id);
  }
  return contact.normally === "NO" ? actuated : !actuated;
}

// 이전 여자 상태로 접점을 판단해 전기 길을 묶고, 새로 여자되는 기구를 구한다.
function evaluate(
  problem: SimCircuit,
  wires: readonly Wire[],
  inputs: SimulationInputs,
  energized: ReadonlySet<string>,
) {
  const unionFind = new UnionFind();
  for (const [a, b] of wires) unionFind.union(a, b);
  // 붙어 있는 기구 내부 접점도 전선처럼 전기가 지나가는 길이다.
  const closedContacts: [TerminalRef, TerminalRef][] = [];
  for (const device of problem.devices) {
    for (const contact of DEVICE_INTERNALS[device.kind].contacts) {
      if (isContactClosed(device, contact, inputs, energized)) {
        const edge: [TerminalRef, TerminalRef] = [
          toTerminalRef(device.id, contact.pins[0]),
          toTerminalRef(device.id, contact.pins[1]),
        ];
        unionFind.union(...edge);
        closedContacts.push(edge);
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
  return { next, unionFind, rootR, rootT, shorted, closedContacts };
}

const sameSet = (a: ReadonlySet<string>, b: ReadonlySet<string>): boolean =>
  a.size === b.size && [...a].every((item) => b.has(item));

// 입력이 바뀐 뒤 회로가 안정될 때까지 반복한다. previous를 이어 받아야 자기유지가 표현된다.
export function simulateBoard(
  problem: SimCircuit,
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

  const { unionFind, rootR, rootT, shorted, next, closedContacts } = result;
  const onPath = shorted ? new Set<TerminalRef>() : currentPathTerminals(problem, wires, closedContacts, next);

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
    flowing: wires.map(([a, b]) => onPath.has(a) && onPath.has(b)),
  };
}

// 실제로 전류가 지나가는 단자들.
// 전선 · 붙은 접점으로 된 그래프에서 막다른 가지(전원 · 켜진 부하로 이어지지 않는 끝)를
// 반복해서 잘라 내면, 전원에서 켜진 부하까지 가는 길만 남는다.
function currentPathTerminals(
  problem: SimCircuit,
  wires: readonly Wire[],
  closedContacts: [TerminalRef, TerminalRef][],
  energized: ReadonlySet<string>,
): Set<TerminalRef> {
  const keep = new Set<TerminalRef>();
  const power = problem.devices.find(({ kind }) => kind === "POWER");
  if (!power || energized.size === 0) return keep;
  keep.add(toTerminalRef(power.id, "R"));
  keep.add(toTerminalRef(power.id, "T"));
  for (const device of problem.devices) {
    const load = DEVICE_INTERNALS[device.kind].load;
    if (load && energized.has(device.id)) {
      for (const pin of load) keep.add(toTerminalRef(device.id, pin));
    }
  }

  const neighbors = new Map<TerminalRef, TerminalRef[]>();
  const link = (a: TerminalRef, b: TerminalRef) => {
    if (a === b) return;
    neighbors.set(a, [...(neighbors.get(a) ?? []), b]);
    neighbors.set(b, [...(neighbors.get(b) ?? []), a]);
  };
  for (const [a, b] of wires) link(a, b);
  for (const [a, b] of closedContacts) link(a, b);

  const alive = new Set(neighbors.keys());
  const degree = (node: TerminalRef) =>
    (neighbors.get(node) ?? []).filter((other) => alive.has(other)).length;
  let changed = true;
  while (changed) {
    changed = false;
    for (const node of alive) {
      if (!keep.has(node) && degree(node) <= 1) {
        alive.delete(node);
        changed = true;
      }
    }
  }
  return alive;
}

// 회로도에 그린 접점(기구 ID + 두 단자)이 지금 붙어 있는지. 기구 안에 그런 접점이 없으면 null.
export function isPartClosed(
  device: SimDevice,
  pins: readonly [string, string],
  inputs: SimulationInputs,
  energized: ReadonlySet<string>,
): boolean | null {
  const contact = DEVICE_INTERNALS[device.kind].contacts.find(
    ({ pins: [x, y] }) =>
      (x === pins[0] && y === pins[1]) || (x === pins[1] && y === pins[0]),
  );
  return contact ? isContactClosed(device, contact, inputs, energized) : null;
}
