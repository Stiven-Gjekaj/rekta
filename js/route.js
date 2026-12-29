// The road from a code to its page. A direct code has a straight road.
import { h } from "./dom.js";

const SPACE = "http://www.w3.org/2000/svg";

function draw(tag, props, ...children) {
  const el = document.createElementNS(SPACE, tag);
  for (const [key, value] of Object.entries(props)) el.setAttribute(key, value);
  el.append(...children);
  return el;
}

const line = (name, d) => draw("path", { class: name, d });
const text = (x, y, words, anchor = "middle") => draw("text", { x, y, "text-anchor": anchor }, words);
const picture = (width, height, ...parts) =>
  draw("svg", { viewBox: `0 0 ${width} ${height}`, "aria-hidden": "true", class: "road" }, ...parts);

// The sign at the top: the straight road, and the detour of other pages.
export const bigSign = (t) =>
  picture(
    520,
    230,
    line("detour", "M96 62C150 62 130 168 190 168H330C390 168 370 62 424 62"),
    line("straight", "M30 62H452"),
    line("tip", "M446 28L500 62L446 96Z"),
    draw("rect", { class: "stop", x: 170, y: 140, width: 180, height: 56, rx: 8 }),
    draw("g", { class: "on-stop" }, text(260, 175, t("route.company"))),
    text(30, 18, t("route.code"), "start"),
    text(500, 18, t("route.page"), "end"),
  );

const ROADS = {
  direct: () => [line("straight", "M0 30H556"), line("tip", "M550 6L600 30L550 54Z")],
  company: () => [
    line("straight", "M0 30H150C200 30 190 88 240 88H360C410 88 400 30 450 30H556"),
    line("tip", "M550 6L600 30L550 54Z"),
    draw("circle", { class: "dot", cx: 300, cy: 88, r: 15 }),
  ],
  unknown: () => [line("straight", "M0 30H270"), line("straight lost", "M300 30H600")],
};

// The small road for one answer. `end` is the site, or null for a code that
// holds all of its data.
export function road({ kind, company, host }, t) {
  const end = kind === "direct" ? (host ?? t("route.phone")) : t(kind === "company" ? "route.page" : "route.unknown");
  return h(
    "div",
    { class: "route" },
    picture(600, kind === "company" ? 112 : 60, ...ROADS[kind]()),
    h("div", { class: "stops" }, h("span", {}, t("route.code")), company ? h("span", {}, company) : null, h("span", {}, end)),
  );
}
