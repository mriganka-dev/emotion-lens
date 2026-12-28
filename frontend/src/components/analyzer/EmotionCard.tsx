import React from "react";
import { m } from "motion/react";
import { EmotionIcon } from "@/components/analyzer/EmotionIcon";
import { EMOTIONS_BY_LABEL } from "@/lib/emotions";
import { formatPercent } from "@/lib/format";
import type { FaceResult } from "@/types/api";

interface EmotionCardProps {
  face: FaceResult;
  headingRef?: React.RefObject<HTMLHeadingElement | null>;
}

export function EmotionCard({ face, headingRef }: EmotionCardProps) {
  const meta = EMOTIONS_BY_LABEL[face.emotion];
  const isLowConf = face.low_confidence;

  const activeColor = meta?.colorVar ?? "#a3e635";
  const activeBg = meta?.bgVar ?? "rgba(163, 230, 53, 0.12)";

  return (
    <m.div
      initial={{ opacity: 0, scale: 0.98, y: 4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", duration: 0.3, bounce: 0 }}
      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#121824] p-5"
    >
      <div className="flex items-center gap-4 min-w-0">
        <div
          className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-white/10"
          style={{ backgroundColor: activeBg, color: activeColor }}
        >
          <EmotionIcon label={face.emotion} size={24} />
        </div>

        <div className="min-w-0 space-y-0.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Dominant Emotion
          </p>
          <h3
            ref={headingRef}
            tabIndex={-1}
            className="truncate text-2xl font-semibold tracking-tight text-white outline-none focus:outline-none"
          >
            {face.emotion}
          </h3>
        </div>
      </div>

      {isLowConf ? (
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-amber-400" />
          Low Confidence
        </span>
      ) : (
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium tabular-numbers text-slate-200">
          {formatPercent(face.confidence)} confidence
        </span>
      )}
    </m.div>
  );
}
