"use client";

import Link from "next/link";
import { useProgress } from "../progress/useProgress";
import MyMascot from "./MyMascot";

export default function TopBar() {
  const { progress, streak } = useProgress();

  return (
    <header className="sticky top-0 z-20 border-b-2 border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
        <Link href="/" className="font-display flex items-center gap-1 text-xl text-slate-900">
          <MyMascot className="size-9" />
          찌릿 결선
        </Link>
        <div className="flex items-center gap-2 text-sm font-bold">
          <span
            className={`flex items-center gap-1 rounded-full px-3 py-1 ${
              streak > 0 ? "bg-orange-100 text-orange-600" : "bg-slate-100 text-slate-400"
            }`}
            title="연속 학습일"
          >
            <span aria-hidden>🔥</span>
            {streak}
            <span className="sr-only">일 연속 학습</span>
          </span>
          <span
            className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-amber-700"
            title="경험치"
          >
            <span aria-hidden>⚡</span>
            {progress.xp}
            <span className="sr-only">XP</span>
          </span>
        </div>
      </div>
    </header>
  );
}
