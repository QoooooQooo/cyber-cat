# 赛博小猫 · Cyber Cat

> Minimalist 240×240 neon wireframe cross-screen desktop pet built on **Cloudflare Workers + SQLite Durable Objects (WebSocket Hibernation API)** — with **50mm hologram prism mode**, **256×256 custom hand-drawn cats**, **multi-device room roaming**, **pixelated IP country flags**, **gyroscope tilt gravity**, **local air gestures**, **voice commands**, and **4-language i18n (中文 / English / 日本語 / 한국어)**.

## Highlights

- **1-Cat-Per-Device & Cross-Screen Visiting**: Every device in a private room owns 1 unique neon kitten. Drag & flick your cat toward the screen edge, enable Auto-Roam, shake your phone, or call it by voice to hop across phones and desktops.
- **Rich Solo Habits & 10 Social Encounters**:
  - **Solo**: Pooping + litter burying + tap-to-scoop cleanup, 3 AM zoomies, butterfly butt-wiggle pounce, kneading biscuits, big yawn, ear scratching, loafing, stretching, grooming, sleeping.
  - **Social (2+ cats on one screen)**: Play-fighting, mutual grooming, sunbathing, nose boop, cuddling, chasing, fish-gift giving, staring contest, synchronized dance, polite butt-sniff greeting.
- **256×256 Hand-Drawn Custom Cats**: Freehand drawing board with a semi-transparent wireframe trace guide, symmetry mirror, auto-fit alignment, and native-resolution 1:1 miniature rendering synced via delta WebSocket frames.
- **Pixelated IP Country Flags**: Automatically renders a crisp `9×6` RGB565 country flag above each cat using Cloudflare's `request.cf.country` 2-letter ISO code (raw IPs are never stored or broadcast).
- **50mm Hologram Prism Mode**: Pure `#000000` OLED canvas with auto horizontal mirroring and hidden HUD (double-tap top-left or press `Esc` to exit).
- **Sensors & Accessibility**:
  - **Tilt Gravity**: Tip or lay your phone sideways and cats tumble & bounce toward the lower wall (iOS 13+ permission-safe + orientation-compensated).
  - **100% Local Air Gestures**: Low-light adaptive front-camera motion detection (never uploaded) to pet or summon while a prism sits on the screen.
  - **Voice Commands**: Browser-native Web Speech API supporting Chinese, English, Japanese, and Korean.
- **Security & Performance Hardening**:
  - Strict same-origin WebSocket handshake, `Sec-WebSocket-Protocol` session token (anti-impersonation without URL log leakage), high-entropy 8-char cryptographic room codes, strict PNG/WebP magic-byte validation, rate limiting, SQLite storage cap, and strict CSP / `Permissions-Policy` headers.
  - Delta WebSocket sync (sprites cached by revision), `esbuild` minified bundle (~41 KB Brotli total), 30fps paced rendering, and background pause.

## Project Structure

```text
cyber-cat/
├── src/
│   └── index.ts              # Cloudflare Worker + CatRoomDO (SQLite + WebSocket Hibernation)
├── client/
│   ├── index.html            # Responsive HUD, 3x3 menu, QR modal & 256x256 drawing board
│   ├── style.css             # Pure #000000 OLED neon styling
│   ├── pixel-cat.js          # 240x240 RGB565 wireframe renderer, pixel flags & HD custom cat rigging
│   ├── app.js                # State machine, WS delta sync, gyro physics, air gestures, voice & 4-lang i18n
│   └── qrcode.js             # Local offline QR generator
├── scripts/
│   └── build-client.mjs      # esbuild minifier & bundler (client/ -> public/)
├── public/                   # Built minified static assets served by Workers Assets
├── wrangler.jsonc            # Cloudflare Workers + Durable Object config
└── package.json
```

## Quick Start & Deploy

> Requires Node.js `>= 22.19.0` (Wrangler 4).

```bash
npm install
npm run dev       # Build minified client + run local Workers dev server
npm run deploy    # Build minified client + deploy to Cloudflare Workers
```
