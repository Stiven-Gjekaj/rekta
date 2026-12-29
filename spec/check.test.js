import { test } from "node:test";
import assert from "node:assert/strict";
import { drawPixels, makeSquares } from "../js/code.js";
import { check, openPicture } from "../js/check.js";
import tests from "../tests/index.js";
import "./help.js";

const TEXT = "https://example.com/menu/summer-2026";

// Build each picture here. The tests read no picture from a file.
const picture = (changes = {}, text = TEXT) =>
  drawPixels({ squares: makeSquares(text, Boolean(changes.logo)), color: "#000000", logo: null, logoShare: 0.2, ...changes }, 10);
const logo = { width: 2, height: 2, data: new Uint8ClampedArray(16).fill(255).map((v, i) => (i % 4 === 0 ? 180 : i % 4 === 3 ? 255 : 30)) };
const failed = ({ results }) => results.filter(({ passed }) => !passed).map(({ id }) => id);

test("a good code passes each test", async () => {
  const result = await check(await openPicture(picture()), 30, 300);
  assert.deepEqual(result.results.map(({ id, passed }) => [id, passed]), tests.map(({ id }) => [id, true]));
  for (const { picture } of result.results) assert.equal(picture.gray.length, picture.width * picture.height);
  assert.equal(result.passed, true);
  assert.equal(result.reason, null);
  assert.ok(result.safeSize <= 30);
});

test("a code that is too small fails, and the better size passes", async () => {
  const cut = await openPicture(picture());
  const result = await check(cut, 8, 300);
  assert.equal(result.passed, false);
  assert.equal(result.reason, "size");
  assert.ok(failed(result).includes("shrink"));
  assert.ok(result.betterSize > 8);
  assert.equal((await check(cut, result.betterSize, 300)).passed, true);
});

test("the same size fails from farther away", async () => {
  const cut = await openPicture(picture());
  assert.equal((await check(cut, 30, 300)).passed, true);
  assert.equal((await check(cut, 30, 1500)).passed, false);
});

test("a printer cannot print squares that are too small, also from near", async () => {
  const cut = await openPicture(picture({}, TEXT.repeat(8)));
  assert.ok(failed(await check(cut, 15, 40)).includes("shrink"));
});

test("a pale code fails because of its contrast", async () => {
  for (const color of ["#facc15", "#cccccc"]) {
    const result = await check(await openPicture(picture({ color })), 30, 300);
    assert.equal(result.reason, "contrast", color);
    assert.ok(failed(result).includes("fade"), color);
  }
});

test("a dark color passes", async () => {
  assert.equal((await check(await openPicture(picture({ color: "#1d4ed8" })), 30, 300)).passed, true);
});

test("a small logo passes, and a logo that is too large does not", async () => {
  assert.equal((await check(await openPicture(picture({ logo, logoShare: 0.2 })), 35, 300)).passed, true);
  assert.equal(await openPicture(picture({ logo, logoShare: 0.6 })), null);
});

test("a light code on a dark background fails, because many phones cannot read it", async () => {
  const inverted = picture();
  inverted.data.forEach((value, i) => {
    if (i % 4 !== 3) inverted.data[i] = 255 - value;
  });
  const result = await check(await openPicture(inverted), 30, 300);
  assert.equal(result.passed, false);
  assert.equal(result.reason, "inverted");
});

test("a picture without a code gives null", async () => {
  assert.equal(await openPicture({ width: 50, height: 50, data: new Uint8ClampedArray(10000).fill(255) }), null);
});

test("the largest code in the picture is the one to check", async () => {
  const large = picture({}, "large");
  const small = drawPixels({ squares: makeSquares("small", false), color: "#000000", logo: null }, 3);
  const page = { width: 500, height: 320, data: new Uint8ClampedArray(500 * 320 * 4).fill(255) };
  for (const [code, left] of [[small, 0], [large, 200]]) {
    for (let y = 0; y < code.height; y += 1) {
      page.data.set(code.data.subarray(y * code.width * 4, (y + 1) * code.width * 4), (y * 500 + left) * 4);
    }
  }
  const cut = await openPicture(page);
  assert.equal(cut.text, "large");
  assert.equal(cut.others, 1);
});

test("a picture with one pixel for each square opens also", async () => {
  const tiny = drawPixels({ squares: makeSquares(TEXT, false), color: "#000000", logo: null }, 1);
  assert.equal((await openPicture(tiny)).text, TEXT);
});
