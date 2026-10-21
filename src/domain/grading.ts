import { DEVICE_SPECS, toTerminalRef } from "./devices.ts";
import type { Problem, TerminalRef, Wire } from "./types.ts";

// 한 단자에 물릴 수 있는 전선 수 (실기에서 3가닥 이상은 감점 요소)
export const MAX_WIRES_PER_TERMINAL = 2;

export interface MissingConnection {
  // 정답 묶음 번호
  netIndex: number;
  // 현재 서로 끊어져 있는 조각들 (각 조각은 이미 연결된 단자들)
  fragments: TerminalRef[][];
}

export interface ShortCircuit {
  // 하나로 붙어 버린 단자들
  terminals: TerminalRef[];
  // 섞여 버린 정답 묶음 번호 (정답에 없는 단자는 null)
  netIndexes: (number | null)[];
}

export interface GradeResult {
  isCorrect: boolean;
  missing: MissingConnection[];
  shorts: ShortCircuit[];
  overloadedTerminals: { terminal: TerminalRef; wireCount: number }[];
  // 문제에 없는 단자를 가리키는 전선
  invalidWires: Wire[];
}

export function getProblemTerminals(problem: Problem): TerminalRef[] {
  return problem.devices.flatMap((device) =>
    DEVICE_SPECS[device.kind].terminals.map((terminal) =>
      toTerminalRef(device.id, terminal.pin),
    ),
  );
}

class UnionFind {
  private readonly parent = new Map<string, string>();

  find(value: string): string {
    let root = value;
    while (this.parent.has(root) && this.parent.get(root) !== root) {
      root = this.parent.get(root) as string;
    }
    // 경로 압축
    let current = value;
    while (current !== root) {
      const next = this.parent.get(current) as string;
      this.parent.set(current, root);
      current = next;
    }
    return root;
  }

  union(a: string, b: string): void {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA !== rootB) this.parent.set(rootA, rootB);
  }
}

const groupBy = <T>(items: T[], key: (item: T) => string): T[][] => {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const groupKey = key(item);
    groups.set(groupKey, [...(groups.get(groupKey) ?? []), item]);
  }
  return [...groups.values()];
};

export function gradeWiring(problem: Problem, wires: readonly Wire[]): GradeResult {
  const terminals = getProblemTerminals(problem);
  const terminalSet = new Set<string>(terminals);
  const unionFind = new UnionFind();

  const invalidWires: Wire[] = [];
  const wireCounts = new Map<TerminalRef, number>();

  for (const wire of wires) {
    const [a, b] = wire;
    if (!terminalSet.has(a) || !terminalSet.has(b)) {
      invalidWires.push(wire);
      continue;
    }
    unionFind.union(a, b);
    for (const end of [a, b]) {
      wireCounts.set(end, (wireCounts.get(end) ?? 0) + 1);
    }
  }

  const netIndexOf = new Map<TerminalRef, number>();
  problem.answerNets.forEach((net, index) => {
    for (const terminal of net) netIndexOf.set(terminal, index);
  });

  const missing: MissingConnection[] = [];
  problem.answerNets.forEach((net, netIndex) => {
    const fragments = groupBy(net, (terminal) => unionFind.find(terminal));
    if (fragments.length > 1) missing.push({ netIndex, fragments });
  });

  const shorts: ShortCircuit[] = [];
  for (const component of groupBy(terminals, (terminal) => unionFind.find(terminal))) {
    if (component.length < 2) continue;

    // 정답에 없는 단자는 각자 독립된 점으로 본다.
    const netKeys = new Map<string, number | null>();
    for (const terminal of component) {
      const netIndex = netIndexOf.get(terminal);
      netKeys.set(
        netIndex === undefined ? `free:${terminal}` : `net:${netIndex}`,
        netIndex ?? null,
      );
    }
    if (netKeys.size > 1) {
      shorts.push({ terminals: component, netIndexes: [...netKeys.values()] });
    }
  }

  const overloadedTerminals = [...wireCounts.entries()]
    .filter(([, count]) => count > MAX_WIRES_PER_TERMINAL)
    .map(([terminal, wireCount]) => ({ terminal, wireCount }));

  return {
    isCorrect:
      missing.length === 0 && shorts.length === 0 && invalidWires.length === 0,
    missing,
    shorts,
    overloadedTerminals,
    invalidWires,
  };
}
