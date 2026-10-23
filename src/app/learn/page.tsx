import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "설명서 · 전기기능사 실기 결선 연습",
};

const GUIDES = [
  {
    href: "/learn/devices",
    icon: "🧰",
    title: "기구 알아보기",
    text: "MC, EOCR, 타이머, 버튼, 램프의 역할과 단자 번호를 한눈에 봐요.",
  },
  {
    href: "/review",
    icon: "📝",
    title: "오답 노트",
    text: "틀린 퀴즈와 결선 문제를 모아서 다시 풀어요.",
  },
  {
    href: "/learn/ladder",
    icon: "📐",
    title: "회로도 읽는 법",
    text: "a접점 · b접점 · 코일 · 자기유지를 직접 눌러 보며 익혀요.",
  },
];

export default function LearnIndexPage() {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-6 px-4 py-6">
      <div>
        <h1 className="text-2xl font-extrabold">설명서</h1>
        <p className="mt-1 text-slate-600">
          레슨을 풀다가 헷갈리면 언제든 여기서 다시 찾아봐요.
        </p>
      </div>
      <ul className="space-y-3">
        {GUIDES.map(({ href, icon, title, text }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex items-center gap-4 rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-4 transition hover:border-blue-300 active:translate-y-0.5 active:border-b-2"
            >
              <span className="text-4xl" aria-hidden>
                {icon}
              </span>
              <span>
                <span className="block font-bold">{title}</span>
                <span className="mt-1 block text-sm text-slate-600">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
