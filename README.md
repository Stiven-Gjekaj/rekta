<div align="center">

![Rekta](assets/wordmark.svg)

### Make a QR code with no company in the middle, and check it before you print it

_One page makes codes, one page checks them, and nothing leaves your browser._

[![CI](https://img.shields.io/github/actions/workflow/status/Stiven-Gjekaj/rekta/ci.yml?branch=main&style=for-the-badge&label=ci&labelColor=00653b&logo=githubactions&logoColor=ffffff)](https://github.com/Stiven-Gjekaj/rekta/actions/workflows/ci.yml)
![JavaScript](https://img.shields.io/badge/javascript-00653b?style=for-the-badge&logo=javascript&logoColor=ffffff)
![No build step](https://img.shields.io/badge/no_build_step-1a7a50?style=for-the-badge)
![Works offline](https://img.shields.io/badge/works_offline-338f66?style=for-the-badge)
![English and Albanian](https://img.shields.io/badge/english_%7C_shqip-4a9f7a?style=for-the-badge)
[![GPL-3.0 licence](https://img.shields.io/badge/gpl--3.0_licence-b35c00?style=for-the-badge)](LICENSE)

<p align="center">
  <a href="https://stiven-gjekaj.github.io/rekta/"><b>Open the page</b></a> |
  <a href="#make-a-code"><b>Make a code</b></a> |
  <a href="#check-a-code"><b>Check a code</b></a> |
  <a href="#privacy"><b>Privacy</b></a> |
  <a href="#project-structure"><b>Structure</b></a> |
  <a href="CONTRIBUTING.md"><b>Contribute</b></a>
</p>

</div>

---

> [!NOTE]
> **Tested in Chrome on macOS**, with a simulated camera and a PDF of the test
> sheet. Safari, Firefox, real phones, and real paper still need a test.
> [docs/limitations.md](docs/limitations.md) says what the page cannot find.

> [!IMPORTANT]
> A code that passes can still fail on paper.
> Print one test and scan it with two different phones before you print more.

---

## Overview

**Rekta** is a free web page that makes QR codes and checks them before you
print them.
"Rekta" is Esperanto for "direct".

Many free QR sites put their own address into your code.
The company can then count the scans, show a different page, or stop the code.
Rekta puts your data directly into the code.
There is no redirect, no expiry, and no account.

<table>
<tr>
<td width="33%" valign="top"><img src="docs/images/good.png" alt="A code of 3 cm that passed all tests"></td>
<td width="33%" valign="top"><img src="docs/images/small.png" alt="A code that is too small, with a button that makes it larger"></td>
<td width="33%" valign="top"><img src="docs/images/company.png" alt="A code that goes through Bitly, with a field for the final address"></td>
</tr>
<tr>
<td align="center">See the real width</td>
<td align="center">Correct a bad code</td>
<td align="center">See who controls a code</td>
</tr>
</table>

---

## Make a code

1. Open **[stiven-gjekaj.github.io/rekta](https://stiven-gjekaj.github.io/rekta/)**.
2. Select **Link**, **Wi-Fi**, **Contact**, or **Text**, and fill in the form.
3. Give the width on paper and the distance from the phone.
   You can also select a color and add a small logo.
4. Look at the result. If the code is bad, the page gives the reason and one
   button that corrects it.
5. Print the test sheet, and scan it with two different phones.
6. Download the code as an SVG for a print shop, or as a PNG for a document.

---

## Check a code

Select **Check a code**, and give the width and the distance.
Then choose a picture, paste one, drop one, or use the camera.

The page shows the exact content of the code, and it never opens a link.
It also says who controls the code:

| Answer | Meaning |
| ------ | ------- |
| **Direct** | The data is in the code, or the code opens its site itself |
| **Goes through a company** | A QR company or a link shortener is in the middle |
| **Unknown** | The address can send people to a different place |

One button makes a clean, direct code with the same content.
If the code is not direct, the page asks you for the final address.

**The print tests**

| Test | The question |
| ---- | ------------ |
| **Real size** | Can a phone read it at this width and distance? |
| **Blur** | Can a phone read it when the camera is not in focus? |
| **Pale ink** | Can a phone read it when the ink is weak? |
| **Turned paper** | Can a phone read it when the paper is not straight? |

Each test gives pass or fail, and the page suggests a safe size.
There is no score.
The page also shows the picture that each test used.

---

## Privacy

- **There is no server, no account, and no tracking.** GitHub Pages serves the
  files.
- **Your text and your pictures stay in the tab.** The page does not save them,
  and they go away when you close it.
- **The page connects to no other host.** The Content Security Policy in
  `index.html` stops it.
- **The page operates with no internet** after the first load.

---

## Project structure

| Area | Files | Lines | Responsibility |
| ---- | ----- | ----- | -------------- |
| **Page** | `js/`, `index.html`, `sw.js` | 1733 | The two pages, the codes, the check, and offline use |
| **Print tests** | `tests/` | 45 | One file for each test, and the list of them |
| **Companies** | `data/` | 39 | One line for each of 37 companies |
| **Languages** | `lang/` | 330 | One text file for each language |
| **Style** | `css/` | 878 | The layout, light and dark, and the test sheet |
| **Total** | **31 files** | **3025** | Not counting 575 lines of tests, the two libraries, and the typeface |

| Document | Contents |
| -------- | -------- |
| [docs/architecture.md](docs/architecture.md) | How the code operates |
| [docs/design.md](docs/design.md) | The design and the reasons for it |
| [docs/limitations.md](docs/limitations.md) | What the page cannot find |
| [docs/patents.md](docs/patents.md) | Two US patents, and what the tests must not do |

---

## Run it on your computer

You need Python 3 for the local server.
There is nothing to install and nothing to build.

```bash
npm start
```

Open http://localhost:8080.
A browser permits the camera only on `localhost` or on an `https` address.

---

## Testing

You need Node.js 22 or later.

```bash
npm test
```

66 tests across 12 files.
They make good codes, codes that are too small, pale codes, and codes with a logo
that is too large, and they read each one.
They do not open a browser, so use both pages in one before you send a change.

GitHub runs the same command on each push and each pull request.

---

## Deployment

GitHub Pages serves the root of the `main` branch.
A push to `main` updates the live page, and there is no build.

---

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) shows how to add one company, one print test,
and one language, with full examples.
Follow the [Code of Conduct](CODE_OF_CONDUCT.md), and read
[SUPPORT.md](SUPPORT.md) if you need help.
[AGENTS.md](AGENTS.md) sets the rules for commits and for writing.
The [changelog](CHANGELOG.md) records what changed.

---

## License

Released under the GNU General Public License, version 3.
See [LICENSE](LICENSE) for the full text, and [TERMS.md](TERMS.md) for the
project terms.

[qr](https://github.com/paulmillr/qr) by Paul Miller makes the codes, under the
MIT licence.
[zxing-wasm](https://github.com/Sec-ant/zxing-wasm) by Ze-Zheng Wu reads them,
under the MIT licence.
It contains [zxing-cpp](https://github.com/zxing-cpp/zxing-cpp), under the
Apache-2.0 licence.
[Overpass](https://github.com/RedHatOfficial/Overpass) by the Overpass
Project Authors is the typeface, under the SIL Open Font License 1.1.

"QR Code" is a registered trademark of DENSO WAVE INCORPORATED.

<div align="center">
<sub>Check it before you print it. <a href="https://stiven-gjekaj.github.io/rekta/">Open the page</a>.</sub>
</div>
