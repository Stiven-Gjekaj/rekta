// Check a code: do each print test, find a safe size, and find the reason of
// a bad result. A test gives pass or fail. There is no score.
import tests from "../tests/index.js";
import { contrast } from "./pixels.js";
import { findCodes, readText } from "./reader.js";
import { cutOut, see } from "./view.js";

// Below this difference between dark and light, the ink is the problem.
const PALE = 120;

// Make each pixel larger. The reader does not see squares of one pixel.
function enlarge({ width, height, data }, times) {
  const from = new Uint32Array(Uint8ClampedArray.from(data).buffer);
  const to = new Uint32Array(from.length * times * times);
  for (let i = 0; i < to.length; i += 1) {
    const x = i % (width * times);
    const y = (i - x) / (width * times);
    to[i] = from[Math.floor(y / times) * width + Math.floor(x / times)];
  }
  return { width: width * times, height: height * times, data: new Uint8ClampedArray(to.buffer) };
}

// Find the codes in a color picture and prepare the largest one.
export async function openPicture(original) {
  let picture = original;
  let codes = await findCodes(picture);
  if (!codes.length && Math.max(picture.width, picture.height) <= 400) {
    picture = enlarge(original, 4);
    codes = await findCodes(picture);
  }
  if (!codes.length) return null;
  const cuts = codes.map((code) => ({ ...cutOut(picture, code), code }));
  const cut = cuts.reduce((largest, next) => (next.side > largest.side ? next : largest));
  return {
    ...cut,
    others: cuts.length - 1,
    inverted: cut.code.isInverted,
    // Some codes hold bytes that are not text. A new code cannot copy them.
    isText: cut.code.contentType !== "Binary",
  };
}

const makeScene = (cut, sizeMm, distanceMm) => ({
  view: see(cut, sizeMm, distanceMm),
  squareMm: sizeMm / cut.count,
  reads: async (image) => (await readText(image)) === cut.text,
});

export async function runTests(cut, sizeMm, distanceMm) {
  const { reads, ...scene } = makeScene(cut, sizeMm, distanceMm);
  const results = [];
  for (const { id, passes } of tests) {
    // Keep the last picture that the test made, so that the page can show it.
    let picture = scene.view;
    const look = (image) => reads((picture = image));
    results.push({ id, passed: await passes({ ...scene, reads: look }), picture });
  }
  return results;
}

async function passesAll(cut, sizeMm, distanceMm) {
  const scene = makeScene(cut, sizeMm, distanceMm);
  for (const { passes } of tests) if (!(await passes(scene))) return false;
  return true;
}

// A size that a person can measure with a ruler, in steps of 5 mm.
const roundUp = (mm) => Math.ceil(mm / 5 - 1e-9) * 5;

// Find the smallest size, from `fromMm`, that passes all tests. The next size
// must pass also, so that one lucky result is not enough.
export async function findSize(cut, distanceMm, fromMm = 10) {
  const widest = distanceMm * 0.9;
  let candidate = null;
  for (let size = roundUp(fromMm); size <= Math.max(widest, 40); size = roundUp(Math.max(size + 1, size * 1.12))) {
    if (!(await passesAll(cut, size, distanceMm))) candidate = null;
    else if (candidate) return candidate;
    else candidate = size;
  }
  return candidate;
}

// `reason` is "inverted", "contrast", "size", or "damage". `safeSize` is the
// smallest size that passed. `betterSize` is a larger size that corrects the
// code. They are null if there is no such size.
export async function check(cut, sizeMm, distanceMm) {
  const results = await runTests(cut, sizeMm, distanceMm);
  const passed = results.every((result) => result.passed);
  const report = { passed, results, safeSize: null, betterSize: null, reason: null };
  if (!passed) {
    // A larger size is not the correct answer to these two faults.
    if (cut.inverted) return { ...report, reason: "inverted" };
    if (contrast(cut.image) < PALE) return { ...report, reason: "contrast" };
  }
  report.safeSize = await findSize(cut, distanceMm);
  if (passed) return report;
  report.betterSize = report.safeSize > sizeMm ? report.safeSize : await findSize(cut, distanceMm, sizeMm + 1);
  report.reason = report.betterSize ? "size" : "damage";
  return report;
}
