"use client";

import { useEffect, useRef, useState } from "react";
import { PRACTICE_XP } from "../../domain/course/index.ts";
import { examTimeLimit, formatSeconds } from "../../domain/exam.ts";
import { gradeWiring, type GradeResult } from "../../domain/grading.ts";
import type { Problem, TerminalRef } from "../../domain/types.ts";
import { useProgress } from "../progress/useProgress";
import MyMascot from "../shell/MyMascot";
import ResultPanel from "./ResultPanel";
import { useWiring } from "./useWiring";
import WiringBoard, { type TerminalHighlights } from "./WiringBoard";

const NO_HINTS: TerminalHighlights = { missing: new Set(), short: new Set(), hint: new Set() };

type Phase =
  | { kind: "ready" }
  | { kind: "running"; startedAt: number }
  | { kind: "done"; seconds: number; result: GradeResult; passed: boolean };

// 실전 모드: 힌트 · 따라 하기 · 전원 시험 없이 제한 시간 안에 회로도만 보고 잇는다.
// 연습 모드와 결선이 섞이지 않도록 따로 저장한다.
export default function ExamPanel({
  problem,
  boardProblem,
}: {
  problem: Problem;
  // 화면 폭에 맞춰 기구를 다시 배치한 문제 (채점은 원래 문제로)
  boardProblem: Problem;
}) {
  const wiring = useWiring(`${problem.id}:exam`);
  const { progress, complete, markExamPass, markPractice } = useProgress();
  const [phase, setPhase] = useState<Phase>({ kind: "ready" });
  const [now, setNow] = useState(0);
  const limit = examTimeLimit(problem);
  const best = progress.exams[problem.id];

  const elapsed = phase.kind === "running" ? Math.max(0, (now - phase.startedAt) / 1000) : 0;

  const start = () => {
    wiring.reset();
    const startedAt = Date.now();
    setNow(startedAt);
    setPhase({ kind: "running", startedAt });
  };

  const { wires } = wiring;
  const submit = () => {
    if (phase.kind !== "running") return;
    const seconds = Math.min(limit, Math.round((Date.now() - phase.startedAt) / 1000));
    const result = gradeWiring(problem, wires);
    const passed = result.isCorrect && seconds < limit;
    markPractice(problem.id, result.isCorrect);
    if (passed) {
      markExamPass(problem.id, seconds);
      complete(problem.id, PRACTICE_XP);
    }
    setPhase({ kind: "done", seconds, result, passed });
  };

  // 타이머 콜백이 늘 최신 결선으로 제출하도록 ref로 들고 있는다.
  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  });

  // 시계를 돌리고, 시간이 다 되면 저절로 제출한다.
  const startedAt = phase.kind === "running" ? phase.startedAt : null;
  useEffect(() => {
    if (startedAt === null) return;
    const handle = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current - startedAt >= limit * 1000) submitRef.current();
    }, 250);
    return () => window.clearInterval(handle);
  }, [startedAt, limit]);

  if (phase.kind === "ready") {
    return (
      <section className="space-y-4 rounded-3xl border-2 border-slate-800 bg-slate-900 p-6 text-white">
        <h3 className="text-2xl">🎯 실전 모드</h3>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-200">
          <li>힌트 · 따라 하기 · 전원 시험 없이 회로도만 보고 이어요.</li>
          <li>
            제한 시간은 <strong className="text-amber-300">{formatSeconds(limit)}</strong>이에요.
            시간이 다 되면 저절로 제출돼요.
          </li>
          <li>정답이고 시간 안에 끝내면 합격이에요.</li>
        </ul>
        {best && (
          <p className="text-sm text-emerald-300">
            🏅 최고 기록 {formatSeconds(best.bestSeconds)} · 합격 {best.passes}번
          </p>
        )}
        <button
          type="button"
          onClick={start}
          className="w-full rounded-2xl border-b-4 border-amber-600 bg-amber-400 py-3 text-lg font-extrabold text-amber-950 transition active:translate-y-0.5 active:border-b-2"
        >
          시작하기
        </button>
      </section>
    );
  }

  if (phase.kind === "done") {
    const highlights: TerminalHighlights = {
      missing: new Set<TerminalRef>(phase.result.missing.flatMap(({ fragments }) => fragments.flat())),
      short: new Set<TerminalRef>(phase.result.shorts.flatMap(({ terminals }) => terminals)),
      hint: new Set(),
    };
    const overTime = phase.result.isCorrect && !phase.passed;
    return (
      <div className="space-y-4">
        <section
          className={`flex items-center gap-4 rounded-3xl border-2 p-5 ${
            phase.passed ? "border-green-300 bg-green-50" : "border-red-300 bg-red-50"
          }`}
        >
          <MyMascot mood={phase.passed ? "cheer" : "sad"} className="size-20 shrink-0" />
          <div className="flex-1">
            <p className={`font-display text-3xl ${phase.passed ? "text-green-700" : "text-red-700"}`}>
              {phase.passed ? "합격!" : "불합격"}
            </p>
            <p className="text-sm text-slate-700">
              걸린 시간 {formatSeconds(phase.seconds)} / 제한 {formatSeconds(limit)}
              {overTime && " · 결선은 맞았지만 시간을 넘겼어요"}
            </p>
          </div>
          <button
            type="button"
            onClick={start}
            className="rounded-xl border-b-4 border-slate-900 bg-slate-800 px-4 py-2 text-sm font-extrabold text-white"
          >
            다시 도전
          </button>
        </section>
        {!phase.result.isCorrect && <ResultPanel problem={problem} result={phase.result} />}
        <WiringBoard
          problem={boardProblem}
          wires={wires}
          pending={null}
          highlights={highlights}
          onTerminalClick={() => {}}
          onWireClick={() => {}}
        />
      </div>
    );
  }

  const remaining = limit - elapsed;
  return (
    <div className="space-y-4">
      <div className="sticky top-16 z-10 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-slate-800 bg-slate-900 px-4 py-3 text-white">
        <span
          className={`font-mono text-2xl font-bold ${remaining <= 30 ? "text-red-400" : "text-amber-300"}`}
          aria-live="off"
        >
          ⏱ {formatSeconds(remaining)}
        </span>
        <span className="text-sm text-slate-300">전선 {wires.length}개</span>
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            onClick={wiring.undo}
            disabled={wires.length === 0}
            className="rounded-xl bg-slate-700 px-3 py-2 text-sm font-bold disabled:opacity-40"
          >
            되돌리기
          </button>
          <button
            type="button"
            onClick={submit}
            className="rounded-xl border-b-4 border-green-700 bg-green-500 px-4 py-2 text-sm font-extrabold"
          >
            제출하기
          </button>
        </div>
      </div>
      <WiringBoard
        problem={boardProblem}
        wires={wires}
        pending={wiring.pending}
        highlights={NO_HINTS}
        onTerminalClick={wiring.selectTerminal}
        onWireClick={wiring.deleteWire}
      />
    </div>
  );
}
