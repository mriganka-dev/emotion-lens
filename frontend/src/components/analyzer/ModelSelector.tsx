import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Cpu } from "lucide-react";
import { MODEL_OPTIONS } from "@/lib/api";

interface ModelSelectorProps {
  value: string;
  disabled?: boolean;
  onChange: (modelId: string) => void;
}

export function ModelSelector({ value, disabled = false, onChange }: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = MODEL_OPTIONS.find((m) => m.id === value) ?? MODEL_OPTIONS[0];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Select vision model: ${selected.name}`}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-[40px] items-center gap-2.5 rounded-xl border border-white/10 bg-[#161616] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:border-white/25 hover:bg-[#1c1c1c] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-50"
      >
        <Cpu className="size-3.5 shrink-0 text-[#8a8a8a]" aria-hidden="true" />
        <span className="truncate max-w-[200px]">{selected.name}</span>
        <ChevronDown
          className={`size-4 shrink-0 text-[#8a8a8a] transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Vision models"
          className="absolute end-0 z-50 mt-2 w-72 origin-top-right rounded-2xl border border-white/10 bg-[#161616] p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.65)] overscroll-contain"
        >
          {MODEL_OPTIONS.map((model) => {
            const isSelected = model.id === value;
            return (
              <button
                key={model.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(model.id);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-start transition-colors focus-visible:outline-2 focus-visible:outline-white ${
                  isSelected ? "bg-white/[0.08]" : "hover:bg-white/[0.04]"
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{model.name}</p>
                  <p className="truncate text-xs text-[#8a8a8a]">{model.subtitle}</p>
                </div>
                {isSelected && (
                  <Check className="size-4 shrink-0 text-[#a3e635]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
