import { test } from "node:test";
import assert from "node:assert/strict";
import { whoControls } from "../js/control.js";

const companies = [{ name: "Shorty", kind: "shortener", hosts: ["sho.rt", "shorty.example"] }];
const who = (text) => whoControls(text, companies);

test("a known host goes through its company", () => {
  for (const text of [
    "https://sho.rt/abc",
    "HTTP://SHO.RT/abc",
    "sho.rt/abc",
    "https://my.shorty.example/x",
    "https://sho.rt./a",
    "https://example.com@sho.rt/a",
  ]) {
    assert.equal(who(text).kind, "company", text);
    assert.equal(who(text).company, "Shorty", text);
  }
});

test("a host that only looks like a company does not match", () => {
  for (const text of ["https://notsho.rt/about", "https://sho.rt.example.com/about", "https://sho.rt@example.com/about"]) {
    assert.equal(who(text).kind, "direct", text);
  }
});

test("data that opens no web address is direct", () => {
  for (const text of ["Hello", "WIFI:T:WPA;S:a;P:12345678;;", "BEGIN:VCARD\r\nEND:VCARD", "tel:+355", "Note: call Ana"]) {
    assert.deepEqual(who(text), { kind: "direct", host: null }, text);
  }
});

test("a usual address is direct and gives its host", () => {
  assert.deepEqual(who("https://www.example.com/menu/2026"), { kind: "direct", host: "www.example.com" });
  assert.equal(who("https://bbc.com/news").kind, "direct");
});

test("an address that can forward is unknown", () => {
  for (const text of [
    "https://ab.cd/x7Kq2",
    "https://example.com/qr/123",
    "https://example.com/?to=https%3A%2F%2Fexample.org",
    "http://192.0.2.1/menu",
    "myapp://open/1",
  ]) {
    assert.equal(who(text).kind, "unknown", text);
  }
});

test("letters that imitate others show their real host", () => {
  assert.match(who("https://ex\u0430mple.com/").host, /^xn--/);
});
