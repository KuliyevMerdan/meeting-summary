import type { MeetingSummary } from "./contract";

// Последняя проверка ответа модели перед отправкой пользователю.
// Схема гарантирует форму JSON, а здесь чистим содержимое:
// пустые строки превращаем в null, а цитату оставляем, только если она
// действительно есть в расшифровке. Так пользователь видит лишь настоящие цитаты.

function cleanText(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed.length > 0 ? trimmed : null;
}

function comparable(text: string): string {
  return text
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[«»"“”„'’]/g, "")
    .replace(/[\s\u00a0]+/g, " ")
    .trim();
}

export function quoteAppearsIn(quote: string, transcript: string): boolean {
  const needle = comparable(quote).replace(/^[.…\s]+|[.…\s]+$/g, "");
  return needle.length > 0 && comparable(transcript).includes(needle);
}

export function normalizeSummary(raw: MeetingSummary, transcript: string): MeetingSummary {
  const tasks = raw.tasks.flatMap((task) => {
    const title = cleanText(task.title);
    if (!title) return [];
    const quote = cleanText(task.quote);
    return [
      {
        title,
        assignee: cleanText(task.assignee),
        deadline: cleanText(task.deadline),
        quote: quote && quoteAppearsIn(quote, transcript) ? quote : null,
      },
    ];
  });

  return {
    summary: raw.summary.trim(),
    decisions: raw.decisions.map((item) => item.trim()).filter(Boolean),
    tasks,
  };
}
