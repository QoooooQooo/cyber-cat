use crate::colors;
use crate::gfx::{cos_i32, sin_i32, Canvas240};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct CatColorway {
    pub main: u16,
    pub accent: u16,
    pub ear: u16,
}

pub const CAT_PALETTES: [CatColorway; 5] = [
    CatColorway { main: colors::AQUA, accent: colors::SKY, ear: colors::PINK },
    CatColorway { main: colors::LILAC, accent: colors::LAV, ear: colors::PINK },
    CatColorway { main: colors::GOLD, accent: colors::CORAL, ear: colors::PINK },
    CatColorway { main: colors::PINK, accent: colors::CORAL, ear: colors::CREAM },
    CatColorway { main: colors::LEAF, accent: colors::AQUA, ear: colors::GOLD },
];

#[repr(u8)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum CatPose {
    Sit = 0,
    Walk = 1,
    Zoomies = 2,
    Sleep = 3,
    Purr = 4,
    Stretch = 5,
    Groom = 6,
    Loaf = 7,
    Yawn = 8,
    Knead = 9,
    Scratch = 10,
    Wiggle = 11,
    PoopSquat = 12,
    PoopBury = 13,
    Tumble = 14,
    Dance = 15,
    Sunbathe = 16,
    Fight = 17,
}

#[derive(Clone, Copy, Debug)]
pub struct CatState {
    /// Horizontal position in fixed-point milli-units (0..=1000 maps to x=24..216).
    pub x_milli: i32,
    /// Vertical offset in pixels (negative = jumping up).
    pub y_px: i32,
    /// Horizontal velocity in milli-units per second.
    pub vx_milli: i32,
    /// Vertical velocity in px/sec.
    pub vy_px: i32,
    /// Facing direction: +1 right, -1 left.
    pub facing: i32,
    /// Walk cycle phase in milliradians.
    pub walk_phase_mrad: i32,
    pub pose: CatPose,
    pub pose_timer_ms: i32,
    pub tumble_timer_ms: i32,
    pub blink_timer_ms: i32,
    pub is_blinking: bool,
    pub color_idx: usize,
    /// Real-time age in days (Day 1 -> Day 58+ full-grown adult cat!).
    pub age_days: u32,
    /// Hunger 0..=100 (0 = full, 100 = starving; satiety = 100 - hunger).
    pub hunger: u8,
    /// Energy 0..=100 (0 = exhausted, 100 = energetic).
    pub energy: u8,
    /// Affection 0..=100.
    pub affection: u8,
    /// Mood code: 0=curious, 1=happy, 2=purring, 3=playful, 4=sleepy, 5=hungry.
    pub mood: u8,
    /// Pending poop flag triggered after eating fish!
    pub digest_timer_ms: i32,
    /// Optional 2-letter country flag (e.g. *b"CN").
    pub country: [u8; 2],
    pub show_flag: bool,
}

impl CatState {
    pub const fn new() -> Self {
        Self {
            x_milli: 500,
            y_px: 0,
            vx_milli: 0,
            vy_px: 0,
            facing: 1,
            walk_phase_mrad: 0,
            pose: CatPose::Sit,
            pose_timer_ms: 2600,
            tumble_timer_ms: 0,
            blink_timer_ms: 2800,
            is_blinking: false,
            color_idx: 0,
            age_days: 1,
            hunger: 22,
            energy: 86,
            affection: 38,
            mood: 0,
            digest_timer_ms: 0,
            country: *b"CN",
            show_flag: true,
        }
    }

    #[inline]
    pub const fn satiety(&self) -> u8 {
        100u8.saturating_sub(self.hunger)
    }

    /// 58-day continuous physical growth scale in permille (640 = 0.64x on Day 1 -> 1120 = 1.12x on Day 58+).
    #[inline]
    pub const fn growth_permille(&self) -> i32 {
        let d = if self.age_days <= 1 {
            0
        } else if self.age_days >= 58 {
            57
        } else {
            self.age_days - 1
        };
        640 + ((d * 480) / 57) as i32
    }

