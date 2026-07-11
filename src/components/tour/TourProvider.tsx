"use client";

import { createContext, useCallback, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { tourSteps, TourStep } from "./tourSteps";

const STORAGE_KEY = "vantage_tutorial_completed";

interface TourContextType {
  isActive: boolean;
  isIntro: boolean;
  currentStep: number;
  totalSteps: number;
  currentStepData: TourStep | null;
  isCompleted: boolean;
  justCompleted: boolean;
  showIntro: () => void;
  startTour: () => void;
  nextStep: () => void;
  prevStep: () => void;
  skipTour: () => void;
  resetTour: () => void;
  dismissCelebration: () => void;
}

export const TourContext = createContext<TourContextType | null>(null);

export function TourProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isActive, setIsActive] = useState(false);
  const [isIntro, setIsIntro] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isCompleted, setIsCompleted] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(STORAGE_KEY) === "true";
  });
  const [justCompleted, setJustCompleted] = useState(false);

  const currentStepData = isActive ? tourSteps[currentStep] ?? null : null;

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem(STORAGE_KEY) !== "true") {
      const t = setTimeout(() => setIsIntro(true), 1200);
      return () => clearTimeout(t);
    }
  }, []);

  const navigateToStep = useCallback(
    (stepIndex: number) => {
      const step = tourSteps[stepIndex];
      if (!step) return;
      if (pathname !== step.page) {
        router.push(step.page);
      }
    },
    [pathname, router]
  );

  const showIntro = useCallback(() => {
    setIsIntro(true);
  }, []);

  const startTour = useCallback(() => {
    setIsIntro(false);
    setCurrentStep(0);
    setIsActive(true);
    navigateToStep(0);
  }, [navigateToStep]);

  const nextStep = useCallback(() => {
    if (currentStep >= tourSteps.length - 1) {
      setIsActive(false);
      setIsCompleted(true);
      setJustCompleted(true);
      localStorage.setItem(STORAGE_KEY, "true");
      return;
    }
    const next = currentStep + 1;
    setCurrentStep(next);
    navigateToStep(next);
  }, [currentStep, navigateToStep]);

  const prevStep = useCallback(() => {
    if (currentStep <= 0) return;
    const prev = currentStep - 1;
    setCurrentStep(prev);
    navigateToStep(prev);
  }, [currentStep, navigateToStep]);

  const skipTour = useCallback(() => {
    setIsActive(false);
    setIsIntro(false);
    setIsCompleted(true);
    localStorage.setItem(STORAGE_KEY, "true");
  }, []);

  const resetTour = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setIsCompleted(false);
    setIsActive(false);
    setIsIntro(false);
    setJustCompleted(false);
    setCurrentStep(0);
  }, []);

  const dismissCelebration = useCallback(() => {
    setJustCompleted(false);
  }, []);

  useEffect(() => {
    if (!isActive || !currentStepData) return;

    const tryHighlight = () => {
      const el = document.querySelector(currentStepData.target);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };

    const t = setTimeout(tryHighlight, 150);
    return () => clearTimeout(t);
  }, [isActive, currentStepData, pathname]);

  useEffect(() => {
    if (!isActive) return;

    function handleKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === "Enter") {
        e.preventDefault();
        nextStep();
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevStep();
      }
      if (e.key === "Escape") {
        e.preventDefault();
        skipTour();
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isActive, nextStep, prevStep, skipTour]);

  return (
    <TourContext.Provider
      value={{
        isActive,
        isIntro,
        currentStep,
        totalSteps: tourSteps.length,
        currentStepData,
        isCompleted,
        justCompleted,
        showIntro,
        startTour,
        nextStep,
        prevStep,
        skipTour,
        resetTour,
        dismissCelebration,
      }}
    >
      {children}
    </TourContext.Provider>
  );
}
