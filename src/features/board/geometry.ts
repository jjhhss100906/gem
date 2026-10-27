import { DEVICE_SPECS, toTerminalRef } from "../../domain/devices.ts";
import type { DeviceInstance, DeviceKind, Problem, TerminalRef } from "../../domain/types.ts";

// 실제 시험장 결선판을 본뜬 배치 (SVG 좌표 단위)
// - 합판 위에 제어함 영역이 있고, 소켓(MC · EOCR 12핀, 릴레이 · 타이머 · FR · FLS 8핀)과
//   단자대(전원, LS)가 줄지어 붙는다. 기구 줄 사이 · 기구 사이 빈자리로 전선 다발이 지나간다.
// - 푸시버튼 · 램프 · 부저 · 셀렉터 스위치는 제어함 밖 박스 뚜껑에 달리고,
//   박스에서 나온 전선은 전선관 하나를 지나 제어함으로 들어간다.
export const MARGIN = 28;
export const PANEL_HEADER = 30;
export const BOX_WIDTH = 220;
export const BOX_HEIGHT = 150;
export const GUTTER_WIDTH = 40;
export const CHANNEL_HEIGHT = 64;
export const CELL_WIDTH = BOX_WIDTH + GUTTER_WIDTH;
export const CELL_HEIGHT = BOX_HEIGHT + CHANNEL_HEIGHT;
// 제어함과 박스 사이 전선관 길이
export const CONDUIT_LENGTH = 90;
// 박스 안: 위쪽은 전선이 모이는 자리, 아래는 뚜껑에 달린 기구
export const OUTER_CHANNEL = 44;
export const ITEM_WIDTH = 110;
export const ITEM_HEIGHT = 140;
export const OUTER_PADDING = 18;

export const TERMINAL_RADIUS = 11;
const SOCKET_GAP = 34;
const ITEM_TERMINAL_GAP = 32;
const MAX_COLUMNS = 4;

export interface Point {
  x: number;
  y: number;
}

// 제어함 밖 박스에 다는 기구
const OUTER_KINDS: ReadonlySet<DeviceKind> = new Set(["PB_NO", "PB_NC", "LAMP", "BZ", "SS"]);
export const isOuterDevice = (device: DeviceInstance): boolean => OUTER_KINDS.has(device.kind);

// 제어함 안 기구 줄: 전원 · MCCB · 퓨즈 · EOCR · MC가 맨 위, 릴레이 · 타이머류가 가운데,
// LS · 전동기 단자대가 맨 아래
const TOP_KINDS: ReadonlySet<DeviceKind> = new Set(["POWER", "SUPPLY", "MCCB", "FUSE", "EOCR", "MC"]);
const BOTTOM_KINDS: ReadonlySet<DeviceKind> = new Set(["LS", "MOTOR"]);
const panelGroupOf = (kind: DeviceKind): number => {
  if (TOP_KINDS.has(kind)) return 0;
  if (BOTTOM_KINDS.has(kind)) return 2;
  return 1;
};

const TERMINAL_BLOCKS: ReadonlySet<DeviceKind> = new Set(["POWER", "SUPPLY", "LS", "MOTOR"]);
export const isTerminalBlock = (kind: DeviceKind): boolean => TERMINAL_BLOCKS.has(kind);

export interface DevicePlacement {
  device: DeviceInstance;
  // 기구가 차지하는 칸의 왼쪽 위
  x: number;
  y: number;
  outer: boolean;
  col: number;
  row: number;
}

export interface BoardLayout {
  width: number;
  height: number;
  columns: number;
  rows: number;
  panel: { x: number; y: number; width: number; height: number };
  // 바깥 박스가 없으면 null
  outerBox: { x: number; y: number; width: number; height: number; slots: number } | null;
  conduitX: number;
  placements: Map<string, DevicePlacement>;
}

// 기구 위치(position)의 열 수를 그대로 따른다. 좁은 화면에서는 reflowDevices로 열을 줄인다.
const columnsOf = (problem: Problem): number =>
  Math.min(MAX_COLUMNS, Math.max(1, ...problem.devices.map(({ position }) => position.col + 1)));

