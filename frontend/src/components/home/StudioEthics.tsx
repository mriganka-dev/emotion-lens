import { Lock, Sparkles, Users } from "lucide-react";

export function StudioEthics() {
  return (
    <section aria-label="Studio Principles & Guarantees" className="space-y-10 text-white">
      {/* Section Header */}
      <header className="space-y-4 max-w-3xl">
        <p className="font-mono text-xs font-medium text-[#8dd8ff] uppercase tracking-widest">
          03 / Privacy
        </p>

        <h2
          className="font-sans leading-[1.05] font-medium tracking-tight text-white text-balance"
          style={{ fontSize: "clamp(32px, 4.5vw, 56px)" }}
        >
          Human privacy at{" "}
          <span className="text-white/50">the absolute center.</span>
        </h2>

        <p className="text-sm sm:text-base leading-relaxed text-white/60 max-w-2xl">
          Engineered with strict data boundaries: no covert collection, no facial recognition
          profiling, and zero biometric persistence.
        </p>
      </header>

      {/* 3 Pillars */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Principle 1 */}
        <div className="rounded-xl border border-white/10 bg-[#0b0d12] p-6 sm:p-8 space-y-4">
          <div className="flex size-10 items-center justify-center rounded-lg border border-white/15 bg-white/[0.03] text-[#8dd8ff]">
            <Lock className="size-5" />
          </div>

          <div className="space-y-1.5">
            <span className="block font-mono text-[11px] font-medium uppercase tracking-widest text-white/45">
              01 / Zero Retention
            </span>
            <h3 className="font-sans text-lg font-semibold tracking-tight text-white">
              Zero Storage, Zero Retention
            </h3>
          </div>

          <p className="text-sm leading-relaxed text-white/60">
            Photos live only in volatile memory for the milliseconds required for inference. No
            databases, no disk writes, and no training datasets.
          </p>

          <div className="pt-3 border-t border-white/10 font-mono text-[11px] text-white/40 uppercase tracking-wider">
            Ephemeral memory · 0B persisted
          </div>
        </div>

        {/* Principle 2 */}
        <div className="relative rounded-2xl border border-white/15 bg-black/85 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl space-y-4">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 left-2 size-2.5 border-t border-l border-[#8dd8ff]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 right-2 size-2.5 border-t border-r border-[#8dd8ff]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 left-2 size-2.5 border-b border-l border-[#8dd8ff]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 right-2 size-2.5 border-b border-r border-[#8dd8ff]"
          />

          <div className="flex size-11 items-center justify-center rounded-xl border border-[#4c97ff]/40 bg-black text-[#8dd8ff] shadow-[0_0_15px_rgba(76,151,255,0.25)]">
            <Users className="size-5" />
          </div>

          <div className="space-y-1.5">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#8dd8ff]">
              02 // SPATIAL EXTRACTION
            </span>
            <h3 className="font-sans text-xl font-bold tracking-tight text-white uppercase">
              True Multi-Person Recognition
            </h3>
          </div>

          <p className="font-mono text-xs leading-relaxed text-white/60">
            Whether analyzing a single headshot or a group photo, each detected face is isolated and
            assigned its own independent emotion probability breakdown without spatial bleed.
          </p>

          <div className="pt-2 border-t border-white/10 font-mono text-[10px] text-white/40 uppercase tracking-wider">
            CONCURRENCY: 10 FACES // ASPECT: PRESERVED
          </div>
        </div>

        {/* Principle 3 */}
        <div className="relative rounded-2xl border border-white/15 bg-black/85 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl sm:col-span-2 lg:col-span-1 space-y-4">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 left-2 size-2.5 border-t border-l border-[#8dd8ff]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 right-2 size-2.5 border-t border-r border-[#8dd8ff]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 left-2 size-2.5 border-b border-l border-[#8dd8ff]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 right-2 size-2.5 border-b border-r border-[#8dd8ff]"
          />

          <div className="flex size-11 items-center justify-center rounded-xl border border-[#4c97ff]/40 bg-black text-[#8dd8ff] shadow-[0_0_15px_rgba(76,151,255,0.25)]">
            <Sparkles className="size-5" />
          </div>

          <div className="space-y-1.5">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#8dd8ff]">
              03 // TRANSPARENCY
            </span>
            <h3 className="font-sans text-xl font-bold tracking-tight text-white uppercase">
              Honest Confidence Curves
            </h3>
          </div>

          <p className="font-mono text-xs leading-relaxed text-white/60">
            No synthetic certainty. If facial lighting or angles create ambiguity, Emotion Lens
            transparently indicates low confidence alongside the full 7-factor softmax spread.
          </p>

          <div className="pt-2 border-t border-white/10 font-mono text-[10px] text-white/40 uppercase tracking-wider">
            REPORTING: 7D SOFTMAX // THRESHOLD: PROBABILISTIC
          </div>
        </div>
      </div>
    </section>
  );
}
