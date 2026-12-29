// The parts that both pages use.
import { whoControls } from "./control.js";
import { encode, findProblem, showHidden } from "./content.js";
import { h } from "./dom.js";
import { drawPicture } from "./picture.js";
import { toRgba } from "./pixels.js";
import { road } from "./route.js";
import { cm } from "./save.js";

export function field(label, input, hint) {
  return h("label", { class: "field" }, h("span", {}, label), input, hint ? h("small", {}, hint) : null);
}

// A number in centimeters. Keep the last correct number while a person types.
export function lengthField(label, valueMm, limits, change) {
  const input = h("input", {
    type: "number",
    inputmode: "decimal",
    min: limits.min / 10,
    max: limits.max / 10,
    step: "0.1",
    value: valueMm / 10,
    oninput() {
      const mm = Math.round(input.valueAsNumber * 10);
      if (mm >= limits.min && mm <= limits.max) change(mm);
    },
  });
  return field(label, input);
}

export const SIZE_LIMITS = { min: 5, max: 5000 };
export const DISTANCE_LIMITS = { min: 100, max: 20000 };

export function sizeFields(target, t, change) {
  return h(
    "div",
    { class: "pair" },
    lengthField(t("options.size"), target.sizeMm, SIZE_LIMITS, (mm) => change({ sizeMm: mm })),
    lengthField(t("options.distance"), target.distanceMm, DISTANCE_LIMITS, (mm) => change({ distanceMm: mm })),
  );
}

// Each test shows the picture that the reader got. A person sees the problem.
export function testList({ results }, { sizeMm, distanceMm }, t, lang) {
  const values = { size: cm(sizeMm, lang), distance: cm(distanceMm, lang) };
  const list = h(
    "ul",
    { class: "tests" },
    results.map(({ id, passed, picture }) =>
      h(
        "li",
        { class: passed ? "pass" : "fail" },
        drawPicture(toRgba(picture)),
        h("strong", {}, t(`tests.${id}.title`)),
        h("span", { class: "mark" }, t(passed ? "result.pass" : "result.fail")),
        h("span", { class: "soft" }, t(`tests.${id}.what`, values)),
      ),
    ),
  );
  return h("section", {}, h("h3", {}, t("result.tests")), list);
}

export function contentBox(text, t) {
  const copy = h("button", { type: "button", class: "small" }, t("result.copy"));
  copy.addEventListener("click", async () => {
    await navigator.clipboard?.writeText(text).then(
      () => (copy.textContent = t("result.copied")),
      () => {},
    );
  });
  return h("section", {}, h("h3", {}, t("result.content")), h("pre", {}, showHidden(text)), copy);
}

// Say who controls the code. When the code is not direct, ask for the final
// address and give it to `useFinal`. The page gives no link to open.
export function whoBox(text, companies, t, button, useFinal) {
  const who = whoControls(text, companies);
  const values = { company: who.company };
  const key = who.kind === "direct" ? (who.host ? "directLink" : "directData") : `${who.kind}Text`;
  return h(
    "section",
    { class: `who ${who.kind}` },
    h("h3", {}, t("who.title")),
    h("p", { class: "answer" }, t(`who.${who.kind}`, values)),
    road(who, t),
    who.host && who.kind !== "direct" ? h("p", {}, t("result.opens", { host: who.host })) : null,
    h("p", {}, t(`who.${key}`, values)),
    who.kind !== "direct" ? finalForm(companies, t, button, useFinal) : null,
  );
}

function finalForm(companies, t, button, useFinal) {
  const input = h("input", { type: "text", inputmode: "url", autocapitalize: "none", spellcheck: "false", required: true });
  const message = h("p", { class: "problem", role: "alert" });
  return h(
    "form",
    {
      onsubmit(event) {
        event.preventDefault();
        const fields = { address: input.value };
        const address = encode("link", fields);
        const { kind, company } = whoControls(address, companies);
        if (!address || findProblem("link", fields)) message.textContent = t("problems.address");
        else if (kind === "company") message.textContent = t("who.still", { company });
        else useFinal(address);
      },
    },
    h("p", {}, t("who.ask")),
    field(t("who.final"), input),
    message,
    h("button", { class: "action" }, button),
  );
}