export const channelY = (channel: number): number =>
  MARGIN + PANEL_HEADER + CHANNEL_HEIGHT / 2 + (channel + 1) * CELL_HEIGHT;
export const gutterX = (col: number): number => MARGIN + GUTTER_WIDTH / 2 + col * CELL_WIDTH;

export const getBoardLayout = (problem: Problem): BoardLayout => {
  const columns = columnsOf(problem);
  const inner = problem.devices.filter((device) => !isOuterDevice(device));
  const outer = problem.devices.filter(isOuterDevice);

  // 같은 무리끼리 한 줄에 놓고, 무리가 바뀌면 새 줄에서 시작한다.
  const placements = new Map<string, DevicePlacement>();
  let row = -1;
  let col = columns;
  let lastGroup = -1;
  let usedColumns = 1;
  for (const group of [0, 1, 2]) {
    for (const device of inner.filter(({ kind }) => panelGroupOf(kind) === group)) {
      if (group !== lastGroup || col >= columns) {
        row += 1;
        col = 0;
        lastGroup = group;
      }
      placements.set(device.id, {
        device,
        x: MARGIN + GUTTER_WIDTH + col * CELL_WIDTH,
        y: MARGIN + PANEL_HEADER + CHANNEL_HEIGHT + row * CELL_HEIGHT,
        outer: false,
        col,
        row,
      });
      col += 1;
      usedColumns = Math.max(usedColumns, col);
    }
  }
  const rows = Math.max(1, row + 1);

  const outerWidth = outer.length * ITEM_WIDTH + OUTER_PADDING * 2;
  const panelWidth = Math.max(usedColumns * CELL_WIDTH + GUTTER_WIDTH, outer.length > 0 ? outerWidth : 0);
  const panelHeight = PANEL_HEADER + CHANNEL_HEIGHT + rows * CELL_HEIGHT;
  const panel = { x: MARGIN, y: MARGIN, width: panelWidth, height: panelHeight };
  const conduitX = panel.x + panel.width / 2;

  let outerBox: BoardLayout["outerBox"] = null;
  if (outer.length > 0) {
    const box = {
      x: conduitX - outerWidth / 2,
      y: panel.y + panel.height + CONDUIT_LENGTH,
      width: outerWidth,
      height: OUTER_CHANNEL + ITEM_HEIGHT,
      // 시험장에서 쓰는 박스 크기 (4구 · 6구 · 8구)
      slots: outer.length <= 4 ? 4 : outer.length <= 6 ? 6 : 8,
    };
    outerBox = box;
    outer.forEach((device, index) => {
      placements.set(device.id, {
        device,
        x: box.x + OUTER_PADDING + index * ITEM_WIDTH,
        y: box.y + OUTER_CHANNEL,
        outer: true,
        col: index,
        row: rows,
      });
    });
  }

  const height = outerBox ? outerBox.y + outerBox.height + MARGIN : panel.y + panel.height + MARGIN;
  return {
    width: panel.width + MARGIN * 2,
    height,
    columns,
    rows,
    panel,
    outerBox,
    conduitX,
    placements,
  };
};

export const getBoardSize = (problem: Problem): { width: number; height: number } => {
  const { width, height } = getBoardLayout(problem);
  return { width, height };
};

// 기구 위에 놓인 단자 하나. exit는 전선이 빠져나가는 쪽.
export interface TerminalSpot {
  point: Point;
  exit: "up" | "down";
}

const perRowOf = (device: DeviceInstance): number => DEVICE_SPECS[device.kind].perRow ?? 4;

