import { DEVICE_SPECS, parseTerminalRef } from "./devices.ts";
import type { Problem, ProblemLevel, TerminalRef } from "./types.ts";

// "MC.6" → "MC 6번"
export function describeTerminal(problem: Problem, ref: TerminalRef): string {
  const { deviceId, pin } = parseTerminalRef(ref);
  const device = problem.devices.find(({ id }) => id === deviceId);
  return `${device?.label ?? deviceId} ${pin}번`;
}

// 단자 설명 (예: "MC A1번 · 코일")
export function describeTerminalDetail(problem: Problem, ref: TerminalRef): string {
  const { deviceId, pin } = parseTerminalRef(ref);
  const device = problem.devices.find(({ id }) => id === deviceId);
  const spec = device ? DEVICE_SPECS[device.kind] : undefined;
  const terminal = spec?.terminals.find((item) => item.pin === pin);
  const base = describeTerminal(problem, ref);
  return terminal ? `${base} · ${terminal.description}` : base;
}

export const LEVEL_LABELS: Record<ProblemLevel, string> = {
  1: "입문",
  2: "기본",
  3: "시험형",
  4: "공개문제",
};
