import type { DeviceKind, DeviceSpec, TerminalRef } from "./types.ts";

// 기구별 단자 정의.
// MC · 램프는 IEC 표준 단자 표기를 따른다. 8핀 릴레이 · 타이머와 EOCR은 제품마다
// 핀 배치가 다르므로 공개문제의 "기구 내부 결선도"와 맞춰 이 데이터만 수정하면 된다.
export const DEVICE_SPECS: Record<DeviceKind, DeviceSpec> = {
  POWER: {
    kind: "POWER",
    name: "제어 전원",
    terminals: [
      { pin: "R", description: "전원 R상" },
      { pin: "T", description: "전원 T상" },
    ],
  },
  EOCR: {
    kind: "EOCR",
    name: "EOCR (전자식 과전류계전기)",
    needsVerification: true,
    terminals: [
      { pin: "95", description: "트립 NC 접점" },
      { pin: "96", description: "트립 NC 접점" },
      { pin: "97", description: "트립 NO 접점" },
      { pin: "98", description: "트립 NO 접점" },
    ],
  },
  MC: {
    kind: "MC",
    name: "전자접촉기 (MC)",
    terminals: [
      { pin: "A1", description: "코일" },
      { pin: "A2", description: "코일" },
      { pin: "13", description: "보조 NO 접점" },
      { pin: "14", description: "보조 NO 접점" },
      { pin: "43", description: "보조 NO 접점" },
      { pin: "44", description: "보조 NO 접점" },
      { pin: "21", description: "보조 NC 접점" },
      { pin: "22", description: "보조 NC 접점" },
    ],
  },
  RELAY: {
    kind: "RELAY",
    name: "릴레이 (8핀)",
    needsVerification: true,
    terminals: [
      { pin: "2", description: "코일" },
      { pin: "7", description: "코일" },
      { pin: "1", description: "공통 (1-3 NO, 1-4 NC)" },
      { pin: "3", description: "NO 접점" },
      { pin: "4", description: "NC 접점" },
      { pin: "8", description: "공통 (8-6 NO, 8-5 NC)" },
      { pin: "6", description: "NO 접점" },
      { pin: "5", description: "NC 접점" },
    ],
  },
  TIMER: {
    kind: "TIMER",
    name: "타이머 (8핀, 한시 동작)",
    needsVerification: true,
    terminals: [
      { pin: "2", description: "전원" },
      { pin: "7", description: "전원" },
      { pin: "1", description: "순시 공통" },
      { pin: "3", description: "순시 NO 접점" },
      { pin: "8", description: "한시 공통" },
      { pin: "6", description: "한시 NO 접점" },
      { pin: "5", description: "한시 NC 접점" },
    ],
  },
  PB_NO: {
    kind: "PB_NO",
    name: "푸시버튼 (NO)",
    terminals: [
      { pin: "1", description: "NO 접점" },
      { pin: "2", description: "NO 접점" },
    ],
  },
  PB_NC: {
    kind: "PB_NC",
    name: "푸시버튼 (NC)",
    terminals: [
      { pin: "1", description: "NC 접점" },
      { pin: "2", description: "NC 접점" },
    ],
  },
  LAMP: {
    kind: "LAMP",
    name: "표시등",
    terminals: [
      { pin: "X1", description: "램프 단자" },
      { pin: "X2", description: "램프 단자" },
    ],
  },
};

export const toTerminalRef = (deviceId: string, pin: string): TerminalRef =>
  `${deviceId}.${pin}`;

export const parseTerminalRef = (
  ref: TerminalRef,
): { deviceId: string; pin: string } => {
  const index = ref.lastIndexOf(".");
  return { deviceId: ref.slice(0, index), pin: ref.slice(index + 1) };
};
