"use client";

import { useEffect, useState } from "react";
import { LESSON_XP, PRACTICE_XP } from "../../domain/course/index.ts";
import {
  MAX_FREEZES,
  SHOP_ITEMS,
  STREAK_FREEZE_ID,
  WIRE_THEMES,
  buyBlocker,
  type ShopCategory,
  type ShopItem,
} from "../../domain/shop.ts";
import { useProgress } from "../progress/useProgress";
import MyMascot from "../shell/MyMascot";

const SECTIONS: { category: ShopCategory; title: string; hint: string }[] = [
  { category: "hat", title: "찌릿이 꾸미기", hint: "산 물건을 누르면 쓰고 벗을 수 있어요." },
  { category: "wire", title: "전선 색", hint: "결선 연습 화면의 전선 색이 바뀌어요." },
  { category: "item", title: "쓰는 물건", hint: "필요할 때 저절로 쓰여요." },
];

export default function ShopView() {
  const { progress, streak, balance, buy, equip } = useProgress();
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const handle = window.setTimeout(() => setToast(null), 2000);
    return () => window.clearTimeout(handle);
  }, [toast]);

  const handleBuy = (item: ShopItem) => {
    buy(item.id);
    setToast(`${item.icon} ${item.name}을(를) 샀어요!`);
  };

  return (
    <div className="space-y-8">
      <section className="flex items-center gap-4 rounded-3xl border-2 border-slate-200 bg-white p-4">
        <MyMascot mood="cheer" className="size-24 shrink-0" />
        <div className="flex-1 space-y-2">
          <p className="flex items-baseline gap-1">
            <span className="text-3xl font-extrabold text-amber-500">⚡ {balance}</span>
            <span className="text-sm font-bold text-slate-500">쓸 수 있어요</span>
          </p>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-full bg-orange-100 px-2.5 py-1 text-orange-600">
              🔥 지금 {streak}일 · 최고 {progress.streak.best}일
            </span>
            <span className="rounded-full bg-sky-100 px-2.5 py-1 text-sky-700">
              🧊 {progress.streak.freezes}/{MAX_FREEZES}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            레슨 하나 ⚡{LESSON_XP}, 결선 문제 하나 ⚡{PRACTICE_XP}를 모을 수 있어요.
          </p>
        </div>
      </section>

      {SECTIONS.map(({ category, title, hint }) => (
        <section key={category} className="space-y-3">
          <div>
            <h2 className="text-xl">{title}</h2>
            <p className="text-sm text-slate-500">{hint}</p>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {SHOP_ITEMS.filter((item) => item.category === category).map((item) => (
              <li key={item.id}>
                <ShopCard
                  item={item}
                  blocker={buyBlocker(progress, item)}
                  isEquipped={
                    item.category !== "item" && progress.shop.equipped[item.category] === item.id
                  }
                  freezes={progress.streak.freezes}
                  onBuy={() => handleBuy(item)}
                  onEquip={() => equip(item.id)}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}

      {toast && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-24 z-30 mx-auto max-w-sm rounded-2xl bg-slate-800 px-4 py-3 text-center text-sm font-bold text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

function ShopCard({
  item,
  blocker,
  isEquipped,
  freezes,
  onBuy,
  onEquip,
}: {
  item: ShopItem;
  blocker: ReturnType<typeof buyBlocker>;
  isEquipped: boolean;
  freezes: number;
  onBuy: () => void;
  onEquip: () => void;
}) {
  const owned = blocker === "owned";
  const button = "w-full rounded-xl border-b-4 py-2 text-sm font-extrabold transition active:translate-y-0.5 active:border-b-2";

  let action;
  if (owned) {
    action = (
      <button
        type="button"
        onClick={onEquip}
        aria-pressed={isEquipped}
        className={`${button} ${
          isEquipped
            ? "border-green-700 bg-green-500 text-white"
            : "border-slate-300 bg-slate-100 text-slate-700"
        }`}
      >
        {isEquipped ? "✓ 장착 중" : "장착하기"}
      </button>
    );
  } else if (blocker === "streak") {
    action = (
      <p className="rounded-xl bg-orange-50 py-2 text-center text-xs font-bold text-orange-600">
        🔒 🔥 {item.requiresBestStreak}일 연속 학습 필요
      </p>
    );
  } else if (blocker === "attendance") {
    action = (
      <p className="rounded-xl bg-emerald-50 py-2 text-center text-xs font-bold text-emerald-700">
        📅 {item.attendanceDays}일 연속 출석 보상
      </p>
    );
  } else if (blocker === "max") {
    action = (
      <p className="rounded-xl bg-sky-50 py-2 text-center text-xs font-bold text-sky-700">가득 찼어요</p>
    );
  } else {
    action = (
      <button
        type="button"
        onClick={onBuy}
        disabled={blocker === "balance"}
        className={`${button} border-amber-600 bg-amber-400 text-amber-950 disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-400`}
      >
        ⚡ {item.price} {blocker === "balance" ? "부족해요" : "사기"}
      </button>
    );
  }

  return (
    <div
      className={`flex h-full flex-col gap-2 rounded-2xl border-2 bg-white p-3 ${
        isEquipped ? "border-green-400" : "border-slate-200"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-4xl" aria-hidden>
          {item.icon}
        </span>
        {item.id === STREAK_FREEZE_ID && (
          <span className="text-xs font-bold text-sky-700">
            보유 {freezes}/{MAX_FREEZES}
          </span>
        )}
      </div>
      {item.category === "wire" && (
        <div className="flex gap-1" aria-hidden>
          {WIRE_THEMES[item.id].map((color) => (
            <span key={color} className="h-2 flex-1 rounded-full" style={{ background: color }} />
          ))}
        </div>
      )}
      <div className="flex-1">
        <p className="font-bold">{item.name}</p>
        <p className="text-xs text-slate-500">{item.description}</p>
      </div>
      {action}
    </div>
  );
}
