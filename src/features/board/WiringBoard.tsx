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
  getBoardLayout,
  getCableTies,
  getTerminalAnchors,
  getTerminalSpots,
  type Point,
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
  const layout = getBoardLayout(problem);
  const { width, height, panel, outerBox, conduitX } = layout;
  // 상점에서 산 전선 색을 장착했으면 그 색으로 그린다.
  const { progress } = useProgress();
  const wireColors = WIRE_THEMES[progress.shop.equipped.wire ?? "default"] ?? WIRE_THEMES.default;
  const spots = getTerminalSpots(problem);
  const anchors = getTerminalAnchors(problem);
  const routes = wires.map((wire, index) => {
    const from = anchors.get(wire[0]);
    const to = anchors.get(wire[1]);
    return from && to ? routeWire(from, to, index) : null;
  });
  const ties = getCableTies(
    routes.filter((route): route is Point[] => route !== null),
    layout,
  );

  const terminalFill = (terminal: TerminalRef): string => {
    if (terminal === pending) return "#2563eb";
    if (highlights.hint.has(terminal)) return "#c084fc";
    if (highlights.short.has(terminal)) return "#f87171";
    if (highlights.missing.has(terminal)) return "#fb923c";
    return "url(#screw)";
  };

  const terminalRing = (terminal: TerminalRef): string | null => {
    if (terminal === pending) return "#1d4ed8";
    if (highlights.hint.has(terminal)) return "#9333ea";
    if (highlights.short.has(terminal)) return "#dc2626";
    if (highlights.missing.has(terminal)) return "#ea580c";
    return null;
  };

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full select-none rounded-2xl border-2 border-[#b08850]"
      // 기구가 적은 문제에서 지나치게 커지지 않도록 원래 크기의 1.25배까지만 늘린다.
      style={{ maxWidth: width * 1.25 }}
      role="application"
      aria-label={`${problem.title} 결선판`}
    >
      <defs>
        {/* 합판 나뭇결 */}
        <pattern id="plywood" width="240" height="60" patternUnits="userSpaceOnUse">
          <rect width="240" height="60" fill="#e3c79a" />
          <path d="M0 12 Q60 6 120 13 T240 11" stroke="#d4b07a" strokeWidth="2" fill="none" />
          <path d="M0 31 Q80 37 150 30 T240 33" stroke="#d8b886" strokeWidth="1.5" fill="none" />
          <path d="M0 50 Q50 46 110 51 T240 49" stroke="#cfa972" strokeWidth="1.2" fill="none" />
        </pattern>
        <radialGradient id="screw" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="60%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#94a3b8" />
        </radialGradient>
        {/* 주름진 전선관 */}
        <pattern id="conduit" width="34" height="8" patternUnits="userSpaceOnUse">
          <rect width="34" height="8" fill="#9ca3af" />
          <rect width="34" height="3" fill="#7b8490" />
        </pattern>
      </defs>

      {/* 결선판(합판) */}
      <rect width={width} height={height} fill="url(#plywood)" />

      {/* 제어함 영역 */}
      <rect
        x={panel.x}
        y={panel.y}
        width={panel.width}
        height={panel.height}
        rx={4}
        fill="#ffffff"
        fillOpacity={0.18}
        stroke="#475569"
        strokeWidth={3}
      />
      <text x={panel.x + 12} y={panel.y + 21} className="fill-slate-700 text-[13px] font-extrabold">
        제어함
      </text>

      {/* 바깥 박스 */}
      {outerBox && (
        <g>
          <rect x={outerBox.x} y={outerBox.y + 4} width={outerBox.width} height={outerBox.height} rx={10} fill="#00000033" />
          <rect
            x={outerBox.x}
            y={outerBox.y}
            width={outerBox.width}
            height={outerBox.height}
            rx={10}
            fill="#d1d5db"
            stroke="#6b7280"
            strokeWidth={3}
          />
          <text x={outerBox.x + 4} y={outerBox.y - 10} className="fill-slate-700 text-[12px] font-extrabold">
            {outerBox.slots}구 박스
          </text>
        </g>
      )}

      {[...layout.placements.values()].map((placement) => (
        <DeviceFace
          key={placement.device.id}
          placement={placement}
          isOn={power?.energized.has(placement.device.id) ?? false}
        />
      ))}

      {wires.map((wire, index) => {
        const route = routes[index];
        if (!route) return null;
        const path = toRoundedPath(route);
        const label = `${describeTerminal(problem, wire[0])} - ${describeTerminal(problem, wire[1])} 전선 삭제`;
        return (
          <g key={wireKey(wire)}>
            {/* 실제 전선처럼 어두운 피복 테두리 위에 색 선을 겹친다. */}
            <path
              d={path}
              fill="none"
              stroke="#0f172a"
              strokeOpacity={0.45}
              strokeWidth={5.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              pointerEvents="none"
            />
            <path
              d={path}
              fill="none"
              stroke={wireColors[index % wireColors.length]}
              strokeWidth={3.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              pointerEvents="none"
            />
            {power?.flowing[index] && (
              <path
                d={path}
                fill="none"
                stroke="#fde047"
                strokeWidth={2.5}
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
              strokeWidth={10}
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

      {/* 케이블타이 */}
      <g aria-hidden pointerEvents="none">
        {ties.map((tie) => (
          <rect
            key={`${tie.x},${tie.y}`}
            x={tie.x}
            y={tie.y}
            width={tie.width}
            height={tie.height}
            rx={2}
            fill="#f8fafc"
            stroke="#64748b"
            strokeWidth={1}
          />
        ))}
      </g>

      {/* 전선관: 박스에서 제어함까지. 안으로 지나가는 전선은 가려진다. */}
      {outerBox && (
        <g aria-hidden pointerEvents="none">
          <rect
            x={conduitX - 26}
            y={panel.y + panel.height - 4}
            width={52}
            height={outerBox.y - panel.y - panel.height + 8}
            fill="url(#conduit)"
            stroke="#4b5563"
            strokeWidth={2}
          />
          {/* 커넥터 */}
          <rect x={conduitX - 32} y={panel.y + panel.height - 8} width={64} height={12} rx={3} fill="#4b5563" />
          <rect x={conduitX - 32} y={outerBox.y - 4} width={64} height={12} rx={3} fill="#4b5563" />
          <text
            x={conduitX + 40}
            y={(panel.y + panel.height + outerBox.y) / 2 + 4}
            className="fill-slate-700 text-[11px] font-bold"
          >
            전선관
          </text>
        </g>
      )}

      {problem.devices.flatMap((device) =>
        DEVICE_SPECS[device.kind].terminals.map((terminal) => {
          const ref = toTerminalRef(device.id, terminal.pin);
          const spot = spots.get(ref);
          if (!spot) return null;
          const { point } = spot;
          const detail = describeTerminalDetail(problem, ref);
          const ring = terminalRing(ref);
          // 번호는 전선이 빠지는 반대쪽에 적는다. 소켓 · 단자대 위는 흰 글씨, 박스 뚜껑은 검은 글씨.
          const onDark = !layout.placements.get(device.id)?.outer;
          const labelY =
            spot.exit === "up" ? point.y + TERMINAL_RADIUS + 12 : point.y - TERMINAL_RADIUS - 5;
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
              {ring && <circle cx={point.x} cy={point.y} r={TERMINAL_RADIUS + 5} fill={ring} opacity={0.35} />}
              {/* 나사 머리 */}
              <circle
                cx={point.x}
                cy={point.y}
                r={TERMINAL_RADIUS}
                fill={terminalFill(ref)}
                stroke={ring ?? "#475569"}
                strokeWidth={ring ? 2.5 : 1.5}
              />
              <path
                d={`M ${point.x - 6} ${point.y} H ${point.x + 6} M ${point.x} ${point.y - 6} V ${point.y + 6}`}
                stroke={ref === pending ? "#ffffff" : "#64748b"}
                strokeWidth={2}
                strokeLinecap="round"
                pointerEvents="none"
              />
              <text
                x={point.x}
                y={labelY}
                textAnchor="middle"
                className={`pointer-events-none text-[11px] font-extrabold ${
                  ring ? "fill-amber-300" : onDark ? "fill-white" : "fill-slate-800"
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
