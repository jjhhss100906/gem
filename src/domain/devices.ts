import type { DeviceKind, DeviceSpec, TerminalRef } from "./types.ts";

// 기구별 단자 정의. 전기기능사 실기 공개문제 회로도의 핀 번호를 따른다.
// MC · EOCR은 12핀 소켓, 릴레이 · 타이머 · FR · FLS는 8핀 소켓이다.
// 핀 번호는 공개문제 릴레이 핀 번호표(접점 순서: 공통 - a - b)와 맞췄다.
// 시험장 기구와 다를 수 있는 기구는 needsVerification으로 표시한다.
export const DEVICE_SPECS: Record<DeviceKind, DeviceSpec> = {
  POWER: {
    kind: "POWER",
    name: "제어 전원",
    terminals: [
      { pin: "R", description: "전원 R (출발)" },
      { pin: "T", description: "전원 T (도착)" },
    ],
  },
  // 주회로: 3상 전원 단자대 → MCCB → (EOCR · MC 주접점) → 전동기 단자대
  SUPPLY: {
    kind: "SUPPLY",
    name: "주회로 전원 (3상 L1 · L2 · L3 · PE)",
    terminals: [
      { pin: "L1", description: "3상 전원 L1상" },
      { pin: "L2", description: "3상 전원 L2상" },
      { pin: "L3", description: "3상 전원 L3상" },
      { pin: "PE", description: "보호 접지" },
    ],
  },
  // 배선용 차단기 3극: 윗줄 전원 쪽 1 · 3 · 5, 아랫줄 부하 쪽 2 · 4 · 6
  MCCB: {
    kind: "MCCB",
    name: "배선용 차단기 (MCCB, 3극)",
    perRow: 3,
    terminals: [
      { pin: "1", description: "전원 쪽 L1상 (1-2)" },
      { pin: "3", description: "전원 쪽 L2상 (3-4)" },
      { pin: "5", description: "전원 쪽 L3상 (5-6)" },
      { pin: "2", description: "부하 쪽 L1상 (1-2)" },
      { pin: "4", description: "부하 쪽 L2상 (3-4)" },
      { pin: "6", description: "부하 쪽 L3상 (5-6)" },
    ],
  },
  // 제어회로용 퓨즈 2극: MCCB 부하 쪽 L1 · L2에서 받아 제어회로로 보낸다.
  FUSE: {
    kind: "FUSE",
    name: "퓨즈 (F, 2극)",
    perRow: 2,
    terminals: [
      { pin: "1", description: "전원 쪽 L1 (1-3)" },
      { pin: "2", description: "전원 쪽 L2 (2-4)" },
      { pin: "3", description: "제어회로 쪽 L1 (1-3, 회로도 맨 위 선)" },
      { pin: "4", description: "제어회로 쪽 L2 (2-4, 회로도 맨 아래 선)" },
    ],
  },
  MOTOR: {
    kind: "MOTOR",
    name: "전동기 단자대 (U · V · W · PE)",
    terminals: [
      { pin: "U", description: "전동기 U (L1상이 들어옴)" },
      { pin: "V", description: "전동기 V (L2상이 들어옴)" },
      { pin: "W", description: "전동기 W (L3상이 들어옴)" },
      { pin: "PE", description: "전동기 접지" },
    ],
  },
  // 8핀 소켓: 윗줄 1 · 2 · 3 · 4, 아랫줄 8 · 7 · 6 · 5 (소켓 둘레 순서)
  RELAY: {
    kind: "RELAY",
    name: "릴레이 (8핀)",
    terminals: [
      { pin: "1", description: "공통 (1-3 a접점, 1-4 b접점)" },
      { pin: "2", description: "코일 (2-7)" },
      { pin: "3", description: "a접점 (1-3)" },
      { pin: "4", description: "b접점 (1-4)" },
      { pin: "8", description: "공통 (8-6 a접점, 8-5 b접점)" },
      { pin: "7", description: "코일 (2-7)" },
      { pin: "6", description: "a접점 (8-6)" },
      { pin: "5", description: "b접점 (8-5)" },
    ],
  },

  TIMER: {
    kind: "TIMER",
    name: "타이머 (8핀, 한시 동작)",
    terminals: [
      { pin: "1", description: "순시 공통 (1-3)" },
      { pin: "2", description: "전원 (2-7)" },
      { pin: "3", description: "순시 a접점 (1-3, 바로 붙음)" },
      { pin: "4", description: "사용하지 않음" },
      { pin: "8", description: "한시 공통 (8-6 a접점, 8-5 b접점)" },
      { pin: "7", description: "전원 (2-7)" },
      { pin: "6", description: "한시 a접점 (8-6, 시간 지나면 붙음)" },
      { pin: "5", description: "한시 b접점 (8-5, 시간 지나면 떨어짐)" },
    ],
  },

  // 공개문제 기준 12핀 소켓 전자접촉기: 윗줄 1~6, 아랫줄 7~12
  MC: {
    kind: "MC",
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
  EOCR: {
    kind: "EOCR",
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
      { pin: "11", description: "접점 공통 (10번 대신 쓰는 제품도 있음, 앱에서는 사용하지 않음)" },
      { pin: "12", description: "전원 (6-12)" },
    ],
  },
  FR: {
    kind: "FR",
    name: "플리커 릴레이 (FR, 8핀)",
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
    terminals: [
      { pin: "1", description: "센서 E3 (7-8-1)" },
      { pin: "2", description: "출력 b접점 (4-2)" },
      { pin: "3", description: "출력 a접점 (4-3)" },
      { pin: "4", description: "출력 접점 공통 (4-3 a, 4-2 b)" },
      { pin: "8", description: "센서 E2 (7-8-1)" },
      { pin: "7", description: "센서 E1 (7-8-1)" },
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
