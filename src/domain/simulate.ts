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
  // 손잡이를 내린 배선용 차단기 ID (없으면 모두 올려 둔 상태)
  breakersOff?: ReadonlySet<string>;
}

// 셀렉터 손잡이 기본 위치
export const DEFAULT_SELECTOR = "M";
