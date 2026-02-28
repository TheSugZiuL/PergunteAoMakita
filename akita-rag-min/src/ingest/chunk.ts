export function chunkText(text: string, size: number, overlap: number): string[] {
  if (!text.trim()) return [];
  if (size <= overlap) throw new Error("chunk size must be greater than overlap");

  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(text.length, start + size);
    const chunk = text.slice(start, end).trim();
    if (chunk) chunks.push(chunk);
    if (end === text.length) break;
    start = Math.max(0, end - overlap);
  }

  return chunks;
}

