// Check does the tests in this order.
// To add a test, add its file, one import, and one item in the list.
import shrink from "./shrink.js";
import blur from "./blur.js";
import fade from "./fade.js";
import rotate from "./rotate.js";

export default [shrink, blur, fade, rotate];
