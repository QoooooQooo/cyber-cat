# 赛博小猫 · Cyber Cat

> Minimalist 240×240 neon wireframe cross-screen desktop pet built on **Cloudflare Workers + SQLite Durable Objects (WebSocket Hibernation API)** — with **50mm hologram prism mode**, **256×256 custom hand-drawn cats**, **multi-device room roaming**, **pixelated IP country flags**, **gyroscope tilt gravity**, **local air gestures**, **voice commands**, and **4-language i18n (中文 / English / 日本語 / 한국어)**.

## Highlights

- **1-Cat-Per-Device & Cross-Screen Visiting**: Every device in a private room owns 1 unique neon kitten. Drag & flick your cat toward the screen edge, enable Auto-Roam, shake your phone, or call it by voice to hop across phones and desktops.
- **Rich Solo Habits & 10 Social Encounters**:
  - **Solo**: Pooping + litter burying + tap-to-scoop cleanup, 3 AM zoomies, butterfly butt-wiggle pounce, kneading biscuits, big yawn, ear scratching, loafing, stretching, grooming, sleeping.
  - **Social (2+ cats on one screen)**: Play-fighting, mutual grooming, sunbathing, nose boop, cuddling, chasing, fish-gift giving, staring contest, synchronized dance, polite butt-sniff greeting.
- **256×256 4-Part Rigged Hand-Drawn Cats**: Draw **Head / Body / Legs / Tail** on separate layers with focused wireframe trace guides; packs into a lossless 2×2 PNG atlas with 5 independent 2D skeletal joints (wagging tail, swinging legs, scratching, kneading, dancing, tumbling) synced via delta WebSocket frames.
- **58-Day Real-Time Lifespan & Physical Growth**: Tracks days alive (`Day 1 → Day 58+`) in SQLite. Your kitten physically grows every day from a `0.64×` tiny baby kitten to a `1.12×` full-grown adult cat, its meow pitch matures from squeaky kitten to mellow adult, and milestones unlock in-tank props (Day 7 📦 Neon Cardboard Box, Day 21 👑 Floating Pixel Crown, Day 58 🌈 Prismatic Stardust Aura).
- **Hardware OLED Neon Bloom & 5 Vivid Themes**: High-saturation jewel neon palette + additive `64×64` bloom pass on pure `#000000` OLED black across 5 switchable scenes (**Neon Meadow**, **Cyber Rain**, **Sakura Glow**, **Starry Fireflies**, **Cozy Hearth**).
- **Pixelated IP Country Flags**: Automatically renders a crisp `9×6` RGB565 country flag above each cat using Cloudflare's `request.cf.country` 2-letter ISO code (raw IPs are never stored or broadcast).
- **30mm / 50mm Hologram Prism Mode**: Pure `#000000` OLED canvas with auto horizontal mirroring, default 30mm physical calibration (`25 / 30 / 40 / 50mm` presets + 1mm `-/+` & `↑/↓` nudge), and an alignment frame that auto-fades to pure black after 4.5s.
- **Sensors & Accessibility**:
  - **Tilt Gravity**: Tip or lay your phone sideways and cats tumble & bounce toward the lower wall (iOS 13+ permission-safe + orientation-compensated).
  - **100% Local Air Gestures**: Low-light adaptive front-camera motion detection (never uploaded) to pet or summon while a prism sits on the screen.
  - **Voice Commands**: Browser-native Web Speech API supporting Chinese, English, Japanese, and Korean.
- **Ultra-Low-Memory Rust Native Desktop Pet & ESP32-Ready `#![no_std]` Core (`rust/`)**:
  - `cyber-cat-core`: **100% `#![no_std]`, zero dependencies, zero heap allocations, zero floats** — renders all 18 neon wireframe poses, 5 OLED themes, 58-day growth, multi-cat socials, 4-language i18n, and procedural 22kHz PCM cat sound synthesis; supports both full-frame (`115 KB`) and ESP32 non-PSRAM strip DMA (`11.5 KB` `StripFrameBuffer<24>`).
  - `cyber-cat-desktop`: Zero-WebView, zero-external-crate native macOS AppKit floating pet (**~796 KB** stripped binary, **~10 MB** physical RAM footprint) with drag-anywhere + position persistence, click-through lock, transparent floating ↔ OLED mini-tank toggle, live stats HUD, procedural meow/purr audio + mute toggle, 4-language menu, and real-time room sync with mobile/web clients via native `NSURLSessionWebSocketTask`.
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
├── docs/
│   └── PROTOCOL_V2.md        # Unified Web / Rust / ESP32 binary compressed & hardened v2 protocol spec
├── rust/                     # Ultra-low-memory Rust workspace (shared Desktop & ESP32 core)
│   ├── crates/cyber-cat-core/    # #![no_std] zero-alloc renderer, AI, audio synth & 4-lang i18n
│   └── crates/cyber-cat-desktop/ # ~10MB RAM native macOS AppKit pet with live WS room sync
├── wrangler.jsonc            # Cloudflare Workers + Durable Object config
└── package.json
```

## Quick Start & Deploy

### Web & Cloudflare Workers Backend

> Requires Node.js `>= 22.19.0` (Wrangler 4).

```bash
npm install
npm run dev       # Build minified client + run local Workers dev server
npm run deploy    # Build minified client + deploy to Cloudflare Workers
```

### Native Rust Desktop Pet (macOS, ~10 MB RAM)

> Requires Rust (`cargo` / `rustc`) and Xcode Command Line Tools (`clang`).

```bash
cd rust
cargo test --workspace
cargo build --release
./target/release/cyber-cat-desktop
```
