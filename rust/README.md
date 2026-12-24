# Cyber Cat Rust (`cyber-cat-rs`)

Ultra-low-memory native Desktop Pet & ESP32-ready shared `#![no_std]` Rust workspace.

## Architecture

- `crates/cyber-cat-core`: **100% `#![no_std]`, zero dependencies, zero heap allocations, zero floats.**
  - Full `240×240` RGB565 Bresenham wireframe cat renderer (18 poses, 58-day continuous growth, Lv.2 cardboard box, Lv.3 golden crown, Lv.4 stardust aura, 5 vivid OLED themes, yarn ball physics, golden fish treat, steaming pixel poop, UFO/Mouse/Firefly visitors, 9×6 country flags).
  - Supports both `FullFrameBuffer` (115.2 KB, Desktop / ESP32-S3 PSRAM) and `StripFrameBuffer<24>` (11.5 KB SRAM, non-PSRAM ESP32 SPI DMA).
- `crates/cyber-cat-desktop`: **Zero-WebView, zero-external-crate native macOS AppKit desktop pet.**
  - Borderless always-on-top floating transparent window (or toggleable `#000000` OLED mini-tank) + top menu bar icon (`🐱`).
  - Compiles to a stripped binary under 500 KB and runs at 25 FPS with minimal RAM and CPU.

## Controls

- **Left-click**: Pet cat (purr + hearts) or scoop pixel poop
- **Double-click** or **`F`**: Drop golden pixel fish
- **Drag**: Move anywhere on screen (shake fast to trigger gravity tumble!)
- **Right-click** or **Menu bar `🐱`**: Full menu + live room status (`🟢 Room #CODE · N Online`)
- **`J`**: Join / Switch room (with custom server URL support for Cloudflare / LAN / domestic server)
- **`S`**: Summon your cat home / invite friend's cat onto your desktop
- **`E`**: Send your cat across the edge to another connected screen
- **`T`**: Cycle 5 OLED themes (`Meadow`, `Rain`, `Sakura`, `Starry`, `Hearth`)
- **`C`**: Cycle 5 neon colorways (synced across room!)
- **`B`**: Toggle Transparent Floating Pet ↔ OLED Black Mini-Tank
- **`L`**: Toggle Lock Position / Click-Through mode (dragged position auto-saved!)
- **`M`**: Toggle Sound Effects ON/OFF (procedural `#![no_std]` meow/purr/feed/scoop/tumble synth with 58-day voice maturation!)
- **`Space`**: Trigger random fun habit
- **`U`**: Summon mysterious visitor (UFO / Neon Mouse / Fireflies)
- **`Q` / `Esc`**: Quit

## Build & Run

```bash
cargo test --workspace
cargo build --release
./target/release/cyber-cat-desktop                           # Auto-connect saved room & OS language
./target/release/cyber-cat-desktop --room home --lang en     # Join room #home in English
./target/release/cyber-cat-desktop --server http://127.0.0.1:8787  # Connect local / custom server
```
