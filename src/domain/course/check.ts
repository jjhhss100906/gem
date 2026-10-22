import type { Question } from "./types.ts";

// response: 객관식은 고른 보기 ID 하나, 단자 고르기는 고른 핀 목록
export function checkAnswer(question: Question, response: readonly string[]): boolean {
  if (question.type === "choice") {
    return response.length === 1 && response[0] === question.answer;
  }
  const picked = new Set(response);
  return (
    picked.size === question.answer.length &&
    question.answer.every((pin) => picked.has(pin))
  );
}
