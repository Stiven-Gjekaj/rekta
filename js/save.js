// Take the code out of the page: SVG, PNG, or a test sheet on paper.
import { drawPixels, drawSvg, fullWidth } from "./code.js";
import { h } from "./dom.js";
import { drawPicture } from "./picture.js";
import { pixelsForSquare, withSize } from "./png.js";

// The free width of A4 paper with the margins of a usual printer.
const SHEET_MM = 180;

export const cm = (mm, lang) => (mm / 10).toLocaleString(lang, { maximumFractionDigits: 1 });

export const svgFile = (design) =>
  new Blob([drawSvg(design, design.sizeMm, design.logoAddress)], { type: "image/svg+xml" });

export async function pngFile(design) {
  const count = design.squares.length;
  const pixels = drawPixels(design, pixelsForSquare(count, design.sizeMm));
  const blob = await new Promise((resolve) => drawPicture(pixels).toBlob(resolve, "image/png"));
  const bytes = new Uint8Array(await blob.arrayBuffer());
  return new Blob([withSize(bytes, pixels.width, fullWidth(count, design.sizeMm))], { type: "image/png" });
}

export function download(blob, design, ending) {
  const address = URL.createObjectURL(blob);
  h("a", { href: address, download: `qr-${design.type}-${design.sizeMm}mm.${ending}` }).click();
  setTimeout(() => URL.revokeObjectURL(address), 10_000);
}

export const fitsSheet = (design) => fullWidth(design.squares.length, design.sizeMm) <= SHEET_MM;

export async function printSheet(design, content, t, lang) {
  const address = URL.createObjectURL(svgFile(design));
  const image = h("img", { src: address, alt: "" });
  const width = fullWidth(design.squares.length, design.sizeMm);
  image.style.width = `${width}mm`;
  image.style.height = `${width}mm`;
  const sheet = document.querySelector("#sheet");
  sheet.replaceChildren(
    h("h1", {}, t("sheet.title")),
    h(
      "ol",
      {},
      h("li", {}, t("sheet.scale")),
      h("li", {}, t("sheet.ruler"), h("div", { class: "five" })),
      h("li", {}, t("sheet.scan", { distance: cm(design.distanceMm, lang) })),
      h("li", {}, t("sheet.compare")),
    ),
    image,
    h("p", {}, t("result.width", { size: cm(design.sizeMm, lang) })),
    h("pre", {}, content),
  );
  await image.decode();
  window.addEventListener("afterprint", () => URL.revokeObjectURL(address), { once: true });
  window.print();
}
