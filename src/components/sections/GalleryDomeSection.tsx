"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "@/components/MotionPrimitives";
import SectionHeading from "@/components/SectionHeading";
import { useLenis } from "@/components/SmoothScrollProvider";
import { EVENT_META, GALLERY_ITEMS, type GalleryItem } from "@/lib/eventData";

function GalleryTileArtwork({ item }: { item: GalleryItem }) {
  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-4 text-[var(--cream)]"
      style={{ background: item.gradient }}
    >
      <svg
        viewBox="0 0 120 120"
        className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 opacity-20"
        aria-hidden="true"
      >
        <circle
          cx="60"
          cy="60"
          r="46"
          fill="none"
          stroke={item.accent}
          strokeWidth="4"
          strokeDasharray="8 6"
        />
        <circle cx="60" cy="60" r="22" fill={item.accent} />
      </svg>

      <div className="flex items-center justify-between">
        <span
          className="label rounded-full px-2.5 py-0.5 text-[9px]"
          style={{ background: item.accent, color: "#15060B" }}
        >
          {item.tag}
        </span>
        <span className="font-mono text-[10px] opacity-60">
          {EVENT_META.name}
        </span>
      </div>

      <div className="mt-auto pt-4">
        <span className="block font-display text-xs leading-snug tracking-tight sm:text-sm">
          {item.caption}
        </span>
      </div>
    </div>
  );
}

