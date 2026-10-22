"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(max-width: 640px)";

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

// 휴대폰처럼 좁은 화면인지. 서버 렌더에서는 넓은 화면으로 본다.
export function useIsNarrow(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
