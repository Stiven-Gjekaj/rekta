<div align="center">
  <a href="../README.md"><img src="../assets/wordmark.svg" alt="Rekta" width="420"></a>
</div>

# Limitations

The page imitates a print and a phone.
It does not see your paper, your ink, or your phone.
Always scan one test print with two different phones.

## The print tests

| Test | What it imitates | What it cannot find |
| ---- | ---------------- | ------------------- |
| **Real size** | A phone with a picture of 1080 pixels on the short side and a view of 50 degrees, and a printer with 300 dots per inch | An older phone can be worse |
| **Blur** | A small, equal blur | A strong movement of the hand |
| **Pale ink** | 40 percent of the contrast, with grain | Shiny paper, shadows, and colored light |
| **Turned paper** | Three angles: 15, 45, and 200 degrees | A bottle, a fold, or a view from the side |

- The page reads with one library, ZXing. Each phone has its own reader.
- The numbers above are choices of the project. They do not come from a
  measurement of real prints.
- The safe size is the smallest size that passed, in steps of 5 mm or more. It is
  a suggestion.
- The page adds a white margin of 4 squares. A test does not show if a print shop
  cuts it off.
- A color looks different on each printer.

## Check with a picture

- The page tests the picture, not the print. A bad photo of a good code can fail.
- The page does not know the real size of a code in a picture. It uses the width
  that the person gives.
- If a picture has more than one code, the page tests the largest one.
- It reads normal QR codes. It does not check a bar code.
- Some old codes hold bytes that are not text. The page cannot copy them.

## Who controls the code

- The page never opens an address, so it cannot see a redirect.
- "Direct" means that the address is not on the list and does not look like a
  redirect. A company that is not on the list looks direct.
- A company can use the domain of its customer. The page cannot see that.
- Some hosts came from one check on 29 December 2026. These did not answer with
  a page that confirms the owner: `rb.gy`, `rebrand.ly`, `t.ly`, `shorturl.at`,
  `kutt.it`, `is.gd`, `t2m.io`, `pageloot.com`, `dub.sh`, `ow.ly`, `j.mp`, and
  `goo.gl`.
- "Direct" does not say that a site is safe.

## Make a code

- A link code never expires, but the site behind it can close.
- A person cannot change a direct code after the print.
- A contact card has one phone number and one email address.
- Each phone can show a contact card in its own way.

## Offline

The page operates offline after the first full load, when the browser permits a
service worker.
A private window can stop this.

## Languages

The Albanian text needs a check by a second reader.

## Tested browsers

Both pages pass in Chrome on macOS, in English and Albanian.
The camera test used a simulated camera.
A PDF of the test sheet had the correct size: a code of 30 mm measured 30.1 mm.
Safari, Firefox, real phones, and real paper still need a test.
If you do one, open an issue with the model, the browser, and the result.
