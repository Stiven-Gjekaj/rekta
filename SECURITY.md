<div align="center">
  <a href="README.md"><img src="assets/wordmark.svg" alt="Rekta" width="420"></a>
</div>

# Security Policy

## Supported versions

Fixes go to the default branch, and the live page comes from it.
Older versions are not maintained.

## Reporting a vulnerability

Report security problems privately, and not through a public issue.
Email the maintainer at stivenagostingjekaj@gmail.com.

Include the steps to reproduce, the affected commit, and the impact as you
understand it.

## The threat model

**There is no server.**
The page is static files on GitHub Pages.
There is no upload endpoint, no database, no account, and no session.

**The page gets private data.**
A person types a Wi-Fi password or a phone number, and opens pictures.
All of it stays in the memory of the tab.
A way to send or keep that data is the highest severity problem of this
project.

**A code can come from any person.**
The page writes the content of a code as text only.
It never makes a link from it and never opens it.
It shows hidden characters by their number, because they can disguise an
address.

**A logo can be an SVG file.**
The page draws it again as a PNG, so a script in it does not go into the
downloaded file.

**These are in scope:**

- Cross-site scripting through a code, a picture, or the address of the page.
- Any code path that sends pictures or text off the device.
- A connection to a different host.
- A camera that stays on after the page finds a code or after "Stop".
- A code that has a different content from the one that the page shows.

**These are out of scope:**

- A company that is not in the list. Open a normal issue for it.
- A print that passed the tests and does not scan. See
  [docs/limitations.md](docs/limitations.md).
- A missing security header that has no exploit path. Say what the exploit is.
- Findings from an automated scanner with no working demonstration.