    /// Growth stage: Lv.1 (Day 1-6), Lv.2 (Day 7-20 box), Lv.3 (Day 21-57 crown), Lv.4 (Day 58+ stardust).
    #[inline]
    pub const fn stage(&self) -> u8 {
        if self.age_days >= 58 {
            4
        } else if self.age_days >= 21 {
            3
        } else if self.age_days >= 7 {
            2
        } else {
            1
        }
    }

    #[inline]
    pub const fn screen_x(&self) -> i32 {
        24 + (self.x_milli * 192) / 1000
    }

    #[inline]
    pub const fn screen_y(&self) -> i32 {
        228 + self.y_px
    }
}

impl Default for CatState {
    fn default() -> Self {
        Self::new()
    }
}

/// Helper adapter applying continuous 58-day growth scaling around `(anchor_x, anchor_y)` with zero heap!
struct ScaledCanvas<'a, C: Canvas240> {
    inner: &'a mut C,
    ax: i32,
    ay: i32,
    scale_permille: i32,
}

impl<'a, C: Canvas240> ScaledCanvas<'a, C> {
    #[inline]
    fn sx(&self, x: i32) -> i32 {
        if self.scale_permille == 1000 {
            x
        } else {
            self.ax + ((x - self.ax) * self.scale_permille + 500 * (x - self.ax).signum()) / 1000
        }
    }

    #[inline]
    fn sy(&self, y: i32) -> i32 {
        if self.scale_permille == 1000 {
            y
        } else {
            self.ay + ((y - self.ay) * self.scale_permille + 500 * (y - self.ay).signum()) / 1000
        }
    }

    #[inline]
    fn px(&mut self, x: i32, y: i32, c: u16) {
        let sx = self.sx(x);
        let sy = self.sy(y);
        self.inner.px(sx, sy, c);
    }

    #[inline]
    fn line(&mut self, x0: i32, y0: i32, x1: i32, y1: i32, c: u16) {
        let sx0 = self.sx(x0);
        let sy0 = self.sy(y0);
        let sx1 = self.sx(x1);
        let sy1 = self.sy(y1);
        self.inner.line(sx0, sy0, sx1, sy1, c);
    }
}

