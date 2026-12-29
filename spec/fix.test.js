import { test } from "node:test";
import assert from "node:assert/strict";
import { checkDesign, findFix } from "../js/fix.js";
import "./help.js";

const logo = { width: 1, height: 1, data: Uint8ClampedArray.from([180, 30, 30, 255]) };
const good = { text: "https://example.com/menu", color: "#000000", logo: null, logoShare: 0.2, sizeMm: 35, distanceMm: 300 };

async function fix(changes) {
  const design = { ...good, ...changes };
  const result = await checkDesign(design);
  assert.equal(result.passed, false);
  const found = await findFix(design, result);
  assert.ok(found, "there is a change that helps");
  // The most important question: does the change correct the code?
  assert.equal((await checkDesign({ ...design, ...found.changes })).passed, true);
  return found;
}

test("a good design needs no change", async () => {
  const result = await checkDesign(good);
  assert.equal(result.passed, true);
  assert.equal(await findFix(good, result), null);
});

test("a small code gets a larger size and keeps the rest", async () => {
  assert.deepEqual((await fix({ sizeMm: 8 })).reasons, ["size"]);
});

test("a pale code becomes black and keeps its size", async () => {
  assert.deepEqual(await fix({ color: "#facc15" }), { changes: { color: "#000000" }, reasons: ["color"] });
});

test("a logo that is too large becomes smaller", async () => {
  const { reasons, changes } = await fix({ logo, logoShare: 0.6 });
  assert.deepEqual(reasons, ["logo"]);
  assert.ok(changes.logoShare < 0.6);
});

test("one change corrects more than one fault", async () => {
  assert.deepEqual((await fix({ color: "#facc15", sizeMm: 8 })).reasons, ["color", "size"]);
  assert.deepEqual((await fix({ color: "#facc15", sizeMm: 8, logo, logoShare: 0.6 })).reasons, ["color", "logo", "size"]);
});

test("a text that is too long has no correction", async () => {
  const design = { ...good, text: "ë".repeat(3000) };
  const result = await checkDesign(design);
  assert.equal(result.reason, "long");
  assert.equal(await findFix(design, result), null);
});
