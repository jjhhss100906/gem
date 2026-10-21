import type { Problem } from "../types.ts";
import { selfHoldingProblem } from "./selfHolding.ts";

export const PROBLEMS: Problem[] = [selfHoldingProblem];

export const findProblem = (id: string): Problem | undefined =>
  PROBLEMS.find((problem) => problem.id === id);
