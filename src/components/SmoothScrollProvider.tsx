"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const LenisContext = createContext<Lenis | null>(null);

export function useLenis() {
  return useContext(LenisContext);
}

export default function SmoothScrollProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const pathname = usePathname();
  const isFirstRoute = useRef(true);

  useEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    if (!window.location.hash) {
      window.scrollTo(0, 0);
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) {
      document.documentElement.classList.add("reduced-motion");
      return;
    }

    const instance = new Lenis({
      lerp: 0.09,
      anchors: { offset: -90 },
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
    });

    instance.on("scroll", ScrollTrigger.update);

    const tick = (timeSeconds: number) => {
      instance.raf(timeSeconds * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    setLenis(instance);

    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const refreshDebounced = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 140);
    };
    window.addEventListener("resize", refreshDebounced, { passive: true });

    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(refreshDebounced);
      ro.observe(document.body);
    }
    void document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      clearTimeout(resizeTimer);
      ro?.disconnect();
      window.removeEventListener("resize", refreshDebounced);
      gsap.ticker.remove(tick);
      instance.destroy();
      setLenis(null);
    };
  }, []);

  useEffect(() => {
    if (isFirstRoute.current) {
      isFirstRoute.current = false;
      return;
    }
    if (!window.location.hash) {
      if (lenis) {
        lenis.scrollTo(0, { immediate: true, force: true });
      } else {
        window.scrollTo(0, 0);
      }
    }
    const t1 = setTimeout(() => ScrollTrigger.refresh(), 350);
    const t2 = setTimeout(() => ScrollTrigger.refresh(), 750);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [pathname, lenis]);

  return (
    <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
  );
}
