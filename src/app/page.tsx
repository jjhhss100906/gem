import AttendanceCard from "@/features/attendance/AttendanceCard";
import HomeHero from "@/features/path/HomeHero";
import LearningPath from "@/features/path/LearningPath";
import ReviewShortcut from "@/features/review/ReviewShortcut";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-md space-y-8 px-4 py-6">
      <div>
        <p className="text-sm font-bold text-amber-600">전기기능사 실기 · 결선</p>
        <h1 className="mt-1 text-3xl text-slate-900">하루 한 칸, 찌릿하게</h1>
      </div>
      <AttendanceCard />
      <HomeHero />
      <ReviewShortcut />
      <LearningPath />
    </main>
  );
}
