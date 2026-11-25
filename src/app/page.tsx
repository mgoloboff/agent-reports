import Link from "next/link";

const EXAMPLE_PROMPTS = [
  "Weekly product metrics summary",
  "Competitor analysis for Q4",
  "User research synthesis",
  "Sprint retrospective report",
  "Market opportunity brief",
];

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <header className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-indigo-500 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 3h10M2 7h7M2 11h9" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <span className="font-semibold text-sm tracking-tight">Reports Agent</span>
        </div>
        <nav className="flex gap-4 text-sm text-zinc-400">
          <Link href="/reports" className="hover:text-white transition-colors">History</Link>
        </nav>
      </header>

      <main className="max-w-2xl mx-auto px-6 pt-24 pb-16">
        <div className="mb-12">
          <h1 className="text-3xl font-semibold tracking-tight mb-3">
            What report do you need?
          </h1>
          <p className="text-zinc-400 text-base">
            Describe your report in plain language — the agent will research, structure, and write it for you.
          </p>
        </div>

        <form action="/reports/new" method="GET" className="mb-10">
          <div className="relative">
            <textarea
              name="prompt"
              placeholder="e.g. Write a competitive analysis of AI-powered design tools for a product team…"
              rows={4}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 resize-none focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <button
              type="submit"
              className="absolute bottom-3 right-3 bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors"
            >
              Generate
            </button>
          </div>
        </form>

        <div>
          <p className="text-xs text-zinc-500 uppercase tracking-widest mb-3">Try an example</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_PROMPTS.map((prompt) => (
              <Link
                key={prompt}
                href={`/reports/new?prompt=${encodeURIComponent(prompt)}`}
                className="text-sm bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white px-3 py-1.5 rounded-lg transition-colors"
              >
                {prompt}
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
