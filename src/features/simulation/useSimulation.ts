"use client";

import { useEffect, useReducer } from "react";
import type { SimulationInputs } from "../../domain/simulate.ts";
import type { DeviceKind } from "../../domain/types.ts";

// 체험에서는 타이머 설정 시간을 짧게 둔다.
export const TIMER_SECONDS = 3;

export interface SimulatorDevice {
  id: string;
  kind: DeviceKind;
  label: string;
}

// 입력과 이전 여자 상태로 새 여자 상태(켜진 코일 · 램프 ID)를 구하는 함수
export type Solve = (
  inputs: SimulationInputs,
  previous: ReadonlySet<string>,
) => ReadonlySet<string>;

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

// 버튼 누르기 · EOCR 트립 · 타이머 시간 경과를 다루는 공용 시뮬레이션 상태
export function useSimulation(devices: SimulatorDevice[], solve: Solve) {
  const settle = (inputs: SimulationInputs, previous: ReadonlySet<string>): State => {
    const energized = solve(inputs, previous);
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

  const runningTimers = devices
    .filter(({ id, kind }) => kind === "TIMER" && state.energized.has(id))
    .filter(({ id }) => !state.inputs.timersDone.has(id))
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

  return {
    inputs: state.inputs,
    energized: state.energized,
    runningTimers,
    press: (id: string) => dispatch({ type: "press", id }),
    release: (id: string) => dispatch({ type: "release", id }),
    toggleTrip: (id: string) => dispatch({ type: "toggleTrip", id }),
    reset: () => dispatch({ type: "reset" }),
  };
}

export type Simulation = ReturnType<typeof useSimulation>;
