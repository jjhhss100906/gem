import type { Problem } from "../types.ts";
import { basicSelfHoldingProblem } from "./basicSelfHolding.ts";
import { eocrAlarmProblem } from "./eocrAlarm.ts";
import { lampButtonProblem } from "./lampButton.ts";
import { lampNcProblem } from "./lampNc.ts";
import { mcLampProblem } from "./mcLamp.ts";
import { mcTwoLampsProblem } from "./mcTwoLamps.ts";
import { parallelOrProblem } from "./parallelOr.ts";
import { relayLampsProblem } from "./relayLamps.ts";
import { relaySelfHoldingProblem } from "./relaySelfHolding.ts";
import { selfHoldingProblem } from "./selfHolding.ts";
import { selfHoldingLampsProblem } from "./selfHoldingLamps.ts";
import { sequentialStartProblem } from "./sequentialStart.ts";
import { seriesAndProblem } from "./seriesAnd.ts";
import { timerDelayOnProblem } from "./timerDelayOn.ts";
import { timerStopProblem } from "./timerStop.ts";

// 쉬운 문제부터 차례로 푼다.
export const PROBLEMS: Problem[] = [
  // 입문
  lampButtonProblem,
  lampNcProblem,
  seriesAndProblem,
  parallelOrProblem,
  mcLampProblem,
  // 기본
  basicSelfHoldingProblem,
  mcTwoLampsProblem,
  relayLampsProblem,
  selfHoldingLampsProblem,
  relaySelfHoldingProblem,
  eocrAlarmProblem,
  timerDelayOnProblem,
  // 시험형
  selfHoldingProblem,
  timerStopProblem,
  sequentialStartProblem,
];

export const findProblem = (id: string): Problem | undefined =>
  PROBLEMS.find((problem) => problem.id === id);
