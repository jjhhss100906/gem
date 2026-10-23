"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", icon: "🗺️", label: "학습", match: (path: string) => path === "/" },
  {
    href: "/practice",
    icon: "🔌",
    label: "결선 연습",
    match: (path: string) => path.startsWith("/practice"),
  },
  {
    href: "/shop",
    icon: "🛍️",
    label: "상점",
    match: (path: string) => path.startsWith("/shop"),
  },
  {
    href: "/learn",
    icon: "📖",
    label: "설명서",
    match: (path: string) => path.startsWith("/learn"),
  },
];

export default function BottomNav() {
  const pathname = usePathname();
  // 레슨을 푸는 동안에는 화면을 꽉 채우도록 탭 메뉴를 숨긴다.
  if (pathname.startsWith("/lesson/")) return null;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]"
      aria-label="주요 메뉴"
    >
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {TABS.map(({ href, icon, label, match }) => {
          const active = match(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2 text-xs font-bold ${
                  active ? "text-blue-600" : "text-slate-400 hover:text-slate-600"
                }`}
              >
                <span
                  className={`text-2xl leading-none transition ${active ? "scale-110" : "grayscale"}`}
                  aria-hidden
                >
                  {icon}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
