"use client";

import { useState } from "react";
import { useLenis } from "./SmoothScrollProvider";
import { TransitionLink } from "./PageTransition";
import { VelocityMarquee } from "./MotionPrimitives";
import { EVENT_META } from "@/lib/eventData";

const WORDMARK_CHARS = Array.from("CODEATHON'27");
const BUDDY_COLORS = [
  "#F5B000", // sun
  "#5AA7A7", // teal
  "#C2264F", // crimson-hot
  "#F2B8C6", // blush
];

function SparkBuddy({
  color,
  pose,
  active,
}: {
  color: string;
  pose: number;
  active: boolean;
}) {
  const tilt = pose % 2 === 0 ? "-10deg" : "10deg";
  return (
    <svg
      viewBox="0 0 64 72"
      aria-hidden="true"
      className="pointer-events-none h-[0.98em] w-[0.98em] transition-all duration-300 ease-[cubic-bezier(.34,1.56,.64,1)]"
      style={{
        transform: active
          ? `translateY(-0.08em) scale(1.16) rotate(${tilt})`
          : "translateY(0.18em) scale(0.35) rotate(0deg)",
        opacity: active ? 1 : 0,
      }}
    >
      {/* Antenna spark */}
      <line
        x1="32"
        y1="6"
        x2="32"
        y2="16"
        stroke={color}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="32" cy="5.5" r="4" fill="#F5B000" />
      {/* Left arm */}
      <path
        d={pose === 0 ? "M16 34 Q6 20 11 12" : "M16 36 Q6 32 8 24"}
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Right arm */}
      <path
        d={pose === 1 ? "M48 34 Q58 20 53 12" : "M48 36 Q58 42 54 48"}
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Legs */}
      <path
        d={pose % 2 === 0 ? "M24 52 L19 66" : "M24 52 L22 67"}
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d={pose % 2 === 0 ? "M40 52 L47 64" : "M40 52 L41 67"}
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Rounded body */}
      <rect
        x="15"
        y="15"
        width="34"
        height="39"
        rx="14"
        fill={color}
        stroke="#0b0618"
        strokeWidth="3"
      />
      {/* Visor */}
      <rect x="20" y="24" width="24" height="14" rx="7" fill="#0b0618" />
      {/* Glowing eyes */}
      <circle cx="27" cy="31" r="2.7" fill="#FFFBF5" />
      <circle cx="37" cy="31" r="2.7" fill="#FFFBF5" />
      {/* Smile */}
      <path
        d="M27 43 Q32 47 37 43"
        fill="none"
        stroke="#0b0618"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

const FOOTER_STATS = [
  { value: EVENT_META.date, label: "Round 01 · online", color: "var(--sun)" },
  {
    value: EVENT_META.finaleDate,
    label: `Finale · ${EVENT_META.venue}`,
    color: "var(--teal)",
  },
  {
    value: `${EVENT_META.hours} hours`,
    label: "of building on site",
    color: "var(--blush)",
  },
  {
    value: "[TOTAL PRIZE POOL]",
    label: "prize pool",
    color: "var(--crimson-hot)",
  },
];

const FOOTER_LINKS = [
  { href: "/", label: "Home" },
  { href: "/event", label: "The Event" },
  { href: "/timeline", label: "Timeline" },
  { href: "/sponsors", label: "Sponsors" },
  { href: "/contact", label: "Contact" },
];

