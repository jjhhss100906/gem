import type { Metadata } from "next";
import ProblemList from "@/features/practice/ProblemList";
import ReviewShortcut from "@/features/review/ReviewShortcut";

export const metadata: Metadata = {
  title: "결선 연습 · 전기기능사 실기 결선 연습",
};

export default function PracticeListPage() {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-6 px-4 py-6">
      <div>
        <h1 className="text-2xl font-extrabold">결선 연습</h1>
        <p className="mt-1 text-slate-600">
          회로도를 보고 제어판에 직접 전선을 이어 봐요. 맞히면 ✓ 표시와 XP를 받아요.
        </p>
      </div>
      <ReviewShortcut />
      <ProblemList />
    </main>
  );
}
