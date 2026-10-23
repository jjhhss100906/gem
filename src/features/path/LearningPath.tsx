"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  COURSE,
  getPathStatuses,
  pathItemId,
  type PathItemStatus,
} from "../../domain/course/index.ts";
import type { PathItem, Unit } from "../../domain/course/types.ts";
import { useProgress } from "../progress/useProgress";

// Tailwind가 클래스를 찾을 수 있도록 색마다 전체 클래스 이름을 적어 둔다.
const UNIT_COLORS: Record<Unit["color"], { banner: string; node: string; ring: string }> = {
  blue: {
    banner: "bg-gradient-to-br from-sky-400 to-blue-600 border-blue-700",
    node: "bg-blue-500 border-blue-700",
    ring: "ring-blue-200",
  },
  green: {
    banner: "bg-gradient-to-br from-lime-400 to-green-600 border-green-700",
    node: "bg-green-500 border-green-700",
    ring: "ring-green-200",
  },
  purple: {
    banner: "bg-gradient-to-br from-fuchsia-400 to-purple-600 border-purple-700",
    node: "bg-purple-500 border-purple-700",
    ring: "ring-purple-200",
  },
  rose: {
    banner: "bg-gradient-to-br from-pink-400 to-rose-600 border-rose-700",
    node: "bg-rose-500 border-rose-700",
    ring: "ring-rose-200",
  },
  amber: {
    banner: "bg-gradient-to-br from-yellow-300 to-amber-500 border-amber-600",
    node: "bg-amber-400 border-amber-600",
    ring: "ring-amber-200",
  },
};

// 칸을 좌우로 흔들어 길처럼 보이게 하는 가로 위치 (px)
const ZIGZAG = [0, 44, 66, 44, 0, -44, -66, -44];

const itemHref = (item: PathItem): string =>
  item.kind === "lesson" ? `/lesson/${item.lesson.id}` : `/practice/${item.problemId}`;

const itemTitle = (item: PathItem): string =>
  item.kind === "lesson" ? item.lesson.title : item.title;

const itemIcon = (item: PathItem): string =>
  item.kind === "lesson" ? item.lesson.icon : item.icon;

export default function LearningPath() {
  const { progress } = useProgress();
  const statuses = getPathStatuses(progress.completed);
  const [lockedMessage, setLockedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!lockedMessage) return;
    const handle = window.setTimeout(() => setLockedMessage(null), 2500);
    return () => window.clearTimeout(handle);
  }, [lockedMessage]);

  return (
    <div className="space-y-10">
      {COURSE.map((unit) => {
        const colors = UNIT_COLORS[unit.color];
        return (
          <section key={unit.id} aria-labelledby={unit.id}>
            <div
              className={`flex items-center gap-3 rounded-3xl border-b-4 p-4 text-white shadow-sm ${colors.banner}`}
            >
              <div className="flex-1">
                <h2 id={unit.id} className="text-xl drop-shadow-sm">
                  {unit.title}
                </h2>
                <p className="mt-0.5 text-sm font-medium opacity-95">{unit.subtitle}</p>
              </div>
              <span
                className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/25 text-3xl"
                aria-hidden
              >
                {unit.icon}
              </span>
            </div>

            <ol className="mt-8 flex flex-col items-center gap-7">
              {unit.items.map((item, index) => {
                const id = pathItemId(item);
                return (
                  <li
                    key={id}
                    style={{ transform: `translateX(${ZIGZAG[index % ZIGZAG.length]}px)` }}
                  >
                    <PathNode
                      item={item}
                      status={statuses.get(id) ?? "locked"}
                      nodeColor={colors.node}
                      ringColor={colors.ring}
                      onLocked={() =>
                        setLockedMessage(`'${itemTitle(item)}'은(는) 앞 칸을 끝내면 열려요.`)
                      }
                    />
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}

      {lockedMessage && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-24 z-30 mx-auto max-w-sm rounded-2xl bg-slate-800 px-4 py-3 text-center text-sm font-bold text-white shadow-lg"
        >
          🔒 {lockedMessage}
          <button
            type="button"
            onClick={() => setLockedMessage(null)}
            className="ml-3 text-slate-300 underline"
          >
            닫기
          </button>
        </div>
      )}
    </div>
  );
}

function PathNode({
  item,
  status,
  nodeColor,
  ringColor,
  onLocked,
}: {
  item: PathItem;
  status: PathItemStatus;
  nodeColor: string;
  ringColor: string;
  onLocked: () => void;
}) {
  const circle =
    "relative flex size-20 items-center justify-center rounded-full border-b-8 text-4xl transition active:translate-y-1 active:border-b-4";
  const label = (
    <span className="mt-2 block max-w-32 text-center text-sm font-bold text-slate-700">
      {itemTitle(item)}
      {item.kind === "practice" && (
        <span className="block text-xs font-medium text-slate-400">결선 연습</span>
      )}
    </span>
  );

  if (status === "locked") {
    return (
      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={onLocked}
          className={`${circle} border-slate-300 bg-slate-200 grayscale`}
          aria-label={`${itemTitle(item)} (잠김)`}
        >
          <span className="opacity-40" aria-hidden>
            {itemIcon(item)}
          </span>
          <span className="absolute -right-1 -bottom-1 text-xl" aria-hidden>
            🔒
          </span>
        </button>
        {label}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      {status === "current" && (
        <span className="mb-2 animate-bounce rounded-xl border-2 border-slate-200 bg-white px-3 py-1 text-sm font-extrabold text-slate-700 shadow-sm">
          시작!
        </span>
      )}
      <Link
        href={itemHref(item)}
        className={`${circle} ${nodeColor} ${status === "current" ? `ring-8 ${ringColor}` : ""}`}
        aria-label={`${itemTitle(item)}${status === "done" ? " (완료)" : ""}`}
      >
        <span aria-hidden>{itemIcon(item)}</span>
        {status === "done" && (
          <span
            className="absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full border-2 border-white bg-amber-400 text-sm font-extrabold text-white"
            aria-hidden
          >
            ✓
          </span>
        )}
      </Link>
      {label}
    </div>
  );
}
