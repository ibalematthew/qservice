interface IpWhoResponse {
  success?: boolean;
  city?: string;
  region?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
}

export async function GET() {
  try {
    const res = await fetch("https://ipwho.is/", {
      cache: "no-store",
      signal: AbortSignal.timeout(4500),
    });

    if (!res.ok) {
      return Response.json(
        { error: "Unable to detect approximate location." },
        { status: 502 }
      );
    }

    const data = (await res.json()) as IpWhoResponse;
    if (
      data.success !== true ||
      typeof data.latitude !== "number" ||
      typeof data.longitude !== "number"
    ) {
      return Response.json(
        { error: "Unable to detect approximate location." },
        { status: 502 }
      );
    }

    const parts = [data.city, data.country].filter(
      (part): part is string => Boolean(part && part.trim())
    );
    const label =
      parts.length > 0
        ? parts.join(", ")
        : data.region?.trim() || "Approximate location";

    return Response.json({
      lat: data.latitude,
      lng: data.longitude,
      label,
    });
  } catch {
    return Response.json(
      { error: "Unable to detect approximate location." },
      { status: 502 }
    );
  }
}
