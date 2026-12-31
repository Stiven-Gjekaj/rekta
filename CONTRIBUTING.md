<div align="center">
  <a href="README.md"><img src="assets/wordmark.svg" alt="Rekta" width="420"></a>
</div>

# Contributing to Rekta

Read the [rules of the ZeroWarnings organization](https://github.com/ZeroWarnings/.github/blob/main/CONTRIBUTING.md) first.
They apply to this repository too.

Contributions of all kinds are welcome: a new company, a new print test, a new
language, a better translation, and a report from a real print.

- [Add a company](#add-a-company)
- [Add a print test](#add-a-print-test)
- [Add a language](#add-a-language)
- [Send your change](#send-your-change)

Before you start a large change, open an issue to agree on the approach.
[AGENTS.md](AGENTS.md) sets the rules for commits and for writing.

## Development setup

You need Python 3 for the local server and Node.js 22 or later for the tests.
There is nothing to install and nothing to build.

    git clone https://github.com/ZeroWarnings/rekta
    cd rekta
    npm start

Open http://localhost:8080. Run the automated tests with `npm test`.

## Rules

- Never say that a print will scan. Say only which tests passed.
- Do not calculate a score. Read [docs/patents.md](docs/patents.md) first.
- Do not send data to a server. Do not save text or pictures.
- Never open the content of a code, and never make a link from it.
- Do not copy code from QR Forge. Its license is AGPL-3.0 with extra terms.
- Write short, simple sentences. Many readers do not know how a QR code operates.

## Add a company

A company goes into the list if its codes or its links send people through its own
host. Each company is one entry in `data/companies.json`.

### 1. Add one line to `data/companies.json`

Keep the names in the order of the alphabet. This example adds a company with the
name "Example QR":

```json
  { "name": "Example QR", "kind": "qr", "hosts": ["example-qr.test", "exqr.test"] },
```

| Part | Value |
| ---- | ----- |
| `name` | The name that the person sees in "Goes through Example QR" |
| `kind` | `"qr"` for a QR company, or `"shortener"` for a link shortener |
| `hosts` | Each host of its codes and links, in small letters, with no `https://` |

A host includes its subdomains. `example-qr.test` also finds `go.example-qr.test`.
Do not add the host of a normal site, because the page then gives a false warning.

### 2. Examine your work

1. Run `npm test`. It finds an incorrect host and a host that is there two times.
2. Open http://localhost:8080 and type `exqr.test/abc` as a link. The page must
   say "Goes through Example QR".
3. Give a public page of the company in the pull request that shows the host.

## Add a print test

This example adds a test for ink that spreads into the paper. It needs one new file,
two changed lists, and the texts for each language.

Read [docs/patents.md](docs/patents.md) before you start. A test gives pass or
fail, does not tilt the code, and does not imitate a place.

### 1. Make `tests/spread.js`

```js
// Can a phone read the code when the ink spreads into the paper?
export default {
  // The name of the file, without ".js".
  id: "spread",

  // Change the picture and try to read it. Do not change `view` itself, because
  // the other tests use it also.
  passes({ view, reads }) {
    const { width, height } = view;
    // Each pixel becomes darker when a pixel near it is dark.
    const gray = view.gray.map((value, i, all) => {
      const near = [all[i - 1], all[i + 1], all[i - width], all[i + width]];
      return (value + Math.min(value, ...near.filter((one) => one !== undefined))) / 2;
    });
    return reads({ width, height, gray });
  },
};
```

`passes` receives this information:

| Name | Value |
| ---- | ----- |
| `view` | What a phone sees at the size and the distance: `{ width, height, gray }`. In `gray`, 0 is black and 255 is white |
| `reads(picture)` | A promise of `true` if the reader finds the correct content |
| `squareMm` | The width of one square on the paper, in millimeters |

`js/pixels.js` has `blur`, `fade`, `grain`, `resize`, and `rotate`. Each one
returns a new picture.

### 2. Add the test to the two lists

The order in `tests/index.js` is the order on the page.

```js
import shrink from "./shrink.js";
import blur from "./blur.js";
import fade from "./fade.js";
import rotate from "./rotate.js";
import spread from "./spread.js";

export default [shrink, blur, fade, rotate, spread];
```

Add one line to `FILES` in `sw.js`, so that the test also operates offline:

```js
  "tests/spread.js",
```

### 3. Add the texts to each language file

Put this part inside `"tests"` in `lang/en.json`:

```json
"spread": {
  "title": "Ink spread",
  "what": "The paper pulls in the ink, and the squares grow."
}
```

Put the same keys inside `"tests"` in `lang/sq.json`:

```json
"spread": {
  "title": "Përhapja e bojës",
  "what": "Letra e thith bojën, dhe katrorët zmadhohen."
}
```

If you do not know a language, write the English text there and say so in the
pull request.

### 4. Examine the test with its own test

Make `spec/spread.test.js`. Make each code inside the test, so that the result
does not depend on a file that a person edits.

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import spread from "../tests/spread.js";

// A white gray picture of 3 by 3 pixels with one black pixel in the center.
const dot = () => ({ width: 3, height: 3, gray: Float32Array.of(255, 255, 255, 255, 0, 255, 255, 255, 255) });

test("the ink goes into the pixels near it, and the picture does not change", async () => {
  const view = dot();
  let seen;
  const passed = await spread.passes({ view, reads: async (picture) => ((seen = picture), false) });
  assert.equal(passed, false);
  assert.deepEqual([...seen.gray], [255, 127.5, 255, 127.5, 0, 127.5, 255, 127.5, 255]);
  assert.deepEqual(view, dot());
});
```

### 5. Examine your work

1. Run `npm test`. It finds a missing text and a file that is not in a list. It
   also checks that good codes still pass and bad codes still fail.
2. Make a code at http://localhost:8080 and look at the new line in the result.

## Add a language

This example adds German. It needs one new file and two changed lists.

### 1. Copy the English file

Use the two-letter code of the language as the file name.

```bash
cp lang/en.json lang/de.json
```

### 2. Translate the texts in `lang/de.json`

Translate the text on the right side. Do not change the key on the left side.
Keep the names in braces, for example `{size}`. You can move them in the sentence.

For example, this is the `"fix"` part in English:

```json
"fix": {
  "color": "Use black",
  "logo": "Make the logo smaller",
  "noLogo": "Remove the logo",
  "size": "Make it {size} cm wide",
  "all": "Correct everything"
}
```

This is the same part in German:

```json
"fix": {
  "color": "Schwarz verwenden",
  "logo": "Logo verkleinern",
  "noLogo": "Logo entfernen",
  "size": "Auf {size} cm verbreitern",
  "all": "Alles korrigieren"
}
```

Keep the meaning of `"paper"` in the `"result"` part. The page must never promise
that a print will scan.

### 3. Add the language to the two lists

Write the name in the language itself in `lang/index.js`, so its readers can find
it.

```js
export default [
  { code: "en", name: "English" },
  { code: "sq", name: "Shqip" },
  { code: "de", name: "Deutsch" },
];
```

Add one line to `FILES` in `sw.js`, so that the language also operates offline:

```js
  "lang/de.json",
```

### 4. Examine your work

1. Run `npm test`. It finds missing keys and missing names in braces.
2. Open http://localhost:8080/?lang=de and use both pages.
3. Make the window narrow, like a phone. Make sure that the text fits.

## Send your change

Make one change in each commit. Put a test and its texts in the same commit. Say
in the pull request on which devices and browsers you did the test.
