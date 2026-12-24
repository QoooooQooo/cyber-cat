# CyberCat Unified Multi-Platform Protocol (`cybercat.v2`)

Unified, security-hardened, low-bandwidth WebSocket protocol designed for **Web (Browser)**, **Rust Desktop (`cyber-cat-desktop`)**, and **ESP32 (`cyber-cat-esp32`)** sharing the same room backend (Cloudflare Workers Durable Objects or self-hosted server).

---

## 1. Security Model & Defense Layers

| Layer | Mechanism | Defends Against |
| :--- | :--- | :--- |
| **Transport** | Mandatory `WSS` (TLS 1.3 AEAD) on all public endpoints | MITM eavesdropping & packet tampering |
| **Handshake & CSWSH** | Browser clients: strict same-origin `Origin` header.<br>Native/ESP32 clients (`client.native`): authenticated via high-entropy `tok.<token>` (`>= 16` chars, kept out of URL query logs via `Sec-WebSocket-Protocol`), with **zero hardware/OS fingerprinting** on the wire. | Cross-Site WebSocket Hijacking (CSWSH), credential leakage, device-type profiling |
| **Anti-Impersonation** | Server stores **only `SHA-256(sessionToken)`** in SQLite (never plaintext) and verifies with constant-time comparison. Desktop stores identity file with `0600` permissions. | Identity spoofing, database credential leak |
| **Optional Room Passkey** | Optional `key.<sha256_prefix>` subprotocol derived from `SHA-256("ccv2:" + room + ":" + passphrase)` locks private rooms. | Unauthorized entry to predictable room codes (e.g. `#home`, `#x`) |
| **Anti-Flood & Anti-Bomb** | Per-device sliding-window rate limit (30 msgs / 5s; disconnect > 80); cooldowns on `summon` (3s), `transfer` (1.5s), `set_custom_sprite` (400ms); strict PNG magic + IHDR `<= 256×256` check; client-side `<= 72 KB` & `<= 512×512` decompression bomb guard; max 16 sockets/room & 1.2 MB SQLite cap. | DoS flooding, PNG decompression bombs, SQLite exhaustion, JSON injection |
| **Optional E2EE Payload** | Flag bit `0x20` reserves AEAD **ChaCha20-Poly1305** (`12B nonce || ciphertext || 16B tag`) keyed from `HKDF-SHA256(passphrase, room)` for zero-knowledge sprite/name relay. | Server-side inspection of custom drawings/nicknames |

---

## 2. WebSocket Handshake

### URL
```text
wss://<host>/ws?room=<room>&deviceId=<deviceId>&label=<label>
```
*(No `kind`, OS, or hardware-type fields are transmitted or broadcast; every connected node is treated uniformly as a neutral peer.)*

### `Sec-WebSocket-Protocol` Subprotocols
- **Legacy Web (`v1`, backward compatible)**:
  `cybercat.v1, tok.<32-hex-token>[, key.<room-key-hash>]`
- **Unified Binary/Hybrid (`v2`, Web / Rust / ESP32)**:
  `cybercat.v2, tok.<32-hex-token>[, client.native][, key.<room-key-hash>]`

---

## 3. Binary Wire Format (`cybercat.v2`)

Fixed **7-byte header** (Little-Endian), zero heap allocation on `#![no_std]` Rust & ESP32:

```text
Offset  Size  Field
0       1     Magic      = 0xCC
1       1     VerFlags   = (flags << 4) | (version & 0x0F)
                           version = 2
                           bit 4 (0x10): COMPRESSED (RLE-RGB565)
                           bit 5 (0x20): ENCRYPTED  (ChaCha20-Poly1305)
                           bit 6 (0x40): LITE_MODE  (ESP32: no 64KB PNG)
2       1     Opcode     = MsgOp (see table below)
3       2     Seq        = u16 LE monotonically increasing sequence number
5       2     PayloadLen = u16 LE byte length of Payload (max 8192 for bin)
7       N     Payload    = N bytes
```

### Opcodes (`MsgOp`)

