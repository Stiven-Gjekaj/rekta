// The text inside a code, for each type of code.

// These formats use a backslash before a character that has a meaning.
const escapeWifi = (text) => text.replace(/([\\;,:"])/g, "\\$1");
const escapeCard = (text) => text.replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, "\\n");

const encoders = {
  link({ address = "" }) {
    const text = address.trim();
    if (!text) return "";
    const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(text) && !/^[^/:]+\.[^/:]+:\d+(\/|$)/.test(text);
    return hasScheme ? text : `https://${text}`;
  },

  wifi({ name = "", password = "", security = "WPA", hidden = false }) {
    if (!name) return "";
    const parts = [`T:${security}`, `S:${escapeWifi(name)}`];
    if (security !== "nopass") parts.push(`P:${escapeWifi(password)}`);
    if (hidden) parts.push("H:true");
    return `WIFI:${parts.join(";")};;`;
  },

  contact({ first = "", last = "", phone = "", email = "", company = "", website = "" }) {
    const values = [first, last, phone, email, company, website].map((value) => value.trim());
    if (values.every((value) => !value)) return "";
    const [f, l, p, e, c, w] = values.map(escapeCard);
    const name = [f, l].filter(Boolean).join(" ") || c || p || e || w;
    const lines = ["BEGIN:VCARD", "VERSION:3.0", `N:${l};${f};;;`, `FN:${name}`];
    if (c) lines.push(`ORG:${c}`);
    if (p) lines.push(`TEL:${p}`);
    if (e) lines.push(`EMAIL:${e}`);
    if (w) lines.push(`URL:${w}`);
    lines.push("END:VCARD");
    return lines.join("\r\n");
  },

  text: ({ text = "" }) => text,
};

export const TYPES = Object.keys(encoders);

export const encode = (type, fields) => encoders[type](fields);

// Say what stops the person from making this code, or return null.
export function findProblem(type, fields) {
  if (type === "link" && fields.address?.trim()) {
    try {
      const { protocol, hostname } = new URL(encode("link", fields));
      if (/^https?:$/.test(protocol) && !/[.:]|^localhost$/.test(hostname)) return "address";
    } catch {
      return "address";
    }
  }
  // WPA permits no password with fewer than 8 characters.
  const security = fields.security ?? "WPA";
  if (type === "wifi" && fields.name && security === "WPA" && (fields.password ?? "").length < 8) return "password";
  return null;
}

// Split at a separator, but not after a backslash. Remove the backslashes.
function split(text, separator) {
  const parts = [""];
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === "\\" && i + 1 < text.length) {
      i += 1;
      parts[parts.length - 1] += text[i] === "n" ? "\n" : text[i];
    } else if (text[i] === separator) parts.push("");
    else parts[parts.length - 1] += text[i];
  }
  return parts;
}

function readWifi(text) {
  const raw = text.slice(5).match(/(?:\\.|[^;\\])+/g) ?? [];
  const values = Object.fromEntries(raw.map((part) => [part[0], part.slice(2).replace(/\\(.)/g, "$1")]));
  return { name: values.S ?? "", password: values.P ?? "", security: values.T ?? "nopass", hidden: values.H === "true" };
}

function readCard(text) {
  const values = Object.fromEntries(
    text.split(/\r?\n/).map((line) => [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 1)]),
  );
  const one = (key) => split(values[key] ?? "", "\0")[0];
  const [last = "", first = ""] = split(values.N ?? "", ";");
  return { first, last, phone: one("TEL"), email: one("EMAIL"), company: one("ORG"), website: one("URL") };
}

// Find the type and the fields of a text. If the fields cannot make exactly
// the same text again, use plain text, so that nothing changes or gets lost.
export function decode(text) {
  let found = null;
  if (/^https?:\/\//i.test(text)) found = { type: "link", fields: { address: text } };
  else if (text.startsWith("WIFI:")) found = { type: "wifi", fields: readWifi(text) };
  else if (text.startsWith("BEGIN:VCARD")) found = { type: "contact", fields: readCard(text) };
  if (found && encode(found.type, found.fields) === text && !findProblem(found.type, found.fields)) return found;
  return { type: "text", fields: { text } };
}

// Show characters that a person cannot see, because they can hide an address.
export const showHidden = (text) =>
  text.replace(
    /[\u0000-\u0009\u000b\u000c\u000e-\u001f\u007f-\u009f\u00ad\u061c\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g,
    (character) => `[U+${character.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}]`,
  );
