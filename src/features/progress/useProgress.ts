"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  completeItem,
  currentStreak,
  parseProgress,
  toDateKey,
} from "../../domain/progress.ts";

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
  const today = toDateKey(new Date());

  const complete = useCallback((itemId: string, xp: number) => {
    const latest = parseProgress(read());
    write(JSON.stringify(completeItem(latest, itemId, xp, toDateKey(new Date()))));
  }, []);

  return {
    progress,
    streak: currentStreak(progress, today),
    isCompleted: (itemId: string) => progress.completed.includes(itemId),
    complete,
  };
}
