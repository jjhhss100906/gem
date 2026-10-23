import type { SchematicPart, SchematicPoint } from "./types.ts";

// 회로도를 짧게 적기 위한 도우미. 부품은 (x, y)에서 아래로(가로면 오른쪽으로) span칸 차지한다.
interface Options {
  label?: string;
  span?: number;
  horizontal?: boolean;
}

const ends = (x: number, y: number, options: Options = {}) => {
  const span = options.span ?? 2;
  const end: SchematicPoint = options.horizontal ? [x + span, y] : [x, y + span];
  return [[x, y], end] as const;
};

type Pins = readonly [string, string];

const contact =
  (normally: "NO" | "NC", extra: { timed?: boolean; flicker?: boolean } = {}) =>
  (ref: string, pins: Pins, x: number, y: number, options?: Options): SchematicPart => ({
    kind: "contact",
    normally,
    ...extra,
    ref,
    pins,
    at: ends(x, y, options),
    label: options?.label,
  });

// a접점 · b접점
export const a = contact("NO");
export const b = contact("NC");
// 타이머 한시 a · b접점
export const ta = contact("NO", { timed: true });
export const tb = contact("NC", { timed: true });
// 플리커 릴레이 a · b접점
export const fa = contact("NO", { flicker: true });
export const fb = contact("NC", { flicker: true });

const load =
  (kind: "coil" | "lamp" | "buzzer") =>
  (ref: string, pins: Pins, x: number, y: number, options?: Options): SchematicPart => ({
    kind,
    ref,
    pins,
    at: ends(x, y, options),
    label: options?.label,
  });

export const coil = load("coil");
export const lamp = load("lamp");
export const buzzer = load("buzzer");

// 셀렉터 스위치 한쪽 접점 (공통 단자 → A 또는 M)
export const sel = (
  ref: string,
  pins: Pins,
  position: "A" | "M",
  x: number,
  y: number,
  options?: Options,
): SchematicPart => ({ kind: "selector", position, ref, pins, at: ends(x, y, options), label: options?.label });

// 세로 · 가로 전선
export const v = (x: number, y1: number, y2: number) =>
  [[x, y1], [x, y2]] as const satisfies readonly [SchematicPoint, SchematicPoint];
export const h = (y: number, x1: number, x2: number) =>
  [[x1, y], [x2, y]] as const satisfies readonly [SchematicPoint, SchematicPoint];

// 맨 위(R) · 맨 아래(T) 선
export const rails = (width: number, height: number) => [h(0, 0, width), h(height, 0, width)];
