import type { LadderElement } from "../../domain/types.ts";
// 기호 하나가 차지하는 칸 너비 (퀴즈 · 설명서의 작은 기호 그림)
export const SLOT_WIDTH = 84;

interface PlacedElement {
  element: LadderElement;
  x: number;
  y: number;
}

// 접점 · 코일 기호의 반폭. 기호 바깥은 칸 끝까지 선으로 잇는다.
const SYMBOL_HALF = 14;
export const STROKE = "#334155";

export const describeElement = (element: LadderElement): string => {
  if (element.type === "contact") {
    const kind = element.normally === "NO" ? "a접점" : "b접점";
    return `${element.label} ${element.timed ? `한시 ${kind}` : kind}`;
  }
  return `${element.label} ${element.type === "coil" ? "코일" : "표시등"}`;
};

// 램프 이름 첫 글자로 켜졌을 때 색을 정한다 (RL 빨강, GL 초록, YL 노랑).
const LAMP_COLORS: Record<string, string> = {
  R: "#ef4444",
  G: "#22c55e",
  Y: "#facc15",
  W: "#f1f5f9",
};

export const lampColor = (label: string): string => LAMP_COLORS[label[0]] ?? "#fbbf24";

// 동작 체험에서 쓰는 상태. 접점은 붙어 있으면, 코일 · 램프는 켜져 있으면 true.
// 값이 없으면 상태 없이 기본 색으로 그린다.
const describeState = (element: LadderElement, active: boolean): string => {
  if (element.type === "contact") return active ? "붙어 있음" : "떨어져 있음";
  return active ? "켜짐" : "꺼짐";
};

export function ElementSymbol({
  element,
  x,
  y,
  active,
}: PlacedElement & { active?: boolean }) {
  const half = SLOT_WIDTH / 2;
  let stroke = STROKE;
  let fill = "#ffffff";
  if (active !== undefined && element.type === "contact") {
    stroke = active ? "#16a34a" : "#94a3b8";
  } else if (active && element.type === "coil") {
    stroke = "#2563eb";
    fill = "#bfdbfe";
  } else if (active && element.type === "lamp") {
    fill = lampColor(element.label);
  }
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
        <circle cx={x} cy={y} r={SYMBOL_HALF} fill={fill} />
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
    <g stroke={stroke} strokeWidth={active ? 2.5 : 2} fill="none">
      <title>
        {active === undefined
          ? describeElement(element)
          : `${describeElement(element)} · ${describeState(element, active)}`}
      </title>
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
