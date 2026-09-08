import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

test("model discovery uses the text catalog and preserves canonical names", async () => {
  let listener;
  const context = {
    browser: { runtime: { onMessage: { addListener(fn) { listener = fn; } } } },
    fetch: async (url) => {
      assert.equal(url, "https://gen.pollinations.ai/text/models");
      return { ok: true, json: async () => [{ name: "google/gemini-2.5-flash" }] };
    },
  };
  runInNewContext(readFileSync(new URL("./background.js", import.meta.url), "utf8"), context);
  const result = await listener({ type: "LIST_MODELS" });
  assert.deepEqual(Array.from(result.models), ["google/gemini-2.5-flash"]);
});