export default function Footer() {
  const lenis = useLenis();
  const [hoveredChar, setHoveredChar] = useState<number | null>(null);

  const scrollTop = () => {
    if (lenis) {
      lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="relative overflow-hidden bg-[#0b0618] text-[var(--cream)]">
      {/* Running ticker strip */}
      <VelocityMarquee
        speed={24}
        className="border-y border-white/10 bg-[#120926] py-3 text-[var(--cream)]/75"
      >
        <span className="label mx-6 flex items-center gap-6 text-[11px]">
          <span>{EVENT_META.name}</span>
          <span className="text-[var(--sun)]">✦</span>
          <span>{EVENT_META.venue}</span>
          <span className="text-[var(--teal)]">✦</span>
          <span>{EVENT_META.hashtag}</span>
          <span className="text-[var(--crimson-hot)]">✦</span>
          <span>{EVENT_META.hours} HOUR RELAY</span>
          <span className="text-[var(--sun)]">✦</span>
        </span>
      </VelocityMarquee>

      {/* Crimson banner matching video */}
      <div className="mx-auto max-w-[1500px] px-5 pt-10 sm:px-10 lg:px-16">
        <div
          className="grid items-center gap-8 rounded-[32px] border-2 border-white/15 p-7 sm:p-12 lg:grid-cols-[1.5fr_1fr]"
          style={{
            background:
              "linear-gradient(120deg, #991b3d 0%, #620821 55%, #1d1035 100%)",
          }}
        >
          <div>
            <span className="label text-[var(--sun)]">Ready to build?</span>
            <h2 className="mt-3 font-display text-[clamp(26px,3.6vw,48px)] leading-[0.95] tracking-tight">
              Think bold.
              <br />
              <span className="text-[var(--sun)]">Build live.</span>
            </h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-[var(--cream)]/85 sm:text-[17px]">
              {EVENT_META.name} at {EVENT_META.venue}. Round 01 opens{" "}
              {EVENT_META.date} for teams of {EVENT_META.teamSize}.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={EVENT_META.registerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-chunky border-[var(--sun)] bg-[var(--sun)] text-[var(--ink)]"
              >
                {EVENT_META.registerLabel} ↗
              </a>
              <TransitionLink
                href="/sponsors"
                className="btn-ghost text-[var(--cream)]"
              >
                Partner with us →
              </TransitionLink>
            </div>
          </div>

          <div className="flex items-center justify-center lg:justify-end">
            <div className="relative grid h-44 w-44 place-items-center rounded-full border-2 border-dashed border-[var(--sun)]/60 bg-[#0b0618]/50 p-4">
              <img
                src="/images/logo.png"
                alt={EVENT_META.name}
                className="block h-auto w-full max-w-[144px] object-contain"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Stat strip + columns */}
      <div className="mx-auto max-w-[1500px] px-5 pb-8 pt-12 sm:px-10 lg:px-16">
        <div className="grid gap-4 border-b border-white/15 pb-12 sm:grid-cols-2 lg:grid-cols-4">
          {FOOTER_STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
            >
              <div
                className="font-display text-xl sm:text-2xl"
                style={{ color: stat.color }}
              >
                {stat.value}
              </div>
              <div className="label mt-2 text-[10px] text-[var(--cream)]/60">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-12 py-12 sm:grid-cols-2 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="label mb-5 text-[10px] text-[var(--cream)]/45">
              Explore
            </p>
            <ul className="space-y-3 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <TransitionLink
                    href={link.href}
                    className="text-[var(--cream)]/80 transition-colors hover:text-[var(--sun)]"
                  >
                    {link.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <p className="label mb-5 text-[10px] text-[var(--cream)]/45">
                Follow the relay
              </p>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={EVENT_META.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="label rounded-full border border-[var(--sun)]/60 px-3.5 py-1.5 text-[11px] text-[var(--sun)] transition-colors hover:bg-[var(--sun)] hover:text-[var(--ink)]"
                >
                  WhatsApp Updates ↗
                </a>
                <a
                  href={EVENT_META.registerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="label rounded-full border border-white/25 px-3.5 py-1.5 text-[11px] text-[var(--cream)]/90 transition-colors hover:border-[var(--sun)] hover:text-[var(--sun)]"
                >
                  Devpost Registration ↗
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={scrollTop}
              className="label mt-8 self-start rounded-full border border-white/20 px-4 py-2 text-[var(--cream)]/80 transition-colors hover:border-[var(--sun)] hover:text-[var(--sun)]"
            >
              Back to top ↑
            </button>
          </div>
        </div>

        {/* Giant interactive display wordmark at bottom */}
        <div
          className="select-none border-t border-white/10 pt-6 [container-type:inline-size]"
          data-cursor="Play"
          onPointerLeave={() => setHoveredChar(null)}
        >
          <div
            aria-label="CODEATHON'27"
            className="flex flex-nowrap items-baseline whitespace-nowrap font-display text-[8.8cqw] leading-[0.95] tracking-[-0.04em] text-[var(--cream)]"
          >
            {WORDMARK_CHARS.map((ch, idx) => {
              const isEdition = idx >= 9;
              const isActive = hoveredChar === idx;
              const isNeighbor =
                hoveredChar !== null && Math.abs(hoveredChar - idx) === 1;
              const baseColor = isEdition
                ? "text-[var(--sun)]"
                : "text-[var(--cream)]";
              const neighborColor = isEdition
                ? "text-[var(--teal)]"
                : "text-[var(--sun)]";

              return (
                <span
                  key={`${ch}-${idx}`}
                  aria-hidden="true"
                  onPointerEnter={() => setHoveredChar(idx)}
                  onClick={() =>
                    setHoveredChar((prev) => (prev === idx ? null : idx))
                  }
                  className={`relative inline-flex cursor-pointer items-center justify-center transition-all duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] ${
                    isNeighbor ? `-translate-y-[0.06em] ${neighborColor}` : baseColor
                  }`}
                >
                  <span
                    className={`inline-block transition-all duration-200 ${
                      isActive ? "scale-75 opacity-15" : "scale-100 opacity-100"
                    }`}
                  >
                    {ch}
                  </span>
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <SparkBuddy
                      color={BUDDY_COLORS[idx % BUDDY_COLORS.length]}
                      pose={idx % 4}
                      active={isActive}
                    />
                  </span>
                </span>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 pb-4 text-xs text-[var(--cream)]/60">
            <span>
              © {new Date().getFullYear()} {EVENT_META.name} ·{" "}
              {EVENT_META.organizer}
            </span>
            <span className="font-mono">{EVENT_META.hashtag}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
