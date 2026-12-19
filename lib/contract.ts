// Контракт между браузером и сервером: что отправляем и что получаем.
// Файл без зависимостей, поэтому его можно импортировать и в клиент, и на сервер.

export type MeetingTask = {
  /** Что нужно сделать, кратко, с глагола. */
  title: string;
  /** Ответственный, если его назвали на встрече. Иначе null. */
  assignee: string | null;
  /** Срок, если его назвали именно для этой задачи. Иначе null. */
  deadline: string | null;
  /** Дословная цитата из расшифровки, откуда взялась задача. */
  quote: string | null;
};

export type MeetingSummary = {
  /** 1–3 предложения: о чём говорили и к чему пришли. */
  summary: string;
  /** Принятые решения и договорённости. */
  decisions: string[];
  /** Пустой массив означает, что задач на встрече не обсуждали. */
  tasks: MeetingTask[];
};

export type SummarizeRequest = { transcript: string };

export type ErrorCode =
  | "BAD_REQUEST"
  | "EMPTY_TRANSCRIPT"
  | "TRANSCRIPT_TOO_LONG"
  | "AI_NOT_CONFIGURED"
  | "AI_RATE_LIMITED"
  | "AI_UNAVAILABLE"
  | "AI_REFUSED"
  | "AI_BAD_RESPONSE"
  | "TIMEOUT"
  | "NETWORK"
  | "INTERNAL";

export type ApiError = { code: ErrorCode; message: string };

export type SummarizeErrorResponse = { error: ApiError };
