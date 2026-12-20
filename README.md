# Camera Tag by Ironzee

**b0.1 · Solo.** A small private camera game for a printed card on a wall or table. Point the camera at the stationary card and tap its outline to score. Move it out of view and back before you tag it again. No people tracking, microphone, recording, uploads, accounts inside the game, or multiplayer in this build.

## Play the release on a computer

1. Sign into the `ironzee` GitHub account and download `Camera-Tag-by-Ironzee-b0.1.zip` from the private release.
2. Extract the ZIP. In Terminal, change to the extracted folder and run `python3 serve.py game` (Python 3.8+). On a Mac or PC open `http://127.0.0.1:8000/`. The server listens on this computer only.
3. Choose **Print station card** and print it or open it on a second screen. Put the marker on a wall or table. Choose **Start camera**, allow the camera, then tap the highlighted card.

The private release download is not a live website. Opening `index.html` directly from an iPhone's Files app is not the supported route.

## Try it on iPhone Safari without making the repo public

Open the game as a top-level page on a trusted HTTPS origin. Do not ignore a certificate warning. A private GitHub Codespaces forwarded port is one option for the signed-in owner if available within their quota. No Codespace was created or left running with this release. See [GitHub's private port guide](https://docs.github.com/en/codespaces/developing-in-a-codespace/forwarding-ports-in-your-codespace). From a checked-out copy inside a Codespace, `npm ci && npm run build && npm start`, then forward port 8000 with visibility **Private** and open its HTTPS URL directly in Safari, signed into the same GitHub account. Review available quota before starting and stop the Codespace after testing. The release does not contain an already-running phone link. A physical iPhone is not yet verified.

## Develop

- `npm ci && npm test && npm run build && npm start`
- [Spec](docs/SPEC.md) and [b0.1 QA evidence](docs/BUILD-B0.1.md).
- The only browser dependency bundled into the app is [jsQR 1.4.0](https://github.com/cozmo/jsQR) under Apache-2.0. The `qrcode` and `esbuild` packages are only used to create the local build.
