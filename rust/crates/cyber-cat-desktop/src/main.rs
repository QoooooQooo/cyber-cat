use cyber_cat_core::{
    audio, i18n, CatRenderState, FullFrameBuffer, Lang, RemoteCatInfo, SoundKind, StrId, World,
    CUSTOM_SPRITE_LEN, MAX_CATS, SIZE,
};
use std::cell::RefCell;
use std::ffi::{CStr, CString};
use std::fs;
use std::os::raw::c_char;
use std::path::PathBuf;
use std::time::{SystemTime, UNIX_EPOCH};

const DAY_SECS: u64 = 86_400;
const DEFAULT_SERVER: &str = "https://cyber-cat.jackgametest.workers.dev";

struct AppState {
    world: World,
    lang: Lang,
    sound_enabled: bool,
    room: String,
    server: String,
    fb: FullFrameBuffer,
    rgba: [u8; SIZE * SIZE * 4],
    pcm: [i16; audio::MAX_SAMPLES],
    wav: [u8; 44 + audio::MAX_SAMPLES * 2],
}

thread_local! {
    static APP: RefCell<Option<AppState>> = const { RefCell::new(None) };
}

fn home_file(name: &str) -> Option<PathBuf> {
    let home = std::env::var_os("HOME")?;
    Some(PathBuf::from(home).join(name))
}

fn sanitize_room(raw: &str) -> String {
    let cleaned: String = raw
        .trim()
        .to_ascii_lowercase()
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '_' || *c == '-')
        .take(32)
        .collect();
    if cleaned.is_empty() {
        "home".to_string()
    } else {
        cleaned
    }
}

fn sanitize_server(raw: &str) -> String {
    let trimmed = raw.trim().trim_end_matches('/');
    if trimmed.starts_with("https://") || trimmed.starts_with("http://") {
        trimmed.to_string()
    } else {
        DEFAULT_SERVER.to_string()
    }
}

fn random_hex(seed_mix: u64, len: usize) -> String {
    let mut x = seed_mix ^ 0x9E37_79B9_7F4A_7C15;
    if x == 0 {
        x = 0xCAFE_BABE_1234_5678;
    }
    const HEX: &[u8] = b"0123456789abcdef";
    let mut out = String::with_capacity(len);
    for _ in 0..len {
        x ^= x << 13;
        x ^= x >> 7;
        x ^= x << 17;
        out.push(HEX[(x & 0xf) as usize] as char);
    }
    out
}

fn load_or_create_age_days() -> u32 {
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);

    if let Some(path) = home_file(".cyber_cat_rs_born") {
        if let Ok(text) = fs::read_to_string(&path) {
            if let Ok(born_at) = text.trim().parse::<u64>() {
                if born_at > 0 && born_at <= now {
                    return ((now - born_at) / DAY_SECS) as u32 + 1;
                }
            }
        }
        let _ = fs::write(&path, now.to_string());
    }
    1
}

fn write_private_file(path: &PathBuf, content: &str) {
    let _ = fs::write(path, content);
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = fs::set_permissions(path, fs::Permissions::from_mode(0o600));
    }
}

fn load_or_create_identity(seed_mix: u64) -> (String, String) {
    if let Some(path) = home_file(".cyber_cat_rs_identity") {
        if let Ok(text) = fs::read_to_string(&path) {
            if let Some((dev, tok)) = text.trim().split_once(':') {
                if dev.len() >= 6 && tok.len() >= 16 {
                    // Enforce 0600 permissions even on pre-existing identity files
                    #[cfg(unix)]
                    {
                        use std::os::unix::fs::PermissionsExt;
                        let _ = fs::set_permissions(&path, fs::Permissions::from_mode(0o600));
                    }
                    return (dev.to_string(), tok.to_string());
                }
            }
        }
        let dev = format!("mac_{}", random_hex(seed_mix, 12));
        let tok = random_hex(seed_mix.wrapping_mul(6364136223846793005), 32);
        write_private_file(&path, &format!("{}:{}", dev, tok));
        return (dev, tok);
    }
    (
        format!("mac_{}", random_hex(seed_mix, 12)),
        random_hex(seed_mix ^ 0xA5A5_5A5A, 32),
    )
}

