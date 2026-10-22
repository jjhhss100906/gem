import type { DeviceKind } from "./types.ts";

// 기구 안에서 두 단자를 잇거나 끊는 접점
export interface InternalContact {
  pins: readonly [string, string];
  normally: "NO" | "NC";
  // 타이머 한시 접점이면 true (설정 시간이 지나야 바뀜)
  timed?: boolean;
}

export interface DeviceInternals {
  contacts: InternalContact[];
  // 전기가 들어가면 동작하는 코일 또는 램프 단자 쌍
  load?: readonly [string, string];
}

// 제어판 시뮬레이션에 쓰는 기구 내부 구조. 단자 번호는 devices.ts와 맞춘다.
export const DEVICE_INTERNALS: Record<DeviceKind, DeviceInternals> = {
  POWER: { contacts: [] },
  EOCR: {
    contacts: [
      { pins: ["95", "96"], normally: "NC" },
      { pins: ["97", "98"], normally: "NO" },
    ],
  },
  MC: {
    contacts: [
      { pins: ["13", "14"], normally: "NO" },
      { pins: ["43", "44"], normally: "NO" },
      { pins: ["21", "22"], normally: "NC" },
    ],
    load: ["A1", "A2"],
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
  PB_NO: { contacts: [{ pins: ["1", "2"], normally: "NO" }] },
  PB_NC: { contacts: [{ pins: ["1", "2"], normally: "NC" }] },
  LAMP: { contacts: [], load: ["X1", "X2"] },
};
