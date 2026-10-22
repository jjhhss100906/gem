import { LESSONS } from "../../lessons.ts";
import type { QuizCircuit } from "../types.ts";

// "회로도 읽는 법"의 예제 회로를 퀴즈에서도 그대로 쓴다.
export function lessonCircuit(id: string): QuizCircuit {
  const lesson = LESSONS.find((item) => item.id === id);
  if (!lesson) throw new Error(`Unknown lesson circuit: ${id}`);
  return { devices: lesson.devices, rungs: lesson.rungs };
}