fn load_or_create_room(seed_mix: u64) -> String {
    if let Some(path) = home_file(".cyber_cat_rs_room") {
        if let Ok(text) = fs::read_to_string(&path) {
            let r = sanitize_room(&text);
            if !r.is_empty() {
                return r;
            }
        }
        let generated = format!("cat{}", random_hex(seed_mix ^ 0x517C_C1B7, 5));
        let _ = fs::write(&path, &generated);
        return generated;
    }
    "home".to_string()
}

fn save_room(room: &str) {
    if let Some(path) = home_file(".cyber_cat_rs_room") {
        let _ = fs::write(path, room);
    }
}

fn load_saved_server() -> String {
    if let Some(path) = home_file(".cyber_cat_rs_server") {
        if let Ok(text) = fs::read_to_string(&path) {
            let s = sanitize_server(&text);
            if !s.is_empty() {
                return s;
            }
        }
    }
    DEFAULT_SERVER.to_string()
}

fn save_server(server: &str) {
    if let Some(path) = home_file(".cyber_cat_rs_server") {
        let _ = fs::write(path, server);
    }
}

fn load_saved_room_key() -> String {
    if let Some(path) = home_file(".cyber_cat_rs_roomkey") {
        if let Ok(text) = fs::read_to_string(path) {
            return text.trim().chars().take(32).collect();
        }
    }
    String::new()
}

fn save_room_key(key: &str) {
    if let Some(path) = home_file(".cyber_cat_rs_roomkey") {
        let clean: String = key.trim().chars().take(32).collect();
        write_private_file(&path, &clean);
    }
}

fn sanitize_device_label(raw: &str) -> String {
    let cleaned: String = raw
        .trim()
        .chars()
        .filter(|c| !c.is_control() && !matches!(*c, '<' | '>' | '\'' | '"' | '`' | '\\'))
        .take(24)
        .collect();
    if cleaned.is_empty() {
        "Spot".to_string()
    } else {
        cleaned
    }
}

fn load_saved_device_label(device_id: &str) -> String {
    if let Some(path) = home_file(".cyber_cat_rs_device_label") {
        if let Ok(text) = fs::read_to_string(path) {
            return sanitize_device_label(&text);
        }
    }
    let suffix = device_id
        .get(device_id.len().saturating_sub(4)..)
        .unwrap_or("0001")
        .to_ascii_uppercase();
    format!("Spot-{}", suffix)
}

fn save_device_label(label: &str) {
    if let Some(path) = home_file(".cyber_cat_rs_device_label") {
        let _ = fs::write(path, sanitize_device_label(label));
    }
}

fn load_saved_lang() -> Option<Lang> {
    let path = home_file(".cyber_cat_rs_lang")?;
    let text = fs::read_to_string(path).ok()?;
    let trimmed = text.trim();
    if trimmed.is_empty() {
        return None;
    }
    Some(Lang::from_locale(trimmed))
}

fn save_lang(lang: Lang) {
    if let Some(path) = home_file(".cyber_cat_rs_lang") {
        let _ = fs::write(path, lang.code());
    }
}

fn load_sound_enabled() -> bool {
    if let Some(path) = home_file(".cyber_cat_rs_sound") {
        if let Ok(text) = fs::read_to_string(path) {
            return text.trim() != "0";
        }
    }
    true
}

fn save_sound_enabled(enabled: bool) {
    if let Some(path) = home_file(".cyber_cat_rs_sound") {
        let _ = fs::write(path, if enabled { "1" } else { "0" });
    }
}

fn load_saved_stats() -> (u8, u8, u8) {
    if let Some(path) = home_file(".cyber_cat_rs_stats") {
        if let Ok(text) = fs::read_to_string(path) {
            let mut parts = text.trim().split(',');
            if let (Some(h), Some(e), Some(a)) = (parts.next(), parts.next(), parts.next()) {
                if let (Ok(hv), Ok(ev), Ok(av)) = (h.parse::<u8>(), e.parse::<u8>(), a.parse::<u8>()) {
                    return (hv.min(100), ev.min(100), av.min(100));
                }
            }
        }
    }
    (22, 86, 38)
}

