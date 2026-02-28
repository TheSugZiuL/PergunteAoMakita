import { XMLParser } from "fast-xml-parser";

export type FeedItem = {
  url: string;
  title: string;
  publishedAt?: string;
};

export type FeedFetchResult = {
  status: "not-modified" | "ok";
  etag?: string | null;
  lastModified?: string | null;
  items: FeedItem[];
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
  parseTagValue: true,
  trimValues: true
});

export async function fetchFeed(params: {
  feedUrl: string;
  etag?: string | null;
  lastModified?: string | null;
  userAgent: string;
  timeoutMs: number;
}): Promise<FeedFetchResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), params.timeoutMs);

  const headers: Record<string, string> = {
    "user-agent": params.userAgent,
    accept: "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9"
  };
  if (params.etag) headers["if-none-match"] = params.etag;
  if (params.lastModified) headers["if-modified-since"] = params.lastModified;

  try {
    const res = await fetch(params.feedUrl, {
      method: "GET",
      headers,
      signal: controller.signal
    });

    if (res.status === 304) {
      return {
        status: "not-modified",
        etag: res.headers.get("etag"),
        lastModified: res.headers.get("last-modified"),
        items: []
      };
    }

    if (!res.ok) {
      throw new Error(`Feed HTTP ${res.status}`);
    }

    const xml = await res.text();
    const items = parseFeedXml(xml);

    return {
      status: "ok",
      etag: res.headers.get("etag"),
      lastModified: res.headers.get("last-modified"),
      items
    };
  } finally {
    clearTimeout(timeout);
  }
}

export function parseFeedXml(xml: string): FeedItem[] {
  const parsed = parser.parse(xml) as Record<string, any>;

  if (parsed?.rss?.channel) {
    const channel = Array.isArray(parsed.rss.channel) ? parsed.rss.channel[0] : parsed.rss.channel;
    const rawItems = toArray(channel?.item);
    return rawItems
      .map((item) => ({
        url: readLink(item),
        title: readText(item?.title) ?? "Sem título",
        publishedAt: readText(item?.pubDate) ?? readText(item?.published) ?? undefined
      }))
      .filter((item) => Boolean(item.url));
  }

  if (parsed?.feed) {
    const rawItems = toArray(parsed.feed.entry);
    return rawItems
      .map((entry) => ({
        url: readLink(entry),
        title: readText(entry?.title) ?? "Sem título",
        publishedAt: readText(entry?.updated) ?? readText(entry?.published) ?? undefined
      }))
      .filter((item) => Boolean(item.url));
  }

  return [];
}

function toArray<T>(value: T | T[] | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function readText(value: any): string | null {
  if (value == null) return null;
  if (typeof value === "string") return value.trim() || null;
  if (typeof value === "number") return String(value);
  if (typeof value === "object") {
    if (typeof value["#text"] === "string") return value["#text"].trim() || null;
    if (typeof value.text === "string") return value.text.trim() || null;
  }
  return null;
}

function readLink(node: any): string {
  if (!node) return "";

  const direct = readText(node.link);
  if (direct && /^https?:\/\//.test(direct)) return direct;

  const links = toArray(node.link);
  for (const link of links) {
    if (typeof link === "string" && /^https?:\/\//.test(link)) return link;
    if (typeof link === "object" && typeof link.href === "string") return link.href;
  }

  const id = readText(node.id);
  if (id && /^https?:\/\//.test(id)) return id;

  return "";
}

