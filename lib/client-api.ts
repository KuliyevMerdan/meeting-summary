import type { ApiError, MeetingSummary, SummarizeRequest } from "./contract";
import { apiError } from "./errors";

export type SummaryOutcome =
  | { ok: true; summary: MeetingSummary }
  | { ok: false; error: ApiError }
  | { ok: false; cancelled: true };

/** Сколько ждём ответа сервера, прежде чем показать ошибку. */
export const CLIENT_TIMEOUT_MS = 70_000;

function isApiError(value: unknown): value is { error: ApiError } {
  if (typeof value !== "object" || value === null || !("error" in value)) return false;
  const error = (value as { error: unknown }).error;
  return (
    typeof error === "object" &&
    error !== null &&
    typeof (error as ApiError).code === "string" &&
    typeof (error as ApiError).message === "string"
  );
}

function isMeetingSummary(value: unknown): value is MeetingSummary {
  if (typeof value !== "object" || value === null) return false;
  const data = value as MeetingSummary;
  return typeof data.summary === "string" && Array.isArray(data.decisions) && Array.isArray(data.tasks);
}

/**
 * Отправляет текст встречи на сервер. Не бросает исключений:
 * любой исход (успех, ошибка, отмена) возвращается как значение.
 */
export async function requestSummary(transcript: string, signal: AbortSignal): Promise<SummaryOutcome> {
  const body: SummarizeRequest = { transcript };
  let response: Response;
  try {
    response = await fetch("/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch {
    if (signal.aborted) {
      return signal.reason === "timeout" ? { ok: false, error: apiError("TIMEOUT") } : { ok: false, cancelled: true };
    }
    return { ok: false, error: apiError("NETWORK") };
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    if (isApiError(payload)) return { ok: false, error: payload.error };
    // Ответ не от нашего API (например, таймаут платформы) — подбираем понятный текст по статусу.
    return { ok: false, error: apiError(response.status === 504 ? "TIMEOUT" : "INTERNAL") };
  }

  if (!isMeetingSummary(payload)) return { ok: false, error: apiError("AI_BAD_RESPONSE") };
  return { ok: true, summary: payload };
}
