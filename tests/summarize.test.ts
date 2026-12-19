import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";

import { SummarizeError } from "@/lib/errors";
import { extractSummary, toSummarizeError } from "@/lib/summarize";

function apiError<T extends new (...args: never[]) => Anthropic.APIError>(ErrorClass: T, status: number) {
  const Ctor = ErrorClass as unknown as new (
    status: number,
    error: object,
    message: string,
    headers: Headers,
  ) => Anthropic.APIError;
  return new Ctor(status, {}, "test", new Headers());
}

describe("toSummarizeError", () => {
  it.each([
    [new Anthropic.APIConnectionTimeoutError(), "TIMEOUT"],
    [new Anthropic.APIConnectionError({ message: "offline" }), "AI_UNAVAILABLE"],
    [apiError(Anthropic.AuthenticationError, 401), "AI_NOT_CONFIGURED"],
    [apiError(Anthropic.PermissionDeniedError, 403), "AI_NOT_CONFIGURED"],
    [apiError(Anthropic.RateLimitError, 429), "AI_RATE_LIMITED"],
    [apiError(Anthropic.InternalServerError, 529), "AI_UNAVAILABLE"],
    [apiError(Anthropic.APIError, 402), "AI_UNAVAILABLE"],
    [new SyntaxError("Unexpected token"), "AI_BAD_RESPONSE"],
  ])("%s → %s", (error, code) => {
    expect(toSummarizeError(error).code).toBe(code);
  });

  it("не меняет уже готовую ошибку", () => {
    const error = new SummarizeError("AI_REFUSED");
    expect(toSummarizeError(error)).toBe(error);
  });
});

describe("extractSummary", () => {
  const parsed = { summary: "Итог", decisions: [], tasks: [] };

  it("возвращает итоги из нормального ответа", () => {
    expect(extractSummary({ stop_reason: "end_turn", parsed_output: parsed }, "текст")).toEqual(parsed);
  });

  it("сообщает об отказе модели", () => {
    expect(() => extractSummary({ stop_reason: "refusal", parsed_output: null }, "текст")).toThrow(
      expect.objectContaining({ code: "AI_REFUSED" }),
    );
  });

  it("не отдаёт обрезанный или пустой ответ", () => {
    expect(() => extractSummary({ stop_reason: "max_tokens", parsed_output: parsed }, "текст")).toThrow(
      expect.objectContaining({ code: "AI_BAD_RESPONSE" }),
    );
    expect(() => extractSummary({ stop_reason: "end_turn", parsed_output: null }, "текст")).toThrow(
      expect.objectContaining({ code: "AI_BAD_RESPONSE" }),
    );
  });
});
