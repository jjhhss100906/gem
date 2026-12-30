"use client";

import { useEffect, useMemo, useState } from "react";
import { PRACTICE_XP } from "../../domain/course/index.ts";
import { gradeWiring } from "../../domain/grading.ts";
import { getNextHint, getWiringProgress, type Hint } from "../../domain/hint.ts";
import { describeTerminal } from "../../domain/labels.ts";
import type { Problem, TerminalRef, Wire } from "../../domain/types.ts";
import ExamPanel from "./ExamPanel";
import PoweredBoard from "./PoweredBoard";
import ResultPanel from "./ResultPanel";
import { useProgress } from "../progress/useProgress";
import { useIsNarrow } from "../shell/useIsNarrow";
import { reflowDevices } from "./geometry.ts";
import { useWiring } from "./useWiring";
import WiringBoard, { type TerminalHighlights } from "./WiringBoard";

const EMPTY_HIGHLIGHTS: TerminalHighlights = {
  missing: new Set(),
  short: new Set(),
  hint: new Set(),
};

export default function PracticeView({ problem }: { problem: Problem }) {
  const wiring = useWiring(problem.id);
  const { complete, isCompleted, markPractice } = useProgress();
  // 전원을 넣고 시험하는 중인지. 켜져 있는 동안에는 전선을 고칠 수 없다.
  const [powerOn, setPowerOn] = useState(false);
  // 휴대폰에서는 기구를 2열로 다시 놓아 단자를 누르기 쉽게 한다.
  const isNarrow = useIsNarrow();
  const boardProblem = useMemo(
    () => (isNarrow ? reflowDevices(problem, 2) : problem),
    [isNarrow, problem],
  );
  // 채점한 시점의 결선. 결선이 바뀌면 이전 결과는 숨긴다.
  const [gradedWires, setGradedWires] = useState<readonly Wire[] | null>(null);
  const isGraded = gradedWires !== null && gradedWires === wiring.wires;
  // 따라 하기: 다음에 이을 단자를 처음부터 계속 알려 준다. 입문 · 기본 문제는 켜고 시작한다.
  const [guided, setGuided] = useState(problem.level <= 2);
  // 힌트를 요청한 시점의 결선. 결선이 바뀌면 힌트를 숨긴다.
  const [hintWires, setHintWires] = useState<readonly Wire[] | null>(null);
  const hint = useMemo(
    () =>
      guided || (hintWires !== null && hintWires === wiring.wires)
        ? getNextHint(problem, wiring.wires)
        : null,
    [guided, hintWires, problem, wiring.wires],
  );
  const wiringProgress = useMemo(
    () => getWiringProgress(problem, wiring.wires),
    [problem, wiring.wires],
  );

  const { cancelPending } = wiring;
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") cancelPending();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cancelPending]);

  const result = useMemo(
    () => (isGraded ? gradeWiring(problem, wiring.wires) : null),
    [isGraded, problem, wiring.wires],
  );

  const highlights: TerminalHighlights = useMemo(() => {
    const hinted = new Set<TerminalRef>(hintTerminals(hint));
    if (!result) return { ...EMPTY_HIGHLIGHTS, hint: hinted };
    return {
      missing: new Set<TerminalRef>(
        result.missing.flatMap(({ fragments }) => fragments.flat()),
      ),
      short: new Set<TerminalRef>(result.shorts.flatMap(({ terminals }) => terminals)),
      hint: hinted,
    };
  }, [result, hint]);

  const handleReset = () => {
    if (wiring.wires.length === 0) return;
    if (window.confirm("모든 전선을 지울까요?")) wiring.reset();
  };

  // 연습 모드(힌트 · 전원 시험 가능)와 실전 모드(시험처럼 시간 제한)
  const [mode, setMode] = useState<"practice" | "exam">("practice");
  const modeSwitch = (
    <div className="inline-flex rounded-2xl border-2 border-slate-200 bg-slate-100 p-1" role="tablist">
      {(
        [
          ["practice", "🛠 연습 모드"],
          ["exam", "🎯 실전 모드"],
        ] as const
      ).map(([value, label]) => (
        <button
          key={value}
          type="button"
          role="tab"
          aria-selected={mode === value}
          onClick={() => {
            setMode(value);
            setPowerOn(false);
            wiring.cancelPending();
          }}
          className={`rounded-xl px-4 py-2 text-sm font-extrabold transition ${
            mode === value ? "bg-white text-slate-900 shadow" : "text-slate-500 hover:text-slate-700"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );

  if (mode === "exam") {
    return (
      <div className="space-y-4">
        {modeSwitch}
        <ExamPanel problem={problem} boardProblem={boardProblem} />
      </div>
    );
  }

  const powerButton = (
    <button
      type="button"
      onClick={() => {
        setPowerOn((on) => !on);
        wiring.cancelPending();
      }}
      aria-pressed={powerOn}
      className={`rounded-xl border-2 border-b-4 px-4 py-2 text-sm font-bold transition active:translate-y-0.5 active:border-b-2 ${
        powerOn
          ? "border-red-700 bg-red-500 text-white"
          : "border-amber-500 bg-amber-300 text-amber-950 hover:bg-amber-200"
      }`}
    >
      {powerOn ? "⏻ 전원 끄기" : "🔌 전원 넣고 시험하기"}
    </button>
  );

  if (powerOn) {
    return (
      <div className="space-y-4">
        {modeSwitch}
        <div className="flex flex-wrap items-center gap-2">
          {powerButton}
          <span className="text-sm text-slate-600">
            전원이 켜져 있는 동안에는 전선을 고칠 수 없어요.
          </span>
        </div>
        <PoweredBoard problem={boardProblem} wires={wiring.wires} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {modeSwitch}
      <div className="flex flex-wrap items-center gap-2">
        {powerButton}
        <button
          type="button"
          onClick={() => {
            setGradedWires(wiring.wires);
            const isCorrect = gradeWiring(problem, wiring.wires).isCorrect;
            // 틀리면 오답 노트에 남기고, 맞히면 지운다.
            markPractice(problem.id, isCorrect);
            // 같은 정답을 여러 번 채점해 XP를 쌓지 않도록 처음 맞혔을 때만 준다.
            if (!isCompleted(problem.id) && isCorrect) complete(problem.id, PRACTICE_XP);
          }}
          className="rounded-xl border-b-4 border-blue-700 bg-blue-500 px-4 py-2 text-sm font-bold text-white hover:bg-blue-600 transition active:translate-y-0.5 active:border-b-2"
        >
          채점하기
        </button>
        <button
          type="button"
          onClick={() => setGuided((on) => !on)}
          aria-pressed={guided}
          className={`rounded-xl border-2 border-b-4 px-4 py-2 text-sm font-bold transition active:translate-y-0.5 active:border-b-2 ${
            guided
              ? "border-purple-700 bg-purple-500 text-white"
              : "border-purple-300 bg-white text-purple-700 hover:bg-purple-50"
          }`}
        >
          🧭 따라 하기 {guided ? "켜짐" : "꺼짐"}
        </button>
        {!guided && (
          <button
            type="button"
            onClick={() => setHintWires(wiring.wires)}
            className="rounded-xl border-2 border-b-4 border-purple-300 bg-purple-50 px-4 py-2 text-sm font-bold text-purple-800 hover:bg-purple-100 transition active:translate-y-0.5 active:border-b-2"
          >
            힌트 보기
          </button>
        )}
        <button
          type="button"
          onClick={wiring.undo}
          disabled={wiring.wires.length === 0}
          className="rounded-xl border-2 border-b-4 border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition active:translate-y-0.5 active:border-b-2"
        >
          되돌리기
        </button>
        <button
          type="button"
          onClick={handleReset}
          disabled={wiring.wires.length === 0}
          className="rounded-xl border-2 border-b-4 border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition active:translate-y-0.5 active:border-b-2"
        >
          전체 지우기
        </button>
        <span className="ml-auto text-sm text-slate-500">
          전선 {wiring.wires.length}개
        </span>
      </div>

      <p className="min-h-5 text-sm text-slate-600" aria-live="polite">
        {wiring.pending
          ? `${describeTerminal(problem, wiring.pending)} 선택했어요 · 이을 단자를 클릭하세요 (Esc로 취소)`
          : "단자 두 개를 차례로 클릭하면 전선이 이어져요. 전선을 클릭하면 지워져요."}
      </p>

      {guided && hint ? (
        <div className="space-y-2 rounded-2xl border-2 border-purple-200 bg-purple-50 p-4" role="status">
          <div className="flex items-center justify-between text-sm font-bold text-purple-800">
            <span>🧭 따라 하기</span>
            <span>
              전선 {wiringProgress.done} / {wiringProgress.total}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-purple-100">
            <div
              className="h-full rounded-full bg-purple-500 transition-all"
              style={{ width: `${(wiringProgress.done / wiringProgress.total) * 100}%` }}
            />
          </div>
          <p className="text-[15px] font-medium text-purple-950">{describeHint(problem, hint)}</p>
        </div>
      ) : (
        hint && (
          <p className="rounded-lg bg-purple-50 px-4 py-3 text-sm text-purple-900" role="status">
            {describeHint(problem, hint)}
          </p>
        )
      )}

      <WiringBoard
        problem={boardProblem}
        wires={wiring.wires}
        pending={wiring.pending}
        highlights={highlights}
        onTerminalClick={wiring.selectTerminal}
        onWireClick={wiring.deleteWire}
      />

      {result && <ResultPanel problem={problem} result={result} canShowHint={!guided} />}
    </div>
  );
}

const hintTerminals = (hint: Hint | null): TerminalRef[] => {
  if (hint?.type === "connect") return [hint.from, hint.to];
  if (hint?.type === "remove") return [...hint.wire];
  return [];
};

function describeHint(problem: Problem, hint: Hint): string {
  switch (hint.type) {
    case "connect":
      return `👉 보라색 단자 두 개를 차례로 눌러요: [${describeTerminal(problem, hint.from)}] → [${describeTerminal(problem, hint.to)}]`;
    case "remove":
      return `💡 ${describeTerminal(problem, hint.wire[0])} - ${describeTerminal(problem, hint.wire[1])} 전선은 잘못 이어졌어요. 그 전선을 클릭해서 지워 보세요.`;
    case "done":
      return "🎉 필요한 전선을 모두 이었어요! 채점하기를 눌러 확인해 보세요.";
  }
}
