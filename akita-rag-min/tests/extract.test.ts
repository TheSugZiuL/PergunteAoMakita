import test from "node:test";
import assert from "node:assert/strict";
import { extractTextFromHtml } from "../src/ingest/extract.js";

test("extractTextFromHtml removes boilerplate and keeps article content", () => {
  const html = `
    <html>
      <head><title>Test Post</title></head>
      <body>
        <nav>menu</nav>
        <article>
          <h1>Heading</h1>
          <p>First paragraph.</p>
          <script>alert(1)</script>
          <p>Second paragraph.</p>
        </article>
        <footer>copyright</footer>
      </body>
    </html>`;

  const out = extractTextFromHtml(html);
  assert.equal(out.title, "Test Post");
  assert.match(out.text, /First paragraph\./);
  assert.match(out.text, /Second paragraph\./);
  assert.doesNotMatch(out.text, /menu/);
  assert.doesNotMatch(out.text, /copyright/);
});
