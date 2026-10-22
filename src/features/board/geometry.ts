import { DEVICE_SPECS, toTerminalRef } from "../../domain/devices.ts";
import type { DeviceInstance, Problem, TerminalRef } from "../../domain/types.ts";

// 제어판 격자 한 칸과 기구 상자 크기 (SVG 좌표 단위)
export const CELL_WIDTH = 230;
export const CELL_HEIGHT = 190;
export const BOX_WIDTH = 200;
export const BOX_HEIGHT = 160;
export const BOARD_PADDING = 20;

const TERMINALS_PER_ROW = 4;
const TERMINAL_GAP = 44;
const TERMINAL_TOP = 78;
export const TERMINAL_RADIUS = 11;

export interface Point {
  x: number;
  y: number;
}

export const getDeviceOrigin = (device: DeviceInstance): Point => ({
  x: BOARD_PADDING + device.position.col * CELL_WIDTH,
  y: BOARD_PADDING + device.position.row * CELL_HEIGHT,
});

// 단자는 상자 안에 한 줄 최대 4개씩, 가운데 정렬로 배치한다.
export const getTerminalPoint = (
  device: DeviceInstance,
  terminalIndex: number,
  terminalCount: number,
): Point => {
  const origin = getDeviceOrigin(device);
  const row = Math.floor(terminalIndex / TERMINALS_PER_ROW);
  const column = terminalIndex % TERMINALS_PER_ROW;
  const itemsInRow = Math.min(
    TERMINALS_PER_ROW,
    terminalCount - row * TERMINALS_PER_ROW,
  );
  const rowWidth = (itemsInRow - 1) * TERMINAL_GAP;

  return {
    x: origin.x + BOX_WIDTH / 2 - rowWidth / 2 + column * TERMINAL_GAP,
    y: origin.y + TERMINAL_TOP + row * TERMINAL_GAP,
  };
};

export const getTerminalPoints = (problem: Problem): Map<TerminalRef, Point> => {
  const points = new Map<TerminalRef, Point>();
  for (const device of problem.devices) {
    const terminals = DEVICE_SPECS[device.kind].terminals;
    terminals.forEach((terminal, index) => {
      points.set(
        toTerminalRef(device.id, terminal.pin),
        getTerminalPoint(device, index, terminals.length),
      );
    });
  }
  return points;
};

export const getBoardSize = (problem: Problem): { width: number; height: number } => {
  const maxCol = Math.max(...problem.devices.map(({ position }) => position.col));
  const maxRow = Math.max(...problem.devices.map(({ position }) => position.row));
  return {
    width: BOARD_PADDING * 2 + maxCol * CELL_WIDTH + BOX_WIDTH,
    height: BOARD_PADDING * 2 + maxRow * CELL_HEIGHT + BOX_HEIGHT,
  };
};

// 전선이 겹쳐 보이지 않도록 살짝 휘어진 곡선으로 그린다.
export const getWirePath = (from: Point, to: Point, bend: number): string => {
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const controlX = midX - (dy / length) * bend;
  const controlY = midY + (dx / length) * bend;
  return `M ${from.x} ${from.y} Q ${controlX} ${controlY} ${to.x} ${to.y}`;
};

// 좁은 화면에서는 기구를 columns열로 다시 배치한다 (원래 순서: 위 → 아래, 왼쪽 → 오른쪽).
export const reflowDevices = (problem: Problem, columns: number): Problem => {
  const maxCol = Math.max(...problem.devices.map(({ position }) => position.col));
  if (maxCol < columns) return problem;
  const ordered = [...problem.devices].sort(
    (a, b) => a.position.row - b.position.row || a.position.col - b.position.col,
  );
  return {
    ...problem,
    devices: ordered.map((device, index) => ({
      ...device,
      position: { col: index % columns, row: Math.floor(index / columns) },
    })),
  };
};

// 전선이 휘는 정도. 같은 높이의 단자를 잇는 긴 전선은 사이에 있는 단자를 지나가
// 그 단자에서 나온 선처럼 보이지 않도록 거리에 비례해 크게 휜다.
export const getWireBend = (from: Point, to: Point, index: number): number => {
  const base = 18 + (index % 3) * 10;
  const dx = Math.abs(to.x - from.x);
  const dy = Math.abs(to.y - from.y);
  return dy < TERMINAL_RADIUS * 2 ? Math.max(base, dx * 0.5) : base;
};
