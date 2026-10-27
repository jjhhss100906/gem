import { a, b, coil, h, lamp, v } from "../schematic/draw.ts";
import { fromSchematic, placeDevices } from "./define.ts";

// 주회로: 전동기 2대 — EOCR 뒤에서 MC1 · MC2로 갈라져 전동기 M1 · M2로
//
// 동작
// - 제어회로는 순차 기동 회로다. PB1로 MC1(M1)을 켜야 PB2로 MC2(M2)를 켤 수 있다.
// - 주회로는 EOCR 7 · 8 · 9에서 MC1과 MC2 양쪽으로 상마다 나눠 잇는다.
// - EOCR이 트립되거나 PB0을 누르면 둘 다 멈춘다.
export const mainTwoMotorsProblem = fromSchematic({
  id: "main-two-motors",
  level: 3,
  title: "주회로: 전동기 2대 순차 기동",
  description:
    "EOCR을 지난 주회로가 MC1 · MC2로 갈라져 전동기 두 대를 돌려요. 갈라지는 곳은 EOCR 7 · 8 · 9에서 MC1과 MC2의 1 · 2 · 3으로 상마다 나눠 이어요. M1이 돌고 있어야 M2를 켤 수 있어요.",
  devices: placeDevices([
    ["POWER", "POWER", "전원"],
    ["SUPPLY", "SUPPLY", "주회로 전원"],
    ["MCCB", "MCCB", "MCCB"],
    ["EOCR", "EOCR", "EOCR"],
    ["MC1", "MC", "MC1"],
    ["MC2", "MC", "MC2"],
    ["M1", "MOTOR", "M1"],
    ["M2", "MOTOR", "M2"],
    ["PB0", "PB_NC", "PB0 (정지)"],
    ["PB1", "PB_NO", "PB1 (M1 기동)"],
    ["PB2", "PB_NO", "PB2 (M2 기동)"],
    ["RL", "LAMP", "RL (M2 운전)"],
  ]),
  main: {
    supply: "SUPPLY",
    next: [
      {
        kind: "MCCB",
        ref: "MCCB",
        next: [
          {
            kind: "EOCR",
            ref: "EOCR",
            next: [
              { kind: "MC", ref: "MC1", next: [{ kind: "MOTOR", ref: "M1" }] },
              { kind: "MC", ref: "MC2", next: [{ kind: "MOTOR", ref: "M2" }] },
            ],
          },
        ],
      },
    ],
  },
  schematic: {
    width: 12,
    height: 10,
    parts: [
      b("EOCR", ["10", "4"], 2, 0, { horizontal: true }),
      coil("EOCR", ["12", "6"], 1, 8),
      b("PB0", ["1", "2"], 5, 0),
      a("PB1", ["1", "2"], 5, 2),
      a("MC1", ["4", "10"], 7, 2),
      coil("MC1", ["6", "12"], 5, 8),
      a("PB2", ["1", "2"], 9, 4),
      a("MC2", ["4", "10"], 11, 4),
      coil("MC2", ["6", "12"], 9, 8),
      lamp("RL", ["X1", "X2"], 11, 8),
    ],
    wires: [
      h(0, 0, 2),
      h(0, 4, 5),
      h(10, 0, 12),
      v(1, 0, 8),
      h(2, 5, 7),
      h(4, 5, 11),
      v(5, 4, 8),
      h(6, 9, 11),
      v(9, 6, 8),
      v(11, 6, 8),
    ],
  },
});
