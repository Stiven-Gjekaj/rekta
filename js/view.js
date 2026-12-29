// What a phone sees when it looks at a printed code.
import { crop, resize, toGray } from "./pixels.js";

// The picture of the phone: 1080 pixels on its short side, and 50 degrees
// from edge to edge. Most phones are better. Older phones are near this.
const PIXELS = 1080;
const DEGREES = 50;
const PIXELS_FOR_RATIO = PIXELS / (2 * Math.tan((DEGREES * Math.PI) / 360));

// The width of the code in that picture, in pixels.
export const pixelsAcross = (sizeMm, distanceMm) =>
  Math.min(PIXELS, (PIXELS_FOR_RATIO * sizeMm) / distanceMm);

const MARGIN = 4;

// Cut the code and its margin out of a picture. `code` comes from the reader.
export function cutOut(picture, code) {
  const { topLeft, topRight, bottomRight, bottomLeft } = code.position;
  const points = [topLeft, topRight, bottomRight, bottomLeft];
  const sides = points.map((point, i) => {
    const next = points[(i + 1) % 4];
    return Math.hypot(next.x - point.x, next.y - point.y);
  });
  const side = sides.reduce((sum, length) => sum + length, 0) / 4;
  const count = code.symbol.width;
  const margin = (MARGIN * side) / count;
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  const image = crop(
    toGray(picture),
    Math.min(...xs) - margin,
    Math.min(...ys) - margin,
    Math.max(...xs) + margin,
    Math.max(...ys) + margin,
  );
  return { image, side, count, text: code.text };
}

// Make the picture of the phone for one size and one distance.
export const see = (cut, sizeMm, distanceMm) => resize(cut.image, pixelsAcross(sizeMm, distanceMm) / cut.side);
