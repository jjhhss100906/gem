import { DEVICE_SPECS } from "../../domain/devices.ts";
import type { DeviceInstance } from "../../domain/types.ts";
import { lampColor } from "../ladder/LadderSymbol";
import {
  BOX_HEIGHT,
  BOX_WIDTH,
  type DevicePlacement,
  ITEM_HEIGHT,
  ITEM_WIDTH,
  isTerminalBlock,
  socketWidthOf,
} from "./geometry.ts";

// 소켓에 꽂힌 기구 몸통 색과 이름
const MODULES: Record<string, { body: string; text: string; name: string }> = {
  MC: { body: "#e5e7eb", text: "#1f2937", name: "전자접촉기" },
  EOCR: { body: "#1e293b", text: "#f8fafc", name: "EOCR" },
  RELAY: { body: "#dbe7f3", text: "#0f172a", name: "릴레이" },
  TIMER: { body: "#f4efe1", text: "#1f2937", name: "타이머" },
  FR: { body: "#f4efe1", text: "#1f2937", name: "플리커 릴레이" },
  FLS: { body: "#e7eef0", text: "#1f2937", name: "플로트리스" },
};

// 12핀 · 8핀 소켓과 그 위에 꽂힌 기구
function SocketDevice({ device, x, y, isOn }: { device: DeviceInstance; x: number; y: number; isOn: boolean }) {
  const width = socketWidthOf(device);
  const left = x + (BOX_WIDTH - width) / 2;
  const plugged = MODULES[device.kind];
  // 위아래 단자 번호를 가리지 않도록 가운데에 꽂는다.
  const moduleTop = y + 52;
  const moduleHeight = BOX_HEIGHT - 104;
  const cx = x + BOX_WIDTH / 2;

  return (
    <g>
      {/* 소켓 바닥 (검은 플라스틱) */}
      <rect x={left} y={y + 3} width={width} height={BOX_HEIGHT} rx={6} fill="#00000033" />
      <rect x={left} y={y} width={width} height={BOX_HEIGHT} rx={6} fill="#2b3036" stroke="#16191d" strokeWidth={1.5} />
      {/* 단자 사이 칸막이 */}
      <rect x={left + 6} y={y + 6} width={width - 12} height={32} rx={3} fill="#353b42" />
      <rect x={left + 6} y={y + BOX_HEIGHT - 38} width={width - 12} height={32} rx={3} fill="#353b42" />

      {/* 꽂힌 기구 */}
      <rect
        x={left + 10}
        y={moduleTop}
        width={width - 20}
        height={moduleHeight}
        rx={5}
        fill={plugged.body}
        stroke={isOn ? "#3b82f6" : "#0f172a55"}
        strokeWidth={isOn ? 3 : 1}
      />
      {device.kind === "TIMER" || device.kind === "FR" ? (
        // 시간 맞추는 다이얼
        <g aria-hidden>
          <circle cx={left + 34} cy={moduleTop + moduleHeight / 2} r={15} fill="#ffffff" stroke="#64748b" />
          <line
            x1={left + 34}
            y1={moduleTop + moduleHeight / 2}
            x2={left + 34 + 9}
            y2={moduleTop + moduleHeight / 2 - 8}
            stroke="#dc2626"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        </g>
      ) : device.kind === "EOCR" ? (
        // 전류 표시창
        <g aria-hidden>
          <rect x={left + 20} y={moduleTop + 12} width={44} height={20} rx={3} fill="#14532d" />
          <text x={left + 42} y={moduleTop + 27} textAnchor="middle" className="fill-lime-300 text-[11px] font-bold">
            0.0A
          </text>
        </g>
      ) : (
        // 동작 표시 창 (켜지면 주황)
        <rect
          x={left + 20}
          y={moduleTop + moduleHeight / 2 - 8}
          width={20}
          height={16}
          rx={2}
          fill={isOn ? "#f97316" : "#94a3b8"}
          aria-hidden
        />
      )}
      <text x={cx + 18} y={moduleTop + moduleHeight / 2 + 1} textAnchor="middle" fill={plugged.text} className="text-[17px] font-extrabold">
        {device.label}
      </text>
      <text x={cx + 18} y={moduleTop + moduleHeight / 2 + 17} textAnchor="middle" fill={plugged.text} opacity={0.7} className="text-[10px] font-semibold">
        {DEVICE_SPECS[device.kind].needsVerification ? "⚠ 핀 번호 확인" : plugged.name}
      </text>
    </g>
  );
}

const BLOCK_TITLES: Partial<Record<DeviceInstance["kind"], string>> = {
  POWER: "제어 전원 단자대 (AC 220V)",
  SUPPLY: "전원 (3상 220V)",
};

const BLOCK_NOTES: Partial<Record<DeviceInstance["kind"], string>> = {
  LS: "리밋 스위치로 가는 선",
  MOTOR: "전동기로 가는 선",
};