export default function GalleryDomeSection({
  id = "gallery",
}: {
  id?: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const domeRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const rot = useRef({ x: -2, y: 0, vx: 0, vy: 0 });
  const [radius, setRadius] = useState(720);
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const lenis = useLenis();

  const tileW = Math.min(290, (2 * Math.PI * radius) / 12 - 36);
  const tileH = tileW * 0.68;
  const rowAngle = ((tileH + 44) / radius) * (180 / Math.PI);

  const tiles = useMemo(() => {
    const out: { item: GalleryItem; ry: number; rx: number; key: string }[] =
      [];
    let idx = 0;
    for (let row = 0; row < 3; row++) {
      const rx = (row - 1) * rowAngle;
      for (let col = 0; col < 12; col++) {
        const stagger = row % 2 ? 15 : 0;
        out.push({
          item: GALLERY_ITEMS[idx % GALLERY_ITEMS.length],
          ry: (360 * col) / 12 + stagger,
          rx,
          key: `${row}-${col}`,
        });
        idx++;
      }
    }
    return out;
  }, [rowAngle]);

  useEffect(() => {
    const updateRadius = () => {
      setRadius(Math.max(560, Math.min(900, window.innerWidth * 0.5)));
    };
    updateRadius();
    window.addEventListener("resize", updateRadius);
    return () => window.removeEventListener("resize", updateRadius);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const dome = domeRef.current;
    if (!stage || !dome) return;

    const reduced = prefersReducedMotion();
    let rafId = 0;
    let dragging = false;
    let dragDist = 0;
    let prevX = 0;
    let prevY = 0;
    let visible = false;

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(stage);

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!visible) return;

      const r = rot.current;
      if (!dragging) {
        r.vy *= 0.94;
        r.vx *= 0.9;
        r.y += r.vy + (reduced ? 0 : 0.035);
        r.x += r.vx;
        r.x += (-2 - r.x) * 0.03;
      }
      r.x = Math.max(-6, Math.min(6, r.x));
      dome.style.transform = `translateZ(${radius}px) rotateX(${r.x}deg) rotateY(${r.y}deg)`;

      const children = dome.children;
      for (let i = 0; i < children.length; i++) {
        const el = children[i] as HTMLElement;
        const delta = Math.abs((((tiles[i].ry + r.y) % 360) + 540) % 360 - 180);
        const front = delta < 72;
        if (el.dataset.on !== String(front)) {
          el.dataset.on = String(front);
          el.style.visibility = front ? "visible" : "hidden";
          el.setAttribute("aria-hidden", front ? "false" : "true");
          el.tabIndex = front ? 0 : -1;
        }
      }
    };

    rafId = requestAnimationFrame(tick);

    const onDown = (e: PointerEvent) => {
      dragging = true;
      dragDist = 0;
      prevX = e.clientX;
      prevY = e.clientY;
      stage.setPointerCapture(e.pointerId);
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      dragDist += Math.abs(dx) + Math.abs(dy);
      rot.current.y -= dx * 0.1;
      rot.current.x += dy * 0.04;
      rot.current.vy = -dx * 0.1;
      rot.current.vx = dy * 0.03;
    };

    const onUp = (e: PointerEvent) => {
      dragging = false;
      if (dragDist < 6) {
        const tileEl = document
          .elementFromPoint(e.clientX, e.clientY)
          ?.closest<HTMLElement>("[data-tile]");
        if (tileEl) {
          openerRef.current = tileEl;
          setSelected(tiles[Number(tileEl.dataset.tile)].item);
        }
      }
    };

    const onCancel = () => {
      dragging = false;
    };

    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerup", onUp);
    stage.addEventListener("pointercancel", onCancel);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onCancel);
    };
  }, [radius, tiles]);

  useEffect(() => {
    if (!selected) return;
    lenis?.stop();
    closeBtnRef.current?.focus();
    if (modalRef.current && !prefersReducedMotion()) {
      gsap.fromTo(
        modalRef.current,
        { scale: 0.92, y: 16, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.45, ease: "power3.out" }
      );
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      window.removeEventListener("keydown", onKey);
      openerRef.current?.focus();
    };
  }, [selected, lenis]);

  return (
    <section
      id={id}
      className="relative overflow-hidden border-y-[3px] border-[var(--charcoal)] bg-[var(--charcoal)] py-24 text-[var(--cream)] sm:py-28"
    >
      <div className="mx-auto max-w-[1500px] px-5 sm:px-10 lg:px-16">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            dark
            label="Gallery"
            title={"Scenes from\nthe relay"}
          />
          <p className="label max-w-xs text-[var(--cream)]/70">
            <span className="lg:hidden">Tap a photo tile to inspect it</span>
            <span className="hidden lg:inline">
              Drag to spin the dome · Click a tile to inspect it
            </span>
          </p>
        </div>
      </div>

      {/* Mobile / Tablet masonry */}
      <div className="mx-auto mt-10 max-w-[1500px] columns-2 gap-3 px-5 sm:columns-3 sm:gap-4 sm:px-10 lg:hidden">
        {GALLERY_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelected(item)}
            className="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-2xl bg-[var(--ink)] text-left ring-1 ring-white/10 sm:mb-4"
            style={{ aspectRatio: item.aspect }}
          >
            <GalleryTileArtwork item={item} />
          </button>
        ))}
      </div>

      {/* Desktop 3D CSS-perspective cylindrical dome */}
      <div
        ref={stageRef}
        className="relative mt-16 hidden w-full cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing lg:block"
        style={{
          height: 3 * tileH + 88 + 150,
          perspective: `${2 * radius}px`,
        }}
      >
        <div className="absolute left-1/2 top-1/2 h-0 w-0">
          <div
            ref={domeRef}
            className="preserve-3d absolute left-0 top-0"
            style={{ transform: `translateZ(${radius}px)` }}
          >
            {tiles.map((tile, idx) => (
              <div
                key={tile.key}
                data-tile={idx}
                role="button"
                tabIndex={-1}
                aria-label={tile.item.caption}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openerRef.current = e.currentTarget;
                    setSelected(tile.item);
                  }
                }}
                className="group absolute left-0 top-0 overflow-hidden rounded-2xl border border-white/15 shadow-2xl"
                style={{
                  width: tileW,
                  height: tileH,
                  marginLeft: -tileW / 2,
                  marginTop: -tileH / 2,
                  transform: `rotateY(${tile.ry}deg) rotateX(${tile.rx}deg) translateZ(${-radius}px)`,
                }}
              >
                <GalleryTileArtwork item={tile.item} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.caption}
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <div
            ref={modalRef}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl overflow-hidden rounded-[24px] border-[3px] border-[var(--mustard)] bg-[var(--charcoal)] p-4 shadow-[8px_8px_0_0_#000]"
          >
            <div
              className="aspect-[4/3] w-full overflow-hidden rounded-2xl"
              style={{ background: selected.gradient }}
            >
              <GalleryTileArtwork item={selected} />
            </div>
            <div className="mt-4 flex items-center justify-between gap-4 px-2 pb-1">
              <p className="text-sm text-[var(--cream)]/85">
                {selected.caption} — replace with your event photo
              </p>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setSelected(null)}
                className="label rounded-full border border-white/25 px-3.5 py-1.5 text-[var(--cream)] hover:bg-white/10"
              >
                Close ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
