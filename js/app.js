import languages from "../lang/index.js";
import { drawCheck, newRequest } from "./checkPage.js";
import { h } from "./dom.js";
import { chooseLanguage, loadTranslator } from "./i18n.js";
import { drawMake, newDesign } from "./makePage.js";
import { bigSign } from "./route.js";

// The data of both pages stays here, in the memory of the tab. The page does
// not save it, and it never puts it into the address.
const design = newDesign();
const request = newRequest();
const main = document.querySelector("#screen");

let lang = chooseLanguage(location.search, navigator.languages);
let t;
let companies;
let page = null;

const pageName = () => (location.hash === "#check" ? "check" : "make");

// Draw the page and put the focus on one part. With null, the page puts the
// focus on its result.
function draw(focus = "h1") {
  page?.stop();
  const name = pageName();
  page =
    name === "check"
      ? drawCheck({ request, companies, t, lang, makeCode })
      : drawMake({ design, companies, t, lang, redraw: draw, reveal: focus === null });
  document.querySelector("#sign").replaceChildren(
    h("div", {}, h("h1", { tabindex: "-1" }, page.title), h("p", { class: "lead" }, page.lead)),
    bigSign(t),
  );
  main.replaceChildren(...page.nodes);
  for (const link of document.querySelectorAll("nav a")) {
    if (link.hash === `#${name}`) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (focus) document.querySelector(focus)?.focus({ preventScroll: true });
}

// Check sends its content to the other page as a new, plain code.
function makeCode({ type, fields, sizeMm, distanceMm }) {
  Object.assign(design, newDesign(), { type, sizeMm, distanceMm });
  design.fields[type] = fields;
  location.hash = "#make";
}

function drawFrame() {
  document.documentElement.lang = lang;
  document.title = t("app.title");
  document.querySelector("header nav").replaceChildren(
    h("a", { href: "#make" }, t("app.make")),
    h("a", { href: "#check" }, t("app.check")),
  );
  document.querySelector("header nav").setAttribute("aria-label", t("app.nav"));
  document.querySelector("#language").replaceChildren(
    h(
      "select",
      { "aria-label": t("app.language"), onchange: (event) => changeLanguage(event.target.value) },
      languages.map(({ code, name }) => h("option", { value: code, selected: code === lang }, name)),
    ),
  );
  document.querySelector("footer").replaceChildren(h("p", {}, t("app.privacy")), h("p", {}, t("app.source")));
}

async function changeLanguage(code) {
  t = await loadTranslator(code);
  lang = code;
  history.replaceState(null, "", `?lang=${code}${location.hash}`);
  drawFrame();
  draw();
}

async function loadCompanies() {
  const response = await fetch(new URL("../data/companies.json", import.meta.url));
  if (!response.ok) throw new Error("Cannot load the list of companies.");
  return response.json();
}

try {
  [t, companies] = await Promise.all([loadTranslator(lang), loadCompanies()]);
  drawFrame();
  draw();
  window.addEventListener("hashchange", () => {
    draw();
    window.scrollTo(0, 0);
  });
} catch (error) {
  console.error(error);
  main.replaceChildren(h("p", { role: "alert" }, "The page did not load fully. Load it again. / Faqja nuk u ngarkua plotësisht. Ngarkoje përsëri."));
}

// The browser keeps the files, so the page operates with no internet.
navigator.serviceWorker?.register("sw.js").catch((error) => console.warn(error));
