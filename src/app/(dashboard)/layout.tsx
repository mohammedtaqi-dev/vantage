"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { ToastProvider } from "@/components/Toast";
import { PageTransition } from "@/components/PageTransition";
import { CommandPalette } from "@/components/CommandPalette";
import { TourProvider } from "@/components/tour/TourProvider";
import { TourOverlay } from "@/components/tour/TourOverlay";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setPaletteOpen((p) => !p);
      }
      if (e.key === "Escape") {
        setPaletteOpen(false);
      }
      if (e.key === "n" && !e.metaKey && !e.ctrlKey && !paletteOpen) {
        e.preventDefault();
        router.push("/transactions?add=1");
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [router, pathname, paletteOpen]);

  return (
    <TourProvider>
      <TourOverlay />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-y-auto">
        <Header />
        <main className="flex-1 flex flex-col">
          <ToastProvider>
            <div className="flex-1 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-slate-700/30 p-6 sm:p-8 lg:p-10 m-4 sm:m-6 lg:m-8">
              <PageTransition>{children}</PageTransition>
            </div>
          </ToastProvider>
          <footer className="pb-4 px-4 sm:px-6 lg:px-8 text-center text-xs sm:text-sm text-slate-400 dark:text-slate-500">
            &copy; {new Date().getFullYear()} Vantage. All rights reserved.
          </footer>
        </main>
      </div>
    </div>
    </TourProvider>
  );
}
