import type { ApiError, ErrorCode } from "./contract";
import { MAX_TRANSCRIPT_LENGTH, formatCount } from "./transcript";

// Тексты ошибок для пользователя: что случилось и что делать дальше.
// Технические подробности остаются в логах сервера.
export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  BAD_REQUEST: "Не удалось прочитать запрос. Обновите страницу и попробуйте снова.",
  EMPTY_TRANSCRIPT: "Вставьте текст встречи — поле пустое или содержит только пробелы.",
  TRANSCRIPT_TOO_LONG: `Текст длиннее ${formatCount(
    MAX_TRANSCRIPT_LENGTH,
  )} символов. Сократите расшифровку или разбейте её на части.`,
  AI_NOT_CONFIGURED:
    "У сервера нет доступа к языковой модели: проверьте ключ и настройки Vercel AI Gateway (см. README).",
  AI_RATE_LIMITED: "Сейчас слишком много запросов к модели. Подождите минуту и повторите.",
  AI_UNAVAILABLE: "Языковая модель временно недоступна. Попробуйте ещё раз через минуту.",
  AI_REFUSED: "Модель отказалась обрабатывать этот текст. Проверьте, что это расшифровка встречи.",
  AI_BAD_RESPONSE: "Модель вернула неполный ответ. Обычно помогает просто повторить запрос.",
  TIMEOUT: "Модель отвечала слишком долго. Повторите запрос или сократите текст.",
  NETWORK: "Нет связи с сервером. Проверьте интернет и повторите запрос.",
  INTERNAL: "На сервере что-то пошло не так. Попробуйте ещё раз.",
};

export const ERROR_STATUS: Record<ErrorCode, number> = {
  BAD_REQUEST: 400,
  EMPTY_TRANSCRIPT: 400,
  TRANSCRIPT_TOO_LONG: 413,
  AI_NOT_CONFIGURED: 503,
  AI_RATE_LIMITED: 429,
  AI_UNAVAILABLE: 503,
  AI_REFUSED: 422,
  AI_BAD_RESPONSE: 502,
  TIMEOUT: 504,
  NETWORK: 503,
  INTERNAL: 500,
};

export function apiError(code: ErrorCode): ApiError {
  return { code, message: ERROR_MESSAGES[code] };
}

/** Ошибка обработки с кодом, который понимает клиент. */
export class SummarizeError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode, options?: { cause?: unknown }) {
    super(ERROR_MESSAGES[code], options);
    this.name = "SummarizeError";
    this.code = code;
  }
}
