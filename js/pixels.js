// Gray pictures and what the print tests do to them. All of this is plain
// arithmetic, so a test gives the same result in each browser and in Node.
// A gray picture is { width, height, gray }: 0 is black and 255 is white.

const make = (width, height) => ({ width, height, gray: new Float32Array(width * height) });

// Use the same weights as the reader. A transparent part becomes white paper.
export function toGray({ width, height, data }) {
  const image = make(width, height);
  for (let i = 0; i < image.gray.length; i += 1) {
    const at = i * 4;
    const light = (306 * data[at] + 601 * data[at + 1] + 117 * data[at + 2]) / 1024;
    const alpha = data[at + 3] / 255;
    image.gray[i] = light * alpha + 255 * (1 - alpha);
  }
  return image;
}

export function toRgba({ width, height, gray }) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < gray.length; i += 1) {
    data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = gray[i];
    data[i * 4 + 3] = 255;
  }
  return { width, height, data };
}

export function crop(image, left, top, right, bottom) {
  const x0 = Math.max(0, Math.floor(left));
  const y0 = Math.max(0, Math.floor(top));
  const x1 = Math.min(image.width, Math.ceil(right));
  const y1 = Math.min(image.height, Math.ceil(bottom));
  const result = make(x1 - x0, y1 - y0);
  for (let y = y0; y < y1; y += 1) {
    result.gray.set(image.gray.subarray(y * image.width + x0, y * image.width + x1), (y - y0) * result.width);
  }
  return result;
}

// Shrink or enlarge a line of pixels. Each new pixel is the mean of the
// pixels that it covers, as on the sensor of a camera.
function resizeLine(from, to, count, start, step, ratio, toStart, toStep) {
  for (let i = 0; i < count; i += 1) {
    const begin = i * ratio;
    const end = begin + ratio;
    let sum = 0;
    let weight = 0;
    for (let j = Math.floor(begin); j < end; j += 1) {
      const part = Math.min(j + 1, end) - Math.max(j, begin);
      const value = from[start + j * step];
      if (part <= 0 || value === undefined) continue;
      sum += value * part;
      weight += part;
    }
    to[toStart + i * toStep] = sum / weight;
  }
}

export function resize(image, scale) {
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const middle = make(width, image.height);
  for (let y = 0; y < image.height; y += 1) {
    resizeLine(image.gray, middle.gray, width, y * image.width, 1, image.width / width, y * width, 1);
  }
  const result = make(width, height);
  for (let x = 0; x < width; x += 1) {
    resizeLine(middle.gray, result.gray, height, x, width, image.height / height, x, width);
  }
  return result;
}

// Blur the picture. `radius` is the standard deviation in pixels.
export function blur(image, radius) {
  const reach = Math.ceil(radius * 3);
  const weights = [];
  for (let i = -reach; i <= reach; i += 1) weights.push(Math.exp((-i * i) / (2 * radius * radius)));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const { width, height } = image;
  const pass = (from, dx, dy) => {
    const to = new Float32Array(from.length);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        let sum = 0;
        for (let i = -reach; i <= reach; i += 1) {
          const px = Math.min(width - 1, Math.max(0, x + i * dx));
          const py = Math.min(height - 1, Math.max(0, y + i * dy));
          sum += weights[i + reach] * from[py * width + px];
        }
        to[y * width + x] = sum / total;
      }
    }
    return to;
  };
  return { width, height, gray: pass(pass(image.gray, 1, 0), 0, 1) };
}

// Keep a part of the contrast of the full picture.
export const fade = (image, keep) => ({ ...image, gray: image.gray.map((value) => 255 - (255 - value) * keep) });

// Add the grain of a camera. The numbers only look random: the same picture
// always gets the same grain, so a test always gives the same result.
export function grain(image, amount) {
  let state = 1;
  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  const normal = () => Math.sqrt(-2 * Math.log(next() + 1e-9)) * Math.cos(2 * Math.PI * next());
  return { ...image, gray: image.gray.map((value) => value + normal() * amount) };
}

// Turn the picture on the paper. The new corners get the color of the edge.
export function rotate(image, degrees) {
  const { width, height, gray } = image;
  const cos = Math.cos((degrees * Math.PI) / 180);
  const sin = Math.sin((degrees * Math.PI) / 180);
  const result = make(
    Math.ceil(Math.abs(width * cos) + Math.abs(height * sin)),
    Math.ceil(Math.abs(width * sin) + Math.abs(height * cos)),
  );
  const edge = edgeColor(image);
  const at = (x, y) => (x < 0 || y < 0 || x >= width || y >= height ? edge : gray[y * width + x]);
  for (let y = 0; y < result.height; y += 1) {
    for (let x = 0; x < result.width; x += 1) {
      const dx = x + 0.5 - result.width / 2;
      const dy = y + 0.5 - result.height / 2;
      const px = dx * cos + dy * sin + width / 2 - 0.5;
      const py = dy * cos - dx * sin + height / 2 - 0.5;
      const x0 = Math.floor(px);
      const y0 = Math.floor(py);
      const fx = px - x0;
      const fy = py - y0;
      result.gray[y * result.width + x] =
        (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) +
        (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy;
    }
  }
  return result;
}

function edgeColor({ width, height, gray }) {
  const edge = [];
  for (let x = 0; x < width; x += 1) edge.push(gray[x], gray[(height - 1) * width + x]);
  for (let y = 0; y < height; y += 1) edge.push(gray[y * width], gray[y * width + width - 1]);
  return edge.sort((a, b) => a - b)[edge.length >> 1];
}

// The difference between the dark and the light parts, from 0 to 255.
export function contrast({ gray }) {
  const sorted = Float32Array.from(gray).sort();
  return sorted[Math.floor(sorted.length * 0.9)] - sorted[Math.floor(sorted.length * 0.1)];
}
