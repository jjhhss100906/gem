import type { Metadata } from "next";
import Link from "next/link";
import { DEVICE_GUIDES } from "@/domain/deviceGuide.ts";
import { DEVICE_SPECS } from "@/domain/devices.ts";
import type { DeviceKind } from "@/domain/types.ts";

export const metadata: Metadata = {
  title: "기구 알아보기 · 전기기능사 실기 결선 연습",
};

// 쉬운 기구부터 차례로 보여 준다.
const ORDER: DeviceKind[] = [
  "POWER",
  "PB_NO",
  "PB_NC",
  "LAMP",
  "MC",
  "EOCR",
  "TIMER",
  "RELAY",
  "FR",
  "FLS",
  "SS",
  "LS",
  "BZ",
  "SUPPLY",
  "MCCB",
  "FUSE",
  "MOTOR",
];

export default function DevicesPage() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8">
      <div>
        <Link href="/learn" className="text-sm text-blue-600 hover:underline">
          ← 설명서
        </Link>
        <h1 className="mt-2 text-2xl font-bold">기구 알아보기</h1>
        <p className="mt-1 text-slate-600">
          제어판에 붙어 있는 기구가 각각 무슨 일을 하는지, 단자 번호가 무슨 뜻인지
          알아봐요. 위에서부터 차례로 읽으면 돼요.
        </p>
      </div>

      <ol className="space-y-4">
        {ORDER.map((kind, index) => {
          const spec = DEVICE_SPECS[kind];
          const guide = DEVICE_GUIDES[kind];
          return (
            <li
              key={kind}
              id={kind}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-xs font-medium text-blue-600">{index + 1}번째 기구</p>
              <h2 className="mt-1 text-lg font-bold">{spec.name}</h2>
              <p className="mt-1 font-medium text-slate-800">{guide.summary}</p>

              <div className="mt-3 space-y-1 text-sm text-slate-700">
                {guide.details.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>

              <table className="mt-4 w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-1.5 pr-4 font-medium">단자</th>
                    <th className="py-1.5 font-medium">역할</th>
                  </tr>
                </thead>
                <tbody>
                  {guide.terminalGroups.map(({ pins, role }) => (
                    <tr key={pins} className="border-b border-slate-100 last:border-0">
                      <td className="py-1.5 pr-4 font-mono font-semibold whitespace-nowrap">
                        {pins}
                      </td>
                      <td className="py-1.5">{role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {guide.tip && (
                <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
                  💡 {guide.tip}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <Link
        href="/learn/ladder"
        className="block rounded-xl bg-blue-600 px-5 py-4 text-center font-semibold text-white hover:bg-blue-700"
      >
        다음: 회로도 읽는 법 →
      </Link>
    </main>
  );
}
