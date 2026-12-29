import { test } from "node:test";
import assert from "node:assert/strict";
import { chooseLanguage, makeTranslator } from "../js/i18n.js";

test("the address selects the language before the browser does", () => {
  assert.equal(chooseLanguage("?lang=sq", ["en-US"]), "sq");
  assert.equal(chooseLanguage("", ["xx", "sq-AL"]), "sq");
  assert.equal(chooseLanguage("?lang=xx", ["yy"]), "en");
});

test("a missing text comes from English", () => {
  const t = makeTranslator({ a: "një {n}" }, { a: "one {n}", b: { c: "two" } });
  assert.equal(t("a", { n: 1 }), "një 1");
  assert.equal(t("b.c"), "two");
  assert.equal(t("b.d"), "b.d");
});
