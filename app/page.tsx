"use client";

import { useCallback, useState } from "react";

import { DepthTabs } from "@/components/DepthTabs";
import { ErrorBanner } from "@/components/ErrorBanner";
import { ExplanationCard } from "@/components/ExplanationCard";
import type { DepthKey, ExplainResponse, Explanation } from "@/lib/types";

export default function Home() {
  const [input, setInput] = useState("");
  const [depth, setDepth] = useState<DepthKey>("five_year_old");
  const [explanation, setExplanation] = useState<Explanation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleExplain = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed) {
      setValidationError("Please paste some text or a link first.");
      return;
    }

    setValidationError(null);
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });

      const payload = (await res.json()) as ExplainResponse;

      if (!payload.ok) {
        setError(payload.error);
        return;
      }

      setExplanation(payload.data);
    } catch {
      setError(
        "Couldn't reach the explanation service. Check your connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, [input]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        void handleExplain();
      }
    },
    [handleExplain]
  );

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-8 px-5 py-12 sm:py-20">
      <header className="space-y-3 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl">
          ELI-OSU
        </h1>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-neutral-500 sm:text-base">
          Paste a paper abstract, an arXiv link, or any dense technical concept.
          Get it explained at three depths.
        </p>
      </header>

      <section className="space-y-3">
        <label htmlFor="concept" className="sr-only">
          Paper abstract, arXiv link, or technical concept
        </label>
        <textarea
          id="concept"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (validationError) setValidationError(null);
          }}
          onKeyDown={handleKeyDown}
          rows={6}
          placeholder="Paste an abstract, an arXiv link (e.g. arxiv.org/abs/1706.03762), or describe a concept…"
          aria-invalid={Boolean(validationError)}
          className={`w-full resize-y rounded-2xl border bg-white px-4 py-3.5 text-[15px] leading-relaxed text-neutral-900 shadow-sm transition-colors placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-accent/40 ${
            validationError
              ? "border-red-300 focus:border-red-400"
              : "border-neutral-200 focus:border-accent"
          }`}
        />

        <div className="flex items-center justify-between gap-3">
          <p
            className={`text-xs ${
              validationError ? "text-red-600" : "text-neutral-400"
            }`}
          >
            {validationError ?? "Tip: press ⌘/Ctrl + Enter to explain."}
          </p>
          <button
            type="button"
            onClick={() => void handleExplain()}
            disabled={isLoading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <svg
                  className="h-4 w-4 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  />
                </svg>
                Explaining…
              </>
            ) : (
              "Explain"
            )}
          </button>
        </div>
      </section>

      <ErrorBanner message={error} onDismiss={() => setError(null)} />

      <section className="space-y-4">
        <DepthTabs value={depth} onChange={setDepth} disabled={isLoading} />
        <ExplanationCard
          explanation={explanation}
          depth={depth}
          isLoading={isLoading}
        />
      </section>

      <footer className="mt-auto pt-6 text-center text-xs text-neutral-400">
        Powered by Anthropic Claude · Explanations may be imperfect — verify
        before citing.
      </footer>
    </main>
  );
}
