import type { Problem } from "../types.ts";
import { basicSelfHoldingProblem } from "./basicSelfHolding.ts";
import { lampButtonProblem } from "./lampButton.ts";
import { mcLampProblem } from "./mcLamp.ts";
import { selfHoldingProblem } from "./selfHolding.ts";
import { timerStopProblem } from "./timerStop.ts";

// 쉬운 문제부터 차례로 푼다.
export const PROBLEMS: Problem[] = [
  lampButtonProblem,
  mcLampProblem,
  basicSelfHoldingProblem,
  selfHoldingProblem,
  timerStopProblem,
];

export const findProblem = (id: string): Problem | undefined =>
  PROBLEMS.find((problem) => problem.id === id);
