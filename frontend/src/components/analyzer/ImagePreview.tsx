import { RefreshCw } from "lucide-react";
import { FaceOverlay } from "@/components/analyzer/FaceOverlay";
import { ScanLine } from "@/components/analyzer/ScanLine";
import type { FaceResult } from "@/types/api";

interface ImagePreviewProps {
  imageUrl: string;
  isAnalyzing: boolean;
  faces?: FaceResult[];
  selectedFaceId?: number;
  imageWidth?: number;
  imageHeight?: number;
  onSelectFace?: (id: number) => void;
  onChooseAnother?: () => void;
}

export function ImagePreview({
  imageUrl,
  isAnalyzing,
  faces = [],
  selectedFaceId = 0,
  imageWidth = 0,
  imageHeight = 0,
  onSelectFace,
  onChooseAnother,
}: ImagePreviewProps) {
  return (
    <div className="relative mx-auto flex max-h-[54dvh] w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#161616] p-3">
      {/* Tightly wrap image in an inline-block container matching its exact rendered bounds */}
      <div className="relative inline-block max-h-[calc(54dvh-1.5rem)] max-w-full">
        <img
          src={imageUrl}
          alt="Uploaded portrait"
          className="block max-h-[calc(54dvh-1.5rem)] w-auto max-w-full object-contain rounded-xl outline-1 -outline-offset-1 outline-white/10 select-none"
        />

        {/* Dynamic Scan Line while analyzing */}
        {isAnalyzing && <ScanLine />}

        {/* Face Bounding Box Overlay exactly bounded by the photo dimensions */}
        {faces.length > 0 && imageWidth > 0 && imageHeight > 0 && onSelectFace && (
          <FaceOverlay
            faces={faces}
            selectedFaceId={selectedFaceId}
            imageWidth={imageWidth}
            imageHeight={imageHeight}
            onSelectFace={onSelectFace}
          />
        )}
      </div>

      {/* Change Photo Shortcut Button */}
      {onChooseAnother && (
        <button
          type="button"
          onClick={onChooseAnother}
          aria-label="Choose another photo"
          title="Choose another photo"
          className="absolute top-5 end-5 z-30 flex size-9 items-center justify-center rounded-lg border border-white/15 bg-[#0b0f17]/85 text-white/85 backdrop-blur-md transition-colors hover:border-white/35 hover:text-white active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <RefreshCw className="size-4" />
        </button>
      )}
    </div>
  );
}
