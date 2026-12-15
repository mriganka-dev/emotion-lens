import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRight, Camera, ImagePlus, Menu, Users, X } from "lucide-react";
import { AVATAR_CONFIGS, AvatarCard } from "@/components/home/AvatarCard";

interface ScatterOffset {
  x: number; // % of viewport width from center
  y: number; // % of viewport height from center
  rotate: number;
  scale: number;
  blur: number;
}

// Varied depths and scales matching the scattered field in the video
const SCATTER_OFFSETS: readonly ScatterOffset[] = [
  { x: -39, y: -33, rotate: -6, scale: 1.38, blur: 0 },
  { x: -17, y: -40, rotate: 4, scale: 1.05, blur: 1 },
  { x: 16, y: -38, rotate: -5, scale: 1.15, blur: 0.5 },
  { x: 39, y: -31, rotate: 7, scale: 1.4, blur: 0 },
  { x: 44, y: -6, rotate: -4, scale: 1.1, blur: 0.5 },
  { x: 41, y: 20, rotate: 6, scale: 1.35, blur: 0 },
  { x: 33, y: 39, rotate: -7, scale: 1.0, blur: 1 },
  { x: 12, y: 41, rotate: 3, scale: 1.25, blur: 0 },
  { x: -14, y: 40, rotate: -5, scale: 1.15, blur: 0.5 },
  { x: -36, y: 35, rotate: 8, scale: 1.38, blur: 0 },
  { x: -44, y: 15, rotate: -6, scale: 1.12, blur: 0.5 },
  { x: -42, y: -11, rotate: 5, scale: 0.96, blur: 1 },
  { x: -27, y: -22, rotate: -8, scale: 0.9, blur: 1.5 },
  { x: 28, y: -21, rotate: 9, scale: 0.92, blur: 1.5 },
  { x: 27, y: 25, rotate: -7, scale: 0.88, blur: 1.5 },
  { x: -28, y: 24, rotate: 6, scale: 0.94, blur: 1.5 },
];

const REVEAL_PARAGRAPH =
  "Emotion Lens reads facial expressions in real time, mapping subtle muscle cues across seven universal states with transparent confidence scores and zero stored images.";