fn save_stats(hunger: u8, energy: u8, affection: u8) {
    if let Some(path) = home_file(".cyber_cat_rs_stats") {
        let _ = fs::write(path, format!("{},{},{}", hunger, energy, affection));
    }
}

/// Encode `samples` (16-bit mono 22050Hz PCM) into `wav_out` with a standard 44-byte RIFF/WAVE header.
fn encode_wav(samples: &[i16], wav_out: &mut [u8]) -> usize {
    let data_bytes = (samples.len() * 2) as u32;
    let riff_size = 36 + data_bytes;
    wav_out[0..4].copy_from_slice(b"RIFF");
    wav_out[4..8].copy_from_slice(&riff_size.to_le_bytes());
    wav_out[8..12].copy_from_slice(b"WAVE");
    wav_out[12..16].copy_from_slice(b"fmt ");
    wav_out[16..20].copy_from_slice(&16u32.to_le_bytes()); // PCM chunk size
    wav_out[20..22].copy_from_slice(&1u16.to_le_bytes());  // PCM format
    wav_out[22..24].copy_from_slice(&1u16.to_le_bytes());  // mono
    wav_out[24..28].copy_from_slice(&audio::SAMPLE_RATE.to_le_bytes());
    wav_out[28..32].copy_from_slice(&(audio::SAMPLE_RATE * 2).to_le_bytes()); // byte rate
    wav_out[32..34].copy_from_slice(&2u16.to_le_bytes());  // block align
    wav_out[34..36].copy_from_slice(&16u16.to_le_bytes()); // bits per sample
    wav_out[36..40].copy_from_slice(b"data");
    wav_out[40..44].copy_from_slice(&data_bytes.to_le_bytes());
    for (i, &s) in samples.iter().enumerate() {
        let bytes = s.to_le_bytes();
        let off = 44 + i * 2;
        wav_out[off] = bytes[0];
        wav_out[off + 1] = bytes[1];
    }
    44 + data_bytes as usize
}

fn detect_env_lang() -> Option<Lang> {
    for key in ["LC_ALL", "LC_MESSAGES", "LANG"] {
        if let Ok(val) = std::env::var(key) {
            if !val.is_empty() && !val.starts_with('C') && !val.starts_with("POSIX") {
                return Some(Lang::from_locale(&val));
            }
        }
    }
    None
}

#[cfg(target_os = "macos")]
extern "C" {
    fn macos_run_cyber_cat_app(
        use_os_locale: i32,
        room: *const c_char,
        room_key: *const c_char,
        device_label: *const c_char,
        server: *const c_char,
        device_id: *const c_char,
        session_token: *const c_char,
    );
    fn macos_ws_send_json(json_cstr: *const c_char);
    fn macos_play_wav(data: *const u8, len: usize);
}

fn play_sound_if_enabled(app: &mut AppState, kind: SoundKind) {
    if !app.sound_enabled {
        return;
    }
    let n = audio::synthesize(kind, app.world.cat.age_days, &mut app.pcm);
    if n == 0 {
        return;
    }
    let wav_len = encode_wav(&app.pcm[..n], &mut app.wav);
    #[cfg(target_os = "macos")]
    unsafe {
        macos_play_wav(app.wav.as_ptr(), wav_len);
    }
    #[cfg(not(target_os = "macos"))]
    let _ = wav_len;
}

#[cfg(target_os = "macos")]
fn ws_send(json: &str) {
    if let Ok(cstr) = CString::new(json) {
        unsafe {
            macos_ws_send_json(cstr.as_ptr());
        }
    }
}

#[cfg(not(target_os = "macos"))]
fn ws_send(_json: &str) {}

