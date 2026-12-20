# Camera Tag b0.1: evidence

The station is a single QR-derived geometric marker. jsQR reads it in a browser canvas from a downscaled video frame up to 8 times per second. An exact allowlisted game marker can generate an outline. A different code cannot generate an in-game target or a navigation. The scoring reducer uses the four projected card points and rejects taps outside the card, stale coordinates and repeated taps. The web build has no outbound connections (`connect-src 'none'`), analytics, media writes, microphones, recognition of people, or match service. Scores remain in the tab.

## Checks

- `npm test`: exact allowlist; geometry and boundary taps; stale or absent card; reacquiring after a real gap; reset; portrait and landscape overlay sizing.
- `npm run build`: static site with all runtime assets and an Apache-2.0 license notice.
- `CHROME_PATH=/path/to/chrome xvfb-run -a python tests/browser.py build /tmp/camera-tag-evidence`: ordinary browser camera permission and input with a synthetic video-device feed. Verify 0 before start, 1 on card tap, still 1 on repeat, 2 after an absence and reacquisition, and 0 from Reset; verify tracks stop, no prompt before Start, rejection recovery and no off-origin requests. Three screenshots show the title, scored state and printable card. The synthetic feed depicts a stationary card and no people.

This is not physical iPhone or real-world lighting/print-distance QA. Private GitHub release only; no Pages, live public host, multiplayer, or completed room codes.
