"use client";

import { useEffect } from "react";

const STORAGE_KEY = "c27_vid";
const COOKIE_NAME = "c27_vid";
const SESSION_KEY = "c27_visit_posted";

declare global {
  interface Window {
    __c27VisitorCount?: number;
  }
}

function readCookie(name: string): string {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}=([^;]*)`)
  );
  return match ? decodeURIComponent(match[1]) : "";
}

function getOrCreateVisitorId(): string {
  const fromCookie = readCookie(COOKIE_NAME);
  let fromStorage = "";
  try {
    fromStorage = window.localStorage.getItem(STORAGE_KEY) || "";
  } catch {}

  const existing = fromCookie || fromStorage;
  const id =
    existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)
      ? existing
      : typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;

  try {
    window.localStorage.setItem(STORAGE_KEY, id);
  } catch {}
  try {
    document.cookie = `${COOKIE_NAME}=${encodeURIComponent(id)}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {}

  return id;
}

let inflightVid: string | null = null;

export default function VisitorTracker() {
  useEffect(() => {
    const vid = getOrCreateVisitorId();
    if (inflightVid === vid) return;
    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === vid) {
        return;
      }
      window.sessionStorage.setItem(SESSION_KEY, vid);
    } catch {}

    inflightVid = vid;
    fetch("/api/visitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorId: vid }),
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { count?: number } | null) => {
        if (typeof data?.count !== "number") return;
        window.__c27VisitorCount = data.count;
        window.dispatchEvent(
          new CustomEvent("c27:visitor-count", { detail: data.count })
        );
      })
      .catch(() => {
        try {
          window.sessionStorage.removeItem(SESSION_KEY);
        } catch {}
        inflightVid = null;
      });
  }, []);

  return null;
}
