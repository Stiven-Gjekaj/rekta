// Open picture files in the browser. A picture never leaves this page.

function toPixels(source, width, height, limit) {
  const scale = Math.min(1, limit / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return { canvas, pixels: context.getImageData(0, 0, canvas.width, canvas.height) };
}

// An SVG file can have no size, so give it one.
const NO_SIZE = 1024;

async function open(file, limit) {
  const address = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = address;
    await image.decode();
    return toPixels(image, image.naturalWidth || NO_SIZE, image.naturalHeight || NO_SIZE, limit);
  } finally {
    URL.revokeObjectURL(address);
  }
}

export const openFile = async (file) => (await open(file, 2400)).pixels;

// Draw the logo again as a PNG. This removes scripts and hidden data from it.
export async function openLogo(file) {
  const { canvas, pixels } = await open(file, 512);
  return { logo: pixels, logoAddress: canvas.toDataURL("image/png") };
}

export const readFrame = (video) => toPixels(video, video.videoWidth, video.videoHeight, 1920).pixels;

export function drawPicture(pixels) {
  const canvas = document.createElement("canvas");
  canvas.width = pixels.width;
  canvas.height = pixels.height;
  canvas.getContext("2d").putImageData(new ImageData(pixels.data, pixels.width, pixels.height), 0, 0);
  return canvas;
}

export const pictureIn = (list) => [...(list ?? [])].find((file) => file.type.startsWith("image/"));
