import type { DeviceKind, DeviceSpec, TerminalRef } from "./types.ts";

// 기구별 단자 정의.
// MC · 램프는 IEC 표준 단자 표기를 따른다. 8핀 릴레이 · 타이머와 EOCR은 제품마다
// 핀 배치가 다르므로 공개문제의 "기구 내부 결선도"와 맞춰 이 데이터만 수정하면 된다.
export const DEVICE_SPECS: Record<DeviceKind, DeviceSpec> = {
  POWER: {
    kind: "POWER",
    name: "제어 전원",
    terminals: [
      { pin: "R", description: "전원 R (출발)" },
      { pin: "T", description: "전원 T (도착)" },
    ],
  },
  EOCR: {
    kind: "EOCR",
    name: "EOCR (전자식 과전류계전기)",
    needsVerification: true,
    terminals: [
      { pin: "95", description: "평소 붙어 있는 접점 (b접점)" },
      { pin: "96", description: "평소 붙어 있는 접점 (b접점)" },
      { pin: "97", description: "트립되면 붙는 접점 (a접점)" },
      { pin: "98", description: "트립되면 붙는 접점 (a접점)" },
    ],
  },
  MC: {
    kind: "MC",
    name: "전자접촉기 (MC)",
    terminals: [
      { pin: "A1", description: "코일" },
      { pin: "A2", description: "코일" },
      { pin: "13", description: "a접점 (동작하면 붙음)" },
      { pin: "14", description: "a접점 (동작하면 붙음)" },
      { pin: "43", description: "a접점 (동작하면 붙음)" },
      { pin: "44", description: "a접점 (동작하면 붙음)" },
      { pin: "21", description: "b접점 (동작하면 떨어짐)" },
      { pin: "22", description: "b접점 (동작하면 떨어짐)" },
    ],
  },
  RELAY: {
    kind: "RELAY",
    name: "릴레이 (8핀)",
    needsVerification: true,
    terminals: [
      { pin: "2", description: "코일" },
      { pin: "7", description: "코일" },
      { pin: "1", description: "공통 (1-3 a접점, 1-4 b접점)" },
      { pin: "3", description: "a접점" },
      { pin: "4", description: "b접점" },
      { pin: "8", description: "공통 (8-6 a접점, 8-5 b접점)" },
      { pin: "6", description: "a접점" },
      { pin: "5", description: "b접점" },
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
      { pin: "3", description: "순시 a접점 (바로 붙음)" },
      { pin: "8", description: "한시 공통" },
      { pin: "6", description: "한시 a접점 (시간 지나면 붙음)" },
      { pin: "5", description: "한시 b접점 (시간 지나면 떨어짐)" },
    ],
  },
  // 공개문제 기준 12핀 소켓 전자접촉기: 윗줄 1~6, 아랫줄 7~12
  MC12: {
    kind: "MC12",
    name: "전자접촉기 (MC, 12핀)",
    perRow: 6,
    terminals: [
      { pin: "1", description: "주접점 (전원 쪽, 1-7)" },
      { pin: "2", description: "주접점 (전원 쪽, 2-8)" },
      { pin: "3", description: "주접점 (전원 쪽, 3-9)" },
      { pin: "4", description: "보조 a접점 (4-10, 동작하면 붙음)" },
      { pin: "5", description: "보조 b접점 (5-11, 동작하면 떨어짐)" },
      { pin: "6", description: "코일 (6-12)" },
      { pin: "7", description: "주접점 (부하 쪽, 1-7)" },
      { pin: "8", description: "주접점 (부하 쪽, 2-8)" },
      { pin: "9", description: "주접점 (부하 쪽, 3-9)" },
      { pin: "10", description: "보조 a접점 (4-10, 동작하면 붙음)" },
      { pin: "11", description: "보조 b접점 (5-11, 동작하면 떨어짐)" },
      { pin: "12", description: "코일 (6-12)" },
    ],
  },
  // 공개문제 기준 12핀 EOCR: 윗줄 1~6, 아랫줄 7~12
  EOCR12: {
    kind: "EOCR12",
    name: "EOCR (전자식 과전류계전기, 12핀)",
    perRow: 6,
    terminals: [
      { pin: "1", description: "주회로 입력 (1-7)" },
      { pin: "2", description: "주회로 입력 (2-8)" },
      { pin: "3", description: "주회로 입력 (3-9)" },
      { pin: "4", description: "b접점 (10-4, 트립되면 떨어짐)" },
      { pin: "5", description: "a접점 (10-5, 트립되면 붙음)" },
      { pin: "6", description: "전원 (6-12)" },
      { pin: "7", description: "주회로 출력 (1-7)" },
      { pin: "8", description: "주회로 출력 (2-8)" },
      { pin: "9", description: "주회로 출력 (3-9)" },
      { pin: "10", description: "접점 공통 (10-4 b접점, 10-5 a접점)" },
      { pin: "11", description: "사용하지 않음" },
      { pin: "12", description: "전원 (6-12)" },
    ],
  },
  FR: {
    kind: "FR",
    name: "플리커 릴레이 (FR, 8핀)",
    needsVerification: true,
    terminals: [
      { pin: "1", description: "사용하지 않음" },
      { pin: "2", description: "전원" },
      { pin: "3", description: "사용하지 않음" },
      { pin: "4", description: "사용하지 않음" },
      { pin: "8", description: "공통 (8-6 a접점, 8-5 b접점)" },
      { pin: "7", description: "전원" },
      { pin: "6", description: "a접점 (번갈아 붙었다 떨어짐)" },
      { pin: "5", description: "b접점 (번갈아 떨어졌다 붙음)" },
    ],
  },
  FLS: {
    kind: "FLS",
    name: "플로트리스 스위치 (FLS, 8핀)",
    needsVerification: true,
    terminals: [
      { pin: "1", description: "전극 E3 (공통 · 접지)" },
      { pin: "2", description: "사용하지 않음" },
      { pin: "3", description: "출력 접점 (4-3)" },
      { pin: "4", description: "출력 접점 공통 (4-3)" },
      { pin: "8", description: "전극 E1" },
      { pin: "7", description: "전극 E2" },
      { pin: "6", description: "전원" },
      { pin: "5", description: "전원" },
    ],
  },
  SS: {
    kind: "SS",
    name: "셀렉터 스위치 (SS, 자동 A · 수동 M)",
    terminals: [
      { pin: "C", description: "공통" },
      { pin: "A", description: "자동(A) 쪽 접점" },
      { pin: "M", description: "수동(M) 쪽 접점" },
    ],
  },
  PB_NO: {
    kind: "PB_NO",
    name: "푸시버튼 (NO)",
    terminals: [
      { pin: "1", description: "a접점 (누르면 붙음)" },
      { pin: "2", description: "a접점 (누르면 붙음)" },
    ],
  },
  PB_NC: {
    kind: "PB_NC",
    name: "푸시버튼 (NC)",
    terminals: [
      { pin: "1", description: "b접점 (누르면 떨어짐)" },
      { pin: "2", description: "b접점 (누르면 떨어짐)" },
    ],
  },
  LS: {
    kind: "LS",
    name: "리밋 스위치 (LS)",
    terminals: [
      { pin: "1", description: "a접점 (눌리면 붙음)" },
      { pin: "2", description: "a접점 (눌리면 붙음)" },
    ],
  },
  BZ: {
    kind: "BZ",
    name: "부저 (BZ)",
    terminals: [
      { pin: "1", description: "부저 단자" },
      { pin: "2", description: "부저 단자" },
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
