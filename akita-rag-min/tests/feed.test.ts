import test from "node:test";
import assert from "node:assert/strict";
import { parseFeedXml } from "../src/ingest/feed.js";

test("parseFeedXml parses RSS items", () => {
  const xml = `<?xml version="1.0"?><rss><channel><item><title>A</title><link>https://example.com/a</link><pubDate>2024-01-01</pubDate></item></channel></rss>`;
  const items = parseFeedXml(xml);
  assert.equal(items.length, 1);
  assert.equal(items[0].url, "https://example.com/a");
  assert.equal(items[0].title, "A");
});

test("parseFeedXml parses Atom entries", () => {
  const xml = `<?xml version="1.0"?><feed><entry><title>B</title><id>https://example.com/b</id><updated>2024-01-01</updated></entry></feed>`;
  const items = parseFeedXml(xml);
  assert.equal(items.length, 1);
  assert.equal(items[0].url, "https://example.com/b");
  assert.equal(items[0].title, "B");
});
