"use client";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { EVENT_META } from "@/lib/eventData";

function FlipWord({
  text,
  portal = false,
}: {
  text: string;
  portal?: boolean;
}) {
  return (
    <span className="flex font-display leading-[0.9]" aria-hidden="true">
      {Array.from(text).map((char, idx) => (
        <span
          key={`${char}-${idx}`}
          className="lc relative inline-block [perspective:6em]"
          {...(portal && char === "O" && idx === 1 ? { "data-portal": "" } : {})}
        >
          <span className="lc-inner inline-block [transform-style:preserve-3d]">
            {char === " " ? "\u00A0" : char}
          </span>
        </span>
      ))}
    </span>
  );
}

function dispatchIntroDone() {
  (window as unknown as { __c27IntroDone?: boolean }).__c27IntroDone = true;
  window.dispatchEvent(new Event("c27:intro-done"));
}

export default function SplashIntro() {
  const rootRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const html = document.documentElement;
    html.style.overflow = "hidden";

    const seen = sessionStorage.getItem("c27-intro") === "1";
    const force = new URLSearchParams(window.location.search).has("intro");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const finish = () => {
      html.style.overflow = "";
      sessionStorage.setItem("c27-intro", "1");
      setDone(true);
    };

    if ((seen && !force) || reduced) {
      const quick = gsap.timeline({ onComplete: finish });
      gsap.set(el.querySelectorAll(".intro-content"), { autoAlpha: 0 });
      quick.add(dispatchIntroDone, 0.04).to(
        el,
        {
          autoAlpha: 0,
          duration: reduced ? 0.01 : 0.45,
          ease: "power2.out",
        },
        0.08
      );
      return () => {
        quick.kill();
        html.style.overflow = "";
      };
    }

    const ctx = gsap.context(() => {
      const counter = { v: 0 };
      const letters = el.querySelectorAll(".lc");
      const inners = el.querySelectorAll(".lc-inner");

      gsap.set(letters, { y: "-2.2em", opacity: 0 });
      gsap.set(inners, { rotationX: 360 });
      gsap.set(".stamp", { scale: 4, rotate: -40, opacity: 0 });
      gsap.set(".tagline-char", { opacity: 0, y: 12 });
      gsap.set(".grid-line-h", { scaleX: 0 });
      gsap.set(".grid-line-v", { scaleY: 0 });
      gsap.set(".spark-dot", { scale: 0 });
      gsap.set(".peek", { yPercent: 110 });

      const tl = gsap.timeline({
        defaults: { ease: "expo.out" },
        onComplete: finish,
      });

      tl.to(".grid-line-h", {
        scaleX: 1,
        duration: 1.0,
        stagger: 0.035,
        ease: "power3.inOut",
      }, 0)
        .to(
          ".grid-line-v",
          {
            scaleY: 1,
            duration: 1.0,
            stagger: 0.035,
            ease: "power3.inOut",
          },
          0.08
        )
        .to(
          counter,
          {
            v: 100,
            duration: 2.5,
            ease: "power2.inOut",
            onUpdate: () => {
              if (countRef.current) {
                countRef.current.textContent = String(Math.round(counter.v)).padStart(
                  3,
                  "0"
                );
              }
            },
          },
          0.18
        )
        .to(".bar-fill", { scaleX: 1, duration: 2.5, ease: "power2.inOut" }, 0.18)
        .to(
          ".runner-dot",
          { left: "100%", xPercent: -100, duration: 2.5, ease: "power2.inOut" },
          0.18
        )
        .to(
          letters,
          {
            y: 0,
            opacity: 1,
            duration: 0.95,
            ease: "bounce.out",
            stagger: { each: 0.06, from: "random" },
          },
          0.5
        )
        .to(
          inners,
          {
            rotationX: 0,
            duration: 1.1,
            ease: "power3.out",
            stagger: { each: 0.06, from: "random" },
          },
          0.5
        )
        .to(
          ".stamp",
          { scale: 1, rotate: -10, opacity: 1, duration: 0.42, ease: "power4.in" },
          1.75
        )
        .to(
          ".wordmark",
          { x: 7, yoyo: true, repeat: 5, duration: 0.04, ease: "none" },
          2.15
        )
        .to(
          ".spark-dot",
          { scale: 1, duration: 0.45, stagger: 0.03, ease: "back.out(3)" },
          2.15
        )
        .to(".spark-dot", { opacity: 0, scale: 1.6, duration: 0.35 }, 2.55)
        .to(".peek", { yPercent: 0, duration: 0.75, ease: "back.out(2)" }, 2.1)
        .to(
          ".tagline-char",
          { opacity: 1, y: 0, duration: 0.28, stagger: 0.02, ease: "power2.out" },
          2.3
        )
        .add(() => {
          const portalEl = el.querySelector<HTMLElement>("[data-portal]");
          const stageEl = el.querySelector<HTMLElement>(".intro-stage");
          if (!portalEl || !stageEl) return;
          const rect = portalEl.getBoundingClientRect();
          gsap.set(stageEl, {
            transformOrigin: `${rect.left + rect.width / 2}px ${
              rect.top + rect.height / 2
            }px`,
          });
        }, 3.25)
        .to(
          [".hud", ".stamp", ".peek-wrap"],
          { opacity: 0, duration: 0.28, ease: "power2.in" },
          3.25
        )
        .to(
          ".intro-stage",
          { scale: 38, duration: 1.1, ease: "expo.in" },
          3.3
        )
        .add(dispatchIntroDone, 4.0)
        .to(el, { autoAlpha: 0, duration: 0.4, ease: "power2.out" }, 4.2);
    }, el);

    return () => {
      ctx.revert();
      html.style.overflow = "";
    };
  }, []);

  if (done) return null;

  const tagline = "CODE BOLD · BUILD IN 8 HOURS";

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label={`Loading ${EVENT_META.name}`}
      className="fixed inset-0 z-[200] overflow-hidden bg-[var(--cream)] text-[var(--ink)]"
    >
      <div className="intro-stage intro-content absolute inset-0 will-change-transform">
        {/* Background drafting grid */}
        <div className="hud absolute inset-0">
          {Array.from({ length: 16 }).map((_, i) => (
            <span
              key={`h-${i}`}
              className="grid-line-h absolute left-0 right-0 h-px origin-left bg-[rgba(21,6,11,0.09)]"
              style={{ top: `${(i + 1) * 6.25}%` }}
            />
          ))}
          {Array.from({ length: 24 }).map((_, i) => (
            <span
              key={`v-${i}`}
              className="grid-line-v absolute top-0 bottom-0 w-px origin-top bg-[rgba(21,6,11,0.09)]"
              style={{ left: `${(i + 1) * 4.1667}%` }}
            />
          ))}
          <div className="label absolute left-5 top-5 max-w-[66%] text-[10px] leading-tight text-[var(--ink)]/80 sm:left-8 sm:top-7 sm:text-[11px]">
            {EVENT_META.organizer} · {EVENT_META.venue}
          </div>
          <div className="label absolute right-5 top-5 text-[var(--ink)]/70 sm:right-8 sm:top-7">
            Edition {EVENT_META.edition}
          </div>
        </div>

        {/* Center Wordmark */}
        <div className="absolute inset-0 flex items-center justify-center px-5 pb-20">
          <div className="flex flex-col items-center">
            <div className="wordmark relative">
              <div className="peek-wrap pointer-events-none absolute bottom-full left-[8%] h-14 overflow-hidden sm:h-20">
                <div className="peek flex items-center gap-2 rounded-t-2xl border-2 border-b-0 border-[var(--ink)] bg-[var(--teal)] px-3 py-1.5 text-[var(--ink)]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--ink)]" />
                  <span className="font-mono text-[10px] font-bold uppercase">
                    Ready to run
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-center text-[clamp(36px,9vw,120px)] text-[var(--ink)]">
                <FlipWord text="CODEATHON" portal />
                <div className="relative mt-1 flex items-center gap-4">
                  <span className="text-[clamp(28px,6vw,84px)] text-[var(--crimson)]">
                    <FlipWord text="'27" />
                  </span>
                  <span className="stamp inline-block rounded-full border-2 border-[var(--ink)] bg-[var(--sun)] px-3 py-1 font-mono text-[11px] font-bold uppercase text-[var(--ink)] shadow-[0_4px_0_0_var(--ink)] sm:text-xs">
                    {EVENT_META.hashtag}
                  </span>
                </div>
              </div>

              {[
                "left-[-16px] top-[-10px]",
                "right-[-18px] top-[12px]",
                "left-[15%] bottom-[-14px]",
                "right-[12%] bottom-[-10px]",
              ].map((pos, i) => (
                <span
                  key={i}
                  className={`spark-dot absolute ${pos} h-3 w-3 rounded-full bg-[var(--crimson-hot)]`}
                />
              ))}
            </div>

            <p className="mt-6 text-center font-mono text-[10px] tracking-[0.18em] text-[var(--ink)]/70 uppercase sm:text-xs">
              {Array.from(tagline).map((ch, i) => (
                <span key={i} className="tagline-char inline-block">
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
            </p>
          </div>
        </div>

        {/* Bottom Progress HUD */}
        <div className="hud absolute inset-x-0 bottom-7 mx-auto max-w-md px-6">
          <div className="mb-2 flex items-center justify-between font-mono text-[11px] font-bold uppercase">
            <span>Initializing relay</span>
            <span ref={countRef}>000</span>
          </div>
          <div className="relative h-2 w-full overflow-hidden rounded-full border border-[var(--ink)] bg-[var(--paper)]">
            <div className="bar-fill h-full w-full origin-left scale-x-0 bg-[var(--crimson)]" />
            <span className="runner-dot absolute top-1/2 left-0 h-3 w-3 -translate-y-1/2 rounded-full border border-[var(--ink)] bg-[var(--sun)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
