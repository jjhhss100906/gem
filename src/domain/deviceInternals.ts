import type { DeviceKind } from "./types.ts";

// 기구 안에서 두 단자를 잇거나 끊는 접점
export interface InternalContact {
  pins: readonly [string, string];
  normally: "NO" | "NC";
  // 타이머 한시 접점이면 true (설정 시간이 지나야 바뀜)
  timed?: boolean;
  // 플리커 릴레이 접점: 코일이 켜져 있는 동안 번갈아 바뀐다
  flicker?: boolean;
  // 플로트리스 스위치 출력: 전원이 들어오고 수위를 감지하면 바뀐다
  level?: boolean;
  // 셀렉터 스위치: 손잡이가 이쪽에 있을 때 붙는다
  selector?: "A" | "M";
  // 배선용 차단기: 손잡이를 내리지 않았으면 붙어 있다
  breaker?: boolean;
  // 늘 붙어 있는 길 (EOCR 주회로는 전류를 재기만 하고 끊지 않는다)
  always?: boolean;
}

export interface DeviceInternals {
  contacts: InternalContact[];
  // 전기가 들어가면 동작하는 코일 또는 램프 단자 쌍
  load?: readonly [string, string];
}

// 제어판 시뮬레이션에 쓰는 기구 내부 구조. 단자 번호는 devices.ts와 맞춘다.
export const DEVICE_INTERNALS: Record<DeviceKind, DeviceInternals> = {
  POWER: { contacts: [] },
  SUPPLY: { contacts: [] },
  MCCB: {
    contacts: [
      { pins: ["1", "2"], normally: "NO", breaker: true },
      { pins: ["3", "4"], normally: "NO", breaker: true },
      { pins: ["5", "6"], normally: "NO", breaker: true },
    ],
  },
  // 전동기는 U · V · W에 서로 다른 상이 모두 들어오면 돈다 (boardSimulate에서 판단).
  MOTOR: { contacts: [] },
  // 퓨즈는 끊어지지 않는 한 늘 이어져 있다.
  FUSE: {
    contacts: [
      { pins: ["1", "3"], normally: "NO", always: true },
      { pins: ["2", "4"], normally: "NO", always: true },
    ],
  },
  RELAY: {
    contacts: [
      { pins: ["1", "3"], normally: "NO" },
      { pins: ["1", "4"], normally: "NC" },
      { pins: ["8", "6"], normally: "NO" },
      { pins: ["8", "5"], normally: "NC" },
    ],
    load: ["2", "7"],
  },
  TIMER: {
    contacts: [
      { pins: ["1", "3"], normally: "NO" },
      { pins: ["8", "6"], normally: "NO", timed: true },
      { pins: ["8", "5"], normally: "NC", timed: true },
    ],
    load: ["2", "7"],
  },
  MC: {
    contacts: [
      { pins: ["1", "7"], normally: "NO" },
      { pins: ["2", "8"], normally: "NO" },
      { pins: ["3", "9"], normally: "NO" },
      { pins: ["4", "10"], normally: "NO" },
      { pins: ["5", "11"], normally: "NC" },
    ],
    load: ["6", "12"],
  },
  // 주회로(1-7 · 2-8 · 3-9)는 트립되어도 끊기지 않는다. 트립은 10-4로 MC를 꺼서 전동기를 세운다.
  EOCR: {
    contacts: [
      { pins: ["1", "7"], normally: "NO", always: true },
      { pins: ["2", "8"], normally: "NO", always: true },
      { pins: ["3", "9"], normally: "NO", always: true },
      { pins: ["10", "4"], normally: "NC" },
      { pins: ["10", "5"], normally: "NO" },
    ],
    load: ["6", "12"],
  },
  FR: {
    contacts: [
      { pins: ["8", "6"], normally: "NO", flicker: true },
      { pins: ["8", "5"], normally: "NC", flicker: true },
    ],
    load: ["2", "7"],
  },
  FLS: {
    contacts: [
      { pins: ["4", "3"], normally: "NO", level: true },
      { pins: ["4", "2"], normally: "NC", level: true },
    ],
    load: ["6", "5"],
  },
  SS: {
    contacts: [
      { pins: ["C", "A"], normally: "NO", selector: "A" },
      { pins: ["C", "M"], normally: "NO", selector: "M" },
    ],
  },
  PB_NO: { contacts: [{ pins: ["1", "2"], normally: "NO" }] },
  PB_NC: { contacts: [{ pins: ["1", "2"], normally: "NC" }] },
  LS: { contacts: [{ pins: ["1", "2"], normally: "NO" }] },
  BZ: { contacts: [], load: ["1", "2"] },
  LAMP: { contacts: [], load: ["X1", "X2"] },
};
