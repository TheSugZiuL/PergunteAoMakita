import type { FastifyInstance } from "fastify";
import { config } from "../config.js";
import { getAdminStatus } from "../db/client.js";
import { runFullScrape, runIngest, runReindex } from "../ingest/index.js";
import type { EmbeddingsProvider } from "../rag/embed.js";

export async function registerAdminRoutes(app: FastifyInstance, embeddings: EmbeddingsProvider): Promise<void> {
  app.get("/admin/status", async () => {
    const status = await getAdminStatus(config.feedUrl);
    return {
      ...status,
      feedUrl: config.feedUrl,
      intervalMinutes: config.ingestIntervalMinutes,
      fullScrapeIntervalHours: config.fullScrapeIntervalHours,
      provider: config.llmProvider,
      embeddingDim: config.embeddingDim,
      chatModel: config.llmProvider === "openai" ? config.openaiChatModel : config.ollamaChatModel,
      embedModel: config.llmProvider === "openai" ? config.openaiEmbedModel : config.ollamaEmbedModel
    };
  });

  app.post("/admin/ingest/run", async (_req, reply) => {
    const result = await runIngest(app.log, embeddings);
    return reply.send(result);
  });

  app.post("/admin/reindex", async (_req, reply) => {
    const result = await runReindex(app.log, embeddings);
    return reply.send(result);
  });

  app.post("/admin/scrape/full", async (_req, reply) => {
    const result = await runFullScrape(app.log, embeddings);
    return reply.send(result);
  });
}
