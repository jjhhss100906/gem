import type { Problem } from "../types.ts";
import { selfHoldingProblem } from "./selfHolding.ts";
import { timerStopProblem } from "./timerStop.ts";

export const PROBLEMS: Problem[] = [selfHoldingProblem, timerStopProblem];

export const findProblem = (id: string): Problem | undefined =>
  PROBLEMS.find((problem) => problem.id === id);
