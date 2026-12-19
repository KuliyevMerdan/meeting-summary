import * as z from "zod/v4";

// JSON-схема ответа модели. Через structured outputs модель обязана вернуть
// ровно такую структуру, поэтому на сервере не нужно разбирать свободный текст.

const TaskSchema = z.object({
  title: z.string().describe("Что нужно сделать: кратко, с глагола в инфинитиве"),
  assignee: z
    .string()
    .nullable()
    .describe("Ответственный, только если его прямо назвали для этой задачи; иначе null"),
  deadline: z
    .string()
    .nullable()
    .describe("Срок, только если его прямо назвали для этой задачи; иначе null"),
  quote: z.string().nullable().describe("Короткий дословный фрагмент расшифровки, откуда взялась задача"),
});

export const MeetingSummarySchema = z.object({
  summary: z.string().describe("Резюме встречи в 1–3 предложениях"),
  decisions: z.array(z.string()).describe("Принятые решения и договорённости"),
  tasks: z.array(TaskSchema).describe("Задачи; пустой массив, если задач не обсуждали"),
});

export const SummarizeRequestSchema = z.object({
  transcript: z.string(),
});
