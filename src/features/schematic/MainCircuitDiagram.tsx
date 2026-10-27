import {
  EARTH_PIN,
  FUSE_PINS,
  STAGE_PINS,
  SUPPLY_PINS,
  type MainCircuit,
  type MainStage,
} from "../../domain/schematic/main.ts";

// 3상 주회로 그림 (SVG 좌표). 세 상(R · S · T)을 나란한 세로선으로 그리고,
// 단마다 위에서 아래로 MCCB → EOCR → MC 주접점 → 전동기를 놓는다. 갈래가 나뉘면 옆으로 벌린다.
const PHASE = 24;
const COLUMN = 130;
const PAD_X = 60;
const TOP = 34;
const POLE = 72;
const LINK = 46;
const MOTOR_RADIUS = 30;
// 제어회로용 퓨즈를 뽑는 갈래가 오른쪽으로 차지하는 폭
const TAP_WIDTH = 120;
const STROKE = "#334155";
const ON = "#16a34a";
const OFF = "#94a3b8";

// 동작 체험 중이면 단의 상태: 접점은 붙어 있으면, 전동기는 돌고 있으면 true
export type StageStateFn = (stage: MainStage) => boolean | undefined;

interface Placed {
  stage: MainStage;
  cx: number;
  top: number;
  children: Placed[];
}

const leavesOf = (stages: readonly MainStage[]): number =>
  stages.reduce((sum, stage) => sum + Math.max(1, leavesOf(stage.next ?? [])), 0);

const stageTop = (depth: number) => TOP + LINK + depth * (POLE + LINK);
const phaseX = (cx: number, phase: number) => cx + (phase - 1) * PHASE;

function place(stages: readonly MainStage[], firstLeaf: number, depth: number): Placed[] {
  let leaf = firstLeaf;
  return stages.map((stage) => {
    const leaves = Math.max(1, leavesOf(stage.next ?? []));
    const placed = {
      stage,
      cx: PAD_X + (leaf + leaves / 2) * COLUMN,
      top: stageTop(depth),
      children: place(stage.next ?? [], leaf, depth + 1),
    };
    leaf += leaves;
    return placed;
  });
}

const hasTap = (stages: readonly MainStage[]): boolean =>
  stages.some((stage) => stage.tap !== undefined || hasTap(stage.next ?? []));

const depthOf =(stages: readonly MainStage[]): number =>
  stages.length === 0 ? 0 : 1 + Math.max(...stages.map((stage) => depthOf(stage.next ?? [])));

// 앞 단 아래(bottom)에서 뒤 단들 위까지 세 상을 잇는 선. 갈래가 있으면 상마다 가로 모선을 둔다.
function Links({ cx, bottom, next: children }: { cx: number; bottom: number; next: Placed[] }) {
  if (children.length === 0) return null;
  const childTop = bottom + LINK;
  if (children.length === 1 && children[0].cx === cx) {
    return (
      <g>
        {[0, 1, 2].map((phase) => (
          <line key={phase} x1={phaseX(cx, phase)} y1={bottom} x2={phaseX(cx, phase)} y2={childTop} />
        ))}
      </g>
    );
  }

  const lines: { x1: number; y1: number; x2: number; y2: number }[] = [];
  const dots: { x: number; y: number }[] = [];
  for (const phase of [0, 1, 2]) {
    const busY = bottom + 10 + phase * 10;
    const from = phaseX(cx, phase);
    const tos = children.map((child) => phaseX(child.cx, phase));
    const left = Math.min(from, ...tos);
    const right = Math.max(from, ...tos);
    lines.push({ x1: from, y1: bottom, x2: from, y2: busY }, { x1: left, y1: busY, x2: right, y2: busY });
    for (const x of tos) lines.push({ x1: x, y1: busY, x2: x, y2: childTop });
    // 선이 셋 이상 만나는 곳에 점을 찍는다 (그냥 꺾이는 곳은 찍지 않는다).
    for (const x of new Set([from, ...tos])) {
      const meeting = Number(x > left) + Number(x < right) + Number(x === from) + Number(tos.includes(x));
      if (meeting >= 3) dots.push({ x, y: busY });
    }
  }
  return (
    <g>
      {lines.map((line, index) => (
        <line key={index} {...line} />
      ))}
      {dots.map(({ x, y }) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={3.5} fill={STROKE} stroke="none" />
      ))}
    </g>
  );
}

