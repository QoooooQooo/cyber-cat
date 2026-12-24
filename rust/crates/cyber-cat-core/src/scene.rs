use crate::audio::SoundKind;
use crate::cat::{draw_wire_cat, CatPose, CatState};
use crate::colors;
use crate::gfx::{cos_i32, draw_pixel_flag, sin_i32, Canvas240, Rng32};

pub const MAX_CATS: usize = 6;
pub const CUSTOM_SPRITE_DIM: usize = 48;
pub const CUSTOM_SPRITE_LEN: usize = CUSTOM_SPRITE_DIM * CUSTOM_SPRITE_DIM;
const MAX_CUSTOM_SPRITES: usize = 4;

#[derive(Clone, Copy)]
struct CustomSpriteSlot {
    active: bool,
    id_hash: u64,
    pixels: [u16; CUSTOM_SPRITE_LEN],
}

impl CustomSpriteSlot {
    const EMPTY: Self = Self {
        active: false,
        id_hash: 0,
        pixels: [0; CUSTOM_SPRITE_LEN],
    };
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Theme {
    Meadow,
    Rain,
    Sakura,
    Starry,
    Hearth,
}

impl Theme {
    pub const ALL: [Theme; 5] = [
        Theme::Meadow,
        Theme::Rain,
        Theme::Sakura,
        Theme::Starry,
        Theme::Hearth,
    ];

