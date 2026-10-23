import AttendanceCard from "@/features/attendance/AttendanceCard";
import HomeHero from "@/features/path/HomeHero";
import LearningPath from "@/features/path/LearningPath";
import ReviewShortcut from "@/features/review/ReviewShortcut";

export default function Home() {
  return (
    // 넓은 화면에서는 왼쪽에 출석 · 진도를 고정하고 오른쪽에 학습 지도를 둔다.
    <main className="mx-auto grid w-full max-w-md gap-8 px-4 py-6 lg:max-w-5xl lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start lg:gap-12">
      <div className="space-y-6 lg:sticky lg:top-20">
        <div>
          <p className="text-sm font-bold text-amber-600">전기기능사 실기 · 결선</p>
          <h1 className="mt-1 text-3xl text-slate-900">하루 한 칸, 찌릿하게</h1>
        </div>
        <AttendanceCard />
        <HomeHero />
        <ReviewShortcut />
      </div>
      <LearningPath />
    </main>
  );
}
