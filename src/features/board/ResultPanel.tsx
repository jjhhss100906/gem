import type { GradeResult } from "../../domain/grading.ts";
import { MAX_WIRES_PER_TERMINAL } from "../../domain/grading.ts";
import { describeTerminal } from "../../domain/labels.ts";
import type { Problem, TerminalRef } from "../../domain/types.ts";

interface ResultPanelProps {
  problem: Problem;
  result: GradeResult;
}

export default function ResultPanel({ problem, result }: ResultPanelProps) {
  const names = (terminals: TerminalRef[]) =>
    terminals.map((terminal) => describeTerminal(problem, terminal)).join(", ");

  if (result.isCorrect) {
    return (
      <section className="rounded-xl border border-green-200 bg-green-50 p-4 text-green-800">
        <p className="font-semibold">정답입니다!</p>
        <p className="mt-1 text-sm">모든 단자가 회로도대로 연결되었습니다.</p>
        {result.overloadedTerminals.length > 0 && (
          <OverloadWarning problem={problem} result={result} />
        )}
      </section>
    );
  }

  return (
    <section className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900">
      <div>
        <p className="font-semibold">아직 틀린 결선이 있습니다.</p>
        <p className="mt-1 text-sm">
          빠진 연결 {result.missing.length}곳 · 잘못된 연결 {result.shorts.length}곳
          {result.invalidWires.length > 0 &&
            ` · 알 수 없는 단자 전선 ${result.invalidWires.length}개`}
        </p>
        <p className="mt-1 text-xs text-red-700">
          제어판에서 주황색은 빠진 연결, 빨간색은 잘못 연결된 단자입니다.
        </p>
      </div>

      <details className="rounded-lg bg-white/70 p-3 text-sm">
        <summary className="cursor-pointer font-medium">
          어디가 틀렸는지 자세히 보기
        </summary>
        <ul className="mt-2 space-y-2">
          {result.missing.map(({ netIndex, fragments }) => (
            <li key={`missing-${netIndex}`}>
              <span className="font-medium text-orange-700">빠진 연결</span>:{" "}
              {fragments.map((fragment) => `[${names(fragment)}]`).join(" ↔ ")}가
              서로 이어져야 합니다.
            </li>
          ))}
          {result.shorts.map(({ terminals }) => (
            <li key={`short-${terminals.join()}`}>
              <span className="font-medium text-red-700">잘못된 연결</span>: [
              {names(terminals)}]에 서로 다른 점이 함께 연결되었습니다.
            </li>
          ))}
        </ul>
      </details>

      {result.overloadedTerminals.length > 0 && (
        <OverloadWarning problem={problem} result={result} />
      )}
    </section>
  );
}

function OverloadWarning({ problem, result }: ResultPanelProps) {
  return (
    <p className="mt-2 rounded-lg bg-amber-100 px-3 py-2 text-xs text-amber-900">
      한 단자에 전선이 {MAX_WIRES_PER_TERMINAL}가닥을 넘으면 실기에서 감점될 수
      있습니다:{" "}
      {result.overloadedTerminals
        .map(
          ({ terminal, wireCount }) =>
            `${describeTerminal(problem, terminal)}(${wireCount}가닥)`,
        )
        .join(", ")}
    </p>
  );
}