export const terminalSpotsOf = (placement: DevicePlacement): TerminalSpot[] => {
  const { device, x, y } = placement;
  const terminals = DEVICE_SPECS[device.kind].terminals;

  if (placement.outer) {
    // 박스 뚜껑 기구: 단자가 위쪽에 한 줄, 전선은 박스 위쪽 모이는 자리로 올라간다.
    const rowWidth = (terminals.length - 1) * ITEM_TERMINAL_GAP;
    return terminals.map((_, index) => ({
      point: { x: x + ITEM_WIDTH / 2 - rowWidth / 2 + index * ITEM_TERMINAL_GAP, y: y + 18 },
      exit: "up",
    }));
  }

  if (isTerminalBlock(device.kind)) {
    // 단자대: 칸 아래쪽에 한 줄, 전선은 아래로 빠진다.
    const rowWidth = (terminals.length - 1) * SOCKET_GAP;
    return terminals.map((_, index) => ({
      point: { x: x + BOX_WIDTH / 2 - rowWidth / 2 + index * SOCKET_GAP, y: y + BOX_HEIGHT - 34 },
      exit: "down",
    }));
  }

  // 소켓: 윗줄 단자는 위로, 아랫줄 단자는 아래로 빠져 다른 단자를 지나지 않는다.
  const perRow = perRowOf(device);
  return terminals.map((_, index) => {
    const isTop = index < perRow;
    const column = index % perRow;
    const rowWidth = (perRow - 1) * SOCKET_GAP;
    return {
      point: {
        x: x + BOX_WIDTH / 2 - rowWidth / 2 + column * SOCKET_GAP,
        y: isTop ? y + 22 : y + BOX_HEIGHT - 22,
      },
      exit: isTop ? "up" : "down",
    };
  });
};

// 소켓 몸통 너비 (단자 줄 너비 + 양옆 여유)
export const socketWidthOf = (device: DeviceInstance): number => {
  const count = isTerminalBlock(device.kind)
    ? DEVICE_SPECS[device.kind].terminals.length
    : perRowOf(device);
  return (count - 1) * SOCKET_GAP + 46;
};

export const getTerminalSpots = (problem: Problem): Map<TerminalRef, TerminalSpot> => {
  const spots = new Map<TerminalRef, TerminalSpot>();
  for (const placement of getBoardLayout(problem).placements.values()) {
    const terminals = DEVICE_SPECS[placement.device.kind].terminals;
    terminalSpotsOf(placement).forEach((spot, index) => {
      spots.set(toTerminalRef(placement.device.id, terminals[index].pin), spot);
    });
  }
  return spots;
};

export const getTerminalPoints = (problem: Problem): Map<TerminalRef, Point> =>
  new Map([...getTerminalSpots(problem)].map(([ref, spot]) => [ref, spot.point]));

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

// 단자에서 전선이 빠져나가 닿는 길. duct -1은 제어함 맨 위, n은 n번째 기구 줄 아래.
// 박스 기구는 박스 안 모이는 자리(outerY)로 올라간 뒤 전선관(conduitX)을 지나 제어함 맨 아래 길(lastDuct)로 들어간다.
export interface TerminalAnchor {
  point: Point;
  duct: number;
  ductY: number;
  col: number;
  outer: boolean;
  lastDuct: number;
  conduitX: number;
}

export const getTerminalAnchors = (problem: Problem): Map<TerminalRef, TerminalAnchor> => {
  const layout = getBoardLayout(problem);
  const lastDuct = layout.rows - 1;
  const anchors = new Map<TerminalRef, TerminalAnchor>();
  for (const placement of layout.placements.values()) {
    const terminals = DEVICE_SPECS[placement.device.kind].terminals;
    terminalSpotsOf(placement).forEach((spot, index) => {
      const duct = placement.outer
        ? layout.rows
        : spot.exit === "up"
          ? placement.row - 1
          : placement.row;
      anchors.set(toTerminalRef(placement.device.id, terminals[index].pin), {
        point: spot.point,
        duct,
        ductY: placement.outer ? placement.y - OUTER_CHANNEL / 2 : channelY(duct),
        col: placement.col,
        outer: placement.outer,
        lastDuct,
        conduitX: layout.conduitX,
      });
    });
  }
  return anchors;
};

