(() => {
  "use strict";

  // =========================================================================
  // Minimalist 240x240 1px Neon Wireframe Pixel Kitten Renderer
  // 1-Cat-Per-Device Architecture: renders ONLY real synced cats currently
  // on this screen (1 cat when solo; 2+ cats when friends' cats visit!).
  // =========================================================================

  const SIZE = 240;

  // High-saturation OLED jewel neon RGB565 palette (tuned for vivid 30mm prism & OLED glow!)
  const C_BLACK = 0x0000;
  const C_WHITE = 0xffff;
  const C_CREAM = 0xffde;
  const C_AQUA = 0x07ff;    // Pure electric cyan
  const C_CORAL = 0xf9e6;   // Vivid neon coral-orange
  const C_GOLD = 0xffe0;    // Pure vivid gold
  const C_LILAC = 0xd3ff;   // Bright neon lilac
  const C_LAV = 0x933f;     // Electric violet
  const C_PINK = 0xf81f;    // Electric magenta-pink
  const C_SKY = 0x4dff;     // Electric sky cyan
  const C_LEAF = 0x07f2;    // Electric emerald mint
  const C_MOSS = 0x054a;    // Deep jewel emerald
  const C_DIMBLUE = 0x19ff; // Glowing cobalt star/rain blue
  const C_BROWN = 0xa2a2;
  const C_TAN = 0xe5c8;
  const C_STEAM = 0x8eff;
  const C_CRIMSON = 0xf884; // Hearth ember red-orange

  const THEMES = ["meadow", "rain", "sakura", "starry", "hearth"];

  // 12-color cyber pixel drawing palette (code '0'..'b' -> RGB565 + CSS hex)
  const DRAW_PALETTE = [
    { code: "0", name: "纯白", c565: 0xffff, hex: "#ffffff" },
    { code: "1", name: "奶油", c565: 0xffde, hex: "#fff8f0" },
    { code: "2", name: "青光", c565: 0x57ff, hex: "#57ffff" },
    { code: "3", name: "天蓝", c565: 0x9bfe, hex: "#9b7cff" },
    { code: "4", name: "丁香", c565: 0xd4ff, hex: "#d69eff" },
    { code: "5", name: "樱粉", c565: 0xf57f, hex: "#ff5ef7" },
    { code: "6", name: "珊瑚", c565: 0xfb2a, hex: "#ff6652" },
    { code: "7", name: "橘猫", c565: 0xfb85, hex: "#ff9429" },
    { code: "8", name: "琥珀", c565: 0xff24, hex: "#ffe424" },
    { code: "9", name: "薄荷", c565: 0x576a, hex: "#57ee52" },
    { code: "a", name: "深紫", c565: 0x5012, hex: "#520094" },
    { code: "b", name: "深灰", c565: 0x39e7, hex: "#3c3c3c" },
  ];

  const DRAW_CODE_TO_565 = {};
  for (const sw of DRAW_PALETTE) DRAW_CODE_TO_565[sw.code] = sw.c565;

  // 5 distinct neon colorways (1 assigned per device)
  const CAT_PALETTES = [
    { id: "aqua", main: C_AQUA, accent: C_SKY, ear: C_PINK },
    { id: "lilac", main: C_LILAC, accent: C_LAV, ear: C_PINK },
    { id: "gold", main: C_GOLD, accent: C_CORAL, ear: C_PINK },
    { id: "pink", main: C_PINK, accent: C_CORAL, ear: C_CREAM },
    { id: "mint", main: C_LEAF, accent: C_AQUA, ear: C_GOLD },
  ];

  // Crisp 9x6 RGB565 pixel country flags (rendered above each cat's head from Cloudflare request.cf.country)
  const FLAG_PAL = {
    R: 0xe8e4, // Red
    Y: 0xffe0, // Yellow
    B: 0x19df, // Royal Blue
    N: 0x0012, // Navy
    W: 0xffff, // White
    G: 0x1da6, // Green
    O: 0xfba0, // Orange
    K: 0x2965, // Charcoal (visible on OLED black)
    C: 0x4dbf, // Sky / Light Blue
  };

  const PIXEL_FLAGS = {
    CN: ["RRRRRRRRR", "RYYRRRRRR", "RYYRRYRRR", "RRRRRYRRR", "RRRRRRRRR", "RRRRRRRRR"],
    US: ["NWWNWRRRR", "NNNNNWWWW", "NWWNWRRRR", "WWWWWWWWW", "RRRRRRRRR", "WWWWWWWWW"],
    JP: ["WWWWWWWWW", "WWWRRRWWW", "WWWRRRWWW", "WWWRRRWWW", "WWWRRRWWW", "WWWWWWWWW"],
    KR: ["WKWWWWWKWW".slice(0, 9), "WWWRRRWWW", "WWWRBBWWW", "WWWBBBWWW", "WKWWWWWKWW".slice(0, 9), "WWWWWWWWW"],
    GB: ["NWRWWRWWN", "WNWRWRWNW", "RRRRRRRRR", "RRRRRRRRR", "WNWRWRWNW", "NWRWWRWWN"],
    DE: ["KKKKKKKKK", "KKKKKKKKK", "RRRRRRRRR", "RRRRRRRRR", "YYYYYYYYY", "YYYYYYYYY"],
    FR: ["BBBWWWRRR", "BBBWWWRRR", "BBBWWWRRR", "BBBWWWRRR", "BBBWWWRRR", "BBBWWWRRR"],
    IT: ["GGGWWWRRR", "GGGWWWRRR", "GGGWWWRRR", "GGGWWWRRR", "GGGWWWRRR", "GGGWWWRRR"],
    ES: ["RRRRRRRRR", "YYYYYYYYY", "YYRYYYYYY", "YYRYYYYYY", "YYYYYYYYY", "RRRRRRRRR"],
    NL: ["RRRRRRRRR", "RRRRRRRRR", "WWWWWWWWW", "WWWWWWWWW", "BBBBBBBBB", "BBBBBBBBB"],
    CA: ["RRWWWWWRR", "RRWWRWWRR", "RRWRRRWRR", "RRWWRWWRR", "RRWWWRWRR", "RRWWWWWRR"],
    AU: ["NRNWWNNNN", "RRRNNNWNN", "NRNNNNWWN", "NNNNNNNNW", "NNWNNNNWN", "NNNNNNNNN"],
    SG: ["RWWRRRRRR", "RWRRRRRRR", "RWWRRRRRR", "WWWWWWWWW", "WWWWWWWWW", "WWWWWWWWW"],
    HK: ["RRRRRRRRR", "RRRRWRRRR", "RRRWRWRRR", "RRRRWRRRR", "RRRWRWRRR", "RRRRRRRRR"],
    TW: ["BBBBBRRRR", "BBWBBBRRR", "BBBBBRRRR", "RRRRRRRRR", "RRRRRRRRR", "RRRRRRRRR"],
    SE: ["BBBYBBBBB", "BBBYBBBBB", "YYYYYYYYY", "YYYYYYYYY", "BBBYBBBBB", "BBBYBBBBB"],
    CH: ["RRRRRRRRR", "RRRRWRRRR", "RRRWWWRRR", "RRRWWWRRR", "RRRRWRRRR", "RRRRRRRRR"],
    BR: ["GGGGGGGGG", "GGGYGYGGG", "GGYYBYYGG", "GGYYBYYGG", "GGGYGYGGG", "GGGGGGGGG"],
    RU: ["WWWWWWWWW", "WWWWWWWWW", "BBBBBBBBB", "BBBBBBBBB", "RRRRRRRRR", "RRRRRRRRR"],
    IN: ["OOOOOOOOO", "OOOOOOOOO", "WWWWBWWWW", "WWWWBWWWW", "GGGGGGGGG", "GGGGGGGGG"],
    UA: ["BBBBBBBBB", "BBBBBBBBB", "BBBBBBBBB", "YYYYYYYYY", "YYYYYYYYY", "YYYYYYYYY"],
    TH: ["RRRRRRRRR", "WWWWWWWWW", "NNNNNNNNN", "NNNNNNNNN", "WWWWWWWWW", "RRRRRRRRR"],
    VN: ["RRRRRRRRR", "RRRRWRRRR".replace("W", "Y"), "RRRYYYRRR", "RRRRYYRRR", "RRRRYRYRR", "RRRRRRRRR"],
    MY: ["NBYBBRRRR", "NNBNNWWWW", "NBYBBRRRR", "WWWWWWWWW", "RRRRRRRRR", "WWWWWWWWW"],
    ID: ["RRRRRRRRR", "RRRRRRRRR", "RRRRRRRRR", "WWWWWWWWW", "WWWWWWWWW", "WWWWWWWWW"],
    PL: ["WWWWWWWWW", "WWWWWWWWW", "WWWWWWWWW", "RRRRRRRRR", "RRRRRRRRR", "RRRRRRRRR"],
    MX: ["GGGWWWRRR", "GGGWWWRRR", "GGGWYWRRR", "GGGWYWRRR", "GGGWWWRRR", "GGGWWWRRR"],
    AR: ["CCCCCCCCC", "CCCCCCCCC", "WWWWYWWWW", "WWWWYWWWW", "CCCCCCCCC", "CCCCCCCCC"],
    _DEFAULT: ["CCGGCCGCC", "CGGGCCGGC", "CCCGGCCCC", "CCCCGGGCC", "CCGGCCGCC", "CCCCCCCCC"],
  };

  // Zero-hash O(1) RGB565 -> RGBA Uint32 LUT (eliminates Map overhead inside hot pixel loops)
  const colorLUT = new Uint32Array(65536);
  function rgb565ToU32(c) {
    const idx = c & 0xffff;
    let v = colorLUT[idx];
    if (v !== 0) return v;
    const r = Math.round(((idx >> 11) & 0x1f) * 255 / 31);
    const g = Math.round(((idx >> 5) & 0x3f) * 255 / 63);
    const b = Math.round((idx & 0x1f) * 255 / 31);
    v = ((0xff << 24) | (b << 16) | (g << 8) | r) >>> 0;
    colorLUT[idx] = v;
    return v;
  }

  function constrain(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  class WireGFX240 {
    constructor() {
      this.canvas = document.createElement("canvas");
      this.canvas.width = SIZE;
      this.canvas.height = SIZE;
      this.ctx = this.canvas.getContext("2d");
      this.imgData = this.ctx.createImageData(SIZE, SIZE);
      this.buf = new Uint32Array(this.imgData.data.buffer);
      this.black = rgb565ToU32(C_BLACK);
    }

    clear() {
      this.buf.fill(this.black);
    }

    px(x, y, c) {
      const ix = x | 0;
      const iy = y | 0;
      if (ix < 0 || ix >= SIZE || iy < 0 || iy >= SIZE) return;
      this.buf[iy * SIZE + ix] = rgb565ToU32(c);
    }

    line(x0, y0, x1, y1, c) {
      let ix0 = Math.round(x0), iy0 = Math.round(y0);
      let ix1 = Math.round(x1), iy1 = Math.round(y1);
      const steep = Math.abs(iy1 - iy0) > Math.abs(ix1 - ix0);
      if (steep) { [ix0, iy0] = [iy0, ix0]; [ix1, iy1] = [iy1, ix1]; }
      if (ix0 > ix1) { [ix0, ix1] = [ix1, ix0]; [iy0, iy1] = [iy1, iy0]; }
      const dx = ix1 - ix0, dy = Math.abs(iy1 - iy0);
      let err = dx >> 1;
      const ystep = iy0 < iy1 ? 1 : -1;
      for (; ix0 <= ix1; ix0++) {
        if (steep) this.px(iy0, ix0, c);
        else this.px(ix0, iy0, c);
        err -= dy;
        if (err < 0) { iy0 += ystep; err += dx; }
      }
    }

    circle(x0, y0, r, c) {
      const cx = Math.round(x0), cy = Math.round(y0), cr = Math.round(r);
      let f = 1 - cr, ddFx = 1, ddFy = -2 * cr, x = 0, y = cr;
      this.px(cx, cy + cr, c); this.px(cx, cy - cr, c);
      this.px(cx + cr, cy, c); this.px(cx - cr, cy, c);
      while (x < y) {
        if (f >= 0) { y--; ddFy += 2; f += ddFy; }
        x++; ddFx += 2; f += ddFx;
        this.px(cx + x, cy + y, c); this.px(cx - x, cy + y, c);
        this.px(cx + x, cy - y, c); this.px(cx - x, cy - y, c);
        this.px(cx + y, cy + x, c); this.px(cx - y, cy + x, c);
        this.px(cx + y, cy - x, c); this.px(cx - y, cy - x, c);
      }
    }

    commit() {
      this.ctx.putImageData(this.imgData, 0, 0);
      return this.canvas;
    }
  }

  function createPixelCatRenderer() {
    const gfx = new WireGFX240();
    // Ultra-fast 64x64 hardware bloom buffer (~0.2ms/frame -> jewel-like OLED neon glow with pure #000000 black!)
    const bloomCanvas = document.createElement("canvas");
    bloomCanvas.width = 64;
    bloomCanvas.height = 64;
    const bloomCtx = bloomCanvas.getContext("2d");

    const state = {
      themeIdx: 0,
      propMode: 0,
      tilt: 0,
      targetTilt: 0,
      yarn: { x: 176, y: 224, vx: 0, vy: 0, rot: 0 },
      butterfly: { x: 120, y: 76 },
      pxParticles: [],
    };

    function setThemeIdx(idx) {
      state.themeIdx = ((idx | 0) % THEMES.length + THEMES.length) % THEMES.length;
      return THEMES[state.themeIdx];
    }

    function getThemeName() {
      return THEMES[state.themeIdx] || "meadow";
    }

    function getPaletteByIdx(idx) {
      const safe = ((idx | 0) % CAT_PALETTES.length + CAT_PALETTES.length) % CAT_PALETTES.length;
      return CAT_PALETTES[safe];
    }

    function cycleProps() {
      state.propMode = (state.propMode + 1) % PROP_MODES.length;
      return PROP_MODES[state.propMode];
    }

    function setTilt(val) {
      state.targetTilt = constrain(val, -1, 1);
    }

    function spawnPixelParticles(nx, ny, kind, count = 4) {
      const px = Math.round(nx * SIZE);
      const py = Math.round(ny * SIZE);
      for (let i = 0; i < Math.min(count, 4); i++) {
        state.pxParticles.push({
          x: px + (Math.random() - 0.5) * 16,
          y: py - 8 + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 14,
          vy: -14 - Math.random() * 14,
          life: 0.9 + Math.random() * 0.5,
          kind,
        });
      }
    }

    function batYarn(dir) {
      state.yarn.vx = dir * (58 + Math.random() * 35);
      state.yarn.vy = -44;
    }

    // Minimalist 1px wireframe cat — scales continuously from 0.64x tiny kitten (Day 1) to 1.12x big cat (Day 58+)!
    function drawWireCat(cx, cy, d, pose, walkPhase, t, pal, isBlinking, growthScale = 1) {
      const x = Math.round(cx);
      const y = Math.round(cy);
      const g = Math.max(0.6, Math.min(1.2, growthScale || 1));
      const scaledGfx =
        Math.abs(g - 1) < 0.01
          ? gfx
          : {
              px: (px, py, col) => gfx.px(Math.round(x + (px - x) * g), Math.round(y + (py - y) * g), col),
              line: (x0, y0, x1, y1, col) =>
                gfx.line(
                  Math.round(x + (x0 - x) * g),
                  Math.round(y + (y0 - y) * g),
                  Math.round(x + (x1 - x) * g),
                  Math.round(y + (y1 - y) * g),
                  col
                ),
            };
      drawWireCatBody(scaledGfx, x, y, d, pose, walkPhase, t, pal, isBlinking);
    }

    function drawWireCatBody(gfx, x, y, d, pose, walkPhase, t, pal, isBlinking) {
      const mainC = pal.main;
      const accentC = pal.accent;
      const earC = pal.ear;
      const L = (a, b, c, e, col) => gfx.line(x + d * a, y + b, x + d * c, y + e, col);
      const tailBeat = Math.round(2.5 * Math.sin(t * (pose === "walk" ? 8 : 3.2) + x * 0.05));

      if (pose === "sleep") {
        L(-11, 0, 10, 0, accentC);
        L(-11, 0, -9, -6, mainC);
        L(-9, -6, 0, -8, mainC);
        L(0, -8, 8, -5, mainC);
        L(8, -5, 10, 0, mainC);
        L(2, -7, 3, -11, mainC);
        L(3, -11, 5, -7, earC);
        L(6, -6, 8, -10, mainC);
        L(8, -10, 9, -5, earC);
        L(5, -3, 7, -3, C_CREAM);
        L(-8, -1, 1, -2, accentC);
        return;
      }

      // Belly-up sunbathing lounge pose!
      if (pose === "sunbathe") {
        L(-12, 0, 10, 0, accentC);
        L(-12, 0, -10, -5, mainC);
        L(-10, -5, 6, -5, C_CREAM);
        L(6, -5, 10, 0, mainC);
        // Cute little paws kicked lazily upward in the sunshine
        const kick = Math.round(Math.sin(t * 2.4 + x * 0.1));
        L(-6, -5, -7, -9 + kick, C_CREAM);
        L(-2, -5, -2, -9 - kick, C_CREAM);
        L(3, -5, 4, -9 + kick, C_CREAM);
        // Relaxed head tilted back with happy squinted eye
        L(6, -5, 10, -10, mainC);
        L(10, -10, 14, -7, C_CREAM);
        L(14, -7, 10, -1, mainC);
        L(8, -8, 9, -12, earC);
        L(11, -9, 13, -12, mainC);
        gfx.px(x + d * 11, y - 6, C_WHITE);
        // Lazy waving tail
        L(-12, 0, -17, -4 + tailBeat, accentC);
        return;
      }

      // Play-fighting paw-swatting pose!
      if (pose === "fight") {
        const swat = Math.round(Math.sin(t * 16 + x) * 4);
        const hop = -Math.abs(Math.round(Math.sin(t * 12) * 3));
        // Arched Halloween-cat back
        L(-9, -14 + hop, -1, -18 + hop, mainC);
        L(-1, -18 + hop, 6, -13 + hop, mainC);
        L(-9, -14 + hop, -10, -4 + hop, mainC);
        L(-10, -4 + hop, 5, -5 + hop, accentC);
        // Hind legs braced
        L(-9, -4 + hop, -11, 0, accentC);
        L(-5, -4 + hop, -5, 0, mainC);
        // Rapid alternating swatting front paws!
        L(4, -7 + hop, 13, -12 + swat + hop, C_CREAM);
        L(5, -5 + hop, 12, -8 - swat + hop, C_PINK);
        // Feisty head with airplane ears
        L(4, -14 + hop, 11, -14 + hop, mainC);
        L(11, -14 + hop, 13, -10 + hop, C_CREAM);
        L(13, -10 + hop, 6, -8 + hop, accentC);
        L(4, -14 + hop, 0, -18 + hop, earC);
        L(10, -14 + hop, 14, -18 + hop, earC);
        gfx.px(x + d * 10, y - 12 + hop, C_WHITE);
        // Puffed upright tail
        L(-9, -14 + hop, -14, -22 + hop, C_CORAL);
        L(-14, -22 + hop, -11, -26 + hop, mainC);
        return;
      }

      if (pose === "stretch") {
        L(-11, -11, -3, -9, mainC);
        L(-3, -9, 6, -4, mainC);
        L(-11, -11, -11, 0, accentC);
        L(-8, -9, -8, 0, mainC);
        L(6, -4, 15, 0, C_CREAM);
        L(4, -3, 12, 0, accentC);
        L(6, -4, 10, -8, mainC);
        L(10, -8, 13, -5, C_CREAM);
        L(13, -5, 10, -2, C_CREAM);
        L(7, -6, 7, -10, earC);
        L(10, -8, 11, -11, mainC);
        gfx.px(x + d * 11, y - 5, C_WHITE);
        L(-11, -11, -14, -19 + tailBeat, accentC);
        L(-14, -19 + tailBeat, -10, -24 + tailBeat, mainC);
        return;
      }

      // 1. Poop Squatting pose (classic arched straining back + tiny sweat drop!)
      if (pose === "poop_squat") {
        const shiver = Math.floor(t * 18) % 2 === 0 ? 0 : 1;
        // Arched back sloping down toward squatting rear
        L(-9, -4, -3, -13 + shiver, mainC);
        L(-3, -13 + shiver, 5, -11 + shiver, mainC);
        L(-9, -4, 5, -5, accentC);
        // Braced squatting legs
        L(-9, -4, -10, 0, accentC);
        L(-6, -4, -6, 0, mainC);
        L(4, -5, 5, 0, C_CREAM);
        L(6, -5, 8, 0, accentC);
        // Straining focused head + airplane ears + flickering sweat drop
        const hx = 8, hy = -14 + shiver;
        L(hx - 3, hy + 2, hx - 3, hy - 3, mainC);
        L(hx - 3, hy - 3, hx + 3, hy - 3, mainC);
        L(hx + 3, hy - 3, hx + 6, hy + 1, C_CREAM);
        L(hx + 6, hy + 1, hx + 3, hy + 3, C_CREAM);
        L(hx + 3, hy + 3, hx - 2, hy + 3, accentC);
        // Flat strained ears
        L(hx - 3, hy - 3, hx - 6, hy - 6, earC);
        L(hx + 2, hy - 3, hx + 5, hy - 6, earC);
        // Tight > < squinting eye
        L(hx + 1, hy - 1, hx + 3, hy, C_WHITE);
        L(hx + 3, hy, hx + 1, hy + 1, C_WHITE);
        // Tiny aqua sweat drop near temple
        if (Math.floor(t * 5) % 2 === 0) {
          gfx.px(x + d * (hx - 5), y + hy - 1, C_AQUA);
          gfx.px(x + d * (hx - 5), y + hy, C_AQUA);
        }
        // Raised stiff tail
        L(-9, -4, -13, -12, accentC);
        L(-13, -12, -11, -18, C_CREAM);
        return;
      }

      // 2. Burying invisible litter (rapid paw scrape + flying pixel sand specks!)
      if (pose === "poop_bury") {
        const scrape = Math.round(Math.sin(t * 22) * 3);
        L(-9, -10, -2, -12, mainC);
        L(-2, -12, 5, -10, mainC);
        L(-9, -10, -10, -4, mainC);
        L(-10, -4, 6, -4, accentC);
        L(-9, -4, -9, 0, accentC);
        L(-6, -4, -6, 0, mainC);
        // Front paws frantically scraping the floor!
        L(3, -4, 5 + scrape, 0, accentC);
        L(6, -4, 10 - scrape, 0, C_CREAM);
        // Flying litter sand specks!
        const sp = Math.floor(t * 16) % 4;
        gfx.px(x + d * (12 + sp), y - 2 - (sp % 2), C_TAN);
        gfx.px(x + d * (15 + sp), y - 4, C_GOLD);
        // Head looking down at the floor
        const hx = 8, hy = -11;
        L(hx - 3, hy + 1, hx - 3, hy - 4, mainC);
        L(hx - 3, hy - 4, hx + 3, hy - 3, mainC);
        L(hx + 3, hy - 3, hx + 6, hy + 2, C_CREAM);
        L(hx + 6, hy + 2, hx + 2, hy + 4, accentC);
        L(hx - 2, hy - 4, hx - 1, hy - 9, mainC);
        L(hx - 1, hy - 9, hx + 2, hy - 4, earC);
        gfx.px(x + d * (hx + 3), y + hy, C_WHITE);
        L(-9, -10, -15, -16 + tailBeat, accentC);
        return;
      }

      // 3. Big Yawn pose (tilted head + giant triangular pink mouth!)
      if (pose === "yawn") {
        L(-9, -10, -2, -12, mainC);
        L(-2, -12, 5, -11, mainC);
        L(-9, -10, -10, -4, mainC);
        L(-10, -4, 6, -4, accentC);
        L(-9, -4, -9, 0, accentC);
        L(-6, -4, -6, 0, mainC);
        L(4, -4, 4, 0, accentC);
        L(6, -4, 7, 0, C_CREAM);
        // Head tilted slightly up with wide open pink yawn mouth
        const hx = 8, hy = -17;
        L(hx - 4, hy + 3, hx - 4, hy - 3, mainC);
        L(hx - 4, hy - 3, hx + 2, hy - 5, mainC);
        L(hx + 2, hy - 5, hx + 6, hy - 2, C_CREAM); // Upper jaw
        L(hx + 6, hy - 2, hx + 2, hy + 1, C_PINK);  // Open mouth top
        L(hx + 2, hy + 1, hx + 6, hy + 3, C_PINK);  // Open mouth bottom
        L(hx + 6, hy + 3, hx + 1, hy + 4, C_CREAM); // Lower jaw
        L(hx + 1, hy + 4, hx - 3, hy + 3, accentC);
        L(hx - 3, hy - 3, hx - 2, hy - 9, mainC);
        L(hx - 2, hy - 9, hx + 1, hy - 5, earC);
        L(hx + 1, hy - 5, hx + 3, hy - 8, accentC);
        // Happy squinted yawn eye
        L(hx + 1, hy - 2, hx + 3, hy - 2, C_WHITE);
        L(-9, -10, -14, -15, mainC);
        L(-14, -15, -16, -21 + tailBeat, accentC);
        return;
      }

      // 4. Making Biscuits / Kneading pose (alternating front-paw stomps + blissed-out eyes!)
      if (pose === "knead") {
        const stomp = Math.sin(t * 7.5);
        const lLift = stomp > 0 ? Math.round(stomp * 3) : 0;
        const rLift = stomp < 0 ? Math.round(-stomp * 3) : 0;
        const bob = Math.round(Math.abs(stomp) * 1);
        L(-9, -9 + bob, -2, -11 + bob, mainC);
        L(-2, -11 + bob, 5, -10 + bob, mainC);
        L(-9, -9 + bob, -10, -4, mainC);
        L(-10, -4, 6, -4, accentC);
        // Seated hind legs
        L(-9, -4, -9, 0, accentC);
        L(-6, -4, -5, 0, mainC);
        // Alternating kneading front paws!
        L(3, -4, 4, -lLift, accentC);
        L(6, -4, 8, -rLift, C_CREAM);
        // Blissed-out head
        const hx = 8, hy = -15 + bob;
        L(hx - 4, hy + 2, hx - 4, hy - 3, mainC);
        L(hx - 4, hy - 3, hx + 2, hy - 4, mainC);
        L(hx + 2, hy - 4, hx + 6, hy + 1, C_CREAM);
        L(hx + 6, hy + 1, hx + 3, hy + 3, C_CREAM);
        L(hx + 3, hy + 3, hx - 2, hy + 3, accentC);
        L(hx - 3, hy - 3, hx - 2, hy - 9, mainC);
        L(hx - 2, hy - 9, hx + 1, hy - 4, earC);
        // Happy ^ eye
        gfx.px(x + d * (hx + 2), y + hy, C_WHITE);
        gfx.px(x + d * (hx + 3), y + hy - 1, C_WHITE);
        gfx.px(x + d * (hx + 4), y + hy, C_WHITE);
        gfx.px(x + d * (hx + 6), y + hy + 1, C_PINK);
        L(-9, -9 + bob, -15, -14 + tailBeat, accentC);
        return;
      }

      // 5. Hind-leg Ear Scratching pose (rapid hind-leg kick behind ear!)
      if (pose === "scratch") {
        const kick = Math.round(Math.sin(t * 24) * 2.5);
        L(-8, -9, -1, -11, mainC);
        L(-1, -11, 5, -9, mainC);
        L(-8, -9, -9, -3, mainC);
        L(-9, -3, 5, -3, accentC);
        // Supporting hind leg & front paws
        L(-8, -3, -9, 0, accentC);
        L(3, -3, 4, 0, accentC);
        L(5, -3, 7, 0, C_CREAM);
        // Raised kicking hind leg scratching right behind ear!
        L(-4, -5, 3, -12 + kick, C_CREAM);
        L(3, -12 + kick, 6, -15 + kick, C_PINK);
        // Motion ticks around scratching paw
        if (Math.floor(t * 16) % 2 === 0) {
          gfx.px(x + d * 1, y - 16, C_AQUA);
          gfx.px(x + d * 3, y - 18, C_WHITE);
        }
        // Tilted head enjoying the scratch
        const hx = 8, hy = -13;
        L(hx - 3, hy + 2, hx - 3, hy - 3, mainC);
        L(hx - 3, hy - 3, hx + 3, hy - 3, mainC);
        L(hx + 3, hy - 3, hx + 6, hy + 1, C_CREAM);
        L(hx + 6, hy + 1, hx + 3, hy + 3, C_CREAM);
        L(hx + 3, hy + 3, hx - 2, hy + 3, accentC);
        L(hx - 2, hy - 3, hx - 1, hy - 8, mainC);
        L(hx - 1, hy - 8, hx + 2, hy - 3, earC);
        L(hx + 2, hy - 1, hx + 4, hy - 1, C_WHITE);
        L(-8, -9, -14, -5, accentC);
        return;
      }

      // 6. Hunter Butt-Wiggle crouch before pouncing on the butterfly!
      if (pose === "wiggle") {
        const wig = Math.round(Math.sin(t * 20) * 2.2);
        // Low chest, raised wiggling rump!
        L(-10, -12 + wig, -2, -9, mainC);
        L(-2, -9, 6, -5, mainC);
        L(-10, -12 + wig, -10, -4 + wig, mainC);
        L(-10, -4 + wig, 6, -3, accentC);
        L(-10, -4 + wig, -11, 0, accentC);
        L(-6, -4 + wig, -6, 0, mainC);
        L(4, -3, 8, 0, C_CREAM);
        L(6, -3, 11, 0, accentC);
        // Locked-on focused head looking up at butterfly
        const hx = 9, hy = -10;
        L(hx - 3, hy + 2, hx - 3, hy - 3, mainC);
        L(hx - 3, hy - 3, hx + 3, hy - 4, mainC);
        L(hx + 3, hy - 4, hx + 6, hy, C_CREAM);
        L(hx + 6, hy, hx + 3, hy + 2, accentC);
        L(hx - 2, hy - 3, hx - 1, hy - 8, mainC);
        L(hx - 1, hy - 8, hx + 2, hy - 4, earC);
        // Wide dilated hunter eye!
        gfx.px(x + d * (hx + 3), y + hy - 2, C_WHITE);
        gfx.px(x + d * (hx + 4), y + hy - 2, C_GOLD);
        // Low twitching hunter tail
        L(-10, -12 + wig, -16, -9 - wig, accentC);
        L(-16, -9 - wig, -19, -12 + wig, C_CREAM);
        return;
      }

      // 7. Tumbling / Sliding pose when phone tilts steeply sideways!
      if (pose === "tumble") {
        // Spinning flailing wireframe cat rolling across the glass cube!
        const spin = Math.floor(t * 14) % 4;
        const flipY = spin === 1 || spin === 2 ? -1 : 1;
        const oy = -10;
        const T = (a, b, c, e, col) => gfx.line(x + d * a, y + oy + flipY * b, x + d * c, y + oy + flipY * e, col);
        // Curled tumbling torso
        T(-8, -5, 6, -5, mainC);
        T(-8, -5, -9, 3, mainC);
        T(-9, 3, 6, 3, accentC);
        T(6, -5, 8, 3, C_CREAM);
        // Flailing wild paws
        const flail = Math.round(Math.sin(t * 26) * 3);
        T(-7, 3, -11, 8 + flail, accentC);
        T(-3, 3, -4, 9 - flail, mainC);
        T(3, 3, 5, 9 + flail, C_CREAM);
        T(7, 3, 12, 7 - flail, C_PINK);
        // Startled head + dizzy star above
        T(6, -5, 11, -7, mainC);
        T(11, -7, 13, -2, C_CREAM);
        T(13, -2, 8, 2, accentC);
        T(7, -5, 6, -10, earC);
        T(10, -7, 11, -11, mainC);
        // Wide startled O eye
        gfx.px(x + d * 10, y + oy + flipY * -4, C_WHITE);
        // Wild spinning tail
        T(-9, -3, -15, -7 + flail, accentC);
        // Tiny orbiting dizzy stars!
        const sx = Math.round(Math.cos(t * 14) * 6);
        const sy = Math.round(Math.sin(t * 14) * 2);
        gfx.px(x + sx, y - 22 + sy, C_GOLD);
        gfx.px(x - sx, y - 22 - sy, C_AQUA);
        return;
      }

      // 8. Standing Happy Dance / Wave pose (for sync_dance social behavior!)
      if (pose === "dance") {
        const sway = Math.round(Math.sin(t * 10) * 3);
        const arm = Math.round(Math.sin(t * 14) * 3);
        // Standing upright on hind legs!
        L(-3, 0, -4 + sway, -10, accentC);
        L(2, 0, 3 + sway, -10, mainC);
        L(-4 + sway, -10, 3 + sway, -10, mainC);
        L(-4 + sway, -10, -3 + sway, -17, mainC);
        L(3 + sway, -10, 3 + sway, -17, C_CREAM);
        // Waving tiny front paws in the air!
        L(-3 + sway, -14, -9 + sway, -18 + arm, C_CREAM);
        L(3 + sway, -14, 9 + sway, -18 - arm, C_PINK);
        // Happy head on top
        const hx = sway, hy = -21;
        L(hx - 4, hy + 4, hx - 4, hy - 2, mainC);
        L(hx - 4, hy - 2, hx + 4, hy - 2, mainC);
        L(hx + 4, hy - 2, hx + 4, hy + 4, C_CREAM);
        L(hx - 4, hy - 2, hx - 5, hy - 7, earC);
        L(hx - 5, hy - 7, hx - 1, hy - 2, mainC);
        L(hx + 1, hy - 2, hx + 5, hy - 7, mainC);
        L(hx + 5, hy - 7, hx + 4, hy - 2, earC);
        // Happy ^ ^ eyes
        gfx.px(x + d * (hx - 2), y + hy + 1, C_WHITE);
        gfx.px(x + d * (hx + 2), y + hy + 1, C_WHITE);
        gfx.px(x + d * hx, y + hy + 2, C_PINK);
        // Swinging tail behind
        L(-4 + sway, -6, -11, -4 - arm, accentC);
        return;
      }

      const isWalk = pose === "walk" || pose === "zoomies";
      const isZoomies = pose === "zoomies";
      const isPurr = pose === "purr" || pose === "boop";
      const isGroom = pose === "groom";
      const isLoaf = pose === "loaf";

      const stride = isWalk ? Math.round(Math.sin(walkPhase) * (isZoomies ? 5.5 : 4)) : 0;
      const bodyTop = isLoaf ? -10 : -12;

      // Speed streak pixels behind sprinting zoomies cat!
      if (isZoomies) {
        L(-17, -11, -24, -11, C_AQUA);
        L(-15, -6, -21, -6, C_PINK);
      }

      L(-9, bodyTop + 2, -2, bodyTop, mainC);
      L(-2, bodyTop, 5, bodyTop + 1, mainC);
      L(-9, bodyTop + 2, -10, -4, mainC);
      L(-10, -4, 6, -4, accentC);
      L(5, bodyTop + 1, 7, -5, C_CREAM);

      // True side-profile wireframe head (sloping forehead, protruding snout, staggered ears, single side eye)
      const hx = isWalk ? 9 : 8;
      const hy = isWalk ? -14 : -16;
      L(hx - 4, hy + 2, hx - 4, hy - 3, mainC);
      L(hx - 4, hy - 3, hx + 2, hy - 4, mainC);
      L(hx + 2, hy - 4, hx + 5, hy - 1, mainC);
      L(hx + 5, hy - 1, hx + 7, hy + 1, C_CREAM);
      L(hx + 7, hy + 1, hx + 4, hy + 3, C_CREAM);
      L(hx + 4, hy + 3, hx - 2, hy + 3, accentC);
      L(hx - 3, hy - 3, hx - 2, hy - 9, mainC);
      L(hx - 2, hy - 9, hx + 1, hy - 4, earC);
      L(hx + 1, hy - 4, hx + 3, hy - 8, accentC);
      L(hx + 3, hy - 8, hx + 4, hy - 2, mainC);

      gfx.px(x + d * (hx + 8), y + hy + 1, accentC);
      gfx.px(x + d * (hx + 9), y + hy + 2, C_DIMBLUE);

      if (isPurr) {
        gfx.px(x + d * (hx + 2), y + hy, C_WHITE);
        gfx.px(x + d * (hx + 3), y + hy - 1, C_WHITE);
        gfx.px(x + d * (hx + 4), y + hy, C_WHITE);
      } else if (!isBlinking) {
        gfx.px(x + d * (hx + 3), y + hy - 1, C_WHITE);
      }
      gfx.px(x + d * (hx + 7), y + hy + 1, C_PINK);

      if (isLoaf) {
        L(-8, -4, -6, 0, accentC);
        L(-6, 0, 7, 0, C_CREAM);
        L(7, 0, 7, -4, C_CREAM);
      } else {
        L(-9, -4, -10 - stride, 0, accentC);
        L(-6, -4, -6 + stride, 0, mainC);
        L(3, -4, 3 - stride, 0, accentC);
        if (isGroom) {
          const lift = Math.round(Math.sin(t * 7) * 2);
          L(6, -5, 11, -13 + lift, C_CREAM);
          gfx.px(x + d * 11, y - 13 + lift, C_PINK);
        } else {
          L(6, -4, 7 + stride, 0, C_CREAM);
        }
      }

      L(-9, bodyTop + 2, -14, bodyTop - 3 + Math.round(tailBeat * 0.5), mainC);
      L(-14, bodyTop - 3 + Math.round(tailBeat * 0.5), -16, bodyTop - 10 + tailBeat, accentC);
      L(-16, bodyTop - 10 + tailBeat, -12, bodyTop - 14 + tailBeat, C_CREAM);
    }

    function drawPixelFlag(cx, topY, countryCode) {
      if (!countryCode || typeof countryCode !== "string") return;
      const cc = countryCode.trim().toUpperCase();
      if (!/^[A-Z]{2}$/.test(cc) || cc === "XX" || cc === "T1") return;
      const grid = PIXEL_FLAGS[cc] || PIXEL_FLAGS._DEFAULT;
      const x0 = Math.round(cx) - 4;
      const y0 = Math.round(topY);
      // Tiny 1px dark-blue micro-outline top/bottom corners + crisp 9x6 flag pixels
      for (let r = 0; r < 6; r++) {
        const row = grid[r];
        for (let col = 0; col < 9; col++) {
          const ch = row[col];
          const c565 = FLAG_PAL[ch];
          if (c565 !== undefined) {
            gfx.px(x0 + col, y0 + r, c565);
          }
        }
      }
      // Subtle 2px cyber stem underneath linking flag cleanly to cat's aura
      gfx.px(x0, y0 + 6, C_DIMBLUE);
      gfx.px(x0, y0 + 7, C_DIMBLUE);
    }

    function drawButterfly(t) {
      const bf = state.butterfly;
      bf.x = 120 + 78 * Math.sin(t * 0.34) + state.tilt * 16;
      bf.y = 76 + 32 * Math.sin(t * 0.52 + 1.1) + 6 * Math.cos(t * 2.4);
      const bx = Math.round(bf.x);
      const by = Math.round(bf.y);
      const flap = Math.round(Math.sin(t * 14) * 3);
      gfx.line(bx, by, bx - 4, by - 3 + flap, C_LILAC);
      gfx.line(bx, by, bx + 4, by - 3 + flap, C_PINK);
      gfx.line(bx, by, bx - 3, by + 2 - flap, C_AQUA);
      gfx.line(bx, by, bx + 3, by + 2 - flap, C_AQUA);
      gfx.px(bx, by, C_WHITE);
    }

    function drawGrass(t) {
      if (state.propMode !== 0) return;
      const roots = [16, 36, 58, 186, 206, 224];
      for (let i = 0; i < roots.length; i++) {
        const root = roots[i];
        const height = 12 + ((i * 23 + 7) % 24);
        let x = root;
        let y = 232;
        for (let j = 1; j <= 5; j++) {
          const u = j / 5;
          const nx = Math.round(root + u * (state.tilt * 12 * u + 4 * Math.sin(t * 1.1 + root * 0.05 + u * 2)));
          const ny = Math.round(232 - u * height);
          gfx.line(x, y, nx, ny, i % 2 ? C_LEAF : C_MOSS);
          if (j === 5 && i % 2 === 1) gfx.px(nx, ny - 1, i % 3 === 0 ? C_PINK : C_AQUA);
          x = nx;
          y = ny;
        }
      }
    }

    function updateAndDrawYarn(dt, presentCats) {
      if (state.propMode === 2) return;
      const y = state.yarn;
      y.vx += state.tilt * 75 * dt;
      y.vy += 240 * dt;
      y.x += y.vx * dt;
      y.y += y.vy * dt;
      y.vx *= Math.pow(0.45, dt);

      if (y.y > 224) {
        y.y = 224;
        if (Math.abs(y.vy) > 16) y.vy = -y.vy * 0.45;
        else y.vy = 0;
      }
      if (y.x < 14) { y.x = 14; y.vx = Math.abs(y.vx) * 0.6; }
      if (y.x > 226) { y.x = 226; y.vx = -Math.abs(y.vx) * 0.6; }

      for (const c of presentCats) {
        const cx240 = 24 + c.x * 192;
        const cy240 = 228 + c.y * 0.42;
        if (Math.abs(cx240 - y.x) < 16 && Math.abs(cy240 - 228) < 12 && Math.abs(y.vx) < 22) {
          y.vx = (c.facing >= 0 ? 1 : -1) * (48 + Math.random() * 28);
          y.vy = -32;
        }
      }

      y.rot += y.vx * dt * 0.12;
      const bx = Math.round(y.x);
      const by = Math.round(y.y);
      gfx.circle(bx, by, 4, C_CORAL);
      const s = Math.round(Math.sin(y.rot) * 2);
      gfx.line(bx - 3, by - 1 + s, bx + 3, by + 1 - s, C_PINK);
      gfx.line(bx - 4, by + 4, bx - 10, by + 4, C_LILAC);
    }

    // Cache dynamic anatomical part analysis for multiple user-drawn sprites (16x16 or 24x24)
    const spriteRigCache = new Map();

    function analyzeCustomSprite(spriteStr) {
      const hit = spriteRigCache.get(spriteStr);
      if (hit) return hit;

      const dim = spriteStr.length === 576 ? 24 : 16;
      const cellScale = dim === 24 ? 1 : 2; // 24x24 renders at 1:1 native ESP32 pixels; 16x16 at 2x
      let minR = dim, maxR = -1, minC = dim, maxC = -1;
      const gridIndex = new Int16Array(dim * dim).fill(-1);
      const raw = [];

      for (let row = 0; row < dim; row++) {
        for (let col = 0; col < dim; col++) {
          const ch = spriteStr[row * dim + col];
          if (!ch || ch === ".") continue;
          const c565 = DRAW_CODE_TO_565[ch];
          if (c565 === undefined) continue;
          if (row < minR) minR = row;
          if (row > maxR) maxR = row;
          if (col < minC) minC = col;
          if (col > maxC) maxC = col;
          gridIndex[row * dim + col] = raw.length;
          raw.push({ row, col, c565 });
        }
      }

      let result;
      if (raw.length === 0) {
        result = { dim, cellScale, pixels: [], edges: [], minR: 0, maxR: dim - 1, midC: (dim - 1) / 2, h: dim };
      } else {
        const w = Math.max(1, maxC - minC);
        const h = Math.max(1, maxR - minR);
        const midC = (minC + maxC) * 0.5;
        const pixels = raw.map((p) => {
          const u = (p.col - minC) / w; // 0 = tail/back, 1 = head/front
          const v = (p.row - minR) / h; // 0 = ears, 1 = paws
          return { row: p.row, col: p.col, c565: p.c565, u, v };
        });

        // Precompute 4-connected neighbor edges so deformed pixels NEVER tear or open gaps!
        const edges = [];
        for (let i = 0; i < raw.length; i++) {
          const { row, col } = raw[i];
          if (col + 1 < dim) {
            const rightIdx = gridIndex[row * dim + col + 1];
            if (rightIdx >= 0) edges.push([i, rightIdx]);
          }
          if (row + 1 < dim) {
            const downIdx = gridIndex[(row + 1) * dim + col];
            if (downIdx >= 0) edges.push([i, downIdx]);
          }
        }

        result = { dim, cellScale, pixels, edges, minR, maxR, midC, h: h + 1 };
      }

      if (spriteRigCache.size > 24) spriteRigCache.clear();
      spriteRigCache.set(spriteStr, result);
      return result;
    }

    // Watertight continuous-hinge rigged custom pixel cat (ZERO gaps or detached limbs!)
    function drawCustomSpriteCat(cx, cy, d, spriteStr, pose, walkPhase, t, isBlinking) {
      const rig = analyzeCustomSprite(spriteStr);
      if (rig.pixels.length === 0) return;

      const S = rig.cellScale;
      const isWalk = pose === "walk" || pose === "zoomies";
      const isSleep = pose === "sleep";
      const isPurr = pose === "purr" || pose === "boop" || pose === "knead";
      const isLoaf = pose === "loaf";
      const isGroom = pose === "groom" || pose === "scratch";
      const isStretch = pose === "stretch" || pose === "yawn";
      const isSunbathe = pose === "sunbathe";
      const isFight = pose === "fight" || pose === "poop_bury";
      const isSquat = pose === "poop_squat" || pose === "wiggle";
      const isTumble = pose === "tumble";
      const isDance = pose === "dance";

      const dir = d >= 0 ? 1 : -1;
      const stride = isWalk ? Math.sin(walkPhase) : 0;
      const hop = isWalk
        ? -Math.abs(Math.sin(walkPhase)) * 2.2
        : isFight
          ? -Math.abs(Math.sin(t * 12)) * 3.0
          : isPurr
            ? -Math.abs(Math.sin(t * 5.5)) * 1.4
            : 0;
      const breath = Math.sin(t * (isSleep ? 1.8 : 2.8));
      const baseAnchorY = cy + (isSleep || isLoaf ? 1 : 0) + hop;

      // 1. Compute smooth continuous hinge-weighted positions for every pixel (0 displacement at joints!)
      const n = rig.pixels.length;
      const posX = new Int16Array(n);
      const posY = new Int16Array(n);

      for (let i = 0; i < n; i++) {
        const p = rig.pixels[i];
        const u = p.u;
        const v = p.v;
        let lx = (p.col - rig.midC) * S;
        let ly = (p.row - rig.maxR) * S;

        // Smooth continuous joint weights (0 right at the body seam, ramping smoothly to 1 at tips!)
        const legW = v > 0.68 ? (v - 0.68) / 0.32 : 0;
        const isFront = u >= 0.5;
        const tailW = (u < 0.30 && v < 0.78) ? ((0.30 - u) / 0.30) : 0;
        const headW = (v < 0.46 && u > 0.25) ? ((0.46 - v) / 0.46) : 0;

        if (isSunbathe) {
          // Smooth belly-up flip + gentle kicking paws
          const invRow = rig.maxR - (p.row - rig.minR);
          ly = (invRow - rig.maxR) * S * 0.85 - 1;
          if (legW > 0) {
            ly += legW * Math.sin(t * 3.4 + (isFront ? 0 : 1.7)) * 2.4;
            lx += legW * Math.cos(t * 3.4 + (isFront ? 0 : 1.7)) * 1.0;
          }
          if (tailW > 0) ly += tailW * Math.sin(t * 3.0 - v * 3) * 2.2;
        } else if (isSleep) {
          // Smoothly flatten & curl down into sleeping ball (100% continuous!)
          ly = ly * (0.66 + breath * 0.03);
          lx = lx * 1.06;
        } else if (isStretch) {
          // Continuous spine curve: rump stays high, shoulders dip low, front paws extend forward
          lx += (u - 0.35) * 4.0 + (isFront ? legW * 3.2 : -legW * 1.6);
          ly += (u - 0.3) * 4.2 + headW * 2.0 - tailW * 3.5;
        } else if (isFight) {
          // Continuous arched back + smooth front paw swatting (attached at shoulder!)
          const arch = 1 - Math.abs(u - 0.5) * 2;
          ly -= Math.max(0, arch) * 2.8;
          if (legW > 0 && isFront) {
            const swat = Math.sin(t * 16);
            lx += legW * (3.5 + swat * 2.0);
            ly -= legW * (3.8 + Math.cos(t * 16) * 2.2);
          }
          if (tailW > 0) {
            ly -= tailW * (3.2 + Math.sin(t * 14) * 1.5);
          }
        } else if (isWalk) {
          // Smooth pendulum leg stride anchored at hip/shoulder (ZERO tearing!)
          if (legW > 0) {
            const phase = isFront ? stride : -stride;
            lx += legW * phase * 3.4;
            ly -= legW * Math.max(0, phase) * 2.4;
          }
          if (tailW > 0) {
            const wave = Math.sin(t * 9 - v * 3);
            lx += tailW * (wave * 2.2 - 0.8);
            ly += tailW * Math.cos(t * 9 - v * 3) * 1.8;
          }
          if (headW > 0) {
            lx += headW * 1.0;
            ly += headW * Math.sin(walkPhase * 2) * 0.8;
          }
        } else {
          // Sit / Loaf / Groom / Purr / Boop
          if (isLoaf && legW > 0) {
            ly -= legW * 2.6;
            lx -= legW * (u - 0.5) * 3.0;
          } else if (isGroom) {
            const lick = Math.sin(t * 7.5);
            if (legW > 0 && isFront) {
              lx += legW * 2.0;
              ly -= legW * (4.5 - lick * 1.8);
            }
            if (headW > 0) {
              ly += headW * (1.8 + lick * 1.0);
            }
          } else if (isPurr && headW > 0) {
            lx += headW * Math.sin(t * 5) * 1.8;
          } else if (headW > 0) {
            lx += headW * Math.sin(t * 1.5) * 1.8;
          }

          // Gentle chest breathing & smooth tail wag
          if (v > 0.35 && v < 0.78) ly += breath * 0.55;
          if (tailW > 0) {
            const freq = isPurr ? 6.5 : 3.0;
            lx += tailW * Math.sin(t * freq - v * 2.8) * 2.4;
            ly += tailW * Math.cos(t * freq - v * 2.8) * 1.2;
          }
        }

        posX[i] = Math.round(cx + lx * dir);
        posY[i] = Math.round(baseAnchorY + ly);
      }

      // 2. Watertight neighbor bridging: connect any adjacent painted pixels if stretched > S!
      for (let e = 0; e < rig.edges.length; e++) {
        const a = rig.edges[e][0];
        const b = rig.edges[e][1];
        const ax = posX[a], ay = posY[a];
        const bx = posX[b], by = posY[b];
        if (Math.abs(ax - bx) > S || Math.abs(ay - by) > S) {
          const col = rig.pixels[a].c565;
          gfx.line(ax, ay, bx, by, col);
          if (S === 2) {
            gfx.line(ax + 1, ay, bx + 1, by, col);
            gfx.line(ax, ay + 1, bx, by + 1, col);
          }
        }
      }

      // 3. Plot every pixel cleanly
      for (let i = 0; i < n; i++) {
        const px = posX[i];
        const py = posY[i];
        const c565 = rig.pixels[i].c565;
        gfx.px(px, py, c565);
        if (S === 2) {
          gfx.px(px + 1, py, c565);
          gfx.px(px, py + 1, c565);
          gfx.px(px + 1, py + 1, c565);
        }
      }

      // Subtle animated sleeping Z or happy purr sparkle above custom cat
      const topY = Math.round(baseAnchorY - rig.h * S);
      if (isSleep && Math.floor(t * 2) % 2 === 0) {
        const zx = Math.round(cx + 10);
        const zy = Math.round(topY - 3 - (Math.floor(t * 4) % 6));
        gfx.line(zx, zy, zx + 3, zy, C_LILAC);
        gfx.line(zx + 3, zy, zx, zy + 3, C_LILAC);
        gfx.line(zx, zy + 3, zx + 3, zy + 3, C_LILAC);
      } else if (isPurr && !isBlinking && Math.floor(t * 4) % 2 === 0) {
        gfx.px(Math.round(cx), topY - 3, C_PINK);
        gfx.px(Math.round(cx - 1), topY - 4, C_PINK);
        gfx.px(Math.round(cx + 1), topY - 4, C_PINK);
      }
    }

    // Cache decoded HTMLImageElement + pre-baked 4-part skeletal rig (or legacy single-layer bitmap)
    const hdSpriteCache = new Map();
    const RIG_MAGIC = [
      [87, 255, 255],
      [255, 94, 247],
      [255, 228, 36],
      [87, 238, 82],
    ];
    const ATLAS_QUADS = {
      body: [0, 0],
      head: [128, 0],
      tail: [0, 128],
      legs: [128, 128],
    };

    function measureAlphaBounds(data, width, height, skipMagicRow) {
      let minX = width, maxX = -1, minY = height, maxY = -1;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (skipMagicRow && y === 0 && x < 4) continue;
          if (data[(y * width + x) * 4 + 3] > 20) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX < minX) return null;
      return { minX, maxX, minY, maxY, w: maxX - minX + 1, h: maxY - minY + 1 };
    }

    function cropCanvasRegion(srcCanvas, b) {
      const out = document.createElement("canvas");
      out.width = b.w;
      out.height = b.h;
      out.getContext("2d").drawImage(srcCanvas, b.minX, b.minY, b.w, b.h, 0, 0, b.w, b.h);
      return out;
    }

    function getHdSpriteEntry(dataUrl) {
      let entry = hdSpriteCache.get(dataUrl);
      if (entry) return entry;
      entry = { img: new Image(), bitmap: null, rig4: null, ready: false, w: 256, h: 256 };
      entry.img.onload = () => {
        try {
          const c = document.createElement("canvas");
          c.width = 256;
          c.height = 256;
          const g = c.getContext("2d", { willReadFrequently: true });
          g.drawImage(entry.img, 0, 0, 256, 256);

          // Detect 4-pixel magic signature for 4-Part Skeletal Rigged Atlas (Head / Body / Legs / Tail)
          const hdr = g.getImageData(0, 0, 4, 1).data;
          let isRig4 = true;
          for (let i = 0; i < 4; i++) {
            const p = i * 4;
            if (
              hdr[p + 3] < 240 ||
              Math.abs(hdr[p] - RIG_MAGIC[i][0]) > 4 ||
              Math.abs(hdr[p + 1] - RIG_MAGIC[i][1]) > 4 ||
              Math.abs(hdr[p + 2] - RIG_MAGIC[i][2]) > 4
            ) {
              isRig4 = false;
              break;
            }
          }

          if (isRig4) {
            // =================================================================
            // Adaptive Contact-Point 2D Skeletal Auto-Rigger (~2ms once, 0 extra bytes!)
            // Works on ANY freehand proportions, chibi big-heads, left/right facing, or asymmetric legs!
            // =================================================================
            const GRID = 64; // 64x64 mask = 2x downsample of 128x128 quadrant
            const extractMask64 = (rgba128) => {
              const mask = new Uint8Array(GRID * GRID);
              let sumX = 0, sumY = 0, cnt = 0;
              for (let gy = 0; gy < GRID; gy++) {
                for (let gx = 0; gx < GRID; gx++) {
                  const sx = gx * 2, sy = gy * 2;
                  const a0 = rgba128[(sy * 128 + sx) * 4 + 3];
                  const a1 = rgba128[(sy * 128 + sx + 1) * 4 + 3];
                  const a2 = rgba128[((sy + 1) * 128 + sx) * 4 + 3];
                  const a3 = rgba128[((sy + 1) * 128 + sx + 1) * 4 + 3];
                  if (a0 > 24 || a1 > 24 || a2 > 24 || a3 > 24) {
                    mask[gy * GRID + gx] = 1;
                    sumX += gx * 2 + 1;
                    sumY += gy * 2 + 1;
                    cnt++;
                  }
                }
              }
              return { mask, cnt, cx: cnt ? sumX / cnt : 64, cy: cnt ? sumY / cnt : 64 };
            };

            const collectPoints64 = (mask) => {
              const pts = [];
              for (let y = 0; y < GRID; y++) {
                const row = y * GRID;
                for (let x = 0; x < GRID; x++) {
                  if (mask[row + x]) pts.push([x, y]);
                }
              }
              return pts;
            };

            // Find true anatomical joint where `partMask` touches/overlaps (or comes closest to) `bodyMask`!
            const findContactJoint = (partMask, bodyMask, fallbackX, fallbackY) => {
              if (!partMask || !bodyMask) return { px: fallbackX, py: fallbackY };
              let ovX = 0, ovY = 0, ovCnt = 0;
              for (let y = 0; y < GRID; y++) {
                const row = y * GRID;
                for (let x = 0; x < GRID; x++) {
                  if (partMask[row + x] && bodyMask[row + x]) {
                    ovX += x * 2 + 1;
                    ovY += y * 2 + 1;
                    ovCnt++;
                  }
                }
              }
              if (ovCnt >= 2) {
                return { px: ovX / ovCnt, py: ovY / ovCnt };
              }
              const pPts = collectPoints64(partMask);
              const bPts = collectPoints64(bodyMask);
              if (pPts.length === 0 || bPts.length === 0) return { px: fallbackX, py: fallbackY };

              // Subsample if very dense so worst-case stays < 1ms on mobile
              const pStep = Math.max(1, Math.floor(pPts.length / 180));
              const bStep = Math.max(1, Math.floor(bPts.length / 180));
              let minD2 = Infinity;
              for (let i = 0; i < pPts.length; i += pStep) {
                const [px, py] = pPts[i];
                for (let j = 0; j < bPts.length; j += bStep) {
                  const dx = px - bPts[j][0];
                  const dy = py - bPts[j][1];
                  const d2 = dx * dx + dy * dy;
                  if (d2 < minD2) minD2 = d2;
                }
              }
              const thresh = (Math.sqrt(minD2) + 1.8) ** 2;
              let sX = 0, sY = 0, sCnt = 0;
              for (let i = 0; i < pPts.length; i += pStep) {
                const [px, py] = pPts[i];
                for (let j = 0; j < bPts.length; j += bStep) {
                  const [bx, by] = bPts[j];
                  const dx = px - bx, dy = py - by;
                  if (dx * dx + dy * dy <= thresh) {
                    sX += (px + bx); // *2 / 2 = midpoint in 128px space
                    sY += (py + by);
                    sCnt++;
                  }
                }
              }
              if (sCnt > 0) return { px: sX / sCnt, py: sY / sCnt };
              return { px: fallbackX, py: fallbackY };
            };

            // BFS connected-component leg splitter (never chops asymmetric legs in half!)
            const splitLegsAdaptive = (legsCanvas, legsMask, lb) => {
              const visited = new Uint8Array(GRID * GRID);
              const comps = [];
              const q = new Int16Array(GRID * GRID);
              for (let y = 0; y < GRID; y++) {
                for (let x = 0; x < GRID; x++) {
                  const start = y * GRID + x;
                  if (!legsMask[start] || visited[start]) continue;
                  let head = 0, tail = 0;
                  q[tail++] = start;
                  visited[start] = 1;
                  const cells = [];
                  let sx = 0;
                  while (head < tail) {
                    const idx = q[head++];
                    const cx0 = idx % GRID;
                    const cy0 = (idx / GRID) | 0;
                    cells.push(idx);
                    sx += cx0;
                    const nbrs = [
                      cx0 > 0 ? idx - 1 : -1,
                      cx0 + 1 < GRID ? idx + 1 : -1,
                      cy0 > 0 ? idx - GRID : -1,
                      cy0 + 1 < GRID ? idx + GRID : -1,
                    ];
                    for (let k = 0; k < 4; k++) {
                      const ni = nbrs[k];
                      if (ni >= 0 && legsMask[ni] && !visited[ni]) {
                        visited[ni] = 1;
                        q[tail++] = ni;
                      }
                    }
                  }
                  if (cells.length >= 2) {
                    comps.push({ cells, cx: sx / cells.length });
                  }
                }
              }

              const hindCanvas = document.createElement("canvas");
              hindCanvas.width = 128;
              hindCanvas.height = 128;
              const hg = hindCanvas.getContext("2d", { willReadFrequently: true });

              const frontCanvas = document.createElement("canvas");
              frontCanvas.width = 128;
              frontCanvas.height = 128;
              const fg = frontCanvas.getContext("2d", { willReadFrequently: true });

              if (comps.length >= 2) {
                comps.sort((a, b) => a.cx - b.cx);
                const splitIdx = Math.floor(comps.length / 2);
                const drawCompSet = (ctxOut, subset) => {
                  ctxOut.drawImage(legsCanvas, 0, 0);
                  const id = ctxOut.getImageData(0, 0, 128, 128);
                  const keep = new Uint8Array(GRID * GRID);
                  for (const comp of subset) {
                    for (let i = 0; i < comp.cells.length; i++) keep[comp.cells[i]] = 1;
                  }
                  const d = id.data;
                  for (let y = 0; y < 128; y++) {
                    const gy = y >> 1;
                    for (let x = 0; x < 128; x++) {
                      if (!keep[gy * GRID + (x >> 1)]) {
                        d[(y * 128 + x) * 4 + 3] = 0;
                      }
                    }
                  }
                  ctxOut.putImageData(id, 0, 0);
                };
                drawCompSet(hg, comps.slice(0, splitIdx));
                drawCompSet(fg, comps.slice(splitIdx));
              } else {
                // Single merged leg blob: split at lowest vertical ink valley in middle 30%..70%
                const xLo = Math.floor(lb.minX + lb.w * 0.30);
                const xHi = Math.ceil(lb.minX + lb.w * 0.70);
                let bestX = Math.round((lb.minX + lb.maxX) * 0.5);
                let minColInk = Infinity;
                for (let x = xLo; x <= xHi; x++) {
                  const gx = Math.min(GRID - 1, x >> 1);
                  let colInk = 0;
                  for (let gy = 0; gy < GRID; gy++) colInk += legsMask[gy * GRID + gx];
                  if (colInk < minColInk) {
                    minColInk = colInk;
                    bestX = x;
                  }
                }
                hg.drawImage(legsCanvas, 0, 0, bestX + 1, 128, 0, 0, bestX + 1, 128);
                fg.drawImage(legsCanvas, bestX, 0, 128 - bestX, 128, bestX, 0, 128 - bestX, 128);
              }
              return { hindCanvas, frontCanvas };
            };

            // 1. Extract raw quadrant canvases & masks first so we can detect auto-facing!
            const rawParts = {};
            for (const partName of ["body", "head", "tail", "legs"]) {
              const [qx, qy] = ATLAS_QUADS[partName];
              const pc = document.createElement("canvas");
              pc.width = 128;
              pc.height = 128;
              const pg = pc.getContext("2d", { willReadFrequently: true });
              pg.drawImage(c, qx, qy, 128, 128, 0, 0, 128, 128);
              if (partName === "body") pg.clearRect(0, 0, 4, 1);
              const rgba = pg.getImageData(0, 0, 128, 128).data;
              const b = measureAlphaBounds(rgba, 128, 128, false);
              if (!b) continue;
              rawParts[partName] = { canvas: pc, rgba, b, m: extractMask64(rgba) };
            }

            // 2. Auto-detect drawing facing direction! If user drew head on the LEFT of body/tail, flip horizontally!
            let flipHoriz = false;
            if (rawParts.head && rawParts.body) {
              if (rawParts.head.m.cx < rawParts.body.m.cx - 4) flipHoriz = true;
            } else if (rawParts.tail && rawParts.body) {
              if (rawParts.tail.m.cx > rawParts.body.m.cx + 4) flipHoriz = true;
            } else if (rawParts.head && rawParts.tail) {
              if (rawParts.head.m.cx < rawParts.tail.m.cx - 4) flipHoriz = true;
            }

            if (flipHoriz) {
              for (const key of Object.keys(rawParts)) {
                const src = rawParts[key].canvas;
                const fc = document.createElement("canvas");
                fc.width = 128;
                fc.height = 128;
                const fg = fc.getContext("2d", { willReadFrequently: true });
                fg.translate(128, 0);
                fg.scale(-1, 1);
                fg.drawImage(src, 0, 0);
                const rgba = fg.getImageData(0, 0, 128, 128).data;
                const b = measureAlphaBounds(rgba, 128, 128, false);
                if (b) rawParts[key] = { canvas: fc, rgba, b, m: extractMask64(rgba) };
              }
            }

            // 3. Measure overall bounds and solve adaptive contact-point joints against `body`!
            const parts = {};
            let uMinX = 128, uMaxX = -1, uMinY = 128, uMaxY = -1;
            for (const key of Object.keys(rawParts)) {
              const b = rawParts[key].b;
              if (b.minX < uMinX) uMinX = b.minX;
              if (b.maxX > uMaxX) uMaxX = b.maxX;
              if (b.minY < uMinY) uMinY = b.minY;
              if (b.maxY > uMaxY) uMaxY = b.maxY;
            }

            const bodyMask = rawParts.body ? rawParts.body.m.mask : null;

            if (rawParts.body) {
              const b = rawParts.body.b;
              parts.body = {
                bmp: cropCanvasRegion(rawParts.body.canvas, b),
                b,
                px: rawParts.body.m.cx,
                py: rawParts.body.m.cy,
              };
            }

            if (rawParts.head) {
              const b = rawParts.head.b;
              const j = findContactJoint(
                rawParts.head.m.mask,
                bodyMask,
                b.minX + b.w * 0.28,
                b.maxY - b.h * 0.16
              );
              parts.head = { bmp: cropCanvasRegion(rawParts.head.canvas, b), b, px: j.px, py: j.py };
            }

            if (rawParts.tail) {
              const b = rawParts.tail.b;
              const j = findContactJoint(
                rawParts.tail.m.mask,
                bodyMask,
                b.maxX - Math.min(2, b.w * 0.12),
                b.maxY - b.h * 0.15
              );
              parts.tail = { bmp: cropCanvasRegion(rawParts.tail.canvas, b), b, px: j.px, py: j.py };
            }

            if (rawParts.legs) {
              const { hindCanvas, frontCanvas } = splitLegsAdaptive(
                rawParts.legs.canvas,
                rawParts.legs.m.mask,
                rawParts.legs.b
              );
              const hRgba = hindCanvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, 128, 128).data;
              const hb = measureAlphaBounds(hRgba, 128, 128, false);
              if (hb) {
                const hm = extractMask64(hRgba).mask;
                const hj = findContactJoint(hm, bodyMask, hb.minX + hb.w * 0.5, hb.minY + Math.min(3, hb.h * 0.15));
                parts.hindLegs = { bmp: cropCanvasRegion(hindCanvas, hb), b: hb, px: hj.px, py: hj.py };
              }
              const fRgba = frontCanvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, 128, 128).data;
              const fb = measureAlphaBounds(fRgba, 128, 128, false);
              if (fb) {
                const fm = extractMask64(fRgba).mask;
                const fj = findContactJoint(fm, bodyMask, fb.minX + fb.w * 0.5, fb.minY + Math.min(3, fb.h * 0.15));
                parts.frontLegs = { bmp: cropCanvasRegion(frontCanvas, fb), b: fb, px: fj.px, py: fj.py };
              }
            }

            if (uMaxX >= uMinX && uMaxY >= uMinY) {
              const totalW = Math.max(1, uMaxX - uMinX + 1);
              const totalH = Math.max(1, uMaxY - uMinY + 1);
              // Proportional motion scaling factors so chibi/short-legged/big-headed cats move naturally!
              const avgLegH = parts.frontLegs && parts.hindLegs
                ? (parts.frontLegs.b.h + parts.hindLegs.b.h) * 0.5
                : (parts.frontLegs || parts.hindLegs)?.b.h || totalH * 0.25;
              const legAmpScale = Math.max(0.55, Math.min(1.15, (avgLegH / totalH) / 0.28));
              const headW = parts.head ? parts.head.b.w : totalW * 0.35;
              const headAmpScale = Math.max(0.65, Math.min(1.15, 0.38 / Math.max(0.18, headW / totalW)));

              entry.rig4 = {
                parts,
                cx: (uMinX + uMaxX) * 0.5,
                bottomY: uMaxY + 1,
                w: totalW,
                h: totalH,
                legAmpScale,
                headAmpScale,
                autoFlipped: flipHoriz,
              };
            }
          } else {
            // Legacy single-layer 256x256 custom cat
            const data = g.getImageData(0, 0, 256, 256).data;
            const b = measureAlphaBounds(data, 256, 256, false);
            if (b) {
              entry.bitmap = cropCanvasRegion(c, b);
              entry.w = b.w;
              entry.h = b.h;
            } else {
              entry.bitmap = c;
            }
          }
        } catch {
          entry.bitmap = entry.img;
        }
        entry.ready = true;
      };
      entry.img.src = dataUrl;
      if (hdSpriteCache.size > 12) hdSpriteCache.clear();
      hdSpriteCache.set(dataUrl, entry);
      return entry;
    }

    // Crisp 1px pixel micro-VFX on WireGFX240 for custom cats (sweat drop, litter sand, speed lines, dizzy stars, yawn!)
    function drawCustomCatPixelVfx(cx240, cy240, d, pose, t) {
      const x = Math.round(cx240);
      const y = Math.round(cy240);
      if (pose === "poop_squat") {
        if (Math.floor(t * 5) % 2 === 0) {
          gfx.px(x + d * 4, y - 22, C_AQUA);
          gfx.px(x + d * 4, y - 21, C_AQUA);
        }
      } else if (pose === "poop_bury") {
        const sp = Math.floor(t * 16) % 4;
        gfx.px(x + d * (12 + sp), y - 2 - (sp % 2), C_TAN);
        gfx.px(x + d * (15 + sp), y - 4, C_GOLD);
      } else if (pose === "zoomies") {
        gfx.line(x - d * 17, y - 12, x - d * 24, y - 12, C_AQUA);
        gfx.line(x - d * 15, y - 7, x - d * 21, y - 7, C_PINK);
      } else if (pose === "scratch") {
        if (Math.floor(t * 16) % 2 === 0) {
          gfx.px(x + d * 2, y - 18, C_AQUA);
          gfx.px(x + d * 4, y - 20, C_WHITE);
        }
      } else if (pose === "tumble") {
        const sx = Math.round(Math.cos(t * 14) * 6);
        const sy = Math.round(Math.sin(t * 14) * 2);
        gfx.px(x + sx, y - 24 + sy, C_GOLD);
        gfx.px(x - sx, y - 24 - sy, C_AQUA);
      } else if (pose === "yawn") {
        // Cute open neon pink yawn bubble near snout
        gfx.px(x + d * 13, y - 15, C_PINK);
        gfx.px(x + d * 14, y - 16, C_PINK);
        gfx.px(x + d * 14, y - 14, C_PINK);
      } else if (pose === "sleep") {
        if (Math.floor(t * 2) % 2 === 0) {
          const zx = x + 10;
          const zy = y - 18 - (Math.floor(t * 4) % 6);
          gfx.line(zx, zy, zx + 3, zy, C_LILAC);
          gfx.line(zx + 3, zy, zx, zy + 3, C_LILAC);
          gfx.line(zx, zy + 3, zx + 3, zy + 3, C_LILAC);
        }
      } else if (pose === "knead") {
        if (Math.floor(t * 3) % 2 === 0) {
          const hy = y - 24 - (Math.floor(t * 5) % 4);
          gfx.px(x - 1, hy, C_PINK);
          gfx.px(x + 1, hy, C_PINK);
          gfx.px(x, hy + 1, C_PINK);
        }
      }
    }

    // True 2D Skeletal Part Renderer for 4-Part Custom Cats (Head, Body, Hind/Front Legs, Tail — 5 fast GPU blits!)
    function drawRiggedCustomCat(ctx, cubeBox, c, rig, pose, t) {
      const p = rig.parts;
      const dir = c.facing >= 0 ? 1 : -1;
      const scale240 = cubeBox.width / 240;
      const cx = cubeBox.left + ((24 + c.x * 192) / 240) * cubeBox.width;
      const floorY = cubeBox.top + (228 / 240) * cubeBox.height;
      const jumpOff = (c.y * 0.42 / 240) * cubeBox.height;

      // Continuous 58-day physical growth scale (0.64x tiny kitten on Day 1 -> 1.12x full-grown big cat on Day 58+)
      const gScale = Math.max(0.6, Math.min(1.2, c.growthScale || 1));
      const maxW = (36 / 240) * cubeBox.width * gScale;
      const maxH = (30 / 240) * cubeBox.height * gScale;
      const s = Math.min(maxW / rig.w, maxH / rig.h);

      const isWalk = pose === "walk" || pose === "zoomies";
      const isZoomies = pose === "zoomies";
      const isSleep = pose === "sleep";
      const isSunbathe = pose === "sunbathe";
      const isFight = pose === "fight";
      const isStretch = pose === "stretch";
      const isLoaf = pose === "loaf";
      const isGroom = pose === "groom";
      const isPurr = pose === "purr" || pose === "boop";
      const isPoopSquat = pose === "poop_squat";
      const isPoopBury = pose === "poop_bury";
      const isYawn = pose === "yawn";
      const isKnead = pose === "knead";
      const isScratch = pose === "scratch";
      const isWiggle = pose === "wiggle";
      const isTumble = pose === "tumble";
      const isDance = pose === "dance";

      const stride = isWalk ? Math.sin(c.walkPhase) : 0;
      const breath = Math.sin(t * (isSleep ? 1.8 : 2.8));

      let hopY = 0;
      if (isWalk) hopY = -Math.abs(stride) * (isZoomies ? 4.2 : 2.6) * scale240;
      else if (isFight) hopY = -Math.abs(Math.sin(t * 12)) * 4.5 * scale240;
      else if (isPurr) hopY = -Math.abs(Math.sin(t * 5.5)) * 1.8 * scale240;
      else if (isDance) hopY = -Math.abs(Math.sin(t * 10)) * 3.5 * scale240;

      const legAmp = rig.legAmpScale || 1;
      const headAmp = rig.headAmpScale || 1;

      // Per-part hierarchical FK parameters:
      // `body` is the root bone; `head`, `tail`, `hindLegs`, `frontLegs` are children anchored to their
      // true solved contact joints on `body` -> GUARANTEED zero floating/detachment for any hand-drawn proportions!
      let bodyDx = 0, bodyDy = 0, bodyRot = 0, bodySx = 1, bodySy = 1;
      let headDx = 0, headDy = 0, headRot = 0, headSx = 1, headSy = 1;
      let tailDx = 0, tailDy = 0, tailRot = Math.sin(t * 3.2 + c.x * 8) * 0.24;
      let hindDx = 0, hindDy = 0, hindRot = 0, hindSy = 1;
      let frontDx = 0, frontDy = 0, frontRot = 0, frontSy = 1;

      if (isWalk) {
        const amp = (isZoomies ? 0.66 : 0.46) * legAmp;
        hindRot = -stride * amp;
        frontRot = stride * amp;
        bodyRot = Math.sin(c.walkPhase * 2) * 0.04;
        headRot = Math.sin(c.walkPhase * 2) * 0.07 * headAmp;
        tailRot = isZoomies ? -0.42 + Math.sin(t * 16) * 0.14 : Math.sin(t * 9) * 0.34;
      } else if (isSleep) {
        bodySy = 0.72 + breath * 0.03;
        bodySx = 1.06;
        bodyDy = rig.h * 0.16;
        headRot = 0.24 * headAmp;
        tailRot = 0.48 + breath * 0.06;
        hindSy = 0.32;
        frontSy = 0.32;
      } else if (isLoaf) {
        bodyDy = rig.h * 0.1;
        bodySy = 0.92 + breath * 0.025;
        headRot = Math.sin(t * 1.4) * 0.06 * headAmp;
        hindSy = 0.4;
        frontSy = 0.4;
      } else if (isStretch) {
        bodyRot = 0.22;
        bodySx = 1.1;
        bodyDy = rig.h * 0.08;
        headRot = -0.22 * headAmp;
        frontRot = -0.68 * legAmp;
        hindRot = 0.16 * legAmp;
        tailRot = -0.45 + Math.sin(t * 3) * 0.1;
      } else if (isPoopSquat) {
        const shiv = Math.sin(t * 36) * 1.4;
        bodyRot = -0.22;
        bodyDy = rig.h * 0.1;
        bodyDx = shiv;
        headRot = 0.24 * headAmp;
        tailRot = -0.52 + shiv * 0.04;
        hindRot = 0.32 * legAmp;
        frontRot = -0.14 * legAmp;
      } else if (isPoopBury) {
        const scrape = Math.sin(t * 22);
        bodyRot = 0.12;
        headRot = 0.3 * headAmp;
        frontRot = (-0.4 + scrape * 0.52) * legAmp;
        tailRot = Math.sin(t * 10) * 0.3;
      } else if (isYawn) {
        bodySy = 1.04;
        headRot = -0.32 * headAmp;
        headSy = 1.12;
        headSx = 1.06;
        tailRot = Math.sin(t * 2.5) * 0.16;
      } else if (isKnead) {
        const st = Math.sin(t * 7.5);
        bodyDy = Math.abs(st) * 2.2;
        headRot = st * 0.09 * headAmp;
        frontRot = st * 0.34 * legAmp;
        frontDy = -Math.max(0, st) * 3.5;
        tailRot = Math.sin(t * 5) * 0.28;
      } else if (isScratch) {
        const kick = Math.sin(t * 24);
        bodyRot = 0.1;
        headRot = (0.24 + kick * 0.06) * headAmp;
        // Swing hind leg up toward ear cleanly from hip joint (no detachment!)
        hindRot = (-1.08 + kick * 0.24) * Math.min(1.05, legAmp + 0.15);
        tailRot = 0.36;
      } else if (isWiggle) {
        const wig = Math.sin(t * 22);
        bodyRot = 0.2 + wig * 0.07;
        bodyDy = rig.h * 0.1;
        headRot = -0.18 * headAmp;
        tailRot = 0.38 + wig * 0.35;
        hindRot = wig * 0.18 * legAmp;
      } else if (isFight) {
        const swat = Math.sin(t * 16);
        bodyRot = -0.16;
        headRot = -0.08 * headAmp;
        frontRot = (-1.0 + swat * 0.5) * legAmp;
        tailRot = -0.56 + Math.sin(t * 14) * 0.18;
      } else if (isGroom) {
        const lick = Math.sin(t * 7.5);
        headRot = (0.22 + lick * 0.12) * headAmp;
        frontRot = (-0.95 + lick * 0.26) * legAmp;
      } else if (isPurr) {
        headRot = Math.sin(t * 5) * 0.15 * headAmp;
        bodySy = 1 + breath * 0.03;
        tailRot = Math.sin(t * 6.5) * 0.34;
      } else if (isSunbathe) {
        const kick = Math.sin(t * 3.4);
        hindRot = kick * 0.3 * legAmp;
        frontRot = -kick * 0.3 * legAmp;
        headRot = -0.16 * headAmp;
        tailRot = Math.sin(t * 2.6) * 0.3;
      } else if (isDance) {
        const sway = Math.sin(t * 10);
        bodyRot = -0.68 + sway * 0.14;
        bodyDy = -rig.h * 0.08;
        headRot = (0.55 + sway * 0.2) * headAmp;
        frontRot = (-0.75 + Math.sin(t * 14) * 0.42) * legAmp;
        hindRot = 0.58; // Planted hind legs supporting upright dance!
        tailRot = 0.45 + sway * 0.32;
      } else {
        // Sit idle: gentle breathing, curious head look & continuous tail wag!
        bodySy = 1 + breath * 0.025;
        headRot = Math.sin(t * 1.6) * 0.09 * headAmp;
      }

      // Root body pivot in atlas coordinates (falls back to rig center if body layer omitted)
      const rootPx = p.body ? p.body.px : rig.cx;
      const rootPy = p.body ? p.body.py : rig.bottomY - rig.h * 0.45;

      function drawChildPart(partObj, dx, dy, rot, sx, sy) {
        if (!partObj) return;
        const { bmp, b, px, py } = partObj;
        ctx.save();
        // Position child joint relative to parent `body` pivot -> child NEVER separates when body rotates/moves!
        ctx.translate((px - rootPx + dx) * s, (py - rootPy + dy) * s);
        if (rot) ctx.rotate(rot);
        if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
        ctx.drawImage(bmp, (b.minX - px) * s, (b.minY - py) * s, b.w * s, b.h * s);
        ctx.restore();
      }

      ctx.save();
      try {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "medium";
        ctx.translate(cx, floorY + jumpOff + hopY);
        ctx.scale(dir, 1);

        if (isTumble) {
          const halfH = rig.h * s * 0.5;
          ctx.translate(0, -halfH);
          ctx.rotate(t * 10 * dir);
          ctx.translate(0, halfH);
          hindRot = Math.sin(t * 24) * 0.55 * legAmp;
          frontRot = -Math.sin(t * 24) * 0.55 * legAmp;
          tailRot = Math.cos(t * 20) * 0.45;
        } else if (isSunbathe) {
          ctx.translate(0, -rig.h * s * 0.85);
          ctx.scale(1, -0.88);
        }

        // Hierarchical root transform on `body`: all attached limbs/head/tail ride cleanly on the body bone!
        ctx.translate((rootPx - rig.cx + bodyDx) * s, (rootPy - rig.bottomY + bodyDy) * s);
        if (bodyRot) ctx.rotate(bodyRot);
        if (bodySx !== 1 || bodySy !== 1) ctx.scale(bodySx, bodySy);

        // Render in natural painter's order: tail -> hindLegs -> body -> frontLegs -> head!
        drawChildPart(p.tail, tailDx, tailDy, tailRot, 1, 1);
        drawChildPart(p.hindLegs, hindDx, hindDy, hindRot, 1, hindSy);
        if (p.body) {
          const { bmp, b, px, py } = p.body;
          ctx.drawImage(bmp, (b.minX - px) * s, (b.minY - py) * s, b.w * s, b.h * s);
        }
        drawChildPart(p.frontLegs, frontDx, frontDy, frontRot, 1, frontSy);
        drawChildPart(p.head, headDx, headDy, headRot, headSx, headSy);
      } finally {
        ctx.restore();
      }
    }

    // Render native 256x256 HD hand-drawn cat directly on HD ctx (4-part skeletal rig OR legacy single bitmap)
    function drawHdCustomCat(ctx, cubeBox, c, pose, t) {
      const entry = getHdSpriteEntry(c.customSprite);
      if (!entry.ready) return;
      if (entry.rig4) {
        drawRiggedCustomCat(ctx, cubeBox, c, entry.rig4, pose, t);
        return;
      }
      if (!entry.bitmap) return;

      const isWalk = pose === "walk" || pose === "zoomies";
      const isSleep = pose === "sleep";
      const isPurr = pose === "purr" || pose === "boop" || pose === "knead";
      const isLoaf = pose === "loaf";
      const isGroom = pose === "groom" || pose === "scratch";
      const isStretch = pose === "stretch" || pose === "yawn";
      const isSunbathe = pose === "sunbathe";
      const isFight = pose === "fight" || pose === "poop_bury";
      const isSquat = pose === "poop_squat" || pose === "wiggle";
      const isTumble = pose === "tumble";
      const isDance = pose === "dance";

      const dir = c.facing >= 0 ? 1 : -1;
      const stride = isWalk ? Math.sin(c.walkPhase) : 0;
      const breath = Math.sin(t * (isSleep ? 1.8 : 2.8));

      const scale240 = cubeBox.width / 240;
      const cx = cubeBox.left + ((24 + c.x * 192) / 240) * cubeBox.width;
      const floorY = cubeBox.top + (228 / 240) * cubeBox.height;
      const jumpOff = (c.y * 0.42 / 240) * cubeBox.height;
      const hop = isWalk
        ? -Math.abs(Math.sin(c.walkPhase)) * 4.5 * scale240
        : isFight
          ? -Math.abs(Math.sin(t * 12)) * 6.0 * scale240
          : isPurr
            ? -Math.abs(Math.sin(t * 5.5)) * 2.5 * scale240
            : 0;

      // Continuous 58-day physical growth scale matching wireframe cat
      const gScale = Math.max(0.6, Math.min(1.2, c.growthScale || 1));
      const maxW = (34 / 240) * cubeBox.width * gScale;
      const maxH = (28 / 240) * cubeBox.height * gScale;
      const fitScale = Math.min(maxW / entry.w, maxH / entry.h);
      const drawW = Math.max(8, entry.w * fitScale);
      const drawH = Math.max(8, entry.h * fitScale);

      ctx.save();
      try {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "medium";
        ctx.translate(cx, floorY + jumpOff + hop);
        ctx.scale(dir, 1);

        if (isSunbathe) {
          ctx.translate(0, -drawH * 0.85);
          ctx.scale(1, -0.88);
        } else if (isSleep) {
          ctx.scale(1.06, 0.68 + breath * 0.03);
        } else if (isSquat) {
          const wigX = Math.sin(t * 20) * 1.6 * scale240;
          ctx.translate(wigX, 0);
          ctx.scale(1.04, 0.84);
        } else if (isTumble) {
          // Smooth spinning tumble (safe & fast 1-blit GPU draw!)
          ctx.translate(0, -drawH * 0.5);
          ctx.rotate(t * 10 * dir);
          ctx.translate(0, drawH * 0.5);
        } else if (isDance) {
          ctx.rotate(Math.sin(t * 10) * 0.16);
          ctx.translate(0, -Math.abs(Math.sin(t * 10)) * 4 * scale240);
        }

        // Fast 1-blit path for non-striding poses (cuts Canvas2D drawImage calls by 94%!)
        const needsLimbStrips = isWalk || isFight || isStretch || isGroom || isSunbathe || isLoaf;
        if (!needsLimbStrips) {
          const sy = isSleep ? 1 : 1 + breath * 0.018;
          ctx.drawImage(entry.bitmap, -drawW * 0.5, -drawH * sy, drawW, drawH * sy);
          return;
        }

        // Fast 6-strip watertight rigging for active limb animations (still 3x faster than 16 strips!)
        const STRIPS = 6;
        const srcStripH = entry.h / STRIPS;
        const dstStripH = drawH / STRIPS;
        const overlap = 1.4;

        for (let s = 0; s < STRIPS; s++) {
          const v = (s + 0.5) / STRIPS;
          const sy = s * srcStripH;
          const sh = Math.min(entry.h - sy, srcStripH + 1.5);
          const dyBase = -drawH + s * dstStripH;
          const legW = v > 0.62 ? (v - 0.62) / 0.38 : 0;
          const headW = v < 0.45 ? (0.45 - v) / 0.45 : 0;

          if (legW > 0) {
            const halfSrcW = entry.w * 0.5;
            const halfDstW = drawW * 0.5;
            for (let half = 0; half < 2; half++) {
              const isFront = half === 1;
              const sx = half * halfSrcW;
              const sw = Math.min(entry.w - sx, halfSrcW + 1);
              let dx = -drawW * 0.5 + half * halfDstW;
              let dy = dyBase;

              if (isWalk) {
                const ph = isFront ? stride : -stride;
                dx += legW * ph * drawW * 0.14;
                dy -= legW * Math.max(0, ph) * drawH * 0.1;
              } else if (isFight && isFront) {
                dx += legW * (drawW * 0.14 + Math.sin(t * 16) * drawW * 0.08);
                dy -= legW * (drawH * 0.14 + Math.cos(t * 16) * drawH * 0.08);
              } else if (isStretch) {
                dx += isFront ? legW * drawW * 0.16 : -legW * drawW * 0.08;
              } else if (isGroom && isFront) {
                dx += legW * drawW * 0.08;
                dy -= legW * (drawH * 0.18 - Math.sin(t * 7.5) * drawH * 0.06);
              } else if (isSunbathe) {
                dy += legW * Math.sin(t * 3.4 + (isFront ? 0 : 1.7)) * drawH * 0.08;
              } else if (isLoaf) {
                dy -= legW * drawH * 0.12;
                dx += (isFront ? -1 : 1) * legW * drawW * 0.08;
              }

              ctx.drawImage(entry.bitmap, sx, sy, sw, sh, dx, dy, halfDstW + overlap, dstStripH + overlap);
            }
            continue;
          }

          let dx = -drawW * 0.5;
          let dy = dyBase;
          let wMul = 1;
          if (isStretch) {
            dx += (1 - v) * drawW * 0.06;
            dy += headW * drawH * 0.14;
            wMul = 1.08;
          } else if (isFight) {
            dy -= Math.sin(v * Math.PI) * drawH * 0.06;
          } else if (isWalk) {
            dx += headW * drawW * 0.04;
            dy += Math.sin(c.walkPhase * 2 + v * 2) * drawH * 0.025;
          } else if (isGroom) {
            dy += headW * (drawH * 0.05 + Math.sin(t * 7.5) * drawH * 0.03);
          }

          ctx.drawImage(entry.bitmap, 0, sy, entry.w, sh, dx, dy, drawW * wMul, dstStripH + overlap);
        }
      } finally {
        ctx.restore();
      }
    }

    // 5 Vivid Pure-Black OLED Micro-Ecosystem Atmospheric Themes!
    function drawAtmosphere(t, theme) {
      if (theme === "rain") {
        // 🌧️ Cyber Rain: minimal glowing neon skyline dots + diagonal cyan/magenta rain + floor ripples!
        const towers = [
          [16, 152, 18], [40, 138, 22], [72, 160, 14], [148, 144, 20], [178, 132, 24], [208, 156, 16],
        ];
        for (let i = 0; i < towers.length; i++) {
          const [tx, ty, tw] = towers[i];
          gfx.line(tx, ty, tx + tw, ty, C_DIMBLUE);
          gfx.line(tx, ty, tx, 228, C_DIMBLUE);
          gfx.line(tx + tw, ty, tx + tw, 228, C_DIMBLUE);
          // Glowing neon cyberpunk windows
          for (let wy = ty + 6; wy < 216; wy += 9) {
            if ((wy + i * 7) % 3 !== 0) {
              const col = (wy + i) % 2 === 0 ? C_AQUA : (i % 2 === 0 ? C_PINK : C_GOLD);
              gfx.px(tx + 4 + ((wy * 3) % Math.max(4, tw - 8)), wy, col);
              gfx.px(tx + 5 + ((wy * 3) % Math.max(4, tw - 8)), wy, col);
            }
          }
        }
        // Diagonal glowing neon rain streaks + floor splash ripples
        for (let i = 0; i < 20; i++) {
          const speed = 120 + (i % 4) * 28;
          const phase = (t * speed + i * 43) % 224;
          const rx = Math.round(((i * 37 + phase * 0.25 + state.tilt * 24) % 228) + 6);
          const ry = Math.round(phase + 4);
          const col = i % 5 === 0 ? C_PINK : i % 3 === 0 ? C_SKY : C_AQUA;
          gfx.line(rx, ry, rx + 2, ry + 7, col);
          if (ry > 214) {
            const rad = Math.min(5, Math.floor((ry - 214) * 0.5));
            gfx.line(rx - rad, 228, rx + rad, 228, col);
            if (rad <= 2) gfx.px(rx, 226, C_WHITE);
          }
        }
        return;
      }

      if (theme === "sakura") {
        // 🌸 Sakura Glow: glowing neon blossom branch in upper-right + drifting electric pink/lilac petals!
        gfx.line(236, 18, 188, 42, C_LAV);
        gfx.line(188, 42, 152, 54, C_LAV);
        gfx.line(188, 42, 174, 70, C_LILAC);
        gfx.line(212, 30, 198, 62, C_LAV);
        const buds = [
          [150, 54], [162, 48], [174, 70], [186, 40], [198, 62], [212, 32], [224, 24], [168, 56], [206, 46],
        ];
        for (let i = 0; i < buds.length; i++) {
          const [bx, by] = buds[i];
          const glow = Math.floor(t * 3 + i) % 2 === 0 ? C_PINK : C_LILAC;
          gfx.px(bx, by, C_WHITE);
          gfx.px(bx - 1, by, glow);
          gfx.px(bx + 1, by, glow);
          gfx.px(bx, by - 1, glow);
          gfx.px(bx, by + 1, glow);
        }
        // Drifting neon sakura petals
        for (let i = 0; i < 18; i++) {
          const py = Math.round((t * (18 + (i % 5) * 6) + i * 29) % 218) + 8;
          const sway = Math.sin(t * 2.1 + i * 1.3) * 14;
          const px = Math.round(((230 - ((t * 14 + i * 41) % 224) + sway + state.tilt * 20) + 240) % 232) + 4;
          const col = i % 4 === 0 ? C_WHITE : i % 2 === 0 ? C_PINK : C_LILAC;
          gfx.px(px, py, col);
          gfx.px(px + 1, py + (i % 2), col);
        }
        // Subtle glowing blossom floor petals
        for (let i = 0; i < 8; i++) {
          const fx = 18 + i * 28;
          gfx.px(fx, 229, i % 2 === 0 ? C_PINK : C_LILAC);
          gfx.px(fx + 2, 230, C_CREAM);
        }
        return;
      }

      if (theme === "starry") {
        // ✨ Starry Fireflies: glowing crescent moon + multi-color cyber stars + shooting star + pulsing fireflies!
        const mx = 36, my = 38;
        gfx.circle(mx, my, 9, C_GOLD);
        for (let dy = -9; dy <= 9; dy++) {
          for (let dx = -9; dx <= 9; dx++) {
            const d1 = dx * dx + dy * dy;
            const d2 = (dx - 4) * (dx - 4) + (dy + 2) * (dy + 2);
            if (d1 <= 82 && d2 > 66) gfx.px(mx + dx, my + dy, d1 > 64 ? C_GOLD : C_CREAM);
          }
        }
        // Twinkling jewel stars
        const starCols = [C_WHITE, C_AQUA, C_PINK, C_GOLD, C_LILAC];
        for (let i = 0; i < 16; i++) {
          const sx = 18 + ((i * 53 + 17) % 204);
          const sy = 14 + ((i * 31 + 11) % 118);
          const tw = Math.floor(t * 3.5 + i * 1.7) % 3;
          const col = starCols[i % starCols.length];
          gfx.px(sx, sy, col);
          if (tw === 0) {
            gfx.px(sx - 1, sy, col);
            gfx.px(sx + 1, sy, col);
            gfx.px(sx, sy - 1, col);
            gfx.px(sx, sy + 1, col);
          }
        }
        // Periodic golden shooting star!
        const shootCycle = t % 5.5;
        if (shootCycle < 0.7) {
          const u = shootCycle / 0.7;
          const sx = Math.round(190 - u * 120);
          const sy = Math.round(22 + u * 54);
          gfx.line(sx, sy, sx + 14, sy - 6, C_GOLD);
          gfx.px(sx, sy, C_WHITE);
        }
        // Pulsing bioluminescent emerald/gold/cyan fireflies floating low
        for (let i = 0; i < 9; i++) {
          const fx = Math.round(24 + ((i * 47) % 192) + Math.sin(t * (1.1 + (i % 3) * 0.4) + i) * 18);
          const fy = Math.round(135 + ((i * 29) % 82) + Math.cos(t * 1.4 + i * 2) * 10);
          const bright = Math.sin(t * 4 + i * 1.9) > -0.2;
          if (bright) {
            const fc = i % 3 === 0 ? C_LEAF : i % 3 === 1 ? C_GOLD : C_AQUA;
            gfx.px(fx, fy, C_WHITE);
            gfx.px(fx - 1, fy, fc);
            gfx.px(fx + 1, fy, fc);
            gfx.px(fx, fy - 1, fc);
            gfx.px(fx, fy + 1, fc);
          }
        }
        return;
      }

      if (theme === "hearth") {
        // 🔥 Cozy Hearth: glowing pixel campfire/fireplace on right + flickering flames + rising embers!
        const hx = 204, hy = 228;
        // Logs
        gfx.line(hx - 14, hy, hx + 12, hy - 5, C_BROWN);
        gfx.line(hx - 12, hy - 5, hx + 14, hy, C_TAN);
        // Animated flickering multi-layer neon flame!
        const fl1 = Math.round(Math.sin(t * 14) * 3);
        const fl2 = Math.round(Math.cos(t * 18) * 2);
        gfx.line(hx - 9, hy - 4, hx - 4 + fl2, hy - 20 + fl1, C_CRIMSON);
        gfx.line(hx + 9, hy - 4, hx + 4 + fl2, hy - 19 - fl1, C_CRIMSON);
        gfx.line(hx - 6, hy - 4, hx + fl1, hy - 24 + fl2, C_CORAL);
        gfx.line(hx + 6, hy - 4, hx + fl1, hy - 24 + fl2, C_CORAL);
        gfx.line(hx - 3, hy - 4, hx + fl2, hy - 16 - fl1, C_GOLD);
        gfx.line(hx + 3, hy - 4, hx + fl2, hy - 16 - fl1, C_GOLD);
        gfx.line(hx - 1, hy - 5, hx, hy - 11 + fl2, C_WHITE);
        gfx.line(hx + 1, hy - 5, hx, hy - 11 + fl2, C_WHITE);
        // Rising glowing embers
        for (let i = 0; i < 12; i++) {
          const ey = Math.round(212 - ((t * (24 + (i % 4) * 9) + i * 19) % 165));
          const ex = Math.round(hx + Math.sin(t * 2.5 + i * 1.4) * (10 + (212 - ey) * 0.12));
          const ec = i % 3 === 0 ? C_GOLD : i % 3 === 1 ? C_CORAL : C_CRIMSON;
          gfx.px(ex, ey, ec);
          if (ey > 165) gfx.px(ex, ey + 1, C_GOLD);
        }
        // Warm shimmer line along the floor
        for (let sx = 156; sx < 226; sx += 5) {
          if ((sx + Math.floor(t * 8)) % 2 === 0) gfx.px(sx, 230, C_CORAL);
        }
        return;
      }

      // 🌿 Default "meadow" (Vivid Bioluminescent Neon Meadow!)
      for (let i = 0; i < 10; i++) {
        const y = 224 - Math.trunc((t * (10 + (i % 3) * 3) + i * 31) % 210);
        const x = Math.round(16 + ((i * 53) % 208) + 4 * Math.sin(t * 1.2 + i));
        const col = i % 3 === 0 ? C_AQUA : i % 3 === 1 ? C_LILAC : C_DIMBLUE;
        gfx.px(x, y, col);
        if (i % 2 === 0) gfx.px(x + 1, y, C_DIMBLUE);
      }
      drawButterfly(t);
      drawGrass(t);
    }

    // Growth unlock Lv.2+: Neon Pixel Cardboard Box in left corner!
    function drawCardboardBox() {
      const bx = 36, by = 228;
      // Front box face
      gfx.line(bx - 12, by, bx + 12, by, C_TAN);
      gfx.line(bx - 12, by - 13, bx + 12, by - 13, C_GOLD);
      gfx.line(bx - 12, by, bx - 12, by - 13, C_TAN);
      gfx.line(bx + 12, by, bx + 12, by - 13, C_TAN);
      // Open tilted flaps
      gfx.line(bx - 12, by - 13, bx - 17, by - 18, C_GOLD);
      gfx.line(bx + 12, by - 13, bx + 17, by - 18, C_GOLD);
      // Tiny glowing neon paw print on box front!
      gfx.px(bx, by - 6, C_PINK);
      gfx.px(bx - 2, by - 8, C_AQUA);
      gfx.px(bx, by - 9, C_AQUA);
      gfx.px(bx + 2, by - 8, C_AQUA);
    }

    // Growth unlock Lv.3+: Tiny 7x4 Floating Golden Pixel Crown!
    function drawPixelCrown(cx, topY) {
      const x0 = Math.round(cx) - 3;
      const y0 = Math.round(topY);
      gfx.line(x0, y0 + 3, x0 + 6, y0 + 3, C_GOLD);
      gfx.line(x0, y0 + 2, x0 + 6, y0 + 2, C_GOLD);
      gfx.px(x0, y0, C_GOLD);
      gfx.px(x0, y0 + 1, C_GOLD);
      gfx.px(x0 + 3, y0, C_WHITE);
      gfx.px(x0 + 3, y0 + 1, C_GOLD);
      gfx.px(x0 + 6, y0, C_GOLD);
      gfx.px(x0 + 6, y0 + 1, C_GOLD);
      gfx.px(x0 + 2, y0 + 2, C_PINK);
      gfx.px(x0 + 4, y0 + 2, C_AQUA);
    }

    // Rare Mysterious Visitors: UFO (with tractor beam!), Neon Mouse, & Firefly Swarm!
    function drawVisitor(v, t) {
      if (!v) return;
      if (v.type === "ufo") {
        const ux = Math.round(24 + v.x * 192);
        const uy = Math.round(44 + Math.sin(t * 4) * 3);
        // Tractor beam cone while hovering over cat!
        if (v.beaming) {
          for (let row = 0; row < 28; row++) {
            const u = row / 28;
            const by = uy + 6 + row * 6;
            if (by > 228) break;
            const halfW = Math.round(4 + u * 18);
            const col = (row + Math.floor(t * 10)) % 2 === 0 ? C_AQUA : C_LEAF;
            gfx.px(ux - halfW, by, col);
            gfx.px(ux + halfW, by, col);
            if (row % 3 === 0) gfx.line(ux - halfW + 2, by, ux + halfW - 2, by, C_DIMBLUE);
          }
        }
        // Neon glass dome
        gfx.line(ux - 3, uy - 4, ux + 3, uy - 4, C_AQUA);
        gfx.line(ux - 4, uy - 3, ux + 4, uy - 3, C_SKY);
        gfx.px(ux - 1, uy - 3, C_WHITE);
        // Saucer rim + rotating rainbow lights
        gfx.line(ux - 8, uy - 1, ux + 8, uy - 1, C_LILAC);
        gfx.line(ux - 9, uy, ux + 9, uy, C_WHITE);
        gfx.line(ux - 7, uy + 1, ux + 7, uy + 1, C_LAV);
        const phase = Math.floor(t * 8) % 3;
        gfx.px(ux - 5, uy, phase === 0 ? C_PINK : C_GOLD);
        gfx.px(ux, uy, phase === 1 ? C_LEAF : C_AQUA);
        gfx.px(ux + 5, uy, phase === 2 ? C_GOLD : C_PINK);
        return;
      }

      if (v.type === "mouse") {
        const mx = Math.round(24 + v.x * 192);
        const my = 227;
        const d = v.vx >= 0 ? 1 : -1;
        const wiggle = Math.floor(t * 18) % 2;
        // Cute glowing neon mouse silhouette!
        gfx.line(mx - d * 4, my - 1, mx + d * 4, my - 1, C_CREAM);
        gfx.line(mx - d * 3, my - 2, mx + d * 3, my - 2, C_WHITE);
        gfx.line(mx - d * 2, my - 3, mx + d * 2, my - 3, C_LILAC);
        // Pink ear + shiny eye + pink nose
        gfx.px(mx + d * 2, my - 4, C_PINK);
        gfx.px(mx + d * 3, my - 2, C_AQUA);
        gfx.px(mx + d * 5, my - 1, C_PINK);
        // Wiggly neon tail
        gfx.line(mx - d * 4, my - 1, mx - d * 9, my - 2 - wiggle, C_PINK);
        return;
      }

      if (v.type === "firefly_swarm") {
        const cx = 24 + v.x * 192;
        const cy = 115 + Math.sin(t * 1.8) * 28;
        const cols = [C_GOLD, C_LEAF, C_AQUA, C_PINK, C_WHITE];
        for (let i = 0; i < 8; i++) {
          const ang = t * (2.6 + (i % 3) * 0.6) + i * 0.85;
          const fx = Math.round(cx + Math.cos(ang) * (14 + (i % 3) * 10));
          const fy = Math.round(cy + Math.sin(ang * 1.4) * (10 + (i % 2) * 8));
          const c565 = cols[i % cols.length];
          gfx.px(fx, fy, C_WHITE);
          if ((Math.floor(t * 6) + i) % 2 === 0) {
            gfx.px(fx - 1, fy, c565);
            gfx.px(fx + 1, fy, c565);
            gfx.px(fx, fy - 1, c565);
            gfx.px(fx, fy + 1, c565);
          }
        }
      }
    }

    // Inner-glass pixel condensation fog & cute neon pawprints (wipe with finger/cursor to clean!)
    function drawGlassSmudges(smudges) {
      if (!Array.isArray(smudges) || smudges.length === 0) return;
      for (const sm of smudges) {
        const sx = Math.round(24 + sm.x * 192);
        const sy = Math.round(32 + sm.y * 176);
        if (sm.kind === "paw") {
          // Cute translucent glowing cyan/pink pixel cat pawprint pressed on the glass!
          const col = sm.col === 1 ? C_PINK : C_SKY;
          gfx.line(sx - 2, sy + 1, sx + 2, sy + 1, col);
          gfx.line(sx - 3, sy + 2, sx + 3, sy + 2, col);
          gfx.line(sx - 2, sy + 3, sx + 2, sy + 3, col);
          // 4 tiny toe beans!
          gfx.px(sx - 4, sy - 1, col);
          gfx.px(sx - 1, sy - 2, col);
          gfx.px(sx + 2, sy - 2, col);
          gfx.px(sx + 4, sy - 1, col);
        } else {
          // Delicate stippled pixel frost/condensation fog patch
          for (let dy = -7; dy <= 7; dy += 2) {
            for (let dx = -9; dx <= 9; dx += 2) {
              const dist2 = (dx * dx) / 88 + (dy * dy) / 54;
              if (dist2 <= 1 && ((dx + dy + sm.seed) & 2) === 0) {
                gfx.px(sx + dx, sy + dy, dist2 < 0.45 ? C_STEAM : C_DIMBLUE);
              }
            }
          }
        }
      }
    }

    // presentCats: array of { id, colorIdx, customSprite, presence, x, y, vx, facing, walkPhase, habit, mood, isBlinking, level }
    function render(ctx, cubeBox, presentCats, sharedProps, dt, t, prismMode, showPrismGuide = false) {
      const clampedDt = Math.min(0.08, dt);
      state.tilt += 0.09 * (state.targetTilt - state.tilt);
      state.targetTilt *= Math.pow(0.84, clampedDt);

      gfx.clear();

      const theme = getThemeName();
      drawAtmosphere(t, theme);

      // Show unlocked Lv.2+ neon cardboard box when any present cat reached Lv.2!
      const maxLevel = presentCats.reduce((mx, c) => Math.max(mx, c.level || 1), 1);
      if (maxLevel >= 2) drawCardboardBox();

      updateAndDrawYarn(clampedDt, presentCats);

      // Crisp coiled steaming pixel poop (7x5) with animated rising stink/steam wisps!
      function drawPixelPoop(px, py, tNow) {
        const x0 = Math.round(px);
        const y0 = Math.round(py);
        // Base tier
        gfx.line(x0 - 3, y0, x0 + 3, y0, C_BROWN);
        gfx.line(x0 - 3, y0 - 1, x0 + 3, y0 - 1, C_BROWN);
        // Mid coil + highlight
        gfx.line(x0 - 2, y0 - 2, x0 + 2, y0 - 2, C_BROWN);
        gfx.px(x0 - 1, y0 - 2, C_TAN);
        // Top swirl tip
        gfx.line(x0 - 1, y0 - 3, x0 + 1, y0 - 3, C_BROWN);
        gfx.px(x0, y0 - 4, C_TAN);
        // Animated rising wavy pixel steam wisps
        const wave = Math.floor(tNow * 5) % 2;
        const rise = Math.floor(tNow * 4) % 3;
        gfx.px(x0 - 2 + wave, y0 - 6 - rise, C_STEAM);
        gfx.px(x0 - 1 - wave, y0 - 8 - rise, C_MOSS);
        gfx.px(x0 + 2 - wave, y0 - 7 - ((rise + 1) % 3), C_STEAM);
      }

      // Draw any unscooped pixel poops on the floor
      if (Array.isArray(sharedProps.poops)) {
        for (const p of sharedProps.poops) {
          const ppx = 24 + p.x * 192;
          drawPixelPoop(ppx, 228, t);
        }
      }

      // Minimalist golden 1px pixel fish treat
      if (sharedProps.fish && !sharedProps.fish.eaten) {
        const fx = Math.round(24 + sharedProps.fish.x * 192);
        const fy = Math.round(224 + sharedProps.fish.y * 0.65);
        gfx.line(fx - 4, fy, fx + 4, fy - 2, C_GOLD);
        gfx.line(fx - 4, fy, fx + 4, fy + 2, C_GOLD);
        gfx.line(fx + 4, fy - 2, fx + 7, fy, C_CREAM);
        gfx.line(fx + 4, fy + 2, fx + 7, fy, C_CREAM);
        gfx.line(fx - 4, fy, fx - 8, fy - 3, C_CORAL);
        gfx.line(fx - 4, fy, fx - 8, fy + 3, C_CORAL);
      }

      // Crisp 1px laser dot
      if (sharedProps.laser && sharedProps.laser.active) {
        const lx = Math.round(16 + sharedProps.laser.x * 208);
        const ly = Math.round(24 + sharedProps.laser.y * 198);
        gfx.circle(lx, ly, 2, C_CORAL);
        gfx.px(lx, ly, C_WHITE);
      }

      // Diagonal minimalist pixel sunbeam when cats are sunbathing together!
      if (sharedProps.social && sharedProps.social.type === "sunbathe") {
        const sx = Math.round(24 + sharedProps.social.x * 192);
        for (let r = 0; r < 5; r++) {
          const topX = sx - 28 + r * 14 - 38;
          const botX = sx - 24 + r * 12;
          for (let step = 0; step < 26; step++) {
            const u = step / 26;
            const px = Math.round(topX + (botX - topX) * u);
            const py = Math.round(14 + 212 * u);
            if ((step + Math.floor(t * 4 + r)) % 3 === 0) {
              gfx.px(px, py, step % 2 === 0 ? C_GOLD : C_CREAM);
            }
          }
        }
      }

      if (sharedProps.visitor) {
        drawVisitor(sharedProps.visitor, t);
      }

      // Draw ONLY the real synced cats currently on this screen!
      const hdCatsToOverlay = [];
      for (const c of presentCats) {
        if (c.presence === "away") continue;
        const cx240 = 24 + c.x * 192;
        const cy240 = 228 + c.y * 0.42;
        const isMoving = Math.abs(c.vx) > 0.015 || c.presence === "exiting" || c.presence === "entering";
        let pose = "sit";
        if (c.tumbleTimer > 0) pose = "tumble";
        else if (c.socialPose) pose = c.socialPose;
        else if (c.habit === "zoomies") pose = "zoomies";
        else if (c.habit === "poop_squat") pose = "poop_squat";
        else if (c.habit === "poop_bury") pose = "poop_bury";
        else if (c.habit === "wiggle") pose = "wiggle";
        else if (c.mood === "sleepy" && !isMoving) pose = "sleep";
        else if (isMoving) pose = "walk";
        else if (c.mood === "purring" || c.mood === "happy") pose = "purr";
        else if (c.habit === "stretch") pose = "stretch";
        else if (c.habit === "groom") pose = "groom";
        else if (c.habit === "loaf") pose = "loaf";
        else if (c.habit === "yawn") pose = "yawn";
        else if (c.habit === "knead") pose = "knead";
        else if (c.habit === "scratch") pose = "scratch";

        if (c.customSprite && c.customSprite.startsWith("data:image/")) {
          // Defer native HD/4-Part Rigged custom cat to Retina overlay + draw crisp pixel micro-VFX on gfx!
          drawCustomCatPixelVfx(cx240, cy240, c.facing >= 0 ? 1 : -1, pose, t);
          hdCatsToOverlay.push({ c, pose });
        } else if (c.customSprite && (c.customSprite.length === 256 || c.customSprite.length === 576)) {
          drawCustomSpriteCat(
            cx240,
            cy240,
            c.facing >= 0 ? 1 : -1,
            c.customSprite,
            pose,
            c.walkPhase,
            t,
            c.isBlinking
          );
        } else {
          drawWireCat(
            cx240,
            cy240,
            c.facing >= 0 ? 1 : -1,
            pose,
            c.walkPhase,
            t,
            getPaletteByIdx(c.colorIdx),
            c.isBlinking,
            c.growthScale || 1
          );
        }

        // Lv.4 (Day 58+ Adult Cat) Prismatic Stardust Aura while moving or jumping!
        const gScale = Math.max(0.6, Math.min(1.2, c.growthScale || 1));
        if ((c.level || 1) >= 4 && (isMoving || c.y < -2)) {
          const trailCols = [C_AQUA, C_PINK, C_GOLD, C_LEAF];
          for (let s = 1; s <= 3; s++) {
            const tx = Math.round(cx240 - (c.facing >= 0 ? 1 : -1) * (10 + s * 5));
            const ty = Math.round(cy240 - 4 - ((Math.floor(t * 14) + s * 3) % 10));
            gfx.px(tx, ty, trailCols[(Math.floor(t * 10) + s) % trailCols.length]);
          }
        }

        // Day 21+ Floating Golden Pixel Crown + Crisp 9x6 IP Country Flag scaled cleanly to cat height!
        const hasCrown = (c.level || 1) >= 3;
        const headBob = Math.round(Math.sin(t * 2.4 + cx240 * 0.05));
        const earOffset = pose === "sleep" || pose === "sunbathe" ? 16 : pose === "fight" ? 28 : 26;
        const baseOverheadY = Math.round(cy240 - earOffset * gScale - 8) + headBob;
        if (hasCrown) {
          drawPixelCrown(cx240, baseOverheadY);
        }
        if (c.country) {
          drawPixelFlag(cx240, hasCrown ? baseOverheadY - 9 : baseOverheadY - 2, c.country);
        }
      }

      // Cute 1px social VFX between two interacting cats!
      if (sharedProps.social) {
        const soc = sharedProps.social;
        const mx = Math.round(24 + soc.x * 192);
        const my = 204;
        if (soc.type === "fight") {
          // Animated comic clash sparks between swatting paws!
          const rot = Math.floor(t * 12) % 2;
          gfx.line(mx - 5, my - 4 + rot, mx + 5, my + 4 - rot, C_GOLD);
          gfx.line(mx - 5, my + 4 - rot, mx + 5, my - 4 + rot, C_CORAL);
          gfx.px(mx, my - 7, C_WHITE);
          gfx.px(mx + 6, my - 5, C_PINK);
          gfx.px(mx - 6, my - 5, C_AQUA);
        } else if (soc.type === "boop") {
          // Twinkling pink+white nose-boop star!
          const pulse = Math.floor(t * 6) % 2;
          gfx.px(mx, my + 6, C_WHITE);
          gfx.px(mx - 2 - pulse, my + 6, C_PINK);
          gfx.px(mx + 2 + pulse, my + 6, C_PINK);
          gfx.px(mx, my + 4 - pulse, C_PINK);
          gfx.px(mx, my + 8 + pulse, C_PINK);
        } else if (soc.type === "groom") {
          // Floating tiny pink heart between mutual-grooming cats
          const hy = my - 4 - Math.round((t * 10) % 14);
          gfx.px(mx - 1, hy - 1, C_PINK);
          gfx.px(mx + 1, hy - 1, C_PINK);
          gfx.px(mx - 1, hy, C_PINK);
          gfx.px(mx, hy, C_PINK);
          gfx.px(mx + 1, hy, C_PINK);
          gfx.px(mx, hy + 1, C_PINK);
        } else if (soc.type === "cuddle") {
          // Rising shared pixel Zzz
          const zy = my - 6 - Math.round((t * 8) % 16);
          gfx.line(mx, zy, mx + 3, zy, C_LILAC);
          gfx.line(mx + 3, zy, mx, zy + 3, C_LILAC);
          gfx.line(mx, zy + 3, mx + 3, zy + 3, C_LILAC);
        } else if (soc.type === "gift") {
          // Tiny golden gift fish offered between the two cats + floating heart!
          const fy = 224;
          gfx.line(mx - 3, fy, mx + 3, fy - 2, C_GOLD);
          gfx.line(mx - 3, fy, mx + 3, fy + 2, C_GOLD);
          gfx.line(mx - 3, fy, mx - 6, fy - 2, C_CORAL);
          gfx.line(mx - 3, fy, mx - 6, fy + 2, C_CORAL);
          const hy = my - 4 - Math.round((t * 9) % 12);
          gfx.px(mx - 1, hy, C_PINK);
          gfx.px(mx + 1, hy, C_PINK);
          gfx.px(mx, hy + 1, C_PINK);
        } else if (soc.type === "stare") {
          // Blinking "..." silent standoff dots between staring cats!
          const dots = (Math.floor(t * 3) % 3) + 1;
          for (let dIdx = 0; dIdx < dots; dIdx++) {
            gfx.px(mx - 3 + dIdx * 3, my - 4, C_CREAM);
          }
        } else if (soc.type === "sync_dance") {
          // Bouncing tiny neon music notes above dancing cats!
          const ny = my - 10 + Math.round(Math.sin(t * 10) * 3);
          gfx.line(mx - 5, ny, mx - 5, ny - 5, C_AQUA);
          gfx.px(mx - 6, ny, C_AQUA);
          gfx.px(mx - 4, ny - 5, C_AQUA);
          gfx.line(mx + 5, ny - 2, mx + 5, ny - 7, C_PINK);
          gfx.px(mx + 4, ny - 2, C_PINK);
          gfx.px(mx + 6, ny - 7, C_PINK);
        } else if (soc.type === "sniff_butt") {
          // Tiny blinking "?" curiosity mark!
          const qy = my - 6 - (Math.floor(t * 4) % 2);
          gfx.line(mx - 1, qy - 3, mx + 1, qy - 3, C_GOLD);
          gfx.px(mx + 1, qy - 2, C_GOLD);
          gfx.px(mx, qy - 1, C_GOLD);
          gfx.px(mx, qy + 1, C_WHITE);
        }
      }

      // Tiny 3px pixel heart / spark particles
      for (let i = state.pxParticles.length - 1; i >= 0; i--) {
        const p = state.pxParticles[i];
        p.life -= clampedDt;
        if (p.life <= 0) {
          state.pxParticles.splice(i, 1);
          continue;
        }
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        const px = Math.round(p.x);
        const py = Math.round(p.y);
        if (p.kind === "heart") {
          gfx.px(px - 1, py - 1, C_PINK);
          gfx.px(px + 1, py - 1, C_PINK);
          gfx.px(px - 1, py, C_PINK);
          gfx.px(px, py, C_PINK);
          gfx.px(px + 1, py, C_PINK);
          gfx.px(px, py + 1, C_PINK);
        } else {
          gfx.px(px, py, p.kind === "anger" ? C_CORAL : C_AQUA);
          gfx.px(px + 1, py, C_WHITE);
        }
      }

      if (!prismMode && sharedProps.smudges && sharedProps.smudges.length > 0) {
        drawGlassSmudges(sharedProps.smudges);
      }

      const pixelCanvas = gfx.commit();

      // Downsample pixel frame into 64x64 bloom buffer for ultra-fast OLED neon halo!
      bloomCtx.clearRect(0, 0, 64, 64);
      bloomCtx.imageSmoothingEnabled = true;
      bloomCtx.drawImage(pixelCanvas, 0, 0, 64, 64);

      ctx.save();
      try {
        // 1. Crisp 1px pixel art layer
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(pixelCanvas, cubeBox.left, cubeBox.top, cubeBox.width, cubeBox.height);

        // 2. Render native 256x256 HD / 4-Part Rigged custom cats cleanly on top
        for (const item of hdCatsToOverlay) {
          drawHdCustomCat(ctx, cubeBox, item.c, item.pose, t);
        }

        // 3. Additive hardware OLED Neon Bloom pass (pure #000000 stays pitch black; neon glows vividly!)
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = prismMode ? 0.48 : 0.36;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "low";
        ctx.drawImage(bloomCanvas, cubeBox.left, cubeBox.top, cubeBox.width, cubeBox.height);
        ctx.restore();

        if (!prismMode) {
          const { left, top, width, height } = cubeBox;
          ctx.strokeStyle = "rgba(110, 230, 255, 0.24)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.roundRect(left - 2, top - 2, width + 4, height + 4, 14);
          ctx.stroke();
        } else if (showPrismGuide) {
          // Subtle 1px alignment square ONLY while calibrating physical prism placement (auto-fades to pure black!)
          const { left, top, width, height } = cubeBox;
          ctx.strokeStyle = "rgba(87, 255, 255, 0.36)";
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.strokeRect(left - 1, top - 1, width + 2, height + 2);
          ctx.setLineDash([]);
        }
      } finally {
        ctx.restore();
      }
    }

    return {
      CAT_PALETTES,
      DRAW_PALETTE,
      THEMES,
      getPaletteByIdx,
      setThemeIdx,
      getThemeName,
      setTilt,
      batYarn,
      spawnPixelParticles,
      render,
    };
  }

  window.createPixelCatRenderer = createPixelCatRenderer;
})();
