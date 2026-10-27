import type { Schematic, SchematicPart, SchematicPoint } from "../../domain/schematic/types.ts";
import { lampColor } from "../ladder/LadderSymbol";

// 격자 한 칸 크기와 여백 (SVG 좌표)
const UNIT = 34;
const PAD_X = 56;
const PAD_Y = 30;
const STROKE = "#334155";

const px = ([x, y]: SchematicPoint) => ({ x: PAD_X + x * UNIT, y: PAD_Y + y * UNIT });
const keyOf = ([x, y]: SchematicPoint) => `${x},${y}`;

// 동작 체험 중이면 부품 상태: 접점은 붙어 있으면, 코일 · 램프 · 부저는 켜져 있으면 true
export type PartStateFn = (part: SchematicPart) => boolean | undefined;

// T자로 갈라지는 점(전선 중간에 다른 선 · 부품이 닿는 곳)에 점을 찍는다.
function junctions(schematic: Schematic): SchematicPoint[] {
  const ends = [
    ...schematic.wires.flatMap((wire) => wire),
    ...schematic.parts.flatMap((part) => part.at),
  ];
  const result = new Map<string, SchematicPoint>();
  for (const point of ends) {
    const touching = schematic.wires.filter(([[ax, ay], [bx, by]]) => {
      const [x, y] = point;
      if (ax === bx) return x === ax && y > Math.min(ay, by) && y < Math.max(ay, by);
      return y === ay && x > Math.min(ax, bx) && x < Math.max(ax, bx);
    });
    const endCount = ends.filter((other) => keyOf(other) === keyOf(point)).length;
    if (touching.length > 0 || endCount >= 3) result.set(keyOf(point), point);
  }
  return [...result.values()];
}

