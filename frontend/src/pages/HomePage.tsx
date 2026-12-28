import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRight, Camera, ChevronDown, ImagePlus, Keyboard, Lock, Users, Zap } from "lucide-react";
import { EmotionIcon } from "@/components/analyzer/EmotionIcon";
import { AVATAR_CONFIGS, AvatarCard } from "@/components/home/AvatarCard";
import { MinimalFooter } from "@/components/layout/MinimalNav";
import { EMOTIONS_BY_LABEL } from "@/lib/emotions";

interface ScatterOffset {
  radiusMultiplier: number;
  angleJitter: number;
  scale: number;
}

// Radial outward scatter factors so cards expand cleanly without crossing the center text
const SCATTER_OFFSETS: readonly ScatterOffset[] = [
  { radiusMultiplier: 2.05, angleJitter: -0.05, scale: 1.25 },
  { radiusMultiplier: 2.35, angleJitter: 0.04, scale: 1.08 },
  { radiusMultiplier: 1.95, angleJitter: -0.03, scale: 1.18 },
  { radiusMultiplier: 2.25, angleJitter: 0.06, scale: 1.3 },
  { radiusMultiplier: 2.1, angleJitter: -0.04, scale: 1.12 },
  { radiusMultiplier: 2.4, angleJitter: 0.03, scale: 1.22 },
  { radiusMultiplier: 1.9, angleJitter: -0.05, scale: 1.05 },
  { radiusMultiplier: 2.2, angleJitter: 0.05, scale: 1.2 },
  { radiusMultiplier: 2.05, angleJitter: -0.03, scale: 1.15 },
  { radiusMultiplier: 2.35, angleJitter: 0.04, scale: 1.28 },
  { radiusMultiplier: 1.95, angleJitter: -0.06, scale: 1.1 },
  { radiusMultiplier: 2.25, angleJitter: 0.03, scale: 1.05 },
  { radiusMultiplier: 2.1, angleJitter: -0.04, scale: 1.22 },
  { radiusMultiplier: 2.3, angleJitter: 0.05, scale: 1.12 },
  { radiusMultiplier: 1.95, angleJitter: -0.03, scale: 1.25 },
  { radiusMultiplier: 2.2, angleJitter: 0.04, scale: 1.08 },
];

const REVEAL_PARAGRAPH =
  "Emotion Lens reads facial expressions in real time, mapping subtle muscle cues across seven universal states with transparent confidence scores and zero stored images.";

const REVEAL_WORDS = REVEAL_PARAGRAPH.split(" ");

const SEVEN_EMOTIONS = [
  { label: "Happy", description: "Lifted cheeks, upturned mouth corners, and crinkles around the eyes." },
  { label: "Surprise", description: "Raised eyebrows, widened eyes, and a slightly parted jaw." },
  { label: "Neutral", description: "Relaxed facial muscles with a steady gaze and level mouth." },
  { label: "Sad", description: "Inner brows drawn up and together with a soft downward lip curve." },
  { label: "Angry", description: "Lowered brows pulled inward, tense eyelids, and pressed lips." },
  { label: "Fear", description: "Elevated brows drawn together with tightened lower eyelids." },
  { label: "Disgust", description: "Wrinkled nose bridge with a raised upper lip and narrowed eyes." },
] as const;

const WHY_PILLARS = [
  {
    icon: Users,
    title: "Several faces in one photo",
    description: "Detects and scores every face in a group shot in a single pass.",
  },
  {
    icon: Zap,
    title: "About a quarter of a second per face",
    description: "Fast in-memory inference returns scores without long waits.",
  },
  {
    icon: Lock,
    title: "Photos not saved",
    description: "Images stay in memory only during analysis and are discarded immediately.",
  },
  {
    icon: Keyboard,
    title: "Keyboard & screen-reader friendly",
    description: "Full keyboard navigation, clear focus rings, and live status announcements.",
  },
] as const;

const FAQ_ITEMS = [
  {
    q: "Is my photo stored?",
    a: "No. Photos are processed strictly in volatile memory for the duration of the scan and are never written to disk, logged, or saved to a database.",
  },
  {
    q: "How accurate is it?",
    a: "Accuracy depends on lighting, angle, and image clarity. Emotion Lens reports the full probability spread across all seven classes and flags low-confidence predictions transparently.",
  },
  {
    q: "Can it read several faces?",
    a: "Yes. Multi-face detection locates every visible face in a group photo and lets you inspect each person's emotion breakdown individually.",
  },
  {
    q: "Does it tell how I really feel?",
    a: "It classifies visible facial muscle expressions—not internal thoughts or intent. A posed or subtle expression may differ from what someone feels inside.",
  },
] as const;

