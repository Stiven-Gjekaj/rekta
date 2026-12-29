// Find the one change that makes a new code pass. Check does all tests again
// with each change, so the button on the page never offers a change that fails.
import { drawPixels, makeSquares } from "./code.js";
import { check, openPicture } from "./check.js";

// The picture for Check has this many pixels for each square.
const DETAIL = 10;
const SMALLER_LOGOS = [0.3, 0.25, 0.2, 0.15];

// `design` is { text, color, logo, logoShare, sizeMm, distanceMm }.
export async function checkDesign(design) {
  const squares = makeSquares(design.text, Boolean(design.logo));
  if (!squares) return { passed: false, results: [], safeSize: null, betterSize: null, reason: "long" };
  const cut = await openPicture(drawPixels({ ...design, squares }, DETAIL));
  if (cut?.text !== design.text) {
    return { passed: false, results: [], safeSize: null, betterSize: null, reason: "unreadable" };
  }
  return check(cut, design.sizeMm, design.distanceMm);
}

// Return { changes, reasons }, or null if no change helps. The reasons are
// "color", "logo", and "size".
export async function findFix(design, result) {
  if (result.passed || result.reason === "long") return null;
  const black = design.color === "#000000" ? [] : [{ color: "#000000" }];
  const shares = design.logo ? SMALLER_LOGOS.filter((share) => share < design.logoShare) : [];
  const smaller = shares.map((logoShare) => ({ logoShare }));
  const both = black.flatMap((color) => smaller.map((logo) => ({ ...color, ...logo })));
  const plain = design.logo ? [{ ...black[0], logo: null }] : [];

  // First keep the size and change one thing.
  for (const changes of [...black, ...smaller]) {
    if ((await checkDesign({ ...design, ...changes })).passed) return describe(changes);
  }
  // Then also permit a larger size.
  if (result.reason === "size") return describe({ sizeMm: result.betterSize });
  for (const changes of [...black, ...smaller, ...both, ...plain]) {
    const next = await checkDesign({ ...design, ...changes });
    if (next.passed) return describe(changes);
    if (next.reason === "size") return describe({ ...changes, sizeMm: next.betterSize });
  }
  return null;
}

function describe(changes) {
  const reasons = [];
  if ("color" in changes) reasons.push("color");
  if ("logoShare" in changes || "logo" in changes) reasons.push("logo");
  if ("sizeMm" in changes) reasons.push("size");
  return { changes, reasons };
}
