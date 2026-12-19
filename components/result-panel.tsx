"use client";

import type { Ref } from "react";

import { pluralize } from "@/lib/format";

import { ErrorState } from "./error-state";
import { IdleState } from "./idle-state";
import { LoadingState } from "./loading-state";
import type { ViewState } from "./meeting-summarizer";
import { SummaryView } from "./summary-view";

type Props = {
  ref: Ref<HTMLDivElement>;
  view: ViewState;
  isStale: boolean;
  onRetry: () => void;
  onCancel: () => void;
};

function announcement(view: ViewState): string {
  switch (view.status) {
    case "idle":
      return "";
    case "loading":
      return "Подводим итоги встречи…";
    case "success":
      return view.summary.tasks.length > 0
        ? `Итоги готовы: ${pluralize(view.summary.tasks.length, ["задача", "задачи", "задач"])}.`
        : "Итоги готовы. Задач на встрече не обсуждали.";
    case "error":
      return "";
  }
}

export function ResultPanel({ ref, view, isStale, onRetry, onCancel }: Props) {
  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-label="Итоги встречи"
      aria-busy={view.status === "loading"}
      className="card scroll-mt-4 overflow-hidden outline-none lg:min-h-[560px]"
    >
      <p className="sr-only" aria-live="polite">
        {announcement(view)}
      </p>
      {view.status === "idle" && <IdleState />}
      {view.status === "loading" && <LoadingState startedAt={view.startedAt} onCancel={onCancel} />}
      {view.status === "success" && <SummaryView summary={view.summary} isStale={isStale} onRefresh={onRetry} />}
      {view.status === "error" && <ErrorState error={view.error} onRetry={onRetry} />}
    </section>
  );
}
