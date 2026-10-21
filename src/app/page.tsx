import Link from "next/link";
import { PROBLEMS } from "@/domain/problems/index.ts";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <p className="text-sm font-medium text-blue-600">전기기능사 실기</p>
      <h1 className="mt-1 text-3xl font-bold">결선 연습</h1>
      <p className="mt-2 text-slate-600">
        회로도를 보고 제어판 기구의 단자를 연결한 뒤 채점해 보세요. 진행 상황은
        이 브라우저에 자동 저장됩니다.
      </p>

      <ul className="mt-8 space-y-3">
        {PROBLEMS.map((problem) => (
          <li key={problem.id}>
            <Link
              href={`/practice/${problem.id}`}
              className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-400 hover:shadow"
            >
              <p className="font-semibold">{problem.title}</p>
              <p className="mt-1 text-sm text-slate-600">{problem.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
