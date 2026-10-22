"use client";

import type { Choice } from "../../domain/course/types.ts";
import SymbolIcon from "./SymbolIcon";

interface ChoiceListProps {
  choices: Choice[];
  selected: string | null;
  // 채점 뒤에는 정답을 알려 주고 더 고를 수 없다.
  revealAnswer: string | null;
  onSelect: (id: string) => void;
}

export default function ChoiceList({
  choices,
  selected,
  revealAnswer,
  onSelect,
}: ChoiceListProps) {
  const hasSymbols = choices.some(({ symbol }) => symbol);

  const style = (id: string): string => {
    if (revealAnswer !== null) {
      if (id === revealAnswer) return "border-green-500 bg-green-50 text-green-800";
      if (id === selected) return "border-red-400 bg-red-50 text-red-800";
      return "border-slate-200 text-slate-400";
    }
    return id === selected
      ? "border-blue-500 bg-blue-50 text-blue-800"
      : "border-slate-200 hover:bg-slate-50";
  };

  return (
    <ul className={hasSymbols ? "grid grid-cols-3 gap-3" : "space-y-3"} role="radiogroup">
      {choices.map((choice, index) => (
        <li key={choice.id}>
          <button
            type="button"
            role="radio"
            aria-checked={choice.id === selected}
            disabled={revealAnswer !== null}
            onClick={() => onSelect(choice.id)}
            className={`flex w-full items-center gap-3 rounded-2xl border-2 border-b-4 p-4 text-left font-bold transition active:translate-y-0.5 active:border-b-2 ${
              hasSymbols ? "flex-col justify-center" : ""
            } ${style(choice.id)}`}
          >
            {!hasSymbols && (
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border-2 border-current text-xs opacity-60">
                {index + 1}
              </span>
            )}
            {choice.symbol && <SymbolIcon element={choice.symbol} />}
            {choice.text && <span>{choice.text}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}
