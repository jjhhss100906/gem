"use client";

import Link from "next/link";
import { LEVEL_LABELS } from "../../domain/labels.ts";
import { PROBLEMS } from "../../domain/problems/index.ts";
import type { ProblemLevel } from "../../domain/types.ts";
import { useProgress } from "../progress/useProgress";

const LEVELS: ProblemLevel[] = [1, 2, 3];

export default function ProblemList() {
  const { isCompleted } = useProgress();

  return (
    <div className="space-y-6">
      {LEVELS.map((level) => {
        const problems = PROBLEMS.filter((problem) => problem.level === level);
        if (problems.length === 0) return null;
        return (
          <section key={level}>
            <h2 className="text-sm font-extrabold text-slate-400">{LEVEL_LABELS[level]}</h2>
            <ul className="mt-2 space-y-3">
              {problems.map((problem) => {
                const done = isCompleted(problem.id);
                return (
                  <li key={problem.id}>
                    <Link
                      href={`/practice/${problem.id}`}
                      className="flex items-start gap-3 rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-4 transition hover:border-blue-300 active:translate-y-0.5 active:border-b-2"
                    >
                      <span
                        className={`flex size-10 shrink-0 items-center justify-center rounded-full text-lg font-extrabold ${
                          done ? "bg-green-500 text-white" : "bg-slate-100 text-slate-500"
                        }`}
                        aria-label={done ? "완료" : undefined}
                      >
                        {done ? "✓" : PROBLEMS.indexOf(problem) + 1}
                      </span>
                      <span>
                        <span className="block font-bold">{problem.title}</span>
                        <span className="mt-1 block text-sm text-slate-600">
                          {problem.description}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
