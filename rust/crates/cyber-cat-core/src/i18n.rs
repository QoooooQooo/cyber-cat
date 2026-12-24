//! `#![no_std]` 4-language internationalization (zh / en / ja / ko)
//! Shared by Desktop & ESP32! Every string is null-terminated (`\0`) so C/ObjC
//! callers can read pointers directly with zero heap allocations.

#[repr(u8)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Lang {
    Zh = 0,
    En = 1,
    Ja = 2,
    Ko = 3,
}

impl Lang {
    pub const ALL: [Lang; 4] = [Lang::Zh, Lang::En, Lang::Ja, Lang::Ko];

    pub const fn from_u8(v: u8) -> Self {
        match v {
            0 => Lang::Zh,
            1 => Lang::En,
            2 => Lang::Ja,
            3 => Lang::Ko,
            _ => Lang::En,
        }
    }

    pub const fn code(self) -> &'static str {
        match self {
            Lang::Zh => "zh",
            Lang::En => "en",
            Lang::Ja => "ja",
            Lang::Ko => "ko",
        }
    }

    pub fn from_locale(raw: &str) -> Self {
        let bytes = raw.as_bytes();
        if bytes.len() >= 2 {
            let a = bytes[0].to_ascii_lowercase();
            let b = bytes[1].to_ascii_lowercase();
            match (a, b) {
                (b'z', b'h') => return Lang::Zh,
                (b'j', b'a') => return Lang::Ja,
                (b'k', b'o') => return Lang::Ko,
                (b'e', b'n') => return Lang::En,
                _ => {}
            }
        }
        Lang::En
    }
}

/// String IDs for zero-allocation FFI lookup (`rust_get_str`).
#[repr(u8)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum StrId {
    AppTitle = 0,
    MenuFeed = 1,
    MenuTheme = 2,
    MenuColor = 3,
    MenuToggleBg = 4,
    MenuHabit = 5,
    MenuVisitor = 6,
    MenuSizeSmall = 7,
    MenuSizeMedium = 8,
    MenuSizeLarge = 9,
    MenuResetPos = 10,
    MenuLang = 11,
    MenuQuit = 12,
    CliHint = 13,
    // Room & Multiplayer
    MenuJoinRoom = 14,
    MenuCopyLink = 15,
    MenuSummon = 16,
    MenuSendCat = 17,
    StatusOnline = 18,
    StatusConnecting = 19,
    StatusOffline = 20,
    DialogRoomTitle = 21,
    DialogRoomMsg = 22,
    DialogRoomPlaceholder = 23,
    DialogServerPlaceholder = 24,
    DialogConnect = 25,
    DialogCancel = 26,
    MenuClickThrough = 27,
    MenuSound = 28,
    // Live Pet Stats & Moods
    StatsHeaderFmt = 29,
    StatsBarsFmt = 30,
    MoodCurious = 31,
    MoodHappy = 32,
    MoodPurring = 33,
    MoodPlayful = 34,
    MoodSleepy = 35,
    MoodHungry = 36,
    DialogKeyPlaceholder = 37,
    DialogDevicePlaceholder = 38,
}

impl StrId {
    pub const COUNT: usize = 39;

