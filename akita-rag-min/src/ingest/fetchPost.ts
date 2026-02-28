import { setTimeout as sleep } from "node:timers/promises";

export type PostFetchResult = {
  html: string;
  etag?: string | null;
  lastModified?: string | null;
};

export async function fetchPost(params: {
  url: string;
  userAgent: string;
  timeoutMs: number;
  retries: number;
  etag?: string | null;
  lastModified?: string | null;
}): Promise<PostFetchResult> {
  let attempt = 0;
  let lastError: unknown;

  while (attempt <= params.retries) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), params.timeoutMs);

    try {
      const headers: Record<string, string> = {
        "user-agent": params.userAgent,
        accept: "text/html,application/xhtml+xml"
      };
      if (params.etag) headers["if-none-match"] = params.etag;
      if (params.lastModified) headers["if-modified-since"] = params.lastModified;

      const res = await fetch(params.url, {
        method: "GET",
        headers,
        signal: controller.signal
      });

      if (!res.ok) {
        throw new Error(`Post HTTP ${res.status}`);
      }

      return {
        html: await res.text(),
        etag: res.headers.get("etag"),
        lastModified: res.headers.get("last-modified")
      };
    } catch (error) {
      lastError = error;
      attempt += 1;
      if (attempt > params.retries) break;
      await sleep(Math.min(1500 * attempt, 4000));
    } finally {
      clearTimeout(timeout);
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Failed to fetch post");
}

