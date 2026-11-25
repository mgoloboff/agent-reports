import Link from "next/link";

export default function ReportsPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <header className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <div className="w-6 h-6 rounded bg-indigo-500 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 3h10M2 7h7M2 11h9" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <span className="font-semibold text-sm tracking-tight">Reports Agent</span>
        </Link>
        <Link
          href="/"
          className="text-sm bg-indigo-500 hover:bg-indigo-400 text-white px-4 py-1.5 rounded-lg transition-colors"
        >
          + New Report
        </Link>
      </header>

      <main className="max-w-2xl mx-auto px-6 pt-16 pb-24">
        <h1 className="text-2xl font-semibold mb-8">Report History</h1>
        <div className="text-zinc-500 text-sm bg-zinc-900 border border-zinc-800 rounded-xl px-6 py-10 text-center">
          <p>No reports yet.</p>
          <Link href="/" className="text-indigo-400 hover:text-indigo-300 mt-2 inline-block">
            Generate your first report →
          </Link>
        </div>
      </main>
    </div>
  );
}
