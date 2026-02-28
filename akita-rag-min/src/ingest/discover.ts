import * as cheerio from "cheerio";
import { XMLParser } from "fast-xml-parser";
import type { FastifyBaseLogger } from "fastify";
import { setTimeout as sleep } from "node:timers/promises";
import { config } from "../config.js";
import type { FeedItem } from "./feed.js";
import { parseFeedXml } from "./feed.js";
import { normalizePostUrl } from "./normalize.js";

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
  parseTagValue: true,
  trimValues: true
});

export type DiscoveredPost = FeedItem;

export async function discoverHistoricalPosts(logger: FastifyBaseLogger): Promise<DiscoveredPost[]> {
  const byUrl = new Map<string, DiscoveredPost>();

  if (config.enableWordpressDiscovery) {
    const fromWp = await discoverFromWordpressApi(logger);
    for (const item of fromWp) byUrl.set(item.url, item);
  }

  const fromFeed = await discoverFromFeed(logger);
  for (const item of fromFeed) byUrl.set(item.url, item);

  if (config.enableSitemapDiscovery) {
    const fromSitemap = await discoverFromSitemap(logger);
    for (const item of fromSitemap) {
      if (!byUrl.has(item.url)) byUrl.set(item.url, item);
    }
  }

  if (config.enableArchiveDiscovery) {
    const fromArchives = await discoverFromArchives(logger);
    for (const item of fromArchives) {
      if (!byUrl.has(item.url)) byUrl.set(item.url, item);
    }
  }

  const out = Array.from(byUrl.values());
  out.sort((a, b) => {
    const da = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    const db = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
    return da - db;
  });
  return out;
}

async function discoverFromFeed(logger: FastifyBaseLogger): Promise<DiscoveredPost[]> {
  try {
    const xml = await fetchText(config.feedUrl);
    const items = parseFeedXml(xml)
      .map((item) => ({ ...item, url: normalizePostUrl(item.url) }))
      .filter((item) => isLikelyPostUrl(item.url));
    logger.info({ count: items.length }, "discovered feed urls");
    return items;
  } catch (err) {
    logger.warn({ err }, "feed discovery failed");
    return [];
  }
}

async function discoverFromSitemap(logger: FastifyBaseLogger): Promise<DiscoveredPost[]> {
  const origin = new URL(config.siteBaseUrl).origin;
  const candidates = [`${origin}/sitemap.xml`, `${origin}/sitemap_index.xml`, `${origin}/wp-sitemap.xml`];
  const visited = new Set<string>();
  const queue: string[] = [...candidates];
  const discovered = new Map<string, DiscoveredPost>();
  let fetched = 0;

  while (queue.length && fetched < config.discoveryMaxSitemapFetches) {
    const url = queue.shift()!;
    if (visited.has(url)) continue;
    visited.add(url);

    try {
      const xml = await fetchText(url);
      fetched += 1;
      const parsed = xmlParser.parse(xml) as Record<string, any>;

      const nested = extractNestedSitemaps(parsed);
      for (const nestedUrl of nested) {
        if (!visited.has(nestedUrl)) queue.push(nestedUrl);
      }

      const locs = extractUrlsetLocs(parsed);
      for (const loc of locs) {
        const normalizedLoc = normalizePostUrl(loc);
        if (!isLikelyPostUrl(normalizedLoc)) continue;
        if (!discovered.has(normalizedLoc)) {
          discovered.set(normalizedLoc, {
            url: normalizedLoc,
            title: inferTitleFromUrl(normalizedLoc)
          });
        }
      }

      await sleep(config.discoveryRequestDelayMs);
    } catch {
      continue;
    }
  }

  logger.info({ count: discovered.size, fetched }, "discovered sitemap urls");
  return Array.from(discovered.values());
}

async function discoverFromArchives(logger: FastifyBaseLogger): Promise<DiscoveredPost[]> {
  const origin = new URL(config.siteBaseUrl).origin;
  const queue = seedArchiveUrls(origin);
  const visited = new Set<string>();
  const posts = new Map<string, DiscoveredPost>();

  while (queue.length && visited.size < config.discoveryMaxArchivePages) {
    const pageUrl = queue.shift()!;
    if (visited.has(pageUrl)) continue;
    visited.add(pageUrl);

    try {
      const html = await fetchText(pageUrl);
      const $ = cheerio.load(html);

      const links = new Set<string>();
      $("a[href]").each((_, el) => {
        const href = $(el).attr("href");
        if (!href) return;
        try {
          links.add(new URL(href, pageUrl).toString());
        } catch {
          return;
        }
      });

      $("link[rel='next']").each((_, el) => {
        const href = $(el).attr("href");
        if (!href) return;
        try {
          links.add(new URL(href, pageUrl).toString());
        } catch {
          return;
        }
      });

      for (const link of links) {
        if (!isSameOrigin(link, origin)) continue;

        if (isLikelyPostUrl(link)) {
          const normalized = normalizePostUrl(link);
          if (!posts.has(normalized)) {
            const text = $(`a[href="${link}"]`).first().text().trim();
            posts.set(normalized, {
              url: normalized,
              title: text || inferTitleFromUrl(link)
            });
          }
          continue;
        }

        if (isArchivePage(link) && !visited.has(link) && queue.length < config.discoveryMaxArchivePages) {
          queue.push(stripHash(link));
        }
      }

      await sleep(config.discoveryRequestDelayMs);
    } catch {
      continue;
    }
  }

  logger.info({ count: posts.size, pagesVisited: visited.size }, "discovered archive urls");
  return Array.from(posts.values());
}