    pub const fn next(self) -> Self {
        match self {
            Theme::Meadow => Theme::Rain,
            Theme::Rain => Theme::Sakura,
            Theme::Sakura => Theme::Starry,
            Theme::Starry => Theme::Hearth,
            Theme::Hearth => Theme::Meadow,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum VisitorKind {
    None,
    Ufo,
    Mouse,
    FireflySwarm,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ParticleKind {
    Heart,
    Sparkle,
    Stardust,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum SocialKind {
    None,
    Fight,
    Groom,
    Sunbathe,
    Dance,
    Cuddle,
}

/// Compact C-ABI-friendly synced cat descriptor from a room snapshot/transfer.
#[repr(C)]
#[derive(Clone, Copy, Debug)]
pub struct RemoteCatInfo {
    pub id_hash: u64,
    pub color_idx: u8,
    pub age_days: u32,
    pub country: [u8; 2],
    pub entry_right: u8, // 0 = left, 1 = right
    pub is_own: u8,
    pub mood_code: u8, // 0=curious, 1=happy, 2=purring, 3=playful, 4=sleepy, 5=hungry
    pub hunger: u8,
    pub energy: u8,
    pub affection: u8,
}

/// C-ABI snapshot of a visible cat's animation state for high-DPI desktop skeletal compositing.
#[repr(C)]
#[derive(Clone, Copy, Debug)]
pub struct CatRenderState {
    pub id_hash: u64,
    pub screen_x: i32,
    pub screen_y: i32,
    pub facing: i8,
    pub pose: u8,
    pub walk_phase_mrad: i32,
    pub growth_permille: i32,
    pub t_ms: u32,
    pub has_hd_sprite: u8,
}

impl CatRenderState {
    pub const EMPTY: Self = Self {
        id_hash: 0,
        screen_x: 120,
        screen_y: 228,
        facing: 1,
        pose: 0,
        walk_phase_mrad: 0,
        growth_permille: 640,
        t_ms: 0,
        has_hd_sprite: 0,
    };
}

#[derive(Clone, Copy, Debug)]
struct CatSlot {
    active: bool,
    id_hash: u64,
    is_own: bool,
    entering: bool,
    cat: CatState,
}

impl CatSlot {
    const EMPTY: Self = Self {
        active: false,
        id_hash: 0,
        is_own: false,
        entering: false,
        cat: CatState::new(),
    };
}

#[derive(Clone, Copy, Debug)]
struct Particle {
    active: bool,
    x_fp: i32,
    y_fp: i32,
    vx_fp: i32,
    vy_fp: i32,
    life_ms: i32,
    kind: ParticleKind,
    color: u16,
}

impl Particle {
    const EMPTY: Self = Self {
        active: false,
        x_fp: 0,
        y_fp: 0,
        vx_fp: 0,
        vy_fp: 0,
        life_ms: 0,
        kind: ParticleKind::Heart,
        color: colors::PINK,
    };
}

#[derive(Clone, Copy, Debug)]
struct FishTreat {
    active: bool,
    x_milli: i32,
    y_px: i32,
    vy_px: i32,
}

#[derive(Clone, Copy, Debug)]
struct Poop {
    active: bool,
    x_milli: i32,
}

#[derive(Clone, Copy, Debug)]
struct YarnBall {
    x_fp: i32,
    y_fp: i32,
    vx_fp: i32,
    vy_fp: i32,
    rot_mrad: i32,
}

#[derive(Clone, Copy, Debug)]
struct Visitor {
    kind: VisitorKind,
    x_milli: i32,
    vx_milli: i32,
    timer_ms: i32,
    beaming: bool,
}

#[derive(Clone, Copy, Debug)]
struct SocialEncounter {
    kind: SocialKind,
    a_idx: usize,
    b_idx: usize,
    x_milli: i32,
    timer_ms: i32,
}

/// Complete `#![no_std]` zero-allocation Cyber Cat world simulation & renderer.
/// Supports up to `MAX_CATS` (6) synced room cats visiting the same screen!
pub struct World {
    pub cat: CatState, // Primary local cat (always kept in sync with slots[0] when offline/solo)
    slots: [CatSlot; MAX_CATS],
    custom_sprites: [CustomSpriteSlot; MAX_CUSTOM_SPRITES],
    external_hd_hashes: [u64; MAX_CUSTOM_SPRITES],
    pub room_connected: bool,
    pub online_devices: u8,
    pub auto_roam: bool,
    pub theme: Theme,
    pub transparent_mode: bool,
    pub hovered: bool,
    pub t_ms: u32,
    pub tilt_milli: i32,
    stats_tick_ms: i32,
    hud_flash_ms: i32,
    stats_dirty: bool,
    yarn: YarnBall,
    fish: FishTreat,
    poops: [Poop; 3],
    particles: [Particle; 20],
    visitor: Visitor,
    visitor_cooldown_ms: i32,
    social: SocialEncounter,
    social_cooldown_ms: i32,
    roam_cooldown_ms: i32,
    pending_sound: Option<SoundKind>,
    rng: Rng32,
}

impl World {
    pub const fn new(seed: u32) -> Self {
        let mut slots = [CatSlot::EMPTY; MAX_CATS];
        slots[0] = CatSlot {
            active: true,
            id_hash: 1,
            is_own: true,
            entering: false,
            cat: CatState::new(),
        };
        Self {
            cat: CatState::new(),
            slots,
            custom_sprites: [CustomSpriteSlot::EMPTY; MAX_CUSTOM_SPRITES],
            external_hd_hashes: [0; MAX_CUSTOM_SPRITES],
            room_connected: false,
            online_devices: 1,
            auto_roam: true,
            theme: Theme::Meadow,
            transparent_mode: true,
            hovered: false,
            t_ms: 0,
            tilt_milli: 0,
            stats_tick_ms: 0,
            hud_flash_ms: 0,
            stats_dirty: false,
            yarn: YarnBall {
                x_fp: 176 * 16,
                y_fp: 224 * 16,
                vx_fp: 0,
                vy_fp: 0,
                rot_mrad: 0,
            },
            fish: FishTreat {
                active: false,
                x_milli: 500,
                y_px: 0,
                vy_px: 0,
            },
            poops: [Poop { active: false, x_milli: 0 }; 3],
            particles: [Particle::EMPTY; 20],
            visitor: Visitor {
                kind: VisitorKind::None,
                x_milli: 0,
                vx_milli: 0,
                timer_ms: 0,
                beaming: false,
            },
            visitor_cooldown_ms: 18_000,
            social: SocialEncounter {
                kind: SocialKind::None,
                a_idx: 0,
                b_idx: 0,
                x_milli: 500,
                timer_ms: 0,
            },
            social_cooldown_ms: 4_000,
            roam_cooldown_ms: 14_000,
            pending_sound: None,
            rng: Rng32::new(seed),
        }
    }

    /// Pop the next synthesized sound event triggered by cat actions (pet, eat, scoop, tumble, arrive).
    pub fn take_sound(&mut self) -> Option<SoundKind> {
        self.pending_sound.take()
    }

    /// Returns true once whenever own cat stats changed so desktop can persist to disk cleanly.
    pub fn take_stats_dirty(&mut self) -> bool {
        let d = self.stats_dirty;
        self.stats_dirty = false;
        d
    }

    /// Attach or clear a 48x48 RGB565 full-color custom hand-drawn sprite for `id_hash`
    /// (`0x0000` = transparent). Only 4.6 KB per cat, `#![no_std]` zero-heap!
    pub fn set_custom_sprite(&mut self, id_hash: u64, rgb565: Option<&[u16; CUSTOM_SPRITE_LEN]>) {
        if let Some(data) = rgb565 {
            if let Some(slot) = self.custom_sprites.iter_mut().find(|s| s.active && s.id_hash == id_hash) {
                slot.pixels.copy_from_slice(data);
                return;
            }
            if let Some(empty) = self.custom_sprites.iter_mut().find(|s| !s.active) {
                empty.active = true;
                empty.id_hash = id_hash;
                empty.pixels.copy_from_slice(data);
                return;
            }
            // Evict slot 0 if all 4 slots are occupied
            self.custom_sprites[0].active = true;
            self.custom_sprites[0].id_hash = id_hash;
            self.custom_sprites[0].pixels.copy_from_slice(data);
        } else {
            for slot in &mut self.custom_sprites {
                if slot.active && slot.id_hash == id_hash {
                    slot.active = false;
                }
            }
        }
    }

    fn find_custom_sprite(&self, id_hash: u64) -> Option<&[u16; CUSTOM_SPRITE_LEN]> {
        self.custom_sprites
            .iter()
            .find(|s| s.active && s.id_hash == id_hash)
            .map(|s| &s.pixels)
    }

    /// Mark whether `id_hash` is rendered by a high-DPI external desktop compositor
    /// (skips low-res RGB565 body & glow halo while preserving flags, crowns, particles & HUD).
    pub fn set_external_hd_sprite(&mut self, id_hash: u64, enabled: bool) {
        if id_hash == 0 {
            return;
        }
        if enabled {
            if self.external_hd_hashes.contains(&id_hash) {
                return;
            }
            if let Some(empty) = self.external_hd_hashes.iter_mut().find(|h| **h == 0) {
                *empty = id_hash;
            } else {
                self.external_hd_hashes[0] = id_hash;
            }
        } else {
            for h in &mut self.external_hd_hashes {
                if *h == id_hash {
                    *h = 0;
                }
            }
        }
    }

    #[inline]
    fn has_external_hd_sprite(&self, id_hash: u64) -> bool {
        id_hash != 0 && self.external_hd_hashes.contains(&id_hash)
    }

    /// Export active cats' live pose/position/growth transforms for high-DPI desktop skeletal rendering.
    pub fn export_render_cats(&self, out: &mut [CatRenderState; MAX_CATS]) -> usize {
        let mut n = 0usize;
        for slot in &self.slots {
            if !slot.active || n >= MAX_CATS {
                continue;
            }
            out[n] = CatRenderState {
                id_hash: slot.id_hash,
                screen_x: slot.cat.screen_x(),
                screen_y: slot.cat.screen_y(),
                facing: if slot.cat.facing >= 0 { 1 } else { -1 },
                pose: slot.cat.pose as u8,
                walk_phase_mrad: slot.cat.walk_phase_mrad,
                growth_permille: slot.cat.growth_permille(),
                t_ms: self.t_ms,
                has_hd_sprite: if self.has_external_hd_sprite(slot.id_hash) { 1 } else { 0 },
            };
            n += 1;
        }
        n
    }

    pub fn set_local_age_days(&mut self, age_days: u32) {
        let d = age_days.max(1);
        self.cat.age_days = d;
        if self.slots[0].active && self.slots[0].is_own {
            self.slots[0].cat.age_days = d;
        }
    }

    pub fn set_local_stats(&mut self, hunger: u8, energy: u8, affection: u8) {
        self.cat.hunger = hunger.min(100);
        self.cat.energy = energy.min(100);
        self.cat.affection = affection.min(100);
        self.cat.mood = derive_mood(self.cat.hunger, self.cat.energy, self.cat.affection, self.cat.pose);
        if self.slots[0].active && self.slots[0].is_own {
            self.slots[0].cat.hunger = self.cat.hunger;
            self.slots[0].cat.energy = self.cat.energy;
            self.slots[0].cat.affection = self.cat.affection;
            self.slots[0].cat.mood = self.cat.mood;
        }
    }

    pub fn set_show_flag(&mut self, show: bool) {
        self.cat.show_flag = show;
        for s in &mut self.slots {
            s.cat.show_flag = show;
        }
    }

    pub fn present_cat_count(&self) -> usize {
        self.slots.iter().filter(|s| s.active).count()
    }

    /// Returns true when high-motion animation is happening (18 FPS); false when calm/sleeping (9 FPS) to save CPU!
    pub fn is_high_motion(&self) -> bool {
        if self.fish.active || self.visitor.kind != VisitorKind::None || self.social.kind != SocialKind::None {
            return true;
        }
        if self.yarn.vx_fp.abs() > 8 || self.yarn.vy_fp.abs() > 8 {
            return true;
        }
        if self.particles.iter().any(|p| p.active) {
            return true;
        }
        for s in &self.slots {
            if !s.active {
                continue;
            }
            if s.entering
                || s.cat.tumble_timer_ms > 0
                || s.cat.vx_milli.abs() > 10
                || s.cat.y_px != 0
                || matches!(
                    s.cat.pose,
                    CatPose::Walk
                        | CatPose::Zoomies
                        | CatPose::Tumble
                        | CatPose::Fight
                        | CatPose::Dance
                        | CatPose::PoopBury
                        | CatPose::Scratch
                        | CatPose::Wiggle
                )
            {
                return true;
            }
        }
        false
    }

    /// Synchronize the currently hosted cats on this screen from a room snapshot or transfer!
    pub fn sync_room_cats(&mut self, incoming: &[RemoteCatInfo], online_devices: u8, auto_roam: bool) {
        self.room_connected = true;
        self.online_devices = online_devices.max(1);
        self.auto_roam = auto_roam;

        // First-connect seamless adoption: bind placeholder local cat (`id_hash == 1`) in place
        // to the real server `id_hash` so our cat never flickers or loses local metabolism!
        if self.slots[0].active && self.slots[0].id_hash == 1 && self.slots[0].is_own {
            if let Some(own_info) = incoming.iter().find(|c| c.is_own != 0) {
                self.slots[0].id_hash = own_info.id_hash;
            }
        }

        // Mark existing slots that are no longer hosted here as inactive
        for slot in &mut self.slots {
            if slot.active {
                let still_here = incoming.iter().any(|c| c.id_hash == slot.id_hash);
                if !still_here {
                    slot.active = false;
                }
            }
        }

        // Update existing or insert newly arrived cats with smooth edge entry!
        for info in incoming.iter().take(MAX_CATS) {
            if let Some(slot) = self.slots.iter_mut().find(|s| s.active && s.id_hash == info.id_hash) {
                slot.cat.color_idx = (info.color_idx as usize) % 5;
                slot.is_own = info.is_own != 0;
                if slot.is_own {
                    // Own cat: keep live local metabolism (hunger/energy/affection) authoritative
                    // so stale server snapshots never revert your local bars!
                    slot.cat.age_days = slot.cat.age_days.max(info.age_days.max(1));
                } else {
                    slot.cat.age_days = info.age_days.max(1);
                    slot.cat.hunger = info.hunger.min(100);
                    slot.cat.energy = info.energy.min(100);
                    slot.cat.affection = info.affection.min(100);
                    slot.cat.mood = info.mood_code;
                }
                if info.country[0].is_ascii_alphabetic() && info.country[1].is_ascii_alphabetic() {
                    slot.cat.country = info.country;
                    slot.cat.show_flag = true;
                }
                if slot.is_own {
                    self.cat = slot.cat;
                }
            } else if let Some(empty) = self.slots.iter_mut().find(|s| !s.active) {
                let from_right = info.entry_right != 0;
                let mut c = if info.is_own != 0 {
                    // Returning home from another screen: preserve our real local stats!
                    self.cat
                } else {
                    CatState::new()
                };
                c.color_idx = (info.color_idx as usize) % 5;
                if info.is_own != 0 {
                    c.age_days = c.age_days.max(info.age_days.max(1));
                } else {
                    c.age_days = info.age_days.max(1);
                    c.hunger = info.hunger.min(100);
                    c.energy = info.energy.min(100);
                    c.affection = info.affection.min(100);
                    c.mood = info.mood_code;
                }
                c.show_flag = self.cat.show_flag;
                if info.country[0].is_ascii_alphabetic() && info.country[1].is_ascii_alphabetic() {
                    c.country = info.country;
                }
                // Walk smoothly in from the entry edge!
                c.x_milli = if from_right { 1040 } else { -40 };
                c.facing = if from_right { -1 } else { 1 };
                c.vx_milli = c.facing * 260;
                c.pose = CatPose::Walk;
                c.pose_timer_ms = 1800;

                *empty = CatSlot {
                    active: true,
                    id_hash: info.id_hash,
                    is_own: info.is_own != 0,
                    entering: true,
                    cat: c,
                };
                if empty.is_own {
                    self.cat = empty.cat;
                }
                self.pending_sound = Some(SoundKind::Arrive);
            }
        }

        // Reset social encounter if either participant left
        if self.social.kind != SocialKind::None
            && (!self.slots[self.social.a_idx].active || !self.slots[self.social.b_idx].active)
        {
            self.social.kind = SocialKind::None;
        }
    }

    /// Fallback back to solo local mode if disconnected cleanly.
    pub fn set_offline(&mut self) {
        self.room_connected = false;
        self.online_devices = 1;
        if self.present_cat_count() == 0 {
            self.slots[0] = CatSlot {
                active: true,
                id_hash: 1,
                is_own: true,
                entering: false,
                cat: self.cat,
            };
        }
    }

    /// Click/tap at normalized `(nx_milli, ny_milli)` in `0..=1000`.
    /// Returns `true` if a cat was petted (so host can broadcast `interact: pet`), `false` if poop scooped or empty.
    pub fn on_click(&mut self, nx_milli: i32, _ny_milli: i32) -> bool {
        for p in &mut self.poops {
            if p.active && (p.x_milli - nx_milli).abs() < 140 {
                p.active = false;
                let px = 24 + (p.x_milli * 192) / 1000;
                self.spawn_particles(px, 224, ParticleKind::Sparkle, 5);
                self.cat.affection = (self.cat.affection + 3).min(100);
                for s in &mut self.slots {
                    if s.active && s.is_own {
                        s.cat.affection = self.cat.affection;
                    }
                }
                self.hud_flash_ms = 4000;
                self.stats_dirty = true;
                self.pending_sound = Some(SoundKind::Scoop);
                return false;
            }
        }

        // Pet the nearest active cat on screen!
        let mut best: Option<(usize, i32)> = None;
        for (i, slot) in self.slots.iter().enumerate() {
            if !slot.active {
                continue;
            }
            let dist = (slot.cat.x_milli - nx_milli).abs();
            if best.map(|(_, d)| dist < d).unwrap_or(true) {
                best = Some((i, dist));
            }
        }
        if let Some((idx, _)) = best {
            let slot = &mut self.slots[idx];
            slot.cat.pose = CatPose::Purr;
            slot.cat.pose_timer_ms = 2400;
            slot.cat.vx_milli = 0;
            slot.cat.affection = (slot.cat.affection + 4).min(100);
            slot.cat.energy = (slot.cat.energy + 2).min(100);
            slot.cat.mood = 2; // purring
            if slot.is_own {
                self.cat = slot.cat;
            }
            if slot.cat.y_px == 0 {
                slot.cat.vy_px = -75;
            }
            let cx = slot.cat.screen_x();
            let cy = slot.cat.screen_y() - 18;
            self.spawn_particles(cx, cy, ParticleKind::Heart, 4);
            self.hud_flash_ms = 4000;
            self.stats_dirty = true;
            self.pending_sound = Some(SoundKind::Meow);
            return true;
        }
        false
    }

    /// Drop a golden pixel fish treat!
    pub fn feed_fish(&mut self, nx_milli: Option<i32>) {
        let tx = nx_milli
            .unwrap_or_else(|| self.rng.range(180, 820))
            .clamp(120, 880);
        self.fish = FishTreat {
            active: true,
            x_milli: tx,
            y_px: -120,
            vy_px: 40,
        };
        for slot in &mut self.slots {
            if slot.active {
                slot.cat.tumble_timer_ms = 0;
            }
        }
        self.hud_flash_ms = 4500;
        self.pending_sound = Some(SoundKind::Feed);
    }

    /// Trigger gravity tumble on all cats currently on screen!
    pub fn trigger_tumble(&mut self, dir: i32) {
        let d = if dir >= 0 { 1 } else { -1 };
        self.tilt_milli = d * 850;
        self.social.kind = SocialKind::None;
        for slot in &mut self.slots {
            if slot.active {
                slot.cat.tumble_timer_ms = 1400;
                slot.cat.pose = CatPose::Tumble;
                slot.cat.vx_milli = d * 540;
                slot.cat.facing = d;
            }
        }
        self.yarn.vx_fp = d * 65 * 16;
        self.yarn.vy_fp = -36 * 16;
        self.pending_sound = Some(SoundKind::Tumble);
    }

    /// Cycle through fun showcase habits manually (Spacebar / Menu).
    pub fn trigger_fun_habit(&mut self) {
        const HABITS: [CatPose; 10] = [
            CatPose::Zoomies,
            CatPose::PoopSquat,
            CatPose::Yawn,
            CatPose::Knead,
            CatPose::Scratch,
            CatPose::Wiggle,
            CatPose::Dance,
            CatPose::Sunbathe,
            CatPose::Stretch,
            CatPose::Fight,
        ];
        let idx = (self.rng.next_u32() as usize) % HABITS.len();
        let chosen = HABITS[idx];
        self.social.kind = SocialKind::None;
        for slot in &mut self.slots {
            if !slot.active {
                continue;
            }
            slot.cat.pose = chosen;
            slot.cat.pose_timer_ms = match chosen {
                CatPose::PoopSquat => 2300,
                CatPose::Zoomies => 2800,
                _ => 3400,
            };
            if chosen == CatPose::Zoomies {
                let dir = if slot.cat.x_milli > 500 { -1 } else { 1 };
                slot.cat.facing = dir;
                slot.cat.vx_milli = dir * 480;
            } else {
                slot.cat.vx_milli = 0;
            }
        }
    }

    /// Summon a rare mysterious visitor (UFO / Neon Mouse / Firefly Swarm)!
    pub fn summon_visitor(&mut self) {
        let roll = self.rng.next_u32() % 3;
        match roll {
            0 => {
                self.visitor = Visitor {
                    kind: VisitorKind::Ufo,
                    x_milli: -50,
                    vx_milli: 140,
                    timer_ms: 9500,
                    beaming: false,
                };
            }
            1 => {
                self.visitor = Visitor {
                    kind: VisitorKind::Mouse,
                    x_milli: 1050,
                    vx_milli: -260,
                    timer_ms: 6000,
                    beaming: false,
                };
            }
            _ => {
                self.visitor = Visitor {
                    kind: VisitorKind::FireflySwarm,
                    x_milli: 500,
                    vx_milli: 70,
                    timer_ms: 8000,
                    beaming: false,
                };
            }
        }
    }

    pub fn cycle_theme(&mut self) {
        self.theme = self.theme.next();
    }

    /// Cycle own cat colorway and return the new color index (0..5) for server sync.
    pub fn cycle_color(&mut self) -> u8 {
        self.cat.color_idx = (self.cat.color_idx + 1) % 5;
        let next = self.cat.color_idx;
        let mut spark_pos = None;
        for slot in &mut self.slots {
            if slot.active && slot.is_own {
                slot.cat.color_idx = next;
                spark_pos = Some((slot.cat.screen_x(), slot.cat.screen_y() - 16));
            }
        }
        if let Some((cx, cy)) = spark_pos {
            self.spawn_particles(cx, cy, ParticleKind::Sparkle, 4);
        }
        next as u8
    }

    fn spawn_particles(&mut self, px: i32, py: i32, kind: ParticleKind, count: usize) {
        let mut spawned = 0;
        const STAR_COLS: [u16; 4] = [colors::AQUA, colors::PINK, colors::GOLD, colors::LEAF];
        for slot in &mut self.particles {
            if spawned >= count {
                break;
            }
            if !slot.active {
                let col = match kind {
                    ParticleKind::Heart => colors::PINK,
                    ParticleKind::Sparkle => colors::AQUA,
                    ParticleKind::Stardust => STAR_COLS[(self.rng.next_u32() as usize) % 4],
                };
                *slot = Particle {
                    active: true,
                    x_fp: (px + self.rng.range(-8, 8)) * 16,
                    y_fp: (py + self.rng.range(-5, 5)) * 16,
                    vx_fp: self.rng.range(-14, 14) * 16,
                    vy_fp: self.rng.range(-28, -14) * 16,
                    life_ms: self.rng.range(750, 1250),
                    kind,
                    color: col,
                };
                spawned += 1;
            }
        }
    }

    fn drop_poop(&mut self, x_milli: i32) {
        for p in &mut self.poops {
            if !p.active {
                p.active = true;
                p.x_milli = x_milli.clamp(80, 920);
                return;
            }
        }
        self.poops[0] = Poop {
            active: true,
            x_milli: x_milli.clamp(80, 920),
        };
    }

    /// Advance world simulation by `dt_ms`.
    /// Returns `Some(exit_right)` (`0` = left, `1` = right) if a cat decides to auto-roam to another device!
    pub fn step(&mut self, dt_ms: u32) -> Option<u8> {
        let dt = dt_ms.min(80) as i32;
        self.t_ms = self.t_ms.wrapping_add(dt as u32);
        self.tilt_milli = (self.tilt_milli * (1000 - dt * 2).max(0)) / 1000;

        // 1. Update HUD flash timer + natural pet metabolism every 45 seconds
        if self.hud_flash_ms > 0 {
            self.hud_flash_ms = (self.hud_flash_ms - dt).max(0);
        }
        self.stats_tick_ms += dt;
        if self.stats_tick_ms >= 45_000 {
            self.stats_tick_ms -= 45_000;
            for slot in &mut self.slots {
                if !slot.active {
                    continue;
                }
                // Slowly get hungrier over time (~1% every 45s)
                slot.cat.hunger = (slot.cat.hunger + 1).min(100);
                // Sleeping/loafing recovers energy; running/playing spends energy
                if matches!(slot.cat.pose, CatPose::Sleep | CatPose::Loaf | CatPose::Sunbathe) {
                    slot.cat.energy = (slot.cat.energy + 3).min(100);
                } else if matches!(slot.cat.pose, CatPose::Zoomies | CatPose::Fight | CatPose::Walk) {
                    slot.cat.energy = slot.cat.energy.saturating_sub(2);
                } else {
                    slot.cat.energy = slot.cat.energy.saturating_sub(1);
                }
                slot.cat.mood = derive_mood(
                    slot.cat.hunger,
                    slot.cat.energy,
                    slot.cat.affection,
                    slot.cat.pose,
                );
                if slot.is_own {
                    self.cat = slot.cat;
                    self.stats_dirty = true;
                }
            }
        }

        if self.fish.active && self.fish.y_px < 0 {
            self.fish.vy_px += (380 * dt) / 1000;
            self.fish.y_px += (self.fish.vy_px * dt) / 1000;
            if self.fish.y_px > 0 {
                self.fish.y_px = 0;
                self.fish.vy_px = 0;
            }
        }

        // 2. Social encounter timer between 2+ cats on screen!
        if self.social.kind != SocialKind::None {
            self.social.timer_ms -= dt;
            if self.social.timer_ms <= 0 {
                self.social.kind = SocialKind::None;
                self.social_cooldown_ms = self.rng.range(6_000, 12_000);
            }
        } else if self.present_cat_count() >= 2 {
            self.social_cooldown_ms -= dt;
            if self.social_cooldown_ms <= 0 {
                self.try_start_social();
            }
        }

        // 3. Step every active cat slot
        let mut auto_roam_exit: Option<u8> = None;
        if self.roam_cooldown_ms > 0 {
            self.roam_cooldown_ms -= dt;
        }

        let mut pending_poops: [Option<i32>; MAX_CATS] = [None; MAX_CATS];
        let mut pending_sparks: [Option<(i32, i32, ParticleKind, usize)>; MAX_CATS] = [None; MAX_CATS];

        for i in 0..MAX_CATS {
            if !self.slots[i].active {
                continue;
            }
            let in_social = self.social.kind != SocialKind::None
                && (self.social.a_idx == i || self.social.b_idx == i);

            let slot = &mut self.slots[i];

            // Blink cycle
            slot.cat.blink_timer_ms -= dt;
            if slot.cat.blink_timer_ms <= 0 {
                slot.cat.is_blinking = !slot.cat.is_blinking;
                slot.cat.blink_timer_ms = if slot.cat.is_blinking {
                    140
                } else {
                    self.rng.range(2200, 4800)
                };
            }

            // Vertical jump physics
            if slot.cat.y_px < 0 || slot.cat.vy_px != 0 {
                slot.cat.vy_px += (360 * dt) / 1000;
                slot.cat.y_px += (slot.cat.vy_px * dt) / 1000;
                if slot.cat.y_px >= 0 {
                    slot.cat.y_px = 0;
                    slot.cat.vy_px = 0;
                }
            }

            // Smooth entry from screen edge when arriving from another device!
            if slot.entering {
                slot.cat.x_milli += (slot.cat.vx_milli * dt) / 1000;
                if slot.cat.x_milli >= 180 && slot.cat.x_milli <= 820 {
                    slot.entering = false;
                    slot.cat.pose_timer_ms = self.rng.range(1600, 3200);
                }
            } else if slot.cat.tumble_timer_ms > 0 {
                slot.cat.tumble_timer_ms -= dt;
                slot.cat.pose = CatPose::Tumble;
                slot.cat.x_milli += (slot.cat.vx_milli * dt) / 1000;
                if slot.cat.x_milli < 60 {
                    slot.cat.x_milli = 60;
                    slot.cat.vx_milli = (slot.cat.vx_milli.abs() * 55) / 100;
                    pending_sparks[i] = Some((36, 220, ParticleKind::Sparkle, 3));
                } else if slot.cat.x_milli > 940 {
                    slot.cat.x_milli = 940;
                    slot.cat.vx_milli = -(slot.cat.vx_milli.abs() * 55) / 100;
                    pending_sparks[i] = Some((204, 220, ParticleKind::Sparkle, 3));
                }
                if slot.cat.tumble_timer_ms <= 0 {
                    slot.cat.vx_milli = 0;
                    slot.cat.pose = CatPose::Sit;
                    slot.cat.pose_timer_ms = 1800;
                }
            } else if self.fish.active {
                let diff = self.fish.x_milli - slot.cat.x_milli;
                if diff.abs() < 45 && self.fish.y_px >= -10 {
                    self.fish.active = false;
                    slot.cat.vx_milli = 0;
                    slot.cat.pose = CatPose::Purr;
                    slot.cat.pose_timer_ms = 2200;
                    slot.cat.vy_px = -65;
                    slot.cat.hunger = slot.cat.hunger.saturating_sub(28);
                    slot.cat.energy = (slot.cat.energy + 12).min(100);
                    slot.cat.affection = (slot.cat.affection + 5).min(100);
                    slot.cat.mood = 1; // happy!
                    slot.cat.digest_timer_ms = self.rng.range(9_000, 16_000);
                    if slot.is_own {
                        self.cat = slot.cat;
                        self.stats_dirty = true;
                    }
                    self.hud_flash_ms = 4000;
                    pending_sparks[i] = Some((slot.cat.screen_x(), 210, ParticleKind::Heart, 5));
                    self.pending_sound = Some(SoundKind::Purr);
                } else {
                    let dir = if diff >= 0 { 1 } else { -1 };
                    slot.cat.facing = dir;
                    slot.cat.vx_milli = dir * 320;
                    slot.cat.pose = CatPose::Walk;
                    slot.cat.x_milli += (slot.cat.vx_milli * dt) / 1000;
                }
            } else if in_social {
                slot.cat.vx_milli = 0;
            } else {
                // Digest timer -> post-meal poop!
                if slot.cat.digest_timer_ms > 0 {
                    slot.cat.digest_timer_ms -= dt;
                    if slot.cat.digest_timer_ms <= 0 {
                        slot.cat.pose = CatPose::PoopSquat;
                        slot.cat.pose_timer_ms = 2200;
                        slot.cat.vx_milli = 0;
                    }
                }

                slot.cat.pose_timer_ms -= dt;
                if slot.cat.pose_timer_ms <= 0 {
                    if slot.cat.pose == CatPose::PoopSquat {
                        pending_poops[i] = Some(slot.cat.x_milli - slot.cat.facing * 50);
                        slot.cat.pose = CatPose::PoopBury;
                        slot.cat.pose_timer_ms = 1900;
                        slot.cat.vx_milli = 0;
                    } else if slot.cat.pose == CatPose::Wiggle {
                        slot.cat.pose = CatPose::Zoomies;
                        slot.cat.pose_timer_ms = 1600;
                        slot.cat.vy_px = -105;
                        slot.cat.vx_milli = slot.cat.facing * 420;
                    } else {
                        pick_next_habit_for(&mut slot.cat, &mut self.rng);
                    }
                }

                slot.cat.x_milli += (slot.cat.vx_milli * dt) / 1000;
                if slot.cat.x_milli < 70 {
                    // Chance to wander off to another connected screen in the room!
                    if self.room_connected
                        && self.auto_roam
                        && self.online_devices > 1
                        && self.roam_cooldown_ms <= 0
                        && auto_roam_exit.is_none()
                        && (self.rng.next_u32() % 100) < 35
                    {
                        auto_roam_exit = Some(0);
                        self.roam_cooldown_ms = 18_000;
                    }
                    slot.cat.x_milli = 70;
                    slot.cat.facing = 1;
                    slot.cat.vx_milli = slot.cat.vx_milli.abs();
                } else if slot.cat.x_milli > 930 {
                    if self.room_connected
                        && self.auto_roam
                        && self.online_devices > 1
                        && self.roam_cooldown_ms <= 0
                        && auto_roam_exit.is_none()
                        && (self.rng.next_u32() % 100) < 35
                    {
                        auto_roam_exit = Some(1);
                        self.roam_cooldown_ms = 18_000;
                    }
                    slot.cat.x_milli = 930;
                    slot.cat.facing = -1;
                    slot.cat.vx_milli = -slot.cat.vx_milli.abs();
                }
            }

            if slot.cat.vx_milli.abs() > 20 {
                let step_mrad = if slot.cat.pose == CatPose::Zoomies {
                    dt * 20
                } else {
                    dt * 11
                };
                slot.cat.walk_phase_mrad = (slot.cat.walk_phase_mrad + step_mrad) % 6283;
                if slot.cat.stage() >= 4
                    && (self.t_ms / 180) % 2 == 0
                    && self.rng.next_u32() % 5 == 0
                {
                    pending_sparks[i] = Some((
                        slot.cat.screen_x() - slot.cat.facing * 10,
                        slot.cat.screen_y() - 6,
                        ParticleKind::Stardust,
                        1,
                    ));
                }
            }

            if slot.is_own {
                self.cat = slot.cat;
            }
        }

        for p in pending_poops.into_iter().flatten() {
            self.drop_poop(p);
        }
        for s in pending_sparks.into_iter().flatten() {
            self.spawn_particles(s.0, s.1, s.2, s.3);
        }

        self.step_yarn(dt);
        self.step_visitor(dt);

        for p in &mut self.particles {
            if !p.active {
                continue;
            }
            p.life_ms -= dt;
            if p.life_ms <= 0 {
                p.active = false;
                continue;
            }
            p.x_fp += (p.vx_fp * dt) / 1000;
            p.y_fp += (p.vy_fp * dt) / 1000;
        }

        auto_roam_exit
    }

    fn try_start_social(&mut self) {
        // Find two active cats within close proximity
        for a in 0..MAX_CATS {
            if !self.slots[a].active || self.slots[a].entering {
                continue;
            }
            for b in (a + 1)..MAX_CATS {
                if !self.slots[b].active || self.slots[b].entering {
                    continue;
                }
                let dist = (self.slots[a].cat.x_milli - self.slots[b].cat.x_milli).abs();
                if dist < 240 {
                    let kind = match self.rng.next_u32() % 5 {
                        0 => SocialKind::Fight,
                        1 => SocialKind::Groom,
                        2 => SocialKind::Sunbathe,
                        3 => SocialKind::Dance,
                        _ => SocialKind::Cuddle,
                    };
                    let mid = (self.slots[a].cat.x_milli + self.slots[b].cat.x_milli) / 2;
                    let a_left = self.slots[a].cat.x_milli <= self.slots[b].cat.x_milli;
                    self.slots[a].cat.facing = if a_left { 1 } else { -1 };
                    self.slots[b].cat.facing = if a_left { -1 } else { 1 };
                    let (pa, pb) = match kind {
                        SocialKind::Fight => (CatPose::Fight, CatPose::Fight),
                        SocialKind::Groom => (CatPose::Groom, CatPose::Purr),
                        SocialKind::Sunbathe => (CatPose::Sunbathe, CatPose::Sunbathe),
                        SocialKind::Dance => (CatPose::Dance, CatPose::Dance),
                        SocialKind::Cuddle | SocialKind::None => (CatPose::Purr, CatPose::Sleep),
                    };
                    self.slots[a].cat.pose = pa;
                    self.slots[b].cat.pose = pb;
                    self.slots[a].cat.vx_milli = 0;
                    self.slots[b].cat.vx_milli = 0;
                    self.social = SocialEncounter {
                        kind,
                        a_idx: a,
                        b_idx: b,
                        x_milli: mid,
                        timer_ms: 4200,
                    };
                    let sx = 24 + (mid * 192) / 1000;
                    let pkind = if kind == SocialKind::Fight {
                        ParticleKind::Sparkle
                    } else {
                        ParticleKind::Heart
                    };
                    self.spawn_particles(sx, 204, pkind, 4);
                    return;
                }
            }
        }
    }

    fn step_yarn(&mut self, dt: i32) {
        self.yarn.vx_fp += (self.tilt_milli * 75 * 16 * dt) / 1_000_000;
        self.yarn.vy_fp += (240 * 16 * dt) / 1000;
        self.yarn.x_fp += (self.yarn.vx_fp * dt) / 1000;
        self.yarn.y_fp += (self.yarn.vy_fp * dt) / 1000;
        self.yarn.vx_fp = (self.yarn.vx_fp * (1000 - (dt * 7) / 10).max(0)) / 1000;

        if self.yarn.y_fp > 224 * 16 {
            self.yarn.y_fp = 224 * 16;
            if self.yarn.vy_fp.abs() > 16 * 16 {
                self.yarn.vy_fp = -(self.yarn.vy_fp * 45) / 100;
            } else {
                self.yarn.vy_fp = 0;
            }
        }
        if self.yarn.x_fp < 14 * 16 {
            self.yarn.x_fp = 14 * 16;
            self.yarn.vx_fp = (self.yarn.vx_fp.abs() * 60) / 100;
        } else if self.yarn.x_fp > 226 * 16 {
            self.yarn.x_fp = 226 * 16;
            self.yarn.vx_fp = -(self.yarn.vx_fp.abs() * 60) / 100;
        }

        let yx = self.yarn.x_fp / 16;
        for slot in &self.slots {
            if !slot.active {
                continue;
            }
            let cx = slot.cat.screen_x();
            if (cx - yx).abs() < 16 && slot.cat.y_px.abs() < 12 && self.yarn.vx_fp.abs() < 22 * 16 {
                let dir = if slot.cat.facing >= 0 { 1 } else { -1 };
                self.yarn.vx_fp = dir * self.rng.range(48, 76) * 16;
                self.yarn.vy_fp = -32 * 16;
                break;
            }
        }
        self.yarn.rot_mrad = (self.yarn.rot_mrad + (self.yarn.vx_fp * dt) / 120) % 6283;
    }

    fn step_visitor(&mut self, dt: i32) {
        if self.visitor.kind == VisitorKind::None {
            self.visitor_cooldown_ms -= dt;
            if self.visitor_cooldown_ms <= 0 {
                self.summon_visitor();
                self.visitor_cooldown_ms = self.rng.range(28_000, 48_000);
            }
            return;
        }
        self.visitor.timer_ms -= dt;
        if self.visitor.timer_ms <= 0 {
            self.visitor.kind = VisitorKind::None;
            return;
        }
        let target_x = self
            .slots
            .iter()
            .find(|s| s.active)
            .map(|s| s.cat.x_milli)
            .unwrap_or(500);
        match self.visitor.kind {
            VisitorKind::Ufo => {
                let diff = target_x - self.visitor.x_milli;
                if diff.abs() < 55 {
                    self.visitor.beaming = true;
                } else {
                    self.visitor.beaming = false;
                    self.visitor.x_milli += (diff.signum() * 160 * dt) / 1000;
                }
            }
            VisitorKind::Mouse => {
                self.visitor.x_milli += (self.visitor.vx_milli * dt) / 1000;
                if self.visitor.x_milli < -60 || self.visitor.x_milli > 1060 {
                    self.visitor.kind = VisitorKind::None;
                }
            }
            VisitorKind::FireflySwarm => {
                self.visitor.x_milli += (self.visitor.vx_milli * dt) / 1000;
                if self.visitor.x_milli < 120 || self.visitor.x_milli > 880 {
                    self.visitor.vx_milli = -self.visitor.vx_milli;
                }
            }
            VisitorKind::None => {}
        }
    }

    /// Render the entire 240x240 scene onto ANY `Canvas240` (FullFrameBuffer OR ESP32 StripFrameBuffer!).
    pub fn render<C: Canvas240>(&self, gfx: &mut C) {
        let t_ms = self.t_ms;

        // 1. Background atmosphere
        self.draw_atmosphere(gfx, t_ms);

        // 2. Lv.2+ Cardboard Box unlock if any present cat reached Day 7+
        let max_stage = self
            .slots
            .iter()
            .filter(|s| s.active)
            .map(|s| s.cat.stage())
            .max()
            .unwrap_or(self.cat.stage());
        if max_stage >= 2 {
            draw_cardboard_box(gfx);
        }

        // 3. Sunbeam during multi-cat Sunbathe encounter!
        if self.social.kind == SocialKind::Sunbathe {
            let sx = 24 + (self.social.x_milli * 192) / 1000;
            for r in 0..5i32 {
                let top_x = sx - 28 + r * 14 - 38;
                let bot_x = sx - 24 + r * 12;
                for step in 0..26i32 {
                    let px = top_x + ((bot_x - top_x) * step) / 26;
                    let py = 14 + (212 * step) / 26;
                    if (step + (t_ms / 250) as i32 + r) % 3 == 0 {
                        gfx.px(px, py, if step % 2 == 0 { colors::GOLD } else { colors::CREAM });
                    }
                }
            }
        }

        // 4. Yarn ball
        let bx = self.yarn.x_fp / 16;
        let by = self.yarn.y_fp / 16;
        gfx.circle(bx, by, 4, colors::CORAL);
        let s = (2 * sin_i32(self.yarn.rot_mrad)) / 1000;
        gfx.line(bx - 3, by - 1 + s, bx + 3, by + 1 - s, colors::PINK);
        gfx.line(bx - 4, by + 4, bx - 10, by + 4, colors::LILAC);

        // 5. Steaming pixel poops
        for p in &self.poops {
            if p.active {
                let px = 24 + (p.x_milli * 192) / 1000;
                draw_pixel_poop(gfx, px, 228, t_ms);
            }
        }

        // 6. Golden pixel fish treat
        if self.fish.active {
            let fx = 24 + (self.fish.x_milli * 192) / 1000;
            let fy = 224 + (self.fish.y_px * 65) / 100;
            gfx.line(fx - 4, fy, fx + 4, fy - 2, colors::GOLD);
            gfx.line(fx - 4, fy, fx + 4, fy + 2, colors::GOLD);
            gfx.line(fx + 4, fy - 2, fx + 7, fy, colors::CREAM);
            gfx.line(fx + 4, fy + 2, fx + 7, fy, colors::CREAM);
            gfx.line(fx - 4, fy, fx - 8, fy - 3, colors::CORAL);
            gfx.line(fx - 4, fy, fx - 8, fy + 3, colors::CORAL);
        }

        // 7. Rare mysterious visitor
        if self.visitor.kind != VisitorKind::None {
            self.draw_visitor(gfx, t_ms);
        }

        // 8. Draw all synced cats currently on this screen!
        let mut any_cat = false;
        for slot in &self.slots {
            if !slot.active {
                continue;
            }
            any_cat = true;
            let is_hd = self.has_external_hd_sprite(slot.id_hash);
            if !is_hd {
                if let Some(spr) = self.find_custom_sprite(slot.id_hash) {
                    draw_custom_rgb565_cat(gfx, &slot.cat, spr, t_ms);
                } else {
                    draw_wire_cat(gfx, &slot.cat, t_ms);
                }
            }

            let cx = slot.cat.screen_x();
            let cy = slot.cat.screen_y();
            let g = slot.cat.growth_permille();
            let head_top = if is_hd {
                cy - (48 * g) / 1000
            } else {
                cy - (26 * g) / 1000
            };
            if slot.cat.stage() >= 3 {
                draw_pixel_crown(gfx, cx + slot.cat.facing * 4, head_top - 6);
            }
            if slot.cat.show_flag {
                let flag_y = if slot.cat.stage() >= 3 {
                    head_top - 16
                } else {
                    head_top - 10
                };
                draw_pixel_flag(gfx, cx, flag_y, slot.cat.country);
            }

            // Crisp micro-VFX for HD custom cats (Zzz / Zoomies streaks / Tumble dizzy stars)
            if is_hd {
                let dir = if slot.cat.facing >= 0 { 1 } else { -1 };
                let t = t_ms as i32;
                if slot.cat.pose == CatPose::Sleep && (t_ms / 550) % 2 == 0 {
                    let rise = ((t_ms / 240) % 7) as i32;
                    let zx = cx + dir * 14;
                    let zy = head_top - 2 - rise;
                    gfx.line(zx, zy, zx + 3, zy, colors::LILAC);
                    gfx.line(zx + 3, zy, zx, zy + 3, colors::LILAC);
                    gfx.line(zx, zy + 3, zx + 3, zy + 3, colors::LILAC);
                } else if slot.cat.pose == CatPose::Zoomies {
                    let hw = (24 * g) / 1000;
                    gfx.line(cx - dir * (hw + 2), cy - 16, cx - dir * (hw + 11), cy - 16, colors::AQUA);
                    gfx.line(cx - dir * (hw + 1), cy - 8, cx - dir * (hw + 9), cy - 8, colors::PINK);
                } else if slot.cat.pose == CatPose::Tumble {
                    let ox = (7 * cos_i32(t * 14)) / 1000;
                    let oy = (2 * sin_i32(t * 14)) / 1000;
                    gfx.px(cx + ox, head_top - 3 + oy, colors::GOLD);
                    gfx.px(cx - ox, head_top - 3 - oy, colors::AQUA);
                }
            }

            // Hungry reminder: blinking mini golden pixel fish thought-bubble when satiety <= 25%!
            if slot.cat.hunger >= 75 && (t_ms / 500) % 2 == 0 {
                let fx = cx + slot.cat.facing * 14;
                let fy = head_top - 4;
                gfx.line(fx - 2, fy, fx + 2, fy - 1, colors::GOLD);
                gfx.line(fx - 2, fy, fx + 2, fy + 1, colors::GOLD);
                gfx.px(fx + 3, fy, colors::WHITE);
                gfx.px(fx - 4, fy - 1, colors::CORAL);
                gfx.px(fx - 4, fy + 1, colors::CORAL);
            }
        }

        // If our cat is currently out visiting another screen, draw a cute pulsing paw portal beacon!
        if !any_cat {
            let pulse = (t_ms / 400) % 2 == 0;
            let col = if pulse { colors::AQUA } else { colors::LILAC };
            gfx.circle(120, 218, 6, col);
            gfx.px(120, 218, colors::PINK);
            gfx.px(118, 216, colors::WHITE);
            gfx.px(120, 215, colors::WHITE);
            gfx.px(122, 216, colors::WHITE);
        }

        // 9. Particles
        for p in &self.particles {
            if !p.active {
                continue;
            }
            let px = p.x_fp / 16;
            let py = p.y_fp / 16;
            match p.kind {
                ParticleKind::Heart => {
                    gfx.px(px - 1, py - 1, p.color);
                    gfx.px(px + 1, py - 1, p.color);
                    gfx.line(px - 2, py, px + 2, py, p.color);
                    gfx.line(px - 1, py + 1, px + 1, py + 1, p.color);
                    gfx.px(px, py + 2, colors::WHITE);
                }
                ParticleKind::Sparkle | ParticleKind::Stardust => {
                    gfx.px(px, py, colors::WHITE);
                    gfx.px(px - 1, py, p.color);
                    gfx.px(px + 1, py, p.color);
                    gfx.px(px, py - 1, p.color);
                    gfx.px(px, py + 1, p.color);
                }
            }
        }

        // 10. Crisp minimalist 3-bar pixel pet status HUD (visible on hover, after feed/pet, or in OLED Tank mode!)
        if self.hovered || self.hud_flash_ms > 0 || !self.transparent_mode {
            draw_pixel_stats_hud(
                gfx,
                self.cat.satiety(),
                self.cat.energy,
                self.cat.affection,
                self.room_connected,
            );
        }

        // Ground accent line in OLED Tank mode
        if !self.transparent_mode {
            gfx.line(10, 232, 230, 232, colors::DIMBLUE);
        }
    }

    fn draw_atmosphere<C: Canvas240>(&self, gfx: &mut C, t_ms: u32) {
        let t = t_ms as i32;
        match self.theme {
            Theme::Meadow => {
                for i in 0..10i32 {
                    let speed = 10 + (i % 3) * 3;
                    let y = 224 - (((t * speed) / 1000 + i * 31) % 210);
                    let x = 16 + ((i * 53) % 208) + (4 * sin_i32((t * 12) / 10 + i * 1000)) / 1000;
                    let col = match i % 3 {
                        0 => colors::AQUA,
                        1 => colors::LILAC,
                        _ => colors::DIMBLUE,
                    };
                    gfx.px(x, y, col);
                }
                let bx = 120 + (78 * sin_i32((t * 34) / 100)) / 1000 + (self.tilt_milli * 16) / 1000;
                let by = 76 + (32 * sin_i32((t * 52) / 100 + 1100)) / 1000 + (6 * cos_i32((t * 24) / 10)) / 1000;
                let flap = (3 * sin_i32(t * 14)) / 1000;
                gfx.line(bx, by, bx - 4, by - 3 + flap, colors::LILAC);
                gfx.line(bx, by, bx + 4, by - 3 + flap, colors::PINK);
                gfx.line(bx, by, bx - 3, by + 2 - flap, colors::AQUA);
                gfx.line(bx, by, bx + 3, by + 2 - flap, colors::AQUA);
                gfx.px(bx, by, colors::WHITE);
                const ROOTS: [i32; 6] = [16, 36, 58, 186, 206, 224];
                for (i, &root) in ROOTS.iter().enumerate() {
                    let height = 12 + ((i as i32 * 23 + 7) % 24);
                    let mut x = root;
                    let mut y = 232;
                    for j in 1..=5i32 {
                        let sway = (4 * sin_i32((t * 11) / 10 + root * 50 + j * 400)) / 1000;
                        let tilt_off = (self.tilt_milli * 12 * j * j) / 25_000;
                        let nx = root + (j * (sway + tilt_off)) / 5;
                        let ny = 232 - (j * height) / 5;
                        gfx.line(x, y, nx, ny, if i % 2 == 1 { colors::LEAF } else { colors::MOSS });
                        if j == 5 && i % 2 == 1 {
                            gfx.px(nx, ny - 1, if i % 3 == 0 { colors::PINK } else { colors::AQUA });
                        }
                        x = nx;
                        y = ny;
                    }
                }
            }
            Theme::Rain => {
                if !self.transparent_mode {
                    const TOWERS: [(i32, i32, i32); 6] = [
                        (16, 152, 18), (40, 138, 22), (72, 160, 14),
                        (148, 144, 20), (178, 132, 24), (208, 156, 16),
                    ];
                    for (i, &(tx, ty, tw)) in TOWERS.iter().enumerate() {
                        gfx.line(tx, ty, tx + tw, ty, colors::DIMBLUE);
                        gfx.line(tx, ty, tx, 228, colors::DIMBLUE);
                        gfx.line(tx + tw, ty, tx + tw, 228, colors::DIMBLUE);
                        let mut wy = ty + 6;
                        while wy < 216 {
                            if (wy + i as i32 * 7) % 3 != 0 {
                                let col = if (wy + i as i32) % 2 == 0 {
                                    colors::AQUA
                                } else if i % 2 == 0 {
                                    colors::PINK
                                } else {
                                    colors::GOLD
                                };
                                let wx = tx + 4 + ((wy * 3) % (tw - 8).max(4));
                                gfx.px(wx, wy, col);
                                gfx.px(wx + 1, wy, col);
                            }
                            wy += 9;
                        }
                    }
                }
                for i in 0..20i32 {
                    let speed = 120 + (i % 4) * 28;
                    let phase = ((t * speed) / 1000 + i * 43) % 224;
                    let rx = ((i * 37 + phase / 4 + (self.tilt_milli * 24) / 1000).rem_euclid(228)) + 6;
                    let ry = phase + 4;
                    let col = if i % 5 == 0 {
                        colors::PINK
                    } else if i % 3 == 0 {
                        colors::SKY
                    } else {
                        colors::AQUA
                    };
                    gfx.line(rx, ry, rx + 2, ry + 7, col);
                    if ry > 214 {
                        let rad = ((ry - 214) / 2).min(5);
                        gfx.line(rx - rad, 228, rx + rad, 228, col);
                        if rad <= 2 {
                            gfx.px(rx, 226, colors::WHITE);
                        }
                    }
                }
            }
            Theme::Sakura => {
                gfx.line(236, 18, 188, 42, colors::LAV);
                gfx.line(188, 42, 152, 54, colors::LAV);
                gfx.line(188, 42, 174, 70, colors::LILAC);
                gfx.line(212, 30, 198, 62, colors::LAV);
                const BUDS: [(i32, i32); 9] = [
                    (150, 54), (162, 48), (174, 70), (186, 40), (198, 62),
                    (212, 32), (224, 24), (168, 56), (206, 46),
                ];
                for (i, &(bx, by)) in BUDS.iter().enumerate() {
                    let glow = if ((t / 333) + i as i32) % 2 == 0 { colors::PINK } else { colors::LILAC };
                    gfx.px(bx, by, colors::WHITE);
                    gfx.px(bx - 1, by, glow);
                    gfx.px(bx + 1, by, glow);
                    gfx.px(bx, by - 1, glow);
                    gfx.px(bx, by + 1, glow);
                }
                for i in 0..18i32 {
                    let py = (((t * (18 + (i % 5) * 6)) / 1000 + i * 29) % 218) + 8;
                    let sway = (14 * sin_i32((t * 21) / 10 + i * 1300)) / 1000;
                    let drift = ((t * 14) / 1000 + i * 41) % 224;
                    let px = (230 - drift + sway).rem_euclid(232) + 4;
                    let col = if i % 4 == 0 {
                        colors::WHITE
                    } else if i % 2 == 0 {
                        colors::PINK
                    } else {
                        colors::LILAC
                    };
                    gfx.px(px, py, col);
                    gfx.px(px + 1, py + (i % 2), col);
                }
            }
            Theme::Starry => {
                let mx = 36;
                let my = 38;
                for dy in -9..=9i32 {
                    for dx in -9..=9i32 {
                        let d1 = dx * dx + dy * dy;
                        let d2 = (dx - 4) * (dx - 4) + (dy + 2) * (dy + 2);
                        if d1 <= 82 && d2 > 66 {
                            gfx.px(mx + dx, my + dy, if d1 > 64 { colors::GOLD } else { colors::CREAM });
                        }
                    }
                }
                const STAR_COLS: [u16; 5] = [colors::WHITE, colors::AQUA, colors::PINK, colors::GOLD, colors::LILAC];
                for i in 0..16i32 {
                    let sx = 18 + ((i * 53 + 17) % 204);
                    let sy = 14 + ((i * 31 + 11) % 118);
                    let tw = ((t / 285) + i * 2) % 3;
                    let col = STAR_COLS[(i as usize) % 5];
                    gfx.px(sx, sy, col);
                    if tw == 0 {
                        gfx.px(sx - 1, sy, col);
                        gfx.px(sx + 1, sy, col);
                        gfx.px(sx, sy - 1, col);
                        gfx.px(sx, sy + 1, col);
                    }
                }
                let shoot = t % 5500;
                if shoot < 700 {
                    let sx = 190 - (shoot * 120) / 700;
                    let sy = 22 + (shoot * 54) / 700;
                    gfx.line(sx, sy, sx + 14, sy - 6, colors::GOLD);
                    gfx.px(sx, sy, colors::WHITE);
                }
                for i in 0..9i32 {
                    let fx = 24 + ((i * 47) % 192) + (18 * sin_i32((t * (11 + (i % 3) * 4)) / 10 + i * 1000)) / 1000;
                    let fy = 135 + ((i * 29) % 82) + (10 * cos_i32((t * 14) / 10 + i * 2000)) / 1000;
                    if sin_i32(t * 4 + i * 1900) > -200 {
                        let fc = match i % 3 {
                            0 => colors::LEAF,
                            1 => colors::GOLD,
                            _ => colors::AQUA,
                        };
                        gfx.px(fx, fy, colors::WHITE);
                        gfx.px(fx - 1, fy, fc);
                        gfx.px(fx + 1, fy, fc);
                        gfx.px(fx, fy - 1, fc);
                        gfx.px(fx, fy + 1, fc);
                    }
                }
            }
            Theme::Hearth => {
                let hx = 204;
                let hy = 228;
                gfx.line(hx - 14, hy, hx + 12, hy - 5, colors::BROWN);
                gfx.line(hx - 12, hy - 5, hx + 14, hy, colors::TAN);
                let fl1 = (3 * sin_i32(t * 14)) / 1000;
                let fl2 = (2 * cos_i32(t * 18)) / 1000;
                gfx.line(hx - 9, hy - 4, hx - 4 + fl2, hy - 20 + fl1, colors::CRIMSON);
                gfx.line(hx + 9, hy - 4, hx + 4 + fl2, hy - 19 - fl1, colors::CRIMSON);
                gfx.line(hx - 6, hy - 4, hx + fl1, hy - 24 + fl2, colors::CORAL);
                gfx.line(hx + 6, hy - 4, hx + fl1, hy - 24 + fl2, colors::CORAL);
                gfx.line(hx - 3, hy - 4, hx + fl2, hy - 16 - fl1, colors::GOLD);
                gfx.line(hx + 3, hy - 4, hx + fl2, hy - 16 - fl1, colors::GOLD);
                gfx.line(hx - 1, hy - 5, hx, hy - 11 + fl2, colors::WHITE);
                gfx.line(hx + 1, hy - 5, hx, hy - 11 + fl2, colors::WHITE);
                for i in 0..12i32 {
                    let ey = 212 - (((t * (24 + (i % 4) * 9)) / 1000 + i * 19) % 165);
                    let sway_amp = 10 + ((212 - ey) * 12) / 100;
                    let ex = hx + (sway_amp * sin_i32((t * 25) / 10 + i * 1400)) / 1000;
                    let ec = match i % 3 {
                        0 => colors::GOLD,
                        1 => colors::CORAL,
                        _ => colors::CRIMSON,
                    };
                    gfx.px(ex, ey, ec);
                }
            }
        }
    }

    fn draw_visitor<C: Canvas240>(&self, gfx: &mut C, t_ms: u32) {
        let t = t_ms as i32;
        match self.visitor.kind {
            VisitorKind::Ufo => {
                let ux = 24 + (self.visitor.x_milli * 192) / 1000;
                let uy = 44 + (3 * sin_i32(t * 4)) / 1000;
                if self.visitor.beaming {
                    for row in 0..28i32 {
                        let by = uy + 6 + row * 6;
                        if by > 228 {
                            break;
                        }
                        let half_w = 4 + (row * 18) / 28;
                        let col = if (row + (t / 100)) % 2 == 0 {
                            colors::AQUA
                        } else {
                            colors::LEAF
                        };
                        gfx.px(ux - half_w, by, col);
                        gfx.px(ux + half_w, by, col);
                        if row % 3 == 0 {
                            gfx.line(ux - half_w + 2, by, ux + half_w - 2, by, colors::DIMBLUE);
                        }
                    }
                }
                gfx.line(ux - 3, uy - 4, ux + 3, uy - 4, colors::AQUA);
                gfx.line(ux - 4, uy - 3, ux + 4, uy - 3, colors::SKY);
                gfx.px(ux - 1, uy - 3, colors::WHITE);
                gfx.line(ux - 8, uy - 1, ux + 8, uy - 1, colors::LILAC);
                gfx.line(ux - 9, uy, ux + 9, uy, colors::WHITE);
                gfx.line(ux - 7, uy + 1, ux + 7, uy + 1, colors::LAV);
                let ph = (t_ms / 125) % 3;
                gfx.px(ux - 5, uy, if ph == 0 { colors::PINK } else { colors::GOLD });
                gfx.px(ux, uy, if ph == 1 { colors::LEAF } else { colors::AQUA });
                gfx.px(ux + 5, uy, if ph == 2 { colors::GOLD } else { colors::PINK });
            }
            VisitorKind::Mouse => {
                let mx = 24 + (self.visitor.x_milli * 192) / 1000;
                let my = 227;
                let d = if self.visitor.vx_milli >= 0 { 1 } else { -1 };
                let wig = ((t_ms / 55) % 2) as i32;
                gfx.line(mx - d * 4, my - 1, mx + d * 4, my - 1, colors::CREAM);
                gfx.line(mx - d * 3, my - 2, mx + d * 3, my - 2, colors::WHITE);
                gfx.line(mx - d * 2, my - 3, mx + d * 2, my - 3, colors::LILAC);
                gfx.px(mx + d * 2, my - 4, colors::PINK);
                gfx.px(mx + d * 3, my - 2, colors::AQUA);
                gfx.px(mx + d * 5, my - 1, colors::PINK);
                gfx.line(mx - d * 4, my - 1, mx - d * 9, my - 2 - wig, colors::PINK);
            }
            VisitorKind::FireflySwarm => {
                let cx = 24 + (self.visitor.x_milli * 192) / 1000;
                let cy = 115 + (28 * sin_i32((t * 18) / 10)) / 1000;
                const COLS: [u16; 5] = [colors::GOLD, colors::LEAF, colors::AQUA, colors::PINK, colors::WHITE];
                for i in 0..8i32 {
                    let ang = (t * (26 + (i % 3) * 6)) / 10 + i * 850;
                    let fx = cx + ((14 + (i % 3) * 10) * cos_i32(ang)) / 1000;
                    let fy = cy + ((10 + (i % 2) * 8) * sin_i32((ang * 14) / 10)) / 1000;
                    let c565 = COLS[(i as usize) % 5];
                    gfx.px(fx, fy, colors::WHITE);
                    if ((t / 165) + i) % 2 == 0 {
                        gfx.px(fx - 1, fy, c565);
                        gfx.px(fx + 1, fy, c565);
                        gfx.px(fx, fy - 1, c565);
                        gfx.px(fx, fy + 1, c565);
                    }
                }
            }
            VisitorKind::None => {}
        }
    }
}

fn pick_next_habit_for(cat: &mut CatState, rng: &mut Rng32) {
    // Low energy -> cat naturally prefers napping or loafing!
    if cat.energy < 22 && (rng.next_u32() % 100) < 65 {
        cat.vx_milli = 0;
        cat.pose = if rng.next_u32() % 2 == 0 { CatPose::Sleep } else { CatPose::Yawn };
        cat.pose_timer_ms = if cat.pose == CatPose::Sleep { 6500 } else { 2200 };
        cat.mood = 4; // sleepy
        return;
    }
    let r = rng.next_u32() % 100;
    if r < 34 {
        let dir = if cat.x_milli < 200 {
            1
        } else if cat.x_milli > 800 {
            -1
        } else if rng.next_u32() % 2 == 0 {
            1
        } else {
            -1
        };
        cat.facing = dir;
        cat.vx_milli = dir * rng.range(110, 175);
        cat.pose = CatPose::Walk;
        cat.pose_timer_ms = rng.range(2400, 4600);
    } else if r < 42 {
        let dir = if cat.x_milli > 500 { -1 } else { 1 };
        cat.facing = dir;
        cat.vx_milli = dir * 460;
        cat.pose = CatPose::Zoomies;
        cat.pose_timer_ms = rng.range(1800, 2800);
    } else {
        cat.vx_milli = 0;
        cat.pose = match r {
            42..=51 => CatPose::Sit,
            52..=59 => CatPose::Loaf,
            60..=67 => CatPose::Groom,
            68..=74 => CatPose::Sleep,
            75..=80 => CatPose::Stretch,
            81..=85 => CatPose::Yawn,
            86..=90 => CatPose::Knead,
            91..=94 => CatPose::Scratch,
            95..=97 => CatPose::Wiggle,
            _ => CatPose::Sunbathe,
        };
        cat.pose_timer_ms = match cat.pose {
            CatPose::Sleep => rng.range(4800, 8200),
            CatPose::Wiggle => 1500,
            _ => rng.range(2400, 4400),
        };
    }
}

fn derive_mood(hunger: u8, energy: u8, affection: u8, pose: CatPose) -> u8 {
    if hunger >= 75 {
        return 5; // hungry
    }
    if energy <= 25 || pose == CatPose::Sleep {
        return 4; // sleepy
    }
    if pose == CatPose::Purr || pose == CatPose::Knead {
        return 2; // purring
    }
    if matches!(pose, CatPose::Zoomies | CatPose::Wiggle | CatPose::Dance | CatPose::Fight) {
        return 3; // playful
    }
    if affection >= 60 {
        return 1; // happy
    }
    0 // curious
}

/// Crisp minimalist 3-bar pixel pet status HUD along the top edge (satiety / energy / affection + room dot).
fn draw_pixel_stats_hud<C: Canvas240>(
    gfx: &mut C,
    satiety: u8,
    energy: u8,
    affection: u8,
    online: bool,
) {
    let bar_w = 48i32;
    let y = 10i32;

    // 1) Satiety bar (Gold fish icon + bar)
    let x1 = 16;
    gfx.line(x1 - 5, y, x1 - 2, y - 1, colors::GOLD);
    gfx.line(x1 - 5, y, x1 - 2, y + 1, colors::GOLD);
    gfx.px(x1 - 6, y - 1, colors::CORAL);
    gfx.px(x1 - 6, y + 1, colors::CORAL);
    draw_micro_bar(gfx, x1, y, bar_w, satiety, if satiety <= 25 { colors::CRIMSON } else { colors::GOLD });

    // 2) Energy bar (Aqua bolt icon + bar)
    let x2 = 88;
    gfx.px(x2 - 4, y - 2, colors::AQUA);
    gfx.line(x2 - 5, y, x2 - 3, y, colors::WHITE);
    gfx.px(x2 - 4, y + 2, colors::AQUA);
    draw_micro_bar(gfx, x2, y, bar_w, energy, colors::AQUA);

    // 3) Affection bar (Pink heart icon + bar)
    let x3 = 160;
    gfx.px(x3 - 5, y - 1, colors::PINK);
    gfx.px(x3 - 3, y - 1, colors::PINK);
    gfx.line(x3 - 6, y, x3 - 2, y, colors::PINK);
    gfx.px(x3 - 4, y + 1, colors::WHITE);
    draw_micro_bar(gfx, x3, y, bar_w, affection, colors::PINK);

    // Online status dot at far right
    let dot_col = if online { colors::LEAF } else { colors::DIMBLUE };
    gfx.px(224, y - 1, dot_col);
    gfx.px(225, y - 1, dot_col);
    gfx.px(224, y, dot_col);
    gfx.px(225, y, dot_col);
}

fn draw_micro_bar<C: Canvas240>(gfx: &mut C, x: i32, y: i32, width: i32, pct: u8, fill: u16) {
    gfx.line(x, y - 1, x + width, y - 1, colors::DIMBLUE);
    gfx.line(x, y + 1, x + width, y + 1, colors::DIMBLUE);
    gfx.px(x, y, colors::DIMBLUE);
    gfx.px(x + width, y, colors::DIMBLUE);
    let filled = ((width - 2) * (pct.min(100) as i32)) / 100;
    if filled > 0 {
        gfx.line(x + 1, y, x + filled, y, fill);
    }
}

fn draw_custom_rgb565_cat<C: Canvas240>(
    gfx: &mut C,
    cat: &CatState,
    pixels: &[u16; CUSTOM_SPRITE_LEN],
    t_ms: u32,
) {
    let cx = cat.screen_x();
    let cy = cat.screen_y();
    let dir = if cat.facing >= 0 { 1 } else { -1 };
    let t = t_ms as i32;

    // Continuous 58-day physical growth scale (0.64x -> 1.12x) mapped onto ~44x44 base canvas box
    let g = cat.growth_permille();
    let mut draw_w = (44 * g) / 1000;
    let mut draw_h = (44 * g) / 1000;
    if draw_w < 20 { draw_w = 20; }
    if draw_h < 20 { draw_h = 20; }

    let is_walk = matches!(cat.pose, CatPose::Walk | CatPose::Zoomies);
    let is_sleep = cat.pose == CatPose::Sleep;
    let is_loaf = cat.pose == CatPose::Loaf;
    let is_sunbathe = cat.pose == CatPose::Sunbathe;
    let is_tumble = cat.pose == CatPose::Tumble;
    let is_dance = cat.pose == CatPose::Dance;
    let is_fight = cat.pose == CatPose::Fight;
    let is_squat = matches!(cat.pose, CatPose::PoopSquat | CatPose::Wiggle);

    // Expressive pose squash/stretch & bounce (pure integer, zero float!)
    let mut hop_y = 0i32;
    let mut sway_x = 0i32;
    let mut flip_v = false;

    if is_walk {
        let amp = if cat.pose == CatPose::Zoomies { 4 } else { 2 };
        hop_y = -((sin_i32(cat.walk_phase_mrad).abs() * amp) / 1000);
    } else if is_sleep {
        draw_h = (draw_h * 72) / 100;
        draw_w = (draw_w * 106) / 100;
    } else if is_loaf {
        draw_h = (draw_h * 86) / 100;
    } else if is_sunbathe {
        flip_v = true;
    } else if is_tumble {
        let spin = (t_ms / 80) % 4;
        flip_v = spin == 1 || spin == 2;
        hop_y = -3;
    } else if is_dance {
        hop_y = -((sin_i32(t * 10).abs() * 4) / 1000);
        sway_x = (sin_i32(t * 10) * 2) / 1000;
    } else if is_fight {
        hop_y = -((sin_i32(t * 12).abs() * 4) / 1000);
    } else if is_squat {
        sway_x = (sin_i32(t * 22) * 2) / 1000;
        draw_h = (draw_h * 90) / 100;
    } else if cat.pose == CatPose::Purr || cat.pose == CatPose::Knead {
        hop_y = -((sin_i32(t * 6).abs() * 2) / 1000);
    } else if cat.pose == CatPose::Stretch {
        draw_w = (draw_w * 112) / 100;
        draw_h = (draw_h * 88) / 100;
    }

    let half_w = draw_w / 2;
    let base_y = cy + hop_y;
    let dim = CUSTOM_SPRITE_DIM as i32;

    // Clean whole-body rendering without hard horizontal row-slicing (prevents visual tearing on ESP32!)
    for dy in 0..draw_h {
        let sy = if flip_v {
            dim - 1 - ((dy * dim) / draw_h)
        } else {
            (dy * dim) / draw_h
        };
        let row_off = (sy as usize) * CUSTOM_SPRITE_DIM;
        let out_y = base_y - draw_h + dy;

        for dx in 0..draw_w {
            let sx = if dir >= 0 {
                (dx * dim) / draw_w
            } else {
                dim - 1 - ((dx * dim) / draw_w)
            };
            let c565 = pixels[row_off + (sx as usize)];
            if c565 != 0 {
                let out_x = cx - half_w + dx + sway_x;
                gfx.px(out_x, out_y, c565);
            }
        }
    }

    // Crisp micro-VFX matching wireframe poses (Zzz / speed streaks / dizzy stars)
    if is_sleep && (t_ms / 550) % 2 == 0 {
        let rise = ((t_ms / 240) % 7) as i32;
        let zx = cx + dir * 10;
        let zy = base_y - draw_h - 4 - rise;
        gfx.line(zx, zy, zx + 3, zy, colors::LILAC);
        gfx.line(zx + 3, zy, zx, zy + 3, colors::LILAC);
        gfx.line(zx, zy + 3, zx + 3, zy + 3, colors::LILAC);
    } else if cat.pose == CatPose::Zoomies {
        gfx.line(cx - dir * (half_w + 2), base_y - 12, cx - dir * (half_w + 9), base_y - 12, colors::AQUA);
        gfx.line(cx - dir * (half_w + 1), base_y - 6, cx - dir * (half_w + 7), base_y - 6, colors::PINK);
    } else if is_tumble {
        let ox = (6 * cos_i32(t * 14)) / 1000;
        let oy = (2 * sin_i32(t * 14)) / 1000;
        gfx.px(cx + ox, base_y - draw_h - 3 + oy, colors::GOLD);
        gfx.px(cx - ox, base_y - draw_h - 3 - oy, colors::AQUA);
    }
}

fn draw_cardboard_box<C: Canvas240>(gfx: &mut C) {
    let bx = 36;
    let by = 228;
    gfx.line(bx - 12, by, bx + 12, by, colors::TAN);
    gfx.line(bx - 12, by - 13, bx + 12, by - 13, colors::GOLD);
    gfx.line(bx - 12, by, bx - 12, by - 13, colors::TAN);
    gfx.line(bx + 12, by, bx + 12, by - 13, colors::TAN);
    gfx.line(bx - 12, by - 13, bx - 17, by - 18, colors::GOLD);
    gfx.line(bx + 12, by - 13, bx + 17, by - 18, colors::GOLD);
    gfx.px(bx, by - 6, colors::PINK);
    gfx.px(bx - 2, by - 8, colors::AQUA);
    gfx.px(bx, by - 9, colors::AQUA);
    gfx.px(bx + 2, by - 8, colors::AQUA);
}

fn draw_pixel_crown<C: Canvas240>(gfx: &mut C, cx: i32, top_y: i32) {
    let x0 = cx - 3;
    gfx.line(x0, top_y + 3, x0 + 6, top_y + 3, colors::GOLD);
    gfx.line(x0, top_y + 2, x0 + 6, top_y + 2, colors::GOLD);
    gfx.px(x0, top_y, colors::GOLD);
    gfx.px(x0, top_y + 1, colors::GOLD);
    gfx.px(x0 + 3, top_y, colors::WHITE);
    gfx.px(x0 + 3, top_y + 1, colors::GOLD);
    gfx.px(x0 + 6, top_y, colors::GOLD);
    gfx.px(x0 + 6, top_y + 1, colors::GOLD);
    gfx.px(x0 + 2, top_y + 2, colors::PINK);
    gfx.px(x0 + 4, top_y + 2, colors::AQUA);
}

fn draw_pixel_poop<C: Canvas240>(gfx: &mut C, x0: i32, y0: i32, t_ms: u32) {
    gfx.line(x0 - 3, y0, x0 + 3, y0, colors::BROWN);
    gfx.line(x0 - 3, y0 - 1, x0 + 3, y0 - 1, colors::BROWN);
    gfx.line(x0 - 2, y0 - 2, x0 + 2, y0 - 2, colors::BROWN);
    gfx.px(x0 - 1, y0 - 2, colors::TAN);
    gfx.line(x0 - 1, y0 - 3, x0 + 1, y0 - 3, colors::BROWN);
    gfx.px(x0, y0 - 4, colors::TAN);
    let wave = ((t_ms / 200) % 2) as i32;
    let rise = ((t_ms / 250) % 3) as i32;
    gfx.px(x0 - 2 + wave, y0 - 6 - rise, colors::STEAM);
    gfx.px(x0 - 1 - wave, y0 - 8 - rise, colors::MOSS);
    gfx.px(x0 + 2 - wave, y0 - 7 - ((rise + 1) % 3), colors::STEAM);
}
