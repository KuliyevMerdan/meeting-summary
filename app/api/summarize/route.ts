import type { ErrorCode, SummarizeErrorResponse } from "@/lib/contract";
import { ERROR_STATUS, SummarizeError, apiError } from "@/lib/errors";
import { SummarizeRequestSchema } from "@/lib/schema";
import { summarizeMeeting } from "@/lib/summarize";
import { checkTranscript } from "@/lib/transcript";

// Модель обычно отвечает за 5–20 секунд; оставляем запас.
export const maxDuration = 60;

function errorResponse(code: ErrorCode): Response {
  const body: SummarizeErrorResponse = { error: apiError(code) };
  return Response.json(body, { status: ERROR_STATUS[code] });
}

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("BAD_REQUEST");
  }

  const parsed = SummarizeRequestSchema.safeParse(body);
  if (!parsed.success) return errorResponse("BAD_REQUEST");

  // Клиент тоже проверяет текст, но сервер не полагается на это.
  const { transcript } = parsed.data;
  const issue = checkTranscript(transcript);
  if (issue === "EMPTY") return errorResponse("EMPTY_TRANSCRIPT");
  if (issue === "TOO_LONG") return errorResponse("TRANSCRIPT_TOO_LONG");

  try {
    const summary = await summarizeMeeting(transcript);
    return Response.json(summary);
  } catch (error) {
    const failure = error instanceof SummarizeError ? error : new SummarizeError("INTERNAL", { cause: error });
    // В лог пишем причину, но не сам текст встречи.
    console.error(`[summarize] ${failure.code}`, failure.cause ?? failure);
    return errorResponse(failure.code);
  }
}
