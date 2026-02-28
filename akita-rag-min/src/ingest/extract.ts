import * as cheerio from "cheerio";

export type ExtractResult = {
  title: string;
  publishedAt?: string;
  text: string;
};

export function extractTextFromHtml(html: string): ExtractResult {
  const $ = cheerio.load(html);

  $("script, style, noscript, nav, footer, header, aside, svg, form, iframe").remove();

  const title =
    $("meta[property='og:title']").attr("content")?.trim() ||
    $("title").first().text().trim() ||
    $("h1").first().text().trim() ||
    "Sem título";

  const publishedAt =
    $("meta[property='article:published_time']").attr("content")?.trim() ||
    $("time[datetime]").first().attr("datetime")?.trim() ||
    undefined;

  const container = $("article").first().length
    ? $("article").first()
    : $("main").first().length
      ? $("main").first()
      : $("body").first();

  const lines = container
    .find("h1, h2, h3, p, li, blockquote, pre")
    .map((_, el) => $(el).text().replace(/\s+/g, " ").trim())
    .get()
    .filter((line) => line.length > 0);

  const text = normalizeText(lines.join("\n"));

  return {
    title,
    publishedAt,
    text
  };
}

function normalizeText(text: string): string {
  return text
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}


