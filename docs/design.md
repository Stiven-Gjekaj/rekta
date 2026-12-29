<div align="center">
  <a href="../README.md"><img src="../assets/wordmark.svg" alt="Rekta" width="420"></a>
</div>

# Design

Rekta makes a QR code and checks it before a person prints it.
"Rekta" is Esperanto for "direct".

## Make a code

1. The person selects a type and fills in the form.
2. The code appears with its real width.
3. Check starts by itself.
4. A bad result shows the reason and one button that corrects it.
5. The person prints a test sheet, or downloads an SVG or a PNG.

## Check a code

1. The person gives the width and the distance.
2. The person selects, pastes, or drops a picture, or uses the camera.
3. The page shows the result, who controls the code, and the exact content.
4. One button sends the content to the first page as a clean, direct code. If the
   code is not direct, the page asks for the final address.

## The road sign

"Rekta" also means "straight", so the page looks like a road sign.

- A straight road is a direct code. The road bends only when a company is in the
  middle. It ends in dots when the answer is "unknown".
- Orange shows a company in the middle, as an orange sign shows a detour. The
  page uses it for nothing else.
- Green with a white line shows a pass, and red shows a bad result. The words
  always say the same as the color.
- The typeface is Overpass. Its letters come from the signs of highways, which
  people read from far away.
- The page shows the picture that each test used. A person can then see why a
  test did not pass.
- The code stands between crop marks, because the page is about paper.

## Decisions

- Plain HTML, CSS, and JavaScript. There is no framework and no build step.
  A framework adds size and makes a contribution harder.
- Two libraries make and read the codes. A different library reads the code from
  the one that made it, so one fault cannot hide in both.
- The libraries are in the repository. The page thus connects to no other host.
- Pass or fail, and no score. A score looks more exact than it is, and
  [patents](patents.md) cover one.
- The page does each correction on a copy first. The button appears only if the
  corrected code passes all tests.
- A correction keeps the size if it can, because the size of a poster or a label
  is often fixed.
- A code with a logo uses the highest error correction. Other codes use the medium
  level, which keeps the squares larger.
- The page shows a code when it fails, and it permits the download. The person
  decides.
- The content is text and never a link. Hidden characters show as their number.
- "Unknown" is an answer. The page does not guess.
- The code always stands on white, also in dark mode, because paper is white.
- The line below a code has the width of the code. It shows what to measure.
- The page forgets all data when the tab closes. A Wi-Fi password must not stay
  in a browser that other people use.
