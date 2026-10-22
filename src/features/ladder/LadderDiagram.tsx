import type { LadderElement, Problem } from "../../domain/types.ts";
import { layoutLadder, SLOT_WIDTH, type PlacedElement } from "./ladderLayout.ts";

// 접점 · 코일 기호의 반폭. 기호 바깥은 칸 끝까지 선으로 잇는다.
const SYMBOL_HALF = 14;
const STROKE = "#334155";

const describeElement = (element: LadderElement): string => {
  if (element.type === "contact") {
    const kind = element.normally === "NO" ? "a접점" : "b접점";
    return `${element.label} ${element.timed ? `한시 ${kind}` : kind}`;
  }
  return `${element.label} ${element.type === "coil" ? "코일" : "표시등"}`;
};

function ElementSymbol({ element, x, y }: PlacedElement) {
  const half = SLOT_WIDTH / 2;
  const leads = (
    <>
      <line x1={x - half} y1={y} x2={x - SYMBOL_HALF} y2={y} />
      <line x1={x + SYMBOL_HALF} y1={y} x2={x + half} y2={y} />
    </>
  );

  let body;
  if (element.type === "contact") {
    const gap = 7;
    body = (
      <>
        <line x1={x - SYMBOL_HALF} y1={y} x2={x - gap} y2={y} />
        <line x1={x + gap} y1={y} x2={x + SYMBOL_HALF} y2={y} />
        <line x1={x - gap} y1={y - 12} x2={x - gap} y2={y + 12} />
        <line x1={x + gap} y1={y - 12} x2={x + gap} y2={y + 12} />
        {element.normally === "NC" && (
          <line x1={x - gap - 6} y1={y + 12} x2={x + gap + 6} y2={y - 12} />
        )}
        {element.timed && (
          // 한시 접점: 접점 아래 반원 표시
          <>
            <line x1={x} y1={y + 12} x2={x} y2={y + 18} />
            <path d={`M ${x - 8} ${y + 24} A 8 8 0 0 1 ${x + 8} ${y + 24}`} />
          </>
        )}
      </>
    );
  } else {
    body = (
      <>
        <circle cx={x} cy={y} r={SYMBOL_HALF} fill="#ffffff" />
        {element.type === "lamp" && (
          <>
            <line x1={x - 10} y1={y - 10} x2={x + 10} y2={y + 10} />
            <line x1={x - 10} y1={y + 10} x2={x + 10} y2={y - 10} />
          </>
        )}
      </>
    );
  }

  return (
    <g stroke={STROKE} strokeWidth={2} fill="none">
      <title>{describeElement(element)}</title>
      {leads}
      {body}
      <text
        x={x}
        y={y - 20}
        textAnchor="middle"
        stroke="none"
        className="fill-slate-800 text-[12px] font-semibold"
      >
        {element.label}
      </text>
    </g>
  );
}

export default function LadderDiagram({ problem }: { problem: Problem }) {
  const layout = layoutLadder(problem.ladder);

  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      className="h-auto w-full rounded-xl border border-slate-200 bg-white"
      role="img"
      aria-label={`${problem.title} 회로도`}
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
        <ElementSymbol key={index} {...placed} />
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