| Opcode | Name | Direction | Payload Layout | Size |
| :--- | :--- | :--- | :--- | :--- |
| `0x01` | `PING` | C → S | empty | 7 B total |
| `0x02` | `PONG` | S → C | `server_time_ms: u64 LE` | 15 B total |
| `0x10` | `SNAPSHOT_BIN` | S → C | `flags: u8 (bit0=autoRoam)`, `online: u8`, `cat_count: u8`, `cats: [PackedCat; cat_count]` | `10 + 24*N` B (~34–58 B vs ~900 B JSON!) |
| `0x11` | `TRANSFER_BIN` | S → C | `cat_hash: u64`, `from_hash: u64`, `to_hash: u64`, `exit_right: u8`, `entry_right: u8`, `reason: u8` | 34 B total |
| `0x20` | `INTERACT` | C → S | `action: u8 (0=pet,1=feed,2=play,3=wave,4=nap)`, `zone: u8 (0=head,1=chin,2=belly)`, `cat_hash: u64` | 17 B total |
| `0x21` | `CHANGE_COLOR` | C → S | `color_idx: u8 (0..4)` | 8 B total |
| `0x22` | `SUMMON` | C → S | `reason: u8`, `cat_hash: u64` (0 = auto) | 16 B total |
| `0x23` | `TRANSFER_REQ` | C → S | `exit_right: u8`, `reason: u8`, `cat_hash: u64` (0 = auto) | 17 B total |
| `0x30` | `SPRITE_RLE565` | S ↔ C | `cat_hash: u64`, `rev: u16`, `dim: u8 (48)`, `rle_bytes: [u8]` | ~600–1,400 B (vs ~25 KB PNG!) |
| `0x31` | `GET_SPRITE` | C → S | `cat_hash: u64`, `format: u8 (0=PNG256, 1=RLE565_48)` | 16 B total |

### `PackedCat` (24 bytes fixed, `SNAPSHOT_BIN` entry)
```text
0..8   : cat_id_hash (u64 LE, FNV-1a 64-bit)
8      : color_idx (u8)
9      : flags (bit0=is_own, bit1=host_is_self, bit2=entry_right, bit3=has_sprite)
10..12 : sprite_rev (u16 LE)
12..16 : age_days (u32 LE)
16..18 : country ([u8; 2] ISO ASCII or [0, 0])
18     : mood (u8: 0=curious, 1=happy, 2=purring, 3=playful, 4=sleepy, 5=hungry)
19     : hunger (u8 0..100)
20     : energy (u8 0..100)
21     : affection (u8 0..100)
22..24 : reserved (u16 = 0)
```

---

## 4. `RLE-RGB565` Custom Sprite Compression (ESP32-Friendly)

Lossless, streaming, `#![no_std]` zero-heap compression for `48×48` (`2,304` pixels = `4,608 B`) custom cats where `0x0000` is transparent:

- **Control byte `tag` (`u8`)**:
  - **`tag & 0x80 != 0`** (Transparent run): emit `count = (tag & 0x7F) + 1` transparent (`0x0000`) pixels (`1..=128` pixels encoded in **1 byte**!).
  - **`tag & 0x80 == 0` and `tag & 0x40 != 0`** (Solid color run): read `color: u16 LE`, emit `count = (tag & 0x3F) + 1` copies (`1..=64` same-color pixels in **3 bytes**!).
  - **`tag & 0xC0 == 0`** (Literal run): read `count = (tag & 0x3F) + 1` raw `u16 LE` pixels (`1..=64` varied pixels).

Typical compression ratio for hand-drawn transparent cyber cats: **75%–88% smaller** (`4,608 B → ~600–1,100 B`), decoding in **< 0.2 ms** on ESP32-S3 with **0 bytes of heap allocation**.

---

## 5. Cross-Platform Interoperability

The Worker (`CatRoomDO`) speaks **both `cybercat.v1` (JSON)** and **`cybercat.v2` (Binary)** simultaneously inside the same room:
- Browsers on `v1` keep working seamlessly with zero breakage.
- Rust Desktop and ESP32 clients on `v2` receive ultra-compact binary frames (`~34–58 B`) and `RLE-RGB565` sprites (~1 KB), sharing the exact same `cyber-cat-core::proto` codec!
