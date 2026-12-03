"use client";

import { useLenis } from "./SmoothScrollProvider";
import { TransitionLink } from "./PageTransition";
import { VelocityMarquee } from "./MotionPrimitives";
import { EVENT_META } from "@/lib/eventData";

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
];

export default function Footer() {
  const lenis = useLenis();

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
                href="#register-placeholder"
                onClick={(e) => e.preventDefault()}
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
            <div className="relative flex h-44 w-44 flex-col items-center justify-center rounded-full border-2 border-dashed border-[var(--sun)]/60 bg-[#0b0618]/50 p-4">
              <img
                src="/images/logo.png"
                alt={EVENT_META.name}
                className="h-auto w-32 object-contain"
              />
              <div className="label mt-1.5 text-[9px] text-[var(--cream)]/75">
                See you at finish
              </div>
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

        <div className="grid gap-12 py-12 lg:grid-cols-[1fr_1fr_1.2fr]">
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

          <div>
            <p className="label mb-5 text-[10px] text-[var(--cream)]/45">
              Contact
            </p>
            <ul className="space-y-2.5 text-sm text-[var(--cream)]/75">
              <li>[ORGANIZER CONTACT NAME]</li>
              <li>[EMAIL]</li>
              <li>[PHONE]</li>
              <li>{EVENT_META.venue}</li>
            </ul>
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <p className="label mb-5 text-[10px] text-[var(--cream)]/45">
                Follow the relay
              </p>
              <div className="flex flex-wrap gap-2.5">
                {["[DISCORD]", "[INSTAGRAM]", "[LINKEDIN]"].map((s) => (
                  <a
                    key={s}
                    href="#social-placeholder"
                    onClick={(e) => e.preventDefault()}
                    className="label rounded-full border border-white/20 px-3 py-1.5 text-[10px] text-[var(--cream)]/80 transition-colors hover:border-[var(--sun)] hover:text-[var(--sun)]"
                  >
                    {s}
                  </a>
                ))}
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

        {/* Giant display wordmark at bottom matching video */}
        <div className="select-none overflow-hidden border-t border-white/10 pt-6">
          <div className="font-display text-[clamp(44px,11.5vw,180px)] leading-[0.85] tracking-[-0.04em] text-[var(--cream)]">
            CODEATHON <span className="text-[var(--sun)]">2.7</span>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 pb-4 text-xs text-[var(--cream)]/50">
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
