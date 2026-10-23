// 앱 캐릭터 "찌릿이": 표정이 있는 번개 모양
export type MascotMood = "happy" | "cheer" | "sad";

// 상점 꾸미기마다 찌릿이 몸 위에 놓을 자리 (이모지 중심 좌표와 크기)
const ACCESSORY_PLACES: Record<string, { x: number; y: number; size: number }> = {
  "hat-glasses": { x: 50, y: 53, size: 26 },
  "hat-ribbon": { x: 74, y: 16, size: 24 },
  "hat-medal": { x: 62, y: 74, size: 22 },
};
const DEFAULT_PLACE = { x: 60, y: 6, size: 32 };

export default function Mascot({
  mood = "happy",
  className = "size-20",
  accessory,
}: {
  mood?: MascotMood;
  className?: string;
  // 장착한 꾸미기 (상점 물건 ID와 이모지)
  accessory?: { id: string; icon: string } | null;
}) {
  const place = accessory ? (ACCESSORY_PLACES[accessory.id] ?? DEFAULT_PLACE) : null;
  return (
    <svg viewBox="-6 -22 112 124" className={className} role="img" aria-label="찌릿이">
      {/* 몸통: 둥근 번개 */}
      <path
        d="M60 6 L20 56 H46 L36 95 L80 40 H55 L68 6 Z"
        fill="#facc15"
        stroke="#eab308"
        strokeWidth={8}
        strokeLinejoin="round"
      />
      <path d="M58 12 L30 50" stroke="#fef08a" strokeWidth={4} strokeLinecap="round" />

      {/* 볼 */}
      <circle cx={34} cy={55} r={4} fill="#fb7185" opacity={0.6} />
      <circle cx={64} cy={53} r={4} fill="#fb7185" opacity={0.6} />

      {/* 눈 */}
      {mood === "cheer" ? (
        <>
          <path d="M38 47 q4 -6 8 0" stroke="#1e293b" strokeWidth={3} fill="none" strokeLinecap="round" />
          <path d="M53 46 q4 -6 8 0" stroke="#1e293b" strokeWidth={3} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx={42} cy={46} rx={3.6} ry={4.6} fill="#1e293b" />
          <ellipse cx={57} cy={45} rx={3.6} ry={4.6} fill="#1e293b" />
          <circle cx={43.2} cy={44.4} r={1.3} fill="#ffffff" />
          <circle cx={58.2} cy={43.4} r={1.3} fill="#ffffff" />
        </>
      )}

      {/* 입 */}
      {mood === "sad" ? (
        <path d="M44 58 q6 -5 12 0" stroke="#1e293b" strokeWidth={3} fill="none" strokeLinecap="round" />
      ) : mood === "cheer" ? (
        <path d="M43 53 q7 9 14 0 Z" fill="#1e293b" />
      ) : (
        <path d="M44 54 q6 5 12 0" stroke="#1e293b" strokeWidth={3} fill="none" strokeLinecap="round" />
      )}
      {accessory && place && (
        <text
          x={place.x}
          y={place.y}
          fontSize={place.size}
          textAnchor="middle"
          dominantBaseline="central"
          aria-hidden
        >
          {accessory.icon}
        </text>
      )}
    </svg>
  );
}
