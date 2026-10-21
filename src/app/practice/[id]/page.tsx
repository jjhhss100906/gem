import Link from "next/link";
import { notFound } from "next/navigation";
import { findProblem, PROBLEMS } from "@/domain/problems/index.ts";
import PracticeView from "@/features/board/PracticeView";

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

      <PracticeView problem={problem} />
    </main>
  );
}