function PinBox({ x, y, pin }: { x: number; y: number; pin: string }) {
  return (
    <g stroke="none">
      <rect x={x - 8} y={y - 7} width={16} height={14} rx={2} fill="#f59e0b" />
      <text x={x} y={y + 4} textAnchor="middle" className="fill-white text-[10px] font-bold">
        {pin}
      </text>
    </g>
  );
}

// 상 하나의 기호 (접점 · 과전류 요소). 위쪽 y에서 POLE 길이만큼.
function Pole({ kind, x, top, color }: { kind: MainStage["kind"]; x: number; top: number; color: string }) {
  const mid = top + POLE / 2;
  if (kind === "EOCR") {
    // 전류를 재는 요소: 선 위의 작은 네모
    return (
      <g>
        <line x1={x} y1={top} x2={x} y2={mid - 9} />
        <rect x={x - 6} y={mid - 9} width={12} height={18} fill="#ffffff" />
        <line x1={x} y1={mid + 9} x2={x} y2={top + POLE} />
      </g>
    );
  }
  if (kind === "MCCB") {
    // 차단기: 비스듬한 칼날과 위쪽 × 표시
    return (
      <g stroke={color}>
        <line x1={x} y1={top} x2={x} y2={mid - 10} />
        <line x1={x} y1={mid + 10} x2={x - 9} y2={mid - 8} />
        <line x1={x - 4} y1={mid - 14} x2={x + 4} y2={mid - 6} />
        <line x1={x - 4} y1={mid - 6} x2={x + 4} y2={mid - 14} />
        <line x1={x} y1={mid + 10} x2={x} y2={top + POLE} />
      </g>
    );
  }
  // MC 주접점: a접점 (두 판)
  return (
    <g stroke={color}>
      <line x1={x} y1={top} x2={x} y2={mid - 5} />
      <line x1={x - 8} y1={mid - 5} x2={x + 8} y2={mid - 5} />
      <line x1={x - 8} y1={mid + 5} x2={x + 8} y2={mid + 5} />
      <line x1={x} y1={mid + 5} x2={x} y2={top + POLE} />
    </g>
  );
}

function Stage({ placed, active }: { placed: Placed; active: boolean | undefined }) {
  const { stage, cx, top } = placed;
  const label = stage.label ?? stage.ref;
  const pins = STAGE_PINS[stage.kind];
  const labelX = phaseX(cx, 0) - 14;

  if (stage.kind === "MOTOR") {
    const cy = top + POLE / 2 + 12;
    return (
      <g>
        <title>{`${label} ${pins.in.join(" · ")}`}</title>
        {[0, 1, 2].map((phase) => {
          const x = phaseX(cx, phase);
          const dx = x - cx;
          return <line key={phase} x1={x} y1={top} x2={x} y2={cy - Math.sqrt(MOTOR_RADIUS ** 2 - dx ** 2)} />;
        })}
        <circle
          cx={cx}
          cy={cy}
          r={MOTOR_RADIUS}
          fill={active ? "#a7f3d0" : "#ffffff"}
          stroke={active ? "#059669" : STROKE}
          strokeWidth={active ? 2.5 : 2}
        />
        <text x={cx} y={cy + 6} textAnchor="middle" stroke="none" className="fill-slate-800 text-[17px] font-bold">
          M
        </text>
        <text x={cx} y={cy + MOTOR_RADIUS + 16} textAnchor="middle" stroke="none" className="fill-slate-800 text-[11px] font-bold">
          {label}
        </text>
        {pins.in.map((pin, phase) => (
          <PinBox key={pin} x={phaseX(cx, phase)} y={top + 9} pin={pin} />
        ))}
      </g>
    );
  }

  const color = active === undefined ? STROKE : active ? ON : OFF;
  const mid = top + POLE / 2;
  return (
    <g>
      <title>{`${label} ${pins.in.map((pin, i) => `${pin}-${pins.out?.[i]}`).join(" · ")}`}</title>
      {[0, 1, 2].map((phase) => (
        <Pole key={phase} kind={stage.kind} x={phaseX(cx, phase)} top={top} color={color} />
      ))}
      {stage.kind !== "EOCR" && (
        // 세 상이 함께 움직인다는 점선
        <line
          x1={phaseX(cx, 0) - 6}
          y1={mid}
          x2={phaseX(cx, 2) + 6}
          y2={mid}
          stroke={color}
          strokeDasharray="3 3"
          strokeWidth={1.5}
        />
      )}
      <text x={labelX} y={mid + 4} textAnchor="end" stroke="none" className="fill-slate-800 text-[11px] font-bold">
        {label}
      </text>
      {pins.in.map((pin, phase) => (
        <PinBox key={`in-${pin}`} x={phaseX(cx, phase)} y={top + 9} pin={pin} />
      ))}
      {pins.out?.map((pin, phase) => (
        <PinBox key={`out-${pin}`} x={phaseX(cx, phase)} y={top + POLE - 9} pin={pin} />
      ))}
    </g>
  );
}

