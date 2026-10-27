import type { TerminalRef } from "../types.ts";
import { UnionFind } from "../unionFind.ts";
import type { Schematic, SchematicPoint } from "./types.ts";

// 회로도 맨 위 선의 왼쪽 끝이 전원 R, 맨 아래 선의 왼쪽 끝이 전원 T다.
// 공개문제처럼 주회로에서 퓨즈를 거쳐 받으면 schematic.power가 그 단자를 알려 준다.
export const POWER_ID = "POWER";
export const powerPoints = (schematic: Schematic): [SchematicPoint, TerminalRef][] => [
  [[0, 0], schematic.power?.top ?? `${POWER_ID}.R`],
  [[0, schematic.height], schematic.power?.bottom ?? `${POWER_ID}.T`],
];

const keyOf = ([x, y]: SchematicPoint) => `${x},${y}`;

const isOnSegment = (
  [px, py]: SchematicPoint,
  [[ax, ay], [bx, by]]: readonly [SchematicPoint, SchematicPoint],
): boolean =>
  (ax === bx && px === ax && py >= Math.min(ay, by) && py <= Math.max(ay, by)) ||
  (ay === by && py === ay && px >= Math.min(ax, bx) && px <= Math.max(ax, bx));

// 회로도의 점들이 전선으로 이어진 묶음을 만든다.
// 전선 끝점, 그리고 전선 위에 놓인 부품 끝 · 다른 전선 끝(T자 연결)은 이어진 것으로 본다.
// 끝점 없이 그냥 엇갈리는 전선은 이어지지 않는다.
function connectPoints(schematic: Schematic) {
  const points = new Map<string, SchematicPoint>();
  const add = (point: SchematicPoint) => points.set(keyOf(point), point);
  for (const [a, b] of schematic.wires) {
    add(a);
    add(b);
  }
  for (const part of schematic.parts) part.at.forEach(add);
  for (const [point] of powerPoints(schematic)) add(point);

  const unionFind = new UnionFind();
  for (const wire of schematic.wires) {
    const start = keyOf(wire[0]);
    for (const [key, point] of points) {
      if (isOnSegment(point, wire)) unionFind.union(start, key);
    }
  }
  return { unionFind, points };
}

// 회로도의 단자 묶음 = 정답 결선. 단자가 하나뿐인 묶음(어디에도 안 이어진 단자)도 함께 돌려준다.
export function schematicNets(schematic: Schematic): TerminalRef[][] {
  const { unionFind } = connectPoints(schematic);
  const groups = new Map<string, TerminalRef[]>();
  const attach = (point: SchematicPoint, terminal: TerminalRef) => {
    const root = unionFind.find(keyOf(point));
    groups.set(root, [...(groups.get(root) ?? []), terminal]);
  };
  for (const [point, terminal] of powerPoints(schematic)) attach(point, terminal);
  for (const part of schematic.parts) {
    part.at.forEach((point, index) => attach(point, `${part.ref}.${part.pins[index]}`));
  }
  // 같은 단자가 그림에 두 번 나오면(공통 단자 등) 한 번만 센다.
  return [...groups.values()].map((terminals) => [...new Set(terminals)]);
}

// 결선 문제의 정답: 단자가 둘 이상인 묶음만. 같은 단자가 여러 묶음에 있으면 하나로 합친다.
export function answerNetsOf(schematic: Schematic): TerminalRef[][] {
  const unionFind = new UnionFind();
  const terminals = new Set<TerminalRef>();
  for (const net of schematicNets(schematic)) {
    for (const terminal of net) {
      terminals.add(terminal);
      unionFind.union(net[0], terminal);
    }
  }
  const groups = new Map<string, TerminalRef[]>();
  for (const terminal of terminals) {
    const root = unionFind.find(terminal);
    groups.set(root, [...(groups.get(root) ?? []), terminal]);
  }
  return [...groups.values()].filter((net) => net.length >= 2);
}

// 회로도를 잘못 그린 곳을 찾는다 (테스트에서 쓴다).
export function schematicProblems(schematic: Schematic): string[] {
  const problems: string[] = [];
  const straight = ([[ax, ay], [bx, by]]: readonly [SchematicPoint, SchematicPoint]) =>
    ax === bx || ay === by;

  for (const wire of schematic.wires) {
    if (!straight(wire)) problems.push(`전선이 기울어 있음: ${JSON.stringify(wire)}`);
  }
  for (const part of schematic.parts) {
    if (!straight(part.at)) problems.push(`부품이 기울어 있음: ${part.ref} ${part.pins.join("-")}`);
  }
  // 부품 끝은 전선이나 다른 부품 끝에 닿아야 한다.
  const ends = schematic.parts.flatMap((part) => part.at.map((point) => keyOf(point)));
  for (const part of schematic.parts) {
    part.at.forEach((point, index) => {
      const onWire = schematic.wires.some((wire) => isOnSegment(point, wire));
      const sharesEnd = ends.filter((key) => key === keyOf(point)).length > 1;
      if (!onWire && !sharesEnd) {
        problems.push(`떠 있는 단자: ${part.ref}.${part.pins[index]} ${keyOf(point)}`);
      }
    });
  }
  // 아무 데도 안 이어진 단자 (같은 단자를 그림 두 곳에 그린 공통 단자는 괜찮다)
  const connected = new Set(answerNetsOf(schematic).flat());
  for (const net of schematicNets(schematic)) {
    if (net.length === 1 && !connected.has(net[0])) problems.push(`혼자인 단자: ${net[0]}`);
  }
  return problems;
}

// 정답 결선을 실제 전선 목록으로: 묶음마다 A-B, B-C처럼 차례로 잇는다(한 단자에 2가닥 이하).
export const referenceWires = (nets: TerminalRef[][]): [TerminalRef, TerminalRef][] =>
  nets.flatMap((net) => net.slice(1).map((terminal, index) => [net[index], terminal] as [TerminalRef, TerminalRef]));
