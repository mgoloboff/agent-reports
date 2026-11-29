"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, Suspense } from "react";
import Link from "next/link";
import { renderMarkdown } from "@/lib/markdown";

function NewReportContent() {
  const params = useSearchParams();
  const prompt = params.get("prompt") ?? "";

  const [markdown, setMarkdown] = useState("");
  const [status, setStatus] = useState<"idle" | "generating" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const hasStarted = useRef(false);

  useEffect(() => {
    if (!prompt || hasStarted.current) return;
    hasStarted.current = true;

    setStatus("generating");

    fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    })
      .then((res) => {
        if (!res.body) throw new Error("No response body");
        const reader = res.body.getReader();
        const decoder = new TextDecoder();

        const read = () => {
          reader.read().then(({ done, value }) => {
            if (done) {
              setStatus("done");
              return;
            }

            const chunk = decoder.decode(value);
            const lines = chunk.split("\n");

            for (const line of lines) {
              if (!line.startsWith("data: ")) continue;
              const raw = line.slice(6);
              if (raw === "[DONE]") {
                setStatus("done");
                return;
              }
              try {
                const parsed = JSON.parse(raw);
                if (parsed.error) {
                  setError(parsed.error);
                  setStatus("error");
                  return;
                }
                if (parsed.text) {
                  setMarkdown((prev) => prev + parsed.text);
                }
              } catch {
                // skip malformed lines
              }
            }

            read();
          });
        };

        read();
      })
      .catch((err) => {
        setError(err.message);
        setStatus("error");
      });
  }, [prompt]);

  if (!prompt) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400">
        <div className="text-center">
          <p className="mb-4">No prompt provided.</p>
          <Link href="/" className="text-indigo-400 hover:text-indigo-300">
            ← Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <header className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="w-6 h-6 rounded bg-indigo-500 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2 3h10M2 7h7M2 11h9" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <span className="font-semibold text-sm tracking-tight">Reports Agent</span>
          </Link>
        </div>
        <div className="flex items-center gap-3">
          {status === "generating" && (
            <span className="text-xs text-zinc-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
              Generating…
            </span>
          )}
          {status === "done" && (
            <span className="text-xs text-emerald-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Done
            </span>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 pt-10 pb-24">
        <p className="text-xs text-zinc-500 uppercase tracking-widest mb-6">{prompt}</p>

        {error && (
          <div className="bg-red-950 border border-red-800 text-red-300 rounded-lg px-4 py-3 text-sm mb-6">
            {error}
          </div>
        )}

        {markdown ? (
          <article
            className="prose prose-invert prose-zinc max-w-none"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(markdown) }}
          />
        ) : status === "generating" ? (
          <div className="space-y-3">
            {[80, 60, 90, 50, 70].map((w, i) => (
              <div
                key={i}
                className="h-4 bg-zinc-800 rounded animate-pulse"
                style={{ width: `${w}%` }}
              />
            ))}
          </div>
        ) : null}
      </main>
    </div>
  );
}

export default function NewReportPage() {
  return (
    <Suspense>
      <NewReportContent />
    </Suspense>
  );
}
