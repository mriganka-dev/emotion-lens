import { AlternatingFeatures } from "@/components/home/AlternatingFeatures";
import { EmotionSpectrum } from "@/components/home/EmotionSpectrum";
import { EvolveHero } from "@/components/home/EvolveHero";
import { StudioEthics } from "@/components/home/StudioEthics";

export default function HomePage() {
  const scrollToExplore = () => {
    const el = document.getElementById("pipeline");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="relative isolate w-full bg-black text-white overflow-hidden">
      {/* 1. Precision Evolve Biometric Hero */}
      <EvolveHero onScrollToExplore={scrollToExplore} />

      {/* Grid Substrate & Crosshairs for Sections below Hero */}
      <div className="relative isolate w-full">
        {/* Continuous 4-Column Hairline Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid grid-cols-4 -z-10"
        >
          <div className="border-r border-white/[0.06]" />
          <div className="border-r border-white/[0.06]" />
          <div className="border-r border-white/[0.06]" />
          <div className="border-r border-transparent" />
        </div>

        {/* 2. Engineering Architecture & Pipeline Blueprint */}
        <AlternatingFeatures />

        {/* 3. The Seven Universal Expressions Spectrum */}
        <section id="spectrum" className="scroll-mt-16 py-20 sm:py-32 border-t border-white/10">
          <div className="mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">
            <EmotionSpectrum />
          </div>
        </section>

        {/* 4. Studio Principles & Privacy Architecture */}
        <section id="ethics" className="scroll-mt-16 py-20 sm:py-32 border-t border-white/10">
          <div className="mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">
            <StudioEthics />
          </div>
        </section>
      </div>
    </div>
  );
}
