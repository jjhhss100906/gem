"use client";

import type { KeyboardEvent } from "react";
import { DEFAULT_SELECTOR } from "../../domain/simulate.ts";
import { TIMER_SECONDS, type Simulation, type SimulatorDevice } from "./useSimulation";

// 푸시버튼(누르고 있는 동안만), EOCR 트립 전환, 처음 상태로 버튼
export default function SimulationControls({
  devices,
  simulation,
  reversed,
}: {
  devices: SimulatorDevice[];
  simulation: Simulation;
  // 상 순서가 바뀌어 거꾸로 도는 전동기 ID (결선판 시험에서만)
  reversed?: ReadonlySet<string>;
}) {
  const {
    inputs,
    energized,
    runningTimers,
    press,
    release,
    toggleTrip,
    toggleSelector,
    toggleLevel,
    toggleBreaker,
    reset,
  } = simulation;
  // 누르고 있는 동안만 동작하는 것: 푸시버튼, 리밋 스위치
  const buttons = devices.filter(({ kind }) => kind === "PB_NO" || kind === "PB_NC" || kind === "LS");
  const eocrs = devices.filter(({ kind }) => kind === "EOCR");
  const selectors = devices.filter(({ kind }) => kind === "SS");
  const floatless = devices.filter(({ kind }) => kind === "FLS");
  const breakers = devices.filter(({ kind }) => kind === "MCCB");
  const motors = devices.filter(({ kind }) => kind === "MOTOR");
  const onNames = devices
    .filter(({ id, kind }) => energized.has(id) && kind !== "MOTOR")
    .map(({ label }) => label);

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
    // 누른 채 포커스를 옮기면 keyup이 다른 곳에서 일어나므로 여기서 뗀다.
    onBlur: () => {
      if (inputs.pressed.has(id)) release(id);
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
        {selectors.map(({ id, label }) => {
          const position = inputs.selectors?.[id] ?? DEFAULT_SELECTOR;
          return (
            <button
              key={id}
              type="button"
              onClick={() => toggleSelector(id)}
              className="rounded-xl border-2 border-b-4 border-slate-400 bg-slate-100 px-4 py-2 text-sm font-bold"
            >
              {label}: {position === "A" ? "자동(A)" : "수동(M)"} ↻
            </button>
          );
        })}
        {floatless.map(({ id, label }) => {
          const sensing = inputs.levels?.has(id) ?? false;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={sensing}
              onClick={() => toggleLevel(id)}
              className={`rounded-xl border-2 border-b-4 px-4 py-2 text-sm font-bold ${
                sensing ? "border-sky-700 bg-sky-500 text-white" : "border-slate-300 bg-white hover:bg-slate-50"
              }`}
            >
              💧 {label} 수위 감지 {sensing ? "끄기" : "켜기"}
            </button>
          );
        })}
        {breakers.map(({ id, label }) => {
          const off = inputs.breakersOff?.has(id) ?? false;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={!off}
              onClick={() => toggleBreaker(id)}
              className={`rounded-xl border-2 border-b-4 px-4 py-2 text-sm font-bold ${
                off ? "border-slate-300 bg-white hover:bg-slate-50" : "border-emerald-700 bg-emerald-500 text-white"
              }`}
            >
              {off ? `${label} 올리기 (ON)` : `${label} 내리기 (OFF)`}
            </button>
          );
        })}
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
        {motors.map(({ id, label }) => (
          <p key={id} className={energized.has(id) ? "font-bold text-emerald-700" : "text-slate-500"}>
            {energized.has(id)
              ? `🌀 ${label} 도는 중${reversed?.has(id) ? " (⚠ 거꾸로!)" : ""}`
              : `${label} 멈춤`}
          </p>
        ))}
        {runningTimers.length > 0 && (
          <p className="text-blue-700">⏱ 타이머가 {TIMER_SECONDS}초를 세는 중이에요…</p>
        )}
      </div>
    </div>
  );
}
