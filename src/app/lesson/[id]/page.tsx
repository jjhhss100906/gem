import { notFound } from "next/navigation";
import { Suspense } from "react";
import { findLesson, LESSONS_BY_ID } from "@/domain/course/index.ts";
import LessonPlayer from "@/features/quiz/LessonPlayer";

export function generateStaticParams() {
  return [...LESSONS_BY_ID.keys()].map((id) => ({ id }));
}

export default function LessonPage({ params }: PageProps<"/lesson/[id]">) {
  // 레슨은 상단 바 · 탭 메뉴 위를 덮는 전체 화면으로 보여 준다.
  // params를 Suspense 안에서 읽어야 이동할 때 화면 뼈대가 바로 보인다.
  return (
    <div className="fixed inset-0 z-30 overflow-y-auto bg-white">
      <Suspense fallback={<p className="px-4 py-8 text-slate-500">레슨을 불러오는 중이에요…</p>}>
        <LessonContent params={params} />
      </Suspense>
    </div>
  );
}

async function LessonContent({ params }: { params: PageProps<"/lesson/[id]">["params"] }) {
  const { id } = await params;
  const lesson = findLesson(id);
  if (!lesson) notFound();
  return <LessonPlayer lesson={lesson} />;
}
