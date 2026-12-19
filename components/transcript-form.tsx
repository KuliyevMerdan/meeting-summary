"use client";

import { type KeyboardEvent, type Ref, useEffect, useState } from "react";

import { SAMPLES } from "@/lib/samples";
import { MAX_TRANSCRIPT_LENGTH, formatCount } from "@/lib/transcript";

import { AlertIcon, ArrowRightIcon, Spinner } from "./icons";

type Props = {
  ref: Ref<HTMLTextAreaElement>;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  validationError: string | null;
};

const PLACEHOLDER =
  "Вставьте сюда текст встречи: расшифровку из Zoom, Google Meet или Teams, стенограмму или заметки. Подойдёт как есть — с именами и таймкодами.";

function useModifierKeyLabel(): string {
  const [label, setLabel] = useState("Ctrl");
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setLabel("⌘");
  }, []);
  return label;
}

export function TranscriptForm({ ref, value, onChange, onSubmit, isLoading, validationError }: Props) {
  const modifierKey = useModifierKeyLabel();
  const isEmpty = value.length === 0;
  const isTooLong = value.length > MAX_TRANSCRIPT_LENGTH;

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      if (!isLoading) onSubmit();
    }
  }

  return (
    <section className="card flex flex-col p-5 sm:p-6" aria-labelledby="transcript-label">
      <div className="flex items-center justify-between gap-3">
        <label id="transcript-label" htmlFor="transcript" className="section-label">
          Расшифровка встречи
        </label>
        <span className={`text-xs tabular-nums ${isTooLong ? "font-medium text-danger" : "text-muted"}`}>
          {formatCount(value.length)} / {formatCount(MAX_TRANSCRIPT_LENGTH)}
        </span>
      </div>

      <textarea
        ref={ref}
        id="transcript"
        name="transcript"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={PLACEHOLDER}
        spellCheck={false}
        aria-invalid={validationError ? true : undefined}
        aria-describedby={validationError ? "transcript-error" : "transcript-hint"}
        className="mt-3 min-h-[300px] w-full resize-y rounded-xl border border-line-strong bg-white px-4 py-3.5 text-[15px] leading-relaxed text-ink shadow-[inset_0_1px_2px_rgb(28_27_24/0.04)] transition-[border-color,box-shadow] outline-none placeholder:text-faint focus:border-accent focus:shadow-[0_0_0_4px_rgb(31_92_77/0.12)] aria-[invalid=true]:border-danger aria-[invalid=true]:focus:shadow-[0_0_0_4px_rgb(163_63_38/0.12)] lg:min-h-[380px]"
      />

      {validationError ? (
        <p id="transcript-error" role="alert" className="mt-2.5 flex items-start gap-2 text-sm text-danger">
          <AlertIcon className="mt-0.5 size-4 shrink-0" />
          {validationError}
        </p>
      ) : (
        <p id="transcript-hint" className="mt-2.5 text-sm text-muted">
          Модель выделит договорённости и задачи. Ответственных и сроки укажет, только если их назвали.
        </p>
      )}

      {isEmpty && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm text-muted">Нет текста под рукой? Пример:</span>
          {SAMPLES.map((sample) => (
            <button key={sample.id} type="button" className="chip" onClick={() => onChange(sample.text)}>
              {sample.label}
            </button>
          ))}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-5">
        <button type="button" className="btn btn-primary" onClick={onSubmit} disabled={isLoading}>
          {isLoading ? (
            <>
              <Spinner className="size-4" />
              Подводим итоги…
            </>
          ) : (
            <>
              Подвести итоги
              <ArrowRightIcon className="size-4" />
            </>
          )}
        </button>
        {!isEmpty && (
          <button type="button" className="btn btn-ghost" onClick={() => onChange("")}>
            Очистить
          </button>
        )}
        <span className="ml-auto hidden items-center gap-1 text-xs text-muted sm:inline-flex">
          <kbd>{modifierKey}</kbd>
          <span aria-hidden="true">+</span>
          <kbd>Enter</kbd>
        </span>
      </div>
    </section>
  );
}
