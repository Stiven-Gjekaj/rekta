import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const companies = JSON.parse(readFileSync(new URL("../data/companies.json", import.meta.url), "utf8"));

test("each company has a name, a kind, and hosts", () => {
  for (const entry of companies) {
    assert.deepEqual(Object.keys(entry), ["name", "kind", "hosts"], entry.name);
    assert.ok(["qr", "shortener"].includes(entry.kind), entry.name);
    assert.ok(entry.hosts.length > 0, entry.name);
    for (const host of entry.hosts) {
      assert.equal(new URL(`https://${host}/`).hostname, host, `${entry.name}: write only the host`);
    }
  }
});

test("each host and each name is in the file one time", () => {
  for (const list of [companies.map(({ name }) => name), companies.flatMap(({ hosts }) => hosts)]) {
    assert.equal(new Set(list).size, list.length);
  }
});