type PreviewMode = "webcam" | "upload" | "group";

const PREVIEW_MODES: Record<
  PreviewMode,
  { label: string; title: string; subtitle: string; confidence: string; emotion: string }
> = {
  webcam: {
    label: "Webcam",
    title: "Live frame · 1 face detected",
    subtitle: "Happy · 94.2% confidence",
    confidence: "94.2%",
    emotion: "Happy",
  },
  upload: {
    label: "Upload",
    title: "Portrait · 1 face detected",
    subtitle: "Surprise · 88.6% confidence",
    confidence: "88.6%",
    emotion: "Surprise",
  },
  group: {
    label: "Group",
    title: "Group shot · 3 faces detected",
    subtitle: "Joy · Calm · Surprise",
    confidence: "91.4%",
    emotion: "Multi-face",
  },
};

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function BrandMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Optical lens / viewfinder frame */}
      <path
        d="M5 11V7.5A2.5 2.5 0 0 1 7.5 5H11M21 5h3.5A2.5 2.5 0 0 1 27 7.5V11M27 21v3.5a2.5 2.5 0 0 1-2.5 2.5H21M11 27H7.5A2.5 2.5 0 0 1 5 24.5V21"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Eyes + expressive smile arc */}
      <circle cx="12" cy="13.5" r="1.5" fill="currentColor" />
      <circle cx="20" cy="13.5" r="1.5" fill="currentColor" />
      <path
        d="M11.5 18.5c1.2 1.8 2.8 2.5 4.5 2.5s3.3-.7 4.5-2.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export default function HomePage() {
  const navigate = useNavigate();
  const sequenceRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [introElapsedMs, setIntroElapsedMs] = useState(0);
  const [orbitAngle, setOrbitAngle] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeMode, setActiveMode] = useState<PreviewMode>("webcam");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth : 1280
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // 3-step entrance: (1) center logo appears & disappears -> (2) hero text appears -> (3) cards stagger in at their ring positions
  useEffect(() => {
    if (reducedMotion) {
      setIntroElapsedMs(3000);
      setOrbitAngle(0);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      setIntroElapsedMs(elapsed);
      // Gentle continuous clockwise orbit after cards settle
      const orbitElapsed = Math.max(0, elapsed - 1500);
      setOrbitAngle((orbitElapsed / 1000) * 0.05);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  // Scroll-linked scatter + word reveal
  useEffect(() => {
    if (reducedMotion) {
      setScrollProgress(0);
      return;
    }

    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const el = sequenceRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = el.offsetHeight - window.innerHeight;
      if (totalScrollable <= 0) return;
      const current = -rect.top;
      setScrollProgress(clamp01(current / totalScrollable));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateProgress();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  // Phase mapping across intro & scroll sequence (0 -> 1)
  // Intro Step 1 (0..480ms): Center logo appears then disappears
  const logoIn = clamp01(introElapsedMs / 160);
  const logoOut = clamp01((introElapsedMs - 300) / 180);
  const centerLogoOpacity = logoIn * (1 - logoOut);
  const centerLogoScale = lerp(0.85, 1, logoIn) * lerp(1, 0.9, logoOut);

  // Intro Step 2 (420..760ms): Hero text & CTA appear
  const heroTextIntro = easeOutCubic(clamp01((introElapsedMs - 420) / 340));

  // Intro Step 3 (680..1350ms): Cards fade/scale in faster one after another at their actual ring positions
  const cardsDoneT = clamp01((introElapsedMs - 1150) / 280);

  const scatterT = easeOutCubic(clamp01(scrollProgress / 0.45));
  const heroOpacity = (1 - clamp01(scrollProgress / 0.2)) * heroTextIntro;
  const worksWithOpacity = cardsDoneT * (1 - clamp01(scrollProgress / 0.14));
  const paragraphEnterT = clamp01((scrollProgress - 0.25) / 0.45);
  const exitT = clamp01((scrollProgress - 0.86) / 0.14);
  const paragraphOpacity =
    paragraphEnterT > 0 ? clamp01(paragraphEnterT * 2.5) * (1 - exitT) : 0;
  const avatarGroupOpacity = 1 - exitT;

  // Compact portrait-rectangular card size & true circular ring matching the video
  const cardWidth = viewportWidth < 640 ? 40 : viewportWidth < 1024 ? 46 : 50;
  const cardHeight = Math.round(cardWidth * 1.2);
  const ringRadius = viewportWidth < 640 ? 142 : viewportWidth < 1024 ? 195 : 220;

  return (
    <div className="min-h-screen w-full bg-[#111111] text-white selection:bg-white selection:text-[#111111]">
      {/* Scroll-Driven Hero + Scatter + Word Reveal */}
      {reducedMotion ? (
        <div className="space-y-24 pb-24">
          <section className="relative mx-auto flex min-h-[82vh] max-w-6xl flex-col items-center justify-center px-4 py-16 text-center">
            <h1 className="max-w-lg text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-white">
              Read every expression,
              <br />
              in a single glance.
            </h1>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => navigate("/scan")}
                className="inline-flex h-10 items-center justify-center rounded-full bg-white px-6 text-sm font-medium text-[#111111]"
              >
                Start Scanning
              </button>
            </div>
            <div className="mt-10 grid grid-cols-4 sm:grid-cols-8 gap-3">
              {AVATAR_CONFIGS.map((cfg) => (
                <AvatarCard key={cfg.id} config={cfg} className="size-14" />
              ))}
            </div>
          </section>

          <section id="how-it-works" className="mx-auto max-w-2xl px-4 text-center">
            <p className="text-2xl sm:text-3xl font-semibold leading-snug tracking-tight text-white">
              {REVEAL_PARAGRAPH}
            </p>
          </section>
        </div>
      ) : (
        <div ref={sequenceRef} className="relative h-[160vh] w-full bg-[#111111] text-white">
          <div className="sticky top-16 flex h-[calc(100vh-4rem)] w-full items-center justify-center overflow-hidden">
            {/* Intro Step 1: Center Logo appears then disappears */}
            {centerLogoOpacity > 0.01 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                style={{
                  opacity: centerLogoOpacity,
                  transform: `scale(${centerLogoScale})`,
                }}
              >
                <div className="flex size-14 items-center justify-center bg-transparent text-white">
                  <BrandMark className="size-12" />
                </div>
              </div>
            )}

            {/* Orbital Ring -> Scattered Field of 16 Compact Avatar Cards */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
              style={{ opacity: avatarGroupOpacity }}
            >
              {AVATAR_CONFIGS.map((cfg, index) => {
                // Cards appear one after another directly at their actual ring positions
                const cardDelay = 680 + index * 32;
                const cardReveal = easeOutCubic(clamp01((introElapsedMs - cardDelay) / 180));

                const targetAngle = (index / AVATAR_CONFIGS.length) * Math.PI * 2 - Math.PI / 2;
                const scatter = SCATTER_OFFSETS[index];
                const currentAngle =
                  targetAngle + orbitAngle * (1 - scatterT) + scatter.angleJitter * scatterT;
                const currentRadius = lerp(ringRadius, ringRadius * scatter.radiusMultiplier, scatterT);

                const x = Math.cos(currentAngle) * currentRadius;
                const y = Math.sin(currentAngle) * currentRadius;
                const baseScale = lerp(0.84, 1, cardReveal);
                const scale = lerp(baseScale, scatter.scale, scatterT);

                return (
                  <AvatarCard
                    key={cfg.id}
                    config={cfg}
                    style={{
                      position: "absolute",
                      width: `${cardWidth}px`,
                      height: `${cardHeight}px`,
                      transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
                      opacity: cardReveal,
                      willChange: "transform, opacity",
                    }}
                  />
                );
              })}
            </div>

            {/* Stage 1: Centered Hero Headline + White Pill CTA + Icon Trio */}
            <div
              className="relative z-10 flex max-w-md flex-col items-center px-6 text-center will-change-transform"
              style={{
                opacity: heroOpacity,
                filter: heroTextIntro < 0.98 ? `blur(${lerp(6, 0, heroTextIntro).toFixed(1)}px)` : undefined,
                transform: `translate3d(0, ${lerp(0, -24, clamp01(scrollProgress / 0.2))}px, 0)`,
                pointerEvents: heroOpacity < 0.15 ? "none" : "auto",
              }}
            >
              <h1 className="text-3xl sm:text-[42px] font-semibold tracking-tight leading-[1.1] text-white">
                Read every expression,
                <br />
                in a single glance.
              </h1>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => navigate("/scan")}
                  className="inline-flex h-10 items-center justify-center rounded-full bg-white px-6 text-sm font-medium text-[#111111] transition-transform hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Start Scanning
                </button>
              </div>

              {/* 'Scan via' Icon Trio */}
              <div className="mt-5 flex items-center gap-3 text-xs text-[#7a7a7a]">
                <span>Scan via</span>
                <div className="flex items-center gap-2 text-white">
                  <Link
                    to="/scan"
                    aria-label="Webcam scan"
                    className="flex size-6 items-center justify-center rounded-md bg-white/10 transition-colors hover:bg-white/20"
                  >
                    <Camera className="size-3.5" />
                  </Link>
                  <Link
                    to="/scan"
                    aria-label="Upload photo"
                    className="flex size-6 items-center justify-center rounded-md bg-white/10 transition-colors hover:bg-white/20"
                  >
                    <ImagePlus className="size-3.5" />
                  </Link>
                  <Link
                    to="/scan"
                    aria-label="Multi-face analysis"
                    className="flex size-6 items-center justify-center rounded-md bg-white/10 transition-colors hover:bg-white/20"
                  >
                    <Users className="size-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Bottom-Right 'Works with' Strip */}
            <div
              id="works-with"
              className="pointer-events-none absolute right-6 bottom-6 z-10 hidden sm:flex items-center gap-3 text-xs text-[#7a7a7a]"
              style={{ opacity: worksWithOpacity }}
            >
              <span>Works with</span>
              <div className="flex items-center gap-2 text-white/80">
                <span className="flex size-6 items-center justify-center rounded-md bg-white/10">
                  <Camera className="size-3.5" />
                </span>
                <span className="flex size-6 items-center justify-center rounded-md bg-white/10">
                  <ImagePlus className="size-3.5" />
                </span>
                <span className="flex size-6 items-center justify-center rounded-md bg-white/10">
                  <Users className="size-3.5" />
                </span>
              </div>
              <span className="text-[#8a8a8a]">+ 7 emotions</span>
            </div>

            {/* Stage 2: Scroll-Revealed Word-by-Word Paragraph */}
            <div
              id="how-it-works"
              className="pointer-events-none absolute inset-x-0 z-10 mx-auto max-w-2xl px-6 text-center"
              style={{ opacity: paragraphOpacity }}
            >
              <p className="text-xl sm:text-3xl font-medium leading-[1.35] tracking-tight">
                {REVEAL_WORDS.map((word, idx) => {
                  const wordThreshold = idx / REVEAL_WORDS.length;
                  const wordProgress = clamp01((paragraphEnterT - wordThreshold * 0.75) / 0.25);
                  const isLeadClause = idx < 7;
                  return (
                    <span
                      key={idx}
                      className="inline-block mr-[0.28em] transition-colors duration-150"
                      style={{
                        color: wordProgress > 0.5 ? "#ffffff" : "#555555",
                        fontWeight: isLeadClause ? 600 : 400,
                      }}
                    >
                      {word}
                    </span>
                  );
                })}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stage 3: 2-Column Split Section ("Analyze anywhere" + Scanner Preview) */}
      <section id="preview" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-10 pb-20 sm:pt-14 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-6">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              Analyze anywhere
            </h2>

            {/* 3 Small Pill Tabs */}
            <div className="flex flex-wrap gap-2">
              {(Object.keys(PREVIEW_MODES) as PreviewMode[]).map((mode) => {
                const isSelected = activeMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setActiveMode(mode)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      isSelected
                        ? "bg-white text-[#111111]"
                        : "bg-white/10 text-[#999999] hover:text-white"
                    }`}
                  >
                    {PREVIEW_MODES[mode].label}
                  </button>
                );
              })}
            </div>

            <p className="text-sm leading-relaxed text-[#8a8a8a] max-w-sm">
              Scan from your webcam, upload a portrait, or analyze a group photo. One pipeline,
              instant confidence scores, zero stored images.
            </p>

            <button
              type="button"
              onClick={() => navigate("/scan")}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white hover:text-white/80 transition-colors"
            >
              <span>Start Scanning</span>
              <ArrowRight className="size-3.5" />
            </button>
          </div>

          {/* Right Column: Scanner Result Card */}
          <div className="lg:col-span-7 flex justify-center lg:justify-end">
            <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#161616] p-6 space-y-5 shadow-[0_24px_80px_rgba(0,0,0,0.5)]">
              {/* Top Row: Detected Face + Dominant Emotion */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <AvatarCard config={AVATAR_CONFIGS[0]} className="size-14 rounded-xl ring-2 ring-[#a3e635]" />
                    <span className="absolute -top-2 -start-2 rounded bg-[#a3e635] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#0b0f17]">
                      #1
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Dominant Emotion
                    </p>
                    <p className="text-xl font-semibold text-white">
                      {PREVIEW_MODES[activeMode].emotion}
                    </p>
                    <p className="text-xs text-slate-400">{PREVIEW_MODES[activeMode].title}</p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#a3e635]/30 bg-[#a3e635]/10 px-3 py-1 text-xs font-medium tabular-numbers text-[#a3e635]">
                  {PREVIEW_MODES[activeMode].confidence} confidence
                </span>
              </div>

              {/* Breakdown Bars */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  <span>Emotion Breakdown</span>
                  <span>Top classes</span>
                </div>
                {[
                  { label: "Happy", pct: 94.2, color: "#a3e635" },
                  { label: "Surprise", pct: 3.4, color: "#64748b" },
                  { label: "Neutral", pct: 1.8, color: "#64748b" },
                  { label: "Sad", pct: 0.6, color: "#64748b" },
                ].map((row, idx) => (
                  <div key={row.label} className="grid grid-cols-[5.5rem_1fr_3rem] items-center gap-3 text-xs">
                    <span className={idx === 0 ? "font-semibold text-white" : "text-slate-400"}>
                      {row.label}
                    </span>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#1e2736]">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${row.pct}%`, backgroundColor: row.color }}
                      />
                    </div>
                    <span className={`text-end tabular-nums ${idx === 0 ? "font-semibold text-white" : "text-slate-400"}`}>
                      {row.pct}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section: The Seven Emotions */}
      <section id="emotions" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="space-y-2 mb-10">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            The seven emotions
          </h2>
          <p className="text-sm text-[#8a8a8a] max-w-xl">
            Every detected face is scored across seven universal facial expressions.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SEVEN_EMOTIONS.map((item) => {
            const meta = EMOTIONS_BY_LABEL[item.label];
            const color = meta?.colorVar ?? "#7ec8b8";
            const bg = meta?.bgVar ?? "rgba(126, 200, 184, 0.12)";
            return (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-[#161616] p-5 space-y-3"
              >
                <div
                  className="flex size-10 items-center justify-center rounded-xl border border-white/10"
                  style={{ backgroundColor: bg, color }}
                >
                  <EmotionIcon label={item.label} size={20} />
                </div>
                <h3 className="text-base font-semibold text-white">{item.label}</h3>
                <p className="text-xs leading-relaxed text-[#8a8a8a]">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section: Why Emotion Lens */}
      <section id="why" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="space-y-2 mb-10">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Why Emotion Lens
          </h2>
          <p className="text-sm text-[#8a8a8a] max-w-xl">
            Built to be fast, private, and accessible from the first upload.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-white/10 bg-[#161616] p-5 space-y-3"
              >
                <div className="flex size-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white">
                  <Icon className="size-5" />
                </div>
                <h3 className="text-base font-semibold text-white">{pillar.title}</h3>
                <p className="text-xs leading-relaxed text-[#8a8a8a]">{pillar.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section: FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="space-y-2 mb-10 text-center">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Frequently asked questions
          </h2>
          <p className="text-sm text-[#8a8a8a]">
            Quick answers on privacy, accuracy, and multi-face scans.
          </p>
        </div>

        <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#161616]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={item.q} className="px-5 sm:px-6">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-start text-sm sm:text-base font-medium text-white transition-colors hover:text-white/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`size-4 shrink-0 text-[#8a8a8a] transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 text-sm leading-relaxed text-[#8a8a8a]">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <MinimalFooter />
    </div>
  );
}
