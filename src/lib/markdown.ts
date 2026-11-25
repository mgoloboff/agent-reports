export function renderMarkdown(md: string): string {
  return md
    // headings
    .replace(/^#{1} (.+)$/gm, '<h1 class="text-2xl font-semibold mt-8 mb-4">$1</h1>')
    .replace(/^#{2} (.+)$/gm, '<h2 class="text-xl font-semibold mt-6 mb-3">$1</h2>')
    .replace(/^#{3} (.+)$/gm, '<h3 class="text-lg font-medium mt-4 mb-2">$1</h3>')
    // bold/italic
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // inline code
    .replace(/`([^`]+)`/g, '<code class="bg-zinc-800 px-1.5 py-0.5 rounded text-sm font-mono text-indigo-300">$1</code>')
    // unordered lists
    .replace(/^\- (.+)$/gm, '<li class="ml-4 list-disc text-zinc-300">$1</li>')
    .replace(/(<li[^>]*>.*<\/li>\n?)+/g, '<ul class="space-y-1 my-3">$&</ul>')
    // ordered lists
    .replace(/^\d+\. (.+)$/gm, '<li class="ml-4 list-decimal text-zinc-300">$1</li>')
    // horizontal rule
    .replace(/^---$/gm, '<hr class="border-zinc-700 my-6" />')
    // paragraphs (double newline)
    .replace(/\n\n([^<])/g, '\n<p class="text-zinc-300 leading-7 mb-4">$1')
    .replace(/([^>])\n\n/g, '$1</p>\n')
    // remaining single newlines inside paragraphs
    .replace(/([^\n>])\n([^\n<])/g, '$1<br />$2');
}
