"use client";

import { useEffect, useRef, useState } from "react";
import { useTour } from "./useTour";
import { GuideCharacter } from "./GuideCharacter";
import { ChevronRight, ChevronLeft, X, PartyPopper } from "lucide-react";

export function TourOverlay() {
  const { isActive, isIntro, currentStep, totalSteps, currentStepData, justCompleted, nextStep, prevStep, skipTour, startTour, dismissCelebration } = useTour();
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [tooltipStyle, setTooltipStyle] = useState<React.CSSProperties>({});
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isActive || !currentStepData) {
      setRect(null);
      return;
    }

    let retries = 0;
    let frame: number;

    const find = () => {
      const el = document.querySelector(currentStepData.target);
      if (el) {
        const r = el.getBoundingClientRect();
        setRect(r);
      } else if (retries < 30) {
        retries++;
        frame = requestAnimationFrame(find);
      }
    };

    const t = setTimeout(find, 100);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(frame);
    };
  }, [isActive, currentStepData, currentStep]);

  useEffect(() => {
    if (!rect || !tooltipRef.current || !currentStepData) return;

    const tip = tooltipRef.current.getBoundingClientRect();
    const pad = 16;
    const placement = currentStepData.placement ?? "bottom";

    let top: number;
    let left: number;

    if (placement === "bottom") {
      top = rect.bottom + pad;
      left = rect.left + rect.width / 2 - tip.width / 2;
    } else if (placement === "top") {
      top = rect.top - tip.height - pad;
      left = rect.left + rect.width / 2 - tip.width / 2;
    } else if (placement === "right") {
      top = rect.top + rect.height / 2 - tip.height / 2;
      left = rect.right + pad;
    } else {
      top = rect.top + rect.height / 2 - tip.height / 2;
      left = rect.left - tip.width - pad;
    }

    left = Math.max(pad, Math.min(left, window.innerWidth - tip.width - pad));
    top = Math.max(pad, Math.min(top, window.innerHeight - tip.height - pad));

    setTooltipStyle({ position: "fixed", top, left, zIndex: 200 });
  }, [rect, currentStepData]);

  if (!isActive && !isIntro && !justCompleted) return null;

  if (isIntro) {
    return (
      <div className="fixed inset-0 z-[150] flex items-center justify-center pointer-events-auto animate-fade-in">
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
        <div className="relative bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-8 max-w-sm w-full mx-4 text-center animate-scale-in">
          <div className="mb-4 animate-bounce">
            <GuideCharacter size={80} />
          </div>
          <h3 className="text-xl font-bold text-gradient mb-2">Hi, I&apos;m Finch!</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
            I&apos;ll guide you through Vantage so you can start tracking your finances in no time. Ready?
          </p>
          <div className="flex flex-col gap-2.5">
            <button
              onClick={startTour}
              className="w-full px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 text-white font-semibold shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 transition-all btn-press"
            >
              Start Tutorial
            </button>
            <button
              onClick={skipTour}
              className="w-full px-5 py-2 rounded-xl text-sm font-medium text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
              Skip for now
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (justCompleted) {
    return (
      <div className="fixed inset-0 z-[150] flex items-center justify-center pointer-events-auto animate-fade-in">
        <div
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          onClick={dismissCelebration}
        />
        <div className="relative bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-8 max-w-sm w-full mx-4 text-center animate-scale-in">
          <div className="mb-4">
            <GuideCharacter size={80} />
          </div>
          <h3 className="text-xl font-bold text-gradient mb-2">Tutorial Complete!</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            You&apos;re all set to take control of your finances. Explore at your own pace!
          </p>
          <button
            onClick={dismissCelebration}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 text-white font-semibold shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 transition-all btn-press"
          >
            Let&apos;s Go!
          </button>
        </div>
      </div>
    );
  }

  if (!isActive || !currentStepData) return null;

  const spotlightPadding = 8;
  const spotlightRect = rect
    ? {
        top: rect.top - spotlightPadding,
        left: rect.left - spotlightPadding,
        width: rect.width + spotlightPadding * 2,
        height: rect.height + spotlightPadding * 2,
      }
    : null;

  return (
    <div className="fixed inset-0 z-[150] pointer-events-none">
      <svg className="absolute inset-0 w-full h-full" aria-hidden="true">
        <defs>
          <mask id="tour-spotlight-mask">
            <rect width="100%" height="100%" fill="white" />
            {spotlightRect && (
              <rect
                x={spotlightRect.left}
                y={spotlightRect.top}
                width={spotlightRect.width}
                height={spotlightRect.height}
                rx="12"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="rgba(0,0,0,0.5)"
          mask="url(#tour-spotlight-mask)"
          className="animate-fade-in"
        />
      </svg>

      {spotlightRect && (
        <div
          className="absolute rounded-xl border-2 border-blue-400/60 animate-pulse-soft"
          style={{
            top: spotlightRect.top,
            left: spotlightRect.left,
            width: spotlightRect.width,
            height: spotlightRect.height,
            pointerEvents: "none",
            boxShadow: "0 0 20px 4px rgba(59, 130, 246, 0.3)",
          }}
        />
      )}

      <div
        ref={tooltipRef}
        style={tooltipStyle}
        className="pointer-events-auto w-80 max-w-[calc(100vw-2rem)] animate-scale-in"
      >
        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-violet-600 px-5 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GuideCharacter size={22} />
              <span className="text-white/90 text-xs font-medium">
                Step {currentStep + 1} of {totalSteps}
              </span>
            </div>
            <button
              onClick={skipTour}
              className="text-white/70 hover:text-white transition-colors p-0.5"
              aria-label="Skip tutorial"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5">
            <div className="flex gap-1.5 mb-3">
              {Array.from({ length: totalSteps }).map((_, i) => (
                <div
                  key={i}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    i === currentStep
                      ? "bg-gradient-to-r from-blue-500 to-violet-600 flex-1"
                      : i < currentStep
                      ? "bg-blue-400 dark:bg-blue-500 w-4"
                      : "bg-slate-200 dark:bg-slate-700 w-4"
                  }`}
                />
              ))}
            </div>

            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
              {currentStepData.title}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {currentStepData.description}
            </p>
          </div>

          <div className="px-5 pb-4 flex items-center justify-between">
            <button
              onClick={prevStep}
              disabled={currentStep === 0}
              className="flex items-center gap-1 text-sm font-medium text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            <button
              onClick={nextStep}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 text-white text-sm font-semibold shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 transition-all btn-press"
            >
              {currentStep === totalSteps - 1 ? "Finish!" : "Next"}
              {currentStep < totalSteps - 1 && <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
