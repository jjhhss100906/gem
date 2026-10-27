import { fuseControlPower, type MainCircuit } from "../schematic/main.ts";
import type { DeviceKind } from "../types.ts";

// 공개문제 1~18번에 똑같이 나오는 주회로 (공개문제 제어반 배치도 기준)
// 전원 L1 · L2 · L3 · PE → MCCB → EOCR → MC1 → 전동기 M1 (U1 · V1 · W1 · PE)
//                                     → MC2 → 전동기 M2 (U2 · V2 · W2 · PE)
// 제어회로 전원은 MCCB 부하 쪽 L1 · L2에서 퓨즈(F)를 거쳐 받는다.
// EOCR · MC1 · MC2는 제어회로에도 나오므로 문제마다 기구 목록에 따로 적는다.
export const EXAM_MAIN_DEVICES: readonly (readonly [id: string, kind: DeviceKind, label: string])[] = [
  ["SUPPLY", "SUPPLY", "전원"],
  ["MCCB", "MCCB", "MCCB"],
  ["F", "FUSE", "F"],
  ["M1", "MOTOR", "M1"],
  ["M2", "MOTOR", "M2"],
];

export const EXAM_MAIN: MainCircuit = {
  supply: "SUPPLY",
  next: [
    {
      kind: "MCCB",
      ref: "MCCB",
      tap: "F",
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
};

export const EXAM_CONTROL_POWER = fuseControlPower("F");