// 단자대 (제어 전원 R · T, 주회로 전원 R · S · T, 리밋 스위치 LS, 전동기 U · V · W)
function TerminalBlock({ device, x, y, isOn }: { device: DeviceInstance; x: number; y: number; isOn: boolean }) {
  const width = socketWidthOf(device);
  const left = x + (BOX_WIDTH - width) / 2;
  const top = y + BOX_HEIGHT - 62;
  const count = DEVICE_SPECS[device.kind].terminals.length;
  const title = BLOCK_TITLES[device.kind] ?? `${device.label} 단자대`;
  const note = BLOCK_NOTES[device.kind];
  const cx = x + BOX_WIDTH / 2;

  return (
    <g>
      <text x={cx} y={top - 12} textAnchor="middle" className="fill-slate-800 text-[13px] font-extrabold">
        {title}
      </text>
      {note && (
        <text x={cx} y={top - 30} textAnchor="middle" className="fill-slate-600 text-[11px] font-bold">
          {note}
        </text>
      )}
      {device.kind === "MOTOR" && (
        // 전동기 팬: 돌고 있으면 회전한다.
        <g aria-hidden transform={`translate(${cx} ${top - 66})`}>
          <circle r={20} fill={isOn ? "#d1fae5" : "#e5e7eb"} stroke={isOn ? "#059669" : "#6b7280"} strokeWidth={2.5} />
          <g className={isOn ? "motor-spin" : undefined}>
            {/* 날개 묶음의 가운데가 회전축이 되도록 둘레를 잡아 준다. */}
            <circle r={16} fill="transparent" />
            {[0, 120, 240].map((angle) => (
              <path
                key={angle}
                d="M 0 0 C 4 -6 4 -13 0 -16 C -4 -13 -4 -6 0 0 Z"
                fill={isOn ? "#059669" : "#6b7280"}
                transform={`rotate(${angle})`}
              />
            ))}
          </g>
          <circle r={3} fill="#1f2937" />
        </g>
      )}
      <rect x={left} y={top + 3} width={width} height={56} rx={4} fill="#00000033" />
      <rect x={left} y={top} width={width} height={56} rx={4} fill="#3a3f46" stroke="#16191d" strokeWidth={1.5} />
      {/* 단자 사이 칸막이 */}
      {Array.from({ length: count + 1 }, (_, i) => (
        <rect key={i} x={left + 4 + i * ((width - 8) / count) - 2} y={top + 2} width={4} height={52} fill="#22262b" />
      ))}
    </g>
  );
}

// 배선용 차단기: 윗줄 1 · 3 · 5, 아랫줄 2 · 4 · 6 사이에 손잡이
function Breaker({ device, x, y }: { device: DeviceInstance; x: number; y: number }) {
  const width = socketWidthOf(device);
  const left = x + (BOX_WIDTH - width) / 2;
  const cx = x + BOX_WIDTH / 2;
  const cy = y + BOX_HEIGHT / 2;

  return (
    <g>
      <rect x={left} y={y + 3} width={width} height={BOX_HEIGHT} rx={6} fill="#00000033" />
      <rect x={left} y={y} width={width} height={BOX_HEIGHT} rx={6} fill="#374151" stroke="#111827" strokeWidth={1.5} />
      <rect x={left + 6} y={y + 6} width={width - 12} height={32} rx={3} fill="#4b5563" />
      <rect x={left + 6} y={y + BOX_HEIGHT - 38} width={width - 12} height={32} rx={3} fill="#4b5563" />
      {/* 손잡이 (이름표 오른쪽) */}
      <rect x={cx + 4} y={cy - 22} width={32} height={44} rx={4} fill="#1f2937" />
      <rect x={cx + 11} y={cy - 18} width={18} height={20} rx={3} fill="#e5e7eb" />
      <text x={cx + 20} y={cy + 17} textAnchor="middle" className="fill-white text-[9px] font-bold">
        ON
      </text>
      <text x={left + 8} y={cy + 4} className="fill-white text-[12px] font-extrabold">
        {device.label}
      </text>
    </g>
  );
}

