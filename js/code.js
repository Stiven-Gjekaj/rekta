// Make a code from a text, and draw it as pixels or as SVG. Both drawings use
// the same layout, so the picture that Check reads is the picture that prints.
import encodeQR from "./vendor/qr/index.js";

// The standard asks for an empty margin of four squares on each side.
export const MARGIN = 4;

// Make the squares of a code, or return null if the text is too long. A logo
// hides some squares, so a code with a logo gets the highest correction.
export function makeSquares(text, hasLogo) {
  try {
    // The library does not permit a border of 0, so remove the border here.
    const squares = encodeQR(text, "raw", { border: 1, ecc: hasLogo ? "high" : "medium" });
    return squares.slice(1, -1).map((row) => row.slice(1, -1));
  } catch (error) {
    if (error.message === "Capacity overflow") return null;
    throw error;
  }
}

// The white area of the logo, in full squares, in the center of the code.
export function logoArea(count, share) {
  const wanted = Math.max(1, Math.round(count * share));
  const size = (count - wanted) % 2 === 0 ? wanted : wanted + 1;
  return { start: (count - size) / 2, size };
}

// The picture of the logo in that area, with a small white edge around it.
function logoBox(area, logo) {
  const room = area.size - Math.min(1, area.size * 0.2);
  const scale = room / Math.max(logo.width, logo.height);
  const width = logo.width * scale;
  const height = logo.height * scale;
  const center = area.start + area.size / 2;
  return { x: center - width / 2, y: center - height / 2, width, height };
}

const channels = (color) => [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));

// `design` is { squares, color, logo, logoShare }. `logo` is null or a color
// picture. `size` is the number of pixels for each square.
export function drawPixels({ squares, color, logo, logoShare }, size) {
  const count = squares.length;
  const width = (count + 2 * MARGIN) * size;
  const data = new Uint8ClampedArray(width * width * 4).fill(255);
  const ink = channels(color);
  const area = logo && logoArea(count, logoShare);
  const covered = (x, y) =>
    area && x >= area.start && x < area.start + area.size && y >= area.start && y < area.start + area.size;
  for (let y = 0; y < count * size; y += 1) {
    for (let x = 0; x < count * size; x += 1) {
      const column = Math.floor(x / size);
      const row = Math.floor(y / size);
      if (squares[row][column] && !covered(column, row)) {
        data.set(ink, ((y + MARGIN * size) * width + x + MARGIN * size) * 4);
      }
    }
  }
  if (logo) drawLogo(data, width, logoBox(area, logo), logo, size);
  return { width, height: width, data };
}

function drawLogo(data, width, box, logo, size) {
  const left = Math.round((box.x + MARGIN) * size);
  const top = Math.round((box.y + MARGIN) * size);
  const across = Math.round(box.width * size);
  const down = Math.round(box.height * size);
  for (let y = 0; y < down; y += 1) {
    for (let x = 0; x < across; x += 1) {
      const from = (Math.floor((y * logo.height) / down) * logo.width + Math.floor((x * logo.width) / across)) * 4;
      const to = ((top + y) * width + left + x) * 4;
      const alpha = logo.data[from + 3] / 255;
      for (let i = 0; i < 3; i += 1) data[to + i] = logo.data[from + i] * alpha + 255 * (1 - alpha);
    }
  }
}

// The width of the full picture, with the margin, for a code of this width.
export const fullWidth = (count, sizeMm) => (sizeMm * (count + 2 * MARGIN)) / count;

const round = (value) => Number(value.toFixed(3));

// `logoAddress` is a data address of the logo picture.
export function drawSvg({ squares, color, logo, logoShare }, sizeMm, logoAddress) {
  const count = squares.length;
  const total = count + 2 * MARGIN;
  const area = logo && logoArea(count, logoShare);
  let path = "";
  squares.forEach((row, y) => {
    for (let x = 0; x < count; x += 1) {
      const start = x;
      while (row[x]) x += 1;
      if (x > start) path += `M${start + MARGIN} ${y + MARGIN}h${x - start}v1h${start - x}z`;
    }
  });
  const width = round(fullWidth(count, sizeMm));
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}mm" height="${width}mm" viewBox="0 0 ${total} ${total}">`,
    `<path fill="#ffffff" d="M0 0h${total}v${total}H0z"/>`,
    `<path fill="${color}" shape-rendering="crispEdges" d="${path}"/>`,
  ];
  if (logo) {
    const box = logoBox(area, logo);
    const start = area.start + MARGIN;
    parts.push(
      `<path fill="#ffffff" d="M${start} ${start}h${area.size}v${area.size}h-${area.size}z"/>`,
      `<image x="${round(box.x + MARGIN)}" y="${round(box.y + MARGIN)}" width="${round(box.width)}" height="${round(box.height)}" href="${logoAddress}"/>`,
    );
  }
  parts.push("</svg>");
  return parts.join("");
}
