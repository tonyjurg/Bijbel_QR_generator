# Test results

- Node.js v22.16.0: 88 tests passed, zero failures. Includes all 66 book codes and aliases, translation links, URL validation, input limits, ECC matrix size and margin, automatic ECC, ZIP/CSV/PNG/SVG, formula-injection handling and error conditions.
- `npm run check`: passed JavaScript syntax checks.
- Encoder cross-check: all 160 combinations (versions 1–40 × L/M/Q/H), byte-mode payload `abc`, fixed mask 3, compared module-for-module to Python qrcode 8.2; all equal. This verifies the sampled matrices, not every possible payload or mask. The version 15 H table discrepancy in the bundled upstream source was corrected before the test.
- Independent decoding: four example Bible URLs at each of the four ECC levels (16 PNG files) were decoded to their exact expected URLs using ZBar; OpenCV also decoded all 16 (one needed a 0.5x nearest-neighbor resize). ZIP CRC integrity checks passed for all four archives.
- Browser smoke test: Chromium launched, but navigation to both `http://127.0.0.1:8765/` and `file://.../index.html` was blocked by the test environment (`ERR_BLOCKED_BY_ADMINISTRATOR`). The browser integration, web worker, local-file mode, downloads via UI, and printing therefore remain to be tested on a regular browser. No live GitHub deployment was performed.
- The three Bible.com translation IDs were checked against public Bible.com search results. Individual generated destination links and physical print scanability are not exhaustively verified.
- npm registry access was unavailable; latest dependency versions/security advisories not verified. No security audit performed.

## Licensing update 1.0.1 (2026-12-08)

- `npm run check`: passed.
- `npm test`: 88/88 passed.
- Functional source files unchanged; QR encoder header updated to identify modifications.
- Simulated static site staging: all relative links from the three HTML pages resolve, including license files and privacy page.
- SPDX JSON parsed, relationship references and both vendor SHA-256 checksums verified. Formal SPDX schema validation not performed.
- JSZip release lockfile and local distribution examined; Pako version comes from release metadata, not an independent full source match.
- No new browser end-to-end, deployment, independent security audit or legal review performed.

## MIT licensing update 1.0.2 (2026-12-08)

- `npm run check`: passed.
- `npm test`: 88/88 passed.
- All JavaScript, CSS, test source and bundled vendor files byte-identical to 1.0.1.
- All relative HTML links resolve; SBOM references and vendor checksums verified.
- Application license changed to MIT; third-party license terms unchanged. Copyright attribution uses the project contributors collectively; review before publication.
- No new browser end-to-end testing, security audit or legal review.