function PartSymbol({ part, active }: { part: SchematicPart; active: boolean | undefined }) {
  const start = px(part.at[0]);
  const end = px(part.at[1]);
  const vertical = start.x === end.x;
  const cx = (start.x + end.x) / 2;
  const cy = (start.y + end.y) / 2;
  const half = (vertical ? Math.abs(end.y - start.y) : Math.abs(end.x - start.x)) / 2;
  // 부품 축(u)과 옆 방향(w)을 실제 좌표로 바꾼다.
  const at = (u: number, w: number) => (vertical ? { x: cx + w, y: cy + u } : { x: cx + u, y: cy + w });
  const line = (u1: number, w1: number, u2: number, w2: number, key?: string) => {
    const a = at(u1, w1);
    const b = at(u2, w2);
    return <line key={key} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
  };

  const isLoad = part.kind === "coil" || part.kind === "lamp" || part.kind === "buzzer";
  let stroke = STROKE;
  let fill = "#ffffff";
  if (active !== undefined && !isLoad) stroke = active ? "#16a34a" : "#94a3b8";
  if (active && part.kind === "coil") {
    stroke = "#2563eb";
    fill = "#bfdbfe";
  }
  if (active && part.kind === "lamp") fill = lampColor(part.label ?? part.ref);
  if (active && part.kind === "buzzer") fill = "#fbbf24";

  const body = 11;
  const label = part.label ?? part.ref;
  // 접점의 두 판 사이 간격
  const gap = 6;
  let shape;
  if (isLoad) {
    const center = at(0, 0);
    shape = (
      <>
        {line(-half, 0, -body, 0)}
        {line(body, 0, half, 0)}
        {part.kind === "buzzer" ? (
          <rect x={center.x - body} y={center.y - body} width={body * 2} height={body * 2} rx={3} fill={fill} />
        ) : (
          <circle cx={center.x} cy={center.y} r={body + 3} fill={fill} />
        )}
        {part.kind === "lamp" && (
          <>
            {line(-8, -8, 8, 8)}
            {line(-8, 8, 8, -8)}
          </>
        )}
      </>
    );
  } else {
    const normallyClosed = part.kind === "contact" && part.normally === "NC";
    shape = (
      <>
        {line(-half, 0, -gap, 0)}
        {line(gap, 0, half, 0)}
        {line(-gap, -10, -gap, 10)}
        {line(gap, -10, gap, 10)}
        {/* b접점은 판을 비스듬히 가로지르는 선 */}
        {normallyClosed && line(-gap - 5, 12, gap + 5, -12)}
        {part.kind === "contact" && part.timed && (
          // 한시 접점: 옆에 작은 반원
          <path
            d={(() => {
              const a = at(-6, -16);
              const b = at(6, -16);
              const c = at(0, -10);
              return `M ${a.x} ${a.y} Q ${c.x} ${c.y} ${b.x} ${b.y}`;
            })()}
          />
        )}
        {part.kind === "contact" && part.flicker && (
          // 플리커 접점: 옆에 작은 마름모
          (() => {
            const c = at(0, -16);
            return (
              <path
                d={`M ${c.x} ${c.y - 4} L ${c.x + 4} ${c.y} L ${c.x} ${c.y + 4} L ${c.x - 4} ${c.y} Z`}
                fill={stroke}
              />
            );
          })()
        )}
      </>
    );
  }

  // 이름은 부품 왼쪽(가로면 위), 단자 번호는 양 끝 오른쪽(가로면 아래)
  // 코일 이름은 동그라미 안에, 램프 · 부저 · 접점 이름은 옆에 쓴다 (램프는 안에 X 표시가 있다).
  const labelInside = part.kind === "coil";
  const labelPos = labelInside ? at(0, 0) : at(0, isLoad ? -22 : -24);
  const pinPos = (u: number) => at(u, 14);
  const pinBox = (pin: string, u: number) => {
    const p = pinPos(u);
    const width = Math.max(14, pin.length * 7 + 6);
    return (
      <g key={`${pin}-${u}`}>
        <rect x={p.x - width / 2} y={p.y - 7} width={width} height={14} rx={2} fill="#f59e0b" stroke="none" />
        <text x={p.x} y={p.y + 4} textAnchor="middle" stroke="none" className="fill-white text-[10px] font-bold">
          {pin}
        </text>
      </g>
    );
  };

  return (
    <g stroke={stroke} strokeWidth={active ? 2.5 : 2} fill="none">
      <title>{`${label} ${part.pins.join("-")}`}</title>
      {shape}
      <text
        x={labelPos.x}
        y={labelPos.y + 4}
        textAnchor={labelInside ? "middle" : vertical ? "end" : "middle"}
        stroke="none"
        className={`fill-slate-800 font-bold ${labelInside ? "text-[9px]" : "text-[11px]"}`}
      >
        {labelInside ? label.slice(0, 4) : `${label}${part.kind === "selector" ? ` ${part.position}` : ""}`}
      </text>
      {pinBox(part.pins[0], -half + 9)}
      {pinBox(part.pins[1], half - 9)}
    </g>
  );
}

export default function SchematicDiagram({
  schematic,
  label,
  getState,
}: {
  schematic: Schematic;
  label: string;
  getState?: PartStateFn;
}) {
  const width = PAD_X * 2 + schematic.width * UNIT;
  const height = PAD_Y * 2 + schematic.height * UNIT;
  const top = px([0, 0]);
  const bottom = px([0, schematic.height]);
  const [topLabel, bottomLabel] = schematic.power?.labels ?? ["R", "T"];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full rounded-xl border border-slate-200 bg-white"
      style={{ maxWidth: width * 1.4 }}
      role="img"
      aria-label={label}
    >
      <g stroke={STROKE} strokeWidth={2}>
        {schematic.wires.map(([a, b], index) => {
          const p = px(a);
          const q = px(b);
          return <line key={index} x1={p.x} y1={p.y} x2={q.x} y2={q.y} />;
        })}
      </g>
      <g fill={STROKE}>
        {junctions(schematic).map((point) => {
          const p = px(point);
          return <circle key={keyOf(point)} cx={p.x} cy={p.y} r={3.5} />;
        })}
      </g>
      <text x={top.x - 10} y={top.y + 4} textAnchor="end" className="fill-slate-900 text-[13px] font-bold">
        {topLabel}
      </text>
      <text x={bottom.x - 10} y={bottom.y + 4} textAnchor="end" className="fill-slate-900 text-[13px] font-bold">
        {bottomLabel}
      </text>
      {schematic.parts.map((part, index) => (
        <PartSymbol key={index} part={part} active={getState?.(part)} />
      ))}
    </svg>
  );
}
