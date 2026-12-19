const PREVIEW = [
  { title: "Резюме", text: "О чём говорили и к чему пришли — в двух-трёх предложениях." },
  { title: "Договорённости", text: "Что решили: даты, выбранные варианты, отказ от идей." },
  { title: "Задачи", text: "Кто и что делает. Срок — если его назвали именно для этой задачи." },
];

export function IdleState() {
  return (
    <div className="flex h-full flex-col p-6 sm:p-8">
      <p className="section-label">Итоги</p>
      <h2 className="mt-3 font-serif text-[26px] leading-tight font-medium tracking-[-0.01em]">
        Здесь появятся итоги встречи
      </h2>

      <ol className="mt-7 space-y-5">
        {PREVIEW.map((item, index) => (
          <li key={item.title} className="grid grid-cols-[auto_1fr] gap-x-4">
            <span className="mt-0.5 font-mono text-xs text-faint tabular-nums">0{index + 1}</span>
            <div>
              <p className="font-medium">{item.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{item.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div aria-hidden="true" className="mt-9 space-y-3 rounded-xl border border-dashed border-line-strong p-5">
        <div className="h-2.5 w-3/4 rounded-full bg-line" />
        <div className="h-2.5 w-11/12 rounded-full bg-line/70" />
        <div className="h-2.5 w-2/3 rounded-full bg-line/70" />
        <div className="flex gap-2 pt-2">
          <div className="h-6 w-20 rounded-md bg-accent-soft" />
          <div className="h-6 w-16 rounded-md border border-dashed border-line-strong" />
        </div>
      </div>
    </div>
  );
}
