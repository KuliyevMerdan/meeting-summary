import type { ReactNode } from "react";

import type { MeetingSummary, MeetingTask } from "@/lib/contract";
import { pluralize, summaryToText } from "@/lib/format";

import { CopyButton } from "./copy-button";
import { CalendarIcon, CheckIcon, EmptyListIcon, PersonIcon, RetryIcon } from "./icons";

type Props = { summary: MeetingSummary; isStale: boolean; onRefresh: () => void };

export function SummaryView({ summary, isStale, onRefresh }: Props) {
  const { tasks, decisions } = summary;

  return (
    <article className="animate-rise">
      <header className="flex items-center justify-between gap-3 border-b border-line px-6 py-3.5 sm:px-8">
        <p className="section-label">Итоги</p>
        <CopyButton getText={() => summaryToText(summary)} />
      </header>

      {isStale && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line bg-marker/35 px-6 py-2.5 text-sm sm:px-8">
          <span className="text-ink-soft">Текст встречи изменился после обработки.</span>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 font-medium text-accent-strong underline-offset-4 hover:underline"
          >
            <RetryIcon className="size-3.5" />
            Обновить итоги
          </button>
        </div>
      )}

      <section className="px-6 pt-6 pb-7 sm:px-8" aria-labelledby="summary-heading">
        <h2 id="summary-heading" className="font-serif text-[22px] font-medium tracking-[-0.01em]">
          Резюме встречи
        </h2>
        <p className="mt-3 font-serif text-[18px] leading-[1.6] text-ink">{summary.summary}</p>

        {decisions.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-semibold text-ink-soft">Договорились</h3>
            <ul className="mt-2.5 space-y-2">
              {decisions.map((decision, index) => (
                <li key={index} className="flex items-start gap-2.5 text-[15px] leading-relaxed">
                  <CheckIcon className="mt-1 size-4 shrink-0 text-accent" strokeWidth={2.25} />
                  {decision}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="border-t border-line px-6 pt-6 pb-7 sm:px-8" aria-labelledby="tasks-heading">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="tasks-heading" className="font-serif text-[22px] font-medium tracking-[-0.01em]">
            Задачи
          </h2>
          {tasks.length > 0 && (
            <span className="text-sm text-muted">{pluralize(tasks.length, ["задача", "задачи", "задач"])}</span>
          )}
        </div>

        {tasks.length > 0 ? (
          <ol className="mt-2 divide-y divide-line">
            {tasks.map((task, index) => (
              <TaskItem key={index} task={task} index={index} />
            ))}
          </ol>
        ) : (
          <NoTasks />
        )}
      </section>
    </article>
  );
}

function TaskItem({ task, index }: { task: MeetingTask; index: number }) {
  return (
    <li className="grid grid-cols-[1.75rem_1fr] gap-x-2 py-4">
      <span className="pt-[3px] font-mono text-xs text-faint tabular-nums">
        {String(index + 1).padStart(2, "0")}
      </span>
      <div className="min-w-0">
        <p className="text-[16px] leading-snug font-medium">{task.title}</p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <TaskMeta
            label="Ответственный"
            value={task.assignee}
            empty="Ответственный не назван"
            icon={<PersonIcon className="size-3.5" />}
          />
          <TaskMeta
            label="Срок"
            value={task.deadline}
            empty="Срок не назван"
            icon={<CalendarIcon className="size-3.5" />}
          />
        </div>
        {task.quote && (
          <blockquote className="mt-3 border-l-2 border-line-strong pl-3 text-sm leading-relaxed text-muted">
            «{task.quote}»
          </blockquote>
        )}
      </div>
    </li>
  );
}

function TaskMeta({
  label,
  value,
  empty,
  icon,
}: {
  label: string;
  value: string | null;
  empty: string;
  icon: ReactNode;
}) {
  if (!value) {
    return (
      <span className="inline-flex h-7 items-center gap-1.5 rounded-md border border-dashed border-line-strong px-2 text-[13px] text-faint">
        {icon}
        {empty}
      </span>
    );
  }
  return (
    <span className="inline-flex h-7 items-center gap-1.5 rounded-md bg-accent-soft px-2 text-[13px] font-medium text-accent-strong">
      {icon}
      <span className="sr-only">{label}: </span>
      {value}
    </span>
  );
}

function NoTasks() {
  return (
    <div className="mt-4 flex items-start gap-4 rounded-xl border border-dashed border-line-strong bg-paper/60 px-5 py-5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card text-muted shadow-sm">
        <EmptyListIcon className="size-5" />
      </span>
      <div>
        <p className="font-medium">На встрече задач не обсуждали</p>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          В расшифровке нет договорённостей о том, кто и что должен сделать.
        </p>
      </div>
    </div>
  );
}
