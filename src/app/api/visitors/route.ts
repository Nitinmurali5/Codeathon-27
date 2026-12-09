import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const REDIS_SET_KEY = "codeathon27:unique_visitors";
const LOCAL_STORE_PATH = path.join(tmpdir(), "codeathon27-unique-visitors.json");
const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|facebookexternalhit|WhatsApp\/\d|slackbot|discordbot|linkedinbot|twitterbot/i;

declare global {
  var __c27VisitorSet: Set<string> | undefined;
}

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

async function redisCommand<T = unknown>(
  cfg: { url: string; token: string },
  command: string[]
): Promise<T> {
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Redis command failed (${res.status})`);
  }
  const data = (await res.json()) as { result: T };
  return data.result;
}

function getLocalSet(): Set<string> {
  if (globalThis.__c27VisitorSet) {
    return globalThis.__c27VisitorSet;
  }
  const initial = new Set<string>();
  try {
    if (existsSync(LOCAL_STORE_PATH)) {
      const raw = readFileSync(LOCAL_STORE_PATH, "utf8");
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (typeof item === "string" && item.length > 0) {
            initial.add(item);
          }
        }
      }
    }
  } catch {
    // Ignore read errors on restricted/ephemeral filesystems
  }
  globalThis.__c27VisitorSet = initial;
  return initial;
}

function persistLocalSet(set: Set<string>) {
  try {
    writeFileSync(LOCAL_STORE_PATH, JSON.stringify(Array.from(set)), "utf8");
  } catch {
    // Ignore write errors on read-only serverless bundles
  }
}

function hashVisitorId(visitorId: string): string {
  return createHash("sha256").update(visitorId).digest("hex").slice(0, 32);
}

function noStoreJson(payload: Record<string, unknown>, status = 200) {
  return NextResponse.json(payload, {
    status,
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

export async function GET() {
  const redis = getRedisConfig();
  if (redis) {
    try {
      const count = await redisCommand<number>(redis, ["SCARD", REDIS_SET_KEY]);
      return noStoreJson({ count: Number(count) || 0, persistent: true });
    } catch {
      // Fall back to local memory/tmp if Redis call transiently fails
    }
  }

  const localSet = getLocalSet();
  return noStoreJson({ count: localSet.size, persistent: false });
}

export async function POST(req: NextRequest) {
  const ua = req.headers.get("user-agent") || "";
  if (BOT_UA_PATTERN.test(ua)) {
    const redis = getRedisConfig();
    if (redis) {
      try {
        const count = await redisCommand<number>(redis, ["SCARD", REDIS_SET_KEY]);
        return noStoreJson({ count: Number(count) || 0, counted: false });
      } catch {}
    }
    return noStoreJson({ count: getLocalSet().size, counted: false });
  }

  let bodyVisitorId = "";
  try {
    const body = (await req.json()) as { visitorId?: unknown };
    if (typeof body?.visitorId === "string") {
      bodyVisitorId = body.visitorId.trim();
    }
  } catch {
    // Allow cookie fallback when request body is empty
  }

  const cookieVisitorId = req.cookies.get("c27_vid")?.value?.trim() || "";
  const rawVisitorId = bodyVisitorId || cookieVisitorId;

  // Reject missing or malformed visitor identifiers
  if (!/^[a-zA-Z0-9_-]{8,80}$/.test(rawVisitorId)) {
    return noStoreJson({ count: getLocalSet().size, counted: false }, 400);
  }

  const visitorHash = hashVisitorId(rawVisitorId);
  const redis = getRedisConfig();

  if (redis) {
    try {
      await redisCommand<number>(redis, ["SADD", REDIS_SET_KEY, visitorHash]);
      const count = await redisCommand<number>(redis, ["SCARD", REDIS_SET_KEY]);
      return noStoreJson({ count: Number(count) || 0, counted: true, persistent: true });
    } catch {
      // Fall through to local store if Redis call fails
    }
  }

  const localSet = getLocalSet();
  const prevSize = localSet.size;
  localSet.add(visitorHash);
  if (localSet.size !== prevSize) {
    persistLocalSet(localSet);
  }

  return noStoreJson({ count: localSet.size, counted: true, persistent: false });
}