/// Render the minimalist 1px OLED neon wireframe cat in any of the 18 poses!
pub fn draw_wire_cat<C: Canvas240>(
    gfx: &mut C,
    cat: &CatState,
    t_ms: u32,
) {
    let x = cat.screen_x();
    let y = cat.screen_y();
    let d = if cat.facing >= 0 { 1 } else { -1 };
    let pal = CAT_PALETTES[cat.color_idx % CAT_PALETTES.len()];
    let main_c = pal.main;
    let accent_c = pal.accent;
    let ear_c = pal.ear;

    let mut sg = ScaledCanvas {
        inner: gfx,
        ax: x,
        ay: y,
        scale_permille: cat.growth_permille(),
    };

    macro_rules! l {
        ($a:expr, $b:expr, $c:expr, $e:expr, $col:expr) => {
            sg.line(x + d * ($a), y + ($b), x + d * ($c), y + ($e), $col)
        };
    }

    let t_s_mrad = t_ms as i32; // 1000 = 1.0s
    let is_walk_like = matches!(cat.pose, CatPose::Walk | CatPose::Zoomies);
    let tail_freq = if is_walk_like { 8 } else { 3 };
    let tail_beat = (25 * sin_i32((t_s_mrad * tail_freq) + x * 50)) / 10_000;

    match cat.pose {
        CatPose::Sleep => {
            l!(-11, 0, 10, 0, accent_c);
            l!(-11, 0, -9, -6, main_c);
            l!(-9, -6, 0, -8, main_c);
            l!(0, -8, 8, -5, main_c);
            l!(8, -5, 10, 0, main_c);
            l!(2, -7, 3, -11, main_c);
            l!(3, -11, 5, -7, ear_c);
            l!(6, -6, 8, -10, main_c);
            l!(8, -10, 9, -5, ear_c);
            l!(5, -3, 7, -3, colors::CREAM);
            l!(-8, -1, 1, -2, accent_c);
            // Floating pixel Zzz
            if (t_ms / 550) % 2 == 0 {
                let rise = ((t_ms / 240) % 7) as i32;
                let zx = x + d * 10;
                let zy = y - 15 - rise;
                sg.inner.line(zx, zy, zx + 3, zy, colors::LILAC);
                sg.inner.line(zx + 3, zy, zx, zy + 3, colors::LILAC);
                sg.inner.line(zx, zy + 3, zx + 3, zy + 3, colors::LILAC);
            }
            return;
        }
        CatPose::Sunbathe => {
            l!(-12, 0, 10, 0, accent_c);
            l!(-12, 0, -10, -5, main_c);
            l!(-10, -5, 6, -5, colors::CREAM);
            l!(6, -5, 10, 0, main_c);
            let kick = sin_i32((t_s_mrad * 24) / 10 + x * 100) / 800;
            l!(-6, -5, -7, -9 + kick, colors::CREAM);
            l!(-2, -5, -2, -9 - kick, colors::CREAM);
            l!(3, -5, 4, -9 + kick, colors::CREAM);
            l!(6, -5, 10, -10, main_c);
            l!(10, -10, 14, -7, colors::CREAM);
            l!(14, -7, 10, -1, main_c);
            l!(8, -8, 9, -12, ear_c);
            l!(11, -9, 13, -12, main_c);
            sg.px(x + d * 11, y - 6, colors::WHITE);
            l!(-12, 0, -17, -4 + tail_beat, accent_c);
            return;
        }
        CatPose::Fight => {
            let swat = (4 * sin_i32(t_s_mrad * 16 + x * 1000)) / 1000;
            let hop = -((3 * sin_i32(t_s_mrad * 12)).abs() / 1000);
            l!(-9, -14 + hop, -1, -18 + hop, main_c);
            l!(-1, -18 + hop, 6, -13 + hop, main_c);
            l!(-9, -14 + hop, -10, -4 + hop, main_c);
            l!(-10, -4 + hop, 5, -5 + hop, accent_c);
            l!(-9, -4 + hop, -11, 0, accent_c);
            l!(-5, -4 + hop, -5, 0, main_c);
            l!(4, -7 + hop, 13, -12 + swat + hop, colors::CREAM);
            l!(5, -5 + hop, 12, -8 - swat + hop, colors::PINK);
            l!(4, -14 + hop, 11, -14 + hop, main_c);
            l!(11, -14 + hop, 13, -10 + hop, colors::CREAM);
            l!(13, -10 + hop, 6, -8 + hop, accent_c);
            l!(4, -14 + hop, 0, -18 + hop, ear_c);
            l!(10, -14 + hop, 14, -18 + hop, ear_c);
            sg.px(x + d * 10, y - 12 + hop, colors::WHITE);
            l!(-9, -14 + hop, -14, -22 + hop, colors::CORAL);
            l!(-14, -22 + hop, -11, -26 + hop, main_c);
            return;
        }
        CatPose::Stretch => {
            l!(-11, -11, -3, -9, main_c);
            l!(-3, -9, 6, -4, main_c);
            l!(-11, -11, -11, 0, accent_c);
            l!(-8, -9, -8, 0, main_c);
            l!(6, -4, 15, 0, colors::CREAM);
            l!(4, -3, 12, 0, accent_c);
            l!(6, -4, 10, -8, main_c);
            l!(10, -8, 13, -5, colors::CREAM);
            l!(13, -5, 10, -2, colors::CREAM);
            l!(7, -6, 7, -10, ear_c);
            l!(10, -8, 11, -11, main_c);
            sg.px(x + d * 11, y - 5, colors::WHITE);
            l!(-11, -11, -14, -19 + tail_beat, accent_c);
            l!(-14, -19 + tail_beat, -10, -24 + tail_beat, main_c);
            return;
        }
        CatPose::PoopSquat => {
            let shiver = if (t_ms / 55) % 2 == 0 { 0 } else { 1 };
            l!(-9, -4, -3, -13 + shiver, main_c);
            l!(-3, -13 + shiver, 5, -11 + shiver, main_c);
            l!(-9, -4, 5, -5, accent_c);
            l!(-9, -4, -10, 0, accent_c);
            l!(-6, -4, -6, 0, main_c);
            l!(4, -5, 5, 0, colors::CREAM);
            l!(6, -5, 8, 0, accent_c);
            let hx = 8;
            let hy = -14 + shiver;
            l!(hx - 3, hy + 2, hx - 3, hy - 3, main_c);
            l!(hx - 3, hy - 3, hx + 3, hy - 3, main_c);
            l!(hx + 3, hy - 3, hx + 6, hy + 1, colors::CREAM);
            l!(hx + 6, hy + 1, hx + 3, hy + 3, colors::CREAM);
            l!(hx + 3, hy + 3, hx - 2, hy + 3, accent_c);
            l!(hx - 3, hy - 3, hx - 6, hy - 6, ear_c);
            l!(hx + 2, hy - 3, hx + 5, hy - 6, ear_c);
            l!(hx + 1, hy - 1, hx + 3, hy, colors::WHITE);
            l!(hx + 3, hy, hx + 1, hy + 1, colors::WHITE);
            if (t_ms / 200) % 2 == 0 {
                sg.px(x + d * (hx - 5), y + hy - 1, colors::AQUA);
                sg.px(x + d * (hx - 5), y + hy, colors::AQUA);
            }
            l!(-9, -4, -13, -12, accent_c);
            l!(-13, -12, -11, -18, colors::CREAM);
            return;
        }
        CatPose::PoopBury => {
            let scrape = (3 * sin_i32(t_s_mrad * 22)) / 1000;
            l!(-9, -10, -2, -12, main_c);
            l!(-2, -12, 5, -10, main_c);
            l!(-9, -10, -10, -4, main_c);
            l!(-10, -4, 6, -4, accent_c);
            l!(-9, -4, -9, 0, accent_c);
            l!(-6, -4, -6, 0, main_c);
            l!(3, -4, 5 + scrape, 0, accent_c);
            l!(6, -4, 10 - scrape, 0, colors::CREAM);
            let sp = ((t_ms / 62) % 4) as i32;
            sg.px(x + d * (12 + sp), y - 2 - (sp % 2), colors::TAN);
            sg.px(x + d * (15 + sp), y - 4, colors::GOLD);
            let hx = 8;
            let hy = -11;
            l!(hx - 3, hy + 1, hx - 3, hy - 4, main_c);
            l!(hx - 3, hy - 4, hx + 3, hy - 3, main_c);
            l!(hx + 3, hy - 3, hx + 6, hy + 2, colors::CREAM);
            l!(hx + 6, hy + 2, hx + 2, hy + 4, accent_c);
            l!(hx - 2, hy - 4, hx - 1, hy - 9, main_c);
            l!(hx - 1, hy - 9, hx + 2, hy - 4, ear_c);
            sg.px(x + d * (hx + 3), y + hy, colors::WHITE);
            l!(-9, -10, -15, -16 + tail_beat, accent_c);
            return;
        }
        CatPose::Yawn => {
            l!(-9, -10, -2, -12, main_c);
            l!(-2, -12, 5, -11, main_c);
            l!(-9, -10, -10, -4, main_c);
            l!(-10, -4, 6, -4, accent_c);
            l!(-9, -4, -9, 0, accent_c);
            l!(-6, -4, -6, 0, main_c);
            l!(4, -4, 4, 0, accent_c);
            l!(6, -4, 7, 0, colors::CREAM);
            let hx = 8;
            let hy = -17;
            l!(hx - 4, hy + 3, hx - 4, hy - 3, main_c);
            l!(hx - 4, hy - 3, hx + 2, hy - 5, main_c);
            l!(hx + 2, hy - 5, hx + 6, hy - 2, colors::CREAM);
            l!(hx + 6, hy - 2, hx + 2, hy + 1, colors::PINK);
            l!(hx + 2, hy + 1, hx + 6, hy + 3, colors::PINK);
            l!(hx + 6, hy + 3, hx + 1, hy + 4, colors::CREAM);
            l!(hx + 1, hy + 4, hx - 3, hy + 3, accent_c);
            l!(hx - 3, hy - 3, hx - 2, hy - 9, main_c);
            l!(hx - 2, hy - 9, hx + 1, hy - 5, ear_c);
            l!(hx + 1, hy - 5, hx + 3, hy - 8, accent_c);
            l!(hx + 1, hy - 2, hx + 3, hy - 2, colors::WHITE);
            l!(-9, -10, -14, -15, main_c);
            l!(-14, -15, -16, -21 + tail_beat, accent_c);
            return;
        }
        CatPose::Knead => {
            let stomp = sin_i32((t_s_mrad * 75) / 10);
            let l_lift = if stomp > 0 { (stomp * 3) / 1000 } else { 0 };
            let r_lift = if stomp < 0 { (-stomp * 3) / 1000 } else { 0 };
            let bob = stomp.abs() / 1000;
            l!(-9, -9 + bob, -2, -11 + bob, main_c);
            l!(-2, -11 + bob, 5, -10 + bob, main_c);
            l!(-9, -9 + bob, -10, -4, main_c);
            l!(-10, -4, 6, -4, accent_c);
            l!(-9, -4, -9, 0, accent_c);
            l!(-6, -4, -5, 0, main_c);
            l!(3, -4, 4, -l_lift, accent_c);
            l!(6, -4, 8, -r_lift, colors::CREAM);
            let hx = 8;
            let hy = -15 + bob;
            l!(hx - 4, hy + 2, hx - 4, hy - 3, main_c);
            l!(hx - 4, hy - 3, hx + 2, hy - 4, main_c);
            l!(hx + 2, hy - 4, hx + 6, hy + 1, colors::CREAM);
            l!(hx + 6, hy + 1, hx + 3, hy + 3, colors::CREAM);
            l!(hx + 3, hy + 3, hx - 2, hy + 3, accent_c);
            l!(hx - 3, hy - 3, hx - 2, hy - 9, main_c);
            l!(hx - 2, hy - 9, hx + 1, hy - 4, ear_c);
            sg.px(x + d * (hx + 2), y + hy, colors::WHITE);
            sg.px(x + d * (hx + 3), y + hy - 1, colors::WHITE);
            sg.px(x + d * (hx + 4), y + hy, colors::WHITE);
            sg.px(x + d * (hx + 6), y + hy + 1, colors::PINK);
            l!(-9, -9 + bob, -15, -14 + tail_beat, accent_c);
            return;
        }
        CatPose::Scratch => {
            let kick = (25 * sin_i32(t_s_mrad * 24)) / 10_000;
            l!(-8, -9, -1, -11, main_c);
            l!(-1, -11, 5, -9, main_c);
            l!(-8, -9, -9, -3, main_c);
            l!(-9, -3, 5, -3, accent_c);
            l!(-8, -3, -9, 0, accent_c);
            l!(3, -3, 4, 0, accent_c);
            l!(5, -3, 7, 0, colors::CREAM);
            l!(-4, -5, 3, -12 + kick, colors::CREAM);
            l!(3, -12 + kick, 6, -15 + kick, colors::PINK);
            if (t_ms / 62) % 2 == 0 {
                sg.px(x + d, y - 16, colors::AQUA);
                sg.px(x + d * 3, y - 18, colors::WHITE);
            }
            let hx = 8;
            let hy = -13;
            l!(hx - 3, hy + 2, hx - 3, hy - 3, main_c);
            l!(hx - 3, hy - 3, hx + 3, hy - 3, main_c);
            l!(hx + 3, hy - 3, hx + 6, hy + 1, colors::CREAM);
            l!(hx + 6, hy + 1, hx + 3, hy + 3, colors::CREAM);
            l!(hx + 3, hy + 3, hx - 2, hy + 3, accent_c);
            l!(hx - 2, hy - 3, hx - 1, hy - 8, main_c);
            l!(hx - 1, hy - 8, hx + 2, hy - 3, ear_c);
            l!(hx + 2, hy - 1, hx + 4, hy - 1, colors::WHITE);
            l!(-8, -9, -14, -5, accent_c);
            return;
        }
        CatPose::Wiggle => {
            let wig = (22 * sin_i32(t_s_mrad * 20)) / 10_000;
            l!(-10, -12 + wig, -2, -9, main_c);
            l!(-2, -9, 6, -5, main_c);
            l!(-10, -12 + wig, -10, -4 + wig, main_c);
            l!(-10, -4 + wig, 6, -3, accent_c);
            l!(-10, -4 + wig, -11, 0, accent_c);
            l!(-6, -4 + wig, -6, 0, main_c);
            l!(4, -3, 8, 0, colors::CREAM);
            l!(6, -3, 11, 0, accent_c);
            let hx = 9;
            let hy = -10;
            l!(hx - 3, hy + 2, hx - 3, hy - 3, main_c);
            l!(hx - 3, hy - 3, hx + 3, hy - 4, main_c);
            l!(hx + 3, hy - 4, hx + 6, hy, colors::CREAM);
            l!(hx + 6, hy, hx + 3, hy + 2, accent_c);
            l!(hx - 2, hy - 3, hx - 1, hy - 8, main_c);
            l!(hx - 1, hy - 8, hx + 2, hy - 4, ear_c);
            sg.px(x + d * (hx + 3), y + hy - 2, colors::WHITE);
            sg.px(x + d * (hx + 4), y + hy - 2, colors::GOLD);
            l!(-10, -12 + wig, -16, -9 - wig, accent_c);
            l!(-16, -9 - wig, -19, -12 + wig, colors::CREAM);
            return;
        }
        CatPose::Tumble => {
            let spin = (t_ms / 72) % 4;
            let flip_y = if spin == 1 || spin == 2 { -1 } else { 1 };
            let oy = -10;
            macro_rules! tl {
                ($a:expr, $b:expr, $c:expr, $e:expr, $col:expr) => {
                    sg.line(
                        x + d * ($a),
                        y + oy + flip_y * ($b),
                        x + d * ($c),
                        y + oy + flip_y * ($e),
                        $col,
                    )
                };
            }
            tl!(-8, -5, 6, -5, main_c);
            tl!(-8, -5, -9, 3, main_c);
            tl!(-9, 3, 6, 3, accent_c);
            tl!(6, -5, 8, 3, colors::CREAM);
            let flail = (3 * sin_i32(t_s_mrad * 26)) / 1000;
            tl!(-7, 3, -11, 8 + flail, accent_c);
            tl!(-3, 3, -4, 9 - flail, main_c);
            tl!(3, 3, 5, 9 + flail, colors::CREAM);
            tl!(7, 3, 12, 7 - flail, colors::PINK);
            tl!(6, -5, 11, -7, main_c);
            tl!(11, -7, 13, -2, colors::CREAM);
            tl!(13, -2, 8, 2, accent_c);
            tl!(7, -5, 6, -10, ear_c);
            tl!(10, -7, 11, -11, main_c);
            sg.px(x + d * 10, y + oy + flip_y * -4, colors::WHITE);
            tl!(-9, -3, -15, -7 + flail, accent_c);
            let sx = (6 * cos_i32(t_s_mrad * 14)) / 1000;
            let sy = (2 * sin_i32(t_s_mrad * 14)) / 1000;
            sg.px(x + sx, y - 22 + sy, colors::GOLD);
            sg.px(x - sx, y - 22 - sy, colors::AQUA);
            return;
        }
        CatPose::Dance => {
            let sway = (3 * sin_i32(t_s_mrad * 10)) / 1000;
            let arm = (3 * sin_i32(t_s_mrad * 14)) / 1000;
            l!(-3, 0, -4 + sway, -10, accent_c);
            l!(2, 0, 3 + sway, -10, main_c);
            l!(-4 + sway, -10, 3 + sway, -10, main_c);
            l!(-4 + sway, -10, -3 + sway, -17, main_c);
            l!(3 + sway, -10, 3 + sway, -17, colors::CREAM);
            l!(-3 + sway, -14, -9 + sway, -18 + arm, colors::CREAM);
            l!(3 + sway, -14, 9 + sway, -18 - arm, colors::PINK);
            let hx = sway;
            let hy = -21;
            l!(hx - 4, hy + 4, hx - 4, hy - 2, main_c);
            l!(hx - 4, hy - 2, hx + 4, hy - 2, main_c);
            l!(hx + 4, hy - 2, hx + 4, hy + 4, colors::CREAM);
            l!(hx - 4, hy - 2, hx - 5, hy - 7, ear_c);
            l!(hx - 5, hy - 7, hx - 1, hy - 2, main_c);
            l!(hx + 1, hy - 2, hx + 5, hy - 7, main_c);
            l!(hx + 5, hy - 7, hx + 4, hy - 2, ear_c);
            sg.px(x + d * (hx - 2), y + hy + 1, colors::WHITE);
            sg.px(x + d * (hx + 2), y + hy + 1, colors::WHITE);
            sg.px(x + d * hx, y + hy + 2, colors::PINK);
            l!(-4 + sway, -6, -11, -4 - arm, accent_c);
            return;
        }
        _ => {}
    }

    let is_zoomies = cat.pose == CatPose::Zoomies;
    let is_purr = cat.pose == CatPose::Purr;
    let is_groom = cat.pose == CatPose::Groom;
    let is_loaf = cat.pose == CatPose::Loaf;

    let stride = if is_walk_like {
        let amp = if is_zoomies { 55 } else { 40 };
        (amp * sin_i32(cat.walk_phase_mrad)) / 10_000
    } else {
        0
    };
    let body_top = if is_loaf { -10 } else { -12 };

    if is_zoomies {
        l!(-17, -11, -24, -11, colors::AQUA);
        l!(-15, -6, -21, -6, colors::PINK);
    }

    l!(-9, body_top + 2, -2, body_top, main_c);
    l!(-2, body_top, 5, body_top + 1, main_c);
    l!(-9, body_top + 2, -10, -4, main_c);
    l!(-10, -4, 6, -4, accent_c);
    l!(5, body_top + 1, 7, -5, colors::CREAM);

    let hx = if is_walk_like { 9 } else { 8 };
    let hy = if is_walk_like { -14 } else { -16 };
    l!(hx - 4, hy + 2, hx - 4, hy - 3, main_c);
    l!(hx - 4, hy - 3, hx + 2, hy - 4, main_c);
    l!(hx + 2, hy - 4, hx + 5, hy - 1, main_c);
    l!(hx + 5, hy - 1, hx + 7, hy + 1, colors::CREAM);
    l!(hx + 7, hy + 1, hx + 4, hy + 3, colors::CREAM);
    l!(hx + 4, hy + 3, hx - 2, hy + 3, accent_c);
    l!(hx - 3, hy - 3, hx - 2, hy - 9, main_c);
    l!(hx - 2, hy - 9, hx + 1, hy - 4, ear_c);
    l!(hx + 1, hy - 4, hx + 3, hy - 8, accent_c);
    l!(hx + 3, hy - 8, hx + 4, hy - 2, main_c);

    sg.px(x + d * (hx + 8), y + hy + 1, accent_c);
    sg.px(x + d * (hx + 9), y + hy + 2, colors::DIMBLUE);

    if is_purr {
        sg.px(x + d * (hx + 2), y + hy, colors::WHITE);
        sg.px(x + d * (hx + 3), y + hy - 1, colors::WHITE);
        sg.px(x + d * (hx + 4), y + hy, colors::WHITE);
    } else if !cat.is_blinking {
        sg.px(x + d * (hx + 3), y + hy - 1, colors::WHITE);
    }
    sg.px(x + d * (hx + 7), y + hy + 1, colors::PINK);

    if is_loaf {
        l!(-8, -4, -6, 0, accent_c);
        l!(-6, 0, 7, 0, colors::CREAM);
        l!(7, 0, 7, -4, colors::CREAM);
    } else {
        l!(-9, -4, -10 - stride, 0, accent_c);
        l!(-6, -4, -6 + stride, 0, main_c);
        l!(3, -4, 3 - stride, 0, accent_c);
        if is_groom {
            let lift = (2 * sin_i32(t_s_mrad * 7)) / 1000;
            l!(6, -5, 11, -13 + lift, colors::CREAM);
            sg.px(x + d * 11, y - 13 + lift, colors::PINK);
        } else {
            l!(6, -4, 7 + stride, 0, colors::CREAM);
        }
    }

    l!(-9, body_top + 2, -14, body_top - 3 + tail_beat / 2, main_c);
    l!(-14, body_top - 3 + tail_beat / 2, -16, body_top - 10 + tail_beat, accent_c);
    l!(-16, body_top - 10 + tail_beat, -12, body_top - 14 + tail_beat, colors::CREAM);
}
