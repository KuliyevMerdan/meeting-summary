import { beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "@/app/api/summarize/route";
import { SummarizeError } from "@/lib/errors";
import { summarizeMeeting } from "@/lib/summarize";

vi.mock("@/lib/summarize", () => ({ summarizeMeeting: vi.fn() }));

const summarize = vi.mocked(summarizeMeeting);

function post(body: unknown): Request {
  return new Request("http://localhost/api/summarize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/summarize", () => {
  beforeEach(() => {
    summarize.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("возвращает резюме и задачи", async () => {
    const summary = {
      summary: "Команда договорилась выпустить первую версию в пятницу.",
      decisions: ["Выпустить первую версию в пятницу"],
      tasks: [{ title: "Подготовить макет", assignee: "Аня", deadline: null, quote: null }],
    };
    summarize.mockResolvedValue(summary);

    const response = await POST(post({ transcript: "Аня подготовит макет." }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(summary);
    expect(summarize).toHaveBeenCalledWith("Аня подготовит макет.");
  });

  it("не обращается к модели, если текст пустой", async () => {
    const response = await POST(post({ transcript: "  \n " }));

    expect(response.status).toBe(400);
    expect((await response.json()).error.code).toBe("EMPTY_TRANSCRIPT");
    expect(summarize).not.toHaveBeenCalled();
  });

  it("отклоняет слишком длинный текст", async () => {
    const response = await POST(post({ transcript: "а".repeat(60_001) }));

    expect(response.status).toBe(413);
    expect((await response.json()).error.code).toBe("TRANSCRIPT_TOO_LONG");
    expect(summarize).not.toHaveBeenCalled();
  });

  it.each([["не json"], [{ text: "нет поля transcript" }], [{ transcript: 42 }]])(
    "отклоняет некорректный запрос %#",
    async (body) => {
      const response = await POST(post(body));
      expect(response.status).toBe(400);
      expect((await response.json()).error.code).toBe("BAD_REQUEST");
    },
  );

  it("передаёт клиенту код и понятный текст ошибки модели", async () => {
    summarize.mockRejectedValue(new SummarizeError("AI_RATE_LIMITED"));

    const response = await POST(post({ transcript: "Текст встречи" }));
    const body = await response.json();

    expect(response.status).toBe(429);
    expect(body.error.code).toBe("AI_RATE_LIMITED");
    expect(body.error.message).toMatch(/Подождите минуту/);
  });

  it("не показывает пользователю детали неожиданной ошибки", async () => {
    summarize.mockRejectedValue(new Error("secret stack trace"));

    const response = await POST(post({ transcript: "Текст встречи" }));
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.error.code).toBe("INTERNAL");
    expect(JSON.stringify(body)).not.toContain("secret");
  });
});
