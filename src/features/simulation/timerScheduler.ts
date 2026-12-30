// 타이머마다 시간을 따로 잰다. 다른 타이머가 켜지거나 꺼져도 돌던 시간은 그대로다.
export function createTimerScheduler(onDone: (id: string) => void, delayMs: number) {
  const handles = new Map<string, ReturnType<typeof setTimeout>>();

  const clear = () => {
    handles.forEach((handle) => clearTimeout(handle));
    handles.clear();
  };

  // 지금 돌아야 하는 타이머 목록에 맞춘다: 새로 켜진 것만 시작하고, 빠진 것만 멈춘다.
  const sync = (running: readonly string[]) => {
    for (const [id, handle] of handles) {
      if (running.includes(id)) continue;
      clearTimeout(handle);
      handles.delete(id);
    }
    for (const id of running) {
      if (!handles.has(id)) handles.set(id, setTimeout(() => onDone(id), delayMs));
    }
  };

  return { sync, clear };
}
