import type { CSSProperties } from "react";

export interface AvatarConfig {
  id: number;
  label: string;
  bodyColor: string;
  accentColor: string;
  cheekColor: string;
  expression: "happy" | "surprised" | "calm" | "wink" | "curious" | "joy" | "dreamy" | "grin";
  accessory?: "glasses" | "hat" | "blush" | "freckles" | "none";
}

export const AVATAR_CONFIGS: readonly AvatarConfig[] = [
  { id: 0, label: "Joyful green character", bodyColor: "#4ade80", accentColor: "#16a34a", cheekColor: "#fda4af", expression: "grin", accessory: "blush" },
  { id: 1, label: "Surprised coral character", bodyColor: "#fb923c", accentColor: "#ea580c", cheekColor: "#fecaca", expression: "surprised", accessory: "freckles" },
  { id: 2, label: "Calm teal character", bodyColor: "#7ec8b8", accentColor: "#0d9488", cheekColor: "#fbcfe8", expression: "calm", accessory: "glasses" },
  { id: 3, label: "Playful violet character", bodyColor: "#a78bfa", accentColor: "#7c3aed", cheekColor: "#f9a8d4", expression: "wink", accessory: "none" },
  { id: 4, label: "Sunny amber character", bodyColor: "#fbbf24", accentColor: "#d97706", cheekColor: "#fca5a5", expression: "joy", accessory: "blush" },
  { id: 5, label: "Curious sky character", bodyColor: "#60a5fa", accentColor: "#2563eb", cheekColor: "#fbcfe8", expression: "curious", accessory: "hat" },
  { id: 6, label: "Cheerful rose character", bodyColor: "#f472b6", accentColor: "#db2777", cheekColor: "#fecdd3", expression: "happy", accessory: "freckles" },
  { id: 7, label: "Dreamy mint character", bodyColor: "#34d399", accentColor: "#059669", cheekColor: "#fda4af", expression: "dreamy", accessory: "none" },
  { id: 8, label: "Bright tangerine character", bodyColor: "#f97316", accentColor: "#c2410c", cheekColor: "#fed7aa", expression: "grin", accessory: "glasses" },
  { id: 9, label: "Gentle lavender character", bodyColor: "#c084fc", accentColor: "#9333ea", cheekColor: "#f5d0fe", expression: "calm", accessory: "blush" },
  { id: 10, label: "Lively cyan character", bodyColor: "#22d3ee", accentColor: "#0891b2", cheekColor: "#fbcfe8", expression: "surprised", accessory: "none" },
  { id: 11, label: "Warm berry character", bodyColor: "#fb7185", accentColor: "#e11d48", cheekColor: "#ffe4e6", expression: "wink", accessory: "hat" },
  { id: 12, label: "Happy lime character", bodyColor: "#a3e635", accentColor: "#65a30d", cheekColor: "#fecaca", expression: "joy", accessory: "freckles" },
  { id: 13, label: "Curious indigo character", bodyColor: "#818cf8", accentColor: "#4f46e5", cheekColor: "#fbcfe8", expression: "curious", accessory: "none" },
  { id: 14, label: "Soft teal character", bodyColor: "#7ec8b8", accentColor: "#0f766e", cheekColor: "#fda4af", expression: "happy", accessory: "blush" },
  { id: 15, label: "Dreamy peach character", bodyColor: "#f59e0b", accentColor: "#b45309", cheekColor: "#fecdd3", expression: "dreamy", accessory: "glasses" },
];

interface AvatarCardProps {
  config: AvatarConfig;
  style?: CSSProperties;
  className?: string;
}