    pub const fn from_u8(v: u8) -> Option<Self> {
        match v {
            0 => Some(StrId::AppTitle),
            1 => Some(StrId::MenuFeed),
            2 => Some(StrId::MenuTheme),
            3 => Some(StrId::MenuColor),
            4 => Some(StrId::MenuToggleBg),
            5 => Some(StrId::MenuHabit),
            6 => Some(StrId::MenuVisitor),
            7 => Some(StrId::MenuSizeSmall),
            8 => Some(StrId::MenuSizeMedium),
            9 => Some(StrId::MenuSizeLarge),
            10 => Some(StrId::MenuResetPos),
            11 => Some(StrId::MenuLang),
            12 => Some(StrId::MenuQuit),
            13 => Some(StrId::CliHint),
            14 => Some(StrId::MenuJoinRoom),
            15 => Some(StrId::MenuCopyLink),
            16 => Some(StrId::MenuSummon),
            17 => Some(StrId::MenuSendCat),
            18 => Some(StrId::StatusOnline),
            19 => Some(StrId::StatusConnecting),
            20 => Some(StrId::StatusOffline),
            21 => Some(StrId::DialogRoomTitle),
            22 => Some(StrId::DialogRoomMsg),
            23 => Some(StrId::DialogRoomPlaceholder),
            24 => Some(StrId::DialogServerPlaceholder),
            25 => Some(StrId::DialogConnect),
            26 => Some(StrId::DialogCancel),
            27 => Some(StrId::MenuClickThrough),
            28 => Some(StrId::MenuSound),
            29 => Some(StrId::StatsHeaderFmt),
            30 => Some(StrId::StatsBarsFmt),
            31 => Some(StrId::MoodCurious),
            32 => Some(StrId::MoodHappy),
            33 => Some(StrId::MoodPurring),
            34 => Some(StrId::MoodPlayful),
            35 => Some(StrId::MoodSleepy),
            36 => Some(StrId::MoodHungry),
            37 => Some(StrId::DialogKeyPlaceholder),
            38 => Some(StrId::DialogDevicePlaceholder),
            _ => None,
        }
    }
}

const ZH: [&str; StrId::COUNT] = [
    "赛博小猫\0",
    "🐟 喂小鱼 (F / 双击)\0",
    "🎨 切换 OLED 场景 (T)\0",
    "🌈 切换霓虹毛色 (C)\0",
    "🪟 切换 透明浮窗 / 黑底鱼缸 (B)\0",
    "⚡ 随机触发动作 (Space)\0",
    "🛸 召唤神秘访客 (U)\0",
    "尺寸：小 (240px)\0",
    "尺寸：中 (320px)\0",
    "尺寸：大 (400px)\0",
    "📍 回到右下角\0",
    "🌐 语言 / Language\0",
    "❌ 退出赛博小猫 (Q)\0",
    "点击小猫=摸猫/铲屎 | 双击=喂鱼 | 拖拽=移动/快速晃动翻滚 | 右键/顶部菜单栏🐱=状态与联机\0",
    "🔗 连接 / 切换房间 (J)\0",
    "📋 复制手机联机链接\0",
    "🐾 召唤小猫回家 / 串门 (S)\0",
    "🚀 送小猫去对面屏幕 (E)\0",
    "🟢 房间 #%@ · %d人在线\0",
    "🟡 房间 #%@ · 连接中...\0",
    "⚪ 房间 #%@ · 离线重试中\0",
    "连接赛博小猫房间\0",
    "输入与手机网页相同的房间号即可跨屏串门（下方服务器地址可切换自定义域名/国内轻量机）：\0",
    "房间号（如 home 或 8位码）\0",
    "服务器地址（默认 Cloudflare）\0",
    "连接房间\0",
    "取消\0",
    "🔒 锁定位置 / 鼠标穿透 (L)\0",
    "🔊 声音开关 (M)\0",
    "📅 第 %u/58 天 · Lv.%u · %@\0",
    "🐟 饱食 %u%% · ⚡ 精力 %u%% · 💖 亲密 %u%%\0",
    "好奇\0",
    "开心\0",
    "呼噜中\0",
    "爱玩\0",
    "犯困\0",
    "饿了\0",
    "🔐 房间口令（可选，留空公开）\0",
    "🏷️ 节点名称（如 小窝 / 客厅）\0",
];

