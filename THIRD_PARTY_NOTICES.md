# Third-party notices and licensing

The original application code and documentation are offered under MIT (see [LICENSE](LICENSE)). This does not relicense third-party software. JSZip is distributed under its MIT option. The following notices apply to the bundled browser assets.

| Component | Version / provenance | License | Notice |
|---|---|---|---|
| QRCode for JavaScript | 2009 source, upstream release number not established | MIT | [MIT text](assets/vendor/licenses/QRCode-MIT.txt) |
| qrcode-terminal QRCode adaptation | 0.12.0, only vendor/QRCode subset | Apache-2.0 (adaptation); original MIT retained | [Adapter license and attribution](assets/vendor/licenses/QRCode-adapter-Apache-2.0.txt) |
| JSZip | 3.10.1 | MIT selected from MIT OR GPL-3.0-or-later | [MIT](assets/vendor/licenses/JSZip-MIT.txt), [original dual license](assets/vendor/JSZip-LICENSE.md) |
| Pako | 1.0.5 (release lockfile) | MIT AND Zlib | [MIT](assets/vendor/licenses/Pako-MIT.txt), [Zlib](assets/vendor/licenses/Pako-Zlib.txt) |
| Lie | 3.3.0 | MIT | [license](assets/vendor/licenses/Lie-MIT.txt) |
| Immediate | 3.0.6 | MIT | [license](assets/vendor/licenses/Immediate-MIT.txt) |
| setImmediate | 1.0.5 | MIT | [license](assets/vendor/licenses/setImmediate-MIT.txt) |

## Provenance and modifications

- QRCode for JavaScript: copyright (c) 2009 Kazuhiko Arase; https://www.d-project.com/. Source adapted from https://github.com/gtanner/qrcode-terminal (v0.12.0). The Node adaptation refactored the original QR code. This application's changes are the browser module wrapper and version 15 H Reed–Solomon block table correction (`[11,36,12,7,37,13]`, checked against Python qrcode 8.2 in the original implementation). The full existing adapter license is retained.
- JSZip: copyright (c) 2009–2016 Stuart Knightley, David Duponchel, Franz Buchinger, António Afonso. The bundled minified file is byte-identical to the locally installed JSZip 3.10.1 distribution. No modifications in this licensing update.
- Embedded versions are identified from the [JSZip v3.10.1 release lockfile](https://raw.githubusercontent.com/Stuk/jszip/v3.10.1/package-lock.json). The corresponding unminified browser bundle contains modules for Pako, Lie, Immediate and setImmediate; Lie, Immediate and setImmediate source bodies also match the locally installed versions. Pako 1.0.5 is identified from the lockfile rather than a full independent source match. Its MIT notice is consistent with the [1.0.5 upstream LICENSE](https://github.com/nodeca/pako/blob/1.0.5/LICENSE), and its Zlib notices are extracted from the corresponding unminified JSZip bundle. The full npm readable-stream dependency and its dependencies are not embedded in this browser distribution; JSZip uses its own browser shim. Node.js, npm and GitHub Actions are development/build tools, not redistributed browser dependencies. See [SBOM](SBOM.spdx.json) for the runtime inventory.
- Upstream projects: https://github.com/Stuk/jszip, https://github.com/nodeca/pako, https://github.com/calvinmetcalf/lie, https://github.com/calvinmetcalf/immediate, https://github.com/YuzuJS/setImmediate.

## Trademark and external content

QR Code is a registered trademark of DENSO WAVE INCORPORATED. See https://www.qrcode.com/en/faq.html.

This application constructs links to Bible.com and other websites; it does not fetch or reproduce Bible translation text. YouVersion describes sharing verse links in its [copyright FAQ](https://help.youversion.com/l/en/article/o8t2xmy9q2-copyright). Translation texts and trademarks remain the property of their respective rights holders. No endorsement or affiliation is claimed. Users remain responsible for their own linked content and use of generated QR codes.

## Scope

The notices are based on the distributed files, installed package license files and upstream release metadata. This is not a legal opinion, security audit or assertion of complete GDPR compliance. Upstream artifacts were not independently downloaded and rebuilt in this environment. Retain all notices when redistributing, and recheck license and security information when replacing bundled libraries.
