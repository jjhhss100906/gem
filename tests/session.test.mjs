import assert from "node:assert/strict";
import test from "node:test";
import {
  advance,
  currentQuestion,
  isFinished,
  recordAnswer,
  sessionProgress,
  startSession,
} from "../src/domain/course/session.ts";

const answer = (session, isCorrect) => advance(recordAnswer(session, isCorrect));

test("goes through questions in order when all answers are correct", () => {
  let session = startSession(2);
  assert.equal(currentQuestion(session), 0);
  session = answer(session, true);
  assert.equal(currentQuestion(session), 1);
  assert.equal(sessionProgress(session), 0.5);
  session = answer(session, true);
  assert.equal(isFinished(session), true);
  assert.equal(session.mistakes, 0);
});

test("asks a wrong question once more at the end", () => {
  let session = startSession(2);
  session = answer(session, false);
  session = answer(session, true);
  assert.equal(isFinished(session), false);
  assert.equal(currentQuestion(session), 0);

  // 다시 틀려도 더 늘어나지 않는다.
  session = answer(session, false);
  assert.equal(isFinished(session), true);
  assert.equal(session.mistakes, 2);
});
