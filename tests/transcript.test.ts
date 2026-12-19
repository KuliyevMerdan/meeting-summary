import { describe, expect, it } from "vitest";

import { MAX_TRANSCRIPT_LENGTH, checkTranscript, transcriptIssueMessage } from "@/lib/transcript";

describe("checkTranscript", () => {
  it("считает пустой текст и текст из одних пробелов пустым", () => {
    expect(checkTranscript("")).toBe("EMPTY");
    expect(checkTranscript("   \n\t  ")).toBe("EMPTY");
    expect(checkTranscript("\u00a0\u00a0")).toBe("EMPTY");
  });

  it("пропускает обычный текст", () => {
    expect(checkTranscript("Аня подготовит макет.")).toBeNull();
  });

  it("ограничивает длину", () => {
    expect(checkTranscript("а".repeat(MAX_TRANSCRIPT_LENGTH))).toBeNull();
    expect(checkTranscript("а".repeat(MAX_TRANSCRIPT_LENGTH + 1))).toBe("TOO_LONG");
  });

  it("называет длину и лимит в сообщении о слишком длинном тексте", () => {
    const message = transcriptIssueMessage("TOO_LONG", 61_234);
    expect(message).toContain("61\u00a0234");
    expect(message).toContain("60\u00a0000");
  });
});
