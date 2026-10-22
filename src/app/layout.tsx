import type { Metadata } from "next";
import { Jua, Noto_Sans_KR } from "next/font/google";
import { Suspense } from "react";
import BottomNav from "@/features/shell/BottomNav";
import TopBar from "@/features/shell/TopBar";
import "./globals.css";

// 본문은 읽기 편한 Noto Sans KR, 제목은 둥글고 친근한 Jua.
// 한글 글꼴은 크기가 커서 미리 받지 않고, 필요한 글자 조각만 그때그때 받는다.
const bodyFont = Noto_Sans_KR({
  variable: "--font-body",
  subsets: ["latin"],
  preload: false,
});

const displayFont = Jua({
  variable: "--font-jua",
  weight: "400",
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  title: "전기기능사 실기 결선 연습",
  description: "필기 없이 실기부터 시작하는 사람을 위한 전기기능사 제어판 결선 연습",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${bodyFont.variable} ${displayFont.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-slate-900">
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
