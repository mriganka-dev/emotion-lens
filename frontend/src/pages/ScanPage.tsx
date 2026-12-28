import { useEffect } from "react";
import { MotionConfig } from "motion/react";
import { Analyzer } from "@/components/analyzer/Analyzer";

export default function ScanPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-[calc(100dvh-4rem)] w-full flex-col overflow-hidden bg-[#111111] text-white selection:bg-white selection:text-[#0b0f17]">
        <main className="mx-auto w-full max-w-6xl flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
          <Analyzer />
        </main>
      </div>
    </MotionConfig>
  );
}
