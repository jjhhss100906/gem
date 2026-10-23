"use client";

import Link from "next/link";
import { listQuizMistakes } from "../../domain/mistakes.ts";
import { useProgress } from "../progress/useProgress";

// 틀린 문제가 있을 때만 보이는 오답 노트 바로가기
export default function ReviewShortcut() {
  const { progress } = useProgress();
  const count =
    listQuizMistakes(progress).length + Object.keys(progress.mistakes.practice).length;
  if (count === 0) return null;

  return (
    <Link
      href="/review"
      className="flex items-center gap-3 rounded-2xl border-2 border-b-4 border-red-200 bg-red-50 p-4 transition hover:border-red-300"
    >
      <span className="text-3xl" aria-hidden>
        📝
      </span>
      <span className="flex-1">
        <span className="block font-bold text-red-800">오답 노트 {count}개</span>
        <span className="text-xs text-red-700">틀린 문제를 다시 풀어서 지워 봐요.</span>
      </span>
      <span className="text-sm font-bold text-red-600">→</span>
    </Link>
  );
}
