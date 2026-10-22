"use client";

import { useEffect, useReducer, type KeyboardEvent } from "react";
import {
  isContactClosed,
  simulateLadder,
  type DeviceKinds,
  type SimulationInputs,
} from "../../domain/simulate.ts";
import type { DeviceKind, LadderElement, LadderRung } from "../../domain/types.ts";
import LadderDiagram from "./LadderDiagram";

// 체험에서는 타이머 설정 시간을 짧게 둔다.
const TIMER_SECONDS = 3;

export interface SimulatorDevice {
  id: string;
  kind: DeviceKind;
  label: string;
}

interface State {
  inputs: SimulationInputs;
  energized: ReadonlySet<string>;
}

type Action =
  | { type: "press" | "release" | "toggleTrip" | "timerDone"; id: string }
  | { type: "reset" };

const EMPTY_INPUTS: SimulationInputs = {
  pressed: new Set(),
  tripped: new Set(),
  timersDone: new Set(),
};

const withItem = (set: ReadonlySet<string>, id: string, on: boolean) => {
  const next = new Set(set);
  if (on) next.add(id);
  else next.delete(id);
  return next;
};

export default function LadderSimulator({
  rungs,
  devices,
  label,
}: {
  rungs: LadderRung[];
  devices: SimulatorDevice[];
  label: string;
}) {
  const kinds: DeviceKinds = Object.fromEntries(devices.map(({ id, kind }) => [id, kind]));

  const settle = (inputs: SimulationInputs, previous: ReadonlySet<string>): State => {
    const energized = simulateLadder(rungs, kinds, inputs, previous);
    // 코일이 꺼진 타이머는 처음부터 다시 센다.
    const timersDone = new Set([...inputs.timersDone].filter((id) => energized.has(id)));
    return { inputs: { ...inputs, timersDone }, energized };
  };

  const reducer = (state: State, action: Action): State => {
    const { inputs } = state;
    switch (action.type) {
      case "press":
      case "release":
        return settle(
          { ...inputs, pressed: withItem(inputs.pressed, action.id, action.type === "press") },
          state.energized,
        );
      case "toggleTrip":
        return settle(
          {
            ...inputs,
            tripped: withItem(inputs.tripped, action.id, !inputs.tripped.has(action.id)),
          },
          state.energized,
        );
      case "timerDone":
        return settle(
          { ...inputs, timersDone: withItem(inputs.timersDone, action.id, true) },
          state.energized,
        );
      case "reset":
        return settle(EMPTY_INPUTS, new Set());
    }
  };

  const [state, dispatch] = useReducer(reducer, undefined, () =>
    settle(EMPTY_INPUTS, new Set()),
  );

  const timers = devices.filter(({ kind }) => kind === "TIMER");
  const runningTimers = timers
    .filter(({ id }) => state.energized.has(id) && !state.inputs.timersDone.has(id))
    .map(({ id }) => id);
  const runningKey = runningTimers.join(",");

  useEffect(() => {
    if (!runningKey) return;
    const handles = runningKey
      .split(",")
      .map((id) =>
        window.setTimeout(() => dispatch({ type: "timerDone", id }), TIMER_SECONDS * 1000),
      );
    return () => handles.forEach((handle) => window.clearTimeout(handle));
  }, [runningKey]);

  const getActive = (element: LadderElement): boolean =>
    element.type === "contact"
      ? isContactClosed(element, kinds, state.inputs, state.energized)
      : state.energized.has(element.ref);

  const buttons = devices.filter(({ kind }) => kind === "PB_NO" || kind === "PB_NC");
  const eocrs = devices.filter(({ kind }) => kind === "EOCR");
  const onNames = devices
    .filter(({ id }) => state.energized.has(id))
    .map(({ label: name }) => name);

  const holdKeys = (id: string) => ({
    onKeyDown: (event: KeyboardEvent) => {
      if ((event.key === " " || event.key === "Enter") && !event.repeat) {
        event.preventDefault();
        dispatch({ type: "press", id });
      }
    },
    onKeyUp: (event: KeyboardEvent) => {
      if (event.key === " " || event.key === "Enter") dispatch({ type: "release", id });
    },
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {buttons.map(({ id, label: name }) => {
          const isPressed = state.inputs.pressed.has(id);
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isPressed}
              onPointerDown={() => dispatch({ type: "press", id })}
              onPointerUp={() => dispatch({ type: "release", id })}
              onPointerLeave={() => isPressed && dispatch({ type: "release", id })}
              onPointerCancel={() => dispatch({ type: "release", id })}
              {...holdKeys(id)}
              className={`touch-none rounded-lg border px-4 py-2 text-sm font-semibold transition select-none ${
                isPressed
                  ? "translate-y-0.5 border-blue-700 bg-blue-600 text-white"
                  : "border-slate-300 bg-white hover:bg-slate-50"
              }`}
            >
              {name} 누르기
            </button>
          );
        })}
        {eocrs.map(({ id, label: name }) => (
          <button
            key={id}
            type="button"
            aria-pressed={state.inputs.tripped.has(id)}
            onClick={() => dispatch({ type: "toggleTrip", id })}
            className={`rounded-lg border px-4 py-2 text-sm font-semibold ${
              state.inputs.tripped.has(id)
                ? "border-amber-600 bg-amber-500 text-white"
                : "border-slate-300 bg-white hover:bg-slate-50"
            }`}
          >
            {state.inputs.tripped.has(id) ? `${name} 복귀시키기` : `${name} 트립시키기`}
          </button>
        ))}
        <button
          type="button"
          onClick={() => dispatch({ type: "reset" })}
          className="ml-auto rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100"
        >
          처음 상태로
        </button>
      </div>

      <p className="text-sm text-slate-600">
        버튼은 <strong>누르고 있는 동안만</strong> 눌려요. 손을 떼면 어떻게 되는지도
        살펴보세요.
      </p>

      <LadderDiagram rungs={rungs} label={label} getActive={getActive} />

      <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm" aria-live="polite">
        <p>
          <span className="text-slate-500">켜진 것: </span>
          <span className="font-semibold">
            {onNames.length > 0 ? onNames.join(", ") : "없음"}
          </span>
        </p>
        {runningTimers.length > 0 && (
          <p className="text-blue-700">
            ⏱ 타이머가 {TIMER_SECONDS}초를 세는 중이에요…
          </p>
        )}
      </div>
      <p className="text-xs text-slate-500">
        초록 접점은 붙어 있어 전기가 지나가고, 회색 접점은 떨어져 있어 전기가 막혀요.
      </p>
    </div>
  );
}
