import { m } from "motion/react";
import { EmotionIcon } from "@/components/analyzer/EmotionIcon";
import { EMOTIONS_BY_LABEL } from "@/lib/emotions";
import { formatPercent } from "@/lib/format";
import type { Score } from "@/types/api";

interface ScoreBarsProps {
  scores: Score[];
}

export function ScoreBars({ scores }: ScoreBarsProps) {
  return (
    <div className="space-y-3" role="list" aria-label="Emotion score breakdown">
      {scores.map((score, index) => {
        const isTop = index === 0;
        const meta = EMOTIONS_BY_LABEL[score.label];
        const highlightColor = meta?.colorVar ?? "#4c97ff";

        return (
          <div
            key={score.label}
            className="grid grid-cols-[minmax(5.5rem,7.5rem)_minmax(0,1fr)_minmax(2.75rem,auto)] items-center gap-3 text-sm"
            role="listitem"
          >
            {/* Icon & Label */}
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="shrink-0"
                style={{
                  color: isTop ? highlightColor : "#64748b",
                }}
              >
                <EmotionIcon label={score.label} size={15} />
              </span>
              <span
                className={`truncate text-sm ${
                  isTop ? "font-semibold text-white" : "text-slate-400"
                }`}
              >
                {score.label}
              </span>
            </div>

            {/* Scale-X Bar Track */}
            <div
              className="relative h-2 min-w-0 rounded-full bg-[#1e2736] overflow-hidden"
              aria-hidden="true"
            >
              <m.div
                className="absolute inset-y-0 start-0 w-full rounded-full"
                style={{
                  backgroundColor: isTop ? highlightColor : "#64748b",
                  opacity: isTop ? 1 : 0.75,
                  transformOrigin: "0% 50%",
                }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: Math.max(0, Math.min(score.score, 1)) }}
                transition={{ duration: 0.35, delay: index * 0.03, ease: "easeOut" }}
              />
            </div>

            {/* Percentage with tabular numbers */}
            <span
              className={`text-end tabular-nums text-xs ${
                isTop ? "font-semibold text-white" : "text-slate-300"
              }`}
            >
              {formatPercent(score.score)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