const REVEAL_WORDS = REVEAL_PARAGRAPH.split(" ");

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMode, setActiveMode] = useState<PreviewMode>("webcam");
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
  const paragraphEnterT = clamp01((scrollProgress - 0.26) / 0.42);
  const exitT = clamp01((scrollProgress - 0.78) / 0.22);
  const paragraphOpacity =
    paragraphEnterT > 0 ? clamp01(paragraphEnterT * 2.5) * (1 - exitT) : 0;
  const avatarGroupOpacity = 1 - exitT;

  // Compact portrait-rectangular card size & true circular ring matching the video
  const cardWidth = viewportWidth < 640 ? 40 : viewportWidth < 1024 ? 46 : 50;
  const cardHeight = Math.round(cardWidth * 1.2);
  const ringRadius = viewportWidth < 640 ? 142 : viewportWidth < 1024 ? 195 : 220;

  return (
    <div className="min-h-screen w-full bg-[#111111] text-white selection:bg-white selection:text-[#111111]">
      {/* Sticky Minimal Navbar */}
      <header className="sticky top-0 z-40 w-full bg-[#111111]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo Left */}
          <Link
            to="/"
            className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-white rounded-md"
          >
            <span className="flex size-8 items-center justify-center bg-transparent text-white">
              <BrandMark className="size-7" />
            </span>
            <span>Emotion Lens</span>
          </Link>

          {/* 5 Center Nav Links */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm text-[#8a8a8a]">
            <Link to="/scan" className="transition-colors hover:text-white">
              Scanner
            </Link>
            <a href="#how-it-works" className="transition-colors hover:text-white">
              How it works
            </a>
            <a href="#preview" className="transition-colors hover:text-white">
              Preview
            </a>
            <a href="#works-with" className="transition-colors hover:text-white">
              Inputs
            </a>
            <Link to="/about" className="transition-colors hover:text-white">
              About
            </Link>
          </nav>

          {/* Right Action + Solid White Pill CTA */}
          <div className="hidden md:flex items-center gap-5">
            <Link
              to="/about"
              className="text-sm font-medium text-[#8a8a8a] transition-colors hover:text-white"
            >
              Docs
            </Link>
            <button
              type="button"
              onClick={() => navigate("/scan")}
              className="inline-flex h-9 items-center justify-center rounded-full bg-white px-4 text-sm font-medium text-[#111111] transition-transform hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Try Scanner
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden flex size-9 items-center justify-center rounded-full border border-white/15 text-white"
          >
            {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#111111] px-4 py-4 space-y-3 text-sm">
            <div className="flex flex-col space-y-2 text-[#8a8a8a]">
              <Link to="/scan" onClick={() => setMobileMenuOpen(false)} className="py-1.5 text-white font-medium">
                Scanner
              </Link>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                How it works
              </a>
              <a href="#preview" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Preview
              </a>
              <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                About
              </Link>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/scan");
              }}
              className="w-full rounded-full bg-white py-2.5 text-sm font-medium text-[#111111]"
            >
              Try Scanner
            </button>
          </div>
        )}
      </header>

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
        <div ref={sequenceRef} className="relative h-[220vh] w-full">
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
                const currentAngle = targetAngle + orbitAngle * (1 - scatterT);

                const ringX = Math.cos(currentAngle) * ringRadius;
                const ringY = Math.sin(currentAngle) * ringRadius;

                const scatter = SCATTER_OFFSETS[index];
                const scatterPxX = (scatter.x / 100) * Math.min(viewportWidth, 1280);
                const scatterPxY = (scatter.y / 100) * 660;

                const x = lerp(ringX, scatterPxX, scatterT);
                const y = lerp(ringY, scatterPxY, scatterT);
                const rot = lerp(0, scatter.rotate, scatterT);
                const baseScale = lerp(0.84, 1, cardReveal);
                const scale = lerp(baseScale, scatter.scale, scatterT);
                const blurPx = scatter.blur * scatterT;

                return (
                  <AvatarCard
                    key={cfg.id}
                    config={cfg}
                    style={{
                      position: "absolute",
                      width: `${cardWidth}px`,
                      height: `${cardHeight}px`,
                      transform: `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(${scale})`,
                      filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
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

            {/* Bottom-Right 'Works with' Strip matching the video */}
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

      {/* Stage 3: 2-Column Split Section ("Analyze anywhere" + Device Preview) matching video */}
      <section id="preview" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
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

          {/* Right Column: Clean Dark Device Preview Frame */}
          <div className="lg:col-span-7 flex justify-center lg:justify-end">
            <div className="w-full max-w-sm rounded-[36px] border border-white/10 bg-[#0a0a0a] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.6)]">
              <div className="flex items-center justify-between text-[11px] text-[#7a7a7a] pb-4">
                <span>9:41</span>
                <span className="h-4 w-20 rounded-full bg-white/10" />
                <span>Live</span>
              </div>

              <div className="flex flex-col items-center py-4 text-center space-y-2 border-b border-white/10">
                <AvatarCard config={AVATAR_CONFIGS[0]} className="size-14 rounded-2xl" />
                <p className="text-sm font-semibold text-white">{PREVIEW_MODES[activeMode].emotion}</p>
                <p className="text-xs text-[#7a7a7a]">{PREVIEW_MODES[activeMode].title}</p>
              </div>

              <div className="mt-5 space-y-4">
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[#2563eb] px-4 py-2.5 text-xs text-white">
                  {PREVIEW_MODES[activeMode].subtitle}
                </div>

                <div className="space-y-2.5 pt-2">
                  {[
                    { label: "Happy", pct: 94.2, color: "#7ec8b8" },
                    { label: "Surprise", pct: 3.4, color: "#e8a87c" },
                    { label: "Neutral", pct: 1.8, color: "#555555" },
                  ].map((row) => (
                    <div key={row.label} className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-white/90">{row.label}</span>
                        <span className="tabular-numbers text-[#7a7a7a]">{row.pct}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${row.pct}%`, backgroundColor: row.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-white/10 py-10 px-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7a7a7a]">
          <div className="flex items-center gap-2 text-white font-medium">
            <BrandMark className="size-5" />
            <span>Emotion Lens</span>
          </div>
          <p>Zero image retention · Ephemeral in-memory analysis</p>
          <div className="flex items-center gap-6">
            <Link to="/scan" className="hover:text-white transition-colors">
              Scanner
            </Link>
            <Link to="/about" className="hover:text-white transition-colors">
              About
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
