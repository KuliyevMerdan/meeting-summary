// Проверка текста встречи. Одна и та же функция работает в браузере
// (чтобы не отправлять пустой запрос) и на сервере (чтобы не доверять клиенту).

export const MAX_TRANSCRIPT_LENGTH = 60_000;

export type TranscriptIssue = "EMPTY" | "TOO_LONG";

export function checkTranscript(text: string): TranscriptIssue | null {
  if (text.trim().length === 0) return "EMPTY";
  if (text.length > MAX_TRANSCRIPT_LENGTH) return "TOO_LONG";
  return null;
}

const numberFormat = new Intl.NumberFormat("ru-RU");

export function formatCount(value: number): string {
  return numberFormat.format(value);
}

export function transcriptIssueMessage(issue: TranscriptIssue, length: number): string {
  if (issue === "EMPTY") {
    return "Вставьте текст встречи — поле пустое или содержит только пробелы.";
  }
  return `Текст слишком длинный: ${formatCount(length)} символов при лимите ${formatCount(
    MAX_TRANSCRIPT_LENGTH,
  )}. Сократите расшифровку или разбейте её на части.`;
}
