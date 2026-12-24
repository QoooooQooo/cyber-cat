(() => {
  "use strict";

  // -----------------------------
  // 0. Internationalization (zh / en)
  // -----------------------------
  const I18N = {
    zh: {
      pageTitle: "赛博小猫 · Cyber Cat",
      prismExitTitle: "双击退出棱镜模式",
      prismExitBtn: "退出",
      qrLink: "扫码联机",
      awayTitleDefault: "小猫跑去串门啦",
      awayTitleTo: "{cat} 跑去 {host} 串门啦",
      awaySub: "点击下方按钮、摇一摇手机或喊一声「过来」，它就会跑回这块屏幕",
      btnSummon: "🐟 喊我的猫回家",
      menuLaser: "🔴 逗猫激光",
      menuNap: "💤 哄睡打盹",
      menuGyro: "📐 重力摔倒",
      menuAir: "👋 隔空手势",
      menuVoice: "🎙️ 语音召唤",
      menuPrism: "🔮 棱镜投影",
      menuRoam: "🔄 自主串门",
      menuSound: "🔊 音效",
      langToggle: "🌐 中文",
      btnFeed: "🐟 喂食",
      btnTheme: "🌌 氛围",
      btnDraw: "🎨 画猫",
      btnMenu: "⋯ 菜单",
      themeMeadow: "🌿 霓虹草甸",
      themeRain: "🌧️ 赛博雨夜",
      themeSakura: "🌸 荧光樱林",
      themeStarry: "✨ 星空萤火",
      themeHearth: "🔥 暖炉小窝",
      ageBadge: "第{d}天",
      stage1: "奶猫期",
      stage2: "幼猫期",
      stage3: "少年猫",
      stage4: "成年大猫",
      ageDetailGrowing: "🐾 已存活 {d} 天 · {stage}（体型 {pct}% · 距58天长成大猫还剩 {left} 天）",
      ageDetailAdult: "👑 已存活 {d} 天 · 已成长为完全体大猫！",
      levelUp2: "🎉 第 7 天幼猫期！身体长大了，解锁「📦 霓虹纸箱」",
      levelUp3: "🎉 第 21 天少年猫！解锁头顶「👑 悬浮像素皇冠」",
      levelUp4: "🎉 第 58 天成年大猫！完全长大，解锁「🌈 流光星尘尾迹」",
      visitorUfo: "🛸 神秘像素 UFO 出现了！快点它赶走别吸走小猫！",
      visitorUfoShoo: "💥 啪！赶跑了偷吸小猫的 UFO！",
      visitorMouse: "🐭 一只发光小老鼠偷溜进缸里啦！",
      visitorMouseCatch: "🐾 抓到像素小老鼠啦！小猫超得意~",
      visitorFireflies: "✨ 一群彩虹萤火虫飞进玻璃缸啦！",
      visitorFirefliesTap: "✨ 拍散萤火虫星光雨~",
      glassFogNotice: "🫧 玻璃上起了点雾气和爪印，用手指擦擦吧~",
      glassCleanDone: "✨ 玻璃擦得亮晶晶！小猫开心蹭蹭",
      drawTitle: "🎨 分部位画我的小猫（骨骼可动）",
      drawDesc: "按「头 / 身 / 腿 / 尾」分别描摹或涂画，每个部位独立绑定骨骼，支持摇尾巴、踩奶、挠痒、拉屎、蹦迪全部动作。",
      partHead: "🐱 头",
      partBody: "🫧 身",
      partLegs: "🐾 腿",
      partTail: "〰️ 尾",
      toolBrush: "🖌️ {size}px",
      toolEraser: "🧽 橡皮",
      toolMirror: "🪞 对称",
      toolTemplate: "🐱 载入线稿",
      toolOptimize: "✨ 自动对齐",
      toolUndo: "↩️ 撤销",
      toolClear: "🗑️ 清空",
      btnSaveDraw: "✨ 保存并让我的小猫上场",
      btnResetWire: "🔄 恢复默认线稿小猫",
      guideTrace: "线稿参考(不保存)",
      guideLegs: "动腿区",
      roomTitle: "跨设备联机（同房间互串）",
      roomDesc: "每台设备拥有 1 只专属小猫，不同房间号完全隔离；扫码进入同一房间即可互相串门。",
      qrTip: "长按二维码可保存/转发，或点下方按钮分享给好友",
      qrCaption: "房间：{room} · 扫码让小猫互相串门",
      labelRoom: "房间号",
      btnJoin: "进入",
      btnRandom: "随机",
      labelRoomKey: "🔐 房间口令（可选，留空公开）",
      placeholderRoomKey: "留空公开 / 输入私密口令",
      btnSaveKey: "应用",
      roomKeySaved: "🔐 已启用房间口令，分享链接/二维码自动附带密钥",
      roomKeyCleared: "🔓 已清空房间口令",
      labelDevice: "当前设备名称",
      btnSave: "保存",
      labelCatName: "我的小猫名字",
      btnRename: "改名",
      btnShareQr: "📤 分享二维码",
      btnSaveQr: "💾 保存图片",
      btnCopyLink: "📋 复制链接",
      countPill: "👥 {people} · 🐱×{cats}",
      countPillSolo: "👥 {people}",
      guestsBadge: "{name} (+{n})",
      defaultDeviceMobile: "手机",
      defaultDeviceDesktop: "电脑",
      defaultDeviceMac: "Mac 电脑",
      defaultCatName: "青团",
      friendDevice: "好友的设备",
      otherDevice: "另一台设备",
      joinedRoom: "🐾 {label} 带着自己的小猫加入房间啦！",
      catWentTo: "🐾 {cat} 跑去 {target} 串门啦！",
      catCameBack: "🐱 {cat} 跑回来啦！",
      catVisited: "✨ {owner}的「{cat}」来你屏幕串门啦！",
      socialFight: "⚔️ 两只小猫在打架拍拍！",
      socialGroom: "👅 小猫正在互相舔毛贴贴~",
      socialSunbathe: "☀️ 小猫并排躺着晒太阳啦~",
      socialBoop: "🐽 小猫碰鼻贴贴！",
      socialCuddle: "💤 两只小猫团在一起打盹~",
      socialChase: "🐾 小猫互相追逐嬉闹中！",
      socialGift: "🐟 小猫衔来一条小鱼干送给伙伴！",
      socialStare: "👀 两只小猫大眼瞪小眼对峙中…",
      socialDance: "🎵 两只小猫同步摇摆蹦迪啦！",
      socialSniff: "🐾 礼貌闻闻屁股打招呼~",
      habitPoop: "💩 哎呀！小猫拉了一坨冒热气的像素便便（点它铲屎）",
      habitPoopScoop: "🧹 铲屎成功！小猫开心蹭蹭",
      habitZoomies: "⚡ 凌晨三点跑酷模式开启！",
      habitPounce: "🦋 小猫伏地摇屁股扑蝴蝶！",
      habitKnead: "🍞 小猫正在认真踩奶做面包~",
      habitYawn: "🥱 哈啊——小猫打了个超大哈欠",
      habitScratch: "🐾 小猫抬后脚疯狂挠痒痒",
      tiltTumble: "🌀 手机倾斜！小猫咕噜噜滚到一边啦~",
      gyroReady: "📐 重力感应已开启：倾斜或放倒手机让小猫滚摔！",
      gyroOff: "已关闭重力摔倒",
      gyroDenied: "陀螺仪权限被拒绝：请刷新网页后点击「📐 重力摔倒」并允许",
      gyroUnsupported: "当前设备不支持陀螺仪重力感应（请用手机体验）",
      laserOn: "🔴 逗猫激光已开启：移动手指/鼠标逗猫！",
      laserOff: "已收起激光笔",
      prismOn: "🔮 棱镜模式已开启（默认 30mm，4 秒后自动隐入纯黑；轻点空白处可调尺寸）",
      airStatus: "👋 隔空感应",
      airOn: "👋 隔空手势已开启：轻挥抚摸，大幅挥手召唤",
      airOff: "已关闭隔空手势",
      airHttps: "隔空手势需要 HTTPS 安全连接才能访问摄像头",
      airDenied: "未获得前置摄像头权限，请在浏览器设置中允许",
      airPetToast: "👋 隔空摸头成功~",
      airWaveToast: "👋 感应到挥手！",
      voiceListening: "🎙️ 聆听中…",
      voiceHeard: "🎙️ 听到「{text}」",
      voiceUnsupported: "当前浏览器不支持语音识别，建议使用 Safari 或 Chrome",
      voiceHttps: "语音召唤需要 HTTPS 安全连接才能使用麦克风",
      voiceOn: "🎙️ 语音已开启：试试喊「过来 / 吃饭 / 摸摸 / 睡觉 / 串门」",
      voiceOff: "已关闭语音召唤",
      voiceDenied: "未获得麦克风权限，请在浏览器设置中开启后重试",
      voiceNetErr: "语音识别网络服务暂时不可用，请稍后重试",
      voiceStartFail: "语音启动失败，请检查麦克风权限",
      drawTemplateLoaded: "已按当前所选颜色载入线稿小猫，可直接修改！",
      drawEmptyOptimize: "画布还是空的，先画几笔再自动对齐哦！",
      drawOptimized: "✨ 已自动居中并贴地对齐动腿区！（可点撤销）",
      drawEmptySave: "画布还是空的，先画几笔吧！",
      drawTooLarge: "画面细节超过同步上限，请简化几笔再保存",
      drawSaved: "✨ 256×256 手绘小猫上场啦！串门时好友也能看到！",
      drawReset: "已恢复默认 1px 霓虹线稿小猫",
      roomSwitched: "已切换至房间 #{room}",
      deviceRenamed: "设备名已改为「{label}」",
      catRenamed: "小猫改名为「{name}」",
      shareTitle: "赛博小猫 · 房间 #{room}",
      shareText: "扫码加入房间 #{room}，让我们的赛博小猫互相串门！",
      shareSavedCopied: "已保存二维码图片并复制房间链接！",
      shareSavedOnly: "已保存二维码图片，或长按上方二维码直接转发",
      qrGenerating: "二维码正在生成，请稍后再试",
      qrDownloaded: "💾 已下载二维码图片（手机也可长按上方二维码存储）",
      linkCopied: "📋 已复制房间链接，发给好友即可联机！",
      linkCopyManual: "请长按浏览器地址栏复制链接",
      personalities: {
        "好奇探索型": "好奇探索型",
        "粘人呼噜怪": "粘人呼噜怪",
        "干饭小饕餮": "干饭小饕餮",
        "傲娇小甜猫": "傲娇小甜猫",
        "高冷社恐猫": "高冷社恐猫",
      },
    },
    en: {
      pageTitle: "Cyber Cat · Cross-Screen Hologram Pet",
      prismExitTitle: "Double-tap to exit Prism Mode",
      prismExitBtn: "Exit",
      qrLink: "QR / Sync",
      awayTitleDefault: "Your cat went visiting",
      awayTitleTo: "{cat} went to visit {host}",
      awaySub: "Tap below, shake your phone, or say \"Come here\" to call it back",
      btnSummon: "🐟 Call My Cat Home",
      menuLaser: "🔴 Laser",
      menuNap: "💤 Nap",
      menuGyro: "📐 Tilt Gravity",
      menuAir: "👋 Air Gesture",
      menuVoice: "🎙️ Voice",
      menuPrism: "🔮 Prism Mode",
      menuRoam: "🔄 Auto-Roam",
      menuSound: "🔊 Sound",
      langToggle: "🌐 EN",
      btnFeed: "🐟 Feed",
      btnTheme: "🌌 Scene",
      btnDraw: "🎨 Draw",
      btnMenu: "⋯ Menu",
      themeMeadow: "🌿 Neon Meadow",
      themeRain: "🌧️ Cyber Rain",
      themeSakura: "🌸 Sakura Glow",
      themeStarry: "✨ Starry Fireflies",
      themeHearth: "🔥 Cozy Hearth",
      ageBadge: "Day {d}",
      stage1: "Tiny Kitten",
      stage2: "Young Kitty",
      stage3: "Teen Cat",
      stage4: "Full-Grown Cat",
      ageDetailGrowing: "🐾 Day {d} · {stage} (Size {pct}% · {left}d until full-grown at Day 58)",
      ageDetailAdult: "👑 Day {d} · Full-grown Cyber Cat!",
      levelUp2: "🎉 Day 7 Young Kitty! Growing bigger + unlocked 📦 Cardboard Box",
      levelUp3: "🎉 Day 21 Teen Cat! Unlocked 👑 Floating Pixel Crown",
      levelUp4: "🎉 Day 58 Full-Grown Big Cat! Unlocked 🌈 Prismatic Stardust Aura",
      visitorUfo: "🛸 A pixel UFO appeared! Tap it before it abducts your cat!",
      visitorUfoShoo: "💥 Zapped the UFO away!",
      visitorMouse: "🐭 A neon pixel mouse sneaked in!",
      visitorMouseCatch: "🐾 Caught the sneaky pixel mouse!",
      visitorFireflies: "✨ A swarm of rainbow fireflies drifted in!",
      visitorFirefliesTap: "✨ Sparkly firefly burst~",
      glassFogNotice: "🫧 Fog & pawprints on the glass — rub to wipe clean!",
      glassCleanDone: "✨ Glass wiped sparkling clean!",
      drawTitle: "🎨 Draw Rigged Cat (4 Parts)",
      drawDesc: "Draw Head, Body, Legs & Tail on separate tabs — each part rigs to its own 2D bone for wagging tail, kneading, scratching, pooping & dancing!",
      partHead: "🐱 Head",
      partBody: "🫧 Body",
      partLegs: "🐾 Legs",
      partTail: "〰️ Tail",
      toolBrush: "🖌️ {size}px",
      toolEraser: "🧽 Eraser",
      toolMirror: "🪞 Mirror",
      toolTemplate: "🐱 Load Wire",
      toolOptimize: "✨ Auto-Fit",
      toolUndo: "↩️ Undo",
      toolClear: "🗑️ Clear",
      btnSaveDraw: "✨ Save & Spawn My Cat",
      btnResetWire: "🔄 Reset to Default Wireframe",
      guideTrace: "Trace Guide (not saved)",
      guideLegs: "Legs",
      roomTitle: "Multi-Device Room Sync",
      roomDesc: "Each device has 1 unique cat. Different rooms are strictly isolated; scan QR to visit each other's screens.",
      qrTip: "Long-press QR to save/forward, or tap below to share",
      qrCaption: "Room: {room} · Scan to sync Cyber Cats",
      labelRoom: "Room Code",
      btnJoin: "Join",
      btnRandom: "Random",
      labelRoomKey: "🔐 Room Passkey (Optional)",
      placeholderRoomKey: "Leave empty for open room",
      btnSaveKey: "Apply",
      roomKeySaved: "🔐 Room passkey applied (shared via QR/link hash)",
      roomKeyCleared: "🔓 Room passkey cleared",
      labelDevice: "Device Name",
      btnSave: "Save",
      labelCatName: "My Cat's Name",
      btnRename: "Rename",
      btnShareQr: "📤 Share QR Code",
      btnSaveQr: "💾 Save Image",
      btnCopyLink: "📋 Copy Link",
      countPill: "👥 {people} · 🐱×{cats}",
      countPillSolo: "👥 {people}",
      guestsBadge: "{name} (+{n})",
      defaultDeviceMobile: "Phone",
      defaultDeviceDesktop: "Desktop",
      defaultDeviceMac: "Mac",
      defaultCatName: "Mochi",
      friendDevice: "a friend's device",
      otherDevice: "another screen",
      joinedRoom: "🐾 {label} joined the room with their cat!",
      catWentTo: "🐾 {cat} hopped over to {target}!",
      catCameBack: "🐱 {cat} hopped back home!",
      catVisited: "✨ {owner}'s {cat} came to visit!",
      socialFight: "⚔️ The cats are play-fighting!",
      socialGroom: "👅 Mutual grooming time~",
      socialSunbathe: "☀️ Sunbathing side by side~",
      socialBoop: "🐽 Cute nose boop!",
      socialCuddle: "💤 Cuddling together for a nap~",
      socialChase: "🐾 Playful chase around the cube!",
      socialGift: "🐟 A cat gifted a tiny fish to its friend!",
      socialStare: "👀 Intense silent staring contest…",
      socialDance: "🎵 Synchronized happy cat dance!",
      socialSniff: "🐾 Polite cat butt-sniff greeting~",
      habitPoop: "💩 Oops! Pixel poop dropped (tap it to scoop!)",
      habitPoopScoop: "🧹 Scooped clean! Cat approves~",
      habitZoomies: "⚡ 3 AM Zoomies activated!",
      habitPounce: "🦋 Butt-wiggle butterfly pounce!",
      habitKnead: "🍞 Making biscuits~",
      habitYawn: "🥱 Biiig stretch-yawn!",
      habitScratch: "🐾 Rapid ear-scratching!",
      tiltTumble: "🌀 Phone tilted! Cat tumbled to the side~",
      gyroReady: "📐 Tilt Gravity on — tip your phone sideways!",
      gyroOff: "Tilt Gravity off",
      gyroDenied: "Motion permission denied — reload page, tap Tilt Gravity & allow",
      gyroUnsupported: "Motion sensors unavailable on this device (try on mobile)",
      laserOn: "🔴 Laser on: move finger/cursor to play!",
      laserOff: "Laser off",
      prismOn: "🔮 Prism Mode on (30mm default — fades to pure black in 4s; tap to adjust)",
      airStatus: "👋 Air Sense",
      airOn: "👋 Air Gesture on: hover gently to pet, wave to summon",
      airOff: "Air Gesture off",
      airHttps: "Air Gesture requires HTTPS to access the front camera",
      airDenied: "Camera permission denied — please allow camera in browser settings",
      airPetToast: "👋 Air head-pat!",
      airWaveToast: "👋 Wave detected!",
      voiceListening: "🎙️ Listening…",
      voiceHeard: "🎙️ Heard \"{text}\"",
      voiceUnsupported: "Speech recognition isn't supported here — try Safari or Chrome",
      voiceHttps: "Voice commands require an HTTPS connection",
      voiceOn: "🎙️ Voice on: say \"Come / Feed / Pet / Nap / Visit\"",
      voiceOff: "Voice commands off",
      voiceDenied: "Microphone permission denied — please enable it in browser settings",
      voiceNetErr: "Speech recognition service unavailable — check connection",
      voiceStartFail: "Could not start voice recognition — check mic permissions",
      drawTemplateLoaded: "Wireframe cat loaded in your selected color!",
      drawEmptyOptimize: "Canvas is empty — draw a few strokes first!",
      drawOptimized: "✨ Centered and aligned to leg zone! (Undo available)",
      drawEmptySave: "Canvas is empty — draw something first!",
      drawTooLarge: "Drawing is too large to sync — simplify a few strokes",
      drawSaved: "✨ Your 256×256 cat is live and synced to friends!",
      drawReset: "Restored default 1px neon wireframe cat",
      roomSwitched: "Switched to room #{room}",
      deviceRenamed: "Device renamed to \"{label}\"",
      catRenamed: "Cat renamed to \"{name}\"",
      shareTitle: "Cyber Cat · Room #{room}",
      shareText: "Scan to join room #{room} so our Cyber Cats can visit each other!",
      shareSavedCopied: "QR saved & room link copied!",
      shareSavedOnly: "QR saved — or long-press the QR image to share",
      qrGenerating: "QR code is generating, try again in a second",
      qrDownloaded: "💾 QR image downloaded (or long-press image on mobile)",
      linkCopied: "📋 Room link copied!",
      linkCopyManual: "Please copy the link from the address bar",
      personalities: {
        "好奇探索型": "Curious",
        "粘人呼噜怪": "Purr Bug",
        "干饭小饕餮": "Foodie",
        "傲娇小甜猫": "Tsundere",
        "高冷社恐猫": "Shy",
      },
    },
    ja: {
      pageTitle: "サイバーねこ · Cyber Cat",
      prismExitTitle: "ダブルタップでプリズムモード終了",
      prismExitBtn: "終了",
      qrLink: "QR / 連携",
      awayTitleDefault: "ねこはお出かけ中",
      awayTitleTo: "{cat} は {host} に遊びに行ったよ",
      awaySub: "下のボタン・スマホを振る・「おいで」と呼ぶと戻ってくるよ",
      btnSummon: "🐟 ねこを呼ぶ",
      menuLaser: "🔴 レーザー",
      menuNap: "💤 お昼寝",
      menuGyro: "📐 傾き重力",
      menuAir: "👋 空中ジェスチャー",
      menuVoice: "🎙️ 音声呼び出し",
      menuPrism: "🔮 プリズム",
      menuRoam: "🔄 自動お出かけ",
      menuSound: "🔊 サウンド",
      langToggle: "🌐 日本語",
      btnFeed: "🐟 ごはん",
      btnTheme: "🌌 背景",
      btnDraw: "🎨 描く",
      btnMenu: "⋯ メニュー",
      themeMeadow: "🌿 ネオン草原",
      themeRain: "🌧️ サイバー雨夜",
      themeSakura: "🌸 蛍光さくら",
      themeStarry: "✨ 星空ホタル",
      themeHearth: "🔥 暖炉キャンプ",
      ageBadge: "{d}日目",
      stage1: "赤ちゃん猫",
      stage2: "子ねこ",
      stage3: "わかねこ",
      stage4: "おとな猫",
      ageDetailGrowing: "🐾 生後{d}日目・{stage}（体格 {pct}%・58日目の成猫まであと{left}日）",
      ageDetailAdult: "👑 生後{d}日目・立派なおとな猫に成長！",
      levelUp2: "🎉 7日目・子ねこに成長！「📦 ネオン段ボール」解放",
      levelUp3: "🎉 21日目・わかねこに成長！「👑 浮遊ピクセル王冠」解放",
      levelUp4: "🎉 58日目・完全なおとな猫に成長！「🌈 虹色オーラ」解放",
      visitorUfo: "🛸 謎のUFO出現！タップして追い払おう！",
      visitorUfoShoo: "💥 UFOを撃退したよ！",
      visitorMouse: "🐭 光るピクセルネズミが忍び込んだよ！",
      visitorMouseCatch: "🐾 ネズミをキャッチ！ねこ大満足〜",
      visitorFireflies: "✨ 虹色ホタルの群れが迷い込んだよ！",
      visitorFirefliesTap: "✨ キラキラホタルが舞い散った〜",
      glassFogNotice: "🫧 ガラスに曇りと肉球跡が！指で拭いてあげてね",
      glassCleanDone: "✨ ガラスがピカピカになったよ！",
      drawTitle: "🎨 部位別マイねこ画板（骨格可動）",
      drawDesc: "「頭・体・脚・尾」をタブ別に描くと各部位が独立ボーンで動き、しっぽ振り・ふみふみ・ダンスまで全部動きます。",
      partHead: "🐱 頭",
      partBody: "🫧 体",
      partLegs: "🐾 脚",
      partTail: "〰️ 尾",
      toolBrush: "🖌️ {size}px",
      toolEraser: "🧽 消しゴム",
      toolMirror: "🪞 左右対称",
      toolTemplate: "🐱 線画読込",
      toolOptimize: "✨ 自動調整",
      toolUndo: "↩️ 戻す",
      toolClear: "🗑️ クリア",
      btnSaveDraw: "✨ 保存して登場させる",
      btnResetWire: "🔄 デフォルトの線画ねこに戻す",
      guideTrace: "線画ガイド(保存されません)",
      guideLegs: "脚ゾーン",
      roomTitle: "マルチデバイス連携ルーム",
      roomDesc: "端末ごとに1匹のマイねこ。異なるルームは完全分離、QR読込で画面を行き来できます。",
      qrTip: "QR長押しで保存・共有、または下のボタンからシェア",
      qrCaption: "ルーム：{room} · スキャンしてねこ交流",
      labelRoom: "ルームID",
      btnJoin: "参加",
      btnRandom: "ランダム",
      labelRoomKey: "🔐 ルーム合言葉（任意）",
      placeholderRoomKey: "空欄で公開 / 合言葉でロック",
      btnSaveKey: "適用",
      roomKeySaved: "🔐 合言葉を適用しました（QR・リンクに自動付与）",
      roomKeyCleared: "🔓 合言葉をクリアしました",
      labelDevice: "デバイス名",
      btnSave: "保存",
      labelCatName: "ねこの名前",
      btnRename: "変更",
      btnShareQr: "📤 QRコードをシェア",
      btnSaveQr: "💾 画像を保存",
      btnCopyLink: "📋 リンクをコピー",
      countPill: "👥 {people} · 🐱×{cats}",
      countPillSolo: "👥 {people}",
      guestsBadge: "{name} (+{n})",
      defaultDeviceMobile: "スマホ",
      defaultDeviceDesktop: "PC",
      defaultDeviceMac: "Mac",
      defaultCatName: "もち",
      friendDevice: "友達の端末",
      otherDevice: "別の画面",
      joinedRoom: "🐾 {label} がマイねことルームに参加したよ！",
      catWentTo: "🐾 {cat} が {target} に遊びに行ったよ！",
      catCameBack: "🐱 {cat} が帰ってきたよ！",
      catVisited: "✨ {owner} の「{cat}」が遊びに来たよ！",
      socialFight: "⚔️ ねこたちがじゃれ合ってる！",
      socialGroom: "👅 なかよし毛づくろいタイム〜",
      socialSunbathe: "☀️ 並んでひなたぼっこ中〜",
      socialBoop: "🐽 鼻ちょんあいさつ！",
      socialCuddle: "💤 くっついてお昼寝中〜",
      socialChase: "🐾 追いかけっこしてるよ！",
      socialGift: "🐟 友達にお魚をプレゼントしたよ！",
      socialStare: "👀 じーっと見つめ合い中…",
      socialDance: "🎵 息ぴったりシンクロダンス！",
      socialSniff: "🐾 おしりクンクンご挨拶〜",
      habitPoop: "💩 わっ！ピクセルうんち発見（タップで片付け）",
      habitPoopScoop: "🧹 トイレ掃除完了！ねこが喜んでる〜",
      habitZoomies: "⚡ 深夜の大運動会スタート！",
      habitPounce: "🦋 おしりフリフリ蝶々ハンター！",
      habitKnead: "🍞 ふみふみパン作り中〜",
      habitYawn: "🥱 ふぁ〜大きなあくび！",
      habitScratch: "🐾 後ろ足で耳カキカキ！",
      tiltTumble: "🌀 スマホが傾いた！ねこがコロコロ転がった〜",
      gyroReady: "📐 傾き重力オン：スマホを横に傾けてみてね！",
      gyroOff: "傾き重力をオフにしました",
      gyroDenied: "センサー許可が必要です：再読み込み後「📐 傾き重力」をタップして許可してください",
      gyroUnsupported: "この端末はジャイロセンサー非対応です（スマホでお試しください）",
      laserOn: "🔴 レーザーオン：指やカーソルを動かして遊ぼう！",
      laserOff: "レーザーをオフにしました",
      prismOn: "🔮 プリズム投影（30mm設定・4秒後に完全黒化／タップで調整）",
      airStatus: "👋 空中センサー",
      airOn: "👋 空中ジェスチャーオン：優しく振ってなでる、大きく振って呼ぶ",
      airOff: "空中ジェスチャーをオフにしました",
      airHttps: "カメラ利用にはHTTPS接続が必要です",
      airDenied: "カメラ権限がありません。ブラウザ設定で許可してください",
      airPetToast: "👋 空中なでなで成功〜",
      airWaveToast: "👋 手を振ったのを検知！",
      voiceListening: "🎙️ 待機中…",
      voiceHeard: "🎙️ 「{text}」",
      voiceUnsupported: "このブラウザは音声認識非対応です（Safari/Chrome推奨）",
      voiceHttps: "音声認識にはHTTPS接続が必要です",
      voiceOn: "🎙️ 音声オン：「おいで / ごはん / なでなで / 寝て」と話しかけてね",
      voiceOff: "音声呼び出しをオフにしました",
      voiceDenied: "マイク権限がありません。ブラウザ設定で許可してください",
      voiceNetErr: "音声認識サービスに接続できませんでした",
      voiceStartFail: "音声認識を開始できませんでした",
      drawTemplateLoaded: "選択中の色で線画ガイドを読み込みました！",
      drawEmptyOptimize: "まだ何も描かれていません！",
      drawOptimized: "✨ 中央配置＆脚ゾーンに自動調整しました！（戻す可能）",
      drawEmptySave: "先に少し描いてから保存してね！",
      drawTooLarge: "データが大きすぎます。少しシンプルにしてください",
      drawSaved: "✨ 256×256 マイねこが登場！友達の画面にも同期されます",
      drawReset: "デフォルトの1pxネオン線画ねこに戻しました",
      roomSwitched: "ルーム #{room} に切り替えました",
      deviceRenamed: "デバイス名を「{label}」に変更しました",
      catRenamed: "ねこの名前を「{name}」に変更しました",
      shareTitle: "サイバーねこ · ルーム #{room}",
      shareText: "QRを読み込んでルーム #{room} でねこを遊びに行かせよう！",
      shareSavedCopied: "QR画像を保存してリンクをコピーしました！",
      shareSavedOnly: "QR画像を保存しました（長押しシェアも可）",
      qrGenerating: "QRコード生成中です。少し待ってね",
      qrDownloaded: "💾 QR画像を保存しました",
      linkCopied: "📋 ルームリンクをコピーしました！",
      linkCopyManual: "アドレスバーからリンクをコピーしてください",
      personalities: {
        "好奇探索型": "好奇心旺盛",
        "粘人呼噜怪": "甘えん坊",
        "干饭小饕餮": "食いしん坊",
        "傲娇小甜猫": "ツンデレ",
        "高冷社恐猫": "クール系",
      },
    },
    ko: {
      pageTitle: "사이버 고양이 · Cyber Cat",
      prismExitTitle: "더블 탭으로 프리즘 모드 종료",
      prismExitBtn: "종료",
      qrLink: "QR / 연동",
      awayTitleDefault: "고양이가 놀러 갔어요",
      awayTitleTo: "{cat}이(가) {host}에 놀러 갔어요",
      awaySub: "아래 버튼을 누르거나 폰을 흔들거나 \"이리와\"라고 불러보세요",
      btnSummon: "🐟 고양이 부르기",
      menuLaser: "🔴 레이저",
      menuNap: "💤 낮잠",
      menuGyro: "📐 기울기 중력",
      menuAir: "👋 공중 제스처",
      menuVoice: "🎙️ 음성 호출",
      menuPrism: "🔮 프리즘 모드",
      menuRoam: "🔄 자동 놀러가기",
      menuSound: "🔊 사운드",
      langToggle: "🌐 한국어",
      btnFeed: "🐟 간식",
      btnTheme: "🌌 배경",
      btnDraw: "🎨 그리기",
      btnMenu: "⋯ 메뉴",
      themeMeadow: "🌿 네온 초원",
      themeRain: "🌧️ 사이버 비오는 밤",
      themeSakura: "🌸 형광 벚꽃숲",
      themeStarry: "✨ 별빛 반딧불",
      themeHearth: "🔥 따뜻한 모닥불",
      ageBadge: "{d}일차",
      stage1: "아기냥",
      stage2: "꼬마냥",
      stage3: "청소년냥",
      stage4: "어른 고양이",
      ageDetailGrowing: "🐾 생존 {d}일차 · {stage} (크기 {pct}% · 58일 성묘까지 {left}일 남음)",
      ageDetailAdult: "👑 생존 {d}일차 · 멋진 어른 고양이로 성장 완료!",
      levelUp2: "🎉 7일차 꼬마냥 성장! 「📦 네온 종이상자」 잠금 해제",
      levelUp3: "🎉 21일차 청소년냥 성장! 「👑 픽셀 왕관」 잠금 해제",
      levelUp4: "🎉 58일차 어른 고양이 완성! 「🌈 무지개 오라」 잠금 해제",
      visitorUfo: "🛸 정체불명 픽셀 UFO 출현! 탭해서 쫓아내세요!",
      visitorUfoShoo: "💥 UFO를 쫓아냈어요!",
      visitorMouse: "🐭 반짝이는 픽셀 생쥐가 몰래 들어왔어요!",
      visitorMouseCatch: "🐾 생쥐를 잡았어요! 고양이 뿌듯~",
      visitorFireflies: "✨ 무지개 반딧불이 떼가 날아왔어요!",
      visitorFirefliesTap: "✨ 반짝이는 별빛이 흩어졌어요~",
      glassFogNotice: "🫧 유리에 김과 발자국이 생겼어요! 손가락으로 닦아주세요",
      glassCleanDone: "✨ 유리가 반짝반짝 깨끗해졌어요!",
      drawTitle: "🎨 부위별 고양이 그리기 (뼈대 연동)",
      drawDesc: "「머리·몸·다리·꼬리」를 탭별로 그리면 각 부위가 독립 관절로 움직여 꼬리 흔들기·꾹꾹이·춤까지 모두 동작합니다.",
      partHead: "🐱 머리",
      partBody: "🫧 몸",
      partLegs: "🐾 다리",
      partTail: "〰️ 꼬리",
      toolBrush: "🖌️ {size}px",
      toolEraser: "🧽 지우개",
      toolMirror: "🪞 좌우대칭",
      toolTemplate: "🐱 선화 불러오기",
      toolOptimize: "✨ 자동 정렬",
      toolUndo: "↩️ 실행취소",
      toolClear: "🗑️ 지우기",
      btnSaveDraw: "✨ 저장하고 등장시키기",
      btnResetWire: "🔄 기본 네온 선화 고양이로 복원",
      guideTrace: "선화 가이드(저장 안 됨)",
      guideLegs: "다리 영역",
      roomTitle: "멀티 기기 방 연동",
      roomDesc: "기기마다 고양이 1마리! 다른 방과는 완전히 분리되며 QR 스캔으로 서로 놀러 갈 수 있어요.",
      qrTip: "QR 코드를 길게 눌러 저장/전달하거나 아래 버튼으로 공유하세요",
      qrCaption: "방: {room} · 스캔해서 고양이 놀러가기",
      labelRoom: "방 코드",
      btnJoin: "입장",
      btnRandom: "랜덤",
      labelRoomKey: "🔐 방 암호 (선택 사항)",
      placeholderRoomKey: "비워두면 공개 / 입력 시 잠금",
      btnSaveKey: "적용",
      roomKeySaved: "🔐 방 암호 적용됨 (QR·링크에 안전하게 포함)",
      roomKeyCleared: "🔓 방 암호가 해제되었습니다",
      labelDevice: "기기 이름",
      btnSave: "저장",
      labelCatName: "고양이 이름",
      btnRename: "변경",
      btnShareQr: "📤 QR 코드 공유",
      btnSaveQr: "💾 이미지 저장",
      btnCopyLink: "📋 링크 복사",
      countPill: "👥 {people} · 🐱×{cats}",
      countPillSolo: "👥 {people}",
      guestsBadge: "{name} (+{n})",
      defaultDeviceMobile: "폰",
      defaultDeviceDesktop: "PC",
      defaultDeviceMac: "Mac",
      defaultCatName: "모찌",
      friendDevice: "친구 기기",
      otherDevice: "다른 화면",
      joinedRoom: "🐾 {label}이(가) 고양이와 함께 방에 들어왔어요!",
      catWentTo: "🐾 {cat}이(가) {target}에 놀러 갔어요!",
      catCameBack: "🐱 {cat}이(가) 돌아왔어요!",
      catVisited: "✨ {owner}의 「{cat}」이(가) 놀러 왔어요!",
      socialFight: "⚔️ 고양이들이 냥냥펀치 장난 중!",
      socialGroom: "👅 서로 그루밍하며 애정 표현 중~",
      socialSunbathe: "☀️ 나란히 누워 일광욕 중~",
      socialBoop: "🐽 코 뽀뽀 인사!",
      socialCuddle: "💤 옹기종기 붙어서 낮잠 중~",
      socialChase: "🐾 신나게 술래잡기 중!",
      socialGift: "🐟 친구에게 생선 선물을 물어왔어요!",
      socialStare: "👀 뚫어져라 눈싸움 대치 중…",
      socialDance: "🎵 칼군무 댄스 타임!",
      socialSniff: "🐾 정중한 엉덩이 냄새 인사~",
      habitPoop: "💩 앗! 김 모락모락 픽셀 똥 발견 (탭해서 치우기)",
      habitPoopScoop: "🧹 감자 캐기 완료! 고양이가 좋아해요~",
      habitZoomies: "⚡ 새벽 3시 우다다 모드 발동!",
      habitPounce: "🦋 엉덩이 실룩실룩 나비 사냥!",
      habitKnead: "🍞 열심히 꾹꾹이 반죽 중~",
      habitYawn: "🥱 하암— 엄청 큰 하품!",
      habitScratch: "🐾 뒷발로 귀 벅벅 긁는 중!",
      tiltTumble: "🌀 폰이 기울어져 고양이가 데굴데굴 굴렀어요~",
      gyroReady: "📐 기울기 중력 켜짐: 폰을 옆으로 기울여 보세요!",
      gyroOff: "기울기 중력을 껐습니다",
      gyroDenied: "센서 권한이 거부됨: 새로고침 후 「📐 기울기 중력」을 눌러 허용해 주세요",
      gyroUnsupported: "이 기기는 자이로 센서를 지원하지 않습니다 (모바일에서 체험하세요)",
      laserOn: "🔴 레이저 켜짐: 손가락이나 마우스를 움직여 놀아주세요!",
      laserOff: "레이저를 껐습니다",
      prismOn: "🔮 프리즘 모드 (기본 30mm · 4초 후 순수 블랙 전환 / 탭하여 크기 조절)",
      airStatus: "👋 공중 감지",
      airOn: "👋 공중 제스처 켜짐: 살살 흔들어 쓰다듬기, 크게 흔들어 부르기",
      airOff: "공중 제스처를 껐습니다",
      airHttps: "카메라 접근을 위해 HTTPS 연결이 필요합니다",
      airDenied: "카메라 권한이 거부되었습니다. 브라우저 설정에서 허용해 주세요",
      airPetToast: "👋 공중 쓰담쓰담 성공~",
      airWaveToast: "👋 손 흔들기 감지!",
      voiceListening: "🎙️ 듣는 중…",
      voiceHeard: "🎙️ 「{text}」",
      voiceUnsupported: "이 브라우저는 음성 인식을 지원하지 않습니다 (Safari/Chrome 권장)",
      voiceHttps: "음성 호출에는 HTTPS 연결이 필요합니다",
      voiceOn: "🎙️ 음성 켜짐: \"이리와 / 밥 / 쓰담 / 자자 / 놀러가\"라고 말해보세요",
      voiceOff: "음성 호출을 껐습니다",
      voiceDenied: "마이크 권한이 거부되었습니다. 브라우저 설정에서 허용해 주세요",
      voiceNetErr: "음성 인식 서비스에 연결할 수 없습니다",
      voiceStartFail: "음성 인식을 시작하지 못했습니다",
      drawTemplateLoaded: "선택한 색상으로 선화 고양이를 불러왔어요!",
      drawEmptyOptimize: "캔버스가 비어 있어요. 먼저 몇 획 그려보세요!",
      drawOptimized: "✨ 중앙 배치 및 다리 영역 자동 정렬 완료! (실행취소 가능)",
      drawEmptySave: "캔버스가 비어 있어요. 먼저 그려주세요!",
      drawTooLarge: "그림 용량이 너무 큽니다. 조금 단순하게 그려주세요",
      drawSaved: "✨ 256×256 내 고양이가 등장했어요! 친구 화면에도 동기화됩니다",
      drawReset: "기본 1px 네온 선화 고양이로 복원했어요",
      roomSwitched: "방 #{room}(으)로 이동했어요",
      deviceRenamed: "기기 이름이 「{label}」(으)로 변경되었어요",
      catRenamed: "고양이 이름이 「{name}」(으)로 변경되었어요",
      shareTitle: "사이버 고양이 · 방 #{room}",
      shareText: "QR 스캔으로 방 #{room}에 참여해서 고양이들이 놀러 다니게 해보세요!",
      shareSavedCopied: "QR 이미지 저장 및 링크 복사 완료!",
      shareSavedOnly: "QR 이미지가 저장되었습니다 (길게 눌러 공유 가능)",
      qrGenerating: "QR 코드를 생성 중입니다. 잠시만요",
      qrDownloaded: "💾 QR 이미지를 저장했습니다",
      linkCopied: "📋 방 링크를 복사했어요!",
      linkCopyManual: "주소창에서 링크를 복사해 주세요",
      personalities: {
        "好奇探索型": "호기심 왕성",
        "粘人呼噜怪": "개냥이",
        "干饭小饕餮": "먹보 냥이",
        "傲娇小甜猫": "츤데레 냥",
        "高冷社恐猫": "시크 냥이",
      },
    },
  };

  const LANG_ORDER = ["zh", "en", "ja", "ko"];
  const HTML_LANG_MAP = { zh: "zh-CN", en: "en", ja: "ja", ko: "ko" };
  const SPEECH_LANG_MAP = { zh: "zh-CN", en: "en-US", ja: "ja-JP", ko: "ko-KR" };

  let currentLang = (() => {
    const saved = localStorage.getItem("cybercat_lang");
    if (LANG_ORDER.includes(saved)) return saved;
    const nav = (navigator.language || "zh").toLowerCase();
    if (nav.startsWith("ja")) return "ja";
    if (nav.startsWith("ko")) return "ko";
    if (nav.startsWith("zh")) return "zh";
    return "en";
  })();

  function t(key, params) {
    const dict = I18N[currentLang] || I18N.zh;
    let str = dict[key];
    if (typeof str !== "string") str = I18N.zh[key] || key;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        str = str.replaceAll(`{${k}}`, String(v));
      }
    }
    return str;
  }

  function translatePersonality(raw) {
    const map = (I18N[currentLang] || I18N.zh).personalities || {};
    return map[raw] || raw || (currentLang === "en" ? "Curious" : "好奇探索型");
  }

  function applyI18nToDOM() {
    document.documentElement.lang = HTML_LANG_MAP[currentLang] || "zh-CN";
    document.title = t("pageTitle");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });
    const rkInput = document.getElementById("inputRoomKey");
    if (rkInput) rkInput.placeholder = t("placeholderRoomKey");
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      if (key) el.setAttribute("title", t(key));
    });

    const btnLang = document.getElementById("btnLang");
    if (btnLang) btnLang.textContent = t("langToggle");

    const btnBrush = document.getElementById("btnBrushSize");
    if (btnBrush) btnBrush.textContent = t("toolBrush", { size: BRUSH_SIZES[drawState.brushIdx] });

    const voiceTxt = document.getElementById("voiceStatusText");
    if (voiceTxt && !voiceHeardFlash) voiceTxt.textContent = t("voiceListening");
    const airTxt = document.getElementById("airStatusText");
    if (airTxt) airTxt.textContent = t("airStatus");
  }

  // -----------------------------
  // 1. Device Identity, Secret Session Token & Private Room Isolation
  // -----------------------------
  const isMobile = /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent);
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  const deviceKind = isMobile ? "mobile" : "desktop";

  function randomHexToken() {
    if (crypto.randomUUID) return crypto.randomUUID().replace(/-/g, "");
    return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
  }

  function getOrCreate(key, factory) {
    let v = localStorage.getItem(key);
    if (!v) {
      v = factory();
      localStorage.setItem(key, v);
    }
    return v;
  }

  const deviceId = getOrCreate("cybercat_device_id", () =>
    (crypto.randomUUID ? crypto.randomUUID() : "dev-" + Math.random().toString(36).slice(2, 10))
  );
  // Private per-client token sent on WS connect so room peers can never impersonate/hijack deviceId
  const sessionToken = getOrCreate("cybercat_session_token", randomHexToken);

  let deviceLabel = getOrCreate("cybercat_device_label", () => {
    if (/iPhone/i.test(navigator.userAgent)) return "iPhone";
    if (/Macintosh/i.test(navigator.userAgent)) return t("defaultDeviceMac");
    return isMobile ? t("defaultDeviceMobile") : t("defaultDeviceDesktop");
  });

  function generateRoomCode() {
    const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
    const bytes = new Uint8Array(8);
    if (window.crypto && crypto.getRandomValues) {
      crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    let suffix = "";
    for (let i = 0; i < bytes.length; i++) suffix += alphabet[bytes[i] % alphabet.length];
    return "cat-" + suffix;
  }

  // Private high-entropy random room per user on first visit so strangers can't brute-force!
  const urlParams = new URLSearchParams(window.location.search);
  const urlRoom = urlParams.get("room");
  let roomCode = (
    urlRoom ||
    localStorage.getItem("cybercat_room_v2") ||
    generateRoomCode()
  )
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 24) || generateRoomCode();
  localStorage.setItem("cybercat_room_v2", roomCode);

  function loadRoomKeyFor(code) {
    return (localStorage.getItem(`cybercat_roomkey_${code}`) || "").trim().slice(0, 32);
  }

  function saveRoomKeyFor(code, key) {
    const clean = (key || "").trim().slice(0, 32);
    if (clean) localStorage.setItem(`cybercat_roomkey_${code}`, clean);
    else localStorage.removeItem(`cybercat_roomkey_${code}`);
    return clean;
  }

  // Read optional passkey from URL fragment `#k=...` (fragment is NEVER sent to HTTP server logs!)
  function readHashPasskey() {
    const h = (window.location.hash || "").replace(/^#/, "");
    if (!h) return "";
    const hp = new URLSearchParams(h);
    return (hp.get("k") || "").trim().slice(0, 32);
  }

  let roomKey = readHashPasskey() || loadRoomKeyFor(roomCode);
  if (roomKey) saveRoomKeyFor(roomCode, roomKey);

  async function deriveRoomKeyHash32(code, passkey) {
    if (!passkey) return "";
    const raw = `ccv2:${code}:${passkey}`;
    if (window.crypto && crypto.subtle) {
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
      const arr = new Uint8Array(digest);
      let hex = "";
      for (let i = 0; i < 16; i++) hex += arr[i].toString(16).padStart(2, "0");
      return hex;
    }
    return passkey.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
  }

  let latestQrDataUrl = "";
  let latestQrBlob = null;

  function renderLocalQr(urlText) {
    const qrImg = document.getElementById("qrImg");
    if (typeof window.qrcode !== "function") return;
    try {
      const qr = window.qrcode(0, "M");
      qr.addData(urlText);
      qr.make();
      const count = qr.getModuleCount();
      const cell = Math.max(6, Math.floor(280 / count));
      const pad = 24;
      const qrPx = count * cell;
      const w = qrPx + pad * 2;
      const h = qrPx + pad * 2 + 34;

      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      g.fillStyle = "#ffffff";
      g.fillRect(0, 0, w, h);

      g.fillStyle = "#0b0f18";
      for (let r = 0; r < count; r++) {
        for (let col = 0; col < count; col++) {
          if (qr.isDark(r, col)) {
            g.fillRect(pad + col * cell, pad + r * cell, cell, cell);
          }
        }
      }

      g.fillStyle = "#334155";
      g.font = "600 14px -apple-system, BlinkMacSystemFont, PingFang SC, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(t("qrCaption", { room: roomCode }), w / 2, pad + qrPx + 18);

      latestQrDataUrl = c.toDataURL("image/png");
      qrImg.src = latestQrDataUrl;
      c.toBlob((blob) => {
        latestQrBlob = blob;
      }, "image/png");
    } catch {}
  }

  function syncRoomUrl() {
    const u = new URL(window.location.href);
    u.searchParams.set("room", roomCode);
    u.hash = roomKey ? `k=${encodeURIComponent(roomKey)}` : "";
    window.history.replaceState({}, "", u.toString());
    document.getElementById("roomCodeText").textContent = roomKey ? `🔐 ${roomCode}` : roomCode;
    document.getElementById("inputRoom").value = roomCode;
    const rkEl = document.getElementById("inputRoomKey");
    if (rkEl) rkEl.value = roomKey;
    document.getElementById("inputDeviceLabel").value = deviceLabel;
    renderLocalQr(u.toString());
  }

  // -----------------------------
  // 2. Web Audio Soft Kitten Sound Engine
  // -----------------------------
  let audioCtx = null;
  let soundEnabled = true;

  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  const DAY_MS = 86_400_000;
  const ADULT_DAYS = 58;

  function calcGrowthFromBornAt(bornAt) {
    const safeBorn = Number.isFinite(bornAt) && bornAt > 0 ? bornAt : Date.now();
    const elapsedMs = Math.max(0, Date.now() - safeBorn);
    const ageDays = Math.floor(elapsedMs / DAY_MS) + 1;
    const progress = Math.min(1, elapsedMs / ((ADULT_DAYS - 1) * DAY_MS));
    // Smooth daily physical growth: 0.64x tiny baby kitten (Day 1) -> 1.12x full-grown adult cat (Day 58+)
    const growthScale = 0.64 + progress * 0.48;
    let stage = 1;
    if (ageDays >= ADULT_DAYS) stage = 4;
    else if (ageDays >= 21) stage = 3;
    else if (ageDays >= 7) stage = 2;
    return { ageDays, stage, growthScale, progress };
  }

  function getAgeVoicePitchMul() {
    const myCat = getMyCat();
    const g = calcGrowthFromBornAt((myCat && myCat.bornAt) || localBornAt);
    // Voice naturally matures over 58 days: high squeaky baby kitten (1.28x) -> warm mellow adult cat (0.88x)!
    return 1.28 - g.progress * 0.4;
  }

  function playMeow(pitchMul = 1.0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const m = pitchMul * getAgeVoicePitchMul();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(620 * m, now);
    osc.frequency.exponentialRampToValueAtTime(920 * m, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(520 * m, now + 0.28);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  function playPurr() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(52, now);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(145, now);
    lfo.frequency.setValueAtTime(24, now);
    lfoGain.gain.setValueAtTime(0.04, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.1);
    gain.gain.linearRampToValueAtTime(0.001, now + 0.65);
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.68);
    lfo.stop(now + 0.68);
  }

  function playJumpSound() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.14);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  function playCrunch() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t0 = now + i * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(260 + i * 85, t0);
      gain.gain.setValueAtTime(0.06, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.07);
    }
  }

  function playPlop() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.09);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  function playCleanSparkle() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587, 880].forEach((freq, idx) => {
      const t0 = now + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.065, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.15);
    });
  }

  function playWipeSqueak() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1100, now);
    osc.frequency.exponentialRampToValueAtTime(1750, now + 0.06);
    gain.gain.setValueAtTime(0.032, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  // -----------------------------
  // 3. Automatic Dual-Engine Screen Keep-Awake (Always On)
  // -----------------------------
  const pixelCat = window.createPixelCatRenderer ? window.createPixelCatRenderer() : null;

  const THEME_KEYS = ["themeMeadow", "themeRain", "themeSakura", "themeStarry", "themeHearth"];
  const view = {
    themeIdx: Math.max(0, Math.min(4, Number(localStorage.getItem("cybercat_theme_idx")) || 0)),
    prismMode: false,
    prismMm: Math.max(18, Math.min(68, Number(localStorage.getItem("cybercat_prism_mm")) || 30)),
    prismOffsetY: Math.max(-180, Math.min(120, Number(localStorage.getItem("cybercat_prism_oy")) || 0)),
    prismCalibVisible: false,
    mirrorX: false,
    airPetOn: false,
    voiceOn: false,
    laserActive: false,
  };

  let wakeLockSentinel = null;
  let keepAwakeVideo = null;
  let keepAwakeCanvas = null;
  let keepAwakeActive = false;

  function startSilentVideoKeepAwake() {
    try {
      if (!keepAwakeVideo) {
        keepAwakeCanvas = document.createElement("canvas");
        keepAwakeCanvas.width = 4;
        keepAwakeCanvas.height = 4;
        const g = keepAwakeCanvas.getContext("2d");
        g.fillStyle = "#000000";
        g.fillRect(0, 0, 4, 4);

        if (typeof keepAwakeCanvas.captureStream !== "function") return;
        const stream = keepAwakeCanvas.captureStream(1);
        keepAwakeVideo = document.createElement("video");
        keepAwakeVideo.setAttribute("playsinline", "");
        keepAwakeVideo.setAttribute("webkit-playsinline", "");
        keepAwakeVideo.muted = true;
        keepAwakeVideo.loop = true;
        keepAwakeVideo.className = "hidden-media";
        keepAwakeVideo.srcObject = stream;
        document.body.appendChild(keepAwakeVideo);
      }
      if (keepAwakeVideo.paused) {
        const p = keepAwakeVideo.play();
        if (p && p.then) {
          p.then(() => { keepAwakeActive = true; }).catch(() => {});
        }
      }
    } catch {}
  }

  async function requestWakeLock() {
    if (document.visibilityState !== "visible") return;
    if ("wakeLock" in navigator) {
      try {
        if (!wakeLockSentinel || wakeLockSentinel.released) {
          wakeLockSentinel = await navigator.wakeLock.request("screen");
          wakeLockSentinel.addEventListener("release", () => {
            wakeLockSentinel = null;
          });
        }
        keepAwakeActive = true;
      } catch {
        // Requires user gesture on iOS Safari; gesture listeners below retry automatically
      }
    }
    startSilentVideoKeepAwake();
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") requestWakeLock();
  });

  const activateKeepAwakeOnGesture = () => {
    if (!wakeLockSentinel || wakeLockSentinel.released || !keepAwakeActive) {
      requestWakeLock();
    }
  };
  window.addEventListener("touchend", activateKeepAwakeOnGesture);
  window.addEventListener("click", activateKeepAwakeOnGesture);

  setInterval(() => {
    if (document.visibilityState === "visible") {
      if (!wakeLockSentinel || wakeLockSentinel.released) requestWakeLock();
      if (keepAwakeCanvas && keepAwakeActive) {
        const g = keepAwakeCanvas.getContext("2d");
        g.fillStyle = (Date.now() & 1) ? "#000000" : "#010101";
        g.fillRect(0, 0, 1, 1);
      }
    }
  }, 20000);

  // -----------------------------
  // 4. 1-Cat-Per-Device + Multi-Device Visiting State
  // -----------------------------
  let ws = null;
  let reconnectTimer = null;
  let pingTimer = null;
  let autoRoamTimer = null;

  const myCatId = `cat-${deviceId}`;
  const localBornAt = Number(getOrCreate("cybercat_born_at", () => String(Date.now()))) || Date.now();
  const initGrowth = calcGrowthFromBornAt(localBornAt);
  const savedCustomSprite = localStorage.getItem("cybercat_custom_sprite") || null;
  const isValidSprite = (s) =>
    typeof s === "string" &&
    (s.length === 256 ||
      s.length === 576 ||
      s.startsWith("data:image/png;base64,iVBORw0KGgo") ||
      s.startsWith("data:image/webp;base64,UklGR"));

  let roomState = {
    autoRoam: true,
    cats: [
      {
        id: myCatId,
        ownerDeviceId: deviceId,
        ownerLabel: deviceLabel,
        country: "",
        name: t("defaultCatName"),
        colorIdx: 0,
        customSprite: isValidSprite(savedCustomSprite) ? savedCustomSprite : null,
        hostDeviceId: deviceId,
        entryEdge: "left",
        mood: "curious",
        energy: 86,
        hunger: 24,
        affection: 42,
        petCount: 0,
        feedCount: 0,
        xp: Number(localStorage.getItem("cybercat_local_xp")) || 0,
        bornAt: localBornAt,
        ageDays: initGrowth.ageDays,
        growthScale: initGrowth.growthScale,
        level: initGrowth.stage,
        personality: "好奇探索型",
      },
    ],
    devices: [{ id: deviceId, kind: deviceKind, label: deviceLabel, country: "" }],
  };

  const catAnims = new Map();

  const sharedProps = {
    fish: null,
    poops: [], // [{ x, vx, age }]
    visitor: null, // { type: "ufo"|"mouse"|"firefly_swarm", x, vx, timer, beaming, targetCatId }
    smudges: [], // [{ x, y, kind: "fog"|"paw", col, seed }]
    laser: { active: false, x: 0.65, y: 0.72, timeout: 0 },
    social: null,
  };
  let socialCooldown = 2.0;
  let visitorCooldown = 14 + Math.random() * 14;
  let smudgeTimer = 26 + Math.random() * 14;
  let lastSmudgeToastAt = 0;

  // Real-time phone gravity vector (from accelerometer / gyroscope with orientation compensation)
  const needsIOSMotionPerm =
    (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function") ||
    (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function");

  const phonePhysics = {
    enabled: !needsIOSMotionPerm && isMobile, // Enabled immediately on Android; iOS requires click permission!
    permGranted: !needsIOSMotionPerm,
    gravityX: 0, // -1.2 (tilted left) .. 0 (upright) .. +1.2 (tilted right)
    targetGravityX: 0,
    lastMotionAt: 0,
    lastTumbleToastAt: 0,
  };

  // Client-side revision-indexed sprite cache (eliminates 64KB base64 sprites from routine WS frames!)
  const spriteCache = new Map(); // catId -> { rev, dataUrl }
  const pendingSpriteReqs = new Set();
  let lastOwnSpriteSyncAt = 0;

  function hydrateCatsFromSpriteCache(cats) {
    const localOwnSprite = localStorage.getItem("cybercat_custom_sprite");
    const hasLocalOwn = isValidSprite(localOwnSprite);

    for (const c of cats) {
      const rev = typeof c.spriteRev === "number" ? c.spriteRev : 0;
      const isOwn = c.id === myCatId;

      if (c.customSprite) {
        spriteCache.set(c.id, { rev, dataUrl: c.customSprite });
        pendingSpriteReqs.delete(c.id);
      } else if (c.hasSprite) {
        const cached = spriteCache.get(c.id);
        if (cached && cached.rev >= rev && cached.dataUrl) {
          c.customSprite = cached.dataUrl;
        } else if (isOwn && hasLocalOwn) {
          c.customSprite = localOwnSprite;
          spriteCache.set(c.id, { rev, dataUrl: localOwnSprite });
        } else {
          c.customSprite = cached ? cached.dataUrl : null;
          if (!pendingSpriteReqs.has(c.id)) {
            pendingSpriteReqs.add(c.id);
            sendWS({ type: "get_sprite", catId: c.id });
          }
        }
      } else if (isOwn && hasLocalOwn) {
        // Never let a stale join/in-flight snapshot wipe the user's own hand-drawn cat!
        c.customSprite = localOwnSprite;
        c.hasSprite = true;
        spriteCache.set(c.id, { rev: Math.max(rev, 1), dataUrl: localOwnSprite });
        const now = Date.now();
        if (now - lastOwnSpriteSyncAt > 2000) {
          lastOwnSpriteSyncAt = now;
          sendWS({ type: "set_custom_sprite", sprite: localOwnSprite });
        }
      } else {
        c.customSprite = null;
        spriteCache.set(c.id, { rev, dataUrl: null });
      }
    }
  }

  const SOCIAL_TYPES = [
    { type: "fight", dur: 3.4, msgKey: "socialFight" },
    { type: "groom", dur: 4.0, msgKey: "socialGroom" },
    { type: "sunbathe", dur: 5.2, msgKey: "socialSunbathe" },
    { type: "boop", dur: 3.2, msgKey: "socialBoop" },
    { type: "cuddle", dur: 4.8, msgKey: "socialCuddle" },
    { type: "chase", dur: 3.8, msgKey: "socialChase" },
    { type: "gift", dur: 3.6, msgKey: "socialGift" },
    { type: "stare", dur: 3.4, msgKey: "socialStare" },
    { type: "sync_dance", dur: 4.0, msgKey: "socialDance" },
    { type: "sniff_butt", dur: 3.2, msgKey: "socialSniff" },
  ];

  let draggingCatId = null;
  let dragStartX = 0;
  let dragLastX = 0;
  let dragVelocityX = 0;
  let pointerDownZone = null;
  let pointerMoved = false;

  function getMyCat() {
    return roomState.cats.find((c) => c.ownerDeviceId === deviceId) || roomState.cats[0] || null;
  }

  function getCatsOnThisDevice() {
    return roomState.cats.filter((c) => c.hostDeviceId === deviceId);
  }

  function getOtherDevices() {
    return roomState.devices.filter((d) => d.id !== deviceId);
  }

  function createLocalCatAnim(cat, startHere) {
    const startX = 0.28 + Math.random() * 0.44;
    return {
      id: cat.id,
      colorIdx: cat.colorIdx || 0,
      presence: startHere ? "here" : "away",
      x: startX,
      y: 0,
      vx: 0,
      vy: 0,
      targetX: startX,
      facing: Math.random() > 0.5 ? 1 : -1,
      walkPhase: Math.random() * 6,
      blinkTimer: 1.5 + Math.random() * 3,
      isBlinking: false,
      habit: "sit",
      habitTimer: 3 + Math.random() * 4,
      habitStage: 0,
      digestTimer: 0, // Countdown after eating a fish -> triggers a realistic poop visit!
      tumbleTimer: 0,
      wanderTimer: 2.5 + Math.random() * 4,
      moodOverride: null,
      moodOverrideTimer: 0,
      pendingTransferTarget: null,
      pendingExitEdge: "right",
    };
  }

  function syncCatAnimsFromRoom() {
    const activeIds = new Set(roomState.cats.map((c) => c.id));
    for (const id of Array.from(catAnims.keys())) {
      if (!activeIds.has(id)) {
        catAnims.delete(id);
        if (draggingCatId === id) draggingCatId = null;
      }
    }

    for (const cat of roomState.cats) {
      const isHere = cat.hostDeviceId === deviceId;
      let a = catAnims.get(cat.id);
      if (!a) {
        a = createLocalCatAnim(cat, isHere);
        catAnims.set(cat.id, a);
      } else {
        a.colorIdx = cat.colorIdx;
        if (isHere && a.presence === "away") {
          startCatEnter(a, cat.entryEdge || "left");
        } else if (!isHere && a.presence === "here") {
          a.presence = "away";
        }
      }
    }
  }
  syncCatAnimsFromRoom();

  let toastTimer = null;
  function showToast(text, duration = 2200) {
    const el = document.getElementById("toast");
    el.textContent = text;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), duration);
  }

  function updateSensorBarVisibility() {
    const bar = document.getElementById("sensorBar");
    const vPill = document.getElementById("voiceStatusPill");
    const aPill = document.getElementById("airStatusPill");
    vPill.classList.toggle("hidden", !view.voiceOn);
    aPill.classList.toggle("hidden", !view.airPetOn);
    bar.classList.toggle("hidden", !view.voiceOn && !view.airPetOn);
  }

  function spawnCatParticles(catAnim, kind, count = 4) {
    if (!pixelCat || !catAnim) return;
    const nx = (24 + catAnim.x * 192) / 240;
    const ny = Math.max(0.15, (206 + catAnim.y * 0.42) / 240);
    pixelCat.spawnPixelParticles(nx, ny, kind, count);
  }

  function startCatEnter(a, entryEdge) {
    a.presence = "entering";
    a.x = entryEdge === "left" ? -0.14 : 1.14;
    a.targetX = 0.25 + Math.random() * 0.5;
    a.facing = entryEdge === "left" ? 1 : -1;
    a.y = -32;
    a.vy = -100;
    document.getElementById("awayOverlay").classList.add("hidden");
  }

  function startCatExit(a, exitEdge, notifyServer = true) {
    a.presence = "exiting";
    a.pendingExitEdge = exitEdge;
    a.facing = exitEdge === "right" ? 1 : -1;
    a.vy = -210;
    playJumpSound();

    if (notifyServer && a.pendingTransferTarget) {
      const targetId = a.pendingTransferTarget;
      a.pendingTransferTarget = null;
      setTimeout(() => {
        sendWS({
          type: "transfer",
          catId: a.id,
          targetDeviceId: targetId,
          exitEdge,
          reason: "manual",
        });
      }, 240);
    }
  }

  function triggerTransfer(catId, targetDeviceId, exitEdge = "right", reason = "manual") {
    const a = catAnims.get(catId);
    if (!a || a.presence !== "here") return;
    if (reason === "auto") {
      sendWS({ type: "transfer", catId, targetDeviceId, exitEdge, reason: "auto" });
      return;
    }
    a.pendingTransferTarget = targetDeviceId;
    startCatExit(a, exitEdge, true);
  }

  function summonCat(reason = "summon", catId) {
    ensureAudio();
    if (!sendWS({ type: "summon", catId, reason })) {
      const a = catAnims.get(myCatId);
      if (a) a.presence = "here";
      playMeow(1.06);
    }
  }

  function sendWS(payload) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }

  let wsConnectSeq = 0;

  async function connectWS() {
    const mySeq = ++wsConnectSeq;
    clearTimeout(reconnectTimer);
    clearInterval(pingTimer);
    if (ws) {
      try { ws.close(); } catch {}
    }

    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    // Send private sessionToken & optional SHA-256 room passkey via Sec-WebSocket-Protocol (never in URL logs!)
    const wsUrl =
      `${proto}//${window.location.host}/ws?room=${encodeURIComponent(roomCode)}` +
      `&deviceId=${encodeURIComponent(deviceId)}` +
      `&kind=${deviceKind}&label=${encodeURIComponent(deviceLabel)}`;

    const dot = document.getElementById("connDot");
    dot.className = "dot offline";

    const subprotos = ["cybercat.v1", `tok.${sessionToken}`];
    if (roomKey) {
      const keyHash = await deriveRoomKeyHash32(roomCode, roomKey);
      if (mySeq !== wsConnectSeq) return;
      if (keyHash) subprotos.push(`key.${keyHash}`);
    }

    try {
      ws = new WebSocket(wsUrl, subprotos);
    } catch {
      scheduleReconnect();
      return;
    }

    ws.onopen = () => {
      dot.className = "dot online";
      pingTimer = setInterval(() => sendWS({ type: "ping" }), 20000);
      const localSprite = localStorage.getItem("cybercat_custom_sprite");
      if (isValidSprite(localSprite)) {
        sendWS({ type: "set_custom_sprite", sprite: localSprite });
      }
    };

    ws.onmessage = (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }
      if (msg.type === "pong") return;

      if (msg.type === "snapshot") {
        if (Array.isArray(msg.cats) && msg.cats.length > 0) {
          hydrateCatsFromSpriteCache(msg.cats);
          roomState.cats = msg.cats;
        }
        roomState.autoRoam = msg.autoRoam !== undefined ? Boolean(msg.autoRoam) : roomState.autoRoam;
        roomState.devices = msg.devices || [];
        syncCatAnimsFromRoom();
        syncUI();

        if (msg.event && msg.event.kind === "interact" && msg.event.byDeviceId === deviceId) {
          handleLocalReaction(msg.event.action, msg.event.zone, msg.event.catId);
        } else if (msg.event && msg.event.kind === "device_joined" && msg.event.deviceId !== deviceId) {
          showToast(t("joinedRoom", { label: msg.event.label }), 2600);
        }
      } else if (msg.type === "sprite_update") {
        const rev = typeof msg.spriteRev === "number" ? msg.spriteRev : 0;
        spriteCache.set(msg.catId, { rev, dataUrl: msg.customSprite || null });
        pendingSpriteReqs.delete(msg.catId);
        const target = roomState.cats.find((c) => c.id === msg.catId);
        if (target) {
          target.spriteRev = rev;
          target.hasSprite = Boolean(msg.customSprite);
          target.customSprite = msg.customSprite || null;
        }
      } else if (msg.type === "transfer") {
        if (Array.isArray(msg.cats)) {
          hydrateCatsFromSpriteCache(msg.cats);
          roomState.cats = msg.cats;
        }
        if (Array.isArray(msg.devices)) roomState.devices = msg.devices;
        if (msg.autoRoam !== undefined) roomState.autoRoam = Boolean(msg.autoRoam);

        const movingId = msg.catId || (roomState.cats[0] && roomState.cats[0].id);
        let a = catAnims.get(movingId);
        const catMeta = roomState.cats.find((c) => c.id === movingId);
        if (!a && catMeta) {
          a = createLocalCatAnim(catMeta, false);
          catAnims.set(movingId, a);
        }

        const catLabel = msg.catName || (catMeta ? catMeta.name : t("defaultCatName"));

        if (msg.fromDeviceId === deviceId && a) {
          if (a.presence !== "exiting") {
            startCatExit(a, msg.exitEdge || "right", false);
          }
          const targetDev = roomState.devices.find((d) => d.id === msg.toDeviceId);
          showToast(t("catWentTo", { cat: catLabel, target: targetDev ? targetDev.label : t("otherDevice") }));
        } else if (msg.toDeviceId === deviceId && a) {
          setTimeout(() => {
            startCatEnter(a, msg.entryEdge || "left");
            playJumpSound();
            setTimeout(() => playMeow(1.0 + (a.colorIdx % 3) * 0.08), 180);
            const isMine = catMeta && catMeta.ownerDeviceId === deviceId;
            showToast(
              isMine
                ? t("catCameBack", { cat: catLabel })
                : t("catVisited", { owner: catMeta ? catMeta.ownerLabel : t("friendDevice"), cat: catLabel }),
              2600
            );
          }, 210);
        } else if (a) {
          a.presence = "away";
        }

        syncUI();
      }
    };

    ws.onclose = () => {
      dot.className = "dot offline";
      clearInterval(pingTimer);
      scheduleReconnect();
    };

    ws.onerror = () => {
      dot.className = "dot offline";
    };
  }

  function scheduleReconnect() {
    clearTimeout(reconnectTimer);
    reconnectTimer = setTimeout(connectWS, 2500);
  }

  function handleLocalReaction(action, zone, targetCatId) {
    const hereCats = getCatsOnThisDevice();
    const targetCat = (targetCatId && roomState.cats.find((c) => c.id === targetCatId)) || hereCats[0];
    const targetAnim = targetCat ? catAnims.get(targetCat.id) : null;

    if (action === "pet" && targetAnim) {
      targetAnim.habit = "sit";
      targetAnim.habitTimer = 3.5;
      if (zone === "belly" && targetCat.affection < 55) {
        targetAnim.moodOverride = "grumpy";
        targetAnim.moodOverrideTimer = 2.2;
        playMeow(0.75);
        spawnCatParticles(targetAnim, "anger", 3);
      } else {
        targetAnim.moodOverride = "purring";
        targetAnim.moodOverrideTimer = 2.8;
        playPurr();
        spawnCatParticles(targetAnim, "heart", 4);
      }
    } else if (action === "feed") {
      const fx = 0.2 + Math.random() * 0.6;
      sharedProps.fish = { x: fx, y: -140, vy: 0, eaten: false };
      for (const c of hereCats) {
        const a = catAnims.get(c.id);
        if (a && a.presence === "here") {
          a.habit = "sit";
          a.targetX = fx;
        }
      }
    } else if (action === "play" || action === "wave") {
      for (const c of hereCats) {
        const a = catAnims.get(c.id);
        if (a && a.presence === "here") {
          a.vy = -210;
          a.moodOverride = "playful";
          a.moodOverrideTimer = 2.4;
          spawnCatParticles(a, "spark", 4);
        }
      }
      playJumpSound();
      playMeow(1.16);
    } else if (action === "nap") {
      for (const c of hereCats) {
        const a = catAnims.get(c.id);
        if (a && a.presence === "here") {
          a.moodOverride = "sleepy";
          a.moodOverrideTimer = 8.0;
        }
      }
    }
  }

  function interact(action, zone = "head", catId) {
    ensureAudio();
    const hereCats = getCatsOnThisDevice();
    if (hereCats.length === 0) {
      summonCat("interact");
      return;
    }
    const sent = sendWS({ type: "interact", action, zone, catId });
    if (!sent) {
      const c = getMyCat();
      if (c) {
        if (action === "pet") { c.affection = Math.min(100, c.affection + 4); c.xp = (c.xp || 0) + 4; }
        if (action === "feed") { c.hunger = Math.max(0, c.hunger - 25); c.xp = (c.xp || 0) + 10; }
        if (action === "play" || action === "wave") { c.xp = (c.xp || 0) + 6; }
        if (action === "nap") { c.xp = (c.xp || 0) + 3; }
        hydrateCatAge(c);
        localStorage.setItem("cybercat_local_xp", String(c.xp || 0));
      }
      syncUI();
      handleLocalReaction(action, zone, catId || myCatId);
    }
  }

  function setupAutoRoam() {
    clearInterval(autoRoamTimer);
    autoRoamTimer = setInterval(() => {
      if (!roomState.autoRoam || draggingCatId || sharedProps.laser.active) return;
      const others = getOtherDevices();
      if (others.length === 0) return;

      const candidates = getCatsOnThisDevice().filter((c) => {
        const a = catAnims.get(c.id);
        return a && a.presence === "here";
      });
      if (candidates.length === 0) return;

      if (Math.random() < 0.45) {
        const chosen = candidates[Math.floor(Math.random() * candidates.length)];
        const target = others[Math.floor(Math.random() * others.length)];
        const exitEdge = target.kind === "mobile" ? "right" : "left";
        triggerTransfer(chosen.id, target.id, exitEdge, "auto");
      }
    }, 18000);
  }

  // -----------------------------
  // 5. Balanced Top HUD & Streamlined Menu Sync
  // -----------------------------
  let lastKnownMyStage = 0;

  function hydrateCatAge(cat) {
    if (!cat) return;
    if (cat.ownerDeviceId === deviceId && typeof cat.bornAt === "number" && cat.bornAt > 0) {
      localStorage.setItem("cybercat_born_at", String(cat.bornAt));
    }
    const g = calcGrowthFromBornAt(cat.bornAt || localBornAt);
    cat.ageDays = typeof cat.ageDays === "number" && cat.ageDays >= 1 ? cat.ageDays : g.ageDays;
    cat.growthScale = typeof cat.growthScale === "number" && cat.growthScale > 0 ? cat.growthScale : g.growthScale;
    cat.level = typeof cat.level === "number" && cat.level >= 1 ? cat.level : g.stage;
  }

  function checkStageMilestoneToast(cat) {
    if (!cat) return;
    hydrateCatAge(cat);
    const stg = cat.level || 1;
    if (lastKnownMyStage > 0 && stg > lastKnownMyStage) {
      playCleanSparkle();
      if (stg === 2) showToast(t("levelUp2"), 3600);
      else if (stg === 3) showToast(t("levelUp3"), 3600);
      else if (stg >= 4) showToast(t("levelUp4"), 4000);
    }
    lastKnownMyStage = stg;
  }

  function syncUI() {
    const awayOverlay = document.getElementById("awayOverlay");
    const myCat = getMyCat();
    const hereCats = getCatsOnThisDevice();

    if (myCat) {
      checkStageMilestoneToast(myCat);
      document.getElementById("inputCatName").value = myCat.name;
      document.getElementById("barEnergy").style.width = `${myCat.energy}%`;
      document.getElementById("barFullness").style.width = `${100 - myCat.hunger}%`;
      document.getElementById("barAffection").style.width = `${myCat.affection}%`;
      const ageEl = document.getElementById("ageBadge");
      if (ageEl) ageEl.textContent = t("ageBadge", { d: myCat.ageDays || 1 });
    }
    document.getElementById("btnAutoRoam").classList.toggle("active", Boolean(roomState.autoRoam));

    // Update count pill in-place (zero DOM teardown/allocation on every WS message)
    const pillsEl = document.getElementById("devicePills");
    let countPill = pillsEl.firstElementChild;
    if (!countPill) {
      countPill = document.createElement("button");
      countPill.className = "device-pill";
      countPill.type = "button";
      countPill.onclick = () => {
        document.getElementById("roomModal").classList.remove("hidden");
      };
      pillsEl.appendChild(countPill);
    }
    const totalPeople = Math.max(1, roomState.devices.length);
    countPill.textContent =
      hereCats.length > 0
        ? t("countPill", { people: totalPeople, cats: hereCats.length })
        : t("countPillSolo", { people: totalPeople });

    const btnGyro = document.getElementById("btnGyro");
    if (btnGyro) btnGyro.classList.toggle("active", phonePhysics.enabled);

    const titleName = myCat ? myCat.name : t("defaultCatName");
    document.getElementById("catNameDisplay").textContent =
      hereCats.length > 1 ? t("guestsBadge", { name: titleName, n: hereCats.length - 1 }) : titleName;
    document.getElementById("personalityTag").textContent = translatePersonality(myCat ? myCat.personality : "好奇探索型");

    if (hereCats.length === 0) {
      awayOverlay.classList.remove("hidden");
      const host = myCat ? roomState.devices.find((d) => d.id === myCat.hostDeviceId) : null;
      const hostName = host ? `${host.kind === "mobile" ? "📱" : "💻"} ${host.label}` : t("friendDevice");
      document.getElementById("awayTitle").textContent = t("awayTitleTo", { cat: titleName, host: hostName });
    } else {
      awayOverlay.classList.add("hidden");
    }
  }

  // -----------------------------
  // 6. Canvas & 240x240 Miniature Cube Layout
  // -----------------------------
  const canvas = document.getElementById("stage");
  const ctx = canvas.getContext("2d");
  let W = window.innerWidth;
  let H = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let cachedCubeBox = null;

  function computeCubeBox() {
    if (view.prismMode) {
      // Physical calibration: ~68mm smartphone width (iPhone 15/16/17 Pro) -> ~5.9 CSS px/mm!
      // Deduct 1.5mm optical bevel margin so the neon cat never clips on the glass cube edge.
      const pxPerMm = isMobile ? Math.min(W, H) / 68 : 4.2;
      const effectiveMm = Math.max(16, view.prismMm - 1.5);
      const maxAllow = Math.min(W - 12, H - 40);
      const boxSize = Math.max(88, Math.min(maxAllow, Math.round(effectiveMm * pxPerMm)));
      const baseTop = isMobile
        ? Math.floor(H - boxSize - 76 + view.prismOffsetY)
        : Math.floor((H - boxSize) / 2 + view.prismOffsetY);
      const clampedTop = Math.max(16, Math.min(H - boxSize - 16, baseTop));
      cachedCubeBox = {
        left: Math.floor((W - boxSize) / 2),
        top: clampedTop,
        width: boxSize,
        height: boxSize,
      };
      return cachedCubeBox;
    }
    const maxW = W - 36;
    const maxH = H - 220;
    const size = Math.max(240, Math.min(480, Math.floor(Math.min(maxW, maxH))));
    cachedCubeBox = {
      left: Math.floor((W - size) / 2),
      top: Math.floor(88 + (maxH - size) / 2),
      width: size,
      height: size,
    };
    return cachedCubeBox;
  }

  function getCubeBox() {
    return cachedCubeBox || computeCubeBox();
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    computeCubeBox();
  }
  window.addEventListener("resize", resize);
  resize();

  function pickNextHabit(catAnim) {
    // High chance to poop shortly after digesting a fish treat!
    if (catAnim && catAnim.digestTimer <= 0 && catAnim.digestPending) {
      catAnim.digestPending = false;
      return { name: "poop_squat", dur: 2.5, toastKey: null };
    }
    const r = Math.random();
    if (r < 0.16) return { name: "sit", dur: 3.0 + Math.random() * 2.5 };
    if (r < 0.28) return { name: "loaf", dur: 3.6 + Math.random() * 3.0 };
    if (r < 0.40) return { name: "groom", dur: 2.8 + Math.random() * 1.8 };
    if (r < 0.50) return { name: "stretch", dur: 2.2 + Math.random() * 1.0 };
    if (r < 0.60) return { name: "yawn", dur: 2.1, toastKey: "habitYawn" };
    if (r < 0.70) return { name: "knead", dur: 3.4, toastKey: "habitKnead" };
    if (r < 0.79) return { name: "scratch", dur: 2.4, toastKey: "habitScratch" };
    if (r < 0.87) return { name: "wiggle", dur: 1.8, toastKey: "habitPounce" };
    if (r < 0.94) return { name: "zoomies", dur: 3.0, toastKey: "habitZoomies" };
    return { name: "poop_squat", dur: 2.5, toastKey: null };
  }

  // -----------------------------
  // 7. Smooth 30fps Paced Loop (Cuts Mobile CPU/GPU Load 50% + Auto-Pauses In Background!)
  // -----------------------------
  let lastTime = performance.now();
  let lastRenderAt = 0;
  const FRAME_INTERVAL_MS = 32; // ~30fps: ideal for retro 240x240 pixel art, prevents iPhone thermal throttling!
  let rafId = 0;

  function scheduleLoop() {
    if (rafId || document.visibilityState === "hidden") return;
    lastTime = performance.now();
    lastRenderAt = 0;
    rafId = requestAnimationFrame(loop);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else {
      scheduleLoop();
    }
  });

  function loop(now) {
    rafId = 0;
    if (document.visibilityState === "hidden") return;
    rafId = requestAnimationFrame(loop);
    if (now - lastRenderAt < FRAME_INTERVAL_MS) return;
    lastRenderAt = now;
    try {
      const dt = Math.min(0.06, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const tSec = now / 1000;

      if (sharedProps.laser.active) {
        sharedProps.laser.timeout -= dt;
        if (sharedProps.laser.timeout <= 0 && !view.laserActive) {
          sharedProps.laser.active = false;
        }
      }

      if (sharedProps.fish && !sharedProps.fish.eaten) {
        sharedProps.fish.vy += 720 * dt;
        sharedProps.fish.y += sharedProps.fish.vy * dt;
        if (sharedProps.fish.y >= 0) {
          sharedProps.fish.y = 0;
          sharedProps.fish.vy = 0;
        }
      }

      // Smooth phone tilt gravity + slide unscooped pixel poops with gravity!
      const targetG = phonePhysics.enabled ? phonePhysics.targetGravityX : 0;
      phonePhysics.gravityX += (targetG - phonePhysics.gravityX) * Math.min(1, dt * 9);
      const steepTilt = phonePhysics.enabled && Math.abs(phonePhysics.gravityX) > 0.36;

      for (let i = sharedProps.poops.length - 1; i >= 0; i--) {
        const p = sharedProps.poops[i];
        p.age += dt;
        if (p.age > 32) {
          sharedProps.poops.splice(i, 1);
          continue;
        }
        if (steepTilt) {
          p.vx += phonePhysics.gravityX * 2.2 * dt;
        } else {
          p.vx *= Math.pow(0.08, dt);
        }
        p.x += p.vx * dt;
        if (p.x < 0.08) { p.x = 0.08; p.vx = Math.abs(p.vx) * 0.25; }
        if (p.x > 0.92) { p.x = 0.92; p.vx = -Math.abs(p.vx) * 0.25; }
      }

      // Rare Mysterious Visitors + Inner-Glass Fog / Pawprints buildup
      if (sharedProps.visitor) {
        const v = sharedProps.visitor;
        v.timer -= dt;
        if (v.type === "ufo") {
          const targetAnim = v.targetCatId ? catAnims.get(v.targetCatId) : null;
          if (v.timer > 2.2 && targetAnim && targetAnim.presence === "here") {
            const dx = targetAnim.x - v.x;
            v.x += Math.sign(dx) * Math.min(Math.abs(dx), 0.36 * dt);
            v.beaming = Math.abs(dx) < 0.05;
            if (v.beaming) {
              // Gently levitate the bewildered cat inside the tractor beam!
              targetAnim.y = Math.max(-28, targetAnim.y - 36 * dt);
              targetAnim.vy = 0;
              targetAnim.tumbleTimer = 0.25;
            }
          } else {
            v.beaming = false;
            v.x += 0.62 * dt;
          }
          if (v.timer <= 0 || v.x > 1.25) {
            sharedProps.visitor = null;
            visitorCooldown = 26 + Math.random() * 20;
          }
        } else if (v.type === "mouse") {
          v.x += v.vx * dt;
          if (v.x < -0.15 || v.x > 1.15 || v.timer <= 0) {
            sharedProps.visitor = null;
            visitorCooldown = 24 + Math.random() * 20;
          }
        } else if (v.type === "firefly_swarm") {
          v.x = 0.5 + 0.34 * Math.sin(tSec * 0.75 + v.phase);
          if (v.timer <= 0) {
            sharedProps.visitor = null;
            visitorCooldown = 24 + Math.random() * 20;
          }
        }
      } else {
        visitorCooldown -= dt;
        const hereCatsNow = getCatsOnThisDevice();
        if (
          visitorCooldown <= 0 &&
          hereCatsNow.length > 0 &&
          !sharedProps.laser.active &&
          !draggingCatId &&
          !steepTilt
        ) {
          const r = Math.random();
          if (r < 0.34) {
            sharedProps.visitor = {
              type: "ufo",
              x: -0.12,
              vx: 0.36,
              timer: 7.5,
              beaming: false,
              targetCatId: hereCatsNow[0].id,
            };
            playJumpSound();
            showToast(t("visitorUfo"), 2600);
          } else if (r < 0.68) {
            const fromLeft = Math.random() > 0.5;
            sharedProps.visitor = {
              type: "mouse",
              x: fromLeft ? -0.08 : 1.08,
              vx: fromLeft ? 0.34 : -0.34,
              timer: 6.0,
            };
            showToast(t("visitorMouse"), 2200);
          } else {
            sharedProps.visitor = {
              type: "firefly_swarm",
              x: 0.5,
              vx: 0,
              phase: Math.random() * 6,
              timer: 7.5,
            };
            showToast(t("visitorFireflies"), 2200);
          }
        }
      }

      // Gradually condense tiny pixel fog & pawprints on glass (paused in Prism Mode!)
      if (!view.prismMode && sharedProps.smudges.length < 5) {
        const rateMul = view.themeIdx === 1 ? 1.45 : 1.0; // Slightly faster condensation in Cyber Rain!
        smudgeTimer -= dt * rateMul;
        if (smudgeTimer <= 0) {
          smudgeTimer = 28 + Math.random() * 20;
          sharedProps.smudges.push({
            x: 0.14 + Math.random() * 0.72,
            y: 0.16 + Math.random() * 0.62,
            kind: Math.random() < 0.55 ? "paw" : "fog",
            col: Math.random() < 0.5 ? 0 : 1,
            seed: Math.floor(Math.random() * 16),
          });
          if (sharedProps.smudges.length === 2 && now - lastSmudgeToastAt > 45000) {
            lastSmudgeToastAt = now;
            showToast(t("glassFogNotice"), 2400);
          }
        }
      }

      if (socialCooldown > 0) socialCooldown -= dt;
      if (sharedProps.social) {
        const soc = sharedProps.social;
        soc.timer -= dt;
        const aCat = catAnims.get(soc.aId);
        const bCat = catAnims.get(soc.bId);
        if (
          soc.timer <= 0 ||
          !aCat || !bCat ||
          aCat.presence !== "here" || bCat.presence !== "here" ||
          draggingCatId || sharedProps.laser.active || (sharedProps.fish && !sharedProps.fish.eaten)
        ) {
          sharedProps.social = null;
          socialCooldown = 5.5;
        } else {
          soc.x = (aCat.x + bCat.x) * 0.5;
        }
      }

      const presentRenderList = [];
      const activeHereAnims = [];

      for (const catMeta of roomState.cats) {
        const a = catAnims.get(catMeta.id);
        if (!a || a.presence === "away") continue;

        a.blinkTimer -= dt;
        if (a.blinkTimer <= 0) {
          a.isBlinking = !a.isBlinking;
          a.blinkTimer = a.isBlinking ? 0.14 : 2.0 + Math.random() * 3.4;
        }
        if (a.moodOverrideTimer > 0) {
          a.moodOverrideTimer -= dt;
          if (a.moodOverrideTimer <= 0) a.moodOverride = null;
        }
        if (a.tumbleTimer > 0) a.tumbleTimer = Math.max(0, a.tumbleTimer - dt);
        if (a.digestTimer > 0) a.digestTimer = Math.max(0, a.digestTimer - dt);

        const curMood = a.moodOverride || catMeta.mood;
        let socialPose = null;

        if (a.y < 0 || a.vy !== 0) {
          a.vy += 860 * dt;
          a.y += a.vy * dt;
          if (a.y >= 0) {
            a.y = 0;
            a.vy = 0;
          }
        }

        if (a.presence === "exiting") {
          const dir = a.pendingExitEdge === "right" ? 1 : -1;
          a.vx = dir * 1.45;
          a.x += a.vx * dt;
          a.walkPhase += dt * 20;
          if (Math.random() < 0.35) spawnCatParticles(a, "spark", 1);
          if (a.x > 1.24 || a.x < -0.24) {
            a.presence = "away";
            a.vx = 0;
            syncUI();
            continue;
          }
        } else if (a.presence === "entering") {
          const dx = a.targetX - a.x;
          a.vx = Math.sign(dx) * 0.92;
          a.x += a.vx * dt;
          a.walkPhase += dt * 16;
          if (Math.abs(dx) < 0.04) {
            a.x = a.targetX;
            a.vx = 0;
            a.presence = "here";
            spawnCatParticles(a, "spark", 3);
          }
        } else if (a.presence === "here" && draggingCatId !== a.id) {
          // Real phone-tilt gravity: when phone is laid sideways, cats lose balance & tumble to the lower wall!
          if (steepTilt) {
            sharedProps.social = null;
            const justStartedTumble = a.tumbleTimer <= 0;
            a.tumbleTimer = 0.55;
            a.habit = "sit";
            const gX = Number.isFinite(phonePhysics.gravityX) ? phonePhysics.gravityX : 0;
            a.vx = Math.max(-1.8, Math.min(1.8, (Number.isFinite(a.vx) ? a.vx : 0) + gX * 3.4 * dt));
            a.x = (Number.isFinite(a.x) ? a.x : 0.5) + a.vx * dt;
            a.facing = gX >= 0 ? 1 : -1;
            a.targetX = Math.max(0.11, Math.min(0.89, a.x));

            if (justStartedTumble && now - phonePhysics.lastTumbleToastAt > 4000) {
              phonePhysics.lastTumbleToastAt = now;
              playMeow(1.32);
              showToast(t("tiltTumble"), 1800);
            }

            if (a.x < 0.11) {
              a.x = 0.11;
              if (a.vx < -0.35) {
                a.vx = -a.vx * 0.32;
                a.vy = -115;
                spawnCatParticles(a, "spark", 2);
              } else {
                a.vx = 0;
              }
            } else if (a.x > 0.89) {
              a.x = 0.89;
              if (a.vx > 0.35) {
                a.vx = -a.vx * 0.32;
                a.vy = -115;
                spawnCatParticles(a, "spark", 2);
              } else {
                a.vx = 0;
              }
            }
            activeHereAnims.push(a);
          } else {
            const soc = sharedProps.social;
            const inSocial = soc && (soc.aId === a.id || soc.bId === a.id);

            if (inSocial) {
              const partner = catAnims.get(soc.aId === a.id ? soc.bId : soc.aId);
              const isFirst = soc.aId === a.id;
              if (soc.type === "chase") {
                const chaseTarget = isFirst
                  ? 0.5 + 0.34 * Math.sin(tSec * 1.9)
                  : partner ? partner.x - Math.sign(partner.vx || 1) * 0.14 : 0.5;
                const dx = chaseTarget - a.x;
                a.vx = Math.sign(dx) * 0.38;
                a.facing = dx >= 0 ? 1 : -1;
                a.x = Math.max(0.1, Math.min(0.9, a.x + a.vx * dt));
                a.walkPhase += dt * 18;
                socialPose = "walk";
              } else {
                a.vx = 0;
                if (partner) {
                  if (soc.type === "sniff_butt" && isFirst) {
                    // Cat A turns away while Cat B politely sniffs behind!
                    a.facing = partner.x >= a.x ? -1 : 1;
                  } else {
                    a.facing = partner.x >= a.x ? 1 : -1;
                  }
                }
                if (soc.type === "fight") socialPose = "fight";
                else if (soc.type === "sunbathe") socialPose = "sunbathe";
                else if (soc.type === "cuddle") socialPose = "sleep";
                else if (soc.type === "groom") socialPose = isFirst ? "groom" : "purr";
                else if (soc.type === "boop") socialPose = "boop";
                else if (soc.type === "gift") socialPose = isFirst ? "sit" : "purr";
                else if (soc.type === "stare") socialPose = "sit";
                else if (soc.type === "sync_dance") socialPose = "dance";
                else if (soc.type === "sniff_butt") socialPose = isFirst ? "stretch" : "wiggle";
              }
            } else if (curMood !== "sleepy") {
              if (sharedProps.laser.active) {
                a.habit = "sit";
                a.targetX = Math.max(0.1, Math.min(0.9, sharedProps.laser.x));
              } else if (sharedProps.visitor && sharedProps.visitor.type === "mouse") {
                a.habit = "sit";
                a.targetX = Math.max(0.08, Math.min(0.92, sharedProps.visitor.x));
                if (Math.abs(a.x - sharedProps.visitor.x) < 0.065) {
                  sharedProps.visitor = null;
                  visitorCooldown = 26 + Math.random() * 18;
                  a.vy = -175;
                  playCleanSparkle();
                  spawnCatParticles(a, "spark", 4);
                  showToast(t("visitorMouseCatch"), 2200);
                }
              } else if (sharedProps.fish && !sharedProps.fish.eaten) {
                a.habit = "sit";
                a.targetX = sharedProps.fish.x;
                if (Math.abs(a.x - sharedProps.fish.x) < 0.06 && sharedProps.fish.y >= -6) {
                  sharedProps.fish.eaten = true;
                  playCrunch();
                  spawnCatParticles(a, "heart", 4);
                  // Realistic digestion timer: ~10-16s after eating, cat feels nature's call!
                  a.digestTimer = 10 + Math.random() * 6;
                  a.digestPending = true;
                }
              } else if (a.habit === "zoomies") {
                // 3 AM Zoomies: frantic back-and-forth sprinting + random mid-air hops!
                a.habitTimer -= dt;
                if (Math.abs(a.targetX - a.x) < 0.08) {
                  a.targetX = a.x < 0.5 ? 0.86 : 0.14;
                  if (a.y === 0 && Math.random() < 0.65) {
                    a.vy = -185;
                    playJumpSound();
                  }
                }
                const dir = Math.sign(a.targetX - a.x) || 1;
                a.vx = dir * 0.72;
                a.facing = dir;
                a.x = Math.max(0.08, Math.min(0.92, a.x + a.vx * dt));
                a.walkPhase += dt * 32;
                if (a.habitTimer <= 0) {
                  a.habit = "sit";
                  a.habitTimer = 3.0;
                  a.vx = 0;
                }
              } else if (a.habit === "poop_squat") {
                // Phase 1: Squat & strain -> plop pixel poop behind tail -> Phase 2: Bury litter!
                a.vx = 0;
                a.habitTimer -= dt;
                if (a.habitTimer <= 0) {
                  const poopX = Math.max(0.1, Math.min(0.9, a.x - a.facing * 0.065));
                  sharedProps.poops.push({ x: poopX, vx: 0, age: 0 });
                  if (sharedProps.poops.length > 3) sharedProps.poops.shift();
                  playPlop();
                  showToast(t("habitPoop"), 2800);
                  // Turn around toward the poop to frantically bury invisible litter!
                  a.facing = -a.facing;
                  a.habit = "poop_bury";
                  a.habitTimer = 2.0;
                }
              } else if (a.habit === "poop_bury") {
                a.vx = 0;
                a.habitTimer -= dt;
                if (a.habitTimer <= 0) {
                  // Joyful post-poop hop & zoom away!
                  a.habit = "sit";
                  a.habitTimer = 3.5;
                  a.vy = -165;
                  a.targetX = a.x < 0.5 ? 0.78 : 0.22;
                  playMeow(1.18);
                }
              } else if (a.habit === "wiggle") {
                // Hunter butt-wiggle -> dramatic leap pounce at the butterfly!
                a.vx = 0;
                a.habitTimer -= dt;
                if (a.habitTimer <= 0) {
                  a.habit = "sit";
                  a.habitTimer = 3.2;
                  a.vy = -240;
                  a.targetX = Math.max(0.14, Math.min(0.86, a.x + a.facing * 0.28));
                  playJumpSound();
                  spawnCatParticles(a, "spark", 3);
                }
              } else {
                a.wanderTimer -= dt;
                if (a.wanderTimer <= 0) {
                  a.wanderTimer = 3.5 + Math.random() * 5.0;
                  if (Math.random() < 0.6) {
                    a.targetX = 0.14 + Math.random() * 0.72;
                  }
                }
              }

              if (a.habit !== "zoomies" && a.habit !== "poop_squat" && a.habit !== "poop_bury" && a.habit !== "wiggle") {
                const dx = a.targetX - a.x;
                if (Math.abs(dx) > 0.015) {
                  const chasing = sharedProps.laser.active || (sharedProps.fish && !sharedProps.fish.eaten);
                  const speed = chasing ? 0.5 : 0.18;
                  a.vx = Math.sign(dx) * speed;
                  a.facing = dx >= 0 ? 1 : -1;
                  a.x += a.vx * dt;
                  a.walkPhase += dt * (speed * 42);
                } else {
                  a.vx = 0;
                  a.habitTimer -= dt;
                  if (a.habitTimer <= 0 && !sharedProps.laser.active) {
                    const next = pickNextHabit(a);
                    a.habit = next.name;
                    a.habitTimer = next.dur;
                    if (next.name === "zoomies") {
                      a.targetX = a.x < 0.5 ? 0.86 : 0.14;
                    }
                    if (next.toastKey && a.id === myCatId) {
                      showToast(t(next.toastKey), 1800);
                    }
                    if (next.name === "knead") spawnCatParticles(a, "heart", 2);
                  }
                }
              }
            } else {
              a.vx = 0;
            }
            activeHereAnims.push(a);
          }
        }

        const liveGrowth = calcGrowthFromBornAt(catMeta.bornAt || localBornAt);
        presentRenderList.push({
          id: a.id,
          colorIdx: catMeta.colorIdx,
          country: catMeta.country || "",
          level: catMeta.level || liveGrowth.stage,
          growthScale: catMeta.growthScale || liveGrowth.growthScale,
          customSprite: catMeta.customSprite || null,
          presence: a.presence,
          x: a.x,
          y: a.y,
          vx: a.vx,
          facing: a.facing,
          walkPhase: a.walkPhase,
          habit: a.habit,
          tumbleTimer: a.tumbleTimer,
          socialPose,
          mood: curMood,
          isBlinking: a.isBlinking,
        });
      }

      if (activeHereAnims.length > 1) {
        for (let i = 0; i < activeHereAnims.length; i++) {
          for (let j = i + 1; j < activeHereAnims.length; j++) {
            const a = activeHereAnims[i];
            const b = activeHereAnims[j];
            const gap = a.x - b.x;
            const absGap = Math.abs(gap);

            if (
              !sharedProps.social &&
              socialCooldown <= 0 &&
              absGap < 0.19 &&
              !sharedProps.laser.active &&
              (!sharedProps.fish || sharedProps.fish.eaten)
            ) {
              const pick = SOCIAL_TYPES[Math.floor(Math.random() * SOCIAL_TYPES.length)];
              sharedProps.social = {
                type: pick.type,
                aId: a.id,
                bId: b.id,
                x: (a.x + b.x) * 0.5,
                timer: pick.dur,
              };
              if (pick.type === "fight") playMeow(1.25);
              else if (pick.type === "groom" || pick.type === "boop") playPurr();
              showToast(t(pick.msgKey), 2200);
            }

            const minSpace = sharedProps.social && sharedProps.social.type === "cuddle" ? 0.12 : 0.16;
            if (absGap < minSpace) {
              const push = (gap >= 0 ? 1 : -1) * 0.14 * dt;
              a.x = Math.max(0.08, Math.min(0.92, a.x + push));
              b.x = Math.max(0.08, Math.min(0.92, b.x - push));
            }
          }
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      try {
        if (view.mirrorX) {
          ctx.translate(W, 0);
          ctx.scale(-1, 1);
        }

        const cubeBox = getCubeBox();
        if (pixelCat) {
          pixelCat.render(
            ctx,
            cubeBox,
            presentRenderList,
            sharedProps,
            dt,
            tSec,
            view.prismMode,
            view.prismMode && view.prismCalibVisible
          );
        }
      } finally {
        ctx.restore();
      }
    } catch (err) {
      console.error("[CyberCat render error]", err);
    }
  }
  scheduleLoop();

  // -----------------------------
  // 8. Pointer / Touch / Multi-Cat Drag-to-Visit
  // -----------------------------
  function hitTestAnyCat(clientX, clientY) {
    const x = view.mirrorX ? W - clientX : clientX;
    const box = getCubeBox();
    const scale = box.width / 240;

    for (const c of getCatsOnThisDevice()) {
      const a = catAnims.get(c.id);
      if (!a || a.presence !== "here") continue;
      const cx = box.left + ((24 + a.x * 192) / 240) * box.width;
      const cy = box.top + ((228 + a.y * 0.42) / 240) * box.height;
      const dx = (x - cx) / scale;
      const dy = (clientY - cy) / scale;
      if (Math.abs(dx) <= 26 && dy <= 10 && dy >= -36) {
        const zone = dy < -15 ? "head" : "belly";
        return { catId: c.id, zone };
      }
    }
    return null;
  }

  function getCubeNormCoords(clientX, clientY) {
    const x = view.mirrorX ? W - clientX : clientX;
    const box = getCubeBox();
    return {
      nx: Math.max(0.05, Math.min(0.95, (x - box.left) / box.width)),
      ny: Math.max(0.05, Math.min(0.95, (clientY - box.top) / box.height)),
    };
  }

  function hitTestPoop(clientX, clientY) {
    if (sharedProps.poops.length === 0) return -1;
    const x = view.mirrorX ? W - clientX : clientX;
    const box = getCubeBox();
    const scale = box.width / 240;
    for (let i = sharedProps.poops.length - 1; i >= 0; i--) {
      const p = sharedProps.poops[i];
      const px = box.left + ((24 + p.x * 192) / 240) * box.width;
      const py = box.top + (226 / 240) * box.height;
      if (Math.abs(x - px) / scale <= 18 && Math.abs(clientY - py) / scale <= 18) {
        return i;
      }
    }
    return -1;
  }

  function hitTestVisitor(clientX, clientY) {
    const v = sharedProps.visitor;
    if (!v) return false;
    const x = view.mirrorX ? W - clientX : clientX;
    const box = getCubeBox();
    const scale = box.width / 240;
    const vx = box.left + ((24 + v.x * 192) / 240) * box.width;
    const vy240 = v.type === "ufo" ? 44 : v.type === "mouse" ? 225 : 115;
    const vy = box.top + (vy240 / 240) * box.height;
    return Math.abs(x - vx) / scale <= 28 && Math.abs(clientY - vy) / scale <= 28;
  }

  function wipeSmudgeAt(clientX, clientY) {
    if (view.prismMode || sharedProps.smudges.length === 0) return false;
    const x = view.mirrorX ? W - clientX : clientX;
    const box = getCubeBox();
    const scale = box.width / 240;
    let wiped = false;
    for (let i = sharedProps.smudges.length - 1; i >= 0; i--) {
      const sm = sharedProps.smudges[i];
      const sx = box.left + ((24 + sm.x * 192) / 240) * box.width;
      const sy = box.top + ((32 + sm.y * 176) / 240) * box.height;
      if (Math.abs(x - sx) / scale <= 22 && Math.abs(clientY - sy) / scale <= 22) {
        sharedProps.smudges.splice(i, 1);
        wiped = true;
        playWipeSqueak();
        if (pixelCat) {
          pixelCat.spawnPixelParticles((24 + sm.x * 192) / 240, (32 + sm.y * 176) / 240, "spark", 3);
        }
      }
    }
    if (wiped && sharedProps.smudges.length === 0) {
      playCleanSparkle();
      interact("pet", "head");
      showToast(t("glassCleanDone"), 2000);
    }
    return wiped;
  }

  let wipingGlass = false;

  canvas.addEventListener("pointerdown", (e) => {
    ensureAudio();

    // Tap a rare mysterious visitor (UFO / Mouse / Firefly Swarm)!
    if (hitTestVisitor(e.clientX, e.clientY)) {
      const v = sharedProps.visitor;
      sharedProps.visitor = null;
      visitorCooldown = 26 + Math.random() * 18;
      playCleanSparkle();
      if (pixelCat) {
        const vyNorm = v.type === "ufo" ? 0.2 : v.type === "mouse" ? 0.92 : 0.48;
        pixelCat.spawnPixelParticles((24 + v.x * 192) / 240, vyNorm, "spark", 4);
      }
      if (v.type === "ufo") showToast(t("visitorUfoShoo"), 2000);
      else if (v.type === "mouse") showToast(t("visitorMouseCatch"), 2000);
      else showToast(t("visitorFirefliesTap"), 1800);
      interact("play", "head");
      return;
    }

    // Tap a steaming pixel poop to scoop it clean!
    const poopIdx = hitTestPoop(e.clientX, e.clientY);
    if (poopIdx >= 0) {
      const p = sharedProps.poops.splice(poopIdx, 1)[0];
      playCleanSparkle();
      if (pixelCat) {
        pixelCat.spawnPixelParticles((24 + p.x * 192) / 240, 218 / 240, "spark", 4);
      }
      interact("pet", "head");
      showToast(t("habitPoopScoop"), 1800);
      return;
    }

    // Wipe condensation fog / pawprints on the inner glass!
    if (wipeSmudgeAt(e.clientX, e.clientY)) {
      wipingGlass = true;
      return;
    }

    const hit = hitTestAnyCat(e.clientX, e.clientY);
    pointerMoved = false;
    if (hit && !view.laserActive) {
      draggingCatId = hit.catId;
      pointerDownZone = hit.zone;
      dragStartX = e.clientX;
      dragLastX = e.clientX;
      dragVelocityX = 0;
    } else if (getCatsOnThisDevice().length > 0) {
      wipingGlass = sharedProps.smudges.length > 0;
      const { nx, ny } = getCubeNormCoords(e.clientX, e.clientY);
      sharedProps.laser.active = true;
      sharedProps.laser.x = nx;
      sharedProps.laser.y = ny;
      sharedProps.laser.timeout = 2.6;
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (wipingGlass) {
      wipeSmudgeAt(e.clientX, e.clientY);
    }

    if (view.laserActive && getCatsOnThisDevice().length > 0) {
      const { nx, ny } = getCubeNormCoords(e.clientX, e.clientY);
      sharedProps.laser.active = true;
      sharedProps.laser.x = nx;
      sharedProps.laser.y = ny;
      sharedProps.laser.timeout = 4.0;
    }

    if (draggingCatId) {
      const a = catAnims.get(draggingCatId);
      if (!a) return;
      const deltaX = e.clientX - dragLastX;
      dragVelocityX = deltaX;
      dragLastX = e.clientX;
      if (Math.abs(e.clientX - dragStartX) > 10) pointerMoved = true;

      const box = getCubeBox();
      const dirMul = view.mirrorX ? -1 : 1;
      a.x = Math.max(-0.08, Math.min(1.08, a.x + (deltaX * dirMul) / box.width));
      a.targetX = a.x;
    }
  });

  function onPointerEnd() {
    wipingGlass = false;
    if (!draggingCatId) return;
    const catId = draggingCatId;
    const a = catAnims.get(catId);
    draggingCatId = null;
    if (!a) return;

    const others = getOtherDevices();
    const nearEdge = a.x < 0.08 || a.x > 0.92;
    const fastFlick = Math.abs(dragVelocityX) > 15;

    if (others.length > 0 && (nearEdge || (pointerMoved && fastFlick))) {
      const exitEdge = a.x >= 0.5 ? "right" : "left";
      const target = others[0];
      triggerTransfer(catId, target.id, exitEdge, "flick");
    } else if (!pointerMoved && pointerDownZone) {
      interact("pet", pointerDownZone, catId);
    } else {
      a.x = Math.max(0.12, Math.min(0.88, a.x));
      a.targetX = a.x;
      if (pointerDownZone) interact("pet", pointerDownZone, catId);
    }
    pointerDownZone = null;
  }

  canvas.addEventListener("pointerup", onPointerEnd);
  canvas.addEventListener("pointercancel", onPointerEnd);

  // -----------------------------
  // 9. Upgraded Local Front-Camera Air-Gesture (Low-Light Adaptive + Live Meter)
  // -----------------------------
  let camStream = null;
  let camTimer = null;
  let prevLuma = null;
  let prevMeanLuma = 0;
  let prevCentroidX = null;
  let airWarmupFrames = 0;
  let airHoverStreak = 0;
  let lastAirTrigger = 0;

  function stopAirPet(silent = false) {
    const btn = document.getElementById("btnAirPet");
    view.airPetOn = false;
    btn.classList.remove("active");
    clearInterval(camTimer);
    camTimer = null;
    if (camStream) camStream.getTracks().forEach((tr) => tr.stop());
    camStream = null;
    prevLuma = null;
    prevCentroidX = null;
    airWarmupFrames = 0;
    airHoverStreak = 0;
    const meter = document.getElementById("airMeterFill");
    if (meter) meter.style.width = "0%";
    updateSensorBarVisibility();
    if (!silent) showToast(t("airOff"));
  }

  async function toggleAirPet() {
    if (view.airPetOn) {
      stopAirPet(false);
      return;
    }

    if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast(t("airHttps"), 2800);
      return;
    }

    const btn = document.getElementById("btnAirPet");
    try {
      camStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "user" },
          width: { ideal: 160 },
          height: { ideal: 120 },
        },
        audio: false,
      });
      const video = document.getElementById("camVideo");
      video.srcObject = camStream;
      await video.play();

      view.airPetOn = true;
      btn.classList.add("active");
      airWarmupFrames = 6; // Skip first ~0.9s while auto-exposure settles
      airHoverStreak = 0;
      prevLuma = null;
      prevCentroidX = null;
      updateSensorBarVisibility();
      closeMenu();
      showToast(t("airOn"), 2800);

      const cCanvas = document.getElementById("camCanvas");
      const cCtx = cCanvas.getContext("2d", { willReadFrequently: true });
      const meterEl = document.getElementById("airMeterFill");
      const cw = 64;
      const ch = 48;
      const sampleCount = (cw * ch) / 4; // Stride 2x2 = 768 samples
      // Pre-allocated double buffers (zero GC allocation per tick!)
      let curBuf = new Float32Array(sampleCount);
      let prevBuf = new Float32Array(sampleCount);
      let hasPrevBuf = false;

      camTimer = setInterval(() => {
        if (!view.airPetOn || document.visibilityState === "hidden" || video.readyState < 2) return;
        cCtx.drawImage(video, 0, 0, cw, ch);
        const rgba = cCtx.getImageData(0, 0, cw, ch).data;

        let sumLuma = 0;
        let idx = 0;
        for (let y = 0; y < ch; y += 2) {
          for (let x = 0; x < cw; x += 2) {
            const p = (y * cw + x) * 4;
            const lum = rgba[p] * 0.299 + rgba[p + 1] * 0.587 + rgba[p + 2] * 0.114;
            curBuf[idx++] = lum;
            sumLuma += lum;
          }
        }
        const curMean = sumLuma / sampleCount;

        // Ignore camera auto-exposure warmup frames
        if (airWarmupFrames > 0) {
          airWarmupFrames--;
          const tmp = prevBuf; prevBuf = curBuf; curBuf = tmp;
          prevMeanLuma = curMean;
          hasPrevBuf = true;
          return;
        }

        if (hasPrevBuf) {
          // Adaptive low-light threshold + mean-brightness compensation (ignores screen/room light flicker!)
          const thresh = Math.max(12, Math.min(26, curMean * 0.22));
          let changed = 0;
          let sumX = 0;
          let k = 0;
          for (let y = 0; y < ch; y += 2) {
            for (let x = 0; x < cw; x += 2) {
              const dLum = Math.abs((curBuf[k] - curMean) - (prevBuf[k] - prevMeanLuma));
              if (dLum > thresh) {
                changed++;
                sumX += x;
              }
              k++;
            }
          }

          const ratio = changed / sampleCount;
          if (meterEl) {
            const pct = Math.min(100, Math.round((ratio / 0.22) * 100));
            meterEl.style.width = `${pct}%`;
          }

          const centroidX = changed > 8 ? sumX / changed : null;
          const sweep = centroidX !== null && prevCentroidX !== null ? Math.abs(centroidX - prevCentroidX) : 0;
          prevCentroidX = centroidX;

          const now = Date.now();
          if (now - lastAirTrigger > 1250) {
            if (ratio > 0.17 || (ratio > 0.08 && sweep > 9)) {
              lastAirTrigger = now;
              airHoverStreak = 0;
              if (getCatsOnThisDevice().length === 0) summonCat("air_wave");
              else interact("wave", "head");
              showToast(t("airWaveToast"), 1200);
            } else if (ratio > 0.045) {
              airHoverStreak++;
              if (airHoverStreak >= 2 && getCatsOnThisDevice().length > 0) {
                lastAirTrigger = now;
                airHoverStreak = 0;
                interact("pet", "head");
                showToast(t("airPetToast"), 1200);
              }
            } else {
              airHoverStreak = 0;
            }
          }
        }

        const tmp = prevBuf; prevBuf = curBuf; curBuf = tmp;
        prevMeanLuma = curMean;
        hasPrevBuf = true;
      }, 140);
    } catch (err) {
      stopAirPet(true);
      showToast(t("airDenied"), 2800);
    }
  }

  // -----------------------------
  // 10. Upgraded Voice Summon (iOS Safari Safe + Interim Instant Match + Zh/En)
  // -----------------------------
  let recognition = null;
  let voiceRestartTimer = null;
  let lastVoiceCmdAt = 0;
  let voiceHeardFlash = null;

  function stopVoice(silent = false) {
    const btn = document.getElementById("btnVoice");
    view.voiceOn = false;
    btn.classList.remove("active");
    clearTimeout(voiceRestartTimer);
    voiceRestartTimer = null;
    if (recognition) {
      try { recognition.onend = null; recognition.onerror = null; recognition.stop(); } catch {}
      recognition = null;
    }
    updateSensorBarVisibility();
    if (!silent) showToast(t("voiceOff"));
  }

  function handleVoiceTranscript(rawText) {
    const text = rawText.trim();
    if (!text) return;
    const lower = text.toLowerCase();

    // Flash what was heard in the live mic pill so user gets immediate feedback
    const vText = document.getElementById("voiceStatusText");
    if (vText) {
      vText.textContent = t("voiceHeard", { text: text.slice(0, 12) });
      clearTimeout(voiceHeardFlash);
      voiceHeardFlash = setTimeout(() => {
        voiceHeardFlash = null;
        if (view.voiceOn && vText) vText.textContent = t("voiceListening");
      }, 1600);
    }

    const now = Date.now();
    if (now - lastVoiceCmdAt < 1400) return;

    const myCat = getMyCat();
    const myCatName = myCat && myCat.name ? myCat.name.toLowerCase() : "";
    const calledByName = myCatName.length >= 2 && lower.includes(myCatName);

    if (calledByName || /过来|回来|咪咪|小猫|过来玩|来这里|回家|come|here|back|kitty|psps|おいで|こっち|戻って|猫|ニャー|이리와|여기|돌아와|고양이|야옹/.test(lower)) {
      lastVoiceCmdAt = now;
      summonCat("voice");
      showToast(t("voiceHeard", { text }), 1400);
    } else if (/吃|鱼|饿|喂|干饭|feed|eat|fish|food|treat|hungry|ごはん|ご飯|食べ|魚|おやつ|お腹|밥|먹어|물고기|간식|배고파/.test(lower)) {
      lastVoiceCmdAt = now;
      interact("feed");
      showToast(t("voiceHeard", { text }), 1400);
    } else if (/睡|晚安|困|打盹|休息|sleep|nap|night|rest|寝て|おやすみ|眠い|お昼寝|자자|잘자|졸려|낮잠/.test(lower)) {
      lastVoiceCmdAt = now;
      interact("nap");
      showToast(t("voiceHeard", { text }), 1400);
    } else if (/摸|乖|可爱|贴贴|好棒|pet|good|cute|pat|rub|なで|よしよし|かわいい|いい子|쓰담|예뻐|귀여워|착해/.test(lower)) {
      lastVoiceCmdAt = now;
      interact("pet", "head");
      showToast(t("voiceHeard", { text }), 1400);
    } else if (/玩|跳|激光|play|jump|laser|遊ぼ|ジャンプ|レーザー|놀자|점프|레이저/.test(lower)) {
      lastVoiceCmdAt = now;
      interact("play", "head");
      showToast(t("voiceHeard", { text }), 1400);
    } else if (/走|串门|去电脑|去手机|跳过去|过去|visit|go over|send|swap|遊びに行|あっち|移動|놀러가|저쪽|이동/.test(lower)) {
      const others = getOtherDevices();
      const here = getCatsOnThisDevice();
      if (others.length > 0 && here.length > 0) {
        lastVoiceCmdAt = now;
        triggerTransfer(here[0].id, others[0].id, others[0].kind === "mobile" ? "right" : "left", "voice");
        showToast(t("voiceHeard", { text }), 1400);
      }
    }
  }

  function startVoiceSession() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return false;
    if (recognition) {
      try { recognition.onend = null; recognition.onerror = null; recognition.stop(); } catch {}
    }

    recognition = new SR();
    recognition.lang = SPEECH_LANG_MAP[currentLang] || "zh-CN";
    // iOS Safari continuous=true stalls silently after 1 utterance; single-shot + 400ms backoff restart is rock solid!
    recognition.continuous = !isIOS;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const transcript = (res[0] && res[0].transcript) || "";
        if (transcript) handleVoiceTranscript(transcript);
      }
    };

    recognition.onerror = (ev) => {
      const code = ev && ev.error ? ev.error : "";
      if (code === "not-allowed" || code === "service-not-allowed") {
        stopVoice(true);
        showToast(t("voiceDenied"), 3000);
      } else if (code === "network") {
        stopVoice(true);
        showToast(t("voiceNetErr"), 2800);
      }
      // For "no-speech" / "aborted", let onend restart cleanly after backoff
    };

    recognition.onend = () => {
      if (!view.voiceOn) return;
      clearTimeout(voiceRestartTimer);
      voiceRestartTimer = setTimeout(() => {
        if (!view.voiceOn) return;
        try {
          startVoiceSession();
        } catch {
          stopVoice(true);
        }
      }, 420);
    };

    recognition.start();
    return true;
  }

  function toggleVoice() {
    const btn = document.getElementById("btnVoice");
    if (view.voiceOn) {
      stopVoice(false);
      return;
    }

    if (!window.isSecureContext) {
      showToast(t("voiceHttps"), 2800);
      return;
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      showToast(t("voiceUnsupported"), 2800);
      return;
    }

    try {
      view.voiceOn = true;
      startVoiceSession();
      btn.classList.add("active");
      const vText = document.getElementById("voiceStatusText");
      if (vText) vText.textContent = t("voiceListening");
      updateSensorBarVisibility();
      closeMenu();
      showToast(t("voiceOn"), 3000);
    } catch {
      stopVoice(true);
      showToast(t("voiceStartFail"), 2600);
    }
  }

  // Proper iOS Safari 13+ Motion & Orientation Permission + Screen-Orientation-Compensated Gravity!
  function getScreenAngle() {
    if (window.screen && window.screen.orientation && typeof window.screen.orientation.angle === "number") {
      return window.screen.orientation.angle;
    }
    return typeof window.orientation === "number" ? window.orientation : 0;
  }

  let motionListenersBound = false;
  function bindMotionListeners() {
    if (motionListenersBound) return;
    motionListenersBound = true;

    let lastShake = 0;
    window.addEventListener("devicemotion", (e) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const ax = acc.x || 0;
      const ay = acc.y || 0;
      const az = acc.z || 0;

      if (Math.abs(ax) + Math.abs(ay) + Math.abs(az) > 0.5) {
        phonePhysics.lastMotionAt = Date.now();
        // Map sensor axes cleanly to visual screen-horizontal gravity across 0/90/180/270 deg orientations!
        const angle = ((getScreenAngle() % 360) + 360) % 360;
        let screenGx = ax;
        if (angle === 90) screenGx = -ay;
        else if (angle === 180) screenGx = -ax;
        else if (angle === 270) screenGx = ay;

        // On iOS, tilting right gives +screenGx; on Android Chrome, tilting right gives -screenGx
        const sign = isIOS ? 1 : -1;
        const gNorm = Math.max(-1.25, Math.min(1.25, (screenGx * sign) / 6.8));
        phonePhysics.targetGravityX = gNorm;
        if (pixelCat && phonePhysics.enabled) pixelCat.setTilt(Math.max(-1, Math.min(1, gNorm)));
      }

      const total = Math.abs(ax) + Math.abs(ay) + Math.abs(az);
      if (total > 34 && Date.now() - lastShake > 1800) {
        lastShake = Date.now();
        summonCat("shake");
      }
    });

    window.addEventListener("deviceorientation", (e) => {
      // Fallback ONLY when devicemotion isn't firing (so the two listeners NEVER overwrite each other!)
      if (Date.now() - phonePhysics.lastMotionAt < 900) return;
      if (typeof e.gamma === "number" && Number.isFinite(e.gamma)) {
        const angle = ((getScreenAngle() % 360) + 360) % 360;
        let rawTilt = e.gamma;
        if (angle === 90 && typeof e.beta === "number") rawTilt = e.beta;
        else if (angle === 270 && typeof e.beta === "number") rawTilt = -e.beta;
        else if (angle === 180) rawTilt = -e.gamma;

        const tiltVal = Math.max(-1.2, Math.min(1.2, rawTilt / 40));
        phonePhysics.targetGravityX = tiltVal;
        if (pixelCat && phonePhysics.enabled) pixelCat.setTilt(Math.max(-1, Math.min(1, tiltVal)));
      }
    });
  }

  async function toggleGyro() {
    if (phonePhysics.enabled) {
      phonePhysics.enabled = false;
      phonePhysics.targetGravityX = 0;
      phonePhysics.gravityX = 0;
      if (pixelCat) pixelCat.setTilt(0);
      syncUI();
      showToast(t("gyroOff"));
      return;
    }

    if (!window.isSecureContext && needsIOSMotionPerm) {
      showToast(t("airHttps"), 2800);
      return;
    }

    // MUST be invoked directly inside a real click handler on iOS Safari 13+!
    if (needsIOSMotionPerm && !phonePhysics.permGranted) {
      let granted = false;
      try {
        if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function") {
          const res = await DeviceMotionEvent.requestPermission();
          if (res === "granted") granted = true;
        }
        if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
          const res2 = await DeviceOrientationEvent.requestPermission();
          if (res2 === "granted") granted = true;
        }
      } catch {
        granted = false;
      }
      if (!granted) {
        showToast(t("gyroDenied"), 3400);
        return;
      }
      phonePhysics.permGranted = true;
    } else if (!("DeviceMotionEvent" in window) && !("DeviceOrientationEvent" in window)) {
      showToast(t("gyroUnsupported"), 2600);
      return;
    }

    bindMotionListeners();
    phonePhysics.enabled = true;
    syncUI();
    closeMenu();
    showToast(t("gyroReady"), 2800);
  }

  if (phonePhysics.permGranted) {
    bindMotionListeners();
  }

  // -----------------------------
  // 11. UI Wiring + Streamlined Menu + 256x256 Drawing Board
  // -----------------------------
  const menuDrawer = document.getElementById("menuDrawer");
  const btnMenuToggle = document.getElementById("btnMenuToggle");

  function closeMenu() {
    menuDrawer.classList.add("hidden");
    btnMenuToggle.classList.remove("accent");
  }

  btnMenuToggle.onclick = () => {
    const isHidden = menuDrawer.classList.toggle("hidden");
    btnMenuToggle.classList.toggle("accent", !isHidden);
  };

  canvas.addEventListener("pointerdown", () => {
    if (!menuDrawer.classList.contains("hidden")) closeMenu();
    if (view.prismMode) showPrismCalibTemporarily();
  });

  document.getElementById("ageBadge").onclick = () => {
    const myCat = getMyCat();
    const g = calcGrowthFromBornAt((myCat && myCat.bornAt) || localBornAt);
    const days = (myCat && myCat.ageDays) || g.ageDays;
    const stageKey = `stage${Math.min(4, Math.max(1, (myCat && myCat.level) || g.stage))}`;
    if (days >= ADULT_DAYS) {
      showToast(t("ageDetailAdult", { d: days }), 3000);
    } else {
      const pct = Math.round(((myCat && myCat.growthScale) || g.growthScale) / 1.12 * 100);
      showToast(t("ageDetailGrowing", { d: days, stage: t(stageKey), pct, left: ADULT_DAYS - days }), 3200);
    }
  };

  document.getElementById("btnFeed").onclick = () => interact("feed");

  document.getElementById("btnTheme").onclick = () => {
    view.themeIdx = (view.themeIdx + 1) % THEME_KEYS.length;
    localStorage.setItem("cybercat_theme_idx", String(view.themeIdx));
    if (pixelCat) pixelCat.setThemeIdx(view.themeIdx);
    showToast(t(THEME_KEYS[view.themeIdx]), 1800);
  };

  document.getElementById("btnDrawCat").onclick = () => {
    closeMenu();
    openDrawBoard();
  };

  document.getElementById("btnPlay").onclick = (e) => {
    view.laserActive = !view.laserActive;
    e.currentTarget.classList.toggle("active", view.laserActive);
    closeMenu();
    if (view.laserActive) {
      sharedProps.laser.active = true;
      sharedProps.laser.timeout = 999;
      showToast(t("laserOn"));
      interact("play");
    } else {
      sharedProps.laser.active = false;
      showToast(t("laserOff"));
    }
  };

  document.getElementById("btnNap").onclick = () => {
    closeMenu();
    interact("nap");
  };

  document.getElementById("btnSummonMain").onclick = () => summonCat("manual");

  document.getElementById("btnLang").onclick = () => {
    const nextIdx = (LANG_ORDER.indexOf(currentLang) + 1) % LANG_ORDER.length;
    currentLang = LANG_ORDER[nextIdx];
    localStorage.setItem("cybercat_lang", currentLang);
    applyI18nToDOM();
    syncRoomUrl();
    syncUI();
    renderDrawBoard();
    if (view.voiceOn) {
      try { startVoiceSession(); } catch {}
    }
  };

  // --- 256x256 4-Part Layered Skeletal Cat Drawing Board (Head / Body / Legs / Tail) ---
  const drawModal = document.getElementById("drawModal");
  const drawCanvas = document.getElementById("drawCanvas");
  const drawCtx = drawCanvas.getContext("2d");
  const drawPaletteEl = document.getElementById("drawPalette");
  const partTabsEl = document.getElementById("partTabs");

  const PART_NAMES = ["head", "body", "legs", "tail"];
  const RIG_MAGIC = [
    [87, 255, 255],
    [255, 94, 247],
    [255, 228, 36],
    [87, 238, 82],
  ];
  // Shared 2x2 atlas layout in 256x256 PNG (each quadrant = 128x128 preserving exact shared coordinates!)
  const ATLAS_QUADS = {
    body: [0, 0],
    head: [128, 0],
    tail: [0, 128],
    legs: [128, 128],
  };

  function makeLayerCanvas() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    return { canvas: c, ctx: c.getContext("2d", { willReadFrequently: true }) };
  }

  const partLayers = {
    head: makeLayerCanvas(),
    body: makeLayerCanvas(),
    legs: makeLayerCanvas(),
    tail: makeLayerCanvas(),
  };

  const BRUSH_SIZES = [3, 5, 9];
  const drawState = {
    activePart: "head",
    hex: "#57ffff",
    brushIdx: 0,
    eraser: false,
    mirror: false,
    painting: false,
    lastX: 0,
    lastY: 0,
    undoStack: [],
  };

  function layerHasInk(part) {
    const d = partLayers[part].ctx.getImageData(0, 0, 256, 256).data;
    for (let i = 3; i < d.length; i += 32) {
      if (d[i] > 20) return true;
    }
    return false;
  }

  function updatePartTabBadges() {
    if (!partTabsEl) return;
    partTabsEl.querySelectorAll(".part-tab").forEach((btn) => {
      const part = btn.getAttribute("data-part");
      btn.classList.toggle("active", part === drawState.activePart);
      btn.classList.toggle("has-ink", Boolean(part && layerHasInk(part)));
    });
  }

  // Draw one specific anatomical part of the default neon wireframe cat onto a 256x256 context
  function drawWireframePartOn256(g, part, mode, mainHex = "#57ffff") {
    // mode: "solid" (template ink) | "focus" (bright active guide) | "dim" (faint inactive guide)
    const ox = 132;
    const oy = 228;
    const S = 6.6;
    const L = (x1, y1, x2, y2, col) => {
      g.strokeStyle = col;
      g.beginPath();
      g.moveTo(ox + x1 * S, oy + y1 * S);
      g.lineTo(ox + x2 * S, oy + y2 * S);
      g.stroke();
    };

    const alpha = mode === "focus" ? 0.58 : 0.16;
    const cMain = mode === "solid" ? mainHex : `rgba(87, 255, 255, ${alpha})`;
    const cAcc = mode === "solid" ? "#9b7cff" : `rgba(155, 200, 255, ${alpha * 0.85})`;
    const cEar = mode === "solid" ? "#ff5ef7" : `rgba(255, 94, 247, ${alpha})`;
    const cCream = mode === "solid" ? "#fff8f0" : `rgba(255, 248, 240, ${alpha})`;

    g.save();
    g.lineCap = "round";
    g.lineJoin = "round";
    g.lineWidth = mode === "solid" ? 5 : mode === "focus" ? 2.4 : 1.5;
    if (mode !== "solid") g.setLineDash(mode === "focus" ? [6, 4] : [3, 5]);

    if (part === "body") {
      L(-9, -10, -2, -12, cMain);
      L(-2, -12, 5, -11, cMain);
      L(-9, -10, -10, -4, cMain);
      L(-10, -4, 6, -4, cAcc);
      L(5, -11, 7, -5, cCream);
    } else if (part === "head") {
      const hx = 8, hy = -16;
      L(hx - 4, hy + 2, hx - 4, hy - 3, cMain);
      L(hx - 4, hy - 3, hx + 2, hy - 4, cMain);
      L(hx + 2, hy - 4, hx + 5, hy - 1, cMain);
      L(hx + 5, hy - 1, hx + 7, hy + 1, cCream);
      L(hx + 7, hy + 1, hx + 4, hy + 3, cCream);
      L(hx + 4, hy + 3, hx - 2, hy + 3, cAcc);
      L(hx - 3, hy - 3, hx - 2, hy - 9, cMain);
      L(hx - 2, hy - 9, hx + 1, hy - 4, cEar);
      L(hx + 1, hy - 4, hx + 3, hy - 8, cAcc);
      L(hx + 3, hy - 8, hx + 4, hy - 2, cMain);
      g.setLineDash([]);
      g.fillStyle = mode === "solid" ? "#ffffff" : `rgba(255, 255, 255, ${alpha})`;
      g.beginPath();
      g.arc(ox + (hx + 3) * S, oy + (hy - 1) * S, mode === "solid" ? 3.5 : 2.5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = mode === "solid" ? "#ff5ef7" : `rgba(255, 94, 247, ${alpha})`;
      g.beginPath();
      g.arc(ox + (hx + 7) * S, oy + (hy + 1) * S, mode === "solid" ? 3.5 : 2.5, 0, Math.PI * 2);
      g.fill();
    } else if (part === "legs") {
      L(-9, -4, -10, 0, cAcc);
      L(-6, -4, -6, 0, cMain);
      L(3, -4, 3, 0, cAcc);
      L(6, -4, 7, 0, cCream);
    } else if (part === "tail") {
      L(-9, -10, -14, -15, cMain);
      L(-14, -15, -16, -22, cAcc);
      L(-16, -22, -12, -26, cCream);
    }
    g.restore();
  }

  function renderDrawBoard() {
    drawCtx.fillStyle = "#000000";
    drawCtx.fillRect(0, 0, 256, 256);

    // Highlight active part's guide brightly while dimming other parts for clear alignment
    for (const part of PART_NAMES) {
      drawWireframePartOn256(drawCtx, part, part === drawState.activePart ? "focus" : "dim");
    }

    drawCtx.fillStyle = "rgba(180, 235, 255, 0.34)";
    drawCtx.font = "10px -apple-system, sans-serif";
    drawCtx.fillText(t("guideTrace"), 6, 16);

    if (drawState.mirror) {
      drawCtx.strokeStyle = "rgba(87, 255, 255, 0.48)";
      drawCtx.beginPath();
      drawCtx.moveTo(128.5, 0);
      drawCtx.lineTo(128.5, 256);
      drawCtx.stroke();
    }

    // Draw inactive user layers at 52% opacity so you see whole cat, active layer at 100%!
    const order = ["tail", "legs", "body", "head"];
    for (const part of order) {
      drawCtx.save();
      drawCtx.globalAlpha = part === drawState.activePart ? 1.0 : 0.48;
      drawCtx.drawImage(partLayers[part].canvas, 0, 0);
      drawCtx.restore();
    }
    updatePartTabBadges();
  }

  function drawHdSideCatTemplate() {
    for (const part of PART_NAMES) {
      partLayers[part].ctx.clearRect(0, 0, 256, 256);
      drawWireframePartOn256(partLayers[part].ctx, part, "solid", drawState.hex);
    }
  }

  function buildDrawPalette() {
    if (!pixelCat || !drawPaletteEl) return;
    drawPaletteEl.innerHTML = "";
    for (const sw of pixelCat.DRAW_PALETTE) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch" + (sw.hex === drawState.hex && !drawState.eraser ? " active" : "");
      btn.style.background = sw.hex;
      btn.title = sw.name;
      btn.onclick = () => {
        drawState.hex = sw.hex;
        drawState.eraser = false;
        document.getElementById("btnToolEraser").classList.remove("active");
        drawPaletteEl.querySelectorAll(".swatch").forEach((el) => el.classList.remove("active"));
        btn.classList.add("active");
      };
      drawPaletteEl.appendChild(btn);
    }
  }

  function pushDrawUndo() {
    const snap = {};
    for (const part of PART_NAMES) {
      snap[part] = partLayers[part].ctx.getImageData(0, 0, 256, 256);
    }
    drawState.undoStack.push(snap);
    if (drawState.undoStack.length > 15) drawState.undoStack.shift();
  }

  function getDrawPos(clientX, clientY) {
    const rect = drawCanvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 256,
      y: ((clientY - rect.top) / rect.height) * 256,
    };
  }

  function strokeLineOnPaint(x0, y0, x1, y1) {
    const size = BRUSH_SIZES[drawState.brushIdx];
    const g = partLayers[drawState.activePart].ctx;
    g.save();
    g.lineCap = "round";
    g.lineJoin = "round";
    g.lineWidth = size;
    if (drawState.eraser) {
      g.globalCompositeOperation = "destination-out";
      g.strokeStyle = "rgba(0,0,0,1)";
    } else {
      g.globalCompositeOperation = "source-over";
      g.strokeStyle = drawState.hex;
    }
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();

    if (drawState.mirror) {
      g.beginPath();
      g.moveTo(256 - x0, y0);
      g.lineTo(256 - x1, y1);
      g.stroke();
    }
    g.restore();
    renderDrawBoard();
  }

  function hasRig4Magic(imgData) {
    const d = imgData.data;
    for (let i = 0; i < 4; i++) {
      const p = i * 4;
      if (d[p + 3] < 240) return false;
      if (
        Math.abs(d[p] - RIG_MAGIC[i][0]) > 4 ||
        Math.abs(d[p + 1] - RIG_MAGIC[i][1]) > 4 ||
        Math.abs(d[p + 2] - RIG_MAGIC[i][2]) > 4
      ) {
        return false;
      }
    }
    return true;
  }

  function packRig4AtlasDataUrl() {
    const atlas = document.createElement("canvas");
    atlas.width = 256;
    atlas.height = 256;
    const g = atlas.getContext("2d");
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";

    for (const part of PART_NAMES) {
      const [qx, qy] = ATLAS_QUADS[part];
      g.drawImage(partLayers[part].canvas, 0, 0, 256, 256, qx, qy, 128, 128);
    }

    // Write lossless 4-pixel magic signature at (0..3, 0) so pixel-cat.js activates 4-part skeletal rigging!
    for (let i = 0; i < 4; i++) {
      const [r, gr, b] = RIG_MAGIC[i];
      g.fillStyle = `rgb(${r},${gr},${b})`;
      g.fillRect(i, 0, 1, 1);
    }
    return atlas.toDataURL("image/png");
  }

  function clearAllPartLayers() {
    for (const part of PART_NAMES) {
      partLayers[part].ctx.clearRect(0, 0, 256, 256);
    }
  }

  function openDrawBoard() {
    const myCat = getMyCat();
    const existing = (myCat && myCat.customSprite) || localStorage.getItem("cybercat_custom_sprite");
    drawState.undoStack = [];
    drawState.activePart = "head";
    buildDrawPalette();
    clearAllPartLayers();

    if (existing && existing.startsWith("data:image/")) {
      const im = new Image();
      im.onload = () => {
        const tmp = document.createElement("canvas");
        tmp.width = 256;
        tmp.height = 256;
        const tg = tmp.getContext("2d", { willReadFrequently: true });
        tg.drawImage(im, 0, 0, 256, 256);
        const headRow = tg.getImageData(0, 0, 4, 1);
        clearAllPartLayers();
        if (hasRig4Magic(headRow)) {
          // Unpack all 4 editable layers cleanly back onto the 256x256 drawing board!
          for (const part of PART_NAMES) {
            const [qx, qy] = ATLAS_QUADS[part];
            const lg = partLayers[part].ctx;
            lg.imageSmoothingEnabled = true;
            lg.drawImage(tmp, qx, qy, 128, 128, 0, 0, 256, 256);
            if (part === "body") lg.clearRect(0, 0, 10, 4);
          }
        } else {
          // Legacy single-layer drawing loads cleanly onto the Body layer
          partLayers.body.ctx.drawImage(tmp, 0, 0, 256, 256);
          drawState.activePart = "body";
        }
        renderDrawBoard();
      };
      im.src = existing;
    } else {
      renderDrawBoard();
    }
    drawModal.classList.remove("hidden");
  }

  if (partTabsEl) {
    partTabsEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".part-tab");
      if (!btn) return;
      const part = btn.getAttribute("data-part");
      if (part && PART_NAMES.includes(part)) {
        drawState.activePart = part;
        renderDrawBoard();
      }
    });
  }

  drawCanvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    pushDrawUndo();
    const p = getDrawPos(e.clientX, e.clientY);
    drawState.painting = true;
    drawState.lastX = p.x;
    drawState.lastY = p.y;
    strokeLineOnPaint(p.x, p.y, p.x + 0.1, p.y + 0.1);
  });
  drawCanvas.addEventListener("pointermove", (e) => {
    if (!drawState.painting) return;
    e.preventDefault();
    const p = getDrawPos(e.clientX, e.clientY);
    strokeLineOnPaint(drawState.lastX, drawState.lastY, p.x, p.y);
    drawState.lastX = p.x;
    drawState.lastY = p.y;
  });
  window.addEventListener("pointerup", () => { drawState.painting = false; });

  document.getElementById("btnCloseDraw").onclick = () => drawModal.classList.add("hidden");
  drawModal.addEventListener("click", (e) => {
    if (e.target === drawModal) drawModal.classList.add("hidden");
  });

  document.getElementById("btnBrushSize").onclick = (e) => {
    drawState.brushIdx = (drawState.brushIdx + 1) % BRUSH_SIZES.length;
    e.currentTarget.textContent = t("toolBrush", { size: BRUSH_SIZES[drawState.brushIdx] });
  };

  document.getElementById("btnToolEraser").onclick = (e) => {
    drawState.eraser = !drawState.eraser;
    e.currentTarget.classList.toggle("active", drawState.eraser);
    if (drawState.eraser) {
      drawPaletteEl.querySelectorAll(".swatch").forEach((el) => el.classList.remove("active"));
    } else {
      buildDrawPalette();
    }
  };

  document.getElementById("btnToolMirror").onclick = (e) => {
    drawState.mirror = !drawState.mirror;
    e.currentTarget.classList.toggle("active", drawState.mirror);
    renderDrawBoard();
  };

  document.getElementById("btnToolTemplate").onclick = () => {
    pushDrawUndo();
    drawHdSideCatTemplate();
    renderDrawBoard();
    showToast(t("drawTemplateLoaded"));
  };

  // Auto-align ALL 4 layers synchronously so relative joints stay 100% locked together!
  document.getElementById("btnToolOptimize").onclick = () => {
    let minX = 256, maxX = -1, minY = 256, maxY = -1;
    for (const part of PART_NAMES) {
      const d = partLayers[part].ctx.getImageData(0, 0, 256, 256).data;
      for (let y = 0; y < 256; y++) {
        for (let x = 0; x < 256; x++) {
          if (d[(y * 256 + x) * 4 + 3] > 24) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
    }
    if (maxX < minX) {
      showToast(t("drawEmptyOptimize"));
      return;
    }
    pushDrawUndo();
    const cw = maxX - minX + 1;
    const ch = maxY - minY + 1;
    const scale = Math.min(216 / cw, 206 / ch);
    const nw = Math.round(cw * scale);
    const nh = Math.round(ch * scale);
    const ox = Math.round((256 - nw) / 2);
    const oy = Math.max(12, 232 - nh);

    const tmp = document.createElement("canvas");
    tmp.width = cw;
    tmp.height = ch;
    const tg = tmp.getContext("2d");

    for (const part of PART_NAMES) {
      const lg = partLayers[part].ctx;
      tg.clearRect(0, 0, cw, ch);
      tg.drawImage(partLayers[part].canvas, minX, minY, cw, ch, 0, 0, cw, ch);
      lg.clearRect(0, 0, 256, 256);
      lg.imageSmoothingEnabled = true;
      lg.imageSmoothingQuality = "high";
      lg.drawImage(tmp, 0, 0, cw, ch, ox, oy, nw, nh);
    }
    renderDrawBoard();
    showToast(t("drawOptimized"));
  };

  document.getElementById("btnToolUndo").onclick = () => {
    if (drawState.undoStack.length === 0) return;
    const snap = drawState.undoStack.pop();
    for (const part of PART_NAMES) {
      if (snap[part]) partLayers[part].ctx.putImageData(snap[part], 0, 0);
    }
    renderDrawBoard();
  };

  document.getElementById("btnToolClear").onclick = () => {
    pushDrawUndo();
    // Clear current active layer only (so you can redraw just the tail without wiping the head!)
    partLayers[drawState.activePart].ctx.clearRect(0, 0, 256, 256);
    renderDrawBoard();
  };

  document.getElementById("btnSaveDraw").onclick = () => {
    const anyInk = PART_NAMES.some((p) => layerHasInk(p));
    if (!anyInk) {
      showToast(t("drawEmptySave"));
      return;
    }

    const dataUrl = packRig4AtlasDataUrl();
    if (dataUrl.length > 64000) {
      showToast(t("drawTooLarge"));
      return;
    }

    localStorage.setItem("cybercat_custom_sprite", dataUrl);
    const myCat = getMyCat();
    if (myCat) {
      myCat.customSprite = dataUrl;
      myCat.hasSprite = true;
      spriteCache.set(myCat.id, { rev: (myCat.spriteRev || 0) + 1, dataUrl });
    }
    sendWS({ type: "set_custom_sprite", sprite: dataUrl });
    drawModal.classList.add("hidden");
    playMeow(1.15);
    showToast(t("drawSaved"));
  };

  document.getElementById("btnResetWireCat").onclick = () => {
    localStorage.removeItem("cybercat_custom_sprite");
    const myCat = getMyCat();
    if (myCat) myCat.customSprite = null;
    sendWS({ type: "set_custom_sprite", sprite: null });
    drawModal.classList.add("hidden");
    showToast(t("drawReset"));
  };

  document.getElementById("btnAutoRoam").onclick = () => {
    roomState.autoRoam = !roomState.autoRoam;
    sendWS({ type: "toggle_autoroam", enabled: roomState.autoRoam });
    syncUI();
  };

  const prismCalibBar = document.getElementById("prismCalibBar");
  let prismCalibTimer = null;

  function updatePrismCalibUI() {
    const lbl = document.getElementById("prismSizeLabel");
    if (lbl) lbl.textContent = `${view.prismMm}mm`;
    if (prismCalibBar) {
      prismCalibBar.querySelectorAll("[data-mm]").forEach((btn) => {
        btn.classList.toggle("active", Number(btn.getAttribute("data-mm")) === view.prismMm);
      });
    }
  }

  function showPrismCalibTemporarily() {
    if (!view.prismMode || !prismCalibBar) return;
    view.prismCalibVisible = true;
    prismCalibBar.classList.remove("hidden", "faded");
    updatePrismCalibUI();
    clearTimeout(prismCalibTimer);
    prismCalibTimer = setTimeout(() => {
      view.prismCalibVisible = false;
      prismCalibBar.classList.add("faded");
    }, 4500);
  }

  function setPrismSize(mm) {
    view.prismMm = Math.max(18, Math.min(68, Math.round(mm)));
    localStorage.setItem("cybercat_prism_mm", String(view.prismMm));
    computeCubeBox();
    showPrismCalibTemporarily();
  }

  function nudgePrismY(delta) {
    view.prismOffsetY = Math.max(-180, Math.min(120, view.prismOffsetY + delta));
    localStorage.setItem("cybercat_prism_oy", String(view.prismOffsetY));
    computeCubeBox();
    showPrismCalibTemporarily();
  }

  function togglePrism(forceOff = false) {
    view.prismMode = forceOff ? false : !view.prismMode;
    view.mirrorX = view.prismMode;
    computeCubeBox();
    document.body.classList.toggle("prism-mode", view.prismMode);
    document.getElementById("btnPrism").classList.toggle("active", view.prismMode);
    closeMenu();
    if (view.prismMode) {
      showPrismCalibTemporarily();
      showToast(t("prismOn"), 2800);
    } else if (prismCalibBar) {
      clearTimeout(prismCalibTimer);
      view.prismCalibVisible = false;
      prismCalibBar.classList.add("hidden");
    }
  }

  if (prismCalibBar) {
    prismCalibBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-mm]");
      if (btn) setPrismSize(Number(btn.getAttribute("data-mm")));
    });
  }
  document.getElementById("btnPrismShrink").onclick = () => setPrismSize(view.prismMm - 1);
  document.getElementById("btnPrismGrow").onclick = () => setPrismSize(view.prismMm + 1);
  document.getElementById("btnPrismUp").onclick = () => nudgePrismY(-12);
  document.getElementById("btnPrismDown").onclick = () => nudgePrismY(12);
  document.getElementById("btnPrismExit").onclick = () => togglePrism(true);

  document.getElementById("btnPrism").onclick = () => togglePrism();
  document.getElementById("btnGyro").onclick = toggleGyro;
  document.getElementById("btnAirPet").onclick = toggleAirPet;
  document.getElementById("btnVoice").onclick = toggleVoice;
  document.getElementById("btnSound").onclick = (e) => {
    soundEnabled = !soundEnabled;
    e.currentTarget.classList.toggle("active", soundEnabled);
    if (soundEnabled) playMeow(1.0);
  };

  let lastExitTap = 0;
  document.getElementById("prismExitZone").addEventListener("pointerdown", () => {
    const now = Date.now();
    if (now - lastExitTap < 420) togglePrism(true);
    lastExitTap = now;
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && view.prismMode) togglePrism(true);
  });

  // Room Modal & Local QR Native Share
  const modal = document.getElementById("roomModal");
  document.getElementById("btnRoomModal").onclick = () => modal.classList.remove("hidden");
  document.getElementById("btnCloseModal").onclick = () => modal.classList.add("hidden");
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });

  document.getElementById("btnRandomRoom").onclick = () => {
    document.getElementById("inputRoom").value = generateRoomCode();
  };

  document.getElementById("btnJoinRoom").onclick = () => {
    const val = document.getElementById("inputRoom").value.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (!val) return;
    roomCode = val;
    localStorage.setItem("cybercat_room_v2", roomCode);
    const rkEl = document.getElementById("inputRoomKey");
    roomKey = saveRoomKeyFor(roomCode, rkEl ? rkEl.value : "");
    syncRoomUrl();
    connectWS();
    modal.classList.add("hidden");
    showToast(t("roomSwitched", { room: roomCode }));
  };

  const btnSaveRoomKey = document.getElementById("btnSaveRoomKey");
  if (btnSaveRoomKey) {
    btnSaveRoomKey.onclick = () => {
      const rkEl = document.getElementById("inputRoomKey");
      roomKey = saveRoomKeyFor(roomCode, rkEl ? rkEl.value : "");
      syncRoomUrl();
      connectWS();
      showToast(roomKey ? t("roomKeySaved") : t("roomKeyCleared"));
    };
  }

  document.getElementById("btnSaveDevice").onclick = () => {
    const val = document.getElementById("inputDeviceLabel").value.trim().slice(0, 16);
    if (!val) return;
    deviceLabel = val;
    localStorage.setItem("cybercat_device_label", deviceLabel);
    sendWS({ type: "rename_device", label: deviceLabel });
    showToast(t("deviceRenamed", { label: deviceLabel }));
  };

  document.getElementById("btnSaveCatName").onclick = () => {
    const val = document.getElementById("inputCatName").value.trim().slice(0, 12);
    if (!val) return;
    const myCat = getMyCat();
    if (myCat) myCat.name = val;
    sendWS({ type: "rename_cat", name: val });
    syncUI();
    showToast(t("catRenamed", { name: val }));
  };

  document.getElementById("btnShareQr").onclick = async () => {
    const url = window.location.href;
    const shareTitle = t("shareTitle", { room: roomCode });
    const shareText = t("shareText", { room: roomCode });
    try {
      if (navigator.share) {
        if (latestQrBlob && typeof File === "function") {
          const file = new File([latestQrBlob], `cyber-room-${roomCode}.png`, { type: "image/png" });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: shareTitle, text: shareText });
            return;
          }
        }
        await navigator.share({ title: shareTitle, text: shareText, url });
        return;
      }
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }

    if (latestQrDataUrl) {
      const a = document.createElement("a");
      a.href = latestQrDataUrl;
      a.download = `cyber-room-${roomCode}.png`;
      a.click();
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast(t("shareSavedCopied"));
    } catch {
      showToast(t("shareSavedOnly"));
    }
  };

  document.getElementById("btnSaveQr").onclick = () => {
    if (!latestQrDataUrl) {
      showToast(t("qrGenerating"));
      return;
    }
    const a = document.createElement("a");
    a.href = latestQrDataUrl;
    a.download = `cyber-room-${roomCode}.png`;
    a.click();
    showToast(t("qrDownloaded"));
  };

  document.getElementById("btnCopyLink").onclick = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      showToast(t("linkCopied"));
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try {
        document.execCommand("copy");
        showToast(t("linkCopied"));
      } catch {
        showToast(t("linkCopyManual"));
      }
      document.body.removeChild(ta);
    }
  };

  // Boot
  if (pixelCat) pixelCat.setThemeIdx(view.themeIdx);
  applyI18nToDOM();
  syncRoomUrl();
  syncUI();
  connectWS();
  setupAutoRoam();
  requestWakeLock();
})();
