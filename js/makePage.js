// The page that makes a code. Each change starts Check again.
import { drawSvg, makeSquares, MARGIN } from "./code.js";
import { encode, findProblem, showHidden, TYPES } from "./content.js";
import { h } from "./dom.js";
import { checkDesign, findFix } from "./fix.js";
import { contentBox, field, sizeFields, testList, whoBox } from "./parts.js";
import { openLogo } from "./picture.js";
import { cm, download, fitsSheet, pngFile, printSheet, svgFile } from "./save.js";

export const newDesign = () => ({
  type: "link",
  fields: Object.fromEntries(TYPES.map((type) => [type, {}])),
  color: "#000000",
  logo: null,
  logoAddress: null,
  logoShare: 0.2,
  sizeMm: 30,
  distanceMm: 300,
});

const COLORS = ["#000000", "#1e3a8a", "#14532d", "#7f1d1d", "#581c87"];

// With `reveal`, the page moves to the result. A correction uses this.
export function drawMake({ design, companies, t, lang, redraw, reveal }) {
  const output = h("div", { class: "output" });
  let turn = 0;
  let timer = 0;

  const change = (changes) => {
    Object.assign(design, changes);
    update();
  };
  const setField = (name, value) => {
    design.fields[design.type][name] = value;
    update();
  };

  // Wait until the person stops typing, then draw and check the code.
  function update(delay = 250) {
    turn += 1;
    clearTimeout(timer);
    timer = setTimeout(() => show(turn), delay);
  }

  async function show(mine) {
    const text = encode(design.type, design.fields[design.type]);
    const problem = findProblem(design.type, design.fields[design.type]);
    if (!text || problem) {
      const message = problem
        ? h("p", { class: "problem", role: "status" }, t(`problems.${problem}`))
        : h("p", { class: "soft" }, t("make.empty"));
      output.replaceChildren(h("div", { class: "blank" }, message));
      return;
    }
    const full = { ...design, text, squares: makeSquares(text, Boolean(design.logo)) };
    const verdict = h("section", { class: "verdict", role: "status", tabindex: "-1" }, h("p", {}, t("result.wait")));
    output.replaceChildren(
      full.squares ? preview(full, t, lang) : "",
      verdict,
      whoBox(text, companies, t, t("check.clean"), (address) => {
        design.type = "link";
        design.fields.link.address = address;
        redraw(null);
      }),
      contentBox(text, t),
      full.squares ? saveBox(full, showHidden(text), t, lang) : "",
    );
    if (reveal) {
      output.scrollIntoView();
      verdict.focus({ preventScroll: true });
      reveal = false;
    }
    // Let the browser show the code before the tests start.
    await new Promise((resolve) => setTimeout(resolve));
    const result = await checkDesign(full);
    const fix = result.passed ? null : await findFix(full, result);
    if (mine !== turn) return;
    verdict.classList.add(result.passed ? "pass" : "fail");
    verdict.replaceChildren(...drawVerdict(full, result, fix));
  }

  function drawVerdict(full, result, fix) {
    if (result.passed) {
      const values = { distance: cm(full.distanceMm, lang), size: result.safeSize && cm(result.safeSize, lang) };
      return [
        h("h2", {}, t("result.passed")),
        h("p", {}, t("result.paper")),
        result.safeSize ? h("p", {}, t("result.size", values)) : null,
        testList(result, full, t, lang),
      ].filter(Boolean);
    }
    const names = { color: "contrast", logo: "logo", size: "size" };
    const reasons = fix ? fix.reasons.map((reason) => names[reason]) : [result.reason === "long" ? "long" : "none"];
    return [
      h("h2", {}, t("result.failed")),
      ...reasons.map((reason) => h("p", {}, t(`reasons.${reason}`))),
      fix ? h("button", { type: "button", class: "action", onclick: () => apply(fix) }, fixText(fix)) : null,
      result.results.length ? testList(result, full, t, lang) : null,
    ].filter(Boolean);
  }

  function fixText({ reasons, changes }) {
    if (reasons.length > 1) return t("fix.all");
    if (reasons[0] === "logo") return t(changes.logo === null ? "fix.noLogo" : "fix.logo");
    return t(`fix.${reasons[0]}`, { size: changes.sizeMm && cm(changes.sizeMm, lang) });
  }

  function apply({ changes }) {
    Object.assign(design, changes);
    if (changes.logo === null) design.logoAddress = null;
    redraw(null);
  }

  update(0);
  return {
    nodes: [
      h("h1", { tabindex: "-1" }, t("make.title")),
      h("p", { class: "lead" }, t("make.lead")),
      h(
        "div",
        { class: "bench" },
        h(
          "form",
          { onsubmit: (event) => event.preventDefault() },
          typeButtons(design, t, redraw),
          contentFields(design, t, setField),
          look(design, t, change, redraw),
        ),
        output,
      ),
    ],
    stop() {
      turn += 1;
      clearTimeout(timer);
    },
  };
}

