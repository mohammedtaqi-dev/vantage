"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [display, setDisplay] = useState(children);
  const [animating, setAnimating] = useState(false);
  const prev = useRef(pathname);

  useEffect(() => {
    if (prev.current === pathname) return;
    prev.current = pathname;
    setAnimating(true);
    const timeout = setTimeout(() => {
      setDisplay(children);
      requestAnimationFrame(() => setAnimating(false));
    }, 150);
    return () => clearTimeout(timeout);
  }, [pathname, children]);

  return (
    <div
      className={`transition-all duration-400 ease-out will-change-transform ${
        animating ? "opacity-0 translate-y-3 scale-[0.98]" : "opacity-100 translate-y-0 scale-100"
      }`}
    >
      {animating ? display : children}
    </div>
  );
}
