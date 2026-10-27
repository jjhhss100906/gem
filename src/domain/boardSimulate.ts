import { DEVICE_INTERNALS, type InternalContact } from "./deviceInternals.ts";
import { toTerminalRef } from "./devices.ts";
import { EARTH_PIN, STAGE_PINS, SUPPLY_PINS } from "./schematic/main.ts";
import { DEFAULT_SELECTOR, type SimulationInputs } from "./simulate.ts";
import type { DeviceInstance, TerminalRef, Wire } from "./types.ts";

// 시뮬레이션에는 기구 ID와 종류만 있으면 된다 (제어판 위치는 필요 없음).
type SimDevice = Pick<DeviceInstance, "id" | "kind">;
type SimCircuit = { devices: readonly SimDevice[] };
import { UnionFind } from "./unionFind.ts";

export interface BoardSimulation {
  // 코일 · 램프에 전기가 들어간 기구 ID (돌고 있는 전동기도 들어간다)
  energized: Set<string>;
  // R과 T가 부하 없이 바로 이어진 단락 상태
  shorted: boolean;
  // 주회로 전원의 두 상 이상이 바로 이어진 단락 상태
  mainShorted: boolean;
  // 상 순서가 바뀌어 거꾸로 도는 전동기 ID
  reversed: Set<string>;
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
  if (contact.always) return true;
  if (contact.breaker) return !(inputs.breakersOff?.has(device.id) ?? false);
  if (contact.selector) {
    return (inputs.selectors?.[device.id] ?? DEFAULT_SELECTOR) === contact.selector;
  }
  let actuated: boolean;
  if (device.kind === "PB_NO" || device.kind === "PB_NC" || device.kind === "LS") {
    actuated = inputs.pressed.has(device.id);
  } else if (device.kind === "EOCR") {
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

// 제어회로 전원의 두 단자. 제어 전원 단자대(R · T)가 없으면 주회로 전원의 L1 · L2를 쓴다
// (공개문제처럼 MCCB 뒤에서 퓨즈를 거쳐 받는 경우).
function controlSource(problem: SimCircuit): [TerminalRef, TerminalRef] | null {
  const power = problem.devices.find(({ kind }) => kind === "POWER");
  if (power) return [toTerminalRef(power.id, "R"), toTerminalRef(power.id, "T")];
  const supply = problem.devices.find(({ kind }) => kind === "SUPPLY");
  if (supply) return [toTerminalRef(supply.id, SUPPLY_PINS[0]), toTerminalRef(supply.id, SUPPLY_PINS[1])];
  return null;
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

  const source = controlSource(problem);
  const rootR = source ? unionFind.find(source[0]) : null;
  const rootT = source ? unionFind.find(source[1]) : null;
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

  // 주회로: U · V · W에 서로 다른 상이 모두 들어오면 전동기가 돈다.
  // 상끼리, 또는 상과 접지(PE)가 바로 이어지면 단락이다.
  const supply = problem.devices.find(({ kind }) => kind === "SUPPLY");
  const phaseRoots = supply
    ? SUPPLY_PINS.map((pin) => unionFind.find(toTerminalRef(supply.id, pin)))
    : [];
  const earthRoots = supply ? [unionFind.find(toTerminalRef(supply.id, EARTH_PIN))] : [];
  const mainShorted = new Set([...phaseRoots, ...earthRoots]).size < phaseRoots.length + earthRoots.length;
  const reversed = new Set<string>();
  if (supply && !mainShorted) {
    for (const device of problem.devices.filter(({ kind }) => kind === "MOTOR")) {
      const phases = STAGE_PINS.MOTOR.in.map((pin) =>
        phaseRoots.indexOf(unionFind.find(toTerminalRef(device.id, pin))),
      );
      if (phases.includes(-1) || new Set(phases).size < 3) continue;
      next.add(device.id);
      // R · S · T가 차례로 돌아가는 순서(0 1 2, 1 2 0, 2 0 1)가 아니면 거꾸로 돈다.
      if ((phases[1] - phases[0] + 3) % 3 !== 1) reversed.add(device.id);
    }
  }
  return { next, unionFind, rootR, rootT, shorted, mainShorted, reversed, closedContacts };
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

  const { unionFind, rootR, rootT, shorted, mainShorted, reversed, next, closedContacts } = result;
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
    mainShorted,
    reversed,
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
  const source = controlSource(problem);
  if (!source || energized.size === 0) return keep;
  for (const terminal of source) keep.add(terminal);
  const supply = problem.devices.find(({ kind }) => kind === "SUPPLY");
  for (const device of problem.devices) {
    if (!energized.has(device.id)) continue;
    const load = DEVICE_INTERNALS[device.kind].load;
    for (const pin of load ?? []) keep.add(toTerminalRef(device.id, pin));
    // 돌고 있는 전동기: 주회로 전원에서 전동기까지 가는 길도 남긴다.
    if (device.kind === "MOTOR" && supply) {
      for (const pin of STAGE_PINS.MOTOR.in) keep.add(toTerminalRef(device.id, pin));
      for (const pin of SUPPLY_PINS) keep.add(toTerminalRef(supply.id, pin));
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
