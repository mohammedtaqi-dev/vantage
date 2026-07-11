"use client";

export function GuideCharacter({ size = 64 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-lg"
    >
      {/* Body */}
      <ellipse cx="60" cy="72" rx="36" ry="34" fill="url(#body-gradient)" />

      {/* Belly */}
      <ellipse cx="60" cy="80" rx="22" ry="20" fill="white" opacity="0.9" />

      {/* Head */}
      <circle cx="60" cy="44" r="28" fill="url(#head-gradient)" />

      {/* Graduation cap */}
      <polygon points="60,10 32,22 60,30 88,22" fill="#1e293b" />
      <rect x="48" y="18" width="24" height="6" rx="1" fill="#1e293b" />
      <line x1="82" y1="22" x2="88" y2="36" stroke="#f59e0b" strokeWidth="1.5" />
      <circle cx="88" cy="37" r="3" fill="#f59e0b" />

      {/* Eyes - white */}
      <circle cx="47" cy="42" r="11" fill="white" />
      <circle cx="73" cy="42" r="11" fill="white" />

      {/* Eyes - pupils */}
      <circle cx="49" cy="42" r="6" fill="#0f172a" />
      <circle cx="75" cy="42" r="6" fill="#0f172a" />

      {/* Eye shine */}
      <circle cx="51" cy="40" r="2.5" fill="white" />
      <circle cx="77" cy="40" r="2.5" fill="white" />

      {/* Beak */}
      <polygon points="60,50 54,56 66,56" fill="#f59e0b" />

      {/* Eyebrows / feathers */}
      <path d="M36 32 Q40 28 44 32" stroke="#6366f1" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M76 32 Q80 28 84 32" stroke="#6366f1" strokeWidth="2" fill="none" strokeLinecap="round" />

      {/* Feet */}
      <ellipse cx="48" cy="104" rx="8" ry="4" fill="#f59e0b" />
      <ellipse cx="72" cy="104" rx="8" ry="4" fill="#f59e0b" />

      {/* Wings */}
      <path d="M24 60 Q18 72 26 84" stroke="url(#wing-gradient)" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M96 60 Q102 72 94 84" stroke="url(#wing-gradient)" strokeWidth="3" fill="none" strokeLinecap="round" />

      <defs>
        <linearGradient id="body-gradient" x1="24" y1="38" x2="96" y2="106">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
        <linearGradient id="head-gradient" x1="32" y1="16" x2="88" y2="72">
          <stop offset="0%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
        <linearGradient id="wing-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#4f46e5" />
        </linearGradient>
      </defs>
    </svg>
  );
}
