import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { Cpu } from "lucide-react";
import { toast } from "sonner";
import { EmotionCard } from "@/components/analyzer/EmotionCard";
import { FaceSelector } from "@/components/analyzer/FaceSelector";
import { ImagePreview } from "@/components/analyzer/ImagePreview";
import { ResultSkeleton } from "@/components/analyzer/ResultSkeleton";
import { ScoreBars } from "@/components/analyzer/ScoreBars";
import { StatusMessage } from "@/components/analyzer/StatusMessage";
import { UploadZone } from "@/components/analyzer/UploadZone";
import { useAnalyzeImage } from "@/hooks/useAnalyzeImage";
import { useImagePreview } from "@/hooks/useImagePreview";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { DEFAULT_MODEL_ID, MODEL_OPTIONS } from "@/lib/api";
import { validateFile } from "@/lib/image";

export function Analyzer() {
  const isOnline = useOnlineStatus();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFaceId, setSelectedFaceId] = useState<number | null>(null);
  const [selectedModelId, setSelectedModelId] = useState<string>(DEFAULT_MODEL_ID);
  const resultHeadingRef = useRef<HTMLHeadingElement | null>(null);

  const previewUrl = useImagePreview(selectedFile);
  const { analyze, reset, status, result, error } = useAnalyzeImage();

  // Active face defaults to first detected face on every new result
  const activeFaceId =
    selectedFaceId !== null && result?.faces.some((face) => face.id === selectedFaceId)
      ? selectedFaceId
      : (result?.faces[0]?.id ?? 0);

  // Move focus to result heading when analysis finishes successfully
  useEffect(() => {
    if (status === "success" && result && result.faces.length > 0) {
      resultHeadingRef.current?.focus();
    }
  }, [status, result]);

  const handleFile = useCallback(
    (file: File) => {
      const validationError = validateFile(file);
      if (validationError) {
        toast.error(validationError);
        return;
      }

      setSelectedFile(file);
      setSelectedFaceId(null);

      if (!isOnline) {
        return;
      }

      analyze(file, selectedModelId);
    },
    [analyze, isOnline, selectedModelId],
  );

  const handleModelChange = (nextModelId: string) => {
    setSelectedModelId(nextModelId);
    if (selectedFile && isOnline) {
      analyze(selectedFile, nextModelId);
    }
  };

  const handleChooseAnother = () => {
    reset();
    setSelectedFile(null);
    setSelectedFaceId(null);
  };

  const handleRetry = () => {
    if (!selectedFile) {
      return;
    }
    if (!isOnline) {
      toast.error("You are offline. Reconnect to analyze a photo.");
      return;
    }
    analyze(selectedFile, selectedModelId);
  };

  // Clipboard paste listener
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) {
        return;
      }

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const file = items[i].getAsFile();
          if (file) {
            handleFile(file);
            break;
          }
        }
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => {
      window.removeEventListener("paste", handlePaste);
    };
  }, [handleFile]);

  const selectedFace = result?.faces.find((face) => face.id === activeFaceId) ?? result?.faces[0];

  const selectedFaceIndex = result?.faces.findIndex((face) => face.id === activeFaceId) ?? 0;

  // Live announcement text for screen readers
  const liveAnnouncement =
    status === "success" && selectedFace
      ? `Face ${selectedFaceIndex + 1}: ${selectedFace.emotion}, ${Math.round(
          selectedFace.confidence * 100,
        )} percent confidence`
      : "";

  const selectedModel =
    MODEL_OPTIONS.find((m) => m.id === selectedModelId) ?? MODEL_OPTIONS[0];

  return (
    <div className="w-full space-y-8">
      {/* Visually hidden live region for screen readers */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Focused Header Row: Title Left + Inline Model Dropdown Right */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-1">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white text-balance">
            Face Scanner
          </h1>
          <p className="text-sm text-slate-400 text-pretty break-words">
            {selectedModel.name} · {selectedModel.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="emotion-model-select"
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400"
          >
            <Cpu className="size-3.5 shrink-0" />
            <span>Model</span>
          </label>
          <select
            id="emotion-model-select"
            value={selectedModelId}
            disabled={status === "analyzing"}
            onChange={(e) => handleModelChange(e.target.value)}
            className="min-h-[40px] min-w-[200px] max-w-full rounded-lg border border-white/10 bg-[#121824] px-3.5 py-2 text-base sm:text-sm font-medium text-white transition-colors hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50"
          >
            {MODEL_OPTIONS.map((model) => (
              <option key={model.id} value={model.id} className="bg-[#121824] text-white">
                {model.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* State 1: Idle (Centered Upload Zone) */}
      {!selectedFile && (
        <div className="mx-auto max-w-3xl pt-2">
          <UploadZone onFileAccepted={handleFile} onError={(msg) => toast.error(msg)} />
        </div>
      )}

      {/* Active States: Asymmetric 2-Column Layout matching final design */}
      {selectedFile && previewUrl && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-start">
          {/* Left Column: Image Preview with Face Overlay */}
          <div className="space-y-4">
            <ImagePreview
              imageUrl={previewUrl}
              isAnalyzing={status === "analyzing"}
              faces={result?.faces}
              selectedFaceId={activeFaceId}
              imageWidth={result?.image_width}
              imageHeight={result?.image_height}
              onSelectFace={setSelectedFaceId}
              onChooseAnother={handleChooseAnother}
            />

            {/* Face Selector Tabs if multi-face */}
            {result?.faces && result.faces.length > 1 && (
              <FaceSelector
                faces={result.faces}
                selectedFaceId={activeFaceId}
                onSelectFace={setSelectedFaceId}
              />
            )}
          </div>

          {/* Right Column: Status Panels */}
          <div className="space-y-6">
            {/* Offline Status */}
            {!isOnline && (
              <StatusMessage
                variant="offline"
                message="You are offline. Reconnect to analyze a photo."
                onRetry={handleRetry}
                onChooseAnother={handleChooseAnother}
              />
            )}

            {/* Analyzing Skeleton */}
            {isOnline && status === "analyzing" && <ResultSkeleton />}

            {/* Error State */}
            {isOnline && status === "error" && (
              <StatusMessage
                variant="error"
                title="Analysis failed"
                message={error?.message ?? "Something went wrong. Please try again."}
                onRetry={handleRetry}
                onChooseAnother={handleChooseAnother}
              />
            )}

            {/* No Face Detected State */}
            {isOnline && status === "success" && result && result.faces.length === 0 && (
              <StatusMessage
                variant="no_face"
                title="No face found"
                message="Try a clear, front-facing photo with good lighting."
                onChooseAnother={handleChooseAnother}
              />
            )}

            {/* Success State with Face Results */}
            {isOnline &&
              status === "success" &&
              result &&
              result.faces.length > 0 &&
              selectedFace && (
                <div className="space-y-6">
                  {/* Optional Whole Image Note Banner */}
                  {result.used_whole_image && (
                    <StatusMessage
                      variant="info_banner"
                      message="No face was detected, so the whole image was analyzed as a face crop."
                    />
                  )}

                  {/* Cross-fading Content when switching faces */}
                  <AnimatePresence mode="wait">
                    <m.div
                      key={activeFaceId}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="space-y-6"
                    >
                      {/* Primary Emotion Result Card with Spring Animation */}
                      <EmotionCard face={selectedFace} headingRef={resultHeadingRef} />

                      {/* Full 7-Emotion Score Breakdown Panel */}
                      <div className="rounded-2xl border border-white/10 bg-[#121824] p-5">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                          <h4 className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                            Emotion Breakdown
                          </h4>
                          <span className="text-xs text-slate-400">7 Classes</span>
                        </div>
                        <ScoreBars scores={selectedFace.scores} />
                      </div>
                    </m.div>
                  </AnimatePresence>
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
}
