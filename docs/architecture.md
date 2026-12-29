<div align="center">
  <a href="../README.md"><img src="../assets/wordmark.svg" alt="Rekta" width="420"></a>
</div>

# Architecture

The page is plain HTML, CSS, and JavaScript modules.
There is no framework and no build step, so the files in the repository are the
files that the browser gets.
[design.md](design.md) gives the reasons for this.

## The path of a new code

```
index.html
  -> js/app.js        selects the language and one of the two pages
  -> js/makePage.js   draws the form and the result
  -> js/content.js    turns the fields into the text of the code
  -> js/code.js       turns the text into squares, pixels, or an SVG
  -> js/fix.js        checks the design and finds a correction
  -> js/save.js       makes the SVG, the PNG, and the test sheet
```

## The path of a check

```
js/checkPage.js       gets a picture, or a frame from js/camera.js
  -> js/picture.js    turns a file into pixels
  -> js/reader.js     finds the codes with the ZXing library
  -> js/view.js       cuts out the code and makes the picture of the phone
  -> js/check.js      does each test and finds the safe size and the reason
  -> tests/index.js   gives the print tests
  -> js/control.js    says who controls the code, from data/companies.json
  -> js/parts.js      shows the result, with the road from js/route.js
```

A new code goes through the same check as a picture.
`js/fix.js` draws the design in pixels and gives them to `js/check.js`.

## A print test

Each test is one object with two parts:

| Part | Purpose |
| ---- | ------- |
| `id` | The name of the file and of the texts in the language files |
| `passes({ view, reads, squareMm })` | Returns `true` or `false`, or a promise of one |

`view` is the gray picture that a phone sees at the size and the distance.
`reads(picture)` returns a promise of `true` if the reader finds the correct
content in that picture.
`squareMm` is the width of one square on the paper.

`js/check.js` keeps the last picture that a test gave to `reads`.
The page shows that picture with the result.

[CONTRIBUTING.md](../CONTRIBUTING.md#add-a-print-test) has a full example.

## The reason of a bad result

| Reason | The page finds |
| ------ | -------------- |
| `inverted` | A light code on a dark background |
| `contrast` | A small difference between dark and light |
| `size` | A larger size that passes all tests |
| `damage` | No size that passes |

For a new code, `js/fix.js` tries the color, the logo, and the size, and gives the
first correction that passes.

## Who controls a code

`whoControls` in `js/control.js` gives one of three answers:

| Answer | When |
| ------ | ---- |
| `company` | The host, or a parent of it, is in `data/companies.json` |
| `unknown` | The address looks like a short link or a redirect, has a number as its host, or belongs to an app |
| `direct` | All other content |

## The languages

`?lang=` in the address selects the language.
Without it, the page uses the languages of the browser, and then English.
A text that a language does not have comes from English.

## The data

The form, the logo, and the picture stay in the memory of the tab.
The page does not use the local storage, and it puts no data into the address.

## Offline

`sw.js` keeps all files in the browser at the first load.
It asks the network first, so an update arrives at the next load.
`spec/files.test.js` fails if a file is not in its list.

## The security policy

The Content Security Policy in `index.html` permits only files of the same host.
`wasm-unsafe-eval` permits the reader, which is WebAssembly.
It does not permit `eval` in JavaScript.
