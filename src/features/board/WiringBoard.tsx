"use client";

import type { KeyboardEvent } from "react";
import { DEVICE_SPECS, toTerminalRef } from "../../domain/devices.ts";
import { describeTerminal, describeTerminalDetail } from "../../domain/labels.ts";
import type { Problem, TerminalRef, Wire } from "../../domain/types.ts";
import {
  BOX_HEIGHT,
  BOX_WIDTH,
  getBoardSize,
  getDeviceOrigin,
  getTerminalPoints,
  routeWire,
  getTerminalAnchors,
  TERMINAL_RADIUS,
  toRoundedPath,
} from "./geometry.ts";
import type { BoardSimulation } from "../../domain/boardSimulate.ts";
import { lampColor } from "../ladder/LadderSymbol";
import { wireKey } from "./wiring.ts";

const WIRE_COLORS = [
  "#2563eb",
  "#dc2626",
  "#16a34a",
  "#9333ea",
  "#ea580c",
  "#0891b2",
  "#be185d",
  "#4d7c0f",
];

export interface TerminalHighlights {
  missing: ReadonlySet<TerminalRef>;
  short: ReadonlySet<TerminalRef>;
  // 힌트가 가리키는 단자
  hint: ReadonlySet<TerminalRef>;
}

interface WiringBoardProps {
  problem: Problem;
  wires: readonly Wire[];
  pending: TerminalRef | null;
  highlights: TerminalHighlights;
  onTerminalClick: (terminal: TerminalRef) => void;
  onWireClick: (wire: Wire) => void;
  // 전원을 넣고 시험하는 중이면 시뮬레이션 결과
  power?: BoardSimulation | null;
}

const onActivate =
  (action: () => void) => (event: KeyboardEvent<SVGGElement | SVGPathElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      action();
    }
  };

export default function WiringBoard({
  problem,
  wires,
  pending,
  highlights,
  onTerminalClick,
  onWireClick,
  power = null,
}: WiringBoardProps) {
  const { width, height } = getBoardSize(problem);
  const points = getTerminalPoints(problem);
  const anchors = getTerminalAnchors(problem);

  const terminalFill = (terminal: TerminalRef): string => {
    if (terminal === pending) return "#2563eb";
    if (highlights.hint.has(terminal)) return "#e9d5ff";
    if (highlights.short.has(terminal)) return "#fecaca";
    if (highlights.missing.has(terminal)) return "#fed7aa";
    return "#ffffff";
  };

  const terminalStroke = (terminal: TerminalRef): string => {
    if (terminal === pending) return "#1d4ed8";
    if (highlights.hint.has(terminal)) return "#9333ea";
    if (highlights.short.has(terminal)) return "#dc2626";
    if (highlights.missing.has(terminal)) return "#ea580c";
    return "#475569";
  };

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full select-none rounded-xl border border-slate-200 bg-slate-50"
      // 기구가 적은 문제에서 상자가 지나치게 커지지 않도록 원래 크기의 1.25배까지만 늘린다.
      style={{ maxWidth: width * 1.25 }}
      role="application"
      aria-label={`${problem.title} 제어판`}
    >
      {problem.devices.map((device) => {
        const spec = DEVICE_SPECS[device.kind];
        const origin = getDeviceOrigin(device);
        const isOn = power?.energized.has(device.id) ?? false;
        const isLamp = device.kind === "LAMP";
        return (
          <g key={device.id}>
            <rect
              x={origin.x}
              y={origin.y}
              width={BOX_WIDTH}
              height={BOX_HEIGHT}
              rx={12}
              fill={isOn && isLamp ? lampColor(device.label) : "#ffffff"}
              fillOpacity={isOn && isLamp ? 0.35 : 1}
              stroke={isOn ? (isLamp ? lampColor(device.label) : "#3b82f6") : "#cbd5e1"}
              strokeWidth={isOn ? 4 : 1.5}
            />
            {isOn && (
              <text
                x={origin.x + BOX_WIDTH - 14}
                y={origin.y + BOX_HEIGHT - 14}
                textAnchor="end"
                className={`text-[12px] font-bold ${isLamp ? "fill-slate-900" : "fill-blue-600"}`}
              >
                {isLamp ? "💡 켜짐" : "⚙️ 동작 중"}
              </text>
            )}
            <text
              x={origin.x + 14}
              y={origin.y + 26}
              className="fill-slate-900 text-[15px] font-semibold"
            >
              {device.label}
            </text>
            <text
              x={origin.x + 14}
              y={origin.y + 46}
              className="fill-slate-500 text-[11px]"
            >
              {spec.name}
            </text>
            {spec.needsVerification && (
              <text
                x={origin.x + BOX_WIDTH - 14}
                y={origin.y + 26}
                textAnchor="end"
                className="fill-amber-600 text-[10px] font-medium"
              >
                핀 확인 필요
              </text>
            )}
          </g>
        );
      })}

      {wires.map((wire, index) => {
        const from = anchors.get(wire[0]);
        const to = anchors.get(wire[1]);
        if (!from || !to) return null;
        const path = toRoundedPath(routeWire(from, to, index));
        const label = `${describeTerminal(problem, wire[0])} - ${describeTerminal(problem, wire[1])} 전선 삭제`;
        return (
          <g key={wireKey(wire)}>
            <path
              d={path}
              fill="none"
              stroke={WIRE_COLORS[index % WIRE_COLORS.length]}
              strokeWidth={3}
              strokeLinecap="round"
              pointerEvents="none"
            />
            {power?.flowing[index] && (
              <path
                d={path}
                fill="none"
                stroke="#facc15"
                strokeWidth={3}
                strokeDasharray="6 14"
                strokeLinecap="round"
                className="wire-flow"
                pointerEvents="none"
              />
            )}
            <path
              d={path}
              fill="none"
              stroke="transparent"
              strokeWidth={14}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={label}
              onClick={() => onWireClick(wire)}
              onKeyDown={onActivate(() => onWireClick(wire))}
            >
              <title>{label}</title>
            </path>
          </g>
        );
      })}

      {problem.devices.flatMap((device) =>
        DEVICE_SPECS[device.kind].terminals.map((terminal) => {
          const ref = toTerminalRef(device.id, terminal.pin);
          const point = points.get(ref);
          if (!point) return null;
          const detail = describeTerminalDetail(problem, ref);
          return (
            <g
              key={ref}
              role="button"
              tabIndex={0}
              aria-label={detail}
              aria-pressed={ref === pending}
              className="cursor-pointer outline-none"
              onClick={() => onTerminalClick(ref)}
              onKeyDown={onActivate(() => onTerminalClick(ref))}
            >
              <title>{detail}</title>
              <circle
                cx={point.x}
                cy={point.y}
                r={TERMINAL_RADIUS}
                fill={terminalFill(ref)}
                stroke={terminalStroke(ref)}
                strokeWidth={2}
              />
              <text
                x={point.x}
                y={point.y + 26}
                textAnchor="middle"
                className="fill-slate-700 text-[11px] font-medium"
              >
                {terminal.pin}
              </text>
            </g>
          );
        }),
      )}
    </svg>
  );
}
