import { findProblem } from "../problems/index.ts";
import { buttonsLesson } from "./lessons/buttons.ts";
import { coilLesson } from "./lessons/coil.ts";
import { eocrLesson } from "./lessons/eocr.ts";
import { firstStepLesson } from "./lessons/firstStep.ts";
import { mcLesson } from "./lessons/mc.ts";
import { pathLesson } from "./lessons/path.ts";
import { selfHoldingLesson } from "./lessons/selfHolding.ts";
import { timerLesson } from "./lessons/timer.ts";
import { timerActionLesson } from "./lessons/timerAction.ts";
import type { Lesson, PathItem, Unit } from "./types.ts";

// 레슨 하나를 끝냈을 때 받는 XP (결선 문제는 PRACTICE_XP)
export const LESSON_XP = 10;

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
    subtitle: "버튼, 램프, MC, EOCR, 타이머",
    icon: "🧰",
    color: "blue",
    items: [
      lesson(firstStepLesson),
      lesson(buttonsLesson),
      lesson(mcLesson),
      lesson(eocrLesson),
      lesson(timerLesson),
    ],
  },
  {
    id: "unit-ladder",
    title: "2단원 · 회로도 읽고 이어 보기",
    subtitle: "전기의 길, 코일과 접점, 자기유지",
    icon: "📐",
    color: "green",
    items: [
      lesson(pathLesson),
      practice("lamp-button", "💡"),
      lesson(coilLesson),
      practice("mc-lamp", "🔌"),
      lesson(selfHoldingLesson),
      practice("basic-self-holding", "🔗"),
      lesson(timerActionLesson),
    ],
  },
  {
    id: "unit-exam",
    title: "3단원 · 시험형 회로",
    subtitle: "EOCR과 표시등, 타이머 자동 정지",
    icon: "🏆",
    color: "amber",
    items: [practice("self-holding", "🏁"), practice("timer-stop", "🏆")],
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