#[no_mangle]
pub extern "C" fn rust_detect_os_locale(locale_cstr: *const c_char) {
    if load_saved_lang().is_some() || locale_cstr.is_null() {
        return;
    }
    let locale = unsafe { CStr::from_ptr(locale_cstr) }.to_string_lossy();
    let detected = Lang::from_locale(&locale);
    APP.with(|cell| {
        if let Some(app) = cell.borrow_mut().as_mut() {
            app.lang = detected;
        }
    });
}

#[no_mangle]
pub extern "C" fn rust_get_lang() -> u8 {
    APP.with(|cell| cell.borrow().as_ref().map(|a| a.lang as u8).unwrap_or(0))
}

#[no_mangle]
pub extern "C" fn rust_set_lang(lang_code: u8) {
    let lang = Lang::from_u8(lang_code);
    save_lang(lang);
    APP.with(|cell| {
        if let Some(app) = cell.borrow_mut().as_mut() {
            app.lang = lang;
        }
    });
}

#[no_mangle]
pub extern "C" fn rust_get_sound_enabled() -> i32 {
    APP.with(|cell| {
        cell.borrow()
            .as_ref()
            .map(|a| if a.sound_enabled { 1 } else { 0 })
            .unwrap_or(1)
    })
}

#[no_mangle]
pub extern "C" fn rust_toggle_sound() -> i32 {
    APP.with(|cell| {
        if let Some(app) = cell.borrow_mut().as_mut() {
            app.sound_enabled = !app.sound_enabled;
            save_sound_enabled(app.sound_enabled);
            if app.sound_enabled {
                play_sound_if_enabled(app, SoundKind::Meow);
            }
            return if app.sound_enabled { 1 } else { 0 };
        }
        0
    })
}

#[no_mangle]
pub extern "C" fn rust_set_hovered(hovered: i32) {
    APP.with(|cell| {
        if let Some(app) = cell.borrow_mut().as_mut() {
            app.world.hovered = hovered != 0;
        }
    });
}

#[no_mangle]
pub extern "C" fn rust_get_stats(
    out_age_days: *mut u32,
    out_stage: *mut u8,
    out_satiety: *mut u8,
    out_energy: *mut u8,
    out_affection: *mut u8,
    out_mood: *mut u8,
) {
    APP.with(|cell| {
        if let Some(app) = cell.borrow().as_ref() {
            let c = &app.world.cat;
            unsafe {
                if !out_age_days.is_null() {
                    *out_age_days = c.age_days;
                }
                if !out_stage.is_null() {
                    *out_stage = c.stage();
                }
                if !out_satiety.is_null() {
                    *out_satiety = c.satiety();
                }
                if !out_energy.is_null() {
                    *out_energy = c.energy;
                }
                if !out_affection.is_null() {
                    *out_affection = c.affection;
                }
                if !out_mood.is_null() {
                    *out_mood = c.mood;
                }
            }
        }
    });
}

#[no_mangle]
pub extern "C" fn rust_get_str(str_id: u8) -> *const c_char {
    let lang = Lang::from_u8(rust_get_lang());
    let id = StrId::from_u8(str_id).unwrap_or(StrId::AppTitle);
    i18n::get_cstr(lang, id).as_ptr() as *const c_char
}

#[no_mangle]
pub extern "C" fn rust_save_room_config(
    room_cstr: *const c_char,
    room_key_cstr: *const c_char,
    device_label_cstr: *const c_char,
    server_cstr: *const c_char,
) {
    let next_room = if room_cstr.is_null() {
        "home".to_string()
    } else {
        sanitize_room(&unsafe { CStr::from_ptr(room_cstr) }.to_string_lossy())
    };
    let next_key = if room_key_cstr.is_null() {
        String::new()
    } else {
        unsafe { CStr::from_ptr(room_key_cstr) }
            .to_string_lossy()
            .trim()
            .chars()
            .take(32)
            .collect()
    };
    let next_label = if device_label_cstr.is_null() {
        "Spot".to_string()
    } else {
        sanitize_device_label(&unsafe { CStr::from_ptr(device_label_cstr) }.to_string_lossy())
    };
    let next_server = if server_cstr.is_null() {
        DEFAULT_SERVER.to_string()
    } else {
        sanitize_server(&unsafe { CStr::from_ptr(server_cstr) }.to_string_lossy())
    };
    save_room(&next_room);
    save_room_key(&next_key);
    save_device_label(&next_label);
    save_server(&next_server);
    APP.with(|cell| {
        if let Some(app) = cell.borrow_mut().as_mut() {
            app.room = next_room;
            app.server = next_server;
        }
    });
}

