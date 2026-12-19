import { describe, expect, it } from "vitest";

import { normalizeSummary, quoteAppearsIn } from "@/lib/normalize";

const transcript = "Договорились выпустить первую версию в пятницу. Аня подготовит макет, Борис проверит форму.";

describe("quoteAppearsIn", () => {
  it("находит цитату без учёта регистра, кавычек, «ё» и лишних пробелов", () => {
    expect(quoteAppearsIn("аня  подготовит МАКЕТ", transcript)).toBe(true);
    expect(quoteAppearsIn("«Борис проверит форму.»", transcript)).toBe(true);
    expect(quoteAppearsIn("Всё ясно", "Все ясно")).toBe(true);
  });

  it("не принимает пересказ вместо цитаты", () => {
    expect(quoteAppearsIn("Аня сделает дизайн", transcript)).toBe(false);
    expect(quoteAppearsIn("   ", transcript)).toBe(false);
  });
});

describe("normalizeSummary", () => {
  it("чистит строки, превращает пустые значения в null и убирает выдуманные цитаты", () => {
    const result = normalizeSummary(
      {
        summary: "  Команда договорилась о релизе.  ",
        decisions: ["Релиз в пятницу", "  "],
        tasks: [
          { title: " Подготовить макет ", assignee: " Аня ", deadline: "", quote: "Аня подготовит макет" },
          { title: "Проверить форму", assignee: "Борис", deadline: "  ", quote: "Борис сделает проверку" },
          { title: "   ", assignee: null, deadline: null, quote: null },
        ],
      },
      transcript,
    );

    expect(result).toEqual({
      summary: "Команда договорилась о релизе.",
      decisions: ["Релиз в пятницу"],
      tasks: [
        { title: "Подготовить макет", assignee: "Аня", deadline: null, quote: "Аня подготовит макет" },
        { title: "Проверить форму", assignee: "Борис", deadline: null, quote: null },
      ],
    });
  });
});