export function AvatarCard({ config, style, className = "" }: AvatarCardProps) {
  const { bodyColor, accentColor, cheekColor, expression, accessory, label } = config;

  return (
    <div
      style={style}
      aria-label={label}
      role="img"
      className={`relative overflow-hidden rounded-[14px] select-none shadow-[0_8px_24px_rgba(0,0,0,0.35)] ${className}`}
    >
      {/* Warm peach-to-tan backdrop */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(145deg, #f4d8c8 0%, #e8a87c 100%)",
        }}
      />

      {/* Expressive 3D-feel puppet SVG */}
      <svg viewBox="0 0 80 80" preserveAspectRatio="xMidYMid slice" className="relative z-10 size-full">
        <defs>
          <radialGradient id={`body-grad-${config.id}`} cx="38%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
            <stop offset="55%" stopColor={bodyColor} stopOpacity="1" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="1" />
          </radialGradient>
        </defs>

        {/* Shoulders / Torso */}
        <path
          d="M16 82 C16 60, 64 60, 64 82 Z"
          fill={accentColor}
          opacity="0.9"
        />

        {/* Ears / Side tufts */}
        <circle cx="19" cy="44" r="6" fill={accentColor} />
        <circle cx="61" cy="44" r="6" fill={accentColor} />

        {/* Head */}
        <rect
          x="18"
          y="20"
          width="44"
          height="44"
          rx="20"
          fill={bodyColor}
        />
        <rect
          x="18"
          y="20"
          width="44"
          height="44"
          rx="20"
          fill={`url(#body-grad-${config.id})`}
        />

        {/* Optional Hat / Top tuft */}
        {accessory === "hat" && (
          <path
            d="M27 23 C29 12, 51 12, 53 23 Z"
            fill="#111111"
          />
        )}

        {/* Cheeks */}
        {(accessory === "blush" || expression === "joy" || expression === "happy") && (
          <>
            <ellipse cx="27" cy="46" rx="4.2" ry="2.4" fill={cheekColor} opacity="0.75" />
            <ellipse cx="53" cy="46" rx="4.2" ry="2.4" fill={cheekColor} opacity="0.75" />
          </>
        )}

        {/* Freckles */}
        {accessory === "freckles" && (
          <g fill={accentColor} opacity="0.55">
            <circle cx="26" cy="45" r="1" />
            <circle cx="29" cy="47" r="1" />
            <circle cx="51" cy="47" r="1" />
            <circle cx="54" cy="45" r="1" />
          </g>
        )}

        {/* Eyes */}
        {expression === "wink" ? (
          <>
            <circle cx="31" cy="39" r="3.4" fill="#111111" />
            <circle cx="32" cy="37.8" r="1.1" fill="#ffffff" />
            <path
              d="M45 39.5 Q49 36 53 39.5"
              fill="none"
              stroke="#111111"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </>
        ) : expression === "joy" ? (
          <>
            <path
              d="M27 40 Q31 35.5 35 40"
              fill="none"
              stroke="#111111"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M45 40 Q49 35.5 53 40"
              fill="none"
              stroke="#111111"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </>
        ) : expression === "dreamy" ? (
          <>
            <path
              d="M27 38.5 Q31 41.5 35 38.5"
              fill="none"
              stroke="#111111"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M45 38.5 Q49 41.5 53 38.5"
              fill="none"
              stroke="#111111"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="31" cy="39" r={expression === "surprised" ? 4.2 : 3.4} fill="#111111" />
            <circle cx="32.2" cy="37.6" r="1.2" fill="#ffffff" />
            <circle cx="49" cy="39" r={expression === "surprised" ? 4.2 : 3.4} fill="#111111" />
            <circle cx="50.2" cy="37.6" r="1.2" fill="#ffffff" />
          </>
        )}

        {/* Eyebrows for surprised / curious */}
        {expression === "surprised" && (
          <>
            <path d="M27 31 Q31 28 35 31" fill="none" stroke="#111111" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M45 31 Q49 28 53 31" fill="none" stroke="#111111" strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}
        {expression === "curious" && (
          <>
            <path d="M27 32.5 Q31 29.5 35 32" fill="none" stroke="#111111" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M45 33.5 L53 33.5" fill="none" stroke="#111111" strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}

        {/* Glasses */}
        {accessory === "glasses" && (
          <g fill="none" stroke="#111111" strokeWidth="1.7">
            <rect x="24" y="33.5" width="13" height="10.5" rx="4" />
            <rect x="43" y="33.5" width="13" height="10.5" rx="4" />
            <line x1="37" y1="38.5" x2="43" y2="38.5" />
          </g>
        )}

        {/* Mouth */}
        {expression === "grin" && (
          <path d="M32 49 Q40 57 48 49 Z" fill="#111111" />
        )}
        {(expression === "happy" || expression === "joy" || expression === "wink") && (
          <path
            d="M33 49.5 Q40 55 47 49.5"
            fill="none"
            stroke="#111111"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        )}
        {expression === "surprised" && (
          <ellipse cx="40" cy="51.5" rx="3.5" ry="4.4" fill="#111111" />
        )}
        {(expression === "calm" || expression === "dreamy") && (
          <path
            d="M35 50.5 Q40 52.5 45 50.5"
            fill="none"
            stroke="#111111"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        )}
        {expression === "curious" && (
          <circle cx="42" cy="51" r="2.2" fill="#111111" />
        )}
      </svg>
    </div>
  );
}
