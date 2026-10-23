import { DEVICE_SPECS, toTerminalRef } from "../../domain/devices.ts";
import type { DeviceInstance, Problem, TerminalRef } from "../../domain/types.ts";

// 제어판 격자 한 칸과 기구 상자 크기 (SVG 좌표 단위)
// 기구 줄 사이에는 전선이 지나가는 가로 덕트, 기구 사이에는 세로 통로가 있다.
export const BOX_WIDTH = 200;
export const BOX_HEIGHT = 160;
export const DUCT_HEIGHT = 60;
export const GUTTER_WIDTH = 40;
export const CELL_WIDTH = BOX_WIDTH + GUTTER_WIDTH;
export const CELL_HEIGHT = BOX_HEIGHT + DUCT_HEIGHT;

const TERMINALS_PER_ROW = 4;
const TERMINAL_GAP = 44;
const TERMINAL_TOP = 78;
export const TERMINAL_RADIUS = 14;

export interface Point {
  x: number;
  y: number;
}

// 맨 위에도 덕트 하나, 맨 왼쪽에도 통로 하나를 둔다.
export const getDeviceOrigin = (device: DeviceInstance): Point => ({
  x: GUTTER_WIDTH + device.position.col * CELL_WIDTH,
  y: DUCT_HEIGHT + device.position.row * CELL_HEIGHT,
});

// 기구마다 한 줄에 놓는 단자 수 (12핀 소켓은 6개씩 두 줄)
const perRowOf = (device: DeviceInstance): number =>
  DEVICE_SPECS[device.kind].perRow ?? TERMINALS_PER_ROW;

// 단자는 상자 안에 한 줄씩, 가운데 정렬로 배치한다. 한 줄에 많으면 간격을 좁힌다.
export const getTerminalPoint = (
  device: DeviceInstance,
  terminalIndex: number,
  terminalCount: number,
): Point => {
  const origin = getDeviceOrigin(device);
  const perRow = perRowOf(device);
  const gap = Math.min(TERMINAL_GAP, (BOX_WIDTH - 40) / Math.max(1, perRow - 1));
  const row = Math.floor(terminalIndex / perRow);
  const column = terminalIndex % perRow;
  const itemsInRow = Math.min(perRow, terminalCount - row * perRow);
  const rowWidth = (itemsInRow - 1) * gap;

  return {
    x: origin.x + BOX_WIDTH / 2 - rowWidth / 2 + column * gap,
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
    width: GUTTER_WIDTH + (maxCol + 1) * CELL_WIDTH,
    height: DUCT_HEIGHT + (maxRow + 1) * CELL_HEIGHT,
  };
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

// 단자에서 전선이 빠져나가는 덕트 번호. -1은 맨 위 덕트, n은 n번째 기구 줄 아래 덕트.
// 단자가 두 줄인 기구는 윗줄은 위 덕트로, 아랫줄은 아래 덕트로 빠져 다른 단자를 지나지 않는다.
interface TerminalAnchor {
  point: Point;
  duct: number;
  col: number;
}

export const getTerminalAnchors = (problem: Problem): Map<TerminalRef, TerminalAnchor> => {
  const anchors = new Map<TerminalRef, TerminalAnchor>();
  for (const device of problem.devices) {
    const terminals = DEVICE_SPECS[device.kind].terminals;
    const perRow = perRowOf(device);
    const twoRows = terminals.length > perRow;
    terminals.forEach((terminal, index) => {
      const isTopRow = index < perRow;
      anchors.set(toTerminalRef(device.id, terminal.pin), {
        point: getTerminalPoint(device, index, terminals.length),
        duct: twoRows && isTopRow ? device.position.row - 1 : device.position.row,
        col: device.position.col,
      });
    });
  }
  return anchors;
};

export const ductY = (duct: number): number => DUCT_HEIGHT / 2 + (duct + 1) * CELL_HEIGHT;
export const gutterX = (col: number): number => GUTTER_WIDTH / 2 + col * CELL_WIDTH;

// 전선 경로의 꺾이는 점들. 실제 배선처럼 수직 · 수평으로만 움직인다.
// index마다 덕트 안에서 조금씩 다른 높이(차선)를 써서 전선이 겹치지 않게 한다.
export const routeWire = (
  from: TerminalAnchor,
  to: TerminalAnchor,
  index: number,
): Point[] => {
  const [a, b] = from.duct <= to.duct ? [from, to] : [to, from];
  const lane = (index % 7) - 3;
  const yA = ductY(a.duct) + lane * 7;
  if (a.duct === b.duct) {
    return [a.point, { x: a.point.x, y: yA }, { x: b.point.x, y: yA }, b.point];
  }
  // 덕트가 다르면 세로 통로를 타고 내려간다.
  const yB = ductY(b.duct) + lane * 7;
  const x = gutterX(b.col) + lane * 4;
  return [
    a.point,
    { x: a.point.x, y: yA },
    { x, y: yA },
    { x, y: yB },
    { x: b.point.x, y: yB },
    b.point,
  ];
};

// 꺾이는 점들을 모서리가 살짝 둥근 SVG 경로로 바꾼다.
export const toRoundedPath = (points: Point[], radius = 8): string => {
  const parts = [`M ${points[0].x} ${points[0].y}`];
  for (let i = 1; i < points.length - 1; i += 1) {
    const [prev, corner, next] = [points[i - 1], points[i], points[i + 1]];
    const inLength = Math.hypot(corner.x - prev.x, corner.y - prev.y);
    const outLength = Math.hypot(next.x - corner.x, next.y - corner.y);
    const r = Math.min(radius, inLength / 2, outLength / 2);
    if (r === 0) continue;
    const before = {
      x: corner.x - ((corner.x - prev.x) / inLength) * r,
      y: corner.y - ((corner.y - prev.y) / inLength) * r,
    };
    const after = {
      x: corner.x + ((next.x - corner.x) / outLength) * r,
      y: corner.y + ((next.y - corner.y) / outLength) * r,
    };
    parts.push(`L ${before.x} ${before.y}`, `Q ${corner.x} ${corner.y} ${after.x} ${after.y}`);
  }
  const last = points[points.length - 1];
  parts.push(`L ${last.x} ${last.y}`);
  return parts.join(" ");
};
