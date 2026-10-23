import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY_PROGRESS, balanceOf } from "../src/domain/progress.ts";
import {
  MAX_FREEZES,
  SHOP_ITEMS,
  STREAK_FREEZE_ID,
  WIRE_THEMES,
  buyBlocker,
  buyItem,
  equipItem,
  findShopItem,
} from "../src/domain/shop.ts";

const withXp = (xp, best = 0) => ({
  ...EMPTY_PROGRESS,
  xp,
  streak: { ...EMPTY_PROGRESS.streak, best },
});

test("shop items have unique ids and every wire theme has colors", () => {
  const ids = SHOP_ITEMS.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
  for (const item of SHOP_ITEMS.filter(({ category }) => category === "wire")) {
    assert.ok(WIRE_THEMES[item.id]?.length > 0, item.id);
  }
});

test("buying spends lightning, owns the item and equips it", () => {
  const helmet = findShopItem("hat-helmet");
  const progress = buyItem(withXp(100), helmet);
  assert.equal(balanceOf(progress), 70);
  assert.deepEqual(progress.shop.owned, ["hat-helmet"]);
  assert.equal(progress.shop.equipped.hat, "hat-helmet");
  // 같은 물건은 두 번 살 수 없다.
  assert.equal(buyBlocker(progress, helmet), "owned");
  assert.equal(buyItem(progress, helmet), progress);
});

test("cannot buy without enough lightning or streak", () => {
  assert.equal(buyBlocker(withXp(10), findShopItem("hat-helmet")), "balance");
  const crown = findShopItem("hat-crown");
  assert.equal(buyBlocker(withXp(500, 2), crown), "streak");
  assert.equal(buyBlocker(withXp(500, 3), crown), null);
});

test("equipping toggles and only works for owned items", () => {
  const ribbon = findShopItem("hat-ribbon");
  assert.equal(equipItem(withXp(100), ribbon).shop.equipped.hat, null);
  let progress = buyItem(withXp(100), ribbon);
  progress = equipItem(progress, ribbon);
  assert.equal(progress.shop.equipped.hat, null);
  progress = equipItem(progress, ribbon);
  assert.equal(progress.shop.equipped.hat, "hat-ribbon");
});

test("streak freezes stack up to the limit", () => {
  const freeze = findShopItem(STREAK_FREEZE_ID);
  let progress = withXp(1000);
  for (let i = 0; i < MAX_FREEZES + 1; i += 1) progress = buyItem(progress, freeze);
  assert.equal(progress.streak.freezes, MAX_FREEZES);
  assert.equal(buyBlocker(progress, freeze), "max");
  assert.equal(balanceOf(progress), 1000 - MAX_FREEZES * freeze.price);
});

test("attendance rewards cannot be bought", () => {
  const medal = findShopItem("hat-medal");
  assert.equal(buyBlocker(withXp(1000, 30), medal), "attendance");
  assert.equal(buyItem(withXp(1000, 30), medal).shop.owned.length, 0);
});
