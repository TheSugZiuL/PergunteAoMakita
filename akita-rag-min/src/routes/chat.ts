import type { FastifyInstance } from "fastify";
import { config } from "../config.js";
import type { EmbeddingsProvider } from "../rag/embed.js";
import type { ChatProvider } from "../rag/llm.js";
import { buildSystemPrompt, normalizeMessages } from "../rag/prompt.js";
import { retrieveSources } from "../rag/retrieve.js";

type ChatBody = {
  messages?: Array<{ role: string; content: string }>;
  config?: {
    temperature?: number;
    top_p?: number;
    max_tokens?: number;
  };
  systemPrompt?: string;
};

export async function registerChatRoutes(
  app: FastifyInstance,
  deps: { embeddings: EmbeddingsProvider; chatProvider: ChatProvider }
): Promise<void> {
  app.post<{ Body: ChatBody }>("/chat", async (req, reply) => {
    try {
      const body = req.body ?? {};
      const messages = normalizeMessages(body.messages ?? []);

      const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content;
      if (!lastUser) {
        return reply.status(400).send({ error: "Missing user message" });
      }
      if (isSmallTalk(lastUser)) {
        return {
          answer: buildSmallTalkReply(lastUser),
          sources: []
        };
      }

      const questionEmbedding = await deps.embeddings.embed(lastUser);
      const sources = await retrieveSources(lastUser, questionEmbedding, config.topK, {
        maxSources: config.ragMaxSources,
        minScore: config.ragMinScore
      });

      const customPrompt =
        !config.akitaPersonaLock && config.allowCustomSystemPrompt ? body.systemPrompt : undefined;
      const system = buildSystemPrompt(customPrompt, sources);
      const publicSources = sources.map((s) => ({
        title: s.title,
        url: s.url,
        snippet: s.snippet
      }));

      if (config.requireSourcesForAnswer && publicSources.length === 0) {
        return {
          answer:
            "Não tenho base suficiente nas postagens indexadas para responder com precisão agora.\n\n" +
            "Refaça a pergunta com mais contexto (tema, período ou post específico) para eu ancorar a resposta em fontes reais do blog.",
          sources: []
        };
      }

      const samplingLocked = config.akitaPersonaLock || config.lockSamplingParams;
      const rawAnswer = await deps.chatProvider.chat(
        [{ role: "system", content: system }, ...messages],
        {
          temperature: samplingLocked
            ? config.lockedTemperature
            : (body.config?.temperature ?? config.lockedTemperature),
          top_p: samplingLocked
            ? config.lockedTopP
            : (body.config?.top_p ?? config.lockedTopP),
          max_tokens: samplingLocked
            ? config.lockedMaxTokens
            : (body.config?.max_tokens ?? config.lockedMaxTokens)
        }
      );
      const answer = appendSourcesSection(rawAnswer, publicSources);

      return {
        answer,
        sources: publicSources
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Chat processing failed";
      req.log.error({ err }, "chat failed");
      return reply.status(502).send({
        error: message,
        provider: config.llmProvider
      });
    }
  });
}

function isSmallTalk(input: string): boolean {
  const t = input.trim().toLowerCase();
  return /^(oi|ola|olá|e ai|e aí|hello|hi|bom dia|boa tarde|boa noite)[!. ]*$/i.test(t);
}

function buildSmallTalkReply(input: string): string {
  const t = input.trim().toLowerCase();
  if (/bom dia/.test(t)) return "Bom dia, pessoal. Makita na área.";
  if (/boa tarde/.test(t)) return "Boa tarde, pessoal. Makita na área.";
  if (/boa noite/.test(t)) return "Boa noite, pessoal. Makita na área.";
  return "Olá, pessoal. Makita.";
}

function appendSourcesSection(answer: string, sources: Array<{ title: string; url: string }>): string {
  const clean = answer.replace(/\n*#{0,3}\s*Fontes utilizadas[\s\S]*$/i, "").trim();
  if (!sources.length) return clean;

  const lines = sources.map((s) => `- [${s.title}](${s.url})`);
  return `${clean}\n\n## Fontes utilizadas\n${lines.join("\n")}`.trim();
}

