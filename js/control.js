// Who controls a code. The answer comes from the text only. The page never
// opens the address, so it cannot see where a site sends its visitors.

const parse = (text) => {
  try {
    return new URL(text);
  } catch {
    return null;
  }
};

function webAddress(text) {
  if (/^https?:\/\//i.test(text)) return parse(text);
  // Many phones also open an address that has no scheme.
  return /^[\w-]+(\.[\w-]+)*\.[a-z]{2,}([/?#]\S*)?$/i.test(text) ? parse(`https://${text}`) : null;
}

const belongs = (host, owner) => host === owner || host.endsWith(`.${owner}`);

// A short link often has a very short host and one random word after it.
function looksShort({ hostname, pathname }) {
  const word = pathname.slice(1).replace(/\/$/, "");
  const random = /^[\w-]{3,12}$/.test(word) && (/\d/.test(word) || /[a-z].*[A-Z]|[A-Z].*[a-z]/.test(word));
  return hostname.replace(/^www\./, "").length <= 8 && random;
}

// Some addresses say that they send the visitor to a different address.
const looksForwarded = ({ pathname, searchParams }) =>
  /^\/(qr|r|go|redirect|redir|out|l)(\/|$)/i.test(pathname) ||
  [...searchParams.values()].some((value) => /^https?:\/\//i.test(value));

const isNumber = (host) => /^[\d.]+$/.test(host) || host.startsWith("[");

export function whoControls(content, companies) {
  const text = content.trim();
  const address = webAddress(text);
  if (!address) {
    // An address of an app can start anything, so the page cannot know.
    const app = /^[a-z][a-z0-9+.-]*:\/\//i.test(text);
    return { kind: app ? "unknown" : "direct", host: null };
  }
  const host = address.hostname.replace(/\.$/, "");
  const company = companies.find(({ hosts }) => hosts.some((owner) => belongs(host, owner)));
  if (company) return { kind: "company", host, company: company.name };
  if (isNumber(host) || looksShort(address) || looksForwarded(address)) return { kind: "unknown", host };
  return { kind: "direct", host };
}
