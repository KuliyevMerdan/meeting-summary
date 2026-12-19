import type { ApiError } from "@/lib/contract";

import { AlertIcon, RetryIcon } from "./icons";

type Props = { error: ApiError; onRetry: () => void };

export function ErrorState({ error, onRetry }: Props) {
  return (
    <div role="alert" className="flex h-full flex-col p-6 sm:p-8">
      <p className="section-label">Итоги</p>
      <span className="mt-6 flex size-12 items-center justify-center rounded-full bg-danger-soft text-danger">
        <AlertIcon className="size-6" />
      </span>
      <h2 className="mt-5 font-serif text-[26px] leading-tight font-medium tracking-[-0.01em]">
        Не удалось подвести итоги
      </h2>
      <p className="mt-2 max-w-[440px] text-[15px] leading-relaxed text-ink-soft">{error.message}</p>

      <div className="mt-6">
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          <RetryIcon className="size-4" />
          Повторить
        </button>
      </div>
      <p className="mt-4 text-sm text-muted">Текст встречи на месте — вводить его заново не нужно.</p>
    </div>
  );
}
