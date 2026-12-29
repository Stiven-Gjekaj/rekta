// Can a phone read the code when the ink is pale and the picture has grain?
import { blur, fade, grain } from "../js/pixels.js";

export default {
  id: "fade",
  // Change the full picture in one step. Do not change selected colors, and do
  // not imitate places such as "indoors". See docs/patents.md.
  // The small blur is the one that each camera makes from its grain.
  passes: ({ view, reads }) => reads(blur(grain(fade(view, 0.4), 10), 0.5)),
};
