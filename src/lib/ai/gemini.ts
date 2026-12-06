export class GeminiError extends Error {
  status: number;
  reason?: string;

  constructor(message: string, status = 502, reason?: string) {
    super(message);
    this.name = "GeminiError";
    this.status = status;
    this.reason = reason;
  }
}

interface GeminiErrorPayload {
  error?: {
    message?: string;
    details?: Array<{ reason?: string }>;
  };
}

interface GeminiResponsePayload {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
}

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3.5-flash",
];
const RETRYABLE_STATUSES = new Set([404, 429, 503]);

export async function generateGeminiJson<T>(opts: {
  system: string;
  user: string;
  schema: object;
  timeoutMs?: number;
}): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new GeminiError("GEMINI_API_KEY missing", 500);
  }

  const configuredModel = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const candidateModels = Array.from(
    new Set([configuredModel, ...FALLBACK_MODELS])
  );

  const requestBody = JSON.stringify({
    systemInstruction: {
      parts: [{ text: opts.system }],
    },
    contents: [
      {
        role: "user",
        parts: [{ text: opts.user }],
      },
    ],
    generationConfig: {
      temperature: 0.4,
      responseMimeType: "application/json",
      responseSchema: opts.schema,
    },
  });

  let lastError: GeminiError | null = null;

  for (let i = 0; i < candidateModels.length; i += 1) {
    const model = candidateModels[i];
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    let res: Response;
    try {
      res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        signal: AbortSignal.timeout(opts.timeoutMs ?? 15000),
        body: requestBody,
      });
    } catch (err) {
      lastError = new GeminiError(
        err instanceof Error ? err.message : "Gemini request failed",
        502
      );
      continue;
    }

    if (!res.ok) {
      let message = `Gemini request failed (${res.status})`;
      let reason: string | undefined;
      try {
        const errPayload = (await res.json()) as GeminiErrorPayload;
        if (errPayload?.error?.message) {
          message = errPayload.error.message;
        }
        reason = errPayload?.error?.details?.find((d) => d.reason)?.reason;
      } catch {
        // Fall back to generic status message if error body isn't JSON.
      }
      lastError = new GeminiError(message, res.status, reason);

      if (RETRYABLE_STATUSES.has(res.status) && i < candidateModels.length - 1) {
        continue;
      }
      throw lastError;
    }

    let data: GeminiResponsePayload;
    try {
      data = (await res.json()) as GeminiResponsePayload;
    } catch {
      throw new GeminiError("Invalid Gemini response", 502);
    }

    const parts = data.candidates?.[0]?.content?.parts ?? [];
    const rawText = parts.map((p) => p.text ?? "").join("").trim();
    if (!rawText) {
      throw new GeminiError("Invalid Gemini response", 502);
    }

    try {
      return JSON.parse(rawText) as T;
    } catch {
      throw new GeminiError("Invalid Gemini response", 502);
    }
  }

  throw lastError ?? new GeminiError("All Gemini models unavailable", 503);
}
