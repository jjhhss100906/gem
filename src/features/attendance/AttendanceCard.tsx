"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ATTENDANCE_CYCLE,
  ATTENDANCE_MILESTONES,
  currentAttendance,
  cycleRewardFor,
  hasCheckedIn,
  nextAttendanceCount,
  type AttendanceReward,
} from "../../domain/attendance.ts";
import { useProgress } from "../progress/useProgress";
import { useToday } from "../progress/useToday";
import MyMascot from "../shell/MyMascot";

// 홈 맨 위 출석 체크: 7일 보상 칸과 출석하기 버튼
export default function AttendanceCard() {
  const { progress, checkIn } = useProgress();
  const today = useToday();
  const [reward, setReward] = useState<AttendanceReward | null>(null);

  const checkedIn = today !== null && hasCheckedIn(progress, today);
  const streak = today === null ? 0 : currentAttendance(progress, today);
  // 오늘 출석하면(했으면) 몇 일째인지
  const todayCount = today === null ? 1 : nextAttendanceCount(progress, today);
  // 이번 7일 주기에서 이미 받은 칸 수
  const doneInCycle = checkedIn
    ? ((todayCount - 1) % ATTENDANCE_CYCLE.length) + 1
    : (todayCount - 1) % ATTENDANCE_CYCLE.length;
  const nextMilestone = ATTENDANCE_MILESTONES.find(
    (item) => (item.attendanceDays ?? 0) > (checkedIn ? todayCount : todayCount - 1),
  );
  const daysToMilestone = nextMilestone
    ? (nextMilestone.attendanceDays ?? 0) - (checkedIn ? todayCount : todayCount - 1)
    : 0;

  return (
    <section className="space-y-3 rounded-3xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl text-emerald-800">📅 출석 체크</h2>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
          {streak}일 연속 출석
        </span>
      </div>

      <ol className="grid grid-cols-7 gap-1.5">
        {ATTENDANCE_CYCLE.map((day, index) => {
          const isDone = index < doneInCycle;
          const isToday = !checkedIn && index === doneInCycle;
          return (
            <li
              key={index}
              className={`flex flex-col items-center gap-0.5 rounded-xl border-2 py-2 text-[11px] font-bold ${
                isDone
                  ? "border-emerald-400 bg-emerald-400 text-white"
                  : isToday
                    ? "animate-pulse border-amber-400 bg-amber-50 text-amber-700"
                    : "border-slate-200 bg-white text-slate-400"
              }`}
            >
              <span>{index + 1}일</span>
              <span className="text-base leading-none" aria-hidden>
                {isDone ? "✓" : day.freeze ? "🎁" : "⚡"}
              </span>
              <span>{day.xp}</span>
            </li>
          );
        })}
      </ol>

      {nextMilestone && (
        <p className="text-xs font-medium text-slate-600">
          {nextMilestone.icon} <strong>{nextMilestone.name}</strong>까지 {daysToMilestone}일 더
          연속 출석하면 받아요!
        </p>
      )}

      <button
        type="button"
        disabled={today === null || checkedIn}
        onClick={() => setReward(checkIn())}
        className="w-full rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 py-3 text-lg font-extrabold text-white transition active:translate-y-0.5 active:border-b-2 disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-500"
      >
        {checkedIn
          ? "오늘 출석 완료! 내일 또 만나요 👋"
          : `출석하기 · ⚡${cycleRewardFor(todayCount).xp} 받기`}
      </button>

      {reward && <RewardDialog reward={reward} onClose={() => setReward(null)} />}
    </section>
  );
}

function RewardDialog({ reward, onClose }: { reward: AttendanceReward; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="attendance-reward-title"
    >
      <div className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 text-center shadow-xl">
        <MyMascot mood="cheer" className="mx-auto size-28 animate-bounce" />
        <h2 id="attendance-reward-title" className="text-3xl text-emerald-600">
          {reward.count}일 연속 출석!
        </h2>
        <ul className="space-y-2 text-left">
          <li className="rounded-xl bg-amber-50 px-4 py-2 font-bold text-amber-700">⚡ +{reward.xp}</li>
          {reward.freeze && (
            <li className="rounded-xl bg-sky-50 px-4 py-2 font-bold text-sky-700">
              🧊 연속 학습 지키기 +1
            </li>
          )}
          {reward.items.map((item) => (
            <li key={item.id} className="rounded-xl bg-emerald-50 px-4 py-2 font-bold text-emerald-700">
              {item.icon} 특별 보상 「{item.name}」을(를) 받았어요!
            </li>
          ))}
        </ul>
        {reward.items.length > 0 && (
          <Link href="/shop" className="block text-sm font-bold text-blue-600 underline">
            상점에서 장착하러 가기
          </Link>
        )}
        <button
          type="button"
          onClick={onClose}
          autoFocus
          className="w-full rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 py-3 text-lg font-extrabold text-white"
        >
          좋아요!
        </button>
      </div>
    </div>
  );
}
