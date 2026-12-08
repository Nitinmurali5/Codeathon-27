"use client";

import dynamic from "next/dynamic";
import {
  Component,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLenis } from "@/components/SmoothScrollProvider";
import { TransitionLink } from "@/components/PageTransition";
import { CHAPTERS, clamp, rangeProgress, storyState } from "@/lib/storyState";
import { EVENT_META } from "@/lib/eventData";
import { StoryAudioEngine } from "@/lib/storyAudio";

const StoryCanvas = dynamic(() => import("./StoryCanvas"), {
  ssr: false,
  loading: () => null,
});

class WebGLErrorBoundary extends Component<
  { children: ReactNode; onFail: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface SquadCardSpec {
  name: string;
  role: string;
  trait: string;
  color: string;
  ink: string;
  motif: "bolt" | "flower" | "headset" | "star" | "crown";
}

export const DESI_SQUAD_CARDS: readonly SquadCardSpec[] = [
  {
    name: "Arjun",
    role: "The Ideator",
    trait: "Curious, energetic & imaginative",
    color: "#F4B942",
    ink: "#24201E",
    motif: "bolt",
  },
  {
    name: "Meera",
    role: "The Creator",
    trait: "Creative, expressive & resourceful",
    color: "#E83E8C",
    ink: "#FFF1D0",
    motif: "flower",
  },
  {
    name: "Karthik",
    role: "The Performer",
    trait: "Confident, adaptable & focused",
    color: "#087E83",
    ink: "#FFF1D0",
    motif: "headset",
  },
  {
    name: "Rahul",
    role: "The Strategist",
    trait: "Playful, analytical & competitive",
    color: "#D93828",
    ink: "#FFF1D0",
    motif: "star",
  },
  {
    name: "Nandini",
    role: "The Finisher",
    trait: "Determined, energetic & dependable",
    color: "#2B5B84",
    ink: "#FFF1D0",
    motif: "crown",
  },
];

function SquadCrestIcon({ motif }: { motif: SquadCardSpec["motif"] }) {
  if (motif === "bolt") {
    return (
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
        <path d="M11.5 1.5 4.5 11h4.8l-.8 7.5L15.5 9h-4.8l.8-7.5Z" />
      </svg>
    );
  }
  if (motif === "flower") {
    return (
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
        <circle cx="10" cy="4.5" r="2.8" />
        <circle cx="15.2" cy="8.3" r="2.8" />
        <circle cx="13.2" cy="14.5" r="2.8" />
        <circle cx="6.8" cy="14.5" r="2.8" />
        <circle cx="4.8" cy="8.3" r="2.8" />
      </svg>
    );
  }
  if (motif === "headset") {
    return (
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M4 12a6 6 0 0 1 12 0v3a2 2 0 0 1-2 2h-1v-5h3M4 12v3a2 2 0 0 0 2 2h1v-5H4" />
      </svg>
    );
  }
  if (motif === "star") {
    return (
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
        <path d="m10 1.8 2.4 5 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L2.2 7.6l5.4-.8L10 1.8Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
      <path d="M2.5 15.5h15v2h-15v-2Zm0-2 1.8-7.5 4.2 3.5L10 4l1.5 5.5 4.2-3.5 1.8 7.5h-15Z" />
    </svg>
  );
}

function StoryChapter({
  n,
  label,
  align = "left",
  badgeBg = "#F4B942",
  badgeText = "#24201E",
  maxWidthClass = "max-w-[500px]",
  children,
}: {
  n: number;
  label: string;
  align?: "left" | "right";
  badgeBg?: string;
  badgeText?: string;
  maxWidthClass?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-chapter={n}
      className={`story-chapter pointer-events-none absolute inset-x-0 bottom-0 px-4 pb-20 sm:px-10 sm:pb-16 lg:px-16 ${
        align === "right" ? "lg:flex lg:justify-end" : ""
      }`}
      style={{ opacity: 0, visibility: "hidden" }}
    >
      <div className={maxWidthClass}>
        <div
          className="inline-flex items-center gap-2.5 rounded-full border-2 border-[#24201E] px-3 py-1 text-[10px] font-extrabold tracking-widest uppercase shadow-[3px_3px_0_0_#24201E]"
          style={{ background: badgeBg, color: badgeText }}
        >
          <span>{String(n).padStart(2, "0")}</span>
          <span className="h-2.5 w-px bg-current/35" />
          <span>{label}</span>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function StoryIntro() {
  const sectionRef = useRef<HTMLElement>(null);
  const chaptersRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);
  const mobileHudRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<HTMLSpanElement>(null);

  const [active, setActive] = useState(true);
  const activeRef = useRef(true);
  const [ready, setReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);
  const [coarsePointer, setCoarsePointer] = useState(false);
  const [hintState, setHintState] = useState<"waiting" | "show" | "nudge" | "done">("waiting");
  const hintRef = useRef<"waiting" | "show" | "nudge" | "done">("waiting");
  const [soundOn, setSoundOn] = useState(false);
  const audioRef = useRef<StoryAudioEngine | null>(null);

  const lenis = useLenis();

  const updateHint = (next: "waiting" | "show" | "nudge" | "done") => {
    if (hintRef.current !== next && hintRef.current !== "done") {
      hintRef.current = next;
      setHintState(next);
    }
  };

  useEffect(() => {
    setCoarsePointer(window.matchMedia("(pointer: coarse)").matches);
    try {
      const test = document.createElement("canvas");
      if (!(test.getContext("webgl2") || test.getContext("webgl"))) {
        setWebglFailed(true);
        setReady(true);
      }
    } catch {
      setWebglFailed(true);
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (storyState.target > 0.012) {
      updateHint("done");
      return;
    }
    const t1 = setTimeout(() => updateHint("show"), 700);
    const t2 = setTimeout(() => updateHint("nudge"), 7000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [ready]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    storyState.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const syncScroll = () => {
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(rect.height - window.innerHeight, 1);
      storyState.target = clamp(-rect.top / scrollable);
      if (storyState.reduced) {
        storyState.p = storyState.target;
      }
    };

    if (!window.location.hash) {
      storyState.target = 0;
      storyState.p = 0;
      storyState.snap = true;
    } else {
      storyState.snap = true;
    }

    syncScroll();
    storyState.p = storyState.target;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      storyState.pointer.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(2 * (e.clientY / window.innerHeight)) + 1
      );
    };

    window.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("resize", syncScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const observer = new IntersectionObserver(
      ([entry]) => {
        activeRef.current = entry.isIntersecting;
        setActive(entry.isIntersecting);
        if (!entry.isIntersecting && audioRef.current) {
          audioRef.current.stop();
          setSoundOn(false);
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);

    return () => {
      window.removeEventListener("scroll", syncScroll);
      window.removeEventListener("resize", syncScroll);
      window.removeEventListener("pointermove", onPointerMove);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    const chapterEls = Array.from(
      chaptersRef.current?.querySelectorAll<HTMLElement>(".story-chapter") ?? []
    );
    const dotEls = Array.from(
      dotsRef.current?.querySelectorAll<HTMLElement>("[data-dot]") ?? []
    );
    const deskFill = dotsRef.current?.querySelector<HTMLElement>("[data-fill]");
    const mobFill = mobileHudRef.current?.querySelector<HTMLElement>("[data-fill]");
    const mobNum = mobileHudRef.current?.querySelector<HTMLElement>("[data-num]");
    const mobName = mobileHudRef.current?.querySelector<HTMLElement>("[data-name]");

    const prevOpacity = chapterEls.map(() => -1);
    let prevP = -1;
    let prevChapter = -2;
    let prevClock = "";

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!activeRef.current) return;
      if (storyState.target > 0.012) updateHint("done");

      const p = storyState.p;
      if (Math.abs(p - prevP) < 1e-5) return;
      prevP = p;

      chapterEls.forEach((el, idx) => {
        const ch = CHAPTERS[idx];
        const enter = idx === 0 ? 1 : rangeProgress(p, ch.from + 0.004, ch.from + 0.029);
        const exit =
          idx === CHAPTERS.length - 1
            ? 1
            : rangeProgress(ch.to - 0.012 - p, 0, 0.025);
        const opacity = Math.round(Math.min(enter, exit) * 1000) / 1000;

        if (opacity !== prevOpacity[idx]) {
          prevOpacity[idx] = opacity;
          el.style.opacity = String(opacity);
          el.style.visibility = opacity > 0.01 ? "visible" : "hidden";
          el.setAttribute("aria-hidden", opacity > 0.01 ? "false" : "true");
          el.style.transform = `translate3d(0, ${(1 - opacity) * (enter < 1 ? 28 : -28)}px, 0)`;
        }
      });

      const activeIdx = Math.max(
        CHAPTERS.findIndex((c) => p >= c.from && p < c.to),
        0
      );
      if (activeIdx !== prevChapter) {
        prevChapter = activeIdx;
        dotEls.forEach((d, i) => d.toggleAttribute("data-on", i <= activeIdx));
        if (mobNum) mobNum.textContent = String(activeIdx + 1).padStart(2, "0");
        if (mobName) mobName.textContent = CHAPTERS[activeIdx].name;
      }

      if (deskFill) deskFill.style.transform = `scaleY(${p})`;
      if (mobFill) mobFill.style.transform = `scaleX(${p})`;

      if (timerRef.current) {
        const sprint = CHAPTERS[4];
        const hrs = String(
          Math.round(8 * rangeProgress(p, sprint.from + 0.01, sprint.to - 0.01))
        ).padStart(2, "0");
        if (hrs !== prevClock) {
          prevClock = hrs;
          timerRef.current.textContent = hrs;
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    return () => {
      audioRef.current?.stop();
    };
  }, []);

  const toggleSound = async () => {
    if (soundOn) {
      audioRef.current?.stop();
      setSoundOn(false);
    } else {
      if (!audioRef.current) audioRef.current = new StoryAudioEngine();
      await audioRef.current.start();
      setSoundOn(true);
    }
  };

  const jumpToChapter = (idx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const scrollable = el.offsetHeight - window.innerHeight;
    const y = el.offsetTop + scrollable * (CHAPTERS[idx].from + (idx !== 0 ? 0.03 : 0));
    if (lenis) {
      lenis.scrollTo(y, { duration: 2.2 });
    } else {
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <section
      id="story"
      ref={sectionRef}
      aria-label="The CODEATHON'27 story"
      className="relative h-[1100vh] w-full bg-[#24201E] text-[var(--cream)]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* Fallback daytime sky gradient before WebGL mounts or if WebGL is unavailable */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(50% 34% at 64% 30%, rgba(255,244,214,0.55) 0%, rgba(255,244,214,0) 70%), linear-gradient(to bottom, #2E7AD1 0%, #6EB3EE 46%, #CFE7FB 78%, #B8A98A 100%)",
          }}
        >
          <span className="absolute left-[64%] top-[30%] h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFFDF5]/80 blur-[2px] sm:h-24 sm:w-24" />
        </div>

        {/* 3D Canvas */}
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: ready && !contextLost && !webglFailed ? 1 : 0 }}
          onClick={() => {
            storyState.jumpAt = performance.now() / 1000;
          }}
        >
          {!webglFailed && (
            <WebGLErrorBoundary
              key={canvasKey}
              onFail={() => {
                setWebglFailed(true);
                setReady(true);
              }}
            >
              <StoryCanvas
                active={active}
                onReady={() => setReady(true)}
                onContextLost={(lost) => {
                  setContextLost(lost);
                  if (lost) setReady(true);
                }}
              />
            </WebGLErrorBoundary>
          )}
        </div>

        {/* Graceful 2D poster & recovery banner when WebGL is unavailable or context is lost */}
        {(webglFailed || contextLost) && (
          <div className="pointer-events-none absolute inset-0">
            <img
              src="/images/poster.jpg"
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover opacity-25 mix-blend-luminosity"
            />
            <div className="pointer-events-auto absolute right-4 top-20 z-30 flex items-center gap-2.5 rounded-xl border-2 border-[#24201E] bg-[#FFF8E7] px-3 py-1.5 text-[11px] font-bold text-[#24201E] shadow-[3px_3px_0_0_#24201E] sm:right-10">
              <span>{contextLost ? "3D context paused" : "2D story mode active"}</span>
              <button
                type="button"
                onClick={() => {
                  setWebglFailed(false);
                  setContextLost(false);
                  setReady(false);
                  setCanvasKey((k) => k + 1);
                }}
                className="rounded-lg border border-[#24201E] bg-[#F4B942] px-2 py-0.5 text-[10px] font-extrabold uppercase hover:bg-[#D93828] hover:text-[#FFF1D0]"
              >
                Retry 3D
              </button>
            </div>
          </div>
        )}

        {/* Loading pill */}
        <div
          role="status"
          aria-hidden={ready}
          className={`pointer-events-none absolute bottom-5 left-5 z-20 flex items-center gap-3 rounded-2xl border-2 border-[var(--charcoal)] bg-[var(--paper)] py-2 pl-2 pr-4 text-[var(--charcoal)] shadow-[4px_4px_0_0_var(--charcoal)] transition-[opacity,transform] duration-700 sm:bottom-7 sm:left-1/2 sm:-translate-x-1/2 ${
            ready ? "translate-y-3 opacity-0" : "translate-y-0 opacity-100"
          }`}
        >
          <span className="relative grid h-8 w-8 shrink-0 place-items-center">
            <span className="absolute inset-0 rounded-full border-2 border-[var(--charcoal)]/20" />
            <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-[var(--vermilion)]" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[9px] font-extrabold tracking-widest text-[var(--vermilion)] uppercase">
              Opening the bazaar
            </span>
            <span className="mt-0.5 text-xs font-bold">Loading 3D street…</span>
          </span>
        </div>

        {/* Contrast edge scrim kept lighter & warm so daytime street stays vivid */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[54%] bg-gradient-to-t from-[#24201E]/75 via-[#24201E]/22 to-transparent sm:h-[44%]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#24201E]/45 to-transparent" />

        {/* 6 Scroll Chapters — Desi Maximalism Poster Collection */}
        <div
          ref={chaptersRef}
          className="pointer-events-none absolute inset-0 [&_a]:pointer-events-auto [&_button]:pointer-events-auto"
        >
          {/* Ch 1 — Start: Mustard & Vermilion Festival Entrance Poster */}
          <div
            data-chapter={0}
            className="story-chapter pointer-events-none absolute inset-0 flex flex-col justify-end px-4 pb-24 sm:px-10 sm:pb-20 lg:px-16"
            style={{ opacity: 0 }}
          >
            <div className="w-full max-w-[480px] rounded-[8px] border-2 border-[#F4B942]/80 bg-[#24201E]/94 p-5 text-[#FFF1D0] sm:p-6 [container-type:inline-size]">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#24201E] bg-[#F4B942] px-2.5 py-0.5 text-[10px] font-extrabold tracking-widest text-[#24201E] uppercase">
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#D93828]" />
                  {EVENT_META.date} · {EVENT_META.finaleDate}
                </span>
                <span className="rounded-[4px] border border-[#FFF1D0]/30 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#FFF1D0]/85 uppercase">
                  {EVENT_META.hours}-Hour Sprint
                </span>
              </div>

              <h1 className="mt-3 font-display text-[clamp(34px,16cqw,82px)] leading-[0.84] tracking-[0.01em] text-[#FFF1D0]">
                CODEATHON
                <br />
                <span className="text-[#F4B942]">&apos;27</span>
              </h1>

              <p className="mt-3 text-sm font-medium leading-relaxed text-[#FFF1D0]/90 sm:text-base">
                Meet <span className="font-extrabold text-[#F4B942]">Arjun</span>.
                Every relay begins with one bold idea and a street full of builders.
                Tap anywhere to jump.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <a
                  href={EVENT_META.registerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-chunky bg-[#F4B942] text-[#24201E] hover:bg-[#D93828] hover:text-[#FFF1D0]"
                >
                  {EVENT_META.registerLabel} ↗
                </a>
                <a
                  href={EVENT_META.ticketUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-chunky bg-[#D93828] text-[#FFF1D0] hover:bg-[#F4B942] hover:text-[#24201E]"
                >
                  {EVENT_META.ticketLabel} ↗
                </a>
                <TransitionLink
                  href={EVENT_META.guidelinesUrl}
                  className="btn-ghost border-[#F4B942] text-[#F4B942] hover:bg-[#F4B942] hover:text-[#24201E]"
                >
                  {EVENT_META.guidelinesLabel} →
                </TransitionLink>
                <button
                  type="button"
                  onClick={() => jumpToChapter(1)}
                  className="btn-ghost border-[#FFF1D0] text-[#FFF1D0] hover:bg-[#FFF1D0] hover:text-[#24201E]"
                >
                  Start the run →
                </button>
              </div>
            </div>
          </div>

          {/* Ch 2 — Ideate: Warm Cream & Rani Pink Chai Stall Menu-Board */}
          <StoryChapter
            n={1}
            label="Round 01 · Online · Jan 2 – Jan 6"
            badgeBg="#E83E8C"
            badgeText="#FFF1D0"
            maxWidthClass="max-w-[470px]"
          >
            <div className="mt-3 overflow-hidden rounded-[20px] border-[2.5px] border-[#24201E] bg-[#FFF8E7] text-[#24201E] shadow-[6px_6px_0_0_#24201E]">
              <div className="flex items-center justify-between border-b-2 border-[#24201E] bg-[#E83E8C] px-4 py-1.5 text-[10px] font-extrabold tracking-widest text-[#FFF1D0] uppercase">
                <span>Chai Corner Menu · Meera Joins</span>
                <span>Teams of {EVENT_META.teamSize}</span>
              </div>
              <div className="p-4 sm:p-5">
                <h2 className="font-display text-[clamp(32px,4.5vw,56px)] leading-[0.88] text-[#24201E]">
                  Ideas rise from{" "}
                  <span className="text-[#D93828]">every campus</span>.
                </h2>
                <p className="mt-2.5 text-sm font-semibold leading-relaxed text-[#554C47] sm:text-[15px]">
                  Submit your PDF pitch deck (repo optional) in teams of 4 to 6
                  (1 leader + 3 to 5 members). Every idea pushes the sprint forward.
                </p>
              </div>
            </div>
          </StoryChapter>

          {/* Ch 3 — Tracks: Peacock Teal & Mustard Marketplace Signage */}
          <StoryChapter
            n={2}
            label="Four domains · CODEATHON'27"
            badgeBg="#087E83"
            badgeText="#FFF1D0"
            maxWidthClass="max-w-[560px]"
          >
            <div className="mt-3 rounded-[20px] border-[2.5px] border-[#24201E] bg-[#087E83]/95 p-4 text-[#FFF1D0] shadow-[6px_6px_0_0_#24201E] sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-[clamp(32px,4.4vw,54px)] leading-[0.88]">
                  Pick your <span className="text-[#F4B942]">lane.</span>
                </h2>
                <span className="text-[10px] font-extrabold tracking-widest text-[#F4B942] uppercase">
                  Marketplace · Karthik Joins
                </span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="flex items-center gap-2 rounded-xl border-2 border-[#24201E] bg-[#FFF8E7] px-3 py-2 text-[#24201E]">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#D93828]" />
                  <span className="text-xs font-extrabold leading-tight">
                    AI &amp; Intelligent Automation
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border-2 border-[#24201E] bg-[#FFF8E7] px-3 py-2 text-[#24201E]">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#2B5B84]" />
                  <span className="text-xs font-extrabold leading-tight">
                    Blockchain, Cybersecurity &amp; FinTech
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border-2 border-[#24201E] bg-[#FFF8E7] px-3 py-2 text-[#24201E]">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#087E83]" />
                  <span className="text-xs font-extrabold leading-tight">
                    Smart Solutions &amp; Sustainable Tech
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border-2 border-[#24201E] bg-[#F4B942] px-3 py-2 text-[#24201E]">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#24201E]" />
                  <span className="text-xs font-extrabold leading-tight">
                    Open Innovation
                  </span>
                </div>
              </div>
            </div>
          </StoryChapter>

          {/* Ch 4 — Handoff: Vermilion & Cream Festival Poster + 5 Streetwear Squad Cards */}
          <StoryChapter
            n={3}
            label="Finale Lineup · Jan 19"
            align="right"
            badgeBg="#D93828"
            badgeText="#FFF1D0"
            maxWidthClass="max-w-[590px]"
          >
            <div className="mt-3 rounded-[20px] border-[2.5px] border-[#24201E] bg-[#FFF1D0]/95 p-4 text-[#24201E] shadow-[6px_6px_0_0_#24201E] sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-[clamp(30px,4.2vw,52px)] leading-[0.88]">
                  Shortlisted teams keep their{" "}
                  <span className="text-[#D93828]">spark.</span>
                </h2>
              </div>
              <p className="mt-2 text-xs font-semibold leading-relaxed text-[#554C47] sm:text-sm">
                Evaluated Round 01 squads advance to the live finale. Nobody builds
                this alone: squads of 4 to 6 (1 leader + 3 to 5 members).
              </p>

              {/* Collectible Streetwear Character Cards (5 accepted characters) */}
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {DESI_SQUAD_CARDS.map((card) => (
                  <div
                    key={card.name}
                    className="flex flex-col justify-between overflow-hidden rounded-xl border-2 border-[#24201E] bg-[#FFF8E7] shadow-[2.5px_2.5px_0_0_#24201E]"
                  >
                    <div
                      className="flex items-center justify-between border-b-2 border-[#24201E] px-2 py-1"
                      style={{ background: card.color, color: card.ink }}
                    >
                      <span className="font-display text-sm leading-none">
                        {card.name}
                      </span>
                      <SquadCrestIcon motif={card.motif} />
                    </div>
                    <div className="p-2">
                      <div className="text-[9px] font-extrabold tracking-wider text-[#D93828] uppercase">
                        {card.role}
                      </div>
                      <div className="mt-0.5 text-[10px] font-medium leading-tight text-[#554C47]">
                        {card.trait}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </StoryChapter>

          {/* Ch 5 — Sprint: Charcoal & Mustard Retro Cinema Marquee */}
          <StoryChapter
            n={4}
            label="Round 02 · On Site · Jan 28"
            badgeBg="#24201E"
            badgeText="#F4B942"
            maxWidthClass="max-w-[490px]"
          >
            <div className="mt-3 rounded-[20px] border-[3px] border-[#F4B942] bg-[#24201E]/95 p-4 text-[#FFF1D0] shadow-[6px_6px_0_0_#E83E8C] sm:p-5">
              <div className="flex items-end gap-3 border-b-2 border-dashed border-[#F4B942]/45 pb-3">
                <span
                  ref={timerRef}
                  className="font-display text-[clamp(56px,9vw,112px)] leading-[0.76] text-[#F4B942]"
                >
                  00
                </span>
                <span className="pb-1 text-xs font-extrabold tracking-widest text-[#E83E8C] uppercase">
                  / {EVENT_META.hours} hours · Cinema Square
                </span>
              </div>
              <h2 className="mt-3 font-display text-[clamp(28px,3.6vw,44px)] leading-[0.9] text-[#FFF1D0]">
                The final sprint at {EVENT_META.venue}.
              </h2>
              <p className="mt-2 text-xs font-medium leading-relaxed text-[#FFF1D0]/85 sm:text-sm">
                Build and demo a working prototype across the {EVENT_META.hours}-hour
                on-site sprint.
              </p>
            </div>
          </StoryChapter>

          {/* Ch 6 — Finish: Mustard, Vermilion & Peacock Teal Grand Finale Poster */}
          <StoryChapter
            n={5}
            label="Finish line · #CODEATHON27"
            badgeBg="#F4B942"
            badgeText="#24201E"
            maxWidthClass="max-w-[475px]"
          >
            <div className="mt-3 rounded-[22px] border-[2.5px] border-[#24201E] bg-[#FFF8E7]/95 p-5 text-[#24201E] shadow-[6px_6px_0_0_#087E83]">
              <h2 className="font-display text-[clamp(42px,6vw,78px)] leading-[0.84]">
                Your turn to{" "}
                <span className="text-[#D93828]">build &amp; launch.</span>
              </h2>
              <p className="mt-2.5 text-sm font-semibold leading-relaxed text-[#554C47]">
                Round 01 runs {EVENT_META.date}, followed by the{" "}
                {EVENT_META.finaleDate} sprint at {EVENT_META.venue}.{" "}
                <span className="font-extrabold text-[#D93828]">
                  {EVENT_META.eligibilityRule} {EVENT_META.thiranPassRule}
                </span>
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <a
                  href={EVENT_META.registerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-chunky bg-[#F4B942] text-[#24201E]"
                >
                  {EVENT_META.registerLabel} ↗
                </a>
                <a
                  href={EVENT_META.ticketUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-chunky bg-[#D93828] text-[#FFF1D0]"
                >
                  {EVENT_META.ticketLabel} ↗
                </a>
                <TransitionLink
                  href={EVENT_META.guidelinesUrl}
                  className="btn-ghost border-[#24201E] bg-[#087E83] text-[#FFF1D0] hover:bg-[#24201E]"
                >
                  {EVENT_META.guidelinesLabel} →
                </TransitionLink>
              </div>
            </div>
          </StoryChapter>
        </div>

        {/* Desktop chapter dots */}
        <div
          ref={dotsRef}
          className="absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col items-center sm:flex lg:right-8"
        >
          <div className="relative flex flex-col items-center gap-6 rounded-full border-2 border-[#24201E] bg-[#24201E]/85 px-2 py-3 shadow-[3px_3px_0_0_rgba(0,0,0,0.4)]">
            <span className="absolute inset-y-3 left-1/2 w-0.5 -translate-x-1/2 bg-[#FFF1D0]/20" />
            <span
              data-fill
              className="absolute inset-y-3 left-1/2 w-0.5 origin-top -translate-x-1/2 bg-[#F4B942]"
              style={{ transform: "scaleY(0)" }}
            />
            {CHAPTERS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                data-dot
                onClick={() => jumpToChapter(idx)}
                aria-label={`Go to chapter: ${ch.name}`}
                className="group relative z-10 grid h-3.5 w-3.5 place-items-center rounded-full border-2 border-[#FFF1D0] bg-[#24201E] transition-colors data-[on]:border-[#24201E] data-[on]:bg-[#F4B942]"
              >
                <span className="pointer-events-none absolute right-7 whitespace-nowrap rounded-lg border-2 border-[#24201E] bg-[#F4B942] px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-[#24201E] uppercase opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {ch.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Scroll hint pill */}
        <button
          type="button"
          onClick={() => jumpToChapter(1)}
          tabIndex={hintState === "show" || hintState === "nudge" ? 0 : -1}
          aria-hidden={hintState !== "show" && hintState !== "nudge"}
          className={`absolute bottom-5 left-4 z-20 flex items-center gap-3 rounded-2xl border-2 border-[#24201E] bg-[#FFF8E7] py-1.5 pl-1.5 pr-4 text-left text-[#24201E] shadow-[4px_4px_0_0_#24201E] transition-[opacity,transform] duration-700 sm:bottom-7 sm:left-1/2 sm:-translate-x-1/2 ${
            hintState === "show" || hintState === "nudge"
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-3 opacity-0"
          } ${hintState === "nudge" ? "is-nudge" : ""}`}
        >
          <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-[#24201E] bg-[#F4B942] text-[#24201E]">
            <span className="hint-ring absolute inset-0 rounded-xl border-2 border-[#D93828]" />
            {coarsePointer ? (
              <svg
                viewBox="0 0 16 16"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 9.5 8 5.5l4 4" />
              </svg>
            ) : (
              <span
                className="relative block h-[18px] w-[12px] rounded-full border-[1.8px] border-current"
                aria-hidden="true"
              >
                <span className="hint-wheel absolute left-1/2 top-[3px] h-[4px] w-[2px] -translate-x-1/2 rounded-full bg-current" />
              </span>
            )}
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[9px] font-extrabold tracking-widest text-[#D93828] uppercase">
              The story starts here
            </span>
            <span className="mt-0.5 text-xs font-extrabold">
              {coarsePointer ? "Swipe up to run" : "Scroll to run"}
            </span>
          </span>
        </button>

        {/* Mobile chapter progress HUD */}
        <div
          ref={mobileHudRef}
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-5 left-4 flex items-center gap-2.5 rounded-full border-2 border-[#24201E] bg-[#24201E]/90 px-3 py-1.5 transition-opacity duration-700 sm:hidden ${
            hintState === "done" ? "opacity-100" : "opacity-0"
          }`}
        >
          <span className="text-[10px] font-extrabold tracking-wider text-[#FFF1D0] uppercase">
            <span data-num className="text-[#F4B942]">
              01
            </span>
            <span className="text-[#FFF1D0]/45"> / 06 · </span>
            <span data-name>Start</span>
          </span>
          <span className="relative h-1 w-12 overflow-hidden rounded-full bg-[#FFF1D0]/20">
            <span
              data-fill
              className="absolute inset-0 origin-left bg-[#F4B942]"
              style={{ transform: "scaleX(0)" }}
            />
          </span>
        </div>

        {/* Sound toggle & 3D asset attribution (CC-BY) */}
        <div
          className={`absolute bottom-5 right-4 flex items-center gap-2 transition-opacity duration-500 sm:bottom-6 sm:right-10 sm:opacity-100 lg:right-16 ${
            hintState === "show" || hintState === "nudge"
              ? "pointer-events-none opacity-0 sm:pointer-events-auto"
              : "opacity-100"
          }`}
        >
          <a
            href="https://poly.pizza/u/J-Toastie"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-xl border-2 border-[#24201E] bg-[#24201E]/85 px-2.5 py-1.5 text-[10px] font-bold text-[#FFF1D0]/85 transition-colors hover:text-[#F4B942] sm:inline-block"
            title="Chibi Low-Poly Characters by J-Toastie on Poly Pizza (CC BY, customized)"
          >
            Characters: J-Toastie (CC BY)
          </a>
          <a
            href="https://sketchfab.com/3d-models/low-poly-city-street-buildings-asset-pack-d0d44b51423843cba89863812d90f7cd"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-xl border-2 border-[#24201E] bg-[#24201E]/85 px-2.5 py-1.5 text-[10px] font-bold text-[#FFF1D0]/85 transition-colors hover:text-[#F4B942] sm:inline-block"
            title="Low-Poly City Street Buildings Asset Pack by treasureimpact (CC BY 4.0)"
          >
            Buildings: treasureimpact (CC BY 4.0)
          </a>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundOn}
            className="flex min-h-[38px] items-center gap-2 rounded-xl border-2 border-[#24201E] bg-[#FFF8E7] px-3.5 py-1.5 text-[11px] font-extrabold tracking-wider text-[#24201E] uppercase shadow-[3px_3px_0_0_#24201E] transition-transform hover:-translate-y-0.5 hover:bg-[#F4B942]"
          >
            <span className="flex h-3 items-end gap-[2px]">
              {[0, 1, 2, 3].map((bar) => (
                <span
                  key={bar}
                  className="w-[2px] rounded-full bg-current"
                  style={{
                    height: soundOn ? undefined : 3,
                    animation: soundOn
                      ? `eqPulse 0.9s ease-in-out ${0.15 * bar}s infinite`
                      : "none",
                  }}
                />
              ))}
            </span>
            Sound {soundOn ? "on" : "off"}
          </button>
        </div>
      </div>
    </section>
  );
}
