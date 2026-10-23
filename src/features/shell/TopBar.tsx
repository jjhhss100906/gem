"use client";

import Link from "next/link";
import { useProgress } from "../progress/useProgress";
import MyMascot from "./MyMascot";

export default function TopBar() {
  const { balance, streak } = useProgress();

  return (
    <header className="sticky top-0 z-20 border-b-2 border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-[1400px] items-center justify-between px-4">
        <Link href="/" className="font-display flex items-center gap-1 text-xl text-slate-900">
          <MyMascot className="size-9" />
          찌릿 결선
        </Link>
        {/* 누르면 모은 🔥 · ⚡로 물건을 사는 상점으로 간다. */}
        <Link
          href="/shop"
          className="flex items-center gap-2 text-sm font-bold transition hover:scale-105"
          aria-label={`상점: 연속 학습 ${streak}일, 전기 ${balance}`}
        >
          <span
            className={`flex items-center gap-1 rounded-full px-3 py-1 ${
              streak > 0 ? "bg-orange-100 text-orange-600" : "bg-slate-100 text-slate-400"
            }`}
            title="연속 학습일"
          >
            <span aria-hidden>🔥</span>
            {streak}
          </span>
          <span
            className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-amber-700"
            title="쓸 수 있는 전기"
          >
            <span aria-hidden>⚡</span>
            {balance}
          </span>
          <span className="text-lg" aria-hidden>
            🛍️
          </span>
        </Link>
      </div>
    </header>
  );
}
