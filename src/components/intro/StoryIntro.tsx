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
import { disposeSharedTrackResources } from "./RelayTrack";
import { disposeStreetTextures } from "./textures/proceduralTextures";
import { disposeStreetGeometries } from "./street/streetGeometry";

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

const SQUAD_CARDS = [
  { name: "Spark", role: "The opener", note: "Lights the idea", color: "#5AA7A7" },
  { name: "Relay", role: "The anchor", note: "Carries it home", color: "#F5B000" },
  { name: "Byte", role: "The builder", note: "Builds through the sprint", color: "#C2264F" },
  { name: "Aura", role: "The designer", note: "Crafts the finish", color: "#F2B8C6" },
];

function StoryChapter({
  n,
  label,
  align = "left",
  children,
}: {
  n: number;
  label: string;
  align?: "left" | "right";
  children: ReactNode;
}) {
  return (
    <div
      data-chapter={n}
      className={`story-chapter pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-20 sm:px-10 sm:pb-16 lg:px-16 ${
        align === "right" ? "lg:flex lg:justify-end" : ""
      }`}
      style={{ opacity: 0, visibility: "hidden" }}
    >
      <div className="max-w-[560px]">
        <div className="label flex items-center gap-3 text-[var(--cream)]/70">
          <span className="text-[var(--sun)]">{String(n).padStart(2, "0")}</span>
          <span className="h-px w-10 bg-[var(--cream)]/40" />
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
    window.addEventListener("resize", syncScroll);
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
      disposeSharedTrackResources();
      disposeStreetTextures();
      disposeStreetGeometries();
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
          className="absolute inset-0 transition-opacity duration-[1200ms]"
          style={{ opacity: ready ? 1 : 0 }}
          onClick={() => {
            storyState.jumpAt = performance.now() / 1000;
          }}
        >
          {!webglFailed && (
            <WebGLErrorBoundary
              onFail={() => {
                setWebglFailed(true);
                setReady(true);
              }}
            >
              <StoryCanvas active={active} onReady={() => setReady(true)} />
            </WebGLErrorBoundary>
          )}
        </div>

        {/* Loading pill */}
        <div
          role="status"
          aria-hidden={ready}
          className={`pointer-events-none absolute bottom-5 left-5 z-20 flex items-center gap-3 rounded-full border border-[var(--cream)]/20 bg-[#0b0618]/65 py-1.5 pl-1.5 pr-4 text-[var(--cream)] backdrop-blur-md transition-[opacity,transform] duration-700 sm:bottom-7 sm:left-1/2 sm:-translate-x-1/2 ${
            ready ? "translate-y-3 opacity-0" : "translate-y-0 opacity-100"
          }`}
        >
          <span className="relative grid h-9 w-9 shrink-0 place-items-center">
            <span className="absolute inset-0 rounded-full border-2 border-[var(--cream)]/15" />
            <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-[var(--sun)]" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="label text-[9px] text-[var(--cream)]/55">
              Loading the 3D world
            </span>
            <span className="mt-0.5 text-sm font-semibold">Building the track…</span>
          </span>
        </div>

        {/* Contrast vignettes */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[72%] bg-gradient-to-t from-[#07030f]/85 via-[#07030f]/30 to-transparent sm:h-[55%]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#07030f]/60 to-transparent" />

        {/* 6 Scroll Chapters */}
        <div
          ref={chaptersRef}
          className="pointer-events-none absolute inset-0 [&_a]:pointer-events-auto [&_button]:pointer-events-auto"
        >
          <div
            data-chapter={0}
            className="story-chapter pointer-events-none absolute inset-0 flex flex-col justify-end px-5 pb-24 sm:px-10 sm:pb-20 lg:px-16"
            style={{ opacity: 0 }}
          >
            <h1 className="font-display text-[clamp(48px,8.2vw,140px)] leading-[0.86] tracking-[-0.04em]">
              CODEATHON
              <br />
              <span className="text-[var(--sun)]">&apos;27</span>
            </h1>
            <p className="mt-6 max-w-md text-base text-[var(--cream)]/75 sm:text-lg">
              Meet <span className="font-bold text-[#7fd6d6]">Spark</span>. Every relay
              starts with one runner and one bold idea. Tap anywhere to jump.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={EVENT_META.registerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-chunky border-[var(--sun)] bg-[var(--sun)] text-[var(--ink)]"
              >
                {EVENT_META.registerLabel} ↗
              </a>
              <button
                type="button"
                onClick={() => jumpToChapter(1)}
                className="btn-ghost text-[var(--cream)]"
              >
                Start the run →
              </button>
            </div>
          </div>

          <StoryChapter n={1} label="Round 01 · Online · Jan 2 – Jan 6">
            <h2 className="mt-5 font-display text-[clamp(28px,5vw,76px)] leading-[0.95] tracking-[-0.03em]">
              Ideas rise from <span className="text-[var(--sun)]">every campus</span>.
            </h2>
            <p className="mt-4 max-w-md text-sm text-[var(--cream)]/75 sm:mt-5 sm:text-base">
              Submit your PDF pitch deck (repo optional) in teams of up to 5. Every
              idea pushes the sprint forward.
            </p>
          </StoryChapter>

          <StoryChapter n={2} label="Four domains · CODEATHON'27">
            <h2 className="mt-5 font-display text-[clamp(28px,5vw,76px)] leading-[0.95] tracking-[-0.03em]">
              Pick your lane.
            </h2>
            <div className="mt-6 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="story-glass rounded-2xl border border-[var(--cream)]/15 p-3.5 sm:p-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#C2264F]" />
                  <span className="font-display text-sm leading-tight">
                    AI &amp; Intelligent Automation
                  </span>
                </div>
              </div>
              <div className="story-glass rounded-2xl border border-[var(--cream)]/15 p-3.5 sm:p-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#4d7cff]" />
                  <span className="font-display text-sm leading-tight">
                    Blockchain, Cybersecurity &amp; FinTech
                  </span>
                </div>
              </div>
              <div className="story-glass rounded-2xl border border-[var(--cream)]/15 p-3.5 sm:p-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#5AA7A7]" />
                  <span className="font-display text-sm leading-tight">
                    Smart Solutions &amp; Sustainable Tech
                  </span>
                </div>
              </div>
              <div className="story-glass rounded-2xl border border-[var(--cream)]/15 p-3.5 sm:p-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#F5B000]" />
                  <span className="font-display text-sm leading-tight">
                    Open Innovation
                  </span>
                </div>
              </div>
            </div>
          </StoryChapter>

          <StoryChapter n={3} label="Finale Lineup · Jan 19" align="right">
            <h2 className="mt-5 font-display text-[clamp(28px,5vw,76px)] leading-[0.95] tracking-[-0.03em]">
              Shortlisted teams keep their{" "}
              <span className="text-[var(--sun)]">spark</span>.
            </h2>
            <p className="mt-4 max-w-md text-sm text-[var(--cream)]/75 sm:mt-5 sm:text-base">
              Evaluated Round 01 squads advance to the live finale. Nobody builds this alone:
              squads of up to 5.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SQUAD_CARDS.map((card) => (
                <div
                  key={card.name}
                  className="story-glass rounded-xl border border-[var(--cream)]/15 p-2 sm:p-2.5"
                >
                  <span
                    className="block h-1.5 w-6 rounded-full"
                    style={{ background: card.color }}
                  />
                  <div className="mt-2 font-display text-sm">{card.name}</div>
                  <div className="text-[10px] tracking-wider text-[var(--cream)]/55 uppercase">
                    {card.role}
                  </div>
                  <div className="mt-1 hidden text-[11px] text-[var(--cream)]/45 sm:block">
                    {card.note}
                  </div>
                </div>
              ))}
            </div>
          </StoryChapter>

          <StoryChapter n={4} label="Round 02 · On Site · Jan 28">
            <div className="mt-4 flex items-end gap-4">
              <span
                ref={timerRef}
                className="font-display text-[clamp(64px,13vw,200px)] leading-[0.8] tracking-[-0.05em] text-[var(--sun)]"
              >
                00
              </span>
              <span className="label mb-3 text-[var(--cream)]/70">
                / 8
                <br />
                hours
              </span>
            </div>
            <h2 className="mt-4 font-display text-[clamp(28px,3.6vw,54px)] leading-[0.95] tracking-[-0.03em]">
              The final sprint at Sri Eshwar College Of Engineering.
            </h2>
            <p className="mt-4 max-w-md text-sm text-[var(--cream)]/75 sm:mt-5 sm:text-base">
              Build fresh with zero pre-existing code and demo a working prototype across the 8-hour sprint.
            </p>
          </StoryChapter>

          <StoryChapter n={5} label="Finish line · #CODEATHON27">
            <h2 className="mt-5 font-display text-[clamp(44px,7vw,120px)] leading-[0.88] tracking-[-0.04em]">
              Your turn to
              <br />
              <span className="text-[var(--sun)]">build &amp; launch.</span>
            </h2>
            <p className="mt-5 max-w-md text-[var(--cream)]/85">
              Round 01 runs Jan 2 – Jan 6, followed by the Jan 28 sprint at Sri Eshwar
              College Of Engineering.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={EVENT_META.registerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-chunky border-[var(--sun)] bg-[var(--sun)] text-[var(--ink)]"
              >
                {EVENT_META.registerLabel} ↗
              </a>
              <TransitionLink
                href="/event"
                className="btn-ghost text-[var(--cream)]"
              >
                Read the rules →
              </TransitionLink>
            </div>
          </StoryChapter>
        </div>

        {/* Desktop chapter dots */}
        <div
          ref={dotsRef}
          className="absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col items-center sm:flex lg:right-8"
        >
          <div className="relative flex flex-col items-center gap-7 py-1">
            <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[var(--cream)]/15" />
            <span
              data-fill
              className="absolute inset-y-0 left-1/2 w-px origin-top -translate-x-1/2 bg-[var(--sun)]"
              style={{ transform: "scaleY(0)" }}
            />
            {CHAPTERS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                data-dot
                onClick={() => jumpToChapter(idx)}
                aria-label={`Go to chapter: ${ch.name}`}
                className="group relative z-10 grid h-3 w-3 place-items-center rounded-full border border-[var(--cream)]/50 bg-[#0b0618] transition-colors data-[on]:border-[var(--sun)] data-[on]:bg-[var(--sun)]"
              >
                <span className="label pointer-events-none absolute right-6 whitespace-nowrap text-[10px] text-[var(--cream)]/0 transition-colors group-hover:text-[var(--cream)]/80 group-focus-visible:text-[var(--cream)]/80">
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
          className={`absolute bottom-5 left-5 z-20 flex items-center gap-3 rounded-full border border-[var(--cream)]/20 bg-[#0b0618]/65 py-1.5 pl-1.5 pr-4 text-left text-[var(--cream)] shadow-[0_10px_40px_-12px_rgba(245,176,0,0.45)] backdrop-blur-md transition-[opacity,transform] duration-700 sm:bottom-7 sm:left-1/2 sm:-translate-x-1/2 ${
            hintState === "show" || hintState === "nudge"
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-3 opacity-0"
          } ${hintState === "nudge" ? "is-nudge" : ""}`}
        >
          <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--sun)] text-[var(--ink)]">
            <span className="hint-ring absolute inset-0 rounded-full border border-[var(--sun)]" />
            {coarsePointer ? (
              <svg
                viewBox="0 0 16 16"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 9.5 8 5.5l4 4" />
              </svg>
            ) : (
              <span
                className="relative block h-[18px] w-[12px] rounded-full border-[1.5px] border-current"
                aria-hidden="true"
              >
                <span className="hint-wheel absolute left-1/2 top-[3px] h-[4px] w-[2px] -translate-x-1/2 rounded-full bg-current" />
              </span>
            )}
          </span>
          <span className="flex flex-col leading-tight">
            <span className="label text-[9px] text-[var(--cream)]/55">
              The story starts here
            </span>
            <span className="mt-0.5 text-sm font-semibold">
              {coarsePointer ? "Swipe up to run" : "Scroll to run"}
            </span>
          </span>
        </button>

        {/* Mobile chapter progress HUD */}
        <div
          ref={mobileHudRef}
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-6 left-5 flex items-center gap-3 transition-opacity duration-700 sm:hidden ${
            hintState === "done" ? "opacity-100" : "opacity-0"
          }`}
        >
          <span className="label text-[10px] text-[var(--cream)]/80">
            <span data-num className="text-[var(--sun)]">
              01
            </span>
            <span className="text-[var(--cream)]/35"> / 06 · </span>
            <span data-name>Start</span>
          </span>
          <span className="relative h-px w-14 overflow-hidden bg-[var(--cream)]/20">
            <span
              data-fill
              className="absolute inset-0 origin-left bg-[var(--sun)]"
              style={{ transform: "scaleX(0)" }}
            />
          </span>
        </div>

        {/* Sound toggle & 3D asset attribution (CC-BY-4.0) */}
        <div
          className={`absolute bottom-6 right-5 flex items-center gap-3 transition-opacity duration-500 sm:right-10 sm:opacity-100 lg:right-16 ${
            hintState === "show" || hintState === "nudge"
              ? "pointer-events-none opacity-0 sm:pointer-events-auto"
              : "opacity-100"
          }`}
        >
          <a
            href="https://poly.pizza/u/J-Toastie"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-full border border-[var(--cream)]/15 bg-[#0b0618]/45 px-2.5 py-1 text-[10px] text-[var(--cream)]/60 backdrop-blur transition-colors hover:text-[var(--cream)] sm:inline-block"
            title="Chibi Low-Poly Characters by J-Toastie on Poly Pizza (CC BY, customized)"
          >
            Characters: J-Toastie (CC BY)
          </a>
          <a
            href="https://sketchfab.com/3d-models/low-poly-city-street-buildings-asset-pack-d0d44b51423843cba89863812d90f7cd"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-full border border-[var(--cream)]/15 bg-[#0b0618]/45 px-2.5 py-1 text-[10px] text-[var(--cream)]/60 backdrop-blur transition-colors hover:text-[var(--cream)] sm:inline-block"
            title="Low-Poly City Street Buildings Asset Pack by treasureimpact (CC BY 4.0)"
          >
            Buildings: treasureimpact (CC BY 4.0)
          </a>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundOn}
            className="label flex items-center gap-2 rounded-full border border-[var(--cream)]/25 bg-[var(--cream)]/5 px-3.5 py-2 text-[var(--cream)]/80 backdrop-blur transition-colors hover:bg-[var(--cream)]/15"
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
