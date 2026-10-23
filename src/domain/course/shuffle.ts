import type { Choice } from "./types.ts";

// 문자열로 정해지는 32비트 시드 (FNV-1a)
const hashString = (text: string): number => {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
};

// 시드가 같으면 늘 같은 수열을 내는 작은 난수 생성기 (mulberry32)
const seededRandom = (seed: number) => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// 보기 순서를 섞는다. 정답이 늘 첫 번째에 오지 않게 하되,
// 서버와 브라우저가 같은 화면을 그리도록 문제 내용(seedText)으로 순서를 고정한다.
export function shuffleChoices(choices: readonly Choice[], seedText: string): Choice[] {
  const random = seededRandom(hashString(seedText));
  const result = [...choices];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
