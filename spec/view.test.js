import { test } from "node:test";
import assert from "node:assert/strict";
import { drawPixels, makeSquares } from "../js/code.js";
import { findCodes } from "../js/reader.js";
import { cutOut, pixelsAcross, see } from "../js/view.js";
import "./help.js";

test("a code looks smaller when it is small or far away", () => {
  assert.ok(Math.abs(pixelsAcross(30, 300) - 116) < 1);
  assert.ok(Math.abs(pixelsAcross(30, 600) - 58) < 1);
  assert.equal(pixelsAcross(5000, 100), 1080);
});

test("the cut picture has the code, its margin, and nothing else", async () => {
  const code = drawPixels({ squares: makeSquares("HELLO", false), color: "#000000", logo: null }, 5);
  // Put the code on a page that is larger.
  const page = { width: 400, height: 300, data: new Uint8ClampedArray(400 * 300 * 4).fill(255) };
  for (let y = 0; y < code.height; y += 1) {
    page.data.set(code.data.subarray(y * code.width * 4, (y + 1) * code.width * 4), ((y + 40) * 400 + 120) * 4);
  }
  const cut = cutOut(page, (await findCodes(page))[0]);
  assert.equal(cut.text, "HELLO");
  assert.equal(cut.count, 21);
  assert.ok(Math.abs(cut.side - 105) <= 2, `${cut.side}`);
  assert.ok(Math.abs(cut.image.width - code.width) <= 3, `${cut.image.width}`);
  const view = see(cut, 30, 300);
  assert.ok(Math.abs(view.width - (116 * 29) / 21) <= 4, `${view.width}`);
});
