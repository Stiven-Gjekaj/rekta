// The only file that uses the reader library.
import { prepareZXingModule, readBarcodes } from "./vendor/zxing-wasm/es/reader/index.js";
import { toRgba } from "./pixels.js";

const wasm = new URL("./vendor/zxing-wasm/reader/zxing_reader.wasm", import.meta.url);

// The library loads its file from a different host if nobody changes this.
prepareZXingModule({ overrides: { locateFile: () => wasm.href } });

// Node has no fetch for files, so the tests give the bytes of the file.
export const useBytes = (wasmBinary) => prepareZXingModule({ overrides: { wasmBinary } });

const options = { formats: ["QRCode"], tryHarder: true, maxNumberOfSymbols: 8 };

// Find each QR code in a color picture.
export async function findCodes(picture) {
  const results = await readBarcodes(picture, options);
  return results.filter(({ isValid }) => isValid);
}

// Read one gray picture as a phone does. Many phones cannot read a light code
// on a dark background, so do not try that here.
export async function readText(image) {
  const results = await readBarcodes(toRgba(image), { ...options, tryInvert: false, maxNumberOfSymbols: 1 });
  return results.find(({ isValid }) => isValid)?.text ?? null;
}
