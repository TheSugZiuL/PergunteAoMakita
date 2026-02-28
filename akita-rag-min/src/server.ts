import Fastify from "fastify";
import { config } from "./config.js";
import { runMigrations, closeDb, getAdminStatus } from "./db/client.js";
import { runFullScrape, runIngest } from "./ingest/index.js";
import { registerAdminRoutes } from "./routes/admin.js";
import { registerChatRoutes } from "./routes/chat.js";
import { createEmbeddingsProvider } from "./rag/embed.js";
import { createChatProvider } from "./rag/llm.js";

async function buildServer() {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL ?? "info"
    }
  });

  const embeddings = createEmbeddingsProvider();
  const chatProvider = createChatProvider();

  await registerChatRoutes(app, { embeddings, chatProvider });
  await registerAdminRoutes(app, embeddings);

  app.get("/health", async () => ({ ok: true }));

  return { app, embeddings };
}

async function main() {
  await runMigrations();
  const { app, embeddings } = await buildServer();

  await app.listen({ port: config.port, host: "0.0.0.0" });
  app.log.info({ port: config.port, provider: config.llmProvider }, "server started");

  setInterval(
    () =>
      runIngest(app.log, embeddings).catch((err) => {
        app.log.error({ err }, "scheduled ingest failed");
      }),
    config.ingestIntervalMinutes * 60 * 1000
  );

  setInterval(
    () =>
      runFullScrape(app.log, embeddings).catch((err) => {
        app.log.error({ err }, "scheduled full scrape failed");
      }),
    config.fullScrapeIntervalHours * 60 * 60 * 1000
  );

  await runIngest(app.log, embeddings).catch((err) => {
    app.log.error({ err }, "initial ingest failed");
  });

  const status = await getAdminStatus(config.feedUrl);
  if (config.autoFullScrapeOnStartup && status.documents < config.minDocumentsForReady) {
    app.log.info(
      { documents: status.documents, minDocumentsForReady: config.minDocumentsForReady },
      "running startup full scrape due to incomplete index"
    );
    await runFullScrape(app.log, embeddings).catch((err) => {
      app.log.error({ err }, "initial full scrape failed");
    });
  }

  const shutdown = async () => {
    app.log.info("shutting down");
    await app.close();
    await closeDb();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
