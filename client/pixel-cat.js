(() => {
  "use strict";

  // =========================================================================
  // Minimalist 240x240 1px Neon Wireframe Pixel Kitten Renderer
  // 1-Cat-Per-Device Architecture: renders ONLY real synced cats currently
  // on this screen (1 cat when solo; 2+ cats when friends' cats visit!).
  // =========================================================================

  const SIZE = 240;

  // Exact CyberAquarium50.ino RGB565 palette
  const C_BLACK = 0x0000;
  const C_WHITE = 0xffff;
  const C_CREAM = 0xffde;
  const C_AQUA = 0x57ff;
  const C_CORAL = 0xfb2a;
  const C_GOLD = 0xff24;
  const C_LILAC = 0xd4ff;
  const C_LAV = 0x8b79;
  const C_PINK = 0xf57f;
  const C_SKY = 0x9bfe;
  const C_LEAF = 0x576a;
  const C_MOSS = 0x2448;
  const C_DIMBLUE = 0x12aa;
  const C_BROWN = 0x8a22;
  const C_TAN = 0xc4a6;
  const C_STEAM = 0x7bef;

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

    const state = {
      propMode: 0,
      tilt: 0,
      targetTilt: 0,
      yarn: { x: 176, y: 224, vx: 0, vy: 0, rot: 0 },
      butterfly: { x: 120, y: 76 },
      pxParticles: [],
    };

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

    // Minimalist 1px wireframe cat (~26x22px, matching CyberAquarium50.ino fish!)
    function drawWireCat(cx, cy, d, pose, walkPhase, t, pal, isBlinking) {
      const x = Math.round(cx);
      const y = Math.round(cy);
      const mainC = pal.main;
      const accentC = pal.accent;
      const earC = pal.ear;
      const L = (a, b, c, e, col) => gfx.line(x + d * a, y + b, x + d * c, y + e, col);
      const tailBeat = Math.round(2.5 * Math.sin(t * (pose === "walk" ? 8 : 3.2) + cx * 0.05));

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
        const kick = Math.round(Math.sin(t * 2.4 + cx * 0.1));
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
        const swat = Math.round(Math.sin(t * 16 + cx) * 4);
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

    // Cache decoded HTMLImageElement + tight alpha bounds for 256x256 HD custom sprites
    const hdSpriteCache = new Map();

    function getHdSpriteEntry(dataUrl) {
      let entry = hdSpriteCache.get(dataUrl);
      if (entry) return entry;
      entry = { img: new Image(), bitmap: null, ready: false, w: 256, h: 256 };
      entry.img.onload = () => {
        try {
          const c = document.createElement("canvas");
          c.width = 256;
          c.height = 256;
          const g = c.getContext("2d", { willReadFrequently: true });
          g.drawImage(entry.img, 0, 0, 256, 256);
          const data = g.getImageData(0, 0, 256, 256).data;
          let minX = 256, maxX = -1, minY = 256, maxY = -1;
          for (let y = 0; y < 256; y++) {
            for (let x = 0; x < 256; x++) {
              if (data[(y * 256 + x) * 4 + 3] > 20) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            }
          }
          if (maxX >= minX && maxY >= minY) {
            const w = Math.max(1, maxX - minX + 1);
            const h = Math.max(1, maxY - minY + 1);
            // Pre-bake tight-cropped uncompressed canvas once so Safari GPU blits fast every frame!
            const cropped = document.createElement("canvas");
            cropped.width = w;
            cropped.height = h;
            cropped.getContext("2d").drawImage(c, minX, minY, w, h, 0, 0, w, h);
            entry.bitmap = cropped;
            entry.w = w;
            entry.h = h;
          } else {
            entry.bitmap = c;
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

    // Render native 256x256 HD hand-drawn cat directly on HD ctx (fast 1-blit idle + 6-strip animated rigging!)
    function drawHdCustomCat(ctx, cubeBox, c, pose, t) {
      const entry = getHdSpriteEntry(c.customSprite);
      if (!entry.ready || !entry.bitmap) return;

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

      // Exact 1:1 miniature scale matching the 32x26 wireframe cat
      const maxW = (34 / 240) * cubeBox.width;
      const maxH = (28 / 240) * cubeBox.height;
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

    // presentCats: array of { id, colorIdx, customSprite, presence, x, y, vx, facing, walkPhase, habit, mood, isBlinking }
    function render(ctx, cubeBox, presentCats, sharedProps, dt, t, prismMode) {
      const clampedDt = Math.min(0.08, dt);
      state.tilt += 0.09 * (state.targetTilt - state.tilt);
      state.targetTilt *= Math.pow(0.84, clampedDt);

      gfx.clear();

      // 7 subtle rising dark-blue pixel motes
      for (let i = 0; i < 7; i++) {
        const y = 226 - Math.trunc((t * (8 + (i % 3)) + i * 37) % 214);
        const x = Math.round(20 + ((i * 67) % 200) + 3 * Math.sin(t + i));
        gfx.circle(x, y, 1, C_DIMBLUE);
      }

      drawButterfly(t);
      drawGrass(t);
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
          // Defer native 256x256 HD custom cat so it draws at full Retina resolution!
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
            c.isBlinking
          );
        }

        // Crisp 9x6 pixelated IP country flag hovering neatly above each cat's head (unmirrored!)
        if (c.country) {
          const flagFloat = Math.round(Math.sin(t * 2.4 + cx240 * 0.05));
          const flagTopY =
            pose === "sleep" || pose === "sunbathe"
              ? cy240 - 25 + flagFloat
              : pose === "fight"
                ? cy240 - 38 + flagFloat
                : cy240 - 36 + flagFloat;
          drawPixelFlag(cx240, flagTopY, c.country);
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

      const pixelCanvas = gfx.commit();

      ctx.save();
      try {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(pixelCanvas, cubeBox.left, cubeBox.top, cubeBox.width, cubeBox.height);

        // Render native 256x256 HD custom drawn cats cleanly on top (no costly per-frame clip mask!)
        for (const item of hdCatsToOverlay) {
          drawHdCustomCat(ctx, cubeBox, item.c, item.pose, t);
        }

        if (!prismMode) {
          const { left, top, width, height } = cubeBox;
          ctx.strokeStyle = "rgba(110, 230, 255, 0.24)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.roundRect(left - 2, top - 2, width + 4, height + 4, 14);
          ctx.stroke();
        }
      } finally {
        ctx.restore();
      }
    }

    return {
      CAT_PALETTES,
      DRAW_PALETTE,
      getPaletteByIdx,
      setTilt,
      batYarn,
      spawnPixelParticles,
      render,
    };
  }

  window.createPixelCatRenderer = createPixelCatRenderer;
})();