async function discoverFromWordpressApi(logger: FastifyBaseLogger): Promise<DiscoveredPost[]> {
  const origin = new URL(config.siteBaseUrl).origin;
  const out = new Map<string, DiscoveredPost>();

  let page = 1;
  let totalPages = 1;

  while (page <= totalPages && page <= config.discoveryMaxWordpressPages) {
    const url = `${origin}/wp-json/wp/v2/posts?per_page=100&page=${page}&_fields=link,title,date`;
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), config.fetchTimeoutMs);
      const res = await fetch(url, {
        method: "GET",
        signal: controller.signal,
        headers: {
          "user-agent": config.userAgent,
          accept: "application/json"
        }
      });
      clearTimeout(timeout);

      if (!res.ok) {
        if (page === 1) logger.warn({ status: res.status }, "wordpress discovery unavailable");
        break;
      }

      const headerPages = Number(res.headers.get("x-wp-totalpages") ?? 1);
      totalPages = Number.isFinite(headerPages) && headerPages > 0 ? headerPages : totalPages;

      const posts = (await res.json()) as Array<{
        link?: string;
        title?: { rendered?: string };
        date?: string;
      }>;

      for (const post of posts) {
        const rawLink = post.link ?? "";
        const normalized = normalizePostUrl(rawLink);
        if (!isLikelyPostUrl(normalized)) continue;
        out.set(normalized, {
          url: normalized,
          title: post.title?.rendered?.trim() || inferTitleFromUrl(normalized),
          publishedAt: post.date
        });
      }

      page += 1;
      await sleep(config.discoveryRequestDelayMs);
    } catch (err) {
      if (page === 1) logger.warn({ err }, "wordpress discovery failed");
      break;
    }
  }

  logger.info({ count: out.size, pagesFetched: page - 1 }, "discovered wordpress urls");
  return Array.from(out.values());
}

function seedArchiveUrls(origin: string): string[] {
  const out = new Set<string>([
    `${origin}/`,
    `${origin}/archives`,
    `${origin}/archive`,
    `${origin}/posts`
  ]);

  const currentYear = new Date().getUTCFullYear();
  for (let y = config.archiveStartYear; y <= currentYear; y += 1) {
    out.add(`${origin}/${y}/`);
  }

  return Array.from(out);
}

function extractNestedSitemaps(parsed: Record<string, any>): string[] {
  const root = parsed?.sitemapindex?.sitemap;
  if (!root) return [];
  return toArray(root)
    .map((entry) => readText(entry?.loc))
    .filter((v): v is string => Boolean(v));
}

function extractUrlsetLocs(parsed: Record<string, any>): string[] {
  const root = parsed?.urlset?.url;
  if (!root) return [];
  return toArray(root)
    .map((entry) => readText(entry?.loc))
    .filter((v): v is string => Boolean(v));
}

function toArray<T>(value: T | T[] | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function readText(value: any): string | null {
  if (value == null) return null;
  if (typeof value === "string") return value.trim() || null;
  if (typeof value === "number") return String(value);
  if (typeof value === "object" && typeof value["#text"] === "string") return value["#text"].trim() || null;
  return null;
}

function isSameOrigin(url: string, origin: string): boolean {
  try {
    return new URL(url).origin === origin;
  } catch {
    return false;
  }
}

function isArchivePage(url: string): boolean {
  try {
    const path = new URL(url).pathname;
    if (path === "/" || /^\/page\/\d+\/?$/.test(path)) return true;
    if (/^\/archives?\/?$/.test(path)) return true;
    if (/^\/\d{4}(\/\d{2})?(\/page\/\d+)?\/?$/.test(path)) return true;
    return false;
  } catch {
    return false;
  }
}

export function isLikelyPostUrl(url: string): boolean {
  try {
    const u = new URL(url);
    const path = u.pathname;
    if (!/^\/\d{4}\/\d{2}\/\d{2}\//.test(path)) return false;
    if (/\/(feed|tag|tags|category|categories)\//.test(path)) return false;
    return true;
  } catch {
    return false;
  }
}

function inferTitleFromUrl(url: string): string {
  try {
    const segment = new URL(url).pathname.split("/").filter(Boolean).pop() ?? "Sem título";
    return segment.replace(/[-_]+/g, " ").trim() || "Sem título";
  } catch {
    return "Sem título";
  }
}

function stripHash(url: string): string {
  const parsed = new URL(url);
  parsed.hash = "";
  return parsed.toString();
}

async function fetchText(url: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.fetchTimeoutMs);
  try {
    const res = await fetch(url, {
      method: "GET",
      signal: controller.signal,
      headers: {
        "user-agent": config.userAgent,
        accept: "text/html,application/xml,text/xml,application/rss+xml,application/atom+xml"
      }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timeout);
  }
}