#[no_mangle]
pub extern "C" fn rust_save_window_pos(x: f64, y: f64) {
    if let Some(path) = home_file(".cyber_cat_rs_pos") {
        let _ = fs::write(path, format!("{:.1},{:.1}", x, y));
    }
}

#[no_mangle]
pub extern "C" fn rust_load_window_pos(out_x: *mut f64, out_y: *mut f64) -> i32 {
    if out_x.is_null() || out_y.is_null() {
        return 0;
    }
    if let Some(path) = home_file(".cyber_cat_rs_pos") {
        if let Ok(text) = fs::read_to_string(path) {
            if let Some((xs, ys)) = text.trim().split_once(',') {
                if let (Ok(x), Ok(y)) = (xs.parse::<f64>(), ys.parse::<f64>()) {
                    unsafe {
                        *out_x = x;
                        *out_y = y;
                    }
                    return 1;
                }
            }
        }
    }
    0
}

#[no_mangle]
pub extern "C" fn rust_room_sync(
    cats_ptr: *const RemoteCatInfo,
    cats_len: usize,
    online_devices: u8,
    auto_roam: u8,
) {
    let slice = if cats_ptr.is_null() || cats_len == 0 {
        &[]
    } else {
        unsafe { std::slice::from_raw_parts(cats_ptr, cats_len) }
    };
    APP.with(|cell| {
        if let Some(app) = cell.borrow_mut().as_mut() {
            app.world
                .sync_room_cats(slice, online_devices, auto_roam != 0);
        }
    });
}

#[no_mangle]
pub extern "C" fn rust_set_cat_sprite(id_hash: u64, pixels_ptr: *const u16, len: usize) {
    APP.with(|cell| {
        if let Some(app) = cell.borrow_mut().as_mut() {
            if pixels_ptr.is_null() || len != CUSTOM_SPRITE_LEN {
                app.world.set_custom_sprite(id_hash, None);
            } else {
                let slice = unsafe { std::slice::from_raw_parts(pixels_ptr, CUSTOM_SPRITE_LEN) };
                if let Ok(arr) = <&[u16; CUSTOM_SPRITE_LEN]>::try_from(slice) {
                    app.world.set_custom_sprite(id_hash, Some(arr));
                }
            }
        }
    });
}

#[no_mangle]
pub extern "C" fn rust_set_cat_hd_sprite(id_hash: u64, enabled: i32) {
    APP.with(|cell| {
        if let Some(app) = cell.borrow_mut().as_mut() {
            app.world.set_external_hd_sprite(id_hash, enabled != 0);
        }
    });
}

#[no_mangle]
pub extern "C" fn rust_room_offline() {
    APP.with(|cell| {
        if let Some(app) = cell.borrow_mut().as_mut() {
            app.world.set_offline();
        }
    });
}

