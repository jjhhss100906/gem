import LearningPath from "@/features/path/LearningPath";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-6">
      <div className="mb-6">
        <p className="text-sm font-bold text-blue-600">전기기능사 실기</p>
        <h1 className="mt-1 text-2xl font-extrabold">결선, 하루 한 칸씩</h1>
        <p className="mt-1 text-sm text-slate-600">
          필기를 몰라도 괜찮아요. 퀴즈로 기구와 회로도를 익히고, 바로 전선을 이어 봐요.
        </p>
      </div>
      <LearningPath />
    </main>
  );
}
