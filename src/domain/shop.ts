import { balanceOf, type Progress } from "./progress.ts";

export type ShopCategory = "hat" | "wire" | "item";

export interface ShopItem {
  id: string;
  category: ShopCategory;
  name: string;
  description: string;
  icon: string;
  price: number;
  // 최고 연속 학습일이 이만큼 되어야 살 수 있다 (🔥 조건)
  requiresBestStreak?: number;
  // 살 수 없고, 이만큼 연속 출석하면 보상으로 받는다
  attendanceDays?: number;
}

// 연속 학습 지키기는 최대 이만큼만 가지고 있을 수 있다.
export const MAX_FREEZES = 2;
export const STREAK_FREEZE_ID = "streak-freeze";

export const SHOP_ITEMS: ShopItem[] = [
  // 찌릿이 꾸미기
  { id: "hat-helmet", category: "hat", name: "안전모", description: "현장 기본 장비! 안전 제일.", icon: "⛑️", price: 30 },
  { id: "hat-ribbon", category: "hat", name: "리본", description: "찌릿이를 더 귀엽게.", icon: "🎀", price: 40 },
  { id: "hat-glasses", category: "hat", name: "선글라스", description: "멋쟁이 찌릿이.", icon: "🕶️", price: 50 },
  { id: "hat-cap", category: "hat", name: "학사모", description: "공부 열심히 한 찌릿이.", icon: "🎓", price: 80 },
  {
    id: "hat-crown",
    category: "hat",
    name: "왕관",
    description: "3일 연속 학습한 사람만 살 수 있어요.",
    icon: "👑",
    price: 120,
    requiresBestStreak: 3,
  },
  {
    id: "hat-fire",
    category: "hat",
    name: "불꽃",
    description: "7일 연속 학습한 사람만 살 수 있어요.",
    icon: "🔥",
    price: 150,
    requiresBestStreak: 7,
  },
  {
    id: "hat-medal",
    category: "hat",
    name: "출석왕 메달",
    description: "7일 연속 출석 보상이에요.",
    icon: "🏅",
    price: 0,
    attendanceDays: 7,
  },
  {
    id: "hat-star",
    category: "hat",
    name: "번개 별",
    description: "30일 연속 출석 보상이에요.",
    icon: "🌟",
    price: 0,
    attendanceDays: 30,
  },
  // 전선 색
  { id: "wire-yellow", category: "wire", name: "실전 노랑", description: "제어선을 모두 노란색으로.", icon: "🟨", price: 40 },
  { id: "wire-pastel", category: "wire", name: "파스텔", description: "부드러운 파스텔 색 전선.", icon: "🍬", price: 50 },
  {
    id: "wire-neon",
    category: "wire",
    name: "네온",
    description: "번쩍이는 네온 색. 2일 연속 학습하면 열려요.",
    icon: "🌈",
    price: 70,
    requiresBestStreak: 2,
  },
  {
    id: "wire-gold",
    category: "wire",
    name: "황금 전선",
    description: "14일 연속 출석 보상이에요.",
    icon: "✨",
    price: 0,
    attendanceDays: 14,
  },
  // 쓰는 물건
  {
    id: STREAK_FREEZE_ID,
    category: "item",
    name: "연속 학습 지키기",
    description: `하루 쉬어도 🔥 기록이 끊기지 않아요. 최대 ${MAX_FREEZES}개까지 가질 수 있어요.`,
    icon: "🧊",
    price: 30,
  },
];

// 전선 색 묶음. 기본은 구분하기 쉬운 여러 색.
export const WIRE_THEMES: Record<string, string[]> = {
  default: ["#2563eb", "#dc2626", "#16a34a", "#9333ea", "#ea580c", "#0891b2", "#be185d", "#4d7c0f"],
  "wire-yellow": ["#eab308", "#facc15", "#ca8a04"],
  "wire-pastel": ["#93c5fd", "#fca5a5", "#86efac", "#c4b5fd", "#fdba74", "#67e8f9", "#f9a8d4"],
  "wire-gold": ["#d4a017", "#f5c542", "#b8860b", "#ffd966"],
  "wire-neon": ["#22d3ee", "#f0abfc", "#a3e635", "#fb7185", "#facc15", "#818cf8"],
};

export const findShopItem = (id: string): ShopItem | undefined =>
  SHOP_ITEMS.find((item) => item.id === id);

export type BuyBlocker = "owned" | "streak" | "balance" | "max" | "attendance";

// 지금 살 수 없는 이유. 살 수 있으면 null.
export function buyBlocker(progress: Progress, item: ShopItem): BuyBlocker | null {
  if (item.id === STREAK_FREEZE_ID) {
    if (progress.streak.freezes >= MAX_FREEZES) return "max";
  } else if (progress.shop.owned.includes(item.id)) {
    return "owned";
  }
  if (item.attendanceDays) return "attendance";
  if (item.requiresBestStreak && progress.streak.best < item.requiresBestStreak) return "streak";
  if (balanceOf(progress) < item.price) return "balance";
  return null;
}

// 산 물건은 바로 장착한다. 살 수 없으면 그대로 돌려준다.
export function buyItem(progress: Progress, item: ShopItem): Progress {
  if (buyBlocker(progress, item) !== null) return progress;
  const spent = progress.shop.spent + item.price;
  if (item.id === STREAK_FREEZE_ID) {
    return {
      ...progress,
      streak: { ...progress.streak, freezes: progress.streak.freezes + 1 },
      shop: { ...progress.shop, spent },
    };
  }
  return equipItem(
    { ...progress, shop: { ...progress.shop, spent, owned: [...progress.shop.owned, item.id] } },
    item,
  );
}

// 가진 꾸미기를 장착하거나, 이미 장착 중이면 벗는다.
export function equipItem(progress: Progress, item: ShopItem): Progress {
  if (item.category === "item" || !progress.shop.owned.includes(item.id)) return progress;
  const slot = item.category;
  const current = progress.shop.equipped[slot];
  return {
    ...progress,
    shop: {
      ...progress.shop,
      equipped: { ...progress.shop.equipped, [slot]: current === item.id ? null : item.id },
    },
  };
}
