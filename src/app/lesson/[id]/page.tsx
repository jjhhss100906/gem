import { notFound } from "next/navigation";
import { findLesson, LESSONS_BY_ID } from "@/domain/course/index.ts";
import LessonPlayer from "@/features/quiz/LessonPlayer";

export function generateStaticParams() {
  return [...LESSONS_BY_ID.keys()].map((id) => ({ id }));
}

export default async function LessonPage({ params }: PageProps<"/lesson/[id]">) {
  const { id } = await params;
  const lesson = findLesson(id);
  if (!lesson) notFound();

  // 레슨은 상단 바 · 탭 메뉴 위를 덮는 전체 화면으로 보여 준다.
  return (
    <div className="fixed inset-0 z-30 overflow-y-auto bg-white">
      <LessonPlayer lesson={lesson} />
    </div>
  );
}
