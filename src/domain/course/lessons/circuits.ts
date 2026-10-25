import { LESSONS } from "../../lessons.ts";
import { findProblem } from "../../problems/index.ts";
import type { QuizCircuit } from "../types.ts";

// "회로도 읽는 법"의 예제 회로를 퀴즈에서도 그대로 쓴다.
export function lessonCircuit(id: string): QuizCircuit {
  const lesson = LESSONS.find((item) => item.id === id);
  if (!lesson) throw new Error(`Unknown lesson circuit: ${id}`);
  return { devices: lesson.devices, schematic: lesson.schematic };
}

// 결선 문제의 회로도를 퀴즈에서 직접 눌러 볼 수 있게 가져온다.
export function problemCircuit(problemId: string): QuizCircuit {
  const problem = findProblem(problemId);
  if (!problem) throw new Error(`Unknown problem circuit: ${problemId}`);
  return {
    devices: problem.devices.map(({ id, kind, label }) => ({ id, kind, label })),
    rungs: problem.ladder,
    schematic: problem.schematic,
  };
}
