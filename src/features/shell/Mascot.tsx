// 앱 캐릭터 "찌릿이": 표정이 있는 번개 모양
export type MascotMood = "happy" | "cheer" | "sad";

export default function Mascot({
  mood = "happy",
  className = "size-20",
}: {
  mood?: MascotMood;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label="찌릿이">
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
    </svg>
  );
}
