// Write the real size into a PNG file, so that a program prints it correctly.
// A browser does not do this. It needs one more block, "pHYs", in the file.

function checksum(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// The first block of a PNG always ends at byte 33.
const FIRST_BLOCK_END = 33;

export function withSize(png, widthPixels, widthMm) {
  const block = new Uint8Array(21);
  const view = new DataView(block.buffer);
  const pixelsPerMeter = Math.round((widthPixels * 1000) / widthMm);
  view.setUint32(0, 9);
  block.set(new TextEncoder().encode("pHYs"), 4);
  view.setUint32(8, pixelsPerMeter);
  view.setUint32(12, pixelsPerMeter);
  block[16] = 1; // The unit is the meter.
  view.setUint32(17, checksum(block.subarray(4, 17)));
  const result = new Uint8Array(png.length + block.length);
  result.set(png.subarray(0, FIRST_BLOCK_END));
  result.set(block, FIRST_BLOCK_END);
  result.set(png.subarray(FIRST_BLOCK_END), FIRST_BLOCK_END + block.length);
  return result;
}

// The number of pixels for each square: near 600 dots per inch, and never so
// few that a screen shows a rough picture.
export const pixelsForSquare = (count, sizeMm) =>
  Math.min(40, Math.max(8, Math.round((sizeMm / 25.4) * 600 / count)));
