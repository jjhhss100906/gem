import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { DEVICE_SPECS } from "@/domain/devices.ts";
import { LEVEL_LABELS } from "@/domain/labels.ts";
import { findProblem, PROBLEMS } from "@/domain/problems/index.ts";
import PracticeView from "@/features/board/PracticeView";
import SchematicSimulator from "@/features/schematic/SchematicSimulator";

export function generateStaticParams() {
  return PROBLEMS.map((problem) => ({ id: problem.id }));
}

export default function PracticePage({ params }: PageProps<"/practice/[id]">) {
  // params를 Suspense 안에서 읽어야 이동할 때 화면 뼈대가 바로 보인다.
  return (
    <Suspense fallback={<p className="px-4 py-8 text-slate-500">문제를 불러오는 중이에요…</p>}>
      <PracticeContent params={params} />
    </Suspense>
  );
}

async function PracticeContent({ params }: { params: PageProps<"/practice/[id]">["params"] }) {
  const { id } = await params;
  const problem = findProblem(id);
  if (!problem) notFound();
  const kinds = [...new Set(problem.devices.map(({ kind }) => kind))];
  // 공개문제처럼 회로도가 넓거나 주회로가 함께 있으면 옆에 나란히 두지 않고 위에 크게 보여 준다.
  const wideSchematic = problem.schematic.width > 12 || problem.main !== undefined;
  const index = PROBLEMS.indexOf(problem);
  const previous = PROBLEMS[index - 1];
  const next = PROBLEMS[index + 1];

  return (
    <main className="mx-auto w-full max-w-[1400px] space-y-6 px-4 py-8">
      <div>
        <Link href="/practice" className="text-sm text-blue-600 hover:underline">
          ← 문제 목록
        </Link>
        <p className="mt-3 text-sm font-medium text-blue-600">
          {LEVEL_LABELS[problem.level]} 문제
        </p>
        <h1 className="mt-1 text-2xl font-bold">{problem.title}</h1>
        <p className="mt-1 text-slate-600">{problem.description}</p>
        {problem.uncertain && (
          <p className="mt-3 rounded-xl border-2 border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-900">
            ⚠ <strong>그림 판독 확인 필요</strong>: {problem.uncertain} 시험지 그림과 다르면
            알려 주세요.
          </p>
        )}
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

      {/* 넓은 화면에서는 회로도를 왼쪽에 고정하고, 오른쪽 제어판에 이으면서 계속 볼 수 있게 한다. */}
      <div
        className={
          wideSchematic
            ? "space-y-8"
            : "grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start"
        }
      >
        <section className={`space-y-2 ${wideSchematic ? "" : "lg:sticky lg:top-20"}`}>
          <h2 className="text-lg font-semibold">회로도 · 동작 체험</h2>
          <p className="text-sm text-slate-600">
            결선하기 전에 버튼을 눌러 보며 회로가 어떻게 움직이는지 먼저 확인해 보세요.
          </p>
          <div>
            <SchematicSimulator
              schematic={problem.schematic}
              main={problem.main}
              devices={problem.devices}
              label={`${problem.title} 회로도`}
            />
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">제어판 결선</h2>
          <details className="rounded-lg border border-slate-200 bg-white p-4 text-sm" open={problem.level === 1}>
            <summary className="cursor-pointer font-medium">처음이라면? 이렇게 풀어요</summary>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-slate-700">
              <li>회로도에서 버튼을 눌러 보며 어떻게 움직이는 회로인지 먼저 봐요.</li>
              <li>회로도의 맨 왼쪽(R)부터 기호를 하나씩 따라가며, 기호와 기호 사이마다 전선을 하나씩 이어요.</li>
              <li>단자에 마우스를 올리면 무슨 단자인지 설명이 나와요.</li>
              <li>단자 두 개를 차례로 클릭하면 전선이 이어지고, 전선을 클릭하면 지워져요.</li>
              <li>막히면 <strong>힌트 보기</strong>, 다 이었으면 <strong>채점하기</strong>를 눌러요.</li>
            </ol>
          </details>
          <PracticeView problem={problem} />
        </section>
      </div>

      <nav className="flex justify-between gap-4 border-t border-slate-200 pt-6 text-sm">
        {previous ? (
          <Link href={`/practice/${previous.id}`} className="text-blue-600 hover:underline">
            ← 이전 문제: {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            href={`/practice/${next.id}`}
            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
          >
            다음 문제: {next.title} →
          </Link>
        )}
      </nav>
    </main>
  );
}
