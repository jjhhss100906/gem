import type { GradeResult } from "../../domain/grading.ts";
import { MAX_WIRES_PER_TERMINAL } from "../../domain/grading.ts";
import { describeTerminal } from "../../domain/labels.ts";
import type { Problem, TerminalRef } from "../../domain/types.ts";

interface ResultPanelProps {
  problem: Problem;
  result: GradeResult;
  // 힌트 보기 버튼이 있는 화면에서만 안내 문구에 넣는다.
  canShowHint?: boolean;
}

export default function ResultPanel({ problem, result, canShowHint }: ResultPanelProps) {
  const names = (terminals: TerminalRef[]) =>
    terminals.map((terminal) => describeTerminal(problem, terminal)).join(", ");

  if (result.isCorrect) {
    return (
      <section className="rounded-xl border border-green-200 bg-green-50 p-4 text-green-800">
        <p className="font-semibold">🎉 정답이에요!</p>
        <p className="mt-1 text-sm">회로도대로 전부 잘 이었어요. 다음 문제에도 도전해 보세요.</p>
        {result.overloadedTerminals.length > 0 && (
          <OverloadWarning problem={problem} result={result} />
        )}
      </section>
    );
  }

  return (
    <section className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900">
      <div>
        <p className="font-semibold">아직 고칠 곳이 있어요.</p>
        <p className="mt-1 text-sm">
          아직 안 이은 곳 {result.missing.length}곳 · 잘못 이은 곳 {result.shorts.length}곳
          {result.invalidWires.length > 0 &&
            ` · 알 수 없는 단자 전선 ${result.invalidWires.length}개`}
        </p>
        <p className="mt-1 text-xs text-red-700">
          제어판에서 주황색 단자는 더 이어야 하는 곳, 빨간색 단자는 잘못 이은 곳이에요.
          {canShowHint && " 어려우면 힌트 보기를 눌러 보세요."}
        </p>
      </div>

      <details className="rounded-lg bg-white/70 p-3 text-sm">
        <summary className="cursor-pointer font-medium">
          어디가 틀렸는지 자세히 보기
        </summary>
        <ul className="mt-2 space-y-2">
          {result.missing.map(({ netIndex, fragments }) => (
            <li key={`missing-${netIndex}`}>
              <span className="font-medium text-orange-700">더 이어야 해요</span>:{" "}
              {fragments.map((fragment) => `[${names(fragment)}]`).join(" ↔ ")}
            </li>
          ))}
          {result.shorts.map(({ terminals }) => (
            <li key={`short-${terminals.join()}`}>
              <span className="font-medium text-red-700">잘못 이었어요</span>: [
              {names(terminals)}]는 서로 이어지면 안 되는 단자가 섞여 있어요.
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
      있어요:{" "}
      {result.overloadedTerminals
        .map(
          ({ terminal, wireCount }) =>
            `${describeTerminal(problem, terminal)}(${wireCount}가닥)`,
        )
        .join(", ")}
    </p>
  );
}
