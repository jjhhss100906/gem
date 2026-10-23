"use client";

import Link from "next/link";
import { useState } from "react";
import type { Lesson, Question } from "../../domain/course/types.ts";
import { DEVICE_SPECS } from "../../domain/devices.ts";
import { listQuizMistakes } from "../../domain/mistakes.ts";
import { findProblem } from "../../domain/problems/index.ts";
import { useProgress } from "../progress/useProgress";
import LessonPlayer from "../quiz/LessonPlayer";
import MyMascot from "../shell/MyMascot";

// 정답을 글로 보여 준다.
const answerText = (question: Question): string => {
  if (question.type === "terminal") {
    return `${DEVICE_SPECS[question.device].name}: ${question.answer.join(" - ")}`;
  }
  const choice = question.choices.find(({ id }) => id === question.answer);
  return choice?.text || "기호 문제";
};

export default function ReviewView() {
  const { progress } = useProgress();
  const quizMistakes = listQuizMistakes(progress);
  const practiceMistakes = Object.entries(progress.mistakes.practice)
    .flatMap(([id, record]) => {
      const problem = findProblem(id);
      return problem ? [{ problem, record }] : [];
    })
    .sort((a, b) => b.record.count - a.record.count);

  // 다시 풀기를 시작한 순간의 틀린 문제 목록. 푸는 동안 목록이 바뀌어도 그대로 둔다.
  const [session, setSession] = useState<{ lesson: Lesson; keys: string[] } | null>(null);

  if (session) {
    return (
      <div className="fixed inset-0 z-30 overflow-y-auto bg-white">
        <LessonPlayer
          lesson={session.lesson}
          review={{ questionKeys: session.keys, onExit: () => setSession(null) }}
        />
      </div>
    );
  }

  const startQuizReview = () =>
    setSession({
      lesson: {
        id: "review",
        title: "오답 노트",
        icon: "📝",
        questions: quizMistakes.map(({ question }) => question),
      },
      keys: quizMistakes.map(({ key }) => key),
    });

  if (quizMistakes.length === 0 && practiceMistakes.length === 0) {
    return (
      <section className="flex flex-col items-center gap-3 rounded-3xl border-2 border-slate-200 bg-white p-8 text-center">
        <MyMascot mood="cheer" className="size-28" />
        <p className="font-display text-2xl text-slate-800">틀린 문제가 없어요!</p>
        <p className="text-sm text-slate-500">
          레슨이나 결선 연습에서 틀린 문제가 생기면 여기에 모여요.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      {quizMistakes.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl">틀린 퀴즈 {quizMistakes.length}문제</h2>
            <button
              type="button"
              onClick={startQuizReview}
              className="rounded-xl border-b-4 border-green-700 bg-green-500 px-4 py-2 text-sm font-extrabold text-white transition active:translate-y-0.5 active:border-b-2"
            >
              📝 모두 다시 풀기
            </button>
          </div>
          <ul className="space-y-3">
            {quizMistakes.map(({ key, lesson, question, record }) => (
              <li key={key} className="rounded-2xl border-2 border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>
                    {lesson.icon} {lesson.title}
                  </span>
                  <span className="rounded-full bg-red-50 px-2 py-0.5 text-red-600">
                    {record.count}번 틀림
                  </span>
                </div>
                <p className="mt-2 font-bold">{question.prompt}</p>
                <p className="mt-2 rounded-xl bg-green-50 px-3 py-2 text-sm text-green-800">
                  ✅ 정답: {answerText(question)}
                </p>
                <p className="mt-2 text-sm text-slate-600">{question.explain}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {practiceMistakes.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl">아직 못 맞힌 결선 문제 {practiceMistakes.length}개</h2>
          <ul className="space-y-3">
            {practiceMistakes.map(({ problem, record }) => (
              <li key={problem.id}>
                <Link
                  href={`/practice/${problem.id}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-4 transition hover:border-blue-300"
                >
                  <span>
                    <span className="block font-bold">{problem.title}</span>
                    <span className="text-xs text-slate-500">
                      채점에서 {record.count}번 틀렸어요 · 맞히면 목록에서 사라져요
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-bold text-blue-600">다시 풀기 →</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
