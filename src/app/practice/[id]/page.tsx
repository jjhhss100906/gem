import Link from "next/link";
import { notFound } from "next/navigation";
import { findProblem, PROBLEMS } from "@/domain/problems/index.ts";
import PracticeView from "@/features/board/PracticeView";
import LadderSimulator from "@/features/ladder/LadderSimulator";

export function generateStaticParams() {
  return PROBLEMS.map((problem) => ({ id: problem.id }));
}

export default async function PracticePage({
  params,
}: PageProps<"/practice/[id]">) {
  const { id } = await params;
  const problem = findProblem(id);
  if (!problem) notFound();

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div>
        <Link href="/" className="text-sm text-blue-600 hover:underline">
          ← 문제 목록
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{problem.title}</h1>
        <p className="mt-1 text-slate-600">{problem.description}</p>
      </div>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">회로도 · 동작 체험</h2>
        <p className="text-sm text-slate-600">
          결선하기 전에 버튼을 눌러 보며 회로가 어떻게 움직이는지 먼저 확인해 보세요.
        </p>
        <div className="max-w-3xl">
          <LadderSimulator
            rungs={problem.ladder}
            devices={problem.devices}
            label={`${problem.title} 회로도`}
          />
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">제어판 결선</h2>
        <PracticeView problem={problem} />
      </section>
    </main>
  );
}
