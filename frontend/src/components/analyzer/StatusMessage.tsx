import { AlertCircle, Info, UserX, WifiOff } from "lucide-react";

interface StatusMessageProps {
  variant: "error" | "no_face" | "offline" | "info_banner";
  title?: string;
  message: string;
  onRetry?: () => void;
  onChooseAnother?: () => void;
}

export function StatusMessage({
  variant,
  title,
  message,
  onRetry,
  onChooseAnother,
}: StatusMessageProps) {
  if (variant === "info_banner") {
    return (
      <div
        className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#161616] px-4 py-3 text-xs text-white/80 break-words"
        role="status"
      >
        <Info className="size-4 shrink-0 text-white/70" aria-hidden="true" />
        <span className="leading-normal">{message}</span>
      </div>
    );
  }

  const renderIcon = () => {
    switch (variant) {
      case "error":
        return <AlertCircle className="size-6 text-red-400" />;
      case "offline":
        return <WifiOff className="size-6 text-[#8a8a8a]" />;
      case "no_face":
      default:
        return <UserX className="size-6 text-white/80" />;
    }
  };

  return (
    <div
      className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#161616] p-8 text-center"
      role="alert"
    >
      <div className="flex size-12 items-center justify-center rounded-2xl border border-white/10 bg-[#111111]">
        {renderIcon()}
      </div>

      {title && (
        <h3 className="mt-4 text-base font-semibold tracking-tight text-white">
          {title}
        </h3>
      )}

      <p className="mt-2 max-w-sm text-sm text-[#8a8a8a] leading-relaxed break-words">
        {message}
      </p>

      {(onRetry || onChooseAnother) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[44px] items-center rounded-full bg-white px-5 py-2.5 text-xs font-medium text-[#111111] transition-transform hover:scale-[1.02] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Try again
            </button>
          )}
          {onChooseAnother && (
            <button
              type="button"
              onClick={onChooseAnother}
              className="inline-flex min-h-[44px] items-center rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-white/10 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Choose another photo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
