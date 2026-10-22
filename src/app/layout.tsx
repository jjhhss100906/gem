import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import BottomNav from "@/features/shell/BottomNav";
import TopBar from "@/features/shell/TopBar";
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
        <TopBar />
        {/* 아래 탭 메뉴에 가리지 않도록 여백을 둔다. */}
        <div className="flex-1 pb-24">{children}</div>
        {/* 동적 경로에서 usePathname이 미리 렌더링을 막지 않도록 Suspense로 감싼다. */}
        <Suspense fallback={null}>
          <BottomNav />
        </Suspense>
      </body>
    </html>
  );
}
