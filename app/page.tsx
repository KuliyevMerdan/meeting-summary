import { LogoMark } from "@/components/icons";
import { MeetingSummarizer } from "@/components/meeting-summarizer";

export default function HomePage() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[1180px] flex-col px-5 sm:px-8">
      <header className="flex items-center justify-between gap-4 py-5 sm:py-6">
        <div className="flex items-center gap-2.5">
          <LogoMark className="size-8" />
          <span className="text-[17px] font-semibold tracking-[-0.01em]">Итоги встречи</span>
        </div>
        <span className="hidden rounded-full border border-line-strong px-3 py-1 text-xs text-muted sm:inline-block">
          Claude Opus 5.5 · Vercel AI Gateway
        </span>
      </header>

      <section className="max-w-[760px] pt-6 pb-8 sm:pt-10 sm:pb-12">
        <h1 className="font-serif text-[clamp(2.1rem,4.6vw,3.4rem)] leading-[1.06] font-medium tracking-[-0.02em] text-balance">
          Вставьте расшифровку — получите <span className="marker">резюме и задачи</span>
        </h1>
        <p className="mt-4 max-w-[600px] text-[17px] leading-relaxed text-ink-soft sm:text-lg">
          Кто, что и к какому сроку — без перечитывания всей встречи. Ответственных и сроки показываем, только
          если их назвали вслух.
        </p>
      </section>

      <main className="flex-1">
        <MeetingSummarizer />
      </main>

      <footer className="mt-14 flex flex-col gap-2 border-t border-line py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>Текст встречи нужен только для одного запроса к модели — приложение его не хранит.</p>
        <p>Тестовое задание · 2026</p>
      </footer>
    </div>
  );
}
