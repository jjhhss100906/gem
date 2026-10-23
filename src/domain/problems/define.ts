import { answerNetsOf } from "../schematic/nets.ts";
import type { Schematic } from "../schematic/types.ts";
import type { Problem } from "../types.ts";

// 회로도로 문제를 만든다. 정답 결선은 회로도에서 계산해서, 그림과 정답이 따로 놀지 않는다.
export const fromSchematic = (
  problem: Omit<Problem, "answerNets" | "ladder" | "schematic"> & { schematic: Schematic },
): Problem => ({ ...problem, answerNets: answerNetsOf(problem.schematic) });
