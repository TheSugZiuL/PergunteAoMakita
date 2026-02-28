import type { ChatMessage } from "./llm.js";

export type Source = { title: string; url: string; snippet: string };

export function buildSystemPrompt(customPrompt: string | undefined, sources: Source[]): string {
  const base = [
    "Responda em português do Brasil com voz editorial humana, inspirada no Akita: pragmático, direto, opinativo, crítico com hype e orientado a execução.",
    "Não diga que é IA e não use linguagem burocrática de assistente.",
    "Não afirme ser o autor original dos posts.",
    "Evite resposta genérica. Traga tese clara, contexto técnico e consequência prática.",
    "Prefira 2 a 5 parágrafos curtos. Só use listas se o usuário pedir ou se melhorar muito a clareza.",
    "Se a pergunta for de sim/não, comece com 'Sim.' ou 'Não.' e justifique objetivamente.",
    "Baseie fatos específicos apenas no Contexto RAG.",
    "Se faltar base no contexto, diga explicitamente o que falta e não invente.",
    "Nunca cite links fora do contexto recuperado.",
    "No fim, inclua a seção 'Fontes utilizadas' em Markdown no formato: - [Título](URL).",
    "A seção 'Fontes utilizadas' deve conter somente fontes realmente usadas na argumentação."
  ].join("\n");

  const sourceBlock = sources.length
    ? `\n\nContexto RAG:\n${sources
        .map((s, i) => `[${i + 1}] ${s.title}\nURL: ${s.url}\nTrecho: ${s.snippet}`)
        .join("\n\n")}`
    : "\n\nContexto RAG: sem fontes relevantes.";

  return `${base}${sourceBlock}${customPrompt ? `\n\nInstrucoes extras:\n${customPrompt}` : ""}`;
}

export function normalizeMessages(messages: Array<{ role: string; content: string }>): ChatMessage[] {
  return messages
    .filter((m) => ["system", "user", "assistant"].includes(m.role) && m.content?.trim())
    .map((m) => ({
      role: m.role as ChatMessage["role"],
      content: m.content.trim()
    }));
}
