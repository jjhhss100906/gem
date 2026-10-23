import { LESSONS_BY_ID } from "./course/index.ts";
import type { Lesson, Question } from "./course/types.ts";
import type { MistakeRecord, Progress } from "./progress.ts";

// 퀴즈 문제 하나를 가리키는 키 ("레슨ID#번호")
export const quizKey = (lessonId: string, index: number): string => `${lessonId}#${index}`;

const bump = (
  records: Record<string, MistakeRecord>,
  key: string,
  today: string,
): Record<string, MistakeRecord> => ({
  ...records,
  [key]: { count: (records[key]?.count ?? 0) + 1, lastDate: today },
});

const without = (records: Record<string, MistakeRecord>, key: string) => {
  if (!(key in records)) return records;
  const next = { ...records };
  delete next[key];
  return next;
};

export function recordQuizMistake(progress: Progress, key: string, today: string): Progress {
  return {
    ...progress,
    mistakes: { ...progress.mistakes, quiz: bump(progress.mistakes.quiz, key, today) },
  };
}

// 오답 노트에서 다시 맞히면 지운다.
export function clearQuizMistake(progress: Progress, key: string): Progress {
  return {
    ...progress,
    mistakes: { ...progress.mistakes, quiz: without(progress.mistakes.quiz, key) },
  };
}

// 결선 채점 결과: 틀리면 기록하고, 맞히면 지운다.
export function recordPracticeResult(
  progress: Progress,
  problemId: string,
  isCorrect: boolean,
  today: string,
): Progress {
  const practice = isCorrect
    ? without(progress.mistakes.practice, problemId)
    : bump(progress.mistakes.practice, problemId, today);
  return { ...progress, mistakes: { ...progress.mistakes, practice } };
}

export interface QuizMistake {
  key: string;
  lesson: Lesson;
  question: Question;
  record: MistakeRecord;
}

// 오답 노트에 보여 줄 퀴즈 문제. 많이 틀린 것부터, 레슨 내용이 바뀌어 없어진 문제는 뺀다.
export function listQuizMistakes(progress: Progress): QuizMistake[] {
  return Object.entries(progress.mistakes.quiz)
    .flatMap(([key, record]) => {
      const [lessonId, index] = key.split("#");
      const lesson = LESSONS_BY_ID.get(lessonId);
      const question = lesson?.questions[Number(index)];
      return lesson && question ? [{ key, lesson, question, record }] : [];
    })
    .sort((a, b) => b.record.count - a.record.count);
}

// 실전 모드 결과 기록: 통과하면 횟수와 가장 빠른 시간을 남긴다.
export function recordExamPass(progress: Progress, problemId: string, seconds: number): Progress {
  const previous = progress.exams[problemId];
  return {
    ...progress,
    exams: {
      ...progress.exams,
      [problemId]: {
        bestSeconds: previous ? Math.min(previous.bestSeconds, seconds) : seconds,
        passes: (previous?.passes ?? 0) + 1,
      },
    },
  };
}
