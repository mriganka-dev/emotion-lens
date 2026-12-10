import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ScanFace } from "lucide-react";
import { EvolveBiometricVisual } from "@/components/home/EvolveBiometricVisual";

interface EvolveHeroProps {
  onScrollToExplore?: () => void;
}

export function EvolveHero({ onScrollToExplore }: EvolveHeroProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = useNavigate();

  const handleStartScanning = () => {
    navigate("/scan");
  };

  return (
    <section
      aria-labelledby="hero-title"
      className="relative h-dvh w-full overflow-hidden bg-black text-white select-none max-md:flex max-md:flex-col max-md:px-4 max-md:pt-20 max-md:pb-6"
    >
      {/* 1. Technical 8-Column Hairline Grid Blueprint & Plus Crosshairs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 max-xl:opacity-60 max-md:hidden"
      >
        <div className="absolute inset-0">
          <span className="absolute inset-y-0 left-0 w-[1px] bg-white/20" />
          <span className="absolute inset-y-0 right-0 w-[1px] bg-white/20" />
          <span className="absolute inset-y-0 w-[1px] bg-white/10" style={{ left: "12.5%" }} />
          <span className="absolute inset-y-0 w-[1px] bg-white/10" style={{ left: "25%" }} />
          <span className="absolute inset-y-0 w-[1px] bg-white/10" style={{ left: "37.5%" }} />
          <span className="absolute inset-y-0 w-[1px] bg-white/10" style={{ left: "50%" }} />
          <span className="absolute inset-y-0 w-[1px] bg-white/10" style={{ left: "62.5%" }} />
          <span className="absolute inset-y-0 w-[1px] bg-white/10" style={{ left: "75%" }} />
          <span className="absolute inset-y-0 w-[1px] bg-white/10" style={{ left: "87.5%" }} />
          <span className="absolute inset-x-0 h-[1px] bg-white/10" style={{ top: "74.875%" }} />
        </div>

        {/* Plus Markers (+) on Grid Intersections */}
        {[
          { left: "75%", top: "1.9375%" },
          { left: "37.5%", top: "11.6875%" },
          { left: "87.5%", top: "25.8125%" },
          { left: "25%", top: "50.9375%" },
          { left: "75%", top: "50.9375%" },
          { left: "12.5%", top: "74.875%" },
          { left: "87.5%", top: "74.875%" },
          { left: "25%", top: "99.3125%" },
        ].map((marker, idx) => (
          <span
            key={idx}
            className="absolute -translate-x-1/2 -translate-y-1/2 size-3 text-[#666666]"
            style={{ left: marker.left, top: marker.top }}
          >
            <svg viewBox="0 0 11 11" fill="currentColor" className="size-full">
              <path d="M6 5H11V6H6V11H5V6H0V5H5V0H6V5Z" />
            </svg>
          </span>
        ))}
      </div>

      {/* 3. Central 3D Biometric Facial Topology Visual */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-auto">
        <EvolveBiometricVisual />
      </div>

      {/* 4. Top-Left Primary Navigation */}
      <nav
        aria-label="Primary"
        className="absolute top-9 left-10 z-30 max-md:top-4 max-md:left-4"
      >
        {/* Mobile Hamburger Button */}
        <button
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle navigation menu"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="hidden size-12 shrink-0 items-center justify-center rounded-md border border-white/20 bg-black/50 backdrop-blur-md focus-visible:outline-2 focus-visible:outline-[#4c97ff] max-md:flex"
        >
          <span className="relative block h-3 w-4.5">
            <span
              className={`absolute inset-x-0 top-1/2 h-[1px] bg-white transition-transform duration-200 ${
                mobileMenuOpen ? "rotate-45" : "-translate-y-1.5"
              }`}
            />
            <span
              className={`absolute inset-x-0 top-1/2 h-[1px] bg-white transition-opacity duration-200 ${
                mobileMenuOpen ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`absolute inset-x-0 top-1/2 h-[1px] bg-white transition-transform duration-200 ${
                mobileMenuOpen ? "-rotate-45" : "translate-y-1.5"
              }`}
            />
          </span>
        </button>

        {/* Desktop Nav Links */}
        <ul
          data-open={mobileMenuOpen}
          className="flex items-center gap-12 font-mono text-xs uppercase tracking-wider text-white/80 max-md:absolute max-md:top-14 max-md:left-0 max-md:hidden max-md:w-48 max-md:flex-col max-md:items-stretch max-md:gap-0 max-md:rounded-lg max-md:border max-md:border-white/20 max-md:bg-black/90 max-md:p-2 max-md:backdrop-blur-xl max-md:data-[open=true]:flex"
        >
          <li>
            <Link
              to="/scan"
              className="text-[#8dd8ff] font-semibold hover:text-white transition-opacity focus-visible:outline-none max-md:px-3 max-md:py-2.5 max-md:block"
            >
              Scanner
            </Link>
          </li>
          <li>
            <a
              href="#pipeline"
              className="hover:text-white transition-opacity focus-visible:outline-none max-md:px-3 max-md:py-2.5 max-md:block"
            >
              Pipeline
            </a>
          </li>
          <li>
            <a
              href="#spectrum"
              className="hover:text-white transition-opacity focus-visible:outline-none max-md:px-3 max-md:py-2.5 max-md:block"
            >
              Spectrum
            </a>
          </li>
          <li>
            <Link
              to="/about"
              className="hover:text-white transition-opacity focus-visible:outline-none max-md:px-3 max-md:py-2.5 max-md:block"
            >
              About
            </Link>
          </li>
        </ul>
      </nav>

      {/* 5. Center Scroll Cue Chevron */}
      <div className="absolute top-9 left-1/2 -translate-x-1/2 z-20 max-xl:hidden">
        <button
          type="button"
          onClick={onScrollToExplore}
          aria-label="Scroll down to explore"
          className="transition-transform duration-300 hover:translate-y-1 focus-visible:outline-none"
        >
          <svg width="27" height="11" viewBox="0 0 27 11" fill="none">
            <path
              d="M0.64 0L0 1.125L13.55 11L27 1.125L26.36 0H15.03L13.55 1.5L12.07 0H0.64Z"
              fill="url(#scroll-cue-gradient)"
            />
            <defs>
              <linearGradient id="scroll-cue-gradient" x1="14" y1="0" x2="14" y2="11" gradientUnits="userSpaceOnUse">
                <stop stopColor="#8DD8FF" />
                <stop offset="0.45" stopColor="#69BEFF" />
                <stop offset="1" stopColor="#4C97FF" />
              </linearGradient>
            </defs>
          </svg>
        </button>
      </div>

      {/* 6. Top-Right Compact Action */}
      <div className="absolute top-6 right-10 z-30 max-md:right-4 max-md:top-4">
        <button
          type="button"
          onClick={handleStartScanning}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-4 font-mono text-xs font-medium tracking-wider text-white/90 uppercase transition-colors hover:border-white/30 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-[#4c97ff]"
        >
          <ScanFace className="size-3.5 text-[#8dd8ff]" />
          <span>Open Scanner</span>
        </button>
      </div>

      {/* 7. Asymmetric Architectural Typography (h1) & Scanning Button */}
      {/* Top-Left Title Block with Scanning Button Directly Underneath */}
      <div className="absolute top-[8.5rem] left-10 z-20 flex flex-col items-start max-md:static max-md:order-1 max-md:mt-8">
        <h1
          id="hero-title"
          className="font-sans leading-none font-normal tracking-tight text-white max-md:text-left"
          style={{ fontSize: "clamp(38px, 6.2vw, 84px)" }}
        >
          <span className="block">AFFECTIVE</span>
          <span className="block text-white/90">INTELLIGENCE</span>
        </h1>

        {/* Primary CTA */}
        <div className="mt-7 flex items-center gap-3 pointer-events-auto">
          <button
            type="button"
            onClick={handleStartScanning}
            className="inline-flex h-11 items-center gap-2.5 rounded-lg bg-white px-5 font-mono text-xs font-semibold tracking-wider text-black uppercase transition-colors hover:bg-white/90 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#4c97ff]"
          >
            <ScanFace className="size-4" />
            <span>Start Scanning</span>
          </button>

          {onScrollToExplore && (
            <button
              type="button"
              onClick={onScrollToExplore}
              className="inline-flex h-11 items-center rounded-lg border border-white/15 bg-black/50 px-5 font-mono text-xs font-medium tracking-wider text-white/75 uppercase backdrop-blur-md transition-colors hover:border-white/30 hover:text-white focus-visible:outline-2 focus-visible:outline-[#4c97ff]"
            >
              How it works
            </button>
          )}
        </div>
      </div>

      {/* Bottom-Right Title Block */}
      <div
        className="pointer-events-none absolute right-10 bottom-10 z-20 text-right tracking-tight text-white font-sans leading-none font-normal max-md:static max-md:order-1 max-md:text-left max-md:mt-4"
        style={{ fontSize: "clamp(38px, 6.2vw, 84px)" }}
        aria-hidden="true"
      >
        <span className="block">THAT DECODES</span>
        <span className="block bg-gradient-to-r from-[#8dd8ff] via-[#69beff] to-[#4c97ff] bg-clip-text text-transparent">
          HUMAN AFFECT.
        </span>
      </div>

      {/* 8. Precision Floating Telemetry Statistics */}
      <div className="contents max-md:order-2 max-md:mt-6 max-md:flex max-md:flex-col max-md:gap-3">
        {/* Stat 1: Facial Accuracy */}
        <div
          className="absolute font-mono text-xs uppercase tracking-wider text-white/50 max-md:static"
          style={{ top: "27.125%", left: "calc(87.5% + 0.625rem)" }}
        >
          <span className="block text-sm font-semibold text-white">84%</span>
          <span>Facial Accuracy</span>
        </div>

        {/* Stat 2: Inference Latency */}
        <div
          className="absolute font-mono text-xs uppercase tracking-wider text-white/50 max-md:static"
          style={{ top: "52.25%", left: "calc(75% + 0.625rem)" }}
        >
          <span className="block text-sm font-semibold text-white">&lt; 120MS</span>
          <span>Inference Latency</span>
        </div>

        {/* Stat 3: Stateless Memory */}
        <div
          className="absolute font-mono text-xs uppercase tracking-wider text-white/50 max-md:static"
          style={{ top: "70.875%", left: "calc(12.5% + 0.625rem)" }}
        >
          <span className="block text-sm font-semibold text-white">0 BYTES</span>
          <span>Persistent Storage</span>
        </div>
      </div>

      {/* 9. Bottom-Left Editorial Mission Paragraph */}
      <p className="absolute bottom-10 left-10 w-60 font-mono text-xs leading-relaxed tracking-tight text-white/60 max-md:static max-md:order-3 max-md:mt-auto max-md:w-auto max-md:pt-4">
        From raw camera pixels to 7-factor affective intelligence. Built with private ephemeral
        inference.
      </p>
    </section>
  );
}

