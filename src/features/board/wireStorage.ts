// localStorage를 React 외부 저장소로 다루기 위한 구독 · 읽기 · 쓰기 함수.
// 같은 탭에서의 변경은 storage 이벤트가 오지 않으므로 직접 알린다.
const CHANGE_EVENT = "electric-practice:wires-change";

export const wireStorageKey = (problemId: string) =>
  `electric-practice:wires:${problemId}`;

export function subscribeWireStorage(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export function readWireStorage(problemId: string): string | null {
  try {
    return window.localStorage.getItem(wireStorageKey(problemId));
  } catch {
    return null;
  }
}

export function writeWireStorage(problemId: string, value: string): void {
  try {
    window.localStorage.setItem(wireStorageKey(problemId), value);
  } catch {
    // 저장소를 쓸 수 없는 환경(시크릿 모드 등)에서는 저장을 건너뛴다.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
