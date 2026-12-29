// Check a code: do each print test, find a safe size, and find the reason of
// a bad result. A test gives pass or fail. There is no score.
import tests from "../tests/index.js";
import { contrast } from "./pixels.js";
import { findCodes, readText } from "./reader.js";
import { cutOut, see } from "./view.js";

// Below this difference between dark and light, the ink is the problem.
const PALE = 120;

// Find the codes in a color picture and prepare the largest one.
export async function openPicture(picture) {
  const codes = await findCodes(picture);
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
  const scene = makeScene(cut, sizeMm, distanceMm);
  const results = [];
  for (const { id, passes } of tests) results.push({ id, passed: await passes(scene) });
  return results;
}

const allPass = (results) => results.every(({ passed }) => passed);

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

// The reasons are "size", "inverted", "contrast", and "damage".
function findReason(cut, betterSize) {
  if (cut.inverted) return "inverted";
  if (contrast(cut.image) < PALE) return "contrast";
  return betterSize ? "size" : "damage";
}

export async function check(cut, sizeMm, distanceMm) {
  const results = await runTests(cut, sizeMm, distanceMm);
  const passed = allPass(results);
  const safeSize = await findSize(cut, distanceMm);
  if (passed) return { passed, results, safeSize, betterSize: null, reason: null };
  const betterSize = safeSize && (safeSize > sizeMm ? safeSize : await findSize(cut, distanceMm, sizeMm + 1));
  return { passed, results, safeSize, betterSize, reason: findReason(cut, betterSize) };
}
