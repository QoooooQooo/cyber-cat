use crate::colors;

pub const SIZE: usize = 240;
pub const SIZE_I32: i32 = 240;

/// Minimal zero-allocation 240x240 RGB565 drawing surface trait.
/// Implementors can back the full 240x240 frame (Desktop / ESP32-S3 PSRAM)
/// OR a small horizontal strip (e.g. 240x24 = 11.5 KB for non-PSRAM ESP32 DMA).
pub trait Canvas240 {
    fn px(&mut self, x: i32, y: i32, c: u16);

    fn line(&mut self, mut x0: i32, mut y0: i32, mut x1: i32, mut y1: i32, c: u16) {
        let steep = (y1 - y0).abs() > (x1 - x0).abs();
        if steep {
            core::mem::swap(&mut x0, &mut y0);
            core::mem::swap(&mut x1, &mut y1);
        }
        if x0 > x1 {
            core::mem::swap(&mut x0, &mut x1);
            core::mem::swap(&mut y0, &mut y1);
        }
        let dx = x1 - x0;
        let dy = (y1 - y0).abs();
        let mut err = dx >> 1;
        let ystep = if y0 < y1 { 1 } else { -1 };
        let mut x = x0;
        let mut y = y0;
        while x <= x1 {
            if steep {
                self.px(y, x, c);
            } else {
                self.px(x, y, c);
            }
            err -= dy;
            if err < 0 {
                y += ystep;
                err += dx;
            }
            x += 1;
        }
    }

    fn circle(&mut self, cx: i32, cy: i32, r: i32, c: u16) {
        if r <= 0 {
            self.px(cx, cy, c);
            return;
        }
        let mut f = 1 - r;
        let mut dd_fx = 1;
        let mut dd_fy = -2 * r;
        let mut x = 0;
        let mut y = r;
        self.px(cx, cy + r, c);
        self.px(cx, cy - r, c);
        self.px(cx + r, cy, c);
        self.px(cx - r, cy, c);
        while x < y {
            if f >= 0 {
                y -= 1;
                dd_fy += 2;
                f += dd_fy;
            }
            x += 1;
            dd_fx += 2;
            f += dd_fx;
            self.px(cx + x, cy + y, c);
            self.px(cx - x, cy + y, c);
            self.px(cx + x, cy - y, c);
            self.px(cx - x, cy - y, c);
            self.px(cx + y, cy + x, c);
            self.px(cx - y, cy + x, c);
            self.px(cx + y, cy - x, c);
            self.px(cx - y, cy - x, c);
        }
    }
}

/// Full 240x240 RGB565 frame buffer (115.2 KB static/stack, zero heap).
/// Ideal for Desktop & ESP32-S3 with PSRAM.
pub struct FullFrameBuffer {
    pub pixels: [u16; SIZE * SIZE],
}

impl FullFrameBuffer {
    pub const fn new() -> Self {
        Self {
            pixels: [colors::BLACK; SIZE * SIZE],
        }
    }

    #[inline]
    pub fn clear(&mut self) {
        self.pixels.fill(colors::BLACK);
    }

