"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { checkAnswer } from "../../domain/course/check.ts";
import { shuffleChoices } from "../../domain/course/shuffle.ts";
import { quizKey } from "../../domain/mistakes.ts";
import { LESSON_XP } from "../../domain/course/index.ts";
import {
  advance,
  currentQuestion,
  isFinished,
  recordAnswer,
  sessionProgress,
  startSession,
} from "../../domain/course/session.ts";
import type { Lesson, Question } from "../../domain/course/types.ts";
import LadderSimulator from "../ladder/LadderSimulator";
import SchematicSimulator from "../schematic/SchematicSimulator";
import { useProgress } from "../progress/useProgress";
import MyMascot from "../shell/MyMascot";
import ChoiceList from "./ChoiceList";
import PinPicker from "./PinPicker";
import SymbolIcon from "./SymbolIcon";

const CONTINUE_BUTTON =
  "w-full rounded-2xl border-b-4 border-blue-700 bg-blue-500 py-3.5 text-lg font-extrabold text-white transition active:translate-y-0.5 active:border-b-2";

const PRAISES = ["정답이에요!", "잘했어요!", "완벽해요!", "멋져요!"];

interface LessonPlayerProps {
  lesson: Lesson;
  // 오답 노트 복습: 문제마다 원래 레슨의 키를 넘기고, 맞히면 오답 노트에서 지운다.
  review?: { questionKeys: string[]; onExit: () => void };
}

export default function LessonPlayer({ lesson, review }: LessonPlayerProps) {
  const router = useRouter();
  const { complete, streak, markQuiz } = useProgress();
  const [session, setSession] = useState(() => startSession(lesson.questions.length));
  const [response, setResponse] = useState<string[]>([]);
  // 확인을 누른 뒤의 결과. null이면 아직 답하는 중.
  const [verdict, setVerdict] = useState<boolean | null>(null);
  // 레슨을 끝내고 실제로 받은 ⚡ (복습이면 적거나 0)
  const [gainedXp, setGainedXp] = useState(0);

  if (isFinished(session)) {
    return (
      <FinishScreen
        lesson={lesson}
        mistakes={session.mistakes}
        streak={streak}
        gainedXp={gainedXp}
        onExit={review?.onExit}
      />
    );
  }

  const questionIndex = currentQuestion(session) as number;
  const question = lesson.questions[questionIndex];
  const isRetry = session.queue.indexOf(questionIndex) !== session.position;

  const check = () => {
    const isCorrect = checkAnswer(question, response);
    setVerdict(isCorrect);
    markQuiz(
      review?.questionKeys[questionIndex] ?? quizKey(lesson.id, questionIndex),
      isCorrect,
      review !== undefined,
    );
    setSession((current) => recordAnswer(current, isCorrect));
  };

  const next = () => {
    const advanced = advance(session);
    setSession(advanced);
    setResponse([]);
    setVerdict(null);
    // 오답 노트 복습은 레슨 완료로 치지 않는다.
    if (isFinished(advanced) && !review) setGainedXp(complete(lesson.id, LESSON_XP));
  };

  const leave = () => {
    if (window.confirm("레슨을 그만둘까요? 지금까지 푼 내용은 저장되지 않아요.")) {
      if (review) review.onExit();
      else router.push("/");
    }
  };

  return (
    <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col px-4">
      <div className="flex items-center gap-4 py-4">
        <button
          type="button"
          onClick={leave}
          className="text-2xl font-bold text-slate-400 hover:text-slate-600"
          aria-label="레슨 그만두기"
        >
          ✕
        </button>
        <div
          className="h-4 flex-1 overflow-hidden rounded-full bg-slate-200"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(sessionProgress(session) * 100)}
        >
          <div
            className="h-full rounded-full bg-green-500 transition-all duration-500"
            style={{ width: `${Math.max(4, sessionProgress(session) * 100)}%` }}
          />
        </div>
      </div>

      <div className="flex-1 space-y-6 pt-4 pb-56">
        {isRetry && (
          <p className="text-sm font-bold text-orange-500">🔁 아까 틀린 문제예요. 다시 해 볼까요?</p>
        )}
        <h1 className="text-xl font-extrabold leading-snug">{question.prompt}</h1>
        <QuestionBody
          key={session.position}
          question={question}
          response={response}
          revealed={verdict !== null}
          onChange={setResponse}
        />
      </div>

      <FeedbackBar
        question={question}
        verdict={verdict}
        canCheck={response.length > 0}
        onCheck={check}
        onNext={next}
        praise={PRAISES[session.position % PRAISES.length]}
      />
    </div>
  );
}

