"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function CustomCursor() {
  const badgeRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (
      !window.matchMedia("(pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const badge = badgeRef.current;
    const label = labelRef.current;
    if (!badge || !label) return;

    document.documentElement.classList.add("has-cursor");
    gsap.set(badge, { xPercent: 0, yPercent: -50, autoAlpha: 0 });
    gsap.set(label, { autoAlpha: 0, x: -6 });

    let shown = false;
    const moveBadgeX = gsap.quickTo(badge, "x", { duration: 0.1, ease: "power3" });
    const moveBadgeY = gsap.quickTo(badge, "y", { duration: 0.1, ease: "power3" });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!shown) {
        shown = true;
        gsap.set(badge, { x: e.clientX - 14, y: e.clientY });
        gsap.to(badge, { autoAlpha: 1, duration: 0.2 });
      }
      moveBadgeX(e.clientX - 14);
      moveBadgeY(e.clientY);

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
      gsap.to(badge, { autoAlpha: 0, duration: 0.2 });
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
    <div
      ref={badgeRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[180] flex items-center gap-2"
    >
      <span className="grid h-7 w-7 place-items-center rounded-full border-2 border-[var(--charcoal)] bg-[var(--mustard)] text-[10px] font-black text-[var(--charcoal)] shadow-[2px_2px_0_0_var(--charcoal)]">
        &apos;27
      </span>
      <span
        ref={labelRef}
        className="rounded-full border-2 border-[var(--charcoal)] bg-[var(--paper)] px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-[var(--charcoal)] uppercase shadow-[2px_2px_0_0_var(--charcoal)]"
      />
    </div>
  );
}
