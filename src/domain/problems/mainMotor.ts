import { a, b, coil, h, lamp, v } from "../schematic/draw.ts";
import { fuseControlPower } from "../schematic/main.ts";
import { fromSchematic, placeDevices } from "./define.ts";

// 주회로: 전동기 1대 — 3상 전원 → MCCB → EOCR → MC 주접점 → 전동기
// 공개문제처럼 제어회로 전원은 MCCB 부하 쪽 L1 · L2에서 퓨즈(F)를 거쳐 받는다.
//
// 동작
// - 제어회로는 시험형 자기유지 회로와 같다. PB1로 MC가 켜져 자기유지되고 RL이 켜진다.
// - MC가 켜지면 주접점 1-7 · 2-8 · 3-9가 붙어 전동기 M이 돈다.
// - EOCR이 트립되면 10-4가 떨어져 MC가 꺼지고 전동기도 멈춘다. YL이 켜진다.
export const mainMotorProblem = fromSchematic({
  id: "main-motor",
  level: 3,
  title: "주회로: 전동기 1대",
  description:
    "제어회로(자기유지)에 주회로를 더했어요. 주회로는 L1 · L2 · L3 세 상을 MCCB → EOCR → MC 주접점 → 전동기 단자대 순서로, 상 순서를 지켜 이어요. 제어회로 전원은 MCCB 2 · 4에서 퓨즈 F를 거쳐 받아요. 접지(PE)도 잊지 마세요.",
  devices: placeDevices([
    ["SUPPLY", "SUPPLY", "전원"],
    ["MCCB", "MCCB", "MCCB"],
    ["F", "FUSE", "F"],
    ["EOCR", "EOCR", "EOCR"],
    ["MC", "MC", "MC"],
    ["M", "MOTOR", "M (전동기)"],
    ["PB0", "PB_NC", "PB0 (정지)"],
    ["PB1", "PB_NO", "PB1 (기동)"],
    ["RL", "LAMP", "RL (운전)"],
    ["GL", "LAMP", "GL (정지)"],
    ["YL", "LAMP", "YL (트립)"],
  ]),
  main: {
    supply: "SUPPLY",
    next: [
      {
        kind: "MCCB",
        ref: "MCCB",
        tap: "F",
        next: [{ kind: "EOCR", ref: "EOCR", next: [{ kind: "MC", ref: "MC", next: [{ kind: "MOTOR", ref: "M" }] }] }],
      },
    ],
  },
  schematic: {
    power: fuseControlPower("F"),
    width: 10,
    height: 8,
    parts: [
      b("EOCR", ["10", "4"], 2, 0, { horizontal: true }),
      coil("EOCR", ["12", "6"], 1, 6),
      a("EOCR", ["10", "5"], 3, 2),
      lamp("YL", ["X1", "X2"], 3, 6),
      b("PB0", ["1", "2"], 5, 0),
      a("PB1", ["1", "2"], 5, 2),
      a("MC", ["4", "10"], 7, 2),
      coil("MC", ["6", "12"], 5, 6),
      lamp("RL", ["X1", "X2"], 7, 6),
      b("MC", ["5", "11"], 9, 0),
      lamp("GL", ["X1", "X2"], 9, 6),
    ],
    wires: [
      h(0, 0, 2),
      h(0, 4, 10),
      h(8, 0, 10),
      v(1, 0, 6),
      h(2, 1, 3),
      v(3, 4, 6),
      h(2, 5, 7),
      h(4, 5, 7),
      v(5, 4, 6),
      v(7, 4, 6),
      v(9, 2, 6),
    ],
  },
});