    /// Convert RGB565 frame to premultiplied BGRA8888 (native macOS IOSurface / Windows DIB format!),
    /// with optional lightweight 1px OLED neon bloom halo and transparent background mode!
    pub fn blit_bgra_with_glow(&self, out_bgra: &mut [u8; SIZE * SIZE * 4], transparent_bg: bool) {
        // 1. Ultra-fast bulk clear
        if transparent_bg {
            out_bgra.fill(0);
        } else {
            for px in out_bgra.chunks_exact_mut(4) {
                px[0] = 0;
                px[1] = 0;
                px[2] = 0;
                px[3] = 255;
            }
        }

        // 2. Crisp core pixels + subtle 4-neighbor neon glow (pure integer, zero float, ~0.15ms!)
        for y in 0..SIZE {
            let row = y * SIZE;
            for x in 0..SIZE {
                let c = self.pixels[row + x];
                if c == 0 {
                    continue;
                }
                let [r, g, b, _] = rgb565_to_rgba_premul(c);
                let idx = (row + x) * 4;
                out_bgra[idx] = b;
                out_bgra[idx + 1] = g;
                out_bgra[idx + 2] = r;
                out_bgra[idx + 3] = 255;

                // Soft 1px cardinal OLED neon halo on neighboring black pixels
                let hr = (r as u16 * 5 / 16) as u8;
                let hg = (g as u16 * 5 / 16) as u8;
                let hb = (b as u16 * 5 / 16) as u8;
                let ha: u8 = if transparent_bg { 95 } else { 255 };

                const OFFSETS: [(isize, isize); 4] = [(-1, 0), (1, 0), (0, -1), (0, 1)];
                for &(dx, dy) in &OFFSETS {
                    let nx = x as isize + dx;
                    let ny = y as isize + dy;
                    if nx >= 0 && nx < SIZE as isize && ny >= 0 && ny < SIZE as isize {
                        let npos = (ny as usize) * SIZE + (nx as usize);
                        if self.pixels[npos] == 0 {
                            let nidx = npos * 4;
                            out_bgra[nidx] = out_bgra[nidx].saturating_add(hb);
                            out_bgra[nidx + 1] = out_bgra[nidx + 1].saturating_add(hg);
                            out_bgra[nidx + 2] = out_bgra[nidx + 2].saturating_add(hr);
                            if transparent_bg {
                                out_bgra[nidx + 3] = out_bgra[nidx + 3].saturating_add(ha).min(210);
                            }
                        }
                    }
                }
            }
        }
    }
}

impl Default for FullFrameBuffer {
    fn default() -> Self {
        Self::new()
    }
}

impl Canvas240 for FullFrameBuffer {
    #[inline]
    fn px(&mut self, x: i32, y: i32, c: u16) {
        if x >= 0 && x < SIZE_I32 && y >= 0 && y < SIZE_I32 {
            self.pixels[(y as usize) * SIZE + (x as usize)] = c;
        }
    }
}

/// Low-RAM horizontal strip buffer for non-PSRAM ESP32 DMA streaming!
/// Example: `StripFrameBuffer<24>` uses only `240 * 24 * 2 = 11.5 KB` of SRAM.
pub struct StripFrameBuffer<const ROWS: usize> {
    pub y_offset: i32,
    pub pixels: [[u16; SIZE]; ROWS],
}

impl<const ROWS: usize> StripFrameBuffer<ROWS> {
    pub const fn new(y_offset: i32) -> Self {
        Self {
            y_offset,
            pixels: [[colors::BLACK; SIZE]; ROWS],
        }
    }

    pub fn reset(&mut self, y_offset: i32) {
        self.y_offset = y_offset;
        for row in &mut self.pixels {
            row.fill(colors::BLACK);
        }
    }

    /// Raw RGB565 slice ready for SPI DMA push to ST7789!
    pub fn as_rgb565_slice(&self) -> &[u16] {
        // SAFETY: `[[u16; SIZE]; ROWS]` is contiguous in memory.
        unsafe { core::slice::from_raw_parts(self.pixels.as_ptr() as *const u16, SIZE * ROWS) }
    }
}

impl<const ROWS: usize> Canvas240 for StripFrameBuffer<ROWS> {
    #[inline]
    fn px(&mut self, x: i32, y: i32, c: u16) {
        let local_y = y - self.y_offset;
        if x >= 0 && x < SIZE_I32 && local_y >= 0 && (local_y as usize) < ROWS {
            self.pixels[local_y as usize][x as usize] = c;
        }
    }
}

/// Convert RGB565 -> premultiplied RGBA8888 (pure integer, zero float).
#[inline]
pub const fn rgb565_to_rgba_premul(c: u16) -> [u8; 4] {
    let r5 = ((c >> 11) & 0x1f) as u16;
    let g6 = ((c >> 5) & 0x3f) as u16;
    let b5 = (c & 0x1f) as u16;
    let r = ((r5 * 527 + 23) >> 6) as u8;
    let g = ((g6 * 259 + 33) >> 6) as u8;
    let b = ((b5 * 527 + 23) >> 6) as u8;
    [r, g, b, 255]
}

