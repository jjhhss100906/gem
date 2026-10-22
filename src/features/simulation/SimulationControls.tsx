"use client";

import type { KeyboardEvent } from "react";
import { TIMER_SECONDS, type Simulation, type SimulatorDevice } from "./useSimulation";

// 푸시버튼(누르고 있는 동안만), EOCR 트립 전환, 처음 상태로 버튼
export default function SimulationControls({
  devices,
  simulation,
}: {
  devices: SimulatorDevice[];
  simulation: Simulation;
}) {
  const { inputs, energized, runningTimers, press, release, toggleTrip, reset } = simulation;
  const buttons = devices.filter(({ kind }) => kind === "PB_NO" || kind === "PB_NC");
  const eocrs = devices.filter(({ kind }) => kind === "EOCR");
  const onNames = devices.filter(({ id }) => energized.has(id)).map(({ label }) => label);

  const holdKeys = (id: string) => ({
    onKeyDown: (event: KeyboardEvent) => {
      if ((event.key === " " || event.key === "Enter") && !event.repeat) {
        event.preventDefault();
        press(id);
      }
    },
    onKeyUp: (event: KeyboardEvent) => {
      if (event.key === " " || event.key === "Enter") release(id);
    },
  });

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {buttons.map(({ id, label }) => {
          const isPressed = inputs.pressed.has(id);
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isPressed}
              onPointerDown={() => press(id)}
              onPointerUp={() => release(id)}
              onPointerLeave={() => isPressed && release(id)}
              onPointerCancel={() => release(id)}
              {...holdKeys(id)}
              className={`touch-none rounded-xl border-2 border-b-4 px-4 py-2 text-sm font-bold transition select-none ${
                isPressed
                  ? "translate-y-0.5 border-blue-700 border-b-2 bg-blue-500 text-white"
                  : "border-slate-300 bg-white hover:bg-slate-50"
              }`}
            >
              {label} 누르기
            </button>
          );
        })}
        {eocrs.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={inputs.tripped.has(id)}
            onClick={() => toggleTrip(id)}
            className={`rounded-xl border-2 border-b-4 px-4 py-2 text-sm font-bold ${
              inputs.tripped.has(id)
                ? "border-amber-600 bg-amber-400 text-white"
                : "border-slate-300 bg-white hover:bg-slate-50"
            }`}
          >
            {inputs.tripped.has(id) ? `${label} 복귀시키기` : `${label} 트립시키기`}
          </button>
        ))}
        <button
          type="button"
          onClick={reset}
          className="ml-auto rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100"
        >
          처음 상태로
        </button>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm" aria-live="polite">
        <p>
          <span className="text-slate-500">켜진 것: </span>
          <span className="font-bold">{onNames.length > 0 ? onNames.join(", ") : "없음"}</span>
        </p>
        {runningTimers.length > 0 && (
          <p className="text-blue-700">⏱ 타이머가 {TIMER_SECONDS}초를 세는 중이에요…</p>
        )}
      </div>
    </div>
  );
}