// 단 아래에서 L1 · L2를 오른쪽으로 뽑아 퓨즈를 거쳐 제어회로로 보낸다.
function FuseTap({ cx, bottom, fuse }: { cx: number; bottom: number; fuse: string }) {
  const fuseX = phaseX(cx, 2) + 44;
  const end = fuseX + 34;
  return (
    <g>
      <title>{`${fuse} ${FUSE_PINS.in.map((pin, i) => `${pin}-${FUSE_PINS.out[i]}`).join(" · ")} → 제어회로`}</title>
      {[0, 1].map((phase) => {
        const y = bottom + 14 + phase * 10;
        return (
          <g key={phase}>
            <line x1={phaseX(cx, phase)} y1={y} x2={end} y2={y} />
            <rect x={fuseX - 9} y={y - 4} width={18} height={8} fill="#ffffff" strokeWidth={1.5} />
            <circle cx={phaseX(cx, phase)} cy={y} r={3.5} fill={STROKE} stroke="none" />
            <text x={end + 4} y={y + 4} stroke="none" className="fill-slate-700 text-[10px] font-bold">
              {`제어 ${SUPPLY_PINS[phase]}`}
            </text>
          </g>
        );
      })}
      <text x={fuseX} y={bottom + 8} textAnchor="middle" stroke="none" className="fill-slate-800 text-[11px] font-bold">
        {fuse}
      </text>
    </g>
  );
}

function Tree({ nodes, getState }: { nodes: Placed[]; getState?: StageStateFn }) {
  return (
    <>
      {nodes.map((node) => (
        <g key={node.stage.ref}>
          <Stage placed={node} active={getState?.(node.stage)} />
          <Links cx={node.cx} bottom={node.top + POLE} next={node.children} />
          {node.stage.tap && <FuseTap cx={node.cx} bottom={node.top + POLE} fuse={node.stage.tap} />}
          <Tree nodes={node.children} getState={getState} />
        </g>
      ))}
    </>
  );
}

export default function MainCircuitDiagram({
  main,
  label,
  getState,
}: {
  main: MainCircuit;
  label: string;
  getState?: StageStateFn;
}) {
  const leaves = Math.max(1, leavesOf(main.next));
  const nodes = place(main.next, 0, 0);
  const supplyX = PAD_X + (leaves / 2) * COLUMN;
  const width = PAD_X + leaves * COLUMN + 16 + (hasTap(main.next) ? TAP_WIDTH : 0);
  const height = stageTop(depthOf(main.next) - 1) + POLE + 44;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full rounded-xl border border-slate-200 bg-white"
      style={{ maxWidth: width * 1.4 }}
      role="img"
      aria-label={label}
    >
      <text x={12} y={20} className="fill-slate-500 text-[11px] font-bold">
        주회로 (3상)
      </text>
      <g stroke={STROKE} strokeWidth={2} fill="none">
        {SUPPLY_PINS.map((pin, phase) => (
          <text
            key={pin}
            x={phaseX(supplyX, phase)}
            y={TOP - 8}
            textAnchor="middle"
            stroke="none"
            className="fill-slate-900 text-[13px] font-bold"
          >
            {pin}
          </text>
        ))}
        <Links cx={supplyX} bottom={TOP} next={nodes} />
        <Tree nodes={nodes} getState={getState} />
      </g>
      <text x={12} y={height - 10} className="fill-slate-500 text-[11px] font-bold">
        {`접지: 전원 ${EARTH_PIN} → 전동기 단자대 ${EARTH_PIN}마다`}
      </text>
    </svg>
  );
}
