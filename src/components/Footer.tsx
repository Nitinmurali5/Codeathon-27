"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useLenis } from "./SmoothScrollProvider";
import { TransitionLink } from "./PageTransition";
import { VelocityMarquee } from "./MotionPrimitives";
import { EVENT_META } from "@/lib/eventData";
import {
  CornerOrnaments,
  LotusMotif,
  StreetArrow,
  SunburstBadge,
  TruckArtBorder,
} from "./desi/DesiMotifs";

const WORDMARK_CHARS = Array.from("CODEATHON'27");
const BUDDY_COLORS = [
  "#F4B942", // mustard
  "#087E83", // peacock teal
  "#E83E8C", // rani pink
  "#D93828", // vermilion
];

function DesiStreetBuddy({
  color,
  pose,
  active,
}: {
  color: string;
  pose: number;
  active: boolean;
}) {
  const variant = pose % 4;
  const tilt = pose % 2 === 0 ? "-8deg" : "8deg";

  return (
    <svg
      viewBox="0 0 68 76"
      aria-hidden="true"
      className="pointer-events-none h-[1.04em] w-[1.04em] transition-all duration-300 ease-[cubic-bezier(.34,1.56,.64,1)]"
      style={{
        transform: active
          ? `translateY(-0.08em) scale(1.18) rotate(${tilt})`
          : "translateY(0.18em) scale(0.35) rotate(0deg)",
        opacity: active ? 1 : 0,
      }}
    >
      {/* Variant 0: Steaming Cutting Chai Kulhad */}
      {variant === 0 && (
        <g>
          {/* Rising chai steam wisps */}
          <path
            d="M25 18 Q21 11 26 6 M34 16 Q31 9 36 4 M43 18 Q40 12 44 7"
            fill="none"
            stroke="#FFF1D0"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Waving arms */}
          <path d="M16 42 Q6 30 10 21" fill="none" stroke="#F4B942" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M52 42 Q62 34 58 24" fill="none" stroke="#F4B942" strokeWidth="4.2" strokeLinecap="round" />
          {/* Tapered terracotta kulhad cup */}
          <polygon
            points="15,24 53,24 47,62 21,62"
            fill="#C76D45"
            stroke="#FFF1D0"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Painted mustard rim */}
          <rect x="13" y="21" width="42" height="7" rx="3" fill="#F4B942" stroke="#24201E" strokeWidth="2" />
          {/* Cute face */}
          <circle cx="28" cy="40" r="3.2" fill="#24201E" />
          <circle cx="40" cy="40" r="3.2" fill="#24201E" />
          <circle cx="29" cy="39" r="1.1" fill="#FFF1D0" />
          <circle cx="41" cy="39" r="1.1" fill="#FFF1D0" />
          <path d="M29 48 Q34 53 39 48" fill="none" stroke="#24201E" strokeWidth="2.8" strokeLinecap="round" />
          {/* Rim diamond detail */}
          <polygon points="34,54 37,57 34,60 31,57" fill="#F4B942" />
        </g>
      )}

      {/* Variant 1: Crispy Golden Samosa Buddy with Street Shades */}
      {variant === 1 && (
        <g>
          {/* Waving hands */}
          <path d="M16 48 Q5 36 9 27" fill="none" stroke="#FFF1D0" strokeWidth="4" strokeLinecap="round" />
          <path d="M52 48 Q63 36 59 27" fill="none" stroke="#FFF1D0" strokeWidth="4" strokeLinecap="round" />
          {/* Crispy samosa triangle */}
          <path
            d="M34 12 Q57 44 55 58 Q34 65 13 58 Q11 44 34 12 Z"
            fill="#F4B942"
            stroke="#FFF1D0"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Toasted edge trim */}
          <path
            d="M17 55 Q34 61 51 55"
            fill="none"
            stroke="#D93828"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Retro shades */}
          <rect x="19" y="34" width="13" height="9" rx="2.5" fill="#24201E" stroke="#FFF1D0" strokeWidth="1.4" />
          <rect x="36" y="34" width="13" height="9" rx="2.5" fill="#24201E" stroke="#FFF1D0" strokeWidth="1.4" />
          <line x1="32" y1="38" x2="36" y2="38" stroke="#24201E" strokeWidth="2.5" />
          <path d="M28 49 Q34 54 40 49" fill="none" stroke="#24201E" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}

      {/* Variant 2: Retro Talkies Cinema Clapperboard */}
      {variant === 2 && (
        <g>
          <path d="M13 48 Q4 35 9 25" fill="none" stroke="#F4B942" strokeWidth="4" strokeLinecap="round" />
          <path d="M55 48 Q64 38 60 28" fill="none" stroke="#F4B942" strokeWidth="4" strokeLinecap="round" />
          {/* Clapper slate */}
          <rect
            x="14"
            y="26"
            width="40"
            height="36"
            rx="5"
            fill={color}
            stroke="#FFF1D0"
            strokeWidth="2.4"
          />
          {/* Striped clapper top bar */}
          <g transform="rotate(-10 14 26)">
            <rect x="14" y="16" width="40" height="10" rx="2" fill="#24201E" stroke="#FFF1D0" strokeWidth="2" />
            <polygon points="20,16 26,16 22,26 16,26" fill="#F4B942" />
            <polygon points="32,16 38,16 34,26 28,26" fill="#F4B942" />
            <polygon points="44,16 50,16 46,26 40,26" fill="#F4B942" />
          </g>
          {/* Face */}
          <circle cx="27" cy="41" r="3.2" fill="#24201E" />
          <circle cx="41" cy="41" r="3.2" fill="#24201E" />
          <circle cx="28" cy="40" r="1.1" fill="#FFF1D0" />
          <circle cx="42" cy="40" r="1.1" fill="#FFF1D0" />
          <path d="M28 50 Q34 55 40 50" fill="none" stroke="#24201E" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}

      {/* Variant 3: Steaming Desi Cutting Chai Kettle */}
      {variant === 3 && (
        <g>
          {/* Kettle steam puff */}
          <path d="M12 29 Q7 22 12 16" fill="none" stroke="#FFF1D0" strokeWidth="2.6" strokeLinecap="round" />
          {/* Kettle spout */}
          <path d="M21 44 L11 33 L16 30 L24 38" fill="#F4B942" stroke="#24201E" strokeWidth="2" strokeLinejoin="round" />
          {/* Top carrying handle */}
          <path d="M22 25 Q34 8 46 25" fill="none" stroke="#F4B942" strokeWidth="4" strokeLinecap="round" />
          {/* Kettle body */}
          <path
            d="M19 30 Q17 60 24 62 L44 62 Q51 60 49 30 Z"
            fill="#087E83"
            stroke="#FFF1D0"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Brass lid */}
          <ellipse cx="34" cy="29" rx="14" ry="4" fill="#F4B942" stroke="#24201E" strokeWidth="2" />
          <circle cx="34" cy="24" r="3" fill="#D93828" stroke="#24201E" strokeWidth="1.5" />
          {/* Cute face */}
          <circle cx="28" cy="43" r="3.1" fill="#FFF1D0" />
          <circle cx="40" cy="43" r="3.1" fill="#FFF1D0" />
          <circle cx="28" cy="43" r="1.5" fill="#24201E" />
          <circle cx="40" cy="43" r="1.5" fill="#24201E" />
          <path d="M29 52 Q34 56 39 52" fill="none" stroke="#F4B942" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

const FOOTER_STATS = [
  { value: EVENT_META.date, label: "Round 01 · online", color: "#F4B942" },
  {
    value: EVENT_META.finaleDate,
    label: `Finale · ${EVENT_META.venue}`,
    color: "#FFF1D0",
  },
  {
    value: `${EVENT_META.hours} Hours`,
    label: "of live on-site sprint",
    color: "#E83E8C",
  },
  {
    value: `${EVENT_META.totalPrizePool}+`,
    label: "cash, trophies & certificates",
    color: "#F4B942",
  },
];

const FOOTER_LINKS = [
  { href: "/", label: "Home" },
  { href: "/event", label: "The Event" },
  { href: "/timeline", label: "Timeline" },
  { href: "/contact", label: "Contact" },
];

export default function Footer() {
  const lenis = useLenis();
  const pathname = usePathname();
  const [hoveredChar, setHoveredChar] = useState<number | null>(null);
  const [visitorCount, setVisitorCount] = useState<number | null>(null);

  const isContactPage = pathname?.replace(/\/+$/, "") === "/contact";

  useEffect(() => {
    if (!isContactPage) return;
    let active = true;

    if (typeof window.__c27VisitorCount === "number") {
      setVisitorCount(window.__c27VisitorCount);
    }

    const onCount = (e: Event) => {
      const val = (e as CustomEvent<number>).detail;
      if (active && typeof val === "number") {
        setVisitorCount(val);
      }
    };
    window.addEventListener("c27:visitor-count", onCount);

    fetch("/api/visitors", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { count?: number } | null) => {
        if (active && typeof data?.count === "number") {
          setVisitorCount(data.count);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
      window.removeEventListener("c27:visitor-count", onCount);
    };
  }, [isContactPage]);

  const scrollTop = () => {
    if (lenis) {
      lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="relative overflow-hidden bg-[var(--charcoal)] text-[var(--cream)]">
      {/* Truck-Art Geometric Trim */}
      <TruckArtBorder />

      {/* Running Bazaar Ticker Strip */}
      <VelocityMarquee
        speed={24}
        className="border-b-2 border-[var(--charcoal)] bg-[var(--mustard)] py-2.5 text-[var(--charcoal)]"
      >
        <span className="label mx-6 flex items-center gap-5 text-[11px] font-extrabold">
          <span>{EVENT_META.name}</span>
          <LotusMotif size={16} color="#D93828" centerColor="#087E83" />
          <span>{EVENT_META.venue}</span>
          <LotusMotif size={16} color="#087E83" centerColor="#E83E8C" />
          <span>{EVENT_META.hashtag}</span>
          <LotusMotif size={16} color="#D93828" centerColor="#FFF1D0" />
          <span>{EVENT_META.hours} HOUR RELAY</span>
        </span>
      </VelocityMarquee>

      {/* Hand-Painted Cinema Poster CTA Composition */}
      <div className="mx-auto max-w-[1500px] px-5 pt-10 sm:px-10 lg:px-16">
        <div className="relative grid items-center gap-8 overflow-hidden rounded-[6px] border-2 border-[var(--mustard)] bg-[var(--vermilion)] p-7 sm:p-10 lg:grid-cols-[1.55fr_0.85fr]">
          <CornerOrnaments color="#F4B942" size={18} />
          <div
            aria-hidden="true"
            className="desi-halftone-light pointer-events-none absolute inset-0 opacity-20"
          />

          <div className="relative z-10">
            <span className="desi-sticker border-[var(--cream)]/40 bg-[var(--mustard)] text-[var(--charcoal)]">
              ◆ Ready to build?
            </span>
            <h2 className="mt-3 font-display text-[clamp(40px,5.4vw,76px)] leading-[0.86] tracking-[0.01em] text-[var(--cream)]">
              Think bold.{" "}
              <span className="text-[var(--mustard)]">Build live.</span>
            </h2>
            <p className="mt-3 max-w-lg text-base font-medium leading-relaxed text-[var(--cream)]/95 sm:text-[17px]">
              {EVENT_META.name} at {EVENT_META.venue}. Round 01 opens{" "}
              {EVENT_META.date} for teams of {EVENT_META.teamSizeDetail}.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={EVENT_META.registerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-chunky bg-[var(--mustard)] text-[var(--charcoal)]"
              >
                {EVENT_META.registerLabel} ↗
              </a>
              <a
                href={EVENT_META.ticketUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-chunky bg-[var(--charcoal)] text-[var(--mustard)]"
              >
                {EVENT_META.ticketLabel} ↗
              </a>
              <TransitionLink
                href={EVENT_META.guidelinesUrl}
                className="btn-ghost border-[var(--cream)] text-[var(--cream)] hover:bg-[var(--charcoal)]/35"
              >
                {EVENT_META.guidelinesLabel} →
              </TransitionLink>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-center lg:justify-end">
            <SunburstBadge
              size={172}
              rayColor="#F4B942"
              ringColor="#24201E"
              coreBg="#FFF8E7"
            >
              <img
                src="/images/logo.png"
                alt={EVENT_META.name}
                className="block h-auto w-[96px] object-contain"
              />
            </SunburstBadge>
          </div>
        </div>
      </div>

      {/* Unboxed Stat Ledger + Structured 3-Column Directory */}
      <div className="mx-auto max-w-[1500px] px-5 pb-6 pt-9 sm:px-10 lg:px-16">
        <div className="grid divide-y divide-white/15 border-y border-white/15 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {FOOTER_STATS.map((stat) => (
            <div key={stat.label} className="px-2 py-5 sm:px-6">
              <div
                className="font-display text-3xl leading-none sm:text-4xl"
                style={{ color: stat.color }}
              >
                {stat.value}
              </div>
              <div className="label mt-1.5 text-[10px] text-[var(--cream)]/75">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-10 py-10 sm:grid-cols-2 lg:grid-cols-[1fr_1.15fr_1.15fr]">
          {/* Navigation Column */}
          <div>
            <p className="label mb-4 text-[10px] text-[var(--mustard)]">
              ◆ Explore Pages
            </p>
            <ul className="space-y-2.5 text-[15px] font-semibold">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <TransitionLink
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-[var(--cream)]/85 transition-colors hover:text-[var(--mustard)]"
                  >
                    <span className="text-[10px] text-[var(--mustard)] opacity-60 transition-opacity group-hover:opacity-100">
                      →
                    </span>
                    <span>{link.label}</span>
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Venue & Contact Column */}
          <div className="border-white/15 lg:border-l lg:pl-8">
            <p className="label mb-4 text-[10px] text-[var(--mustard)]">
              ◆ Venue &amp; Dispatch
            </p>
            <div className="space-y-3 text-sm leading-relaxed text-[var(--cream)]/85">
              <div>
                <p className="font-display text-2xl leading-none text-[var(--cream)]">
                  {EVENT_META.venue}
                </p>
                <p className="mt-1 text-xs font-semibold text-[var(--cream)]/65">
                  Organised by {EVENT_META.organizer}
                </p>
              </div>
              <p className="text-xs font-medium text-[var(--cream)]/75">
                Round 01 online {EVENT_META.date} · On-site Grand Finale{" "}
                {EVENT_META.finaleDate} ({EVENT_META.hours} hours · Teams of{" "}
                {EVENT_META.teamSize})
              </p>
              <TransitionLink
                href="/contact"
                className="inline-flex items-center gap-2 text-xs font-extrabold tracking-wider text-[var(--mustard)] uppercase hover:underline"
              >
                <span>Reach Student Coordinators</span>
                <StreetArrow className="h-3.5 w-6" accent="#D93828" />
              </TransitionLink>
            </div>
          </div>

          {/* Community & Links Column */}
          <div className="flex flex-col justify-between border-white/15 lg:border-l lg:pl-8">
            <div>
              <p className="label mb-4 text-[10px] text-[var(--mustard)]">
                ◆ Follow The Relay
              </p>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={EVENT_META.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="label inline-flex items-center gap-2 rounded-[5px] border-2 border-[var(--mustard)] bg-[var(--mustard)] px-3.5 py-2 text-[11px] text-[var(--charcoal)] transition-colors hover:bg-[var(--paper)]"
                >
                  <span>WhatsApp Updates</span>
                  <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={EVENT_META.registerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="label inline-flex items-center gap-2 rounded-[5px] border border-[var(--cream)]/35 px-3.5 py-2 text-[11px] text-[var(--cream)] transition-colors hover:border-[var(--mustard)] hover:text-[var(--mustard)]"
                >
                  <span>Devpost Registration</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={scrollTop}
              className="label mt-6 inline-flex items-center gap-2 self-start rounded-[5px] border border-white/25 px-4 py-2 text-[var(--cream)] transition-colors hover:border-[var(--mustard)] hover:text-[var(--mustard)]"
            >
              <span>Back to top</span>
              <span aria-hidden="true">↑</span>
            </button>
          </div>
        </div>

        {/* Preserved Oversized Interactive Display Wordmark */}
        <div
          className="select-none border-t border-white/15 pt-5 [container-type:inline-size]"
          data-cursor="Play"
          onPointerLeave={() => setHoveredChar(null)}
        >
          <div
            aria-label="CODEATHON'27"
            className="flex flex-nowrap items-baseline whitespace-nowrap font-display text-[11.2cqw] leading-[0.86] tracking-[0.01em] text-[var(--cream)]"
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
                    isNeighbor
                      ? `-translate-y-[0.06em] ${neighborColor}`
                      : baseColor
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
                    <DesiStreetBuddy
                      color={BUDDY_COLORS[idx % BUDDY_COLORS.length]}
                      pose={idx}
                      active={isActive}
                    />
                  </span>
                </span>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 pb-3 text-xs text-[var(--cream)]/75">
            <span>
              © 2027 {EVENT_META.name} ·{" "}
              {EVENT_META.organizer}
            </span>
            <div className="flex items-center gap-3">
              {isContactPage && visitorCount !== null && (
                <span
                  title="Unique website visitors"
                  aria-label={`Unique visitors: ${visitorCount}`}
                  className="font-mono text-[11px] font-medium tabular-nums tracking-wider text-[var(--cream)]/55 transition-colors hover:text-[var(--cream)]"
                >
                  · {visitorCount}
                </span>
              )}
              <span className="font-mono font-bold text-[var(--mustard)]">
                {EVENT_META.hashtag}
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
