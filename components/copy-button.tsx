"use client";

import { useEffect, useState } from "react";

import { CheckIcon, CopyIcon } from "./icons";

type CopyStatus = "idle" | "copied" | "failed";

export function CopyButton({ getText }: { getText: () => string }) {
  const [status, setStatus] = useState<CopyStatus>("idle");

  useEffect(() => {
    if (status === "idle") return;
    const id = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(id);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(getText());
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <button type="button" className="btn btn-ghost -mr-3" onClick={copy} aria-live="polite">
      {status === "copied" ? (
        <>
          <CheckIcon className="size-4 text-accent" />
          Скопировано
        </>
      ) : status === "failed" ? (
        "Не удалось скопировать"
      ) : (
        <>
          <CopyIcon className="size-4" />
          Скопировать итоги
        </>
      )}
    </button>
  );
}
