import { m } from "motion/react";
import type { FaceResult } from "@/types/api";

interface FaceOverlayProps {
  faces: FaceResult[];
  selectedFaceId: number;
  imageWidth: number;
  imageHeight: number;
  onSelectFace: (id: number) => void;
}

export function FaceOverlay({
  faces,
  selectedFaceId,
  imageWidth,
  imageHeight,
  onSelectFace,
}: FaceOverlayProps) {
  if (faces.length === 0 || imageWidth <= 0 || imageHeight <= 0) {
    return null;
  }

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {faces.map((face, index) => {
        const isSelected = face.id === selectedFaceId;
        const boxColor = isSelected ? "#a3e635" : "#facc15";

        const leftPercent = (face.box.x / imageWidth) * 100;
        const topPercent = (face.box.y / imageHeight) * 100;
        const widthPercent = (face.box.width / imageWidth) * 100;
        const heightPercent = (face.box.height / imageHeight) * 100;

        return (
          <m.button
            key={face.id}
            type="button"
            onClick={() => onSelectFace(face.id)}
            aria-label={`Face ${index + 1}, ${face.emotion}`}
            aria-pressed={isSelected}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2, delay: index * 0.03, ease: "easeOut" }}
            className="pointer-events-auto absolute transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            style={{
              left: `${leftPercent}%`,
              top: `${topPercent}%`,
              width: `${widthPercent}%`,
              height: `${heightPercent}%`,
              border: isSelected ? `2px solid ${boxColor}` : `1.5px solid ${boxColor}`,
              backgroundColor: isSelected ? "rgba(163, 230, 53, 0.06)" : "transparent",
            }}
          >
            {/* Top-left Pill Badge */}
            <span
              className="absolute -top-5 start-0 flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#0b0f17] shadow-sm"
              style={{ backgroundColor: boxColor }}
            >
              <span>#{index + 1}</span>
              {isSelected && <span>{face.emotion}</span>}
            </span>
          </m.button>
        );
      })}
    </div>
  );
}
