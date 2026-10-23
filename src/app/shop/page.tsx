import type { Metadata } from "next";
import ShopView from "@/features/shop/ShopView";

export const metadata: Metadata = {
  title: "상점 · 전기기능사 실기 결선 연습",
};

export default function ShopPage() {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-6 px-4 py-6 lg:max-w-5xl">
      <div>
        <h1 className="text-3xl">상점</h1>
        <p className="mt-1 text-slate-600">
          공부해서 모은 ⚡로 찌릿이를 꾸미고, 전선 색도 바꿔 봐요.
        </p>
      </div>
      <ShopView />
    </main>
  );
}
