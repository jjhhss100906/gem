// 레슨 한 번 푸는 동안의 진행 상태.
// 틀린 문제는 맨 뒤에 한 번 더 내서 맞힐 기회를 준다.
export interface LessonSession {
  // 낼 문제 번호 순서 (틀린 문제가 뒤에 덧붙는다)
  queue: number[];
  // 지금 푸는 칸 (queue 안의 위치)
  position: number;
  mistakes: number;
}

export const startSession = (questionCount: number): LessonSession => ({
  queue: Array.from({ length: questionCount }, (_, index) => index),
  position: 0,
  mistakes: 0,
});

export const currentQuestion = (session: LessonSession): number | undefined =>
  session.queue[session.position];

export function recordAnswer(session: LessonSession, isCorrect: boolean): LessonSession {
  if (isCorrect) return session;
  const index = session.queue[session.position];
  // 다시 낸 문제를 또 틀려도 계속 늘어나지 않도록 한 번만 덧붙인다.
  const alreadyRetried = session.queue.indexOf(index) !== session.position;
  return {
    ...session,
    mistakes: session.mistakes + 1,
    queue: alreadyRetried ? session.queue : [...session.queue, index],
  };
}

export const advance = (session: LessonSession): LessonSession => ({
  ...session,
  position: session.position + 1,
});

export const isFinished = (session: LessonSession): boolean =>
  session.position >= session.queue.length;

// 진행 막대 비율 (0 ~ 1)
export const sessionProgress = (session: LessonSession): number =>
  session.queue.length === 0 ? 1 : session.position / session.queue.length;
