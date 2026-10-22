import { gradeWiring } from "./grading.ts";
import type { Problem, TerminalRef, Wire } from "./types.ts";

export type Hint =
  | { type: "remove"; wire: Wire }
  | { type: "connect"; from: TerminalRef; to: TerminalRef }
  | { type: "done" };

// 다음에 할 일 하나를 알려 준다.
// 잘못 이은 전선이 있으면 그것부터 지우게 하고, 없으면 빠진 연결 하나를 알려 준다.
export function getNextHint(problem: Problem, wires: readonly Wire[]): Hint {
  const netIndexOf = new Map<TerminalRef, number>();
  problem.answerNets.forEach((net, index) => {
    for (const terminal of net) netIndexOf.set(terminal, index);
  });

  const wrongWire = wires.find(([a, b]) => {
    const netA = netIndexOf.get(a);
    return netA === undefined || netA !== netIndexOf.get(b);
  });
  if (wrongWire) return { type: "remove", wire: wrongWire };

  const wireCount = (terminal: TerminalRef) =>
    wires.filter((wire) => wire.includes(terminal)).length;
  // 전선이 덜 물린 단자를 골라 한 단자에 몰리지 않게 한다.
  const leastUsed = (terminals: TerminalRef[]) =>
    terminals.reduce((best, terminal) =>
      wireCount(terminal) < wireCount(best) ? terminal : best,
    );

  const [missing] = gradeWiring(problem, wires).missing;
  if (!missing) return { type: "done" };
  const [first, second] = missing.fragments;
  return { type: "connect", from: leastUsed(first), to: leastUsed(second) };
}

// 따라 하기 진행 상황: 필요한 전선 수와 그중 이미 이은 수.
// 같은 묶음 안에서 아직 떨어진 조각 수만큼 전선이 더 필요하다.
export function getWiringProgress(
  problem: Problem,
  wires: readonly Wire[],
): { done: number; total: number } {
  const total = problem.answerNets.reduce((sum, net) => sum + net.length - 1, 0);
  const remaining = gradeWiring(problem, wires).missing.reduce(
    (sum, { fragments }) => sum + fragments.length - 1,
    0,
  );
  return { done: total - remaining, total };
}
