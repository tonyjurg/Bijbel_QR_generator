# Bijbel QR-generator – JavaScript edition

A fully static Dutch-language batch QR generator for Bible references and HTTP(S) URLs. All generation runs locally on the user's computer, inside the browser. No Python, Pyodide, server-side code, API keys, package installation, CDN or build step is needed. The QR encoder and ZIP library are bundled in `assets/vendor/`.

## Start locally

Extract the complete ZIP (keep the directory structure) and open `index.html` in a recent Chrome, Edge, Firefox or Safari. The app uses standard JavaScript, Blob, CompressionStream, and other modern browser APIs. Local-file mode runs on the main thread with cooperative yielding between QR codes; the hosted version uses a Web Worker. Direct-file support depends on browser policies. If opening a local HTML file is blocked, use GitHub Pages or a local static HTTP server. The downloaded folder does not need internet for generating QR codes. Opening the destination links themselves normally requires internet.

## Use

Enter one reference per line, for example:

```text
Genesis 37:1-11
Psalm 23:1
Johannes 3:16
1 Korintiërs 16:2
Eigen label | https://example.org
```

All 66 Protestant canon book codes, Dutch names and many abbreviations are supported. Chapter-only references and same-chapter verse ranges are supported; cross-chapter ranges and deuterocanonical books are not. Reference syntax is validated, but the existence of individual chapters/verses and the destination contents are not checked. Unicode URL inputs are serialized to ASCII (internationalized hostname and percent-encoded path); ASCII inputs are preserved. For a long URL, use a short explicit label. Only HTTP(S) URLs are accepted.

Translations: NBG51 (328), HSV (1990), BasisBijbel (1276). The default URL is `https://www.bible.com/bible/{id}/{passage}`. The optional `/nl` prefix sets the site language. The advanced template accepts `{passage}`, `{book}`, `{chapter}`, `{verse}`, `{end}`, `{translation}`, `{id}`, `{lang}`. Check your destination before printing.

- L/M/Q/H error correction or Auto (smallest byte-mode QR version, strongest ECC among equal versions). QR versions 1–40.
- Four-level comparison for the first URL, QR module count and module size including the quiet zone.
- PNG and SVG exports from the same QR matrix; adjustable quiet zone (4–12 modules), raster scale (2–20 pixels per module) and intended print width (10–100 mm).
- Batch limit 100 codes, 60,000 input characters, 2,000 ASCII URL bytes, 250-character labels, 64 MiB uncompressed output files. Some settings exceed QR capacity; the app reports that rather than truncating data.
- TXT/CSV import, labels, comments starting with `#`; CSV header `reference`, `verwijzing` or `url`, optional `label`. Quoted fields, comma/semicolon separators supported.
- ZIP with chosen PNG/SVG files and CSV manifest; individual downloads; A4 print view / browser Print to PDF.

Print at 100% scale if the requested physical dimensions matter. Verify printed QR codes with the intended device. The QR library uses byte mode, not mixed-mode segmentation, so size is optimized within that encoding mode, not necessarily the globally smallest QR symbol.

## GitHub Pages

1. Create a repository, e.g. `bible-qr-generator-js`.
2. Upload the contents of this folder, including `.github/`, to `main`.
3. Go to Settings → Pages → Build and deployment → Source → GitHub Actions.
4. The bundled workflow runs tests, packages the static site and deploys it. The expected address for `tonyjurg/bible-qr-generator-js` is `https://tonyjurg.github.io/bible-qr-generator-js/`.

The repository is not created or deployed by this ZIP. No external runtime requests are programmed into the application; the hosting provider still receives normal requests for the site assets. The hosted app is not an installable offline PWA; download the folder for offline use.

## Development

```text
index.html                 Form and output layout
assets/app.js              Browser UI, CSV import, downloads and print view
assets/style.css           Responsive screen and A4 print styles
assets/worker.js           Background worker on hosted sites
assets/vendor/             Bundled QR encoder and JSZip, licenses
src/bible-references.js    URL/reference parsing and validation
src/qr-generator.js        QR matrices, PNG/SVG, ZIP and CSV generation
tests/generator.test.cjs    Node test suite
.github/workflows/         Tests and GitHub Pages deployment
```

For developers only: Node.js 22+ is required for the tests. No `npm install` is required.

```sh
npm run check
npm test
```

The QR encoder is a bundled adaptation of the locally available `qrcode-terminal` 0.12.0 QRCode code; the version 15 H RS block table was corrected. JSZip is 3.10.1. See `THIRD_PARTY_NOTICES.md`. The package registry was not reachable during development, so newer versions and upstream security advisories were not checked. No independent security audit was performed. For maintenance, review upstream releases and retain the independent QR tests when upgrading.

See `TEST_RESULTS.md` for executed tests and remaining verification limitations.


## License, attribution and privacy

Original application files: MIT ([LICENSE](LICENSE), [NOTICE](NOTICE)). Bundled libraries retain their own licenses; JSZip is distributed under MIT. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), [licenses](assets/vendor/licenses/) and [SBOM.spdx.json](SBOM.spdx.json). The deployed website includes accessible license and privacy pages. See [PRIVACY.md](PRIVACY.md) for the local-processing and GitHub Pages hosting disclosures.

QR Code is a registered trademark of DENSO WAVE INCORPORATED.

Before public deployment, confirm that the privacy notice describes your actual hosting and contact details, and review the dependency versions and applicable terms.
