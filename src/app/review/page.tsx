import type { Metadata } from "next";
import ReviewView from "@/features/review/ReviewView";

export const metadata: Metadata = {
  title: "오답 노트 · 전기기능사 실기 결선 연습",
};

export default function ReviewPage() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6">
      <div>
        <h1 className="text-3xl">오답 노트</h1>
        <p className="mt-1 text-slate-600">
          틀린 퀴즈와 결선 문제가 모여 있어요. 다시 풀어서 맞히면 목록에서 지워져요.
        </p>
      </div>
      <ReviewView />
    </main>
  );
}
