import type { Problem } from "../types.ts";
import { PUBLIC_PROBLEMS } from "./public/index.ts";
import { basicSelfHoldingProblem } from "./basicSelfHolding.ts";
import { eocrAlarmProblem } from "./eocrAlarm.ts";
import { lampButtonProblem } from "./lampButton.ts";
import { lampNcProblem } from "./lampNc.ts";
import { mainMotorProblem } from "./mainMotor.ts";
import { mainTwoMotorsProblem } from "./mainTwoMotors.ts";
import { mcLampProblem } from "./mcLamp.ts";
import { mcTwoLampsProblem } from "./mcTwoLamps.ts";
import { parallelOrProblem } from "./parallelOr.ts";
import { relayLampsProblem } from "./relayLamps.ts";
import { relayLampsHoldProblem } from "./relayLampsHold.ts";
import { relaySelfHoldingProblem } from "./relaySelfHolding.ts";
import { relayToMcProblem } from "./relayToMc.ts";
import { selfHoldingProblem } from "./selfHolding.ts";
import { selfHoldingLampsProblem } from "./selfHoldingLamps.ts";
import { sequentialStartProblem } from "./sequentialStart.ts";
import { seriesAndProblem } from "./seriesAnd.ts";
import { stopStartSeriesProblem } from "./stopStartSeries.ts";
import { timerDelayOnProblem } from "./timerDelayOn.ts";
import { timerSequentialProblem } from "./timerSequential.ts";
import { timerStopProblem } from "./timerStop.ts";
import { twoStartPointsProblem } from "./twoStartPoints.ts";
import { twoStopPointsProblem } from "./twoStopPoints.ts";

// 쉬운 문제부터 차례로 푼다.
export const PROBLEMS: Problem[] = [
  // 입문
  lampButtonProblem,
  lampNcProblem,
  seriesAndProblem,
  parallelOrProblem,
  stopStartSeriesProblem,
  mcLampProblem,
  // 기본
  basicSelfHoldingProblem,
  mcTwoLampsProblem,
  relayLampsProblem,
  selfHoldingLampsProblem,
  relaySelfHoldingProblem,
  eocrAlarmProblem,
  timerDelayOnProblem,
  twoStopPointsProblem,
  twoStartPointsProblem,
  relayToMcProblem,
  relayLampsHoldProblem,
  // 시험형
  selfHoldingProblem,
  timerStopProblem,
  sequentialStartProblem,
  timerSequentialProblem,
  // 주회로
  mainMotorProblem,
  mainTwoMotorsProblem,
  // 공개문제
  ...PUBLIC_PROBLEMS,
];

export const findProblem = (id: string): Problem | undefined =>
  PROBLEMS.find((problem) => problem.id === id);
