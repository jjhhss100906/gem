import type { Problem } from "./types.ts";

// 실전 모드 제한 시간: 전선 하나에 40초, 분 단위로 올림, 최소 2분
const SECONDS_PER_WIRE = 40;
const MIN_SECONDS = 120;

export function examTimeLimit(problem: Problem): number {
  const wires = problem.answerNets.reduce((sum, net) => sum + net.length - 1, 0);
  const seconds = Math.ceil((wires * SECONDS_PER_WIRE) / 60) * 60;
  return Math.max(MIN_SECONDS, seconds);
}

// 125 → "2:05"
export const formatSeconds = (seconds: number): string => {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
};