function typeButtons(design, t, redraw) {
  return h(
    "fieldset",
    { class: "types" },
    h("legend", {}, t("make.type")),
    TYPES.map((type) =>
      h(
        "label",
        {},
        h("input", {
          type: "radio",
          name: "type",
          value: type,
          checked: design.type === type,
          onchange() {
            design.type = type;
            redraw(`input[value="${type}"]`);
          },
        }),
        h("span", {}, t(`types.${type}`)),
      ),
    ),
  );
}

function contentFields(design, t, setField) {
  const values = design.fields[design.type];
  const input = (name, props = {}, label = name, hint) =>
    field(
      t(`fields.${label}`),
      h("input", { type: "text", value: values[name] ?? "", oninput: (event) => setField(name, event.target.value), ...props }),
      hint && t(`fields.${hint}`),
    );
  const exact = { autocapitalize: "none", autocomplete: "off", spellcheck: "false" };

  const forms = {
    link: () => [input("address", { ...exact, inputmode: "url" }, "address", "addressHint")],
    wifi: () => [
      input("name", exact, "networkName"),
      input("password", exact),
      field(
        t("fields.security"),
        h(
          "select",
          { onchange: (event) => setField("security", event.target.value) },
          [["WPA", "wpa"], ["WEP", "wep"], ["nopass", "open"]].map(([value, label]) =>
            h("option", { value, selected: (values.security ?? "WPA") === value }, t(`fields.${label}`)),
          ),
        ),
      ),
      h(
        "label",
        { class: "tick" },
        h("input", {
          type: "checkbox",
          checked: Boolean(values.hidden),
          onchange: (event) => setField("hidden", event.target.checked),
        }),
        t("fields.hidden"),
      ),
    ],
    contact: () => [
      h("div", { class: "pair" }, input("first"), input("last")),
      input("phone", { type: "tel" }),
      input("email", { type: "email" }),
      input("company"),
      input("website", { ...exact, inputmode: "url" }),
    ],
    text: () => {
      const area = h("textarea", { rows: "5", oninput: (event) => setField("text", event.target.value) });
      area.value = values.text ?? "";
      return [field(t("fields.text"), area)];
    },
  };
  return h("div", { class: "fields" }, forms[design.type]());
}

function look(design, t, change, redraw) {
  const message = h("p", { class: "problem", role: "alert" });
  const picker = h("input", { type: "color", value: design.color, oninput: (event) => pick(event.target.value) });
  const swatches = COLORS.map((color) => {
    const button = h("button", { type: "button", class: "swatch", "aria-label": color, onclick: () => pick(color) });
    button.style.background = color;
    return button;
  });
  const mark = () => {
    for (const [i, color] of COLORS.entries()) swatches[i].setAttribute("aria-pressed", String(color === design.color));
  };
  function pick(color) {
    change({ color });
    picker.value = color;
    mark();
  }
  mark();

  async function addLogo(event) {
    try {
      Object.assign(design, await openLogo(event.target.files[0]));
      redraw('input[type="range"]');
    } catch {
      message.textContent = t("options.logoError");
    }
  }

  return h(
    "fieldset",
    { class: "fields" },
    h("legend", {}, t("options.title")),
    sizeFields(design, t, change),
    h("div", { class: "field" }, h("span", {}, t("options.color")), h("div", { class: "swatches" }, swatches, h("label", {}, h("span", { class: "only-read" }, t("options.color")), picker))),
    design.logo
      ? h(
          "div",
          { class: "pair" },
          field(
            t("options.logoSize"),
            h("input", {
              type: "range",
              min: "0.1",
              max: "0.5",
              step: "0.05",
              value: design.logoShare,
              oninput: (event) => change({ logoShare: event.target.valueAsNumber }),
            }),
          ),
          h(
            "button",
            {
              type: "button",
              onclick() {
                Object.assign(design, { logo: null, logoAddress: null });
                redraw('input[type="file"]');
              },
            },
            t("options.logoRemove"),
          ),
        )
      : field(t("options.logoAdd"), h("input", { type: "file", accept: "image/*", onchange: addLogo })),
    message,
  );
}

function preview(full, t, lang) {
  const total = full.squares.length + 2 * MARGIN;
  const image = h("img", { alt: "", src: `data:image/svg+xml,${encodeURIComponent(drawSvg(full, full.sizeMm, full.logoAddress))}` });
  const line = h("div", { class: "measure" }, h("span", {}, t("result.width", { size: cm(full.sizeMm, lang) })));
  // The line is as wide as the code without its margin.
  line.style.width = `${(100 * full.squares.length) / total}%`;
  return h("figure", { class: "proof" }, image, line);
}

function saveBox(full, content, t, lang) {
  const button = (name, action, off) =>
    h(
      "button",
      { type: "button", onclick: action, disabled: off },
      h("strong", {}, t(`save.${name}`)),
      h("small", {}, t(`save.${name}Hint`)),
    );
  const fits = fitsSheet(full);
  return h(
    "section",
    {},
    h("h3", {}, t("save.title")),
    h(
      "div",
      { class: "saves" },
      button("print", () => printSheet(full, content, t, lang), !fits),
      button("svg", () => download(svgFile(full), full, "svg")),
      button("png", async () => download(await pngFile(full), full, "png")),
    ),
    fits ? null : h("p", { class: "soft" }, t("save.tooWide")),
  );
}
