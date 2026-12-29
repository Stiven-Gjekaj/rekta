import { test } from "node:test";
import assert from "node:assert/strict";
import { blur, contrast, crop, fade, grain, resize, rotate, toGray, toRgba } from "../js/pixels.js";

const image = (width, height, values) => ({ width, height, gray: Float32Array.from(values) });
const near = (actual, expected, limit = 0.5) =>
  actual.forEach((value, i) => assert.ok(Math.abs(value - expected[i]) <= limit, `${i}: ${value} and ${expected[i]}`));

test("a transparent pixel is white paper", () => {
  const { gray } = toGray({ width: 3, height: 1, data: [0, 0, 0, 0, 0, 0, 0, 255, 255, 255, 255, 255] });
  near([...gray], [255, 0, 255]);
});

test("a gray picture becomes a color picture and back", () => {
  near([...toGray(toRgba(image(2, 1, [10, 200]))).gray], [10, 200]);
});

test("crop stays inside the picture", () => {
  const result = crop(image(3, 2, [1, 2, 3, 4, 5, 6]), 1, -5, 9, 9);
  assert.deepEqual([result.width, result.height, [...result.gray]], [2, 2, [2, 3, 5, 6]]);
});

test("a smaller picture has the mean of the pixels", () => {
  near([...resize(image(4, 2, [0, 100, 200, 200, 0, 100, 200, 200]), 0.5).gray], [50, 200]);
});

test("a larger picture keeps the values", () => {
  near([...resize(image(2, 1, [0, 200]), 2).gray], [0, 0, 200, 200, 0, 0, 200, 200]);
});

test("blur mixes neighbors and keeps a flat picture flat", () => {
  near([...blur(image(3, 3, Array(9).fill(80)), 1).gray], Array(9).fill(80));
  const { gray } = blur(image(5, 1, [0, 0, 255, 0, 0]), 1);
  assert.ok(gray[2] < 255 && gray[1] > 0);
});

test("fade makes dark parts lighter and keeps white", () => {
  near([...fade(image(2, 1, [0, 255]), 0.4).gray], [153, 255]);
});

test("the grain is the same each time", () => {
  const flat = image(50, 50, Array(2500).fill(128));
  const one = grain(flat, 10).gray;
  assert.deepEqual(one, grain(flat, 10).gray);
  const mean = one.reduce((sum, value) => sum + value, 0) / 2500;
  const spread = Math.sqrt(one.reduce((sum, value) => sum + (value - mean) ** 2, 0) / 2500);
  assert.ok(Math.abs(mean - 128) < 1 && Math.abs(spread - 10) < 1, `${mean} ${spread}`);
});

test("four quarter turns give the same picture", () => {
  const start = image(3, 3, [0, 50, 100, 150, 200, 250, 30, 60, 90]);
  let turned = start;
  for (let i = 0; i < 4; i += 1) turned = crop(rotate(turned, 90), 0, 0, 3, 3);
  near([...turned.gray], [...start.gray]);
});

test("a turned picture has corners in the color of the edge", () => {
  const result = rotate(image(9, 9, Array(81).fill(240)), 45);
  assert.ok(result.width > 9);
  near([result.gray[0]], [240]);
});

test("the contrast is the difference between dark and light", () => {
  near([contrast(image(10, 1, [20, 20, 20, 20, 20, 220, 220, 220, 220, 220]))], [200]);
});