// 전선 경로의 꺾이는 점들. 실제 배선처럼 수직 · 수평으로만 움직이고,
// index마다 조금씩 다른 차선을 써서 다발로 나란히 지나간다.
export const routeWire = (
  from: TerminalAnchor,
  to: TerminalAnchor,
  index: number,
): Point[] => {
  const [a, b] = from.duct <= to.duct ? [from, to] : [to, from];
  const lane = (index % 9) - 4;
  const yA = a.ductY + lane * 5;
  const yB = b.ductY + lane * 5;
  if (a.duct === b.duct) {
    return [a.point, { x: a.point.x, y: yA }, { x: b.point.x, y: yA }, b.point];
  }

  if (b.outer) {
    // 제어함 맨 아래 길까지 내려온 뒤 전선관을 지나 박스로 간다.
    const yLast = channelY(a.lastDuct) + lane * 5;
    const conduit = a.conduitX + lane * 3;
    const down: Point[] =
      a.duct === a.lastDuct
        ? [a.point, { x: a.point.x, y: yLast }]
        : [
            a.point,
            { x: a.point.x, y: yA },
            { x: gutterX(a.col) + lane * 4, y: yA },
            { x: gutterX(a.col) + lane * 4, y: yLast },
          ];
    return [
      ...down,
      { x: conduit, y: yLast },
      { x: conduit, y: yB },
      { x: b.point.x, y: yB },
      b.point,
    ];
  }

  // 길이 다르면 기구 사이 빈자리를 타고 내려간다.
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

// 케이블타이 자리: 여러 전선이 나란히 지나가는 곳마다 일정 간격으로 묶는다.
export interface CableTie {
  x: number;
  y: number;
  width: number;
  height: number;
}

const TIE_STEP = 130;

export const getCableTies = (routes: readonly Point[][], layout: BoardLayout): CableTie[] => {
  const horizontal: { y: number; x1: number; x2: number }[] = [];
  const vertical: { x: number; y1: number; y2: number }[] = [];
  for (const points of routes) {
    for (let i = 1; i < points.length; i += 1) {
      const [p, q] = [points[i - 1], points[i]];
      if (p.y === q.y && p.x !== q.x) {
        horizontal.push({ y: p.y, x1: Math.min(p.x, q.x), x2: Math.max(p.x, q.x) });
      } else if (p.x === q.x && p.y !== q.y) {
        vertical.push({ x: p.x, y1: Math.min(p.y, q.y), y2: Math.max(p.y, q.y) });
      }
    }
  }

  const ties: CableTie[] = [];
  const bands = [
    ...Array.from({ length: layout.rows + 1 }, (_, i) => channelY(i - 1)),
    ...(layout.outerBox ? [layout.outerBox.y + OUTER_CHANNEL / 2] : []),
  ];
  for (const band of bands) {
    for (let x = layout.panel.x + 70; x < layout.panel.x + layout.panel.width; x += TIE_STEP) {
      const ys = horizontal
        .filter((s) => Math.abs(s.y - band) <= 24 && s.x1 < x - 4 && s.x2 > x + 4)
        .map((s) => s.y);
      if (ys.length >= 2) {
        const top = Math.min(...ys) - 6;
        ties.push({ x: x - 3, y: top, width: 6, height: Math.max(...ys) + 6 - top });
      }
    }
  }
  for (let col = 0; col <= layout.columns; col += 1) {
    const gx = gutterX(col);
    for (let y = channelY(-1) + 60; y < layout.panel.y + layout.panel.height; y += TIE_STEP) {
      const xs = vertical
        .filter((s) => Math.abs(s.x - gx) <= 18 && s.y1 < y - 4 && s.y2 > y + 4)
        .map((s) => s.x);
      if (xs.length >= 2) {
        const left = Math.min(...xs) - 6;
        ties.push({ x: left, y: y - 3, width: Math.max(...xs) + 6 - left, height: 6 });
      }
    }
  }
  return ties;
};

// 꺾이는 점들을 모서리가 살짝 둥근 SVG 경로로 바꾼다.
export const toRoundedPath = (points: Point[], radius = 6): string => {
  const parts = [`M ${points[0].x} ${points[0].y}`];
  for (let i = 1; i < points.length - 1; i += 1) {
    const [prev, corner, next] = [points[i - 1], points[i], points[i + 1]];
    const inLength = Math.hypot(corner.x - prev.x, corner.y - prev.y);
    const outLength = Math.hypot(next.x - corner.x, next.y - corner.y);
    const r = Math.min(radius, inLength / 2, outLength / 2);
    if (r === 0) {
      parts.push(`L ${corner.x} ${corner.y}`);
      continue;
    }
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
