//! `#![no_std]` procedural 16-bit PCM sound synthesizer for Cyber Cat (22,050 Hz mono).
//! Shared by Desktop (`NSSound` in-memory WAV) and ESP32 (I2S / DAC)!
//! Features 58-day real-time voice maturation: squeaky kitten (1.28x pitch on Day 1)
//! smoothly maturing into a warm adult cat (0.88x pitch on Day 58+).

use crate::gfx::sin_i32;

pub const SAMPLE_RATE: u32 = 22_050;
/// Maximum synthesized sound buffer length (~0.36s @ 22.05kHz = 8000 samples = 16 KB).
pub const MAX_SAMPLES: usize = 8000;

#[repr(u8)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum SoundKind {
    Meow = 1,
    Purr = 2,
    Feed = 3,
    Scoop = 4,
    Tumble = 5,
    Arrive = 6,
}

/// Compute voice pitch multiplier in permille (1280 on Day 1 -> 880 on Day 58+).
#[inline]
pub const fn pitch_permille_for_age(age_days: u32) -> i32 {
    let d = if age_days <= 1 {
        0
    } else if age_days >= 58 {
        57
    } else {
        age_days - 1
    };
    1280 - ((d * 400) / 57) as i32
}

/// Synthesize a crisp, pleasant 16-bit mono PCM sound effect into `out`, returning sample count.
/// Uses pure integer math (`#![no_std]`, zero floats, zero heap).
pub fn synthesize(kind: SoundKind, age_days: u32, out: &mut [i16]) -> usize {
    let pitch = pitch_permille_for_age(age_days);
    let len = match kind {
        SoundKind::Meow => 6600,   // ~300 ms sweet gliding meow
        SoundKind::Purr => 7200,   // ~325 ms warm purr rumble
        SoundKind::Feed => 4400,   // ~200 ms happy double nom chime
        SoundKind::Scoop => 3600,  // ~165 ms crisp sparkle chime
        SoundKind::Tumble => 6200, // ~280 ms startled sliding mrow!
        SoundKind::Arrive => 4600, // ~210 ms portal arrival arpeggio
    }
    .min(out.len());

    if len == 0 {
        return 0;
    }

    let mut phase1_mrad: i64 = 0;
    let mut phase2_mrad: i64 = 0;
    const TWO_PI_MRAD: i64 = 6283;

    for (i, sample_slot) in out.iter_mut().take(len).enumerate() {
        let u = ((i as i64) * 1000) / (len as i64); // progress 0..1000

        // Smooth attack & release envelope (0..1000) to avoid any click/pop
        let env: i64 = if u < 80 {
            (u * 1000) / 80
        } else if u > 760 {
            ((1000 - u) * 1000) / 240
        } else {
            1000
        };

        let sample: i32 = match kind {
            SoundKind::Meow => {
                // Classic "m-e-o-w" contour: rises 540Hz -> 820Hz -> glides gently down to 480Hz
                let base_hz = if u < 300 {
                    540 + (u * 280) / 300
                } else {
                    820 - ((u - 300) * 340) / 700
                };
                let vib = sin_i32((u * 38) as i32) as i64 / 45;
                let freq = ((base_hz + vib) * (pitch as i64)) / 1000;
                phase1_mrad = (phase1_mrad + (freq * TWO_PI_MRAD) / (SAMPLE_RATE as i64)) % TWO_PI_MRAD;
                phase2_mrad = (phase2_mrad + (freq * 2 * TWO_PI_MRAD) / (SAMPLE_RATE as i64)) % TWO_PI_MRAD;

                // Fundamental + warm 2nd harmonic (cat vocal formant)
                let s1 = sin_i32(phase1_mrad as i32) as i64;
                let s2 = sin_i32(phase2_mrad as i32) as i64;
                let wave = (s1 * 72 + s2 * 28) / 100;
                ((wave * env * 62) / 10_000) as i32
            }
            SoundKind::Purr => {
                // Soft low harmonic modulated by ~26 Hz purr flutter
                let freq = (135 * (pitch as i64)) / 1000;
                phase1_mrad = (phase1_mrad + (freq * TWO_PI_MRAD) / (SAMPLE_RATE as i64)) % TWO_PI_MRAD;
                let flutter = 550 + (sin_i32(((i as i64 * 26 * TWO_PI_MRAD) / (SAMPLE_RATE as i64)) as i32) as i64 * 45) / 100;
                let wave = sin_i32(phase1_mrad as i32) as i64;
                ((wave * flutter * env * 45) / 10_000_000) as i32
            }
            SoundKind::Feed => {
                // Cute two-note ascending happy nom chime (C6 -> E6)
                let base_hz = if u < 480 { 880 } else { 1175 };
                let freq = (base_hz * (pitch as i64)) / 1000;
                phase1_mrad = (phase1_mrad + (freq * TWO_PI_MRAD) / (SAMPLE_RATE as i64)) % TWO_PI_MRAD;
                let sub_env = if u > 440 && u < 510 { 250 } else { env };
                let wave = sin_i32(phase1_mrad as i32) as i64;
                ((wave * sub_env * 52) / 10_000) as i32
            }
            SoundKind::Scoop => {
                // Crisp ascending retro sparkle (G5 -> B5 -> D6)
                let base_hz = if u < 330 {
                    784
                } else if u < 660 {
                    988
                } else {
                    1318
                };
                phase1_mrad = (phase1_mrad + (base_hz * TWO_PI_MRAD) / (SAMPLE_RATE as i64)) % TWO_PI_MRAD;
                let wave = sin_i32(phase1_mrad as i32) as i64;
                ((wave * env * 46) / 10_000) as i32
            }
            SoundKind::Tumble => {
                // Startled quick "mrrrow!" pitch drop + tiny bonk at end
                let base_hz = 960 - (u * 540) / 1000;
                let freq = ((base_hz.max(240)) * (pitch as i64)) / 1000;
                phase1_mrad = (phase1_mrad + (freq * TWO_PI_MRAD) / (SAMPLE_RATE as i64)) % TWO_PI_MRAD;
                phase2_mrad = (phase2_mrad + (freq * 3 * TWO_PI_MRAD) / (SAMPLE_RATE as i64)) % TWO_PI_MRAD;
                let s1 = sin_i32(phase1_mrad as i32) as i64;
                let s2 = sin_i32(phase2_mrad as i32) as i64;
                let wave = (s1 * 80 + s2 * 20) / 100;
                ((wave * env * 58) / 10_000) as i32
            }
            SoundKind::Arrive => {
                // Friendly portal chime (E5 -> A5 -> E6) when a cat walks onto your screen!
                let base_hz = if u < 350 {
                    659
                } else if u < 700 {
                    880
                } else {
                    1318
                };
                phase1_mrad = (phase1_mrad + (base_hz * TWO_PI_MRAD) / (SAMPLE_RATE as i64)) % TWO_PI_MRAD;
                let wave = sin_i32(phase1_mrad as i32) as i64;
                ((wave * env * 48) / 10_000) as i32
            }
        };

        *sample_slot = sample.clamp(-24_000, 24_000) as i16;
    }

    len
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn all_sounds_synthesize_cleanly_across_growth_ages() {
        let mut buf = [0i16; MAX_SAMPLES];
        let kinds = [
            SoundKind::Meow,
            SoundKind::Purr,
            SoundKind::Feed,
            SoundKind::Scoop,
            SoundKind::Tumble,
            SoundKind::Arrive,
        ];
        for &k in &kinds {
            for age in [1u32, 21, 58] {
                let n = synthesize(k, age, &mut buf);
                assert!(n > 1000 && n <= MAX_SAMPLES);
                let peak = buf[..n].iter().map(|s| s.unsigned_abs()).max().unwrap_or(0);
                assert!(peak > 500, "sound {:?} was silent", k);
                assert!(peak <= 24_000, "sound {:?} clipped", k);
            }
        }
    }
}
