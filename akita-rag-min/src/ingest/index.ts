import { setTimeout as sleep } from "node:timers/promises";
import type { FastifyBaseLogger } from "fastify";
import { config } from "../config.js";
import {
  clearAllContent,
  documentExists,
  getFeedState,
  insertDocumentWithChunks,
  touchFeedState,
  upsertFeedState
} from "../db/client.js";
import { fetchFeed } from "./feed.js";
import { fetchPost } from "./fetchPost.js";
import { extractTextFromHtml } from "./extract.js";
import { chunkText } from "./chunk.js";
import type { EmbeddingsProvider } from "../rag/embed.js";
import { discoverHistoricalPosts } from "./discover.js";
import { normalizePostUrl } from "./normalize.js";
import { discoverRepoPosts } from "./repo.js";

export type IngestResult = {
  status: "ok" | "skipped";
  reason?: string;
  feedItems: number;
  discoveredUrls?: number;
  importedRepoDocs?: number;
  mode?: "incremental" | "full";
  insertedDocs: number;
  insertedChunks: number;
};

let isRunning = false;
let lastRunStartedAt = 0;

export async function runIngest(logger: FastifyBaseLogger, embeddings: EmbeddingsProvider): Promise<IngestResult> {
  return runIngestInternal(logger, embeddings, "incremental");
}

export async function runFullScrape(logger: FastifyBaseLogger, embeddings: EmbeddingsProvider): Promise<IngestResult> {
  return runIngestInternal(logger, embeddings, "full");
}

async function runIngestInternal(
  logger: FastifyBaseLogger,
  embeddings: EmbeddingsProvider,
  mode: "incremental" | "full"
): Promise<IngestResult> {
  if (isRunning) {
    return {
      status: "skipped",
      reason: "ingest already running",
      mode,
      feedItems: 0,
      insertedDocs: 0,
      insertedChunks: 0
    };
  }

  const now = Date.now();
  if (now - lastRunStartedAt < config.ingestMinIntervalMs) {
    return {
      status: "skipped",
      reason: "rate limit",
      mode,
      feedItems: 0,
      insertedDocs: 0,
      insertedChunks: 0
    };
  }

  isRunning = true;
  lastRunStartedAt = now;

  try {
    let items: Array<{ url: string; title: string; publishedAt?: string }> = [];
    let discoveredUrls = 0;
    let importedRepoDocs = 0;
    let feedItems = 0;
    let insertedDocs = 0;
    let insertedChunks = 0;
    let feedEtag: string | null | undefined;
    let feedLastModified: string | null | undefined;

    if (config.enableRepoDiscovery && (mode === "full" || config.repoSyncOnIncremental)) {
      const repoResult = await ingestRepoPosts(
        logger,
        embeddings,
        mode === "incremental" ? config.repoSyncMaxItemsPerRun : 0
      );
      importedRepoDocs += repoResult.insertedDocs;
      insertedDocs += repoResult.insertedDocs;
      insertedChunks += repoResult.insertedChunks;
    }

    if (mode === "incremental") {
      const state = await getFeedState(config.feedUrl);
      const feed = await fetchFeed({
        feedUrl: config.feedUrl,
        etag: state?.etag,
        lastModified: state?.last_modified,
        userAgent: config.userAgent,
        timeoutMs: config.fetchTimeoutMs
      });

      if (feed.status === "not-modified") {
        await touchFeedState(config.feedUrl);
        logger.info({ feedUrl: config.feedUrl }, "Feed not modified");
        return {
          status: "ok",
          reason: "feed not modified",
          mode,
          feedItems: 0,
          importedRepoDocs: importedRepoDocs || undefined,
          insertedDocs,
          insertedChunks
        };
      }

      feedItems = feed.items.length;
      feedEtag = feed.etag;
      feedLastModified = feed.lastModified;
      items = feed.items.slice(0, config.ingestMaxItemsPerRun).reverse();
    } else {
      const discovered = await discoverHistoricalPosts(logger);
      discoveredUrls = discovered.length;
      items =
        config.fullScrapeMaxItems > 0
          ? discovered.slice(0, config.fullScrapeMaxItems)
          : discovered;
      feedItems = items.length;
      logger.info({ discoveredUrls, selected: items.length }, "full scrape discovery finished");
    }

    for (const item of items) {
      const normalizedUrl = normalizePostUrl(item.url);
      if (!normalizedUrl) continue;
      if (await documentExists(normalizedUrl)) continue;

      logger.info({ url: normalizedUrl }, "Fetching new post");
      const post = await fetchPost({
        url: normalizedUrl,
        userAgent: config.userAgent,
        timeoutMs: config.fetchTimeoutMs,
        retries: config.fetchRetries
      });

      const extracted = extractTextFromHtml(post.html);
      if (!extracted.text) {
        logger.warn({ url: normalizedUrl }, "No text extracted");
        continue;
      }

      const rawChunks = chunkText(extracted.text, config.chunkSize, config.chunkOverlap);
      const chunkVectors = await embedChunks(rawChunks, embeddings);

      await insertDocumentWithChunks({
        url: normalizedUrl,
        title: extracted.title || item.title,
        publishedAt: extracted.publishedAt || item.publishedAt,
        contentText: extracted.text,
        etag: post.etag,
        lastModified: post.lastModified,
        chunks: chunkVectors
      });

      insertedDocs += 1;
      insertedChunks += chunkVectors.length;

      await sleep(config.ingestItemDelayMs);
    }

    if (mode === "incremental") {
      await upsertFeedState({
        feedUrl: config.feedUrl,
        etag: feedEtag,
        lastModified: feedLastModified
      });
    } else {
      await touchFeedState(config.feedUrl);
    }

    return {
      status: "ok",
      mode,
      discoveredUrls: discoveredUrls || undefined,
      importedRepoDocs: importedRepoDocs || undefined,
      feedItems,
      insertedDocs,
      insertedChunks
    };
  } finally {
    isRunning = false;
  }
}

