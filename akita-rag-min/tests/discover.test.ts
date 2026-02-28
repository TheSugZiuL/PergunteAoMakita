import test from "node:test";
import assert from "node:assert/strict";
import { isLikelyPostUrl } from "../src/ingest/discover.js";

test("isLikelyPostUrl accepts dated post URLs", () => {
  assert.equal(isLikelyPostUrl("https://akitaonrails.com/2006/01/20/hello-world/"), true);
});

test("isLikelyPostUrl rejects non-post URLs", () => {
  assert.equal(isLikelyPostUrl("https://akitaonrails.com/tag/ruby/"), false);
  assert.equal(isLikelyPostUrl("https://akitaonrails.com/feed/"), false);
  assert.equal(isLikelyPostUrl("https://akitaonrails.com/2006/"), false);
});
