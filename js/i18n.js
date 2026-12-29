import languages from "../lang/index.js";

const codes = languages.map((language) => language.code);

// Use the language in the address first. Then use the browser languages.
export function chooseLanguage(search, browserLanguages = []) {
  const asked = new URLSearchParams(search).get("lang");
  for (const tag of [asked, ...browserLanguages]) {
    const code = tag?.toLowerCase().split("-")[0];
    if (codes.includes(code)) return code;
  }
  return "en";
}

const find = (texts, key) => key.split(".").reduce((node, part) => node?.[part], texts);

// A text that a language does not have comes from English.
export function makeTranslator(texts, english) {
  return (key, values = {}) => {
    const text = find(texts, key) ?? find(english, key) ?? key;
    if (typeof text !== "string") return text;
    return text.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
  };
}

async function load(code) {
  const response = await fetch(new URL(`../lang/${code}.json`, import.meta.url));
  if (!response.ok) throw new Error(`Cannot load the language ${code}.`);
  return response.json();
}

export async function loadTranslator(code) {
  const [english, texts] = await Promise.all([load("en"), code === "en" ? {} : load(code)]);
  return makeTranslator(texts, english);
}
