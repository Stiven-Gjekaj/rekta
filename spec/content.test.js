import { test } from "node:test";
import assert from "node:assert/strict";
import { decode, encode, findProblem, showHidden } from "../js/content.js";

test("a link gets https only when it has no scheme", () => {
  assert.equal(encode("link", { address: " example.com/a " }), "https://example.com/a");
  assert.equal(encode("link", { address: "http://example.com" }), "http://example.com");
  assert.equal(encode("link", { address: "example.com:8080/a" }), "https://example.com:8080/a");
  assert.equal(encode("link", { address: "mailto:a@example.com" }), "mailto:a@example.com");
  assert.equal(encode("link", { address: "tel:123" }), "tel:123");
  assert.equal(encode("link", { address: " " }), "");
});

test("an address that cannot operate is a problem", () => {
  for (const address of ["hello", "https://", "two words.com"]) {
    assert.equal(findProblem("link", { address }), "address", address);
  }
  for (const address of ["", "example.com", "http://localhost:80", "tel:123"]) {
    assert.equal(findProblem("link", { address }), null, address);
  }
});

test("Wi-Fi puts a backslash before special characters", () => {
  const fields = { name: "My;Net", password: 'a:b,c"d\\', security: "WPA", hidden: true };
  assert.equal(encode("wifi", fields), 'WIFI:T:WPA;S:My\\;Net;P:a\\:b\\,c\\"d\\\\;H:true;;');
  assert.equal(encode("wifi", { name: "Open", password: "ignored", security: "nopass" }), "WIFI:T:nopass;S:Open;;");
});

test("a WPA password needs 8 characters", () => {
  assert.equal(findProblem("wifi", { name: "a", password: "1234567" }), "password");
  assert.equal(findProblem("wifi", { name: "a", password: "12345678" }), null);
  assert.equal(findProblem("wifi", { name: "a", security: "nopass" }), null);
});

test("a contact card has only the lines that have a value", () => {
  assert.equal(
    encode("contact", { first: "Ana", last: "Hoxha; PhD", phone: "+355 69" }),
    "BEGIN:VCARD\r\nVERSION:3.0\r\nN:Hoxha\\; PhD;Ana;;;\r\nFN:Ana Hoxha\\; PhD\r\nTEL:+355 69\r\nEND:VCARD",
  );
  assert.equal(encode("contact", { first: " " }), "");
});

test("each type comes back with the same fields", () => {
  const samples = {
    link: { address: "https://example.com/?a=1#b" },
    wifi: { name: "Kafe;ç", password: "pass\\name:1", security: "WPA", hidden: true },
    contact: {
      first: "Ana",
      last: "Hoxha",
      phone: "1",
      email: "a@example.com",
      company: "A, B",
      website: "https://example.com",
    },
    text: { text: "Përshëndetje\nline 2" },
  };
  for (const [type, fields] of Object.entries(samples)) {
    assert.deepEqual(decode(encode(type, fields)), { type, fields });
  }
});

test("a text that the fields cannot make again stays plain text", () => {
  const card = "BEGIN:VCARD\r\nVERSION:4.0\r\nFN:Ana\r\nBDAY:2000\r\nEND:VCARD";
  assert.deepEqual(decode(card), { type: "text", fields: { text: card } });
  const wifi = "WIFI:S:Net;T:WPA;P:12345678;;";
  assert.deepEqual(decode(wifi), { type: "text", fields: { text: wifi } });
});

test("hidden characters become visible, and new lines stay", () => {
  assert.equal(showHidden("a\u202eb\u200bc\nd ë"), "a[U+202E]b[U+200B]c\nd ë");
});
