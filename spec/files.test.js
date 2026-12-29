import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (name) => readFileSync(new URL(name, root), "utf8");

// Each file that the browser loads.
const files = ["css", "data", "js", "lang", "tests"]
  .flatMap((folder) =>
    readdirSync(new URL(`${folder}/`, root), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => `${entry.parentPath}/${entry.name}`.slice(root.pathname.length).replaceAll("//", "/")),
  )
  .filter((name) => /\.(js|json|css|wasm|woff2)$/.test(name))
  .concat("icon.svg")
  .sort();

test("the browser keeps each file for use with no internet", () => {
  const list = read("sw.js").match(/const FILES = (\[[^\]]*\])/)[1];
  assert.deepEqual(JSON.parse(list.replace(/,\s*\]/, "]")).filter((name) => name !== "./").sort(), files);
});

test("our own files are smaller than 200 KB, and all files are smaller than 1.5 MB", () => {
  const size = (names) => names.reduce((sum, name) => sum + statSync(new URL(name, root)).size, 0);
  const own = size(files.filter((name) => !name.includes("vendor")));
  const all = size(files);
  console.log(`Our files: ${own} bytes. All files: ${all} bytes.`);
  assert.ok(own < 200_000, `${own}`);
  assert.ok(all < 1_500_000, `${all}`);
});

test("the page can connect only to its own host", () => {
  const policy = read("index.html").match(/content="(default-src[^"]*)"/)[1];
  assert.match(policy, /default-src 'self'/);
  assert.doesNotMatch(policy, /https?:|\*|connect-src|'unsafe-inline'|'unsafe-eval'/);
});

test("our code never opens an address from a code", () => {
  for (const name of files.filter((file) => file.startsWith("js/") && !file.includes("vendor"))) {
    assert.doesNotMatch(read(name), /window\.open|location\.(assign|replace)|location\.href\s*=|innerHTML/, name);
  }
});