// 퓨즈 홀더: 윗줄 1 · 2, 아랫줄 3 · 4 사이에 유리관 퓨즈 두 개
function FuseHolder({ device, x, y }: { device: DeviceInstance; x: number; y: number }) {
  const width = socketWidthOf(device);
  const left = x + (BOX_WIDTH - width) / 2;
  const cx = x + BOX_WIDTH / 2;
  const cy = y + BOX_HEIGHT / 2;

  return (
    <g>
      <rect x={left} y={y + 3} width={width} height={BOX_HEIGHT} rx={6} fill="#00000033" />
      <rect x={left} y={y} width={width} height={BOX_HEIGHT} rx={6} fill="#2b3036" stroke="#16191d" strokeWidth={1.5} />
      {[-17, 17].map((dx) => (
        <g key={dx} aria-hidden>
          <rect x={cx + dx - 7} y={cy - 26} width={14} height={52} rx={3} fill="#e2e8f0" opacity={0.85} />
          <rect x={cx + dx - 7} y={cy - 26} width={14} height={8} rx={2} fill="#94a3b8" />
          <rect x={cx + dx - 7} y={cy + 18} width={14} height={8} rx={2} fill="#94a3b8" />
          <line x1={cx + dx} y1={cy - 18} x2={cx + dx} y2={cy + 18} stroke="#64748b" strokeWidth={1.5} />
        </g>
      ))}
      <text x={left - 6} y={cy + 5} textAnchor="end" className="fill-slate-800 text-[14px] font-extrabold">
        {device.label}
      </text>
    </g>
  );
}

// 박스 뚜껑에 달린 기구 (푸시버튼 · 램프 · 부저 · 셀렉터 스위치)
function OuterItem({ device, x, y, isOn }: { device: DeviceInstance; x: number; y: number; isOn: boolean }) {
  const cx = x + ITEM_WIDTH / 2;
  const cy = y + 72;
  let face;
  if (device.kind === "PB_NO" || device.kind === "PB_NC") {
    const color = device.kind === "PB_NC" ? "#dc2626" : "#16a34a";
    face = (
      <g>
        <circle cx={cx} cy={cy} r={25} fill="#cbd5e1" stroke="#64748b" strokeWidth={2} />
        <circle cx={cx} cy={cy} r={18} fill={color} stroke="#00000044" />
        <circle cx={cx - 5} cy={cy - 6} r={5} fill="#ffffff" opacity={0.4} />
      </g>
    );
  } else if (device.kind === "LAMP") {
    const color = lampColor(device.label);
    face = (
      <g>
        {isOn && <circle cx={cx} cy={cy} r={36} fill={color} opacity={0.35} />}
        <circle cx={cx} cy={cy} r={25} fill="#cbd5e1" stroke="#64748b" strokeWidth={2} />
        <circle cx={cx} cy={cy} r={18} fill={color} opacity={isOn ? 1 : 0.35} />
        <circle cx={cx - 5} cy={cy - 6} r={4} fill="#ffffff" opacity={0.6} />
      </g>
    );
  } else if (device.kind === "BZ") {
    face = (
      <g>
        {isOn && <circle cx={cx} cy={cy} r={34} fill="#f59e0b" opacity={0.3} />}
        <circle cx={cx} cy={cy} r={25} fill="#1f2937" stroke="#64748b" strokeWidth={2} />
        {[-8, 0, 8].flatMap((dx) =>
          [-8, 0, 8].map((dy) => <circle key={`${dx},${dy}`} cx={cx + dx} cy={cy + dy} r={2} fill="#64748b" />),
        )}
      </g>
    );
  } else {
    // 셀렉터 스위치: 검은 손잡이, 양쪽에 A · M 표시
    face = (
      <g>
        <circle cx={cx} cy={cy} r={25} fill="#cbd5e1" stroke="#64748b" strokeWidth={2} />
        <circle cx={cx} cy={cy} r={18} fill="#111827" />
        <rect x={cx - 4} y={cy - 16} width={8} height={32} rx={3} fill="#374151" transform={`rotate(35 ${cx} ${cy})`} />
        <text x={cx - 38} y={cy + 4} className="fill-slate-700 text-[11px] font-extrabold">A</text>
        <text x={cx + 30} y={cy + 4} className="fill-slate-700 text-[11px] font-extrabold">M</text>
      </g>
    );
  }

  return (
    <g>
      {face}
      {/* 이름표 */}
      <rect x={cx - 30} y={y + ITEM_HEIGHT - 36} width={60} height={22} rx={3} fill="#ffffff" stroke="#94a3b8" />
      <text x={cx} y={y + ITEM_HEIGHT - 20} textAnchor="middle" className="fill-slate-900 text-[12px] font-extrabold">
        {device.label}
      </text>
    </g>
  );
}

// 결선판에 붙은 기구 하나의 겉모습. 단자(나사)는 WiringBoard가 위에 그린다.
export default function DeviceFace({ placement, isOn }: { placement: DevicePlacement; isOn: boolean }) {
  const { device, x, y } = placement;
  if (placement.outer) return <OuterItem device={device} x={x} y={y} isOn={isOn} />;
  if (isTerminalBlock(device.kind)) return <TerminalBlock device={device} x={x} y={y} isOn={isOn} />;
  if (device.kind === "MCCB") return <Breaker device={device} x={x} y={y} />;
  if (device.kind === "FUSE") return <FuseHolder device={device} x={x} y={y} />;
  return <SocketDevice device={device} x={x} y={y} isOn={isOn} />;
}