#[no_mangle]
pub extern "C" fn rust_tick_and_render(
    dt_ms: u32,
    out_rgba: *mut *const u8,
    out_transparent: *mut i32,
    out_next_interval_ms: *mut u32,
    out_cats: *mut CatRenderState,
    out_cats_len: *mut usize,
) {
    let mut roam_exit: Option<u8> = None;
    APP.with(|cell| {
        if let Some(app) = cell.borrow_mut().as_mut() {
            roam_exit = app.world.step(dt_ms);
            if app.world.take_stats_dirty() {
                save_stats(
                    app.world.cat.hunger,
                    app.world.cat.energy,
                    app.world.cat.affection,
                );
            }
            if let Some(snd) = app.world.take_sound() {
                play_sound_if_enabled(app, snd);
            }
            app.fb.clear();
            app.world.render(&mut app.fb);
            app.fb
                .blit_bgra_with_glow(&mut app.rgba, app.world.transparent_mode);
            // Smooth adaptive frame pacing: 30 FPS (~33ms) during motion, 12 FPS (~83ms) when calm/sleeping!
            let next_ms: u32 = if app.world.is_high_motion() { 33 } else { 83 };
            let mut render_cats = [CatRenderState::EMPTY; MAX_CATS];
            let render_len = app.world.export_render_cats(&mut render_cats);
            unsafe {
                if !out_rgba.is_null() {
                    *out_rgba = app.rgba.as_ptr();
                }
                if !out_transparent.is_null() {
                    *out_transparent = if app.world.transparent_mode { 1 } else { 0 };
                }
                if !out_next_interval_ms.is_null() {
                    *out_next_interval_ms = next_ms;
                }
                if !out_cats.is_null() && !out_cats_len.is_null() {
                    std::ptr::copy_nonoverlapping(render_cats.as_ptr(), out_cats, render_len);
                    *out_cats_len = render_len;
                }
            }
        }
    });

    if let Some(exit_right) = roam_exit {
        let edge = if exit_right != 0 { "right" } else { "left" };
        ws_send(&format!(
            r#"{{"type":"transfer","exitEdge":"{}","reason":"auto"}}"#,
            edge
        ));
    }
}

