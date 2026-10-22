import type { LadderElement, LadderRung } from "../../domain/types.ts";
import { layoutLadder } from "./ladderLayout.ts";
import { ElementSymbol, STROKE } from "./LadderSymbol";

interface LadderDiagramProps {
  rungs: LadderRung[];
  // 화면 낭독기용 이름 (예: "샘플 1 회로도")
  label: string;
  // 동작 체험 중이면 요소별 상태 (접점 붙음 · 코일 켜짐)
  getActive?: (element: LadderElement) => boolean;
}

export default function LadderDiagram({ rungs, label, getActive }: LadderDiagramProps) {
  const layout = layoutLadder(rungs);

  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      className="h-auto w-full rounded-xl border border-slate-200 bg-white"
      // 작은 회로가 지나치게 커지지 않도록 원래 크기의 1.5배까지만 늘린다.
      style={{ maxWidth: layout.width * 1.5 }}
      role="img"
      aria-label={label}
    >
      <g stroke={STROKE} strokeWidth={2.5}>
        <line
          x1={layout.leftRailX}
          y1={layout.railTop}
          x2={layout.leftRailX}
          y2={layout.railBottom}
        />
        <line
          x1={layout.rightRailX}
          y1={layout.railTop}
          x2={layout.rightRailX}
          y2={layout.railBottom}
        />
      </g>
      <text
        x={layout.leftRailX}
        y={layout.railTop - 8}
        textAnchor="middle"
        className="fill-slate-900 text-[13px] font-bold"
      >
        R
      </text>
      <text
        x={layout.rightRailX}
        y={layout.railTop - 8}
        textAnchor="middle"
        className="fill-slate-900 text-[13px] font-bold"
      >
        T
      </text>

      <g stroke={STROKE} strokeWidth={2}>
        {layout.lines.map((line, index) => (
          <line key={index} {...line} />
        ))}
      </g>

      {layout.elements.map((placed, index) => (
        <ElementSymbol key={index} {...placed} active={getActive?.(placed.element)} />
      ))}

      {layout.notes.map((note) => (
        <text
          key={`${note.text}-${note.y}`}
          x={note.x}
          y={note.y + 4}
          className="fill-slate-500 text-[12px]"
        >
          {note.text}
        </text>
      ))}
    </svg>
  );
}
