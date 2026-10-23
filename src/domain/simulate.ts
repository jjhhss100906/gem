import type { DeviceKind, LadderElement, LadderRung, LadderSegment } from "./types.ts";

// 사람이 바꾸는 입력 상태
export interface SimulationInputs {
  // 누르고 있는 푸시버튼 ID
  pressed: ReadonlySet<string>;
  // 트립된 EOCR ID
  tripped: ReadonlySet<string>;
  // 설정 시간이 지난 타이머 ID
  timersDone: ReadonlySet<string>;
  // 셀렉터 스위치 손잡이 위치 (없으면 수동 M)
  selectors?: Readonly<Record<string, "A" | "M">>;
  // 수위를 감지한 플로트리스 스위치 ID
  levels?: ReadonlySet<string>;
  // 플리커 릴레이가 지금 '붙은' 박자인지 (켜져 있는 동안 번갈아 바뀐다)
  flickerOn?: boolean;
}

// 셀렉터 손잡이 기본 위치
export const DEFAULT_SELECTOR = "M";

export type DeviceKinds = Readonly<Record<string, DeviceKind>>;

type Contact = Extract<LadderElement, { type: "contact" }>;

// 접점을 움직이는 쪽이 지금 동작 중인지 (버튼 눌림, 트립, 코일 여자, 타이머 시간 경과)
function isActuated(
  contact: Contact,
  kinds: DeviceKinds,
  inputs: SimulationInputs,
  energized: ReadonlySet<string>,
): boolean {
  const kind = kinds[contact.ref];
  if (kind === "PB_NO" || kind === "PB_NC") return inputs.pressed.has(contact.ref);
  if (kind === "EOCR") return inputs.tripped.has(contact.ref);
  if (contact.timed) {
    return energized.has(contact.ref) && inputs.timersDone.has(contact.ref);
  }
  return energized.has(contact.ref);
}

export function isContactClosed(
  contact: Contact,
  kinds: DeviceKinds,
  inputs: SimulationInputs,
  energized: ReadonlySet<string>,
): boolean {
  const actuated = isActuated(contact, kinds, inputs, energized);
  return contact.normally === "NO" ? actuated : !actuated;
}

// 회로도 한 번 훑기: 이전 여자 상태로 접점을 판단해 새로 여자되는 코일 · 램프를 구한다.
function evaluate(
  rungs: LadderRung[],
  kinds: DeviceKinds,
  inputs: SimulationInputs,
  energized: ReadonlySet<string>,
): Set<string> {
  const next = new Set<string>();

  const passElement = (element: LadderElement, powered: boolean): boolean => {
    if (element.type === "contact") {
      return powered && isContactClosed(element, kinds, inputs, energized);
    }
    if (powered) next.add(element.ref);
    return powered;
  };

  const passSegment = (segment: LadderSegment, powered: boolean): boolean => {
    if (segment.type !== "parallel") return passElement(segment, powered);
    // 가지마다 끝까지 따라가야 가지 안의 코일도 표시된다.
    return segment.branches
      .map((branch) => branch.reduce((on, element) => passElement(element, on), powered))
      .some(Boolean);
  };

  for (const rung of rungs) {
    rung.segments.reduce((powered, segment) => passSegment(segment, powered), true);
  }
  return next;
}

const sameSet = (a: ReadonlySet<string>, b: ReadonlySet<string>): boolean =>
  a.size === b.size && [...a].every((item) => b.has(item));

// 입력이 바뀐 뒤 회로가 안정될 때까지 반복해 여자된 코일 · 램프 ID를 돌려준다.
// previous를 이어 받아야 자기유지(버튼을 떼도 계속 동작)가 표현된다.
export function simulateLadder(
  rungs: LadderRung[],
  kinds: DeviceKinds,
  inputs: SimulationInputs,
  previous: ReadonlySet<string> = new Set(),
): Set<string> {
  let current = new Set(previous);
  for (let step = 0; step < 20; step += 1) {
    const next = evaluate(rungs, kinds, inputs, current);
    if (sameSet(next, current)) return next;
    current = next;
  }
  return current;
}
