"use client";

import { findShopItem } from "../../domain/shop.ts";
import { useProgress } from "../progress/useProgress";
import Mascot, { type MascotMood } from "./Mascot";

// 상점에서 장착한 꾸미기를 쓴 찌릿이
export default function MyMascot({ mood, className }: { mood?: MascotMood; className?: string }) {
  const { progress } = useProgress();
  const hatId = progress.shop.equipped.hat;
  const hat = hatId ? findShopItem(hatId) : undefined;
  return (
    <Mascot
      mood={mood}
      className={className}
      accessory={hat ? { id: hat.id, icon: hat.icon } : null}
    />
  );
}
