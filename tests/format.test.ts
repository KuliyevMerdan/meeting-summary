import { describe, expect, it } from "vitest";

import { pluralize, summaryToText } from "@/lib/format";

describe("summaryToText", () => {
  it("собирает итоги в текст для чата", () => {
    const text = summaryToText({
      summary: "Команда договорилась выпустить первую версию в пятницу.",
      decisions: ["Релиз первой версии — в пятницу"],
      tasks: [
        { title: "Подготовить макет", assignee: "Аня", deadline: null, quote: null },
        { title: "Проверить форму", assignee: "Борис", deadline: "к среде", quote: null },
        { title: "Проверить мобильное приложение", assignee: null, deadline: null, quote: null },
      ],
    });

    expect(text).toBe(
      [
        "Резюме встречи",
        "Команда договорилась выпустить первую версию в пятницу.",
        "",
        "Договорились:",
        "• Релиз первой версии — в пятницу",
        "",
        "Задачи:",
        "• Подготовить макет — Аня",
        "• Проверить форму — Борис, срок: к среде",
        "• Проверить мобильное приложение",
      ].join("\n"),
    );
  });

  it("прямо пишет, что задач не было", () => {
    expect(summaryToText({ summary: "Обсудили конференцию.", decisions: [], tasks: [] })).toContain(
      "На встрече задач не обсуждали.",
    );
  });
});

describe("pluralize", () => {
  it.each([
    [1, "1 задача"],
    [3, "3 задачи"],
    [5, "5 задач"],
    [21, "21 задача"],
    [11, "11 задач"],
  ])("%i → %s", (count, expected) => {
    expect(pluralize(count, ["задача", "задачи", "задач"])).toBe(expected);
  });
});
