import { findProblem } from "../problems/index.ts";
import { buttonsLesson } from "./lessons/buttons.ts";
import { coilLesson } from "./lessons/coil.ts";
import { eocrLesson } from "./lessons/eocr.ts";
import { eocrActionLesson } from "./lessons/eocrAction.ts";
import { firstStepLesson } from "./lessons/firstStep.ts";
import { mainCircuitLesson } from "./lessons/mainCircuit.ts";
import { mcLesson } from "./lessons/mc.ts";
import { multiPointLesson } from "./lessons/multiPoint.ts";
import { pathLesson } from "./lessons/path.ts";
import { relayLesson } from "./lessons/relay.ts";
import { selfHoldingLesson } from "./lessons/selfHolding.ts";
import { sequentialLesson } from "./lessons/sequential.ts";
import { seriesParallelLesson } from "./lessons/seriesParallel.ts";
import { timerLesson } from "./lessons/timer.ts";
import { timerActionLesson } from "./lessons/timerAction.ts";
import { timerCircuitsLesson } from "./lessons/timerCircuits.ts";
import { wiringRulesLesson } from "./lessons/wiringRules.ts";
import { PUBLIC_PROBLEMS } from "../problems/public/index.ts";
import type { Lesson, PathItem, Unit } from "./types.ts";

// 레슨 하나를 끝냈을 때 받는 XP
export const LESSON_XP = 10;
// 결선 문제를 처음 맞혔을 때 받는 XP
export const PRACTICE_XP = 20;

const lesson = (item: Lesson): PathItem => ({ kind: "lesson", lesson: item });

const practice = (problemId: string, icon: string): PathItem => {
  const problem = findProblem(problemId);
  if (!problem) throw new Error(`Unknown problem: ${problemId}`);
  return { kind: "practice", problemId, title: problem.title, icon };
};

// 배운 내용을 바로 결선 문제로 연습하도록 레슨 사이에 문제를 끼워 넣는다.
export const COURSE: Unit[] = [
  {
    id: "unit-devices",
    title: "1단원 · 기구와 친해지기",
    subtitle: "버튼, 램프, MC, EOCR, 타이머, 릴레이",
    icon: "🧰",
    color: "blue",
    items: [
      lesson(firstStepLesson),
      lesson(buttonsLesson),
      practice("lamp-button", "💡"),
      practice("lamp-nc", "🔴"),
      practice("stop-start-series", "🚥"),
      lesson(mcLesson),
      lesson(eocrLesson),
      lesson(timerLesson),
      lesson(relayLesson),
    ],
  },
  {
    id: "unit-ladder",
    title: "2단원 · 회로도 읽고 이어 보기",
    subtitle: "직렬 · 병렬, 코일과 접점, 자기유지",
    icon: "📐",
    color: "green",
    items: [
      lesson(pathLesson),
      lesson(seriesParallelLesson),
      practice("series-and", "➖"),
      practice("parallel-or", "🔱"),
      lesson(coilLesson),
      practice("mc-lamp", "🔌"),
      practice("mc-two-lamps", "🚦"),
      practice("relay-lamps", "🔀"),
      lesson(selfHoldingLesson),
      practice("basic-self-holding", "🔗"),
      practice("self-holding-lamps", "🔒"),
      practice("relay-self-holding", "🧷"),
    ],
  },
  {
    id: "unit-protect-time",
    title: "3단원 · 보호 장치와 타이머",
    subtitle: "EOCR 트립 경보, 늦게 켜기, 자동 정지",
    icon: "⏱️",
    color: "purple",
    items: [
      lesson(eocrActionLesson),
      practice("eocr-alarm", "🚨"),
      lesson(timerActionLesson),
      lesson(timerCircuitsLesson),
      practice("timer-delay-on", "⏳"),
      practice("timer-stop", "⏹️"),
    ],
  },
  {
    id: "unit-applied",
    title: "4단원 · 응용 회로",
    subtitle: "두 곳에서 켜고 끄기, 릴레이로 MC 켜기",
    icon: "🎛️",
    color: "rose",
    items: [
      lesson(multiPointLesson),
      practice("two-stop-points", "✋"),
      practice("two-start-points", "👆"),
      practice("relay-to-mc", "⛓️"),
      practice("relay-lamps-hold", "🔁"),
    ],
  },
  {
    id: "unit-exam",
    title: "5단원 · 시험형 회로",
    subtitle: "결선 규칙, 표시등 · EOCR, 순차 기동, 지연 기동",
    icon: "🏆",
    color: "amber",
    items: [
      lesson(wiringRulesLesson),
      practice("self-holding", "🏁"),
      lesson(sequentialLesson),
      practice("sequential-start", "🪜"),
      practice("timer-sequential", "🏆"),
    ],
  },
  {
    id: "unit-main",
    title: "6단원 · 주회로",
    subtitle: "MCCB · EOCR · MC 주접점으로 전동기 돌리기",
    icon: "🌀",
    color: "green",
    items: [
      lesson(mainCircuitLesson),
      practice("main-motor", "🌀"),
      practice("main-two-motors", "⚙️"),
    ],
  },
  {
    id: "unit-public",
    title: "7단원 · 전기기능사 공개문제",
    subtitle: "시험에 나오는 공개문제 제어회로를 그대로 이어 보기",
    icon: "📋",
    color: "blue",
    items: PUBLIC_PROBLEMS.map((problem, index) => practice(problem.id, String(index + 1))),
  },
];

export const pathItemId = (item: PathItem): string =>
  item.kind === "lesson" ? item.lesson.id : item.problemId;

export const PATH_ITEMS: PathItem[] = COURSE.flatMap((unit) => unit.items);

export type PathItemStatus = "done" | "current" | "locked";

// 끝낸 칸은 언제든 다시 할 수 있고, 아직 안 끝낸 칸 중 첫 번째만 열려 있다.
export function getPathStatuses(completed: readonly string[]): Map<string, PathItemStatus> {
  const done = new Set(completed);
  const statuses = new Map<string, PathItemStatus>();
  let foundCurrent = false;
  for (const item of PATH_ITEMS) {
    const id = pathItemId(item);
    if (done.has(id)) {
      statuses.set(id, "done");
    } else if (!foundCurrent) {
      statuses.set(id, "current");
      foundCurrent = true;
    } else {
      statuses.set(id, "locked");
    }
  }
  return statuses;
}

export const LESSONS_BY_ID = new Map(
  PATH_ITEMS.flatMap((item) => (item.kind === "lesson" ? [[item.lesson.id, item.lesson]] : [])),
);

export const findLesson = (id: string): Lesson | undefined => LESSONS_BY_ID.get(id);
