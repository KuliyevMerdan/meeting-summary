"use client";

import { useEffect, useState } from "react";

import { CheckIcon, Spinner } from "./icons";

// Этапы показываются по времени: это подсказка, чем занята модель,
// а не точный прогресс. Последний этап висит, пока не придёт ответ.
const STEPS = [
  { label: "Читаем расшифровку", after: 0 },
  { label: "Ищем договорённости и решения", after: 2_500 },
  { label: "Собираем задачи, ответственных и сроки", after: 6_000 },
];

type Props = { startedAt: number; onCancel: () => void };

export function LoadingState({ startedAt, onCancel }: Props) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setElapsed(Date.now() - startedAt), 250);
    return () => window.clearInterval(id);
  }, [startedAt]);

  const activeIndex = STEPS.findLastIndex((step) => elapsed >= step.after);

  return (
    <div className="flex h-full flex-col p-6 sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <p className="section-label">Итоги</p>
        <span className="text-xs text-muted tabular-nums">{Math.floor(elapsed / 1000)} с</span>
      </div>
      <h2 className="mt-3 flex items-center gap-3 font-serif text-[26px] leading-tight font-medium tracking-[-0.01em]">
        <Spinner className="size-6 text-accent" />
        Подводим итоги…
      </h2>

      <ol className="mt-6 space-y-2.5">
        {STEPS.map((step, index) => {
          const state = index < activeIndex ? "done" : index === activeIndex ? "active" : "pending";
          return (
            <li
              key={step.label}
              className={`flex items-center gap-3 text-[15px] transition-colors ${
                state === "pending" ? "text-faint" : state === "active" ? "text-ink" : "text-muted"
              }`}
            >
              <span
                className={`flex size-5 items-center justify-center rounded-full border ${
                  state === "done"
                    ? "border-accent bg-accent text-white"
                    : state === "active"
                      ? "border-accent text-accent"
                      : "border-line-strong"
                }`}
              >
                {state === "done" && <CheckIcon className="size-3" strokeWidth={2.5} />}
                {state === "active" && <span className="size-1.5 animate-pulse rounded-full bg-accent" />}
              </span>
              {step.label}
            </li>
          );
        })}
      </ol>

      <div aria-hidden="true" className="mt-9 space-y-3">
        <div className="skeleton h-3 w-11/12" />
        <div className="skeleton h-3 w-4/5" />
        <div className="skeleton h-3 w-2/3" />
        <div className="space-y-3 pt-6">
          {[0, 1].map((row) => (
            <div key={row} className="flex items-start gap-4">
              <div className="skeleton h-3 w-5" />
              <div className="flex-1 space-y-2.5">
                <div className="skeleton h-3.5 w-3/5" />
                <div className="flex gap-2">
                  <div className="skeleton h-6 w-20" />
                  <div className="skeleton h-6 w-24" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-4 pt-8 text-sm text-muted">
        <span>Обычно это занимает 5–20 секунд.</span>
        <button type="button" className="btn btn-ghost -mr-3" onClick={onCancel}>
          Отменить
        </button>
      </div>
    </div>
  );
}