const EN: [&str; StrId::COUNT] = [
    "Cyber Cat\0",
    "🐟 Feed Fish (F / Double-Click)\0",
    "🎨 Cycle OLED Scene (T)\0",
    "🌈 Cycle Neon Color (C)\0",
    "🪟 Toggle Floating / OLED Tank (B)\0",
    "⚡ Random Cat Habit (Space)\0",
    "🛸 Summon Visitor (U)\0",
    "Size: Small (240px)\0",
    "Size: Medium (320px)\0",
    "Size: Large (400px)\0",
    "📍 Reset Position\0",
    "🌐 Language\0",
    "❌ Quit Cyber Cat (Q)\0",
    "Click=Pet/Scoop | Double-Click=Feed | Drag=Move/Shake | Right-Click/Menu Bar 🐱=Stats & Room\0",
    "🔗 Join / Switch Room (J)\0",
    "📋 Copy Mobile Invite Link\0",
    "🐾 Summon Cat Home / Visit (S)\0",
    "🚀 Send Cat to Other Screen (E)\0",
    "🟢 Room #%@ · %d Online\0",
    "🟡 Room #%@ · Connecting...\0",
    "⚪ Room #%@ · Offline (Retrying)\0",
    "Connect Cyber Cat Room\0",
    "Enter the same room code as your phone/web browser to roam across screens:\0",
    "Room code (e.g. home or 8-char code)\0",
    "Server URL (default Cloudflare)\0",
    "Connect\0",
    "Cancel\0",
    "🔒 Lock Position / Click-Through (L)\0",
    "🔊 Sound Effects (M)\0",
    "📅 Day %u/58 · Lv.%u · %@\0",
    "🐟 Full %u%% · ⚡ Energy %u%% · 💖 Bond %u%%\0",
    "Curious\0",
    "Happy\0",
    "Purring\0",
    "Playful\0",
    "Sleepy\0",
    "Hungry\0",
    "🔐 Room passkey (optional, empty = open)\0",
    "🏷️ Node name (e.g. Spot-A1 / Desk)\0",
];

const JA: [&str; StrId::COUNT] = [
    "サイバーねこ\0",
    "🐟 お魚をあげる (F / ダブルクリック)\0",
    "🎨 OLED シーン切替 (T)\0",
    "🌈 ネオン毛色切替 (C)\0",
    "🪟 透過フローティング / 黒水槽 切替 (B)\0",
    "⚡ ランダム行動 (Space)\0",
    "🛸 不思議な訪問者を呼ぶ (U)\0",
    "サイズ：小 (240px)\0",
    "サイズ：中 (320px)\0",
    "サイズ：大 (400px)\0",
    "📍 右下に戻す\0",
    "🌐 言語 / Language\0",
    "❌ 終了 (Q)\0",
    "クリック=なでる/掃除 | ダブルクリック=ごはん | ドラッグ=移動 | 右クリック/メニューバー🐱=状態とルーム\0",
    "🔗 ルームに接続 / 切替 (J)\0",
    "📋 スマホ招待リンクをコピー\0",
    "🐾 猫を呼び戻す / 呼ぶ (S)\0",
    "🚀 別の画面へ送り出す (E)\0",
    "🟢 ルーム #%@ · %d人オンライン\0",
    "🟡 ルーム #%@ · 接続中...\0",
    "⚪ ルーム #%@ · オフライン再接続中\0",
    "サイバーねこ ルーム接続\0",
    "スマホやブラウザと同じルーム番号を入力すると、画面を行き来できます：\0",
    "ルーム番号（例：home）\0",
    "サーバーURL（既定 Cloudflare）\0",
    "接続\0",
    "キャンセル\0",
    "🔒 位置固定 / クリック透過 (L)\0",
    "🔊 効果音 ON/OFF (M)\0",
    "📅 %u/58日目 · Lv.%u · %@\0",
    "🐟 満腹 %u%% · ⚡ 元気 %u%% · 💖 なつき %u%%\0",
    "好奇心\0",
    "ご機嫌\0",
    "ゴロゴロ\0",
    "遊びたい\0",
    "ねむい\0",
    "おなかすいた\0",
    "🔐 ルーム合言葉（任意・空欄で公開）\0",
    "🏷️ 拠点名（例：デスク / リビング）\0",
];