#[no_mangle]
pub extern "C" fn rust_on_click(nx_milli: i32, ny_milli: i32) {
    let mut petted = false;
    let mut empty_screen = false;
    APP.with(|cell| {
        if let Some(app) = cell.borrow_mut().as_mut() {
            empty_screen = app.world.present_cat_count() == 0;
            if !empty_screen {
                petted = app.world.on_click(nx_milli, ny_milli);
                save_stats(app.world.cat.hunger, app.world.cat.energy, app.world.cat.affection);
            }
        }
    });
    if empty_screen {
        // Clicking the empty away-beacon summons your cat right back!
        ws_send(r#"{"type":"summon","reason":"summon"}"#);
    } else if petted {
        ws_send(r#"{"type":"interact","action":"pet","zone":"head"}"#);
    }
}

#[no_mangle]
pub extern "C" fn rust_on_feed_at(nx_milli: i32) {
    APP.with(|cell| {
        if let Some(app) = cell.borrow_mut().as_mut() {
            app.world.feed_fish(Some(nx_milli));
            save_stats(app.world.cat.hunger, app.world.cat.energy, app.world.cat.affection);
        }
    });
    ws_send(r#"{"type":"interact","action":"feed"}"#);
}

#[no_mangle]
pub extern "C" fn rust_on_shake(dir: i32) {
    APP.with(|cell| {
        if let Some(app) = cell.borrow_mut().as_mut() {
            app.world.trigger_tumble(dir);
        }
    });
}

#[no_mangle]
pub extern "C" fn rust_on_action(action_id: i32) {
    let mut outbound: Option<String> = None;
    APP.with(|cell| {
        if let Some(app) = cell.borrow_mut().as_mut() {
            match action_id {
                1 => {
                    app.world.feed_fish(None);
                    outbound = Some(r#"{"type":"interact","action":"feed"}"#.to_string());
                }
                2 => app.world.cycle_theme(),
                3 => {
                    let next_col = app.world.cycle_color();
                    outbound = Some(format!(
                        r#"{{"type":"change_color","colorIdx":{}}}"#,
                        next_col
                    ));
                }
                4 => app.world.transparent_mode = !app.world.transparent_mode,
                5 => app.world.trigger_fun_habit(),
                6 => app.world.summon_visitor(),
                8 => {
                    outbound = Some(r#"{"type":"summon","reason":"summon"}"#.to_string());
                }
                9 => {
                    outbound = Some(
                        r#"{"type":"transfer","exitEdge":"right","reason":"manual"}"#.to_string(),
                    );
                }
                _ => {}
            }
        }
    });
    if let Some(msg) = outbound {
        ws_send(&msg);
    }
}

fn main() {
    let now_mix = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos() as u64 ^ (std::process::id() as u64).wrapping_mul(0x9E37))
        .unwrap_or(0x1337_C0DE);

    let age_days = load_or_create_age_days();
    let (h0, e0, a0) = load_saved_stats();
    let (device_id, session_token) = load_or_create_identity(now_mix);
    let mut room = load_or_create_room(now_mix);
    let mut room_key = load_saved_room_key();
    let mut device_label = load_saved_device_label(&device_id);
    let mut server = load_saved_server();

    let mut world = World::new(now_mix as u32);
    world.set_local_age_days(age_days);
    world.set_local_stats(h0, e0, a0);

    let mut explicit_lang = load_saved_lang();
    let mut cli_lang_set = false;

    // Parse optional CLI flags (--room <code>, --server <url>, --tank, --day 58, --lang zh|en|ja|ko)
    let args: Vec<String> = std::env::args().collect();
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--tank" => world.transparent_mode = false,
            "--transparent" => world.transparent_mode = true,
            "--room" => {
                if let Some(v) = args.get(i + 1) {
                    room = sanitize_room(v);
                    save_room(&room);
                    i += 1;
                }
            }
            "--key" => {
                if let Some(v) = args.get(i + 1) {
                    room_key = v.trim().chars().take(32).collect();
                    save_room_key(&room_key);
                    i += 1;
                }
            }
            "--label" => {
                if let Some(v) = args.get(i + 1) {
                    device_label = sanitize_device_label(v);
                    save_device_label(&device_label);
                    i += 1;
                }
            }
            "--server" => {
                if let Some(v) = args.get(i + 1) {
                    server = sanitize_server(v);
                    save_server(&server);
                    i += 1;
                }
            }
            "--day" => {
                if let Some(v) = args.get(i + 1).and_then(|s| s.parse::<u32>().ok()) {
                    world.set_local_age_days(v);
                    i += 1;
                }
            }
            "--lang" => {
                if let Some(v) = args.get(i + 1) {
                    explicit_lang = Some(Lang::from_locale(v));
                    cli_lang_set = true;
                    i += 1;
                }
            }
            "--no-flag" => world.set_show_flag(false),
            _ => {}
        }
        i += 1;
    }

    let initial_lang = explicit_lang
        .or_else(detect_env_lang)
        .unwrap_or(Lang::Zh);

    println!(
        "🐱 {} (PID {}, Day {}, lang={}, room=#{}, server={})",
        i18n::get_str(initial_lang, StrId::AppTitle),
        std::process::id(),
        age_days,
        initial_lang.code(),
        room,
        server
    );
    println!("   🔗 Invite link: {}/?room={}", server, room);
    println!("   {}", i18n::get_str(initial_lang, StrId::CliHint));

    let c_room = CString::new(room.as_str()).unwrap();
    let c_room_key = CString::new(room_key.as_str()).unwrap();
    let c_device_label = CString::new(device_label.as_str()).unwrap();
    let c_server = CString::new(server.as_str()).unwrap();
    let c_dev = CString::new(device_id.as_str()).unwrap();
    let c_tok = CString::new(session_token.as_str()).unwrap();

    let sound_enabled = load_sound_enabled();
    APP.with(|cell| {
        *cell.borrow_mut() = Some(AppState {
            world,
            lang: initial_lang,
            sound_enabled,
            room,
            server,
            fb: FullFrameBuffer::new(),
            rgba: [0u8; SIZE * SIZE * 4],
            pcm: [0i16; audio::MAX_SAMPLES],
            wav: [0u8; 44 + audio::MAX_SAMPLES * 2],
        });
    });

    #[cfg(target_os = "macos")]
    unsafe {
        let should_detect_os = if cli_lang_set { 0 } else { 1 };
        macos_run_cyber_cat_app(
            should_detect_os,
            c_room.as_ptr(),
            c_room_key.as_ptr(),
            c_device_label.as_ptr(),
            c_server.as_ptr(),
            c_dev.as_ptr(),
            c_tok.as_ptr(),
        );
    }

    #[cfg(not(target_os = "macos"))]
    {
        eprintln!("Native AppKit entry targets macOS; cyber-cat-core is 100% #![no_std] cross-platform.");
    }
}
