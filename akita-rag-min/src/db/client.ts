import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Pool } from "pg";
import { randomUUID } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { config } from "../config.js";

const pool = new Pool({ connectionString: config.databaseUrl });

export type FeedState = {
  feed_url: string;
  etag: string | null;
  last_modified: string | null;
  last_run_at: string | null;
};

export type RetrievedChunk = {
  text: string;
  title: string;
  url: string;
  document_id: string;
  distance: number;
};

export type StyleChunk = {
  text: string;
  title: string;
  url: string;
};

export async function runMigrations(): Promise<void> {
  await waitForDb();
  const sqlPath = join(process.cwd(), "src", "db", "schema.sql");
  const raw = await readFile(sqlPath, "utf-8");
  const sql = raw.replace(/__EMBEDDING_DIM__/g, String(config.embeddingDim));
  await pool.query(sql);
}

export async function waitForDb(): Promise<void> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= config.dbConnectRetries; attempt += 1) {
    try {
      await pool.query("SELECT 1");
      return;
    } catch (err) {
      lastError = err;
      await sleep(config.dbConnectRetryDelayMs);
    }
  }
  throw lastError instanceof Error ? lastError : new Error("DB unavailable");
}

export async function closeDb(): Promise<void> {
  await pool.end();
}

export async function getFeedState(feedUrl: string): Promise<FeedState | null> {
  const res = await pool.query(
    `SELECT feed_url, etag, last_modified, last_run_at::text
     FROM ingest_state WHERE feed_url = $1`,
    [feedUrl]
  );
  return (res.rows[0] as FeedState | undefined) ?? null;
}

export async function upsertFeedState(params: {
  feedUrl: string;
  etag?: string | null;
  lastModified?: string | null;
}): Promise<void> {
  await pool.query(
    `INSERT INTO ingest_state (feed_url, etag, last_modified, last_run_at, updated_at)
     VALUES ($1, $2, $3, NOW(), NOW())
     ON CONFLICT (feed_url)
     DO UPDATE SET etag = EXCLUDED.etag,
                   last_modified = EXCLUDED.last_modified,
                   last_run_at = NOW(),
                   updated_at = NOW()`,
    [params.feedUrl, params.etag ?? null, params.lastModified ?? null]
  );
}

export async function touchFeedState(feedUrl: string): Promise<void> {
  await pool.query(
    `INSERT INTO ingest_state (feed_url, last_run_at, updated_at)
     VALUES ($1, NOW(), NOW())
     ON CONFLICT (feed_url)
     DO UPDATE SET last_run_at = NOW(), updated_at = NOW()`,
    [feedUrl]
  );
}

export async function documentExists(url: string): Promise<boolean> {
  const res = await pool.query(
    `SELECT 1 AS found FROM documents WHERE url = $1 LIMIT 1`,
    [url]
  );
  return Boolean(res.rowCount);
}

export async function insertDocumentWithChunks(input: {
  url: string;
  title: string;
  publishedAt?: string;
  contentText: string;
  etag?: string | null;
  lastModified?: string | null;
  chunks: Array<{ index: number; text: string; embedding: number[] }>;
}): Promise<string> {
  const client = await pool.connect();
  const docId = randomUUID();
  try {
    await client.query("BEGIN");
    await client.query(
      `INSERT INTO documents (id, url, title, published_at, content_text, etag, last_modified, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
      [
        docId,
        input.url,
        input.title,
        input.publishedAt ? new Date(input.publishedAt) : null,
        input.contentText,
        input.etag ?? null,
        input.lastModified ?? null
      ]
    );

    for (const chunk of input.chunks) {
      await client.query(
        `INSERT INTO chunks (id, document_id, chunk_index, text, embedding)
         VALUES ($1, $2, $3, $4, $5::vector)`,
        [randomUUID(), docId, chunk.index, chunk.text, toVectorLiteral(chunk.embedding)]
      );
    }

    await client.query("COMMIT");
    return docId;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function clearAllContent(): Promise<void> {
  await pool.query("TRUNCATE TABLE chunks, documents RESTART IDENTITY CASCADE");
}

export async function retrieveNearestChunks(embedding: number[], topK: number): Promise<RetrievedChunk[]> {
  const res = await pool.query(
    `SELECT c.text, d.title, d.url, c.document_id,
            (c.embedding <-> $1::vector) AS distance
     FROM chunks c
     JOIN documents d ON d.id = c.document_id
     ORDER BY c.embedding <-> $1::vector
     LIMIT $2`,
    [toVectorLiteral(embedding), topK]
  );
  return (res.rows as Array<Omit<RetrievedChunk, "distance"> & { distance: string | number }>).map((row) => ({
    ...row,
    distance: Number(row.distance)
  }));
}

export async function retrieveStyleChunks(limit: number): Promise<StyleChunk[]> {
  const res = await pool.query(
    `SELECT c.text, d.title, d.url
     FROM chunks c
     JOIN documents d ON d.id = c.document_id
     WHERE length(c.text) > 300
     ORDER BY d.published_at DESC NULLS LAST
     LIMIT $1`,
    [limit]
  );
  return res.rows as StyleChunk[];
}

export async function getAdminStatus(feedUrl: string): Promise<{
  documents: number;
  chunks: number;
  lastRunAt: string | null;
}> {
  const [docs, chunks, state] = await Promise.all([
    pool.query("SELECT COUNT(*)::text AS count FROM documents"),
    pool.query("SELECT COUNT(*)::text AS count FROM chunks"),
    pool.query(
      "SELECT last_run_at::text FROM ingest_state WHERE feed_url = $1",
      [feedUrl]
    )
  ]);

  return {
    documents: Number((docs.rows[0] as { count?: string } | undefined)?.count ?? 0),
    chunks: Number((chunks.rows[0] as { count?: string } | undefined)?.count ?? 0),
    lastRunAt: (state.rows[0] as { last_run_at?: string | null } | undefined)?.last_run_at ?? null
  };
}

export function toVectorLiteral(values: number[]): string {
  return `[${values.map((v) => Number(v).toFixed(8)).join(",")}]`;
}

