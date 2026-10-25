import type { Metadata } from "next";
import Link from "next/link";
import { LESSONS } from "@/domain/lessons.ts";
import type { LadderElement } from "@/domain/types.ts";
import { SLOT_WIDTH } from "@/features/ladder/ladderLayout.ts";
import SchematicSimulator from "@/features/schematic/SchematicSimulator";
import { ElementSymbol } from "@/features/ladder/LadderSymbol";

export const metadata: Metadata = {
  title: "회로도 읽는 법 · 전기기능사 실기 결선 연습",
};

const SYMBOLS: { element: LadderElement; name: string; meaning: string }[] = [
  {
    element: { type: "contact", ref: "A", normally: "NO", label: "" },
    name: "a접점",
    meaning: "평소 떨어짐 → 동작하면 붙음",
  },
  {
    element: { type: "contact", ref: "B", normally: "NC", label: "" },
    name: "b접점",
    meaning: "평소 붙음 → 동작하면 떨어짐",
  },
  {
    element: { type: "contact", ref: "T", normally: "NO", label: "", timed: true },
    name: "한시 접점",
    meaning: "타이머 시간이 지나야 바뀜",
  },
  {
    element: { type: "coil", ref: "C", label: "" },
    name: "코일",
    meaning: "전기가 들어가면 같은 이름 접점이 바뀜",
  },
  {
    element: { type: "lamp", ref: "L", label: "" },
    name: "표시등",
    meaning: "전기가 들어가면 켜짐",
  },
];

function SymbolCard({ element, name, meaning }: (typeof SYMBOLS)[number]) {
  return (
    <li className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3">
      <svg viewBox={`0 0 ${SLOT_WIDTH} 64`} className="h-12 w-16 shrink-0" aria-hidden>
        <ElementSymbol element={element} x={SLOT_WIDTH / 2} y={28} />
      </svg>
      <div>
        <p className="font-semibold">{name}</p>
        <p className="text-sm text-slate-600">{meaning}</p>
      </div>
    </li>
  );
}

export default function LadderLessonPage() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-8 px-4 py-8">
      <div>
        <Link href="/learn" className="text-sm text-blue-600 hover:underline">
          ← 설명서
        </Link>
        <h1 className="mt-2 text-2xl font-bold">회로도 읽는 법</h1>
        <p className="mt-1 text-slate-600">
          시험지의 회로도(시퀀스도)를 읽는 방법을 하나씩 알아봐요. 각 단계마다 버튼을
          직접 눌러 볼 수 있어요.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">먼저 기호부터</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {SYMBOLS.map((symbol) => (
            <SymbolCard key={symbol.name} {...symbol} />
          ))}
        </ul>
      </section>

      {LESSONS.map((lesson, index) => (
        <section
          key={lesson.id}
          id={lesson.id}
          className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <p className="text-xs font-medium text-blue-600">{index + 1}단계</p>
          <h2 className="text-lg font-bold">{lesson.title}</h2>
          <div className="space-y-1 text-slate-700">
            {lesson.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-900">
            👉 해 보기: {lesson.tryIt}
          </p>
          <SchematicSimulator
            schematic={lesson.schematic}
            devices={lesson.devices}
            label={`${lesson.title} 예제 회로도`}
          />
        </section>
      ))}

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold">회로도를 보고 전선을 잇는 방법</h2>
        <ol className="list-decimal space-y-2 pl-5 text-slate-700">
          <li>
            회로도에서 기호와 기호 사이를 잇는 선은 제어판에서 <strong>전선 한 가닥</strong>
            이에요. 예를 들어 PB0 다음에 PB1이 있으면 PB0 단자와 PB1 단자를 이어요.
          </li>
          <li>
            선이 갈라지거나 만나는 점(병렬)은 거기 붙은 단자들을 <strong>모두 같은 전선으로</strong>
            이어 주면 돼요. 순서대로 A-B, B-C처럼 이어도 괜찮아요.
          </li>
          <li>
            기호마다 어느 단자를 쓰는지는 <Link href="/learn/devices" className="text-blue-600 underline">기구 알아보기</Link>
            에서 확인해요. 예를 들어 MC(12핀) a접점은 4-10, b접점은 5-11, 코일은 6-12예요.
          </li>
          <li>
            한 단자에는 전선을 <strong>2가닥까지만</strong> 물려요. 3가닥이 되면 실기에서 감점될 수
            있어요.
          </li>
          <li>
            맨 위 선(R)과 맨 아래 선(T)에 붙는 단자들은 각각 전원 R, T 단자로 이어요.
          </li>
        </ol>
      </section>

      <Link
        href="/practice"
        className="block rounded-xl bg-blue-600 px-5 py-4 text-center font-semibold text-white hover:bg-blue-700"
      >
        이제 문제 풀러 가기 →
      </Link>
    </main>
  );
}
