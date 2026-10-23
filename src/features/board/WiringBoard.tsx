"use client";

import type { KeyboardEvent } from "react";
import { DEVICE_SPECS, toTerminalRef } from "../../domain/devices.ts";
import { describeTerminal, describeTerminalDetail } from "../../domain/labels.ts";
import type { Problem, TerminalRef, Wire } from "../../domain/types.ts";
import type { BoardSimulation } from "../../domain/boardSimulate.ts";
import { WIRE_THEMES } from "../../domain/shop.ts";
import { useProgress } from "../progress/useProgress";
import DeviceFace from "./DeviceFace";
import {
  ductY,
  getBoardSize,
  getTerminalAnchors,
  getTerminalPoints,
  gutterX,
  routeWire,
  TERMINAL_RADIUS,
  toRoundedPath,
} from "./geometry.ts";
import { wireKey } from "./wiring.ts";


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
  // 상점에서 산 전선 색을 장착했으면 그 색으로 그린다.
  const { progress } = useProgress();
  const wireColors = WIRE_THEMES[progress.shop.equipped.wire ?? "default"] ?? WIRE_THEMES.default;
  const points = getTerminalPoints(problem);
  const anchors = getTerminalAnchors(problem);
  const maxRow = Math.max(...problem.devices.map(({ position }) => position.row));
  const maxCol = Math.max(...problem.devices.map(({ position }) => position.col));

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
      className="h-auto w-full select-none rounded-2xl border-2 border-slate-300 bg-[#eef1f5]"
      // 기구가 적은 문제에서 상자가 지나치게 커지지 않도록 원래 크기의 1.25배까지만 늘린다.
      style={{ maxWidth: width * 1.25 }}
      role="application"
      aria-label={`${problem.title} 제어판`}
    >
      <defs>
        {/* 배선 덕트: 회색 바탕에 홈이 파인 무늬 */}
        <pattern id="duct" width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="14" height="14" fill="#d5dbe3" />
          <rect x="5" width="4" height="14" fill="#c4ccd6" />
        </pattern>
      </defs>
      {/* 실제 제어판처럼 기구 사이로 배선 덕트를 깐다. */}
      <g aria-hidden>
        {Array.from({ length: maxRow + 2 }, (_, i) => i - 1).map((duct) => (
          <rect key={`duct-${duct}`} x={8} y={ductY(duct) - 18} width={width - 16} height={36} rx={6} fill="url(#duct)" />
        ))}
        {Array.from({ length: maxCol + 1 }, (_, col) => (
          <rect key={`gutter-${col}`} x={gutterX(col) - 12} y={8} width={24} height={height - 16} rx={6} fill="url(#duct)" />
        ))}
      </g>

      {problem.devices.map((device) => (
        <DeviceFace
          key={device.id}
          device={device}
          isOn={power?.energized.has(device.id) ?? false}
        />
      ))}

      {wires.map((wire, index) => {
        const from = anchors.get(wire[0]);
        const to = anchors.get(wire[1]);
        if (!from || !to) return null;
        const path = toRoundedPath(routeWire(from, to, index));
        const label = `${describeTerminal(problem, wire[0])} - ${describeTerminal(problem, wire[1])} 전선 삭제`;
        return (
          <g key={wireKey(wire)}>
            {/* 실제 전선처럼 어두운 피복 테두리 위에 색 선을 겹친다. */}
            <path
              d={path}
              fill="none"
              stroke="#0f172a"
              strokeOpacity={0.35}
              strokeWidth={7}
              strokeLinecap="round"
              strokeLinejoin="round"
              pointerEvents="none"
            />
            <path
              d={path}
              fill="none"
              stroke={wireColors[index % wireColors.length]}
              strokeWidth={4.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              pointerEvents="none"
            />
            {power?.flowing[index] && (
              <path
                d={path}
                fill="none"
                stroke="#fde047"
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
              {/* 금속 단자: 바깥 고리 + 번호가 적힌 머리 */}
              <circle cx={point.x} cy={point.y + 2} r={TERMINAL_RADIUS} fill="#94a3b8" />
              <circle
                cx={point.x}
                cy={point.y}
                r={TERMINAL_RADIUS}
                fill={terminalFill(ref)}
                stroke={terminalStroke(ref)}
                strokeWidth={2.5}
              />
              <text
                x={point.x}
                y={point.y + 4}
                textAnchor="middle"
                className={`pointer-events-none text-[11px] font-extrabold ${
                  ref === pending ? "fill-white" : "fill-slate-700"
                }`}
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
