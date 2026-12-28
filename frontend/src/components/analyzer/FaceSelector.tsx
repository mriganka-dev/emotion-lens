import { formatPercent } from "@/lib/format";
import type { FaceResult } from "@/types/api";

interface FaceSelectorProps {
  faces: FaceResult[];
  selectedFaceId: number;
  onSelectFace: (id: number) => void;
}

export function FaceSelector({ faces, selectedFaceId, onSelectFace }: FaceSelectorProps) {
  if (faces.length <= 1) {
    return null;
  }

  return (
    <div
      className="w-full rounded-2xl border border-white/10 bg-[#121824] p-3"
      role="region"
      aria-label="Detected faces"
    >
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {faces.map((face, index) => {
          const isSelected = face.id === selectedFaceId;
          return (
            <button
              key={face.id}
              type="button"
              onClick={() => onSelectFace(face.id)}
              aria-pressed={isSelected}
              className={`relative flex flex-col items-start rounded-xl border px-3 py-2.5 text-start transition-colors active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                isSelected
                  ? "border-[#84cc16]/75 bg-[#84cc16]/10"
                  : "border-white/10 bg-[#161d2b]/70 hover:border-white/25"
              }`}
            >
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute top-2.5 end-2.5 size-1.5 rounded-full bg-[#a3e635]"
                />
              )}
              <span
                className={`text-[11px] font-medium ${
                  isSelected ? "text-[#a3e635]" : "text-slate-400"
                }`}
              >
                #{index + 1}
              </span>
              <span className="mt-0.5 text-xs font-semibold text-white">
                Face {index + 1}
              </span>
              <span
                className={`mt-1 truncate max-w-full text-[11px] tabular-numbers ${
                  isSelected ? "text-[#a3e635]" : "text-slate-400"
                }`}
              >
                {face.emotion} · {formatPercent(face.confidence)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
