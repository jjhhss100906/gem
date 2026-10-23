import assert from "node:assert/strict";
import test from "node:test";
import {
  clearQuizMistake,
  listQuizMistakes,
  quizKey,
  recordExamPass,
  recordPracticeResult,
  recordQuizMistake,
} from "../src/domain/mistakes.ts";
import { EMPTY_PROGRESS } from "../src/domain/progress.ts";

test("records quiz mistakes, lists the most missed first, and clears them", () => {
  const a = quizKey("lesson-mc", 0);
  const b = quizKey("lesson-eocr", 1);
  let progress = recordQuizMistake(EMPTY_PROGRESS, a, "2026-10-23");
  progress = recordQuizMistake(progress, b, "2026-10-23");
  progress = recordQuizMistake(progress, b, "2026-10-24");

  const list = listQuizMistakes(progress);
  assert.deepEqual(list.map(({ key }) => key), [b, a]);
  assert.equal(list[0].record.count, 2);
  assert.equal(list[0].lesson.id, "lesson-eocr");
  assert.ok(list[0].question.prompt.length > 0);

  progress = clearQuizMistake(progress, b);
  assert.deepEqual(listQuizMistakes(progress).map(({ key }) => key), [a]);
});

test("ignores mistakes that point to questions that no longer exist", () => {
  const progress = recordQuizMistake(EMPTY_PROGRESS, "lesson-gone#3", "2026-10-23");
  assert.deepEqual(listQuizMistakes(progress), []);
});

test("practice mistakes are added when wrong and removed when solved", () => {
  let progress = recordPracticeResult(EMPTY_PROGRESS, "lamp-button", false, "2026-10-23");
  progress = recordPracticeResult(progress, "lamp-button", false, "2026-10-23");
  assert.equal(progress.mistakes.practice["lamp-button"].count, 2);
  progress = recordPracticeResult(progress, "lamp-button", true, "2026-10-23");
  assert.deepEqual(progress.mistakes.practice, {});
});

test("exam passes keep the best time", () => {
  let progress = recordExamPass(EMPTY_PROGRESS, "lamp-button", 90);
  progress = recordExamPass(progress, "lamp-button", 120);
  progress = recordExamPass(progress, "lamp-button", 60);
  assert.deepEqual(progress.exams["lamp-button"], { bestSeconds: 60, passes: 3 });
});
