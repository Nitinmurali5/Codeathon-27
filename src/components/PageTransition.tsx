"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import Link, { type LinkProps } from "next/link";
import { usePathname, useRouter } from "next/navigation";

type Phase = "idle" | "cover" | "reveal";

interface TransitionContextValue {
  navigate: (href: string) => void;
  phase: Phase;
}

const TransitionContext = createContext<TransitionContextValue>({
  navigate: () => {},
  phase: "idle",
});

export function usePageTransition() {
  return useContext(TransitionContext);
}

const TILE_SIZE = 40;
const TILE_GAP = 3;
const COVER_MS = 650;
const REVEAL_MS = 600;
const TILE_MS = 300;
const BASE_COLOR = "#24201E";
const PALETTE = ["#24201E", "#D93828", "#087E83", "#F4B942", "#FFF1D0"];
const FLASH_COLOR = "#E83E8C";

interface Tile {
  col: number;
  row: number;
  x: number;
  y: number;
  delay: number;
  color: string;
  flash: boolean;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInCubic(t: number): number {
  return t * t * t;
}

function clamp01(t: number): number {
  return t < 0 ? 0 : t > 1 ? 1 : t;
}

function TileCanvas({
  phase,
  onCovered,
  onRevealed,
}: {
  phase: Phase;
  onCovered: () => void;
  onRevealed: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const callbacksRef = useRef({ onCovered, onRevealed });
  callbacksRef.current = { onCovered, onRevealed };

  const tilesRef = useRef<Tile[]>([]);
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });
  const animRef = useRef<{
    mode: Phase;
    start: number;
    rafId: number;
    doneFired: boolean;
  }>({ mode: "idle", start: 0, rafId: 0, doneFired: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const buildGrid = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { w, h, dpr };

      const cols = Math.ceil(w / TILE_SIZE);
      const rows = Math.ceil(h / TILE_SIZE);
      const list: Tile[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const wave = (c / Math.max(cols - 1, 1)) * 0.55 + (r / Math.max(rows - 1, 1)) * 0.25;
          const jitter = Math.random() * 0.2;
          list.push({
            col: c,
            row: r,
            x: c * TILE_SIZE,
            y: r * TILE_SIZE,
            delay: clamp01(wave + jitter),
            color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
            flash: Math.random() < 0.18,
          });
        }
      }
      tilesRef.current = list;
    };

    buildGrid();
    window.addEventListener("resize", buildGrid);
    return () => {
      cancelAnimationFrame(animRef.current.rafId);
      window.removeEventListener("resize", buildGrid);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    cancelAnimationFrame(animRef.current.rafId);

    if (phase === "idle") {
      ctx.clearRect(0, 0, sizeRef.current.w, sizeRef.current.h);
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      if (phase === "cover") callbacksRef.current.onCovered();
      else callbacksRef.current.onRevealed();
      return;
    }

    const totalMs = phase === "cover" ? COVER_MS : REVEAL_MS;
    const start = performance.now();
    animRef.current = { mode: phase, start, rafId: 0, doneFired: false };

    const draw = (now: number) => {
      const elapsed = now - start;
      const { w, h } = sizeRef.current;
      ctx.clearRect(0, 0, w, h);

      const maxDelay = Math.max(totalMs - TILE_MS, 1);
      const inner = TILE_SIZE - TILE_GAP;

      for (const tile of tilesRef.current) {
        const local = (elapsed - tile.delay * maxDelay) / TILE_MS;
        const p = clamp01(local);
        const scale = phase === "cover" ? easeOutCubic(p) : 1 - easeInCubic(p);
        if (scale <= 0.01) continue;

        const size = inner * scale;
        const ox = tile.x + (TILE_SIZE - size) / 2;
        const oy = tile.y + (TILE_SIZE - size) / 2;

        ctx.fillStyle = BASE_COLOR;
        ctx.fillRect(ox, oy, size, size);

        if (scale > 0.15) {
          ctx.fillStyle = tile.flash && p > 0.25 && p < 0.7 ? FLASH_COLOR : tile.color;
          ctx.globalAlpha = 0.85 * scale;
          ctx.fillRect(ox, oy, size, size);
          ctx.globalAlpha = 1;
        }
      }

      if (elapsed < totalMs) {
        animRef.current.rafId = requestAnimationFrame(draw);
      } else if (!animRef.current.doneFired) {
        animRef.current.doneFired = true;
        if (phase === "cover") {
          ctx.fillStyle = BASE_COLOR;
          ctx.fillRect(0, 0, w, h);
          callbacksRef.current.onCovered();
        } else {
          ctx.clearRect(0, 0, w, h);
          callbacksRef.current.onRevealed();
        }
      }
    };

    animRef.current.rafId = requestAnimationFrame(draw);
  }, [phase]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 z-[160] h-full w-full ${
        phase === "idle" ? "pointer-events-none" : "pointer-events-auto"
      }`}
    />
  );
}

export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const pendingHref = useRef<string | null>(null);
  const prevPath = useRef(pathname);

  const navigate = useCallback(
    (href: string) => {
      const [pathPart, hashPart] = href.split("#");
      const targetPath = pathPart || "/";

      if (targetPath === pathname) {
        if (hashPart) {
          document
            .getElementById(hashPart)
            ?.scrollIntoView({ behavior: "smooth" });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }

      pendingHref.current = href;
      setPhase("cover");
    },
    [pathname]
  );

  const handleCovered = useCallback(() => {
    const dest = pendingHref.current;
    if (!dest) {
      setPhase("reveal");
      return;
    }
    router.push(dest);
  }, [router]);

  useEffect(() => {
    if (pathname !== prevPath.current) {
      prevPath.current = pathname;
      if (phase === "cover") {
        const timer = setTimeout(() => setPhase("reveal"), 60);
        return () => clearTimeout(timer);
      }
    }
  }, [pathname, phase]);

  useEffect(() => {
    if (phase !== "cover") return;
    const watchdog = setTimeout(() => {
      setPhase("reveal");
    }, 1800);
    return () => clearTimeout(watchdog);
  }, [phase]);

  const handleRevealed = useCallback(() => {
    pendingHref.current = null;
    setPhase("idle");
  }, []);

  return (
    <TransitionContext.Provider value={{ navigate, phase }}>
      {children}
      <TileCanvas
        phase={phase}
        onCovered={handleCovered}
        onRevealed={handleRevealed}
      />
    </TransitionContext.Provider>
  );
}

export function TransitionLink({
  href,
  onClick,
  children,
  className,
  ...rest
}: LinkProps & {
  children: ReactNode;
  className?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  title?: string;
  "aria-current"?: "page" | undefined;
}) {
  const { navigate } = usePageTransition();
  const hrefStr = typeof href === "string" ? href : href.pathname ?? "/";

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (hrefStr.startsWith("http") || hrefStr.startsWith("mailto:")) return;
    e.preventDefault();
    navigate(hrefStr);
  };

  return (
    <Link href={href} onClick={handleClick} className={className} {...rest}>
      {children}
    </Link>
  );
}
