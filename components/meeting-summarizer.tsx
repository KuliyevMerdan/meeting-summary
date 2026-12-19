"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { ApiError, MeetingSummary } from "@/lib/contract";
import { CLIENT_TIMEOUT_MS, requestSummary } from "@/lib/client-api";
import { checkTranscript, transcriptIssueMessage } from "@/lib/transcript";

import { ResultPanel } from "./result-panel";
import { TranscriptForm } from "./transcript-form";

export type ViewState =
  | { status: "idle" }
  | { status: "loading"; startedAt: number }
  | { status: "success"; summary: MeetingSummary; transcript: string }
  | { status: "error"; error: ApiError };

/**
 * Главный компонент: хранит текст встречи и состояние обработки.
 * Текст живёт отдельно от результата, поэтому при ошибке он не теряется.
 */
export function MeetingSummarizer() {
  const [transcript, setTranscript] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [view, setView] = useState<ViewState>({ status: "idle" });

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<AbortController | null>(null);

  // Прерываем незавершённый запрос, если пользователь ушёл со страницы.
  useEffect(() => () => requestRef.current?.abort("unmount"), []);

  // Когда появился результат или ошибка — переводим фокус туда (и прокручиваем на телефоне).
  useEffect(() => {
    if (view.status !== "success" && view.status !== "error") return;
    const panel = resultRef.current;
    if (!panel) return;
    panel.focus({ preventScroll: true });
    const { top, bottom } = panel.getBoundingClientRect();
    if (top < 0 || bottom > window.innerHeight) {
      panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [view.status]);

  const submit = useCallback(async () => {
    const issue = checkTranscript(transcript);
    if (issue) {
      // Пустой или слишком длинный текст: объясняем и не ходим на сервер.
      setValidationError(transcriptIssueMessage(issue, transcript.length));
      textareaRef.current?.focus();
      return;
    }
    setValidationError(null);

    requestRef.current?.abort("replaced");
    const controller = new AbortController();
    requestRef.current = controller;
    const timer = window.setTimeout(() => controller.abort("timeout"), CLIENT_TIMEOUT_MS);

    const submitted = transcript;
    setView({ status: "loading", startedAt: Date.now() });
    const outcome = await requestSummary(submitted, controller.signal);
    window.clearTimeout(timer);

    // Ответ на устаревший запрос (его заменил новый) игнорируем.
    if (requestRef.current !== controller) return;
    requestRef.current = null;

    if (outcome.ok) {
      setView({ status: "success", summary: outcome.summary, transcript: submitted });
    } else if ("cancelled" in outcome) {
      setView({ status: "idle" });
    } else {
      setView({ status: "error", error: outcome.error });
    }
  }, [transcript]);

  const cancel = useCallback(() => {
    requestRef.current?.abort("cancel");
  }, []);

  const changeTranscript = useCallback((value: string) => {
    setTranscript(value);
    setValidationError(null);
  }, []);

  const isLoading = view.status === "loading";
  const isStale = view.status === "success" && view.transcript !== transcript;

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-6">
      <TranscriptForm
        ref={textareaRef}
        value={transcript}
        onChange={changeTranscript}
        onSubmit={submit}
        isLoading={isLoading}
        validationError={validationError}
      />
      <ResultPanel
        ref={resultRef}
        view={view}
        isStale={isStale}
        onRetry={submit}
        onCancel={cancel}
      />
    </div>
  );
}
