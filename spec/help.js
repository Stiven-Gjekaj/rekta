// Give the reader its file, because Node cannot fetch it.
import { readFileSync } from "node:fs";
import { useBytes } from "../js/reader.js";

const file = readFileSync(new URL("../js/vendor/zxing-wasm/reader/zxing_reader.wasm", import.meta.url));
useBytes(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
