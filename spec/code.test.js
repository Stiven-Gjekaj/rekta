import { test } from "node:test";
import assert from "node:assert/strict";
import { drawPixels, drawSvg, fullWidth, logoArea, makeSquares, MARGIN } from "../js/code.js";
import { findCodes } from "../js/reader.js";
import "./help.js";

const TEXT = "https://example.com/menu";
const design = (changes = {}) => ({ squares: makeSquares(TEXT, false), color: "#000000", logo: null, logoShare: 0.2, ...changes });

test("the picture holds the exact text, also with Albanian letters", async () => {
  for (const text of [TEXT, "Përshëndetje, çaj 日本", "BEGIN:VCARD\r\nEND:VCARD"]) {
    const [code] = await findCodes(drawPixels(design({ squares: makeSquares(text, false) }), 4));
    assert.equal(code.text, text);
  }
});

test("a text that is too long gives null", () => {
  assert.equal(makeSquares("ë".repeat(2000), false), null);
});

test("a logo gives the code more correction", () => {
  assert.ok(makeSquares(TEXT, true).length > makeSquares(TEXT, false).length);
});

test("the logo area is in the center and covers full squares", () => {
  for (const count of [21, 25, 29, 57]) {
    for (const share of [0.1, 0.2, 0.33]) {
      const { start, size } = logoArea(count, share);
      assert.ok(Number.isInteger(start) && Number.isInteger(size));
      assert.equal(2 * start + size, count);
    }
  }
});

test("the picture has the ink color, a white margin, and the logo", () => {
  const logo = { width: 1, height: 1, data: Uint8ClampedArray.from([0, 200, 0, 255]) };
  const { width, data } = drawPixels(design({ squares: makeSquares(TEXT, true), color: "#102030", logo }), 3);
  const pixel = (x, y) => [...data.slice((y * width + x) * 4, (y * width + x) * 4 + 3)];
  assert.deepEqual(pixel(MARGIN * 3 - 1, MARGIN * 3), [255, 255, 255]);
  assert.deepEqual(pixel(MARGIN * 3, MARGIN * 3), [16, 32, 48]);
  assert.deepEqual(pixel(width >> 1, width >> 1), [0, 200, 0]);
});

test("the SVG has the real size, and its squares are the same as the pixels", () => {
  const { squares } = design();
  const svg = drawSvg(design(), 30);
  assert.ok(svg.includes(`width="${Number(fullWidth(squares.length, 30).toFixed(3))}mm"`));
  const drawn = squares.map((row) => row.map(() => false));
  for (const [, x, y, run] of svg.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
    for (let i = 0; i < Number(run); i += 1) drawn[y - MARGIN][Number(x) - MARGIN + i] = true;
  }
  assert.deepEqual(drawn, squares);
});

test("the margin is not a part of the size", () => {
  assert.equal(fullWidth(20, 20), 28);
});
