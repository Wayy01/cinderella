import "server-only";
import { headers } from "next/headers";

type Bucket = { count: number; resetAt: number };

// In-memory is enough here: one salon, one server process.
const buckets = new Map<string, Bucket>();

function prune(now: number) {
  if (buckets.size < 2000) return;
  for (const [key, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(key);
}

export function isLimited(key: string, limit: number): boolean {
  const bucket = buckets.get(key);
  return bucket !== undefined && bucket.resetAt > Date.now() && bucket.count >= limit;
}

export function hit(key: string, windowMs: number): void {
  const now = Date.now();
  prune(now);
  const bucket = buckets.get(key);
  if (bucket && bucket.resetAt > now) bucket.count += 1;
  else buckets.set(key, { count: 1, resetAt: now + windowMs });
}

export function reset(key: string): void {
  buckets.delete(key);
}

/** Counts the call and reports whether it is still within the limit. */
export function allow(key: string, limit: number, windowMs: number): boolean {
  if (isLimited(key, limit)) return false;
  hit(key, windowMs);
  return true;
}

/**
 * Address of the caller as seen by the reverse proxy in front of the app.
 * The proxy appends to X-Forwarded-For, so only the last entry can be trusted:
 * anything before it is whatever the client chose to send.
 */
export async function clientIp(): Promise<string> {
  const forwarded = (await headers()).get("x-forwarded-for");
  return forwarded?.split(",").at(-1)?.trim() || "direct";
}