const KO: [&str; StrId::COUNT] = [
    "사이버 냥이\0",
    "🐟 생선 주기 (F / 더블클릭)\0",
    "🎨 OLED 배경 전환 (T)\0",
    "🌈 네온 털색 전환 (C)\0",
    "🪟 투명 플로팅 / 블랙 어항 전환 (B)\0",
    "⚡ 랜덤 행동 보기 (Space)\0",
    "🛸 신비한 손님 소환 (U)\0",
    "크기: 작게 (240px)\0",
    "크기: 보통 (320px)\0",
    "크기: 크게 (400px)\0",
    "📍 우측 하단으로 복귀\0",
    "🌐 언어 / Language\0",
    "❌ 종료 (Q)\0",
    "클릭=쓰다듬기/치우기 | 더블클릭=간식 | 드래그=이동 | 우클릭/메뉴바🐱=상태 및 방 연결\0",
    "🔗 방 연결 / 변경 (J)\0",
    "📋 모바일 초대 링크 복사\0",
    "🐾 고양이 부르기 (S)\0",
    "🚀 다른 화면으로 보내기 (E)\0",
    "🟢 방 #%@ · %d명 접속\0",
    "🟡 방 #%@ · 연결 중...\0",
    "⚪ 방 #%@ · 오프라인 재시도 중\0",
    "사이버 냥이 방 연결\0",
    "휴대폰 웹과 같은 방 번호를 입력하면 화면을 넘나들며 함께 놉니다:\0",
    "방 번호 (예: home)\0",
    "서버 URL (기본 Cloudflare)\0",
    "연결\0",
    "취소\0",
    "🔒 위치 고정 / 클릭 통과 (L)\0",
    "🔊 효과음 켜기/끄기 (M)\0",
    "📅 %u/58일차 · Lv.%u · %@\0",
    "🐟 배부름 %u%% · ⚡ 활력 %u%% · 💖 친밀 %u%%\0",
    "호기심\0",
    "기분좋음\0",
    "골골송\0",
    "신남\0",
    "졸림\0",
    "배고픔\0",
    "🔐 방 암호 (선택, 비우면 공개)\0",
    "🏷️ 이름 (예: 책상 / 거실)\0",
];

/// Return a null-terminated UTF-8 string for `(lang, id)` (zero allocation).
pub const fn get_cstr(lang: Lang, id: StrId) -> &'static str {
    let idx = id as usize;
    match lang {
        Lang::Zh => ZH[idx],
        Lang::En => EN[idx],
        Lang::Ja => JA[idx],
        Lang::Ko => KO[idx],
    }
}

/// Return a normal Rust `&'static str` without the trailing `\0`.
pub fn get_str(lang: Lang, id: StrId) -> &'static str {
    let s = get_cstr(lang, id);
    s.strip_suffix('\0').unwrap_or(s)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn all_four_languages_have_non_empty_null_terminated_strings() {
        for &lang in &Lang::ALL {
            for raw in 0..StrId::COUNT as u8 {
                let id = StrId::from_u8(raw).unwrap();
                let cstr = get_cstr(lang, id);
                assert!(cstr.ends_with('\0'), "missing NUL for {:?} {:?}", lang, id);
                assert!(cstr.len() > 1, "empty string for {:?} {:?}", lang, id);
            }
        }
    }

    #[test]
    fn locale_detection_works() {
        assert_eq!(Lang::from_locale("zh-Hans-CN"), Lang::Zh);
        assert_eq!(Lang::from_locale("en_US.UTF-8"), Lang::En);
        assert_eq!(Lang::from_locale("ja-JP"), Lang::Ja);
        assert_eq!(Lang::from_locale("ko_KR"), Lang::Ko);
        assert_eq!(Lang::from_locale("fr-FR"), Lang::En);
    }
}
