"use client";

import { useSyncExternalStore } from "react";
import { toDateKey } from "../../domain/progress.ts";

// 날짜가 바뀌는지 1분마다 확인한다.
const subscribe = (onChange: () => void) => {
  const handle = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(handle);
};

// 오늘 날짜(YYYY-MM-DD). 미리 렌더링할 때는 현재 시각을 쓰면 안 되므로 null.
export function useToday(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => toDateKey(new Date()),
    () => null,
  );
}
