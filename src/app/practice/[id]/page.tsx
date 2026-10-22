import Link from "next/link";
import { notFound } from "next/navigation";
import { DEVICE_SPECS } from "@/domain/devices.ts";
import { LEVEL_LABELS } from "@/domain/labels.ts";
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
  const kinds = [...new Set(problem.devices.map(({ kind }) => kind))];

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div>
        <Link href="/" className="text-sm text-blue-600 hover:underline">
          ← 문제 목록
        </Link>
        <p className="mt-3 text-sm font-medium text-blue-600">
          {LEVEL_LABELS[problem.level]} 문제
        </p>
        <h1 className="mt-1 text-2xl font-bold">{problem.title}</h1>
        <p className="mt-1 text-slate-600">{problem.description}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-500">나오는 기구:</span>
          {kinds.map((kind) => (
            <Link
              key={kind}
              href={`/learn/devices#${kind}`}
              className="rounded-full border border-slate-300 bg-white px-3 py-0.5 hover:border-blue-400 hover:text-blue-700"
            >
              {DEVICE_SPECS[kind].name}
            </Link>
          ))}
        </div>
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
