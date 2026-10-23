import { DEVICE_GUIDES } from "../../domain/deviceGuide.ts";
import { DEVICE_SPECS } from "../../domain/devices.ts";
import type { DeviceInstance, DeviceKind } from "../../domain/types.ts";
import { lampColor } from "../ladder/LadderSymbol";
import { BOX_HEIGHT, BOX_WIDTH, getDeviceOrigin } from "./geometry.ts";

// 기구 종류별 색 띠
const ACCENTS: Record<DeviceKind, string> = {
  POWER: "#334155",
  EOCR: "#7c3aed",
  MC: "#0f766e",
  RELAY: "#0369a1",
  TIMER: "#ea580c",
  MC12: "#0f766e",
  EOCR12: "#7c3aed",
  FR: "#db2777",
  FLS: "#0284c7",
  SS: "#475569",
  LS: "#65a30d",
  BZ: "#b45309",
  PB_NO: "#16a34a",
  PB_NC: "#dc2626",
  LAMP: "#ca8a04",
};

const accentOf = (device: DeviceInstance): string =>
  device.kind === "LAMP" ? lampColor(device.label) : ACCENTS[device.kind];

// 오른쪽 위 작은 그림: 버튼은 버튼 머리, 램프는 램프 갓, 나머지는 기호 글자
function DeviceIcon({ device, x, y, isOn }: { device: DeviceInstance; x: number; y: number; isOn: boolean }) {
  const accent = accentOf(device);
  if (device.kind === "PB_NO" || device.kind === "PB_NC") {
    return (
      <g aria-hidden>
        <circle cx={x} cy={y} r={15} fill="#e2e8f0" />
        <circle cx={x} cy={y} r={11} fill={accent} />
        <circle cx={x - 3} cy={y - 3} r={4} fill="#ffffff" opacity={0.45} />
      </g>
    );
  }
  if (device.kind === "LAMP") {
    return (
      <g aria-hidden>
        {isOn && <circle cx={x} cy={y} r={22} fill={accent} opacity={0.35} />}
        <circle cx={x} cy={y} r={15} fill="#cbd5e1" />
        <circle cx={x} cy={y} r={11} fill={accent} opacity={isOn ? 1 : 0.35} />
        <circle cx={x - 3} cy={y - 3} r={3.5} fill="#ffffff" opacity={0.6} />
      </g>
    );
  }
  const glyph: Partial<Record<DeviceKind, string>> = {
    POWER: "⚡",
    EOCR: "🛡",
    MC: "MC",
    RELAY: "X",
    TIMER: "⏱",
    MC12: "MC",
    EOCR12: "🛡",
    FR: "FR",
    FLS: "💧",
    SS: "A/M",
    LS: "LS",
    BZ: "🔔",
  };
  return (
    <g aria-hidden>
      <rect x={x - 16} y={y - 13} width={32} height={26} rx={7} fill={accent} opacity={0.12} />
      <text
        x={x}
        y={y + 5}
        textAnchor="middle"
        fill={accent}
        className="text-[13px] font-extrabold"
      >
        {glyph[device.kind]}
      </text>
    </g>
  );
}

// 제어판에 붙은 기구 하나의 겉모습. 단자는 WiringBoard가 위에 그린다.
export default function DeviceFace({ device, isOn }: { device: DeviceInstance; isOn: boolean }) {
  const { x, y } = getDeviceOrigin(device);
  const spec = DEVICE_SPECS[device.kind];
  const accent = accentOf(device);
  const isLamp = device.kind === "LAMP";
  const glow = isOn ? (isLamp ? accent : "#3b82f6") : null;

  return (
    <g>
      {/* 바닥 그림자 */}
      <rect x={x} y={y + 4} width={BOX_WIDTH} height={BOX_HEIGHT} rx={16} fill="#cbd5e1" />
      <rect
        x={x}
        y={y}
        width={BOX_WIDTH}
        height={BOX_HEIGHT}
        rx={16}
        fill={isOn && isLamp ? accent : "#ffffff"}
        fillOpacity={isOn && isLamp ? 0.18 : 1}
        stroke={glow ?? "#e2e8f0"}
        strokeWidth={glow ? 4 : 2}
      />
      {/* 왼쪽 색 띠 */}
      <path
        d={`M ${x + 16} ${y} H ${x + 22} V ${y + BOX_HEIGHT} H ${x + 16} A 16 16 0 0 1 ${x} ${y + BOX_HEIGHT - 16} V ${y + 16} A 16 16 0 0 1 ${x + 16} ${y} Z`}
        fill={accent}
      />
      <text x={x + 34} y={y + 28} className="fill-slate-900 text-[16px] font-extrabold">
        {device.label}
      </text>
      <text x={x + 34} y={y + 47} className="fill-slate-500 text-[11px] font-medium">
        {DEVICE_GUIDES[device.kind].shortName}
      </text>
      <DeviceIcon device={device} x={x + BOX_WIDTH - 26} y={y + 26} isOn={isOn} />

      {spec.needsVerification && !isOn && (
        <text x={x + 34} y={y + BOX_HEIGHT - 10} className="fill-amber-600 text-[10px] font-bold">
          ⚠ 핀 번호 확인 필요
        </text>
      )}
      {isOn && (
        <text
          x={x + BOX_WIDTH - 14}
          y={y + BOX_HEIGHT - 10}
          textAnchor="end"
          className={`text-[12px] font-extrabold ${isLamp ? "fill-slate-900" : "fill-blue-600"}`}
        >
          {isLamp ? "💡 켜짐" : "⚙️ 동작 중"}
        </text>
      )}
    </g>
  );
}
