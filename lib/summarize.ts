import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { getVercelOidcToken } from "@vercel/oidc";

import type { MeetingSummary } from "./contract";
import { SummarizeError } from "./errors";
import { normalizeSummary } from "./normalize";
import { SYSTEM_PROMPT, buildUserMessage } from "./prompt";
import { MeetingSummarySchema } from "./schema";

// Запросы к Claude идут через Vercel AI Gateway: он принимает формат
// Anthropic Messages API, поэтому используется официальный Anthropic SDK.
const AI_GATEWAY_URL = "https://ai-gateway.vercel.sh";

export const DEFAULT_MODEL = "anthropic/claude-opus-5.5";

export function getModel(): string {
  return process.env.AI_MODEL?.trim() || DEFAULT_MODEL;
}

/**
 * Ключ доступа к AI Gateway:
 * - AI_GATEWAY_API_KEY — для локального запуска;
 * - OIDC-токен — его Vercel сам выдаёт приложению после деплоя, ключ не нужен.
 */
async function getGatewayToken(): Promise<string> {
  const apiKey = process.env.AI_GATEWAY_API_KEY?.trim();
  if (apiKey) return apiKey;
  try {
    return await getVercelOidcToken();
  } catch (error) {
    throw new SummarizeError("AI_NOT_CONFIGURED", { cause: error });
  }
}

async function createClient(): Promise<Anthropic> {
  return new Anthropic({
    apiKey: null,
    authToken: await getGatewayToken(),
    baseURL: AI_GATEWAY_URL,
    timeout: 50_000,
    maxRetries: 1,
  });
}

/** Переводит ошибку SDK в код, понятный клиенту. Порядок: от частного к общему. */
export function toSummarizeError(error: unknown): SummarizeError {
  if (error instanceof SummarizeError) return error;
  if (error instanceof Anthropic.APIConnectionTimeoutError) {
    return new SummarizeError("TIMEOUT", { cause: error });
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return new SummarizeError("AI_UNAVAILABLE", { cause: error });
  }
  // 401 — неверный ключ; 403 — доступ запрещён (например, AI Gateway требует привязать карту).
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return new SummarizeError("AI_NOT_CONFIGURED", { cause: error });
  }
  if (error instanceof Anthropic.RateLimitError) {
    return new SummarizeError("AI_RATE_LIMITED", { cause: error });
  }
  if (error instanceof Anthropic.APIError) {
    // 402 — закончились кредиты AI Gateway, 5xx/529 — модель перегружена или недоступна.
    return new SummarizeError("AI_UNAVAILABLE", { cause: error });
  }
  // Сюда попадают в том числе ошибки разбора JSON из ответа модели.
  return new SummarizeError("AI_BAD_RESPONSE", { cause: error });
}

type ModelReply = {
  stop_reason: string | null;
  parsed_output: MeetingSummary | null;
};

/** Проверяет, чем закончился ответ модели, и достаёт из него итоги. */
export function extractSummary(reply: ModelReply, transcript: string): MeetingSummary {
  if (reply.stop_reason === "refusal") throw new SummarizeError("AI_REFUSED");
  if (reply.stop_reason === "max_tokens" || !reply.parsed_output) {
    throw new SummarizeError("AI_BAD_RESPONSE");
  }
  return normalizeSummary(reply.parsed_output, transcript);
}

export async function summarizeMeeting(transcript: string): Promise<MeetingSummary> {
  try {
    const client = await createClient();
    const reply = await client.messages.parse({
      model: getModel(),
      max_tokens: 16_000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildUserMessage(transcript) }],
      output_config: {
        // Задача — извлечение фактов из текста, а не сложное рассуждение:
        // низкое усилие заметно ускоряет ответ.
        effort: "low",
        format: zodOutputFormat(MeetingSummarySchema),
      },
    });
    return extractSummary(reply, transcript);
  } catch (error) {
    throw toSummarizeError(error);
  }
}
