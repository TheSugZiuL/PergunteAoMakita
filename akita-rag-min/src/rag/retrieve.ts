import { retrieveNearestChunks } from "../db/client.js";

export type RetrievedSource = {
  title: string;
  url: string;
  snippet: string;
  relevance: number;
};

export async function retrieveSources(
  question: string,
  embedding: number[],
  topK: number,
  opts?: { maxSources?: number; minScore?: number }
): Promise<RetrievedSource[]> {
  const maxSources = Math.max(1, opts?.maxSources ?? 4);
  const minScore = Math.max(0, opts?.minScore ?? 0.56);
  const candidateLimit = Math.max(topK * 6, maxSources * 4, 24);

  const questionTokens = tokenize(question);
  const rows = await retrieveNearestChunks(embedding, candidateLimit);
  const deduped = new Map<string, RetrievedSource>();

  for (const row of rows) {
    const snippet = row.text.slice(0, 380);
    const semantic = semanticScore(row.distance);
    const lexical = lexicalScore(questionTokens, [row.title, row.url, snippet].join(" "));
    const relevance = semantic + lexical;

    const prev = deduped.get(row.url);
    if (!prev || relevance > prev.relevance) {
      deduped.set(row.url, {
        title: row.title,
        url: row.url,
        snippet,
        relevance
      });
    }
  }

  const sorted = Array.from(deduped.values()).sort((a, b) => b.relevance - a.relevance);
  const filtered = sorted.filter((s) => s.relevance >= minScore);
  const finalList = (filtered.length ? filtered : sorted).slice(0, maxSources);

  return finalList;
}

function semanticScore(distance: number): number {
  if (!Number.isFinite(distance)) return 0;
  return 1 / (1 + Math.max(distance, 0));
}

function lexicalScore(tokens: string[], haystack: string): number {
  if (!tokens.length) return 0;

  const text = normalize(haystack);
  let hits = 0;
  let exactPhraseBonus = 0;

  for (const token of tokens) {
    if (text.includes(token)) hits += 1;
  }

  const joined = tokens.join(" ");
  if (joined.length >= 10 && text.includes(joined)) exactPhraseBonus = 0.2;

  const coverage = hits / tokens.length;
  return coverage * 0.8 + exactPhraseBonus;
}

function tokenize(input: string): string[] {
  const stopWords = new Set([
    "a",
    "o",
    "e",
    "de",
    "do",
    "da",
    "dos",
    "das",
    "em",
    "no",
    "na",
    "nos",
    "nas",
    "para",
    "por",
    "com",
    "sem",
    "um",
    "uma",
    "os",
    "as",
    "que",
    "como",
    "qual",
    "quais",
    "sobre",
    "me",
    "eu",
    "voces",
    "voce"
  ]);

  return normalize(input)
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length >= 3 && !stopWords.has(token));
}

function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9\s/-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

