import {
  PlacesUpstreamError,
  searchLocalPlaces,
} from "@/lib/places/search-service";
import type {
  ChatApiRequest,
  ChatHistoryItem,
  HistoryPlaceSummary,
} from "@/lib/places/types";

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
const MAX_TRACKED_IPS = 500;
const MAX_MESSAGE_LENGTH = 280;

const rateLimitStore = new Map<string, number[]>();

function stripControlChars(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, " ");
}

function getClientIp(request: Request): string {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first.slice(0, 80);
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp ? realIp.slice(0, 80) : "local";
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const windowStart = now - RATE_WINDOW_MS;

  if (rateLimitStore.size > MAX_TRACKED_IPS) {
    for (const [key, timestamps] of rateLimitStore.entries()) {
      const fresh = timestamps.filter((ts) => ts > windowStart);
      if (fresh.length === 0) {
        rateLimitStore.delete(key);
      } else {
        rateLimitStore.set(key, fresh);
      }
      if (rateLimitStore.size <= MAX_TRACKED_IPS) break;
    }
    if (rateLimitStore.size > MAX_TRACKED_IPS) {
      const firstKey = rateLimitStore.keys().next().value;
      if (firstKey !== undefined) rateLimitStore.delete(firstKey);
    }
  }

  const recent = (rateLimitStore.get(ip) ?? []).filter((ts) => ts > windowStart);
  if (recent.length >= RATE_MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(
      1,
      Math.ceil((oldest + RATE_WINDOW_MS - now) / 1000)
    );
    rateLimitStore.set(ip, recent);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  rateLimitStore.set(ip, recent);
  return { allowed: true, retryAfterSec: 0 };
}

function sanitizeShownPlaces(raw: unknown): HistoryPlaceSummary[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const cleaned: HistoryPlaceSummary[] = [];

  for (const entry of raw.slice(0, 8)) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;
    if (
      typeof item.id !== "string" ||
      typeof item.name !== "string" ||
      typeof item.rating !== "number" ||
      !Number.isFinite(item.rating) ||
      typeof item.reviewCount !== "number" ||
      !Number.isFinite(item.reviewCount)
    ) {
      continue;
    }

    cleaned.push({
      id: item.id.trim().slice(0, 120),
      name: stripControlChars(item.name).trim().slice(0, 120),
      category:
        typeof item.category === "string"
          ? stripControlChars(item.category).trim().slice(0, 80)
          : "Local service",
      rating: item.rating,
      reviewCount: item.reviewCount,
      distanceLabel:
        typeof item.distanceLabel === "string"
          ? stripControlChars(item.distanceLabel).trim().slice(0, 30)
          : "",
      hoursLabel:
        typeof item.hoursLabel === "string"
          ? stripControlChars(item.hoursLabel).trim().slice(0, 60)
          : "",
      address:
        typeof item.address === "string"
          ? stripControlChars(item.address).trim().slice(0, 160)
          : "",
      phone:
        typeof item.phone === "string"
          ? stripControlChars(item.phone).trim().slice(0, 40)
          : "",
    });
  }

  return cleaned.length > 0 ? cleaned : undefined;
}

function sanitizeHistory(rawHistory: unknown): ChatHistoryItem[] {
  if (!Array.isArray(rawHistory)) return [];

  return rawHistory
    .slice(-10)
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) &&
        typeof item === "object" &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.text === "string"
    )
    .map((item) => ({
      role: item.role as "user" | "assistant",
      text: stripControlChars(item.text as string).trim().slice(0, 300),
      scenarioId:
        typeof item.scenarioId === "string"
          ? item.scenarioId.trim().slice(0, 60)
          : null,
      searchQuery:
        typeof item.searchQuery === "string"
          ? stripControlChars(item.searchQuery).trim().slice(0, 100) || null
          : null,
      shownPlaceIds: Array.isArray(item.shownPlaceIds)
        ? item.shownPlaceIds
            .filter((id): id is string => typeof id === "string" && id.trim().length > 0)
            .slice(0, 20)
            .map((id) => id.trim().slice(0, 120))
        : undefined,
      shownPlaces: sanitizeShownPlaces(item.shownPlaces),
    }));
}

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    return Response.json(
      { error: "Too many requests right now. Please wait a moment and try again." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSec),
        },
      }
    );
  }

  let body: ChatApiRequest;
  try {
    body = (await request.json()) as ChatApiRequest;
  } catch {
    return Response.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const message =
    typeof body?.message === "string"
      ? stripControlChars(body.message).trim()
      : "";

  if (!message) {
    return Response.json(
      { error: "Please enter a local search request." },
      { status: 400 }
    );
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return Response.json(
      { error: "Please keep your request under 280 characters." },
      { status: 400 }
    );
  }

  const loc = body.location;
  const validLocation =
    loc &&
    typeof loc.lat === "number" &&
    typeof loc.lng === "number" &&
    Number.isFinite(loc.lat) &&
    Number.isFinite(loc.lng) &&
    loc.lat >= -90 &&
    loc.lat <= 90 &&
    loc.lng >= -180 &&
    loc.lng <= 180
      ? { lat: loc.lat, lng: loc.lng }
      : null;

  const cleanArea =
    typeof body.area === "string"
      ? stripControlChars(body.area).trim().slice(0, 100) || null
      : null;

  try {
    const result = await searchLocalPlaces({
      message,
      history: sanitizeHistory(body.history),
      location: validLocation,
      area: cleanArea,
    });

    return Response.json(result, {
      headers: {
        "x-local-engine": result.engine ?? "unknown",
      },
    });
  } catch (error) {
    if (error instanceof PlacesUpstreamError) {
      return Response.json(
        { error: error.message },
        { status: error.status }
      );
    }

    return Response.json(
      { error: "Unable to complete local search right now." },
      { status: 500 }
    );
  }
}
