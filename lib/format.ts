import type { MeetingSummary, MeetingTask } from "./contract";

export function formatTaskLine(task: MeetingTask): string {
  const details = [task.assignee, task.deadline ? `срок: ${task.deadline}` : null].filter(Boolean);
  return details.length > 0 ? `${task.title} — ${details.join(", ")}` : task.title;
}

/** Итоги обычным текстом — чтобы вставить в чат или письмо. */
export function summaryToText(result: MeetingSummary): string {
  const lines = ["Резюме встречи", result.summary];

  if (result.decisions.length > 0) {
    lines.push("", "Договорились:", ...result.decisions.map((item) => `• ${item}`));
  }

  lines.push("", "Задачи:");
  if (result.tasks.length === 0) {
    lines.push("На встрече задач не обсуждали.");
  } else {
    lines.push(...result.tasks.map((task) => `• ${formatTaskLine(task)}`));
  }

  return lines.join("\n");
}

const PLURAL = new Intl.PluralRules("ru-RU");

/** pluralize(3, ["задача", "задачи", "задач"]) → «3 задачи» */
export function pluralize(count: number, forms: [one: string, few: string, many: string]): string {
  const rule = PLURAL.select(count);
  const word = rule === "one" ? forms[0] : rule === "few" ? forms[1] : forms[2];
  return `${count} ${word}`;
}
