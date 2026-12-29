// Can a phone read the code when the paper is turned?
import { rotate } from "../js/pixels.js";

export default {
  id: "rotate",
  // Turn the picture flat on the paper. Do not tilt it. See docs/patents.md.
  async passes({ view, reads }) {
    for (const degrees of [15, 45, 200]) {
      if (!(await reads(rotate(view, degrees)))) return false;
    }
    return true;
  },
};
