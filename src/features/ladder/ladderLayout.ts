import type { LadderElement, LadderRung, LadderSegment } from "../../domain/types.ts";

// 회로도 격자 크기 (SVG 좌표 단위)
export const SLOT_WIDTH = 84;
export const ROW_HEIGHT = 64;
const RUNG_GAP = 20;
const PADDING_X = 36;
const PADDING_TOP = 44;
const PADDING_BOTTOM = 16;
// 오른쪽 모선 바깥에 회로 설명을 적는 공간
const NOTE_WIDTH = 120;

export interface Line {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

// 요소 하나가 차지하는 칸. (x, y)는 칸의 가운데이며 칸 양 끝까지 선이 이어진다.
export interface PlacedElement {
  element: LadderElement;
  x: number;
  y: number;
}

export interface LadderLayout {
  width: number;
  height: number;
  leftRailX: number;
  rightRailX: number;
  railTop: number;
  railBottom: number;
  lines: Line[];
  elements: PlacedElement[];
  notes: { text: string; x: number; y: number }[];
}

const isLoad = (segment: LadderSegment): segment is LadderElement =>
  segment.type === "coil" || segment.type === "lamp";

const segmentSlots = (segment: LadderSegment): number =>
  segment.type === "parallel"
    ? Math.max(1, ...segment.branches.map((branch) => branch.length))
    : 1;

const segmentRows = (segment: LadderSegment): number =>
  segment.type === "parallel" ? Math.max(1, segment.branches.length) : 1;

// 가로선 하나를 나눈다. 맨 끝의 코일 · 램프는 오른쪽 모선 바로 앞에 붙인다.
const splitRung = (rung: LadderRung) => {
  const last = rung.segments.at(-1);
  return last && isLoad(last)
    ? { body: rung.segments.slice(0, -1), load: last }
    : { body: rung.segments, load: null };
};

const rungSlots = (rung: LadderRung): number => {
  const { body, load } = splitRung(rung);
  return body.reduce((sum, segment) => sum + segmentSlots(segment), 0) + (load ? 1 : 0);
};

const rungRows = (rung: LadderRung): number =>
  Math.max(1, ...rung.segments.map(segmentRows));

export function layoutLadder(rungs: LadderRung[]): LadderLayout {
  const maxSlots = Math.max(1, ...rungs.map(rungSlots));
  const leftRailX = PADDING_X;
  const rightRailX = leftRailX + maxSlots * SLOT_WIDTH;

  const lines: Line[] = [];
  const elements: PlacedElement[] = [];
  const notes: LadderLayout["notes"] = [];

  let rungTop = PADDING_TOP;
  for (const rung of rungs) {
    const y = rungTop + ROW_HEIGHT / 2;
    const { body, load } = splitRung(rung);
    let cursor = leftRailX;

    for (const segment of body) {
      if (segment.type !== "parallel") {
        elements.push({ element: segment, x: cursor + SLOT_WIDTH / 2, y });
        cursor += SLOT_WIDTH;
        continue;
      }

      const blockEnd = cursor + segmentSlots(segment) * SLOT_WIDTH;
      segment.branches.forEach((branch, row) => {
        const branchY = y + row * ROW_HEIGHT;
        branch.forEach((element, index) => {
          elements.push({
            element,
            x: cursor + index * SLOT_WIDTH + SLOT_WIDTH / 2,
            y: branchY,
          });
        });
        // 짧은 가지는 병렬 블록 끝까지 선으로 잇는다.
        const branchEnd = cursor + branch.length * SLOT_WIDTH;
        if (branchEnd < blockEnd) {
          lines.push({ x1: branchEnd, y1: branchY, x2: blockEnd, y2: branchY });
        }
      });
      if (segment.branches.length > 1) {
        const bottomY = y + (segment.branches.length - 1) * ROW_HEIGHT;
        lines.push({ x1: cursor, y1: y, x2: cursor, y2: bottomY });
        lines.push({ x1: blockEnd, y1: y, x2: blockEnd, y2: bottomY });
      }
      cursor = blockEnd;
    }

    const loadStart = load ? rightRailX - SLOT_WIDTH : rightRailX;
    if (cursor < loadStart) {
      lines.push({ x1: cursor, y1: y, x2: loadStart, y2: y });
    }
    if (load) {
      elements.push({ element: load, x: rightRailX - SLOT_WIDTH / 2, y });
    }
    if (rung.note) {
      notes.push({ text: rung.note, x: rightRailX + 14, y });
    }

    rungTop += rungRows(rung) * ROW_HEIGHT + RUNG_GAP;
  }

  const railBottom = rungTop - RUNG_GAP;
  return {
    width: rightRailX + NOTE_WIDTH,
    height: railBottom + PADDING_BOTTOM,
    leftRailX,
    rightRailX,
    railTop: PADDING_TOP - 14,
    railBottom,
    lines,
    elements,
    notes,
  };
}