export async function runReindex(logger: FastifyBaseLogger, embeddings: EmbeddingsProvider): Promise<IngestResult> {
  logger.warn("Reindex requested: deleting documents and chunks");
  await clearAllContent();
  return runFullScrape(logger, embeddings);
}

async function embedChunks(
  chunks: string[],
  embeddings: EmbeddingsProvider
): Promise<Array<{ index: number; text: string; embedding: number[] }>> {
  const out: Array<{ index: number; text: string; embedding: number[] }> = new Array(chunks.length);
  const concurrency = Math.max(1, Math.min(config.embedConcurrency, 8));
  let cursor = 0;

  const workers = Array.from({ length: Math.min(concurrency, chunks.length) }, async () => {
    while (true) {
      const current = cursor;
      cursor += 1;
      if (current >= chunks.length) return;
      const text = chunks[current];
      const embedding = await embeddings.embed(text);
      out[current] = { index: current, text, embedding };
    }
  });

  await Promise.all(workers);
  return out.filter(Boolean);
}

async function ingestRepoPosts(
  logger: FastifyBaseLogger,
  embeddings: EmbeddingsProvider,
  maxItems: number
): Promise<{ insertedDocs: number; insertedChunks: number }> {
  const repoPosts = await discoverRepoPosts(logger);
  let insertedDocs = 0;
  let insertedChunks = 0;

  for (const post of repoPosts) {
    if (maxItems > 0 && insertedDocs >= maxItems) break;

    const normalizedUrl = normalizePostUrl(post.url);
    if (!normalizedUrl) continue;
    if (await documentExists(normalizedUrl)) continue;

    const rawChunks = chunkText(post.text, config.chunkSize, config.chunkOverlap);
    const chunkVectors = await embedChunks(rawChunks, embeddings);

    await insertDocumentWithChunks({
      url: normalizedUrl,
      title: post.title,
      publishedAt: post.publishedAt,
      contentText: post.text,
      chunks: chunkVectors
    });

    insertedDocs += 1;
    insertedChunks += chunkVectors.length;
  }

  logger.info({ insertedDocs, insertedChunks, maxItems }, "repo markdown ingestion sync finished");
  return { insertedDocs, insertedChunks };
}

