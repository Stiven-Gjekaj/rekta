<div align="center">
  <a href="../README.md"><img src="../assets/wordmark.svg" alt="Rekta" width="420"></a>
</div>

# Patents

Two US patents cover some methods of QR scan testing:
[12020114](https://patents.google.com/patent/US12020114B2/en) and
[12118430](https://patents.google.com/patent/US12118430B2/en).
This document says what the project keeps away from.

> [!IMPORTANT]
> A lawyer did not write this document.
> It is a reading of the claims by the project, and it is not legal advice.

## What the independent claims describe

A claim covers a method only if the method does all of its steps.
In short, these steps are:

1. Make a code and simulate a scan of it.
2. If that scan is good, make a background scene for the code. Claim 10 says that
   a logo can be a part of the scene.
3. Combine the code and the scene.
4. Adjust the brightness of selected colors to imitate environments, for example
   indoors, outdoors, or a large screen.
5. In 12020114, also make views from different perspectives.
6. Predict from this if people can scan the code.

Other claims add a "scannability index value" and a design that changes again
after a bad result.

## What this page does not do

| The claims describe | This page |
| ------------------- | --------- |
| A scannability index value | Each test gives pass or fail. There is no number, grade, or percentage |
| Brightness of selected colors | The pale ink test changes the full gray picture in one step |
| Environments such as indoors or outdoors | No test has the name of a place, and a person cannot select one |
| Views from different perspectives | The turned paper test turns the picture flat. It never tilts it |
| A background scene | A code has a white background only |
| A prediction that people can scan it | The page says that it makes no promise |

## Where the design is near

A reader must know these four points:

- **The logo.** The page tests a code again after a person adds a logo.
- **The pale ink test.** It changes contrast, but not of selected colors.
- **The turned paper test.** It changes the angle, but not the perspective.
- **The correction button.** It changes the design after a bad result.

## Rules for a new print test

- Give pass or fail only.
- Do not tilt the code, and do not imitate a camera above, below, or beside it.
- Do not change the brightness of some colors and keep the others.
- Do not imitate a place or a type of light.
- If you are not sure, open an issue before you write the test.
