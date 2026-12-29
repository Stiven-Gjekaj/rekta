import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import languages from "../lang/index.js";

const read = (code) => JSON.parse(readFileSync(new URL(`../lang/${code}.json`, import.meta.url), "utf8"));

// Make a flat list of keys and texts, for example "home.tips.0".
function flatten(node, path = "") {
  if (typeof node === "string") return [[path, node]];
  return Object.entries(node).flatMap(([key, value]) => flatten(value, path ? `${path}.${key}` : key));
}

const english = new Map(flatten(read("en")));
const values = (text) => (text.match(/\{\w+\}/g) ?? []).sort();

test("the index lists each language file", () => {
  const files = readdirSync(new URL("../lang/", import.meta.url)).filter((name) => name.endsWith(".json"));
  assert.deepEqual(files.sort(), languages.map(({ code }) => `${code}.json`).sort());
});

for (const { code } of languages) {
  test(`${code} has the same keys as English`, () => {
    const texts = new Map(flatten(read(code)));
    assert.deepEqual([...texts.keys()].sort(), [...english.keys()].sort());
    for (const [key, text] of texts) {
      assert.notEqual(text.trim(), "", key);
      assert.deepEqual(values(text), values(english.get(key)), key);
    }
  });
}

test("English never promises a scan and never gives a score", () => {
  for (const [key, text] of english) {
    assert.doesNotMatch(text, /\b(guarantee\w*|always scans|score|grade)\b/i, key);
  }
  assert.match(english.get("result.paper"), /not promise.*two different phones/);
});

test("each print test has its texts, and each file is in the index", async () => {
  const { default: tests } = await import("../tests/index.js");
  const files = readdirSync(new URL("../tests/", import.meta.url)).filter((name) => name !== "index.js");
  assert.deepEqual(tests.map(({ id }) => `${id}.js`).sort(), files.sort());
  for (const { id } of tests) for (const key of ["title", "what"]) assert.ok(english.has(`tests.${id}.${key}`), id);
});
