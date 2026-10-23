import assert from "node:assert/strict";
import test from "node:test";
import { checkAnswer } from "../src/domain/course/check.ts";
import {
  COURSE,
  PATH_ITEMS,
  findLesson,
  getPathStatuses,
  pathItemId,
} from "../src/domain/course/index.ts";
import { DEVICE_SPECS } from "../src/domain/devices.ts";

const lessons = PATH_ITEMS.flatMap((item) => (item.kind === "lesson" ? [item.lesson] : []));

test("every path item has a unique id", () => {
  const ids = PATH_ITEMS.map(pathItemId);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(COURSE.every((unit) => unit.items.length > 0));
});

for (const lesson of lessons) {
  test(`lesson "${lesson.id}" has valid questions`, () => {
    assert.ok(lesson.questions.length > 0);
    for (const question of lesson.questions) {
      assert.ok(question.explain.length > 0);
      if (question.type === "choice") {
        const ids = question.choices.map(({ id }) => id);
        assert.equal(new Set(ids).size, ids.length, question.prompt);
        assert.ok(ids.includes(question.answer), question.prompt);
        assert.ok(question.choices.every(({ text, symbol }) => text || symbol));
        if (question.circuit) {
          const deviceIds = new Set(question.circuit.devices.map(({ id }) => id));
          for (const rung of question.circuit.rungs ?? []) {
            for (const segment of rung.segments) {
              const elements =
                segment.type === "parallel" ? segment.branches.flat() : [segment];
              for (const element of elements) assert.ok(deviceIds.has(element.ref));
            }
          }
        }
      } else {
        const pins = DEVICE_SPECS[question.device].terminals.map(({ pin }) => pin);
        for (const pin of question.answer) assert.ok(pins.includes(pin), question.prompt);
      }
    }
  });
}

test("checks choice and terminal answers", () => {
  const [choice] = findLesson("lesson-buttons").questions;
  assert.equal(checkAnswer(choice, ["no"]), true);
  assert.equal(checkAnswer(choice, ["nc"]), false);
  assert.equal(checkAnswer(choice, []), false);

  const [terminal] = findLesson("lesson-mc").questions;
  assert.equal(checkAnswer(terminal, ["A2", "A1"]), true);
  assert.equal(checkAnswer(terminal, ["A1"]), false);
  assert.equal(checkAnswer(terminal, ["A1", "A2", "13"]), false);
});

test("opens only the first unfinished path item", () => {
  const [first, second, third] = PATH_ITEMS.map(pathItemId);

  let statuses = getPathStatuses([]);
  assert.equal(statuses.get(first), "current");
  assert.equal(statuses.get(second), "locked");

  statuses = getPathStatuses([first]);
  assert.equal(statuses.get(first), "done");
  assert.equal(statuses.get(second), "current");
  assert.equal(statuses.get(third), "locked");
});

test("every wiring problem appears somewhere on the learning path", async () => {
  const { PROBLEMS } = await import("../src/domain/problems/index.ts");
  const onPath = new Set(
    PATH_ITEMS.flatMap((item) => (item.kind === "practice" ? [item.problemId] : [])),
  );
  for (const problem of PROBLEMS) assert.ok(onPath.has(problem.id), problem.id);
});

test("shuffled choices keep every choice and spread out the answer position", async () => {
  const { shuffleChoices } = await import("../src/domain/course/shuffle.ts");
  const choiceQuestions = lessons.flatMap(({ questions }) =>
    questions.filter((question) => question.type === "choice"),
  );
  let answerFirst = 0;
  for (const question of choiceQuestions) {
    const shuffled = shuffleChoices(question.choices, question.prompt);
    assert.deepEqual(
      shuffled.map(({ id }) => id).sort(),
      question.choices.map(({ id }) => id).sort(),
    );
    // 같은 문제는 늘 같은 순서 (서버 · 브라우저 화면 일치)
    assert.deepEqual(shuffleChoices(question.choices, question.prompt), shuffled);
    if (shuffled[0].id === question.answer) answerFirst += 1;
  }
  assert.ok(answerFirst <= choiceQuestions.length / 2, `정답이 첫 번째인 문제 ${answerFirst}개`);
});