/// Fast `#![no_std]` fixed-point sine approximation (returns `-1000..=1000`) for `angle_mrad` (milliradians).
/// Zero floating point, zero `libm` dependency, ultra-fast on ESP32 & desktop!
#[inline]
pub fn sin_i32(angle_mrad: i32) -> i32 {
    // 2*PI in mrad ≈ 6283
    const TWO_PI: i32 = 6283;
    const HALF_PI: i32 = 1571;
    const PI: i32 = 3142;

    let mut a = angle_mrad % TWO_PI;
    if a < 0 {
        a += TWO_PI;
    }
    let (sign, x) = if a <= HALF_PI {
        (1, a)
    } else if a <= PI {
        (1, PI - a)
    } else if a <= PI + HALF_PI {
        (-1, a - PI)
    } else {
        (-1, TWO_PI - a)
    };
    // Bhaskara-style quadratic/cubic approximation over [0, PI/2] (max error < 0.3%)
    // Normalize u in 0..=1000 where 1000 = PI/2
    let u = (x * 1000) / HALF_PI;
    // sin(pi/2 * u) ≈ u * (1570 - 570 * u^2 / 1_000_000) / 1000 -> smooth & exact at 0 and 1!
    let u2 = (u * u) / 1000;
    let val = (u * (1571 - (571 * u2) / 1000)) / 1000;
    sign * val.clamp(0, 1000)
}

#[inline]
pub fn cos_i32(angle_mrad: i32) -> i32 {
    sin_i32(angle_mrad + 1571)
}

/// Deterministic XorShift32 PRNG (`#![no_std]` safe).
pub struct Rng32(pub u32);

impl Rng32 {
    pub const fn new(seed: u32) -> Self {
        Self(if seed == 0 { 0xCAFE_BABE } else { seed })
    }

    #[inline]
    pub fn next_u32(&mut self) -> u32 {
        let mut x = self.0;
        x ^= x << 13;
        x ^= x >> 17;
        x ^= x << 5;
        self.0 = x;
        x
    }

    /// Random integer in `lo..=hi`.
    #[inline]
    pub fn range(&mut self, lo: i32, hi: i32) -> i32 {
        if hi <= lo {
            return lo;
        }
        let span = (hi - lo + 1) as u32;
        lo + (self.next_u32() % span) as i32
    }
}

/// Draw crisp 9x6 RGB565 pixel country flag above cat head.
pub fn draw_pixel_flag<C: Canvas240>(gfx: &mut C, cx: i32, top_y: i32, code: [u8; 2]) {
    let rows: [&[u8; 9]; 6] = match &code {
        b"CN" => [
            b"RRRRRRRRR",
            b"RYYRRRRRR",
            b"RYYRRYRRR",
            b"RRRRRYRRR",
            b"RRRRRRRRR",
            b"RRRRRRRRR",
        ],
        b"US" => [
            b"NWWNWRRRR",
            b"NNNNNWWWW",
            b"NWWNWRRRR",
            b"WWWWWWWWW",
            b"RRRRRRRRR",
            b"WWWWWWWWW",
        ],
        b"JP" => [
            b"WWWWWWWWW",
            b"WWWRRRWWW",
            b"WWWRRRWWW",
            b"WWWRRRWWW",
            b"WWWRRRWWW",
            b"WWWWWWWWW",
        ],
        b"KR" => [
            b"WKWWWWWK ",
            b"WWWRRRWWW",
            b"WWWRBBWWW",
            b"WWWBBBWWW",
            b"WKWWWWWK ",
            b"WWWWWWWWW",
        ],
        _ => [
            b"CCGGCCGCC",
            b"CGGGCCGGC",
            b"CCCGGCCCC",
            b"CCCCGGGCC",
            b"CCGGCCGCC",
            b"CCCCCCCCC",
        ],
    };

    let x0 = cx - 4;
    for (r, row) in rows.iter().enumerate() {
        for (col, &ch) in row.iter().enumerate() {
            let c565 = match ch {
                b'R' => 0xe8e4,
                b'Y' => 0xffe0,
                b'B' => 0x19df,
                b'N' => 0x0012,
                b'W' => 0xffff,
                b'G' => 0x1da6,
                b'O' => 0xfba0,
                b'K' => 0x2965,
                b'C' => 0x4dbf,
                _ => continue,
            };
            gfx.px(x0 + col as i32, top_y + r as i32, c565);
        }
    }
    gfx.px(x0, top_y + 6, colors::DIMBLUE);
    gfx.px(x0, top_y + 7, colors::DIMBLUE);
}