function QuestionBody({
  question,
  response,
  revealed,
  onChange,
}: {
  question: Question;
  response: string[];
  revealed: boolean;
  onChange: (response: string[]) => void;
}) {
  if (question.type === "terminal") {
    return (
      <PinPicker
        device={question.device}
        selected={response}
        revealAnswer={revealed ? question.answer : null}
        onToggle={(pin) =>
          onChange(
            response.includes(pin) ? response.filter((item) => item !== pin) : [...response, pin],
          )
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      {question.symbol && (
        <div className="flex justify-center rounded-3xl border-2 border-slate-200 bg-white py-6">
          <SymbolIcon element={question.symbol} className="h-24 w-40" />
        </div>
      )}
      {question.circuit?.schematic && (
        <SchematicSimulator
          schematic={question.circuit.schematic}
          devices={question.circuit.devices}
          label="문제 회로도"
        />
      )}
      {question.circuit?.rungs && !question.circuit.schematic && (
        <LadderSimulator
          rungs={question.circuit.rungs}
          devices={question.circuit.devices}
          label="문제 회로도"
        />
      )}
      <ChoiceList
        choices={shuffleChoices(question.choices, question.prompt)}
        selected={response[0] ?? null}
        revealAnswer={revealed ? question.answer : null}
        onSelect={(id) => onChange([id])}
      />
    </div>
  );
}

function FeedbackBar({
  question,
  verdict,
  canCheck,
  onCheck,
  onNext,
  praise,
}: {
  question: Question;
  verdict: boolean | null;
  canCheck: boolean;
  onCheck: () => void;
  onNext: () => void;
  praise: string;
}) {
  const tone =
    verdict === null
      ? "border-slate-200 bg-white"
      : verdict
        ? "border-green-200 bg-green-100"
        : "border-red-200 bg-red-100";

  return (
    <div className={`fixed inset-x-0 bottom-0 border-t-2 pb-[env(safe-area-inset-bottom)] ${tone}`}>
      <div className="mx-auto w-full max-w-2xl space-y-3 px-4 py-5" aria-live="polite">
        {verdict !== null && (
          <div className={`flex items-start gap-3 ${verdict ? "text-green-800" : "text-red-800"}`}>
            <MyMascot mood={verdict ? "cheer" : "sad"} className="size-14 shrink-0" />
            <div>
              <p className="font-display text-2xl">{verdict ? praise : "아쉬워요, 괜찮아요!"}</p>
              <p className="mt-1 text-sm">{question.explain}</p>
            </div>
          </div>
        )}
        {verdict === null ? (
          <button
            type="button"
            onClick={onCheck}
            disabled={!canCheck}
            className="w-full rounded-2xl border-b-4 border-green-700 bg-green-500 py-3.5 text-lg font-extrabold text-white transition active:translate-y-0.5 active:border-b-2 disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-400"
          >
            확인
          </button>
        ) : (
          <button
            type="button"
            onClick={onNext}
            autoFocus
            className={`w-full rounded-2xl border-b-4 py-3.5 text-lg font-extrabold text-white transition active:translate-y-0.5 active:border-b-2 ${
              verdict ? "border-green-700 bg-green-500" : "border-red-700 bg-red-500"
            }`}
          >
            계속
          </button>
        )}
      </div>
    </div>
  );
}

function FinishScreen({
  lesson,
  mistakes,
  streak,
  gainedXp,
  onExit,
}: {
  lesson: Lesson;
  mistakes: number;
  streak: number;
  gainedXp: number;
  // 오답 노트 복습이면 오답 노트로 돌아간다.
  onExit?: () => void;
}) {
  const total = lesson.questions.length;
  const accuracy = Math.round((total / (total + mistakes)) * 100);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center gap-6 px-4 py-10 text-center">
      <MyMascot mood="cheer" className="size-36 animate-bounce" />
      <div>
        <h1 className="text-4xl text-amber-500">{onExit ? "복습 완료!" : "레슨 완료!"}</h1>
        <p className="mt-1 text-slate-600">
          {onExit
            ? "맞힌 문제는 오답 노트에서 지웠어요."
            : `${lesson.title}을(를) 끝냈어요.`}
        </p>
        {!onExit && gainedXp < LESSON_XP && (
          <p className="mt-1 text-xs text-slate-500">
            복습은 같은 레슨당 하루 한 번만 ⚡를 조금 받아요.
          </p>
        )}
      </div>
      <div className="grid w-full grid-cols-3 gap-3">
        <Stat label="받은 ⚡" value={`+${gainedXp}`} tone="border-amber-400 text-amber-600" />
        <Stat label="정확도" value={`${accuracy}%`} tone="border-green-500 text-green-600" />
        <Stat label="연속 학습" value={`🔥 ${streak}`} tone="border-orange-400 text-orange-600" />
      </div>
      {onExit ? (
        <button type="button" onClick={onExit} className={CONTINUE_BUTTON}>
          오답 노트로 돌아가기
        </button>
      ) : (
        <Link href="/" className={CONTINUE_BUTTON}>
          계속하기
        </Link>
      )}
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className={`overflow-hidden rounded-2xl border-2 ${tone}`}>
      <p className="bg-current/10 py-1 text-xs font-extrabold">{label}</p>
      <p className="py-3 text-xl font-extrabold">{value}</p>
    </div>
  );
}
