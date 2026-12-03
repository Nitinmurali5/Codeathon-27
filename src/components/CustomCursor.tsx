"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (
      !window.matchMedia("(pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const dot = dotRef.current;
    const badge = badgeRef.current;
    const label = labelRef.current;
    if (!dot || !badge || !label) return;

    document.documentElement.classList.add("has-cursor");
    gsap.set(dot, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
    gsap.set(badge, { autoAlpha: 0 });
    gsap.set(label, { autoAlpha: 0, x: -6 });

    let shown = false;
    const moveDotX = gsap.quickTo(dot, "x", { duration: 0.06, ease: "power3" });
    const moveDotY = gsap.quickTo(dot, "y", { duration: 0.06, ease: "power3" });
    const moveBadgeX = gsap.quickTo(badge, "x", { duration: 0.36, ease: "power3" });
    const moveBadgeY = gsap.quickTo(badge, "y", { duration: 0.36, ease: "power3" });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!shown) {
        shown = true;
        gsap.set(dot, { x: e.clientX, y: e.clientY });
        gsap.set(badge, { x: e.clientX + 16, y: e.clientY + 16 });
        gsap.to([dot, badge], { autoAlpha: 1, duration: 0.2 });
      }
      moveDotX(e.clientX);
      moveDotY(e.clientY);
      moveBadgeX(e.clientX + 16);
      moveBadgeY(e.clientY + 16);

      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-cursor]"
      );
      const text = target?.dataset.cursor;
      if (text) {
        label.textContent = text;
        gsap.to(label, { autoAlpha: 1, x: 0, duration: 0.2 });
      } else {
        gsap.to(label, { autoAlpha: 0, x: -6, duration: 0.15 });
      }
    };

    const onLeave = () => {
      shown = false;
      gsap.to([dot, badge], { autoAlpha: 0, duration: 0.2 });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[180] h-3.5 w-3.5 rounded-full border-2 border-[var(--ink)] bg-[var(--sun)] shadow-sm"
      />
      <div
        ref={badgeRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[179] flex items-center gap-1.5"
      >
        <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-[var(--ink)] bg-[var(--teal)] font-mono text-[9px] font-bold text-[var(--ink)] shadow-[0_2px_0_0_var(--ink)]">
          2.7
        </span>
        <span
          ref={labelRef}
          className="rounded-full border border-[var(--ink)] bg-[var(--paper)] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[var(--ink)] uppercase shadow-sm"
        />
      </div>
    </>
  );
}
