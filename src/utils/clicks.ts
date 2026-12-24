import { createHmac } from "crypto";
import { userAgent } from "next/server";

export interface ClickData {
  linkId: string;
  visitorHash: string | null;
  referrerHost: string | null;
  country: string | null;
  region: string | null;
  city: string | null;
  device: string;
  browser: string | null;
  os: string | null;
  isBot: boolean;
}

// Keyed with the app secret, so it can't be reversed to an IP, and it changes every day
function visitorHash(request: Request, linkId: string, secret: string): string | null {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0].trim();
  const ip = forwarded || request.headers.get("x-real-ip");

  if (!ip) return null;

  const day = new Date().toISOString().slice(0, 10);
  const agent = request.headers.get("user-agent") ?? "";

  return createHmac("sha256", secret).update(`click:${day}:${linkId}:${ip}:${agent}`).digest("hex");
}

// Only the hostname is kept: never the path or query string
function referrerHost(request: Request): string | null {
  const referer = request.headers.get("referer");
  if (!referer) return null;

  try {
    return new URL(referer).hostname || null;
  } catch {
    return null;
  }
}

// Vercel sends the city percent-encoded (RFC 3986)
function city(request: Request): string | null {
  const value = request.headers.get("x-vercel-ip-city");
  if (!value) return null;

  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function buildClickData(request: Request, linkId: string, secret: string): ClickData {
  const agent = userAgent(request);

  return {
    linkId,
    visitorHash: visitorHash(request, linkId, secret),
    referrerHost: referrerHost(request),
    country: request.headers.get("x-vercel-ip-country"),
    region: request.headers.get("x-vercel-ip-country-region"),
    city: city(request),
    device: agent.device.type ?? "desktop",
    browser: agent.browser.name ?? null,
    os: agent.os.name ?? null,
    isBot: agent.isBot,
  };
}
