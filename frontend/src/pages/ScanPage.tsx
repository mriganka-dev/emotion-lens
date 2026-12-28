import { useEffect } from "react";
import { MotionConfig } from "motion/react";
import { Analyzer } from "@/components/analyzer/Analyzer";
import { MinimalFooter, MinimalNavbar } from "@/components/layout/MinimalNav";

export default function ScanPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen w-full flex-col bg-[#111111] text-white selection:bg-white selection:text-[#0b0f17]">
        <MinimalNavbar />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <Analyzer />
        </main>

        <MinimalFooter />
      </div>
    </MotionConfig>
  );
}
