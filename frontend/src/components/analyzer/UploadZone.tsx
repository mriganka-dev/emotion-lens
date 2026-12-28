import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";

interface UploadZoneProps {
  onFileAccepted: (file: File) => void;
  onError?: (message: string) => void;
  disabled?: boolean;
}

function FannedCardsGraphic({ isHoveredOrActive }: { isHoveredOrActive: boolean }) {
  return (
    <div className="relative mx-auto flex h-28 w-44 items-center justify-center select-none pointer-events-none">
      {/* Left Back Card */}
      <div
        className={`absolute h-24 w-20 rounded-xl border border-white/10 bg-[#1b1b1b] p-1.5 shadow-sm transition-all duration-200 ease-out ${
          isHoveredOrActive
            ? "-translate-x-8 -translate-y-1 -rotate-12 opacity-90 scale-95"
            : "-translate-x-2 rotate-0 opacity-0 scale-75"
        }`}
      >
        <div
          className="relative size-full overflow-hidden rounded-lg"
          style={{ background: "linear-gradient(145deg, #f4d8c8 0%, #e8a87c 100%)" }}
        >
          <div className="absolute top-3 left-3 size-3.5 rounded-full bg-[#111111]/20" />
        </div>
      </div>

      {/* Right Back Card */}
      <div
        className={`absolute h-24 w-20 rounded-xl border border-white/10 bg-[#1b1b1b] p-1.5 shadow-sm transition-all duration-200 ease-out ${
          isHoveredOrActive
            ? "translate-x-8 -translate-y-1 rotate-12 opacity-90 scale-95"
            : "translate-x-2 rotate-0 opacity-0 scale-75"
        }`}
      >
        <div
          className="relative size-full overflow-hidden rounded-lg"
          style={{ background: "linear-gradient(145deg, #f4d8c8 0%, #7ec8b8 100%)" }}
        >
          <div className="absolute top-3 right-3 size-3.5 rounded-full bg-[#111111]/20" />
        </div>
      </div>

      {/* Center Main Card */}
      <div
        className={`relative z-10 h-26 w-22 rounded-xl border border-white/15 bg-[#1b1b1b] p-2 shadow-md transition-transform duration-200 ease-out ${
          isHoveredOrActive ? "-translate-y-1" : ""
        }`}
      >
        <div
          className="relative size-full overflow-hidden rounded-lg"
          style={{ background: "linear-gradient(145deg, #f4d8c8 0%, #e8a87c 100%)" }}
        >
          <div className="absolute top-3.5 left-4 size-5 rounded-full bg-[#111111]/85" />
          <svg viewBox="0 0 100 65" className="absolute bottom-0 inset-x-0 w-full" fill="none">
            <path d="M0 65 L42 26 L74 54 L88 40 L100 65 Z" fill="#111111" fillOpacity="0.82" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function UploadZone({ onFileAccepted, onError, disabled = false }: UploadZoneProps) {
  const [isHovered, setIsHovered] = useState(false);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileAccepted(acceptedFiles[0]);
      }
    },
    [onFileAccepted],
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    maxFiles: 1,
    disabled,
    onDropRejected: (rejections) => {
      const error = rejections[0]?.errors[0];
      if (error?.code === "file-invalid-type") {
        onError?.("Please choose a JPEG, PNG or WebP image.");
      } else if (error?.code === "file-too-large") {
        onError?.("This file is too large. Please choose a smaller photo.");
      } else {
        onError?.("Please choose a JPEG, PNG or WebP image.");
      }
    },
  });

  const isHighlighted = isDragActive || isHovered;

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`group relative flex min-h-[280px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-8 sm:p-12 text-center transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
          isDragReject
            ? "border-red-500/60 bg-red-950/20"
            : isHighlighted
              ? "border-white/50 bg-[#1b1b1b]"
              : "border-white/15 bg-[#111111] hover:border-white/35 hover:bg-[#161616]"
        } ${disabled ? "pointer-events-none opacity-50" : ""}`}
      >
        <input {...getInputProps()} />

        {/* Fanned Cards Graphic */}
        <FannedCardsGraphic isHoveredOrActive={isHighlighted} />

        {/* Main Instruction Text */}
        <p className="mt-5 text-base sm:text-lg font-medium text-white transition-colors">
          Drop your image here, or{" "}
          <span className="text-white underline underline-offset-4 hover:text-white/80">
            browse
          </span>
        </p>

        {/* Supports Text */}
        <p className="mt-1.5 text-xs sm:text-sm text-[#8a8a8a]">
          Supports JPEG, PNG, or WebP
        </p>
      </div>
    </div>
  );
}
