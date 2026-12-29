// The page that checks a code from a picture or from the camera.
import { startCamera } from "./camera.js";
import { check, openPicture } from "./check.js";
import { decode } from "./content.js";
import { whoControls } from "./control.js";
import { h } from "./dom.js";
import { contentBox, sizeFields, testList, whoBox } from "./parts.js";
import { drawPicture, openFile, pictureIn } from "./picture.js";
import { cm } from "./save.js";

export const newRequest = () => ({ picture: null, sizeMm: 30, distanceMm: 300 });

export function drawCheck({ request, companies, t, lang, makeCode }) {
  const output = h("div", { class: "output", "aria-live": "polite" });
  const live = h("div");
  let stopCamera = null;
  let cut = null;
  let turn = 0;
  let timer = 0;

  const say = (key) => output.replaceChildren(h("div", { class: "blank" }, h("p", {}, t(key))));

  function closeCamera() {
    stopCamera?.();
    stopCamera = null;
    live.replaceChildren();
  }

  async function openPixels(pixels) {
    request.picture = pixels;
    turn += 1;
    const mine = turn;
    say("result.wait");
    const next = await openPicture(pixels);
    if (mine !== turn) return;
    cut = next;
    if (cut) await show();
    else output.replaceChildren(h("div", { class: "blank" }, drawn(pixels), h("p", { class: "problem" }, t("check.noCode"))));
  }

  // Forget the last picture, so that its result does not come back.
  function clear() {
    turn += 1;
    clearTimeout(timer);
    closeCamera();
    cut = null;
    request.picture = null;
  }

  async function open(file) {
    clear();
    let pixels;
    try {
      pixels = await openFile(file);
    } catch {
      say("check.badFile");
      return;
    }
    await openPixels(pixels);
  }

  const drawn = (pixels) => {
    const canvas = drawPicture(pixels);
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", t("check.picture"));
    canvas.className = "given";
    return canvas;
  };

  async function show() {
    turn += 1;
    const mine = turn;
    const { sizeMm, distanceMm } = request;
    const { text } = cut;
    const result = await check(cut, sizeMm, distanceMm);
    if (mine !== turn) return;
    const isDirect = whoControls(text, companies).kind === "direct";
    // The new code is black on white, so a size that passed here is enough
    // for it also. The other page checks it again.
    const make = (content) =>
      makeCode({ ...decode(content), sizeMm: Math.max(sizeMm, result.betterSize ?? 0), distanceMm });
    const values = { distance: cm(distanceMm, lang), size: result.safeSize && cm(result.safeSize, lang) };
    const button = h(
      "div",
      {},
      h("button", { type: "button", class: "action", onclick: () => make(text) }, t("check.clean")),
      h("p", { class: "soft" }, t("check.cleanHint")),
    );
    const parts = [
      h(
        "section",
        { class: `verdict ${result.passed ? "pass" : "fail"}` },
        h("h2", {}, t(result.passed ? "result.passed" : "result.failed")),
        h("p", {}, t(result.passed ? "result.paper" : `reasons.${result.reason}`)),
        result.safeSize ? h("p", {}, t("result.size", values)) : null,
        cut.isText ? (isDirect ? button : null) : h("p", {}, t("check.notText")),
        testList(result, request, t, lang),
      ),
      whoBox(text, companies, t, t("check.clean"), make),
      contentBox(text, t),
      h("section", {}, h("h3", {}, t("check.picture")), cut.others ? h("p", {}, t("check.others")) : null, drawn(request.picture)),
    ];
    output.replaceChildren(...parts);
  }

  async function useCamera() {
    if (stopCamera) return closeCamera();
    clear();
    output.replaceChildren();
    const video = h("video", { playsinline: true, muted: true });
    video.muted = true;
    live.replaceChildren(
      h("p", { role: "status" }, t("check.looking")),
      video,
      h("button", { type: "button", onclick: closeCamera }, t("check.stop")),
    );
    const mine = {};
    let wanted = true;
    stopCamera = () => {
      wanted = false;
      mine.stop?.();
    };
    try {
      mine.stop = await startCamera(video, (frame) => {
        closeCamera();
        openPixels(frame);
      });
      if (!wanted) mine.stop();
    } catch (error) {
      if (!wanted) return;
      closeCamera();
      say(error.name === "NotAllowedError" ? "check.denied" : "check.noCamera");
    }
  }

  const paste = (event) => {
    const file = pictureIn(event.clipboardData?.files);
    if (!file) return;
    event.preventDefault();
    open(file);
  };
  const drag = (event) => event.preventDefault();
  const drop = (event) => {
    event.preventDefault();
    const file = pictureIn(event.dataTransfer?.files);
    if (file) open(file);
    else say("check.badFile");
  };
  document.addEventListener("paste", paste);
  document.addEventListener("dragover", drag);
  document.addEventListener("drop", drop);

  const input = h("input", {
    type: "file",
    accept: "image/*",
    class: "only-read",
    onchange() {
      if (input.files[0]) open(input.files[0]);
      input.value = "";
    },
  });

  if (request.picture) openPixels(request.picture);
  return {
    nodes: [
      h("h1", { tabindex: "-1" }, t("check.title")),
      h("p", { class: "lead" }, t("check.lead")),
      h(
        "div",
        { class: "bench" },
        h(
          "div",
          { class: "fields" },
          sizeFields(request, t, (changes) => {
            Object.assign(request, changes);
            clearTimeout(timer);
            if (cut) timer = setTimeout(show, 250);
          }),
          h("label", { class: "button action" }, input, t("check.choose")),
          h("button", { type: "button", onclick: useCamera }, t("check.camera")),
          h("p", { class: "soft" }, t("check.paste")),
          live,
        ),
        output,
      ),
    ],
    stop() {
      turn += 1;
      clearTimeout(timer);
      closeCamera();
      document.removeEventListener("paste", paste);
      document.removeEventListener("dragover", drag);
      document.removeEventListener("drop", drop);
    },
  };
}
