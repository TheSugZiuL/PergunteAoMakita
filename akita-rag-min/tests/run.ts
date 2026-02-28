import assert from "node:assert/strict";
import { parseFeedXml } from "../src/ingest/feed.js";
import { extractTextFromHtml } from "../src/ingest/extract.js";
import { isLikelyPostUrl } from "../src/ingest/discover.js";

let passed = 0;

function run(name: string, fn: () => void) {
  try {
    fn();
    passed += 1;
    console.log(`ok - ${name}`);
  } catch (err) {
    console.error(`fail - ${name}`);
    throw err;
  }
}

run("parseFeedXml parses RSS", () => {
  const xml = `<?xml version="1.0"?><rss><channel><item><title>A</title><link>https://example.com/a</link><pubDate>2024-01-01</pubDate></item></channel></rss>`;
  const items = parseFeedXml(xml);
  assert.equal(items.length, 1);
  assert.equal(items[0].url, "https://example.com/a");
  assert.equal(items[0].title, "A");
});

run("parseFeedXml parses Atom", () => {
  const xml = `<?xml version="1.0"?><feed><entry><title>B</title><id>https://example.com/b</id><updated>2024-01-01</updated></entry></feed>`;
  const items = parseFeedXml(xml);
  assert.equal(items.length, 1);
  assert.equal(items[0].url, "https://example.com/b");
  assert.equal(items[0].title, "B");
});

run("extractTextFromHtml removes boilerplate", () => {
  const html = `
  <html><head><title>Test Post</title></head><body>
    <nav>menu</nav>
    <article><p>First paragraph.</p><script>alert(1)</script><p>Second paragraph.</p></article>
    <footer>copyright</footer>
  </body></html>`;
  const out = extractTextFromHtml(html);
  assert.equal(out.title, "Test Post");
  assert.match(out.text, /First paragraph\./);
  assert.match(out.text, /Second paragraph\./);
  assert.doesNotMatch(out.text, /menu/);
});

run("isLikelyPostUrl validates post path", () => {
  assert.equal(isLikelyPostUrl("https://akitaonrails.com/2006/01/20/hello-world/"), true);
  assert.equal(isLikelyPostUrl("https://akitaonrails.com/tag/ruby/"), false);
});

console.log(`\n${passed} tests passed`);
