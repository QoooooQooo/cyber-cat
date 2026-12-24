#![no_std]

//! # cyber-cat-core
//!
//! 100% `#![no_std]`, zero-heap-allocation 240x240 RGB565 pixel wireframe cat engine.
//! Designed to be compiled identically for:
//! - Ultra-low-memory native Desktop pets (macOS / Windows / Linux)
//! - Embedded microcontrollers (ESP32-S3 / ESP32-C3 / ESP32-C6 with ST7789 SPI displays)
//!
//! Supports both full-frame rendering (`FullFrameBuffer`, 115.2 KB) and low-RAM
//! strip rendering (`StripFrameBuffer<N>`, e.g. 24 rows = 11.5 KB for non-PSRAM ESP32 DMA).

pub mod audio;
pub mod cat;
pub mod gfx;
pub mod i18n;
pub mod proto;
pub mod scene;

pub use audio::SoundKind;
pub use cat::{CatColorway, CatPose, CatState, CAT_PALETTES};
pub use gfx::{rgb565_to_rgba_premul, Canvas240, FullFrameBuffer, StripFrameBuffer, SIZE};
pub use i18n::{Lang, StrId};
pub use scene::{
    CatRenderState, RemoteCatInfo, Theme, VisitorKind, World, CUSTOM_SPRITE_DIM, CUSTOM_SPRITE_LEN,
    MAX_CATS,
};

/// High-saturation OLED jewel neon RGB565 palette (identical to web & ESP32 target).
pub mod colors {
    pub const BLACK: u16 = 0x0000;
    pub const WHITE: u16 = 0xffff;
    pub const CREAM: u16 = 0xffde;
    pub const AQUA: u16 = 0x07ff;    // Pure electric cyan
    pub const CORAL: u16 = 0xf9e6;   // Vivid neon coral-orange
    pub const GOLD: u16 = 0xffe0;    // Pure vivid gold
    pub const LILAC: u16 = 0xd3ff;   // Bright neon lilac
    pub const LAV: u16 = 0x933f;     // Electric violet
    pub const PINK: u16 = 0xf81f;    // Electric magenta-pink
    pub const SKY: u16 = 0x4dff;     // Electric sky cyan
    pub const LEAF: u16 = 0x07f2;    // Electric emerald mint
    pub const MOSS: u16 = 0x054a;    // Deep jewel emerald
    pub const DIMBLUE: u16 = 0x19ff; // Glowing cobalt star/rain blue
    pub const BROWN: u16 = 0xa2a2;
    pub const TAN: u16 = 0xe5c8;
    pub const STEAM: u16 = 0x8eff;
    pub const CRIMSON: u16 = 0xf884; // Hearth ember red-orange
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn strip_renderer_matches_full_frame_bit_for_bit() {
        let mut world = World::new(42);
        world.set_local_age_days(58); // Full Lv.4 adult with box + crown + stardust
        world.transparent_mode = false;
        world.feed_fish(Some(420));
        world.summon_visitor();

        for _ in 0..120 {
            world.step(40);
        }

        let mut full = FullFrameBuffer::new();
        full.clear();
        world.render(&mut full);

        // Render in 10 horizontal strips of 24 rows (11.5 KB SRAM - ESP32 non-PSRAM DMA mode!)
        let mut strip = StripFrameBuffer::<24>::new(0);
        for band in 0..10 {
            let y0 = (band * 24) as i32;
            strip.reset(y0);
            world.render(&mut strip);
            let slice = strip.as_rgb565_slice();
            let start = band * 24 * SIZE;
            assert_eq!(slice, &full.pixels[start..start + 24 * SIZE]);
        }
    }

    #[test]
    fn multi_cat_room_sync_and_away_mode_render_cleanly() {
        let mut world = World::new(77);
        let two_cats = [
            RemoteCatInfo {
                id_hash: 101,
                color_idx: 0,
                age_days: 12,
                country: *b"CN",
                entry_right: 0,
                is_own: 1,
                mood_code: 1,
                hunger: 20,
                energy: 85,
                affection: 50,
            },
            RemoteCatInfo {
                id_hash: 202,
                color_idx: 3,
                age_days: 58,
                country: *b"JP",
                entry_right: 1,
                is_own: 0,
                mood_code: 0,
                hunger: 15,
                energy: 90,
                affection: 75,
            },
        ];
        world.sync_room_cats(&two_cats, 2, true);
        assert_eq!(world.present_cat_count(), 2);
        let mut full = FullFrameBuffer::new();
        for _ in 0..80 {
            world.step(40);
            full.clear();
            world.render(&mut full);
        }
        // Away mode (0 cats currently on this screen)
        world.sync_room_cats(&[], 2, true);
        assert_eq!(world.present_cat_count(), 0);
        full.clear();
        world.render(&mut full);
        assert!(full.pixels.iter().any(|&p| p != 0));
    }

    #[test]
    fn own_cat_local_stats_survive_stale_room_snapshots_and_update_on_eat() {
        let mut world = World::new(123);
        world.set_local_stats(45, 55, 60);

        // First server snapshot binds placeholder id_hash=1 in place without wiping local stats!
        let stale_snap = [RemoteCatInfo {
            id_hash: 999999,
            color_idx: 2,
            age_days: 3,
            country: *b"CN",
            entry_right: 0,
            is_own: 1,
            mood_code: 0,
            hunger: 0,
            energy: 100,
            affection: 100,
        }];
        world.sync_room_cats(&stale_snap, 2, true);
        assert_eq!(world.cat.hunger, 45);
        assert_eq!(world.cat.energy, 55);
        assert_eq!(world.cat.affection, 60);
        assert_eq!(world.cat.age_days, 3); // Takes max(local, server)

        // Feed fish right next to cat and let it eat
        world.feed_fish(Some(world.cat.x_milli));
        for _ in 0..40 {
            world.step(40);
        }
        assert!(world.cat.hunger < 45, "eating fish should reduce hunger");
        assert!(world.take_stats_dirty(), "eating fish should flag stats_dirty for disk save");

        // Custom 48x48 RGB565 sprite renders cleanly onto FullFrameBuffer
        let mut spr = [0u16; CUSTOM_SPRITE_LEN];
        for y in 16..44 {
            for x in 12..36 {
                spr[y * CUSTOM_SPRITE_DIM + x] = colors::CORAL;
            }
        }
        world.set_custom_sprite(999999, Some(&spr));
        let mut fb = FullFrameBuffer::new();
        fb.clear();
        world.render(&mut fb);
        assert!(fb.pixels.iter().any(|&p| p == colors::CORAL));
    }

    #[test]
    fn all_poses_and_themes_render_without_panic() {
        const ALL_POSES: [CatPose; 18] = [
            CatPose::Sit, CatPose::Walk, CatPose::Zoomies, CatPose::Sleep,
            CatPose::Purr, CatPose::Stretch, CatPose::Groom, CatPose::Loaf,
            CatPose::Yawn, CatPose::Knead, CatPose::Scratch, CatPose::Wiggle,
            CatPose::PoopSquat, CatPose::PoopBury, CatPose::Tumble, CatPose::Dance,
            CatPose::Sunbathe, CatPose::Fight,
        ];
        let mut full = FullFrameBuffer::new();
        let mut world = World::new(99);
        for &theme in &Theme::ALL {
            world.theme = theme;
            for &pose in &ALL_POSES {
                world.cat.pose = pose;
                world.t_ms = world.t_ms.wrapping_add(123);
                full.clear();
                world.render(&mut full);
            }
        }
        // Ensure non-empty pixels were drawn
        assert!(full.pixels.iter().any(|&p| p != 0));
    }
}
