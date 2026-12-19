import { afterEach, describe, expect, it, vi } from "vitest";

import { requestSummary } from "@/lib/client-api";

const fetchMock = vi.fn<typeof fetch>();
vi.stubGlobal("fetch", fetchMock);

afterEach(() => fetchMock.mockReset());

const signal = () => new AbortController().signal;

describe("requestSummary", () => {
  it("возвращает итоги при успешном ответе", async () => {
    const summary = { summary: "Итог", decisions: [], tasks: [] };
    fetchMock.mockResolvedValue(Response.json(summary));

    await expect(requestSummary("текст", signal())).resolves.toEqual({ ok: true, summary });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/summarize",
      expect.objectContaining({ method: "POST", body: JSON.stringify({ transcript: "текст" }) }),
    );
  });

  it("передаёт ошибку сервера как есть", async () => {
    const error = { code: "AI_UNAVAILABLE", message: "Модель недоступна" };
    fetchMock.mockResolvedValue(Response.json({ error }, { status: 503 }));

    await expect(requestSummary("текст", signal())).resolves.toEqual({ ok: false, error });
  });

  it("сообщает о таймауте, если платформа вернула 504 без нашего JSON", async () => {
    fetchMock.mockResolvedValue(new Response("<html>Gateway Timeout</html>", { status: 504 }));

    const outcome = await requestSummary("текст", signal());
    expect(outcome).toMatchObject({ ok: false, error: { code: "TIMEOUT" } });
  });

  it("сообщает о проблеме с сетью", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    const outcome = await requestSummary("текст", signal());
    expect(outcome).toMatchObject({ ok: false, error: { code: "NETWORK" } });
  });

  it("различает отмену пользователем и таймаут", async () => {
    fetchMock.mockRejectedValue(new DOMException("aborted", "AbortError"));

    const cancelled = new AbortController();
    cancelled.abort("cancel");
    await expect(requestSummary("текст", cancelled.signal)).resolves.toEqual({ ok: false, cancelled: true });

    const timedOut = new AbortController();
    timedOut.abort("timeout");
    await expect(requestSummary("текст", timedOut.signal)).resolves.toMatchObject({
      ok: false,
      error: { code: "TIMEOUT" },
    });
  });

  it("не показывает ответ неожиданной формы", async () => {
    fetchMock.mockResolvedValue(Response.json({ foo: "bar" }));

    const outcome = await requestSummary("текст", signal());
    expect(outcome).toMatchObject({ ok: false, error: { code: "AI_BAD_RESPONSE" } });
  });
});
