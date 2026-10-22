"use client";

import { DEVICE_SPECS } from "../../domain/devices.ts";
import type { DeviceKind } from "../../domain/types.ts";

interface PinPickerProps {
  device: DeviceKind;
  selected: readonly string[];
  // 채점 뒤에는 정답 단자를 알려 주고 더 고를 수 없다.
  revealAnswer: readonly string[] | null;
  onToggle: (pin: string) => void;
}

// 기구 그림에서 단자를 눌러 고르기. 단자 설명은 정답을 알려 주므로 보여 주지 않는다.
export default function PinPicker({ device, selected, revealAnswer, onToggle }: PinPickerProps) {
  const spec = DEVICE_SPECS[device];

  const style = (pin: string): string => {
    const isSelected = selected.includes(pin);
    if (revealAnswer !== null) {
      if (revealAnswer.includes(pin)) return "border-green-500 bg-green-500 text-white";
      if (isSelected) return "border-red-400 bg-red-400 text-white";
      return "border-slate-300 bg-white text-slate-400";
    }
    return isSelected
      ? "border-blue-600 bg-blue-500 text-white scale-110"
      : "border-slate-400 bg-white text-slate-700 hover:border-blue-400";
  };

  return (
    <div className="mx-auto max-w-xs rounded-3xl border-4 border-slate-300 bg-slate-50 p-5 text-center">
      <p className="text-lg font-extrabold">{spec.name}</p>
      <ul className="mt-4 grid grid-cols-4 gap-3">
        {spec.terminals.map(({ pin }) => (
          <li key={pin}>
            <button
              type="button"
              aria-pressed={selected.includes(pin)}
              disabled={revealAnswer !== null}
              onClick={() => onToggle(pin)}
              className={`flex size-14 items-center justify-center rounded-full border-4 text-sm font-extrabold transition ${style(pin)}`}
            >
              {pin}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
