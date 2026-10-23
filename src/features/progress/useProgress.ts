"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  balanceOf,
  completeItem,
  currentStreak,
  parseProgress,
  toDateKey,
  type Progress,
} from "../../domain/progress.ts";
import { checkIn as checkInOn, type AttendanceReward } from "../../domain/attendance.ts";
import { buyItem, equipItem, findShopItem } from "../../domain/shop.ts";

// 진행 상황은 이 브라우저의 localStorage에 저장한다.
const STORAGE_KEY = "electric-practice:progress";
const CHANGE_EVENT = "electric-practice:progress-change";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function read(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function write(value: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // 저장소를 쓸 수 없는 환경(시크릿 모드 등)에서는 저장을 건너뛴다.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useProgress() {
  // 서버 렌더에서는 저장값이 없으므로 null, 브라우저에서는 localStorage 값을 쓴다.
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const progress = useMemo(() => parseProgress(raw), [raw]);
  // 미리 렌더링할 때는 현재 시각을 쓰면 안 되므로, 저장값이 있는 브라우저에서만 날짜를 계산한다.
  const streak = raw === null ? 0 : currentStreak(progress, toDateKey(new Date()));

  const complete = useCallback((itemId: string, xp: number) => {
    const latest = parseProgress(read());
    write(JSON.stringify(completeItem(latest, itemId, xp, toDateKey(new Date()))));
  }, []);

  // 저장소의 최신 값에 바꾸기를 적용한다 (다른 탭에서 바뀐 것도 반영).
  const update = useCallback((change: (latest: Progress) => Progress) => {
    write(JSON.stringify(change(parseProgress(read()))));
  }, []);

  const buy = useCallback(
    (itemId: string) => {
      const item = findShopItem(itemId);
      if (item) update((latest) => buyItem(latest, item));
    },
    [update],
  );

  const equip = useCallback(
    (itemId: string) => {
      const item = findShopItem(itemId);
      if (item) update((latest) => equipItem(latest, item));
    },
    [update],
  );

  // 오늘 출석 체크. 이미 했으면 null.
  const checkIn = useCallback((): AttendanceReward | null => {
    const result = checkInOn(parseProgress(read()), toDateKey(new Date()));
    if (result.reward) write(JSON.stringify(result.progress));
    return result.reward;
  }, []);

  return {
    progress,
    checkIn,
    streak,
    balance: balanceOf(progress),
    buy,
    equip,
    isCompleted: (itemId: string) => progress.completed.includes(itemId),
    complete,
  };
}
