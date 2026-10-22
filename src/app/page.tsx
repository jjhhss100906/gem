import Link from "next/link";
import { LEVEL_LABELS } from "@/domain/labels.ts";
import { PROBLEMS } from "@/domain/problems/index.ts";
import type { ProblemLevel } from "@/domain/types.ts";

const LEVELS: ProblemLevel[] = [1, 2, 3];

const LEARN_STEPS = [
  {
    href: "/learn/devices",
    step: 1,
    title: "기구 알아보기",
    text: "MC, EOCR, 타이머, 버튼, 램프가 각각 무슨 일을 하고 단자 번호가 무슨 뜻인지 알아봐요.",
  },
  {
    href: "/learn/ladder",
    step: 2,
    title: "회로도 읽는 법",
    text: "a접점 · b접점 · 코일 · 자기유지를 버튼을 직접 눌러 보며 익혀요.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <p className="text-sm font-medium text-blue-600">전기기능사 실기</p>
      <h1 className="mt-1 text-3xl font-bold">결선, 처음부터 쉽게</h1>
      <p className="mt-2 text-slate-600">
        필기를 아직 몰라도 괜찮아요. 아래 순서대로 따라오면 회로도를 보고 제어판에
        전선을 이을 수 있게 돼요. 연습한 결선은 이 브라우저에 자동 저장돼요.
      </p>

      <ol className="mt-8 space-y-3">
        {LEARN_STEPS.map(({ href, step, title, text }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-400 hover:shadow"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                {step}
              </span>
              <span>
                <span className="block font-semibold">{title}</span>
                <span className="mt-1 block text-sm text-slate-600">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <section className="mt-10">
        <h2 className="flex items-center gap-3 text-xl font-bold">
          <span className="flex size-9 items-center justify-center rounded-full bg-blue-600 text-base text-white">
            3
          </span>
          문제 풀기
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          입문 문제부터 차례로 풀어 보세요. 막히면 문제 화면의 힌트 보기를 누르면 돼요.
        </p>

        {LEVELS.map((level) => {
          const problems = PROBLEMS.filter((problem) => problem.level === level);
          if (problems.length === 0) return null;
          return (
            <div key={level} className="mt-6">
              <h3 className="text-sm font-semibold text-slate-500">
                {LEVEL_LABELS[level]}
              </h3>
              <ul className="mt-2 space-y-3">
                {problems.map((problem) => (
                  <li key={problem.id}>
                    <Link
                      href={`/practice/${problem.id}`}
                      className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-400 hover:shadow"
                    >
                      <p className="font-semibold">
                        {PROBLEMS.indexOf(problem) + 1}. {problem.title}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">{problem.description}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>
    </main>
  );
}
