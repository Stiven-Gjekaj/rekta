// Can a phone read the code when the camera is not in focus or the hand moves?
import { blur } from "../js/pixels.js";

export default {
  id: "blur",
  passes: ({ view, reads }) => reads(blur(view, 1.5)),
};
