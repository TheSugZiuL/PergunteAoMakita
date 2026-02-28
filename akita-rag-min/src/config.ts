import dotenv from "dotenv";

dotenv.config();

function num(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function bool(name: string, fallback: boolean): boolean {
  const raw = process.env[name];
  if (!raw) return fallback;
  const normalized = raw.trim().toLowerCase();
  if (["1", "true", "yes", "on"].includes(normalized)) return true;
  if (["0", "false", "no", "off"].includes(normalized)) return false;
  return fallback;
}

export const config = {
  port: num("PORT", 3000),
  nodeEnv: process.env.NODE_ENV ?? "development",
  databaseUrl: process.env.DATABASE_URL ?? "postgres://postgres:postgres@db:5432/akita_rag",
  dbConnectRetries: num("DB_CONNECT_RETRIES", 30),
  dbConnectRetryDelayMs: num("DB_CONNECT_RETRY_DELAY_MS", 2000),
  feedUrl: process.env.FEED_URL ?? "https://akitaonrails.com/index.xml",
  siteBaseUrl: process.env.SITE_BASE_URL ?? "https://akitaonrails.com",
  ingestIntervalMinutes: num("INGEST_INTERVAL_MINUTES", 60),
  fullScrapeIntervalHours: num("FULL_SCRAPE_INTERVAL_HOURS", 24),
  ingestMinIntervalMs: num("INGEST_MIN_INTERVAL_MS", 4000),
  ingestMaxItemsPerRun: num("INGEST_MAX_ITEMS_PER_RUN", 20),
  fullScrapeMaxItems: num("FULL_SCRAPE_MAX_ITEMS", 0),
  archiveStartYear: num("ARCHIVE_START_YEAR", 2006),
  enableSitemapDiscovery: (process.env.ENABLE_SITEMAP_DISCOVERY ?? "true") === "true",
  enableArchiveDiscovery: (process.env.ENABLE_ARCHIVE_DISCOVERY ?? "true") === "true",
  enableWordpressDiscovery: (process.env.ENABLE_WORDPRESS_DISCOVERY ?? "true") === "true",
  enableRepoDiscovery: (process.env.ENABLE_REPO_DISCOVERY ?? "true") === "true",
  repoSyncOnIncremental: bool("REPO_SYNC_ON_INCREMENTAL", true),
  repoSyncMaxItemsPerRun: num("REPO_SYNC_MAX_ITEMS_PER_RUN", 200),
  blogRepoUrl: process.env.BLOG_REPO_URL ?? "https://github.com/akitaonrails/akitaonrails.github.io.git",
  blogRepoPath: process.env.BLOG_REPO_PATH ?? "./external/akitaonrails.github.io",
  blogRepoAutoSync: (process.env.BLOG_REPO_AUTO_SYNC ?? "false") === "true",
  discoveryMaxSitemapFetches: num("DISCOVERY_MAX_SITEMAP_FETCHES", 200),
  discoveryMaxArchivePages: num("DISCOVERY_MAX_ARCHIVE_PAGES", 300),
  discoveryMaxWordpressPages: num("DISCOVERY_MAX_WORDPRESS_PAGES", 200),
  discoveryRequestDelayMs: num("DISCOVERY_REQUEST_DELAY_MS", 800),
  userAgent:
    process.env.USER_AGENT ??
    "akita-rag-min/1.0 (+https://github.com/example/akita-rag-min)",
  fetchTimeoutMs: num("FETCH_TIMEOUT_MS", 12000),
  fetchRetries: num("FETCH_RETRIES", 2),
  ingestItemDelayMs: num("INGEST_ITEM_DELAY_MS", 200),
  chunkSize: num("CHUNK_SIZE", 2000),
  chunkOverlap: num("CHUNK_OVERLAP", 250),
  embedConcurrency: num("EMBED_CONCURRENCY", 3),
  embeddingDim: num("EMBEDDING_DIM", 768),
  topK: num("RAG_TOP_K", 8),
  ragMaxSources: num("RAG_MAX_SOURCES", 4),
  ragMinScore: num("RAG_MIN_SCORE", 0.56),
  llmProvider: process.env.LLM_PROVIDER ?? "ollama",
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL ?? "http://host.docker.internal:11434",
  ollamaChatModel: process.env.OLLAMA_CHAT_MODEL ?? "qwen2.5:3b-instruct",
  ollamaEmbedModel: process.env.OLLAMA_EMBED_MODEL ?? "nomic-embed-text",
  openaiApiKey: process.env.OPENAI_API_KEY ?? "",
  openaiBaseUrl: process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1",
  openaiChatModel: process.env.OPENAI_CHAT_MODEL ?? "gpt-4o-mini",
  openaiEmbedModel: process.env.OPENAI_EMBED_MODEL ?? "text-embedding-3-small",
  akitaPersonaLock: bool("AKITA_PERSONA_LOCK", true),
  allowCustomSystemPrompt: bool("ALLOW_CUSTOM_SYSTEM_PROMPT", false),
  lockSamplingParams: bool("LOCK_SAMPLING_PARAMS", true),
  requireSourcesForAnswer: bool("REQUIRE_SOURCES_FOR_ANSWER", true),
  autoFullScrapeOnStartup: bool("AUTO_FULL_SCRAPE_ON_STARTUP", true),
  minDocumentsForReady: num("MIN_DOCUMENTS_FOR_READY", 500),
  lockedTemperature: num("LOCKED_TEMPERATURE", 0.55),
  lockedTopP: num("LOCKED_TOP_P", 0.85),
  lockedMaxTokens: num("LOCKED_MAX_TOKENS", 800)
};

export type AppConfig = typeof config;

