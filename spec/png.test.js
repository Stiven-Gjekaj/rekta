import { test } from "node:test";
import assert from "node:assert/strict";
import { crc32 } from "node:zlib";
import { pixelsForSquare, withSize } from "../js/png.js";

test("the file gets its real size after the first block", () => {
  // The function looks only at the positions, so the bytes can be numbers.
  const png = Uint8Array.from({ length: 60 }, (_, i) => i);
  const result = withSize(png, 600, 25.4);
  const view = new DataView(result.buffer);
  assert.deepEqual(result.slice(0, 33), png.slice(0, 33));
  assert.deepEqual(result.slice(54), png.slice(33));
  assert.equal(view.getUint32(33), 9);
  assert.equal(new TextDecoder().decode(result.slice(37, 41)), "pHYs");
  assert.equal(view.getUint32(41), 23622); // 600 dots per inch
  assert.equal(view.getUint32(45), 23622);
  assert.equal(result[49], 1);
  assert.equal(view.getUint32(50), crc32(result.slice(37, 50)));
});

test("the picture has enough pixels and not too many", () => {
  assert.equal(pixelsForSquare(29, 10), 8);
  assert.equal(pixelsForSquare(29, 30), 24);
  assert.equal(pixelsForSquare(29, 900), 40);
});
