import { a, b, coil, h, lamp, rails, ta, v } from "./schematic/draw.ts";
import type { Schematic } from "./schematic/types.ts";
import type { DeviceKind } from "./types.ts";

// "회로도 읽는 법"의 단계별 설명과 직접 눌러 보는 작은 회로
export interface Lesson {
  id: string;
  title: string;
  paragraphs: string[];
  // 직접 해 볼 일
  tryIt: string;
  devices: { id: string; kind: DeviceKind; label: string }[];
  schematic: Schematic;
}

// 회로도의 맨 위 선(R)과 맨 아래 선(T)을 이루는 전원
const POWER = { id: "POWER", kind: "POWER", label: "전원" } as const;

export const LESSONS: Lesson[] = [
  {
    id: "path",
    title: "회로도는 전기가 지나가는 길이에요",
    paragraphs: [
      "맨 위 가로선(R)에서 출발한 전기가 세로줄을 따라 맨 아래 가로선(T)까지 가요.",
      "가는 길에 있는 스위치(접점)가 모두 붙어 있어야 줄 아래쪽의 램프나 코일이 켜져요.",
      "공개문제 회로도도 이렇게 위에서 아래로 그려요.",
    ],
    tryIt: "PB1 버튼을 누르고 있어 보세요. RL이 켜지나요? 손을 떼면요?",
    devices: [POWER, { id: "PB1", kind: "PB_NO", label: "PB1" }, { id: "RL", kind: "LAMP", label: "RL" }],
    schematic: {
      width: 2,
      height: 6,
      parts: [a("PB1", ["1", "2"], 1, 0), lamp("RL", ["X1", "X2"], 1, 4)],
      wires: [...rails(2, 6), v(1, 2, 4)],
    },
  },
  {
    id: "contacts",
    title: "a접점과 b접점",
    paragraphs: [
      "a접점(| |)은 평소에 떨어져 있다가, 누르거나 동작하면 붙어요.",
      "b접점(|/|)은 반대로 평소에 붙어 있다가, 누르거나 동작하면 떨어져요.",
      "그래서 기동 버튼은 a접점, 정지 버튼은 b접점을 써요.",
    ],
    tryIt: "아무것도 누르지 않았을 때 GL만 켜져 있는 이유를 생각해 보고, PB0을 눌러 보세요.",
    devices: [
      POWER,
      { id: "PB1", kind: "PB_NO", label: "PB1" },
      { id: "PB0", kind: "PB_NC", label: "PB0" },
      { id: "RL", kind: "LAMP", label: "RL" },
      { id: "GL", kind: "LAMP", label: "GL" },
    ],
    schematic: {
      width: 4,
      height: 6,
      parts: [
        a("PB1", ["1", "2"], 1, 0),
        lamp("RL", ["X1", "X2"], 1, 4),
        b("PB0", ["1", "2"], 3, 0),
        lamp("GL", ["X1", "X2"], 3, 4),
      ],
      wires: [...rails(4, 6), v(1, 2, 4), v(3, 2, 4)],
    },
  },
  {
    id: "coil",
    title: "코일이 켜지면 같은 이름의 접점이 모두 바뀌어요",
    paragraphs: [
      "동그라미(○)는 코일이에요. MC 코일(6-12)에 전기가 들어가면 MC가 동작해요.",
      "그러면 회로도에서 이름이 MC인 접점이 어디에 있든 전부 바뀌어요. a접점(4-10)은 붙고, b접점(5-11)은 떨어져요.",
      "이렇게 버튼 하나로 여러 줄을 한꺼번에 바꿀 수 있어요.",
    ],
    tryIt: "PB1을 누르면 MC 코일이 켜지면서 옆 두 줄의 MC 접점이 어떻게 바뀌는지 보세요.",
    devices: [
      POWER,
      { id: "PB1", kind: "PB_NO", label: "PB1" },
      { id: "MC", kind: "MC12", label: "MC" },
      { id: "RL", kind: "LAMP", label: "RL" },
      { id: "GL", kind: "LAMP", label: "GL" },
    ],
    schematic: {
      width: 6,
      height: 6,
      parts: [
        a("PB1", ["1", "2"], 1, 0),
        coil("MC", ["6", "12"], 1, 4),
        a("MC", ["4", "10"], 3, 0),
        lamp("RL", ["X1", "X2"], 3, 4),
        b("MC", ["5", "11"], 5, 0),
        lamp("GL", ["X1", "X2"], 5, 4),
      ],
      wires: [...rails(6, 6), v(1, 2, 4), v(3, 2, 4), v(5, 2, 4)],
    },
  },
  {
    id: "self-holding",
    title: "자기유지: 손을 떼도 계속 켜져 있게 하기",
    paragraphs: [
      "PB1 옆에 MC a접점(4-10)을 나란히(병렬로) 달아 두면, MC가 한 번 켜진 뒤에는 MC 접점이 대신 길을 이어 줘요.",
      "그래서 PB1에서 손을 떼도 MC가 계속 켜져 있어요. 이걸 자기유지라고 해요.",
      "끄려면 길 위쪽의 정지 버튼(PB0, b접점)을 눌러 길을 끊으면 돼요.",
    ],
    tryIt: "PB1을 눌렀다 떼 보고, 그다음 PB0을 눌러 보세요.",
    devices: [
      POWER,
      { id: "PB0", kind: "PB_NC", label: "PB0" },
      { id: "PB1", kind: "PB_NO", label: "PB1" },
      { id: "MC", kind: "MC12", label: "MC" },
      { id: "RL", kind: "LAMP", label: "RL" },
    ],
    schematic: {
      width: 4,
      height: 8,
      parts: [
        b("PB0", ["1", "2"], 1, 0),
        a("PB1", ["1", "2"], 1, 2),
        a("MC", ["4", "10"], 3, 2),
        coil("MC", ["6", "12"], 1, 6),
        lamp("RL", ["X1", "X2"], 3, 6),
      ],
      wires: [...rails(4, 8), h(2, 1, 3), h(4, 1, 3), v(1, 4, 6), v(3, 4, 6)],
    },
  },
  {
    id: "timer",
    title: "타이머: 시간이 지난 뒤에 바뀌는 접점",
    paragraphs: [
      "타이머 코일(T, 2-7)에 전기가 들어가면 시간을 세기 시작해요.",
      "정해 둔 시간이 지나면 한시 접점(옆에 반원이 있는 접점, 8-6)이 바뀌어요.",
      "이 체험에서는 3초로 맞춰 두었어요.",
    ],
    tryIt: "PB1을 눌렀다 떼고 3초 기다려 보세요. RL이 늦게 켜지나요?",
    devices: [
      POWER,
      { id: "PB0", kind: "PB_NC", label: "PB0" },
      { id: "PB1", kind: "PB_NO", label: "PB1" },
      { id: "MC", kind: "MC12", label: "MC" },
      { id: "T", kind: "TIMER", label: "T" },
      { id: "RL", kind: "LAMP", label: "RL" },
    ],
    schematic: {
      width: 6,
      height: 8,
      parts: [
        b("PB0", ["1", "2"], 1, 0),
        a("PB1", ["1", "2"], 1, 2),
        a("MC", ["4", "10"], 3, 2),
        coil("MC", ["6", "12"], 1, 6),
        coil("T", ["2", "7"], 3, 6),
        ta("T", ["8", "6"], 5, 0),
        lamp("RL", ["X1", "X2"], 5, 6),
      ],
      wires: [...rails(6, 8), h(2, 1, 3), h(4, 1, 3), v(1, 4, 6), v(3, 4, 6), v(5, 2, 6)],
    },
  },
];
