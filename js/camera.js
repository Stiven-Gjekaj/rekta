// Look for a code with the camera. The page reads each frame and forgets it.
import { readFrame } from "./picture.js";
import { findCodes } from "./reader.js";

// Start the camera and call `found` with the first frame that has a code. The
// result is a function that stops the camera.
export async function startCamera(video, found) {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } },
  });
  let active = true;
  const stop = () => {
    active = false;
    for (const track of stream.getTracks()) track.stop();
    video.srcObject = null;
  };
  video.srcObject = stream;
  await video.play().catch(() => {});

  async function look() {
    if (!active) return;
    if (video.videoWidth) {
      const frame = readFrame(video);
      const codes = await findCodes(frame);
      if (!active) return;
      if (codes.length) {
        stop();
        found(frame);
        return;
      }
    }
    setTimeout(look, 150);
  }
  look();
  return stop;
}
