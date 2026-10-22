import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "전기기능사 실기 결선 연습",
  description: "필기 없이 실기부터 시작하는 사람을 위한 전기기능사 제어판 결선 연습",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-slate-100 text-slate-900">
        <header className="border-b border-slate-200 bg-white">
          <nav className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 py-3 text-sm">
            <Link href="/" className="font-bold text-slate-900">
              ⚡ 결선 연습
            </Link>
            <Link href="/learn/devices" className="text-slate-600 hover:text-blue-700">
              기구 알아보기
            </Link>
            <Link href="/learn/ladder" className="text-slate-600 hover:text-blue-700">
              회로도 읽는 법
            </Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
