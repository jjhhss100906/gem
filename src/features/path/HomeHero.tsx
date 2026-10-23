"use client";

import { PATH_ITEMS, getPathStatuses, pathItemId } from "../../domain/course/index.ts";
import { useProgress } from "../progress/useProgress";
import MyMascot from "../shell/MyMascot";

// 홈 맨 위: 찌릿이 인사와 전체 진도
export default function HomeHero() {
  const { progress } = useProgress();
  const total = PATH_ITEMS.length;
  const done = PATH_ITEMS.filter((item) => progress.completed.includes(pathItemId(item))).length;
  const statuses = getPathStatuses(progress.completed);
  const next = PATH_ITEMS.find((item) => statuses.get(pathItemId(item)) === "current");
  const nextTitle = next ? (next.kind === "lesson" ? next.lesson.title : next.title) : null;

  const message =
    done === 0
      ? "안녕하세요! 저는 찌릿이예요. 필기를 몰라도 괜찮아요. 한 칸씩 같이 해 봐요!"
      : nextTitle
        ? `잘하고 있어요! 다음은 '${nextTitle}' 차례예요.`
        : "전부 끝냈어요! 이제 시험장에서도 자신 있게 이을 수 있어요.";

  return (
    <section className="rounded-3xl border-2 border-slate-200 bg-white p-4">
      <div className="flex items-end gap-3">
        <MyMascot mood={done === total ? "cheer" : "happy"} className="size-20 shrink-0" />
        <p className="relative mb-3 rounded-2xl rounded-bl-sm bg-amber-50 px-4 py-3 text-sm font-medium text-slate-800">
          {message}
        </p>
      </div>
      <div className="mt-3">
        <div className="flex justify-between text-xs font-bold text-slate-500">
          <span>전체 진도</span>
          <span>
            {done} / {total}칸
          </span>
        </div>
        <div
          className="mt-1 h-3 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
          aria-label="전체 진도"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500 transition-all"
            style={{ width: `${(done / total) * 100}%` }}
          />
        </div>
      </div>
    </section>
  );
}
