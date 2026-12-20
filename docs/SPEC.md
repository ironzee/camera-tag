# Camera Tag by Ironzee: build specification

**Scope:** Private browser game. Players solve a camera-based printed-card challenge; the card, not the person, is the only game object. Use A5/A4-size cards mounted to a wall or on a table, in a clear indoor space. Never attach markers to people. No crosshair, weapon interface, person recognition, recording, video streaming, or upload.

## b0.1: Solo

1. Title reads Camera Tag / by Ironzee and shows the exact build number. A clearly labeled Start camera button asks for rear camera permission only when tapped. Secure context required. Permission denial, no camera, or loss of access shows a recoverable message. Stop Camera and leaving or hiding the page release the camera; restarting needs a new explicit tap.
2. The camera fills the play surface, with `playsinline`, muted video and no microphone. All image analysis runs in the browser. No analytics, third-party runtime requests, background captures, accounts or persistent storage.
3. A printable Station 01 card is provided. Only the exact game card payload is recognized. Render a restrained corner/outline indicator on the card while it is visible. A tap inside the fresh polygon earns one point. Ignore unknown codes, misses, stale geometry and repeated taps while a scored card remains in view. Move the card out of sight and bring it back to score again. Give simple feedback without audio, vibration, or flashes. Provide Reset and Stop controls.
4. No room setup or multiplayer may be advertised as ready in this build. A later spec revision can add free room codes, stationary cards, no accounts, live score events only, and host-leaves-ends-room. The prototype is not a competitive verification or anti-cheat system.
5. Keep `ironzee/camera-tag` private, with no Pages/public hosting without permission. Ship a private source and build release with exact checksum. A package download is not a phone play link. A physical iPhone requires a trusted HTTPS origin; check it on hardware before calling it iPhone-verified.

## Acceptance

- Unit test arbitrary codes, polygon boundaries, no-target/stale taps, deduplication, resets and motion after loss.
- In a real browser with a simulated camera source, verify Start only requests permission when pressed, a rendered game card is read, tapping the card changes the visible score, a miss/repeat cannot score, and stopping releases the stream. Inspect mobile-size screenshots. Simulated video and Chromium do not stand in for an actual iPhone.
- Verify vendored notices, zero external runtime requests, exact private release artifact, and report the iPhone test route and any open gap.
