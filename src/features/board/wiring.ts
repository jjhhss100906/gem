import type { TerminalRef, Wire } from "../../domain/types.ts";

// 방향과 관계없이 같은 전선인지 비교하기 위한 키
export const wireKey = ([a, b]: Wire): string => (a < b ? `${a}|${b}` : `${b}|${a}`);

export const hasWire = (wires: readonly Wire[], wire: Wire): boolean => {
  const key = wireKey(wire);
  return wires.some((existing) => wireKey(existing) === key);
};

// 단자 두 개를 잇는다. 같은 단자이거나 이미 있는 전선이면 그대로 둔다.
export const addWire = (
  wires: readonly Wire[],
  from: TerminalRef,
  to: TerminalRef,
): Wire[] => {
  const wire: Wire = [from, to];
  if (from === to || hasWire(wires, wire)) return [...wires];
  return [...wires, wire];
};

export const removeWire = (wires: readonly Wire[], target: Wire): Wire[] => {
  const key = wireKey(target);
  return wires.filter((wire) => wireKey(wire) !== key);
};

const isTerminalRef = (value: unknown): value is TerminalRef =>
  typeof value === "string" && /^[^.]+\.[^.]+$/.test(value);

// localStorage에서 읽은 값을 검증한다. 형식이 맞지 않으면 빈 결선으로 시작한다.
export const parseStoredWires = (raw: string | null): Wire[] => {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter(
      (item): item is Wire =>
        Array.isArray(item) &&
        item.length === 2 &&
        isTerminalRef(item[0]) &&
        isTerminalRef(item[1]),
    );
  } catch {
    return [];
  }
};
