"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { useLenis } from "@/components/SmoothScrollProvider";
import { EVENT_META } from "@/lib/eventData";

export default function RegisterGateModal() {
  const [open, setOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [joinedChecked, setJoinedChecked] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lenis = useLenis();

  // Generate a clean, offline-safe scannable QR code for the WhatsApp group link
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(EVENT_META.whatsappUrl, {
      width: 260,
      margin: 2,
      errorCorrectionLevel: "M",
      color: {
        dark: "#191614",
        light: "#FFFBF5",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Intercept clicks on any Devpost registration link unless already unlocked via modal
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.dataset.bypassWaGate === "true") return;

      const rawHref = anchor.getAttribute("href") ?? "";
      const isDevpostRegister =
        rawHref === EVENT_META.registerUrl ||
        anchor.href.startsWith("https://codeathon-27.devpost.com");

      if (!isDevpostRegister) return;

      e.preventDefault();
      e.stopPropagation();
      setOpen(true);
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  // Handle scroll lock & Escape key while modal is open
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [open, lenis]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-gate-title"
      onClick={() => setOpen(false)}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[14px] border-[3px] border-[var(--charcoal)] bg-[var(--cream)] p-6 text-[var(--charcoal)] shadow-[10px_10px_0_0_#000] sm:p-8"
      >
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4">
          <span className="desi-sticker border-[var(--charcoal)] bg-[var(--mustard)] text-[var(--charcoal)]">
            Step 01 of 02 · Mandatory Check-In
          </span>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close registration popup"
            className="rounded-full border-2 border-[var(--charcoal)] bg-[var(--paper)] px-3 py-1 text-xs font-extrabold uppercase hover:bg-[var(--mustard)]"
          >
            Close ✕
          </button>
        </div>

        <h2
          id="wa-gate-title"
          className="mt-4 font-display text-4xl leading-[0.9] tracking-tight text-[var(--charcoal)] sm:text-5xl"
        >
          Join WhatsApp Group{" "}
          <span className="text-[var(--vermilion)]">First</span>
        </h2>

        <p className="mt-2.5 text-sm font-medium leading-relaxed text-[var(--ink-muted)] sm:text-base">
          Round 01 updates, Finale Lineup results ({EVENT_META.shortlistDate}),
          and Jan 28 check-in instructions are posted exclusively in our
          official WhatsApp group. Scan the QR or open the invite below, then
          proceed to Devpost.
        </p>

        {/* Step 01: QR Code + Join Action */}
        <div className="mt-5 grid items-center gap-5 rounded-xl border-2 border-[var(--charcoal)] bg-[var(--paper)] p-4 sm:grid-cols-[auto_1fr] sm:p-5">
          <div className="mx-auto flex flex-col items-center">
            <div className="rounded-xl border-2 border-[var(--charcoal)] bg-[#FFFBF5] p-2 shadow-[4px_4px_0_0_var(--charcoal)]">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="QR code to join official CODEATHON'27 WhatsApp group"
                  width={176}
                  height={176}
                  className="h-40 w-40 sm:h-44 sm:w-44"
                />
              ) : (
                <div className="grid h-40 w-40 place-items-center text-xs font-bold text-[var(--ink-muted)] sm:h-44 sm:w-44">
                  Loading QR...
                </div>
              )}
            </div>
            <span className="mt-2 font-mono text-[10px] font-bold tracking-wider text-[var(--ink-muted)] uppercase">
              Scan with Phone Camera
            </span>
          </div>

          <div className="flex flex-col gap-3">
            <div>
              <span className="label block text-[10px] text-[var(--teal)]">
                Step 01 · Official Updates Channel
              </span>
              <h3 className="mt-1 font-display text-2xl !normal-case leading-none text-[var(--charcoal)]">
                CODEATHON&apos;27 Participants Group
              </h3>
            </div>

            <a
              href={EVENT_META.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setJoinedChecked(true)}
              className="btn-chunky w-full justify-center bg-[#25D366] text-[var(--charcoal)] hover:bg-[#1ebe5d]"
            >
              {EVENT_META.whatsappLabel} ↗
            </a>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[var(--charcoal)]/25 bg-[var(--cream)] p-2.5 text-xs font-bold text-[var(--charcoal)] select-none">
              <input
                type="checkbox"
                checked={joinedChecked}
                onChange={(e) => setJoinedChecked(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--teal)]"
              />
              <span>
                I have joined the official CODEATHON&apos;27 WhatsApp group
              </span>
            </label>
          </div>
        </div>

        {/* Step 02: Proceed to Devpost */}
        <div className="mt-5 rounded-xl border-2 border-dashed border-[var(--charcoal)]/35 bg-[var(--paper)] p-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <span className="label block text-[10px] text-[var(--vermilion)]">
                Step 02 · Team Submission Portal
              </span>
              <p className="mt-0.5 text-xs font-semibold text-[var(--ink-muted)] sm:text-sm">
                {joinedChecked
                  ? "WhatsApp check-in confirmed. You are ready for Devpost."
                  : "Confirm WhatsApp join above to unlock Devpost registration."}
              </p>
            </div>

            {joinedChecked ? (
              <a
                href={EVENT_META.registerUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-bypass-wa-gate="true"
                onClick={() => setOpen(false)}
                className="btn-chunky shrink-0 bg-[var(--mustard)] text-[var(--charcoal)]"
              >
                Proceed to Devpost ↗
              </a>
            ) : (
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="inline-flex shrink-0 cursor-not-allowed items-center justify-center rounded-xl border-2 border-[var(--charcoal)]/30 bg-[var(--charcoal)]/10 px-4 py-2.5 text-xs font-extrabold tracking-wider text-[var(--charcoal)]/45 uppercase"
              >
                🔒 Proceed to Devpost
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
