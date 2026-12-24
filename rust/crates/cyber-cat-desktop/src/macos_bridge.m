#import <AppKit/AppKit.h>
#import <CoreGraphics/CoreGraphics.h>
#import <QuartzCore/QuartzCore.h>
#import <IOSurface/IOSurface.h>
#import <CommonCrypto/CommonDigest.h>
#include <stdint.h>
#include <string.h>
#include <math.h>

typedef struct {
    uint64_t id_hash;
    uint8_t color_idx;
    uint32_t age_days;
    uint8_t country[2];
    uint8_t entry_right;
    uint8_t is_own;
    uint8_t mood_code;
    uint8_t hunger;
    uint8_t energy;
    uint8_t affection;
} RemoteCatInfoC;

typedef struct {
    uint64_t id_hash;
    int32_t screen_x;
    int32_t screen_y;
    int8_t facing;
    uint8_t pose;
    int32_t walk_phase_mrad;
    int32_t growth_permille;
    uint32_t t_ms;
    uint8_t has_hd_sprite;
} CatRenderStateC;

// Rust callbacks
extern void rust_tick_and_render(
    uint32_t dt_ms,
    const uint8_t **out_rgba,
    int32_t *out_transparent,
    uint32_t *out_next_interval_ms,
    CatRenderStateC *out_cats,
    size_t *out_cats_len
);
extern void rust_on_click(int32_t nx_milli, int32_t ny_milli);
extern void rust_on_feed_at(int32_t nx_milli);
extern void rust_on_shake(int32_t dir);
extern void rust_on_action(int32_t action_id);
extern void rust_detect_os_locale(const char *locale_cstr);
extern uint8_t rust_get_lang(void);
extern void rust_set_lang(uint8_t lang_code);
extern const char *rust_get_str(uint8_t str_id);
extern void rust_save_room_config(const char *room_cstr, const char *room_key_cstr, const char *device_label_cstr, const char *server_cstr);
extern void rust_room_sync(const RemoteCatInfoC *cats, size_t len, uint8_t online_devices, uint8_t auto_roam);
extern void rust_set_cat_sprite(uint64_t id_hash, const uint16_t *pixels, size_t len);
extern void rust_set_cat_hd_sprite(uint64_t id_hash, int32_t enabled);
extern void rust_room_offline(void);
extern void rust_save_window_pos(double x, double y);
extern int32_t rust_load_window_pos(double *out_x, double *out_y);
extern int32_t rust_get_sound_enabled(void);
extern int32_t rust_toggle_sound(void);
extern void rust_set_hovered(int32_t hovered);
extern void rust_get_stats(
    uint32_t *out_age_days,
    uint8_t *out_stage,
    uint8_t *out_satiety,
    uint8_t *out_energy,
    uint8_t *out_affection,
    uint8_t *out_mood
);

enum {
    STR_APP_TITLE = 0,
    STR_MENU_FEED = 1,
    STR_MENU_THEME = 2,
    STR_MENU_COLOR = 3,
    STR_MENU_TOGGLE_BG = 4,
    STR_MENU_HABIT = 5,
    STR_MENU_VISITOR = 6,
    STR_MENU_SIZE_SMALL = 7,
    STR_MENU_SIZE_MEDIUM = 8,
    STR_MENU_SIZE_LARGE = 9,
    STR_MENU_RESET_POS = 10,
    STR_MENU_LANG = 11,
    STR_MENU_QUIT = 12,
    STR_CLI_HINT = 13,
    STR_MENU_JOIN_ROOM = 14,
    STR_MENU_COPY_LINK = 15,
    STR_MENU_SUMMON = 16,
    STR_MENU_SEND_CAT = 17,
    STR_STATUS_ONLINE = 18,
    STR_STATUS_CONNECTING = 19,
    STR_STATUS_OFFLINE = 20,
    STR_DIALOG_ROOM_TITLE = 21,
    STR_DIALOG_ROOM_MSG = 22,
    STR_DIALOG_ROOM_PH = 23,
    STR_DIALOG_SERVER_PH = 24,
    STR_DIALOG_CONNECT = 25,
    STR_DIALOG_CANCEL = 26,
    STR_MENU_CLICK_THROUGH = 27,
    STR_MENU_SOUND = 28,
    STR_STATS_HEADER_FMT = 29,
    STR_STATS_BARS_FMT = 30,
    STR_MOOD_CURIOUS = 31,
    STR_DIALOG_KEY_PH = 37,
    STR_DIALOG_DEVICE_PH = 38,
};

static NSString *T(uint8_t str_id) {
    const char *s = rust_get_str(str_id);
    return s ? [NSString stringWithUTF8String:s] : @"";
}

static uint64_t fnv1a_hash(const char *s) {
    uint64_t h = 14695981039346656037ULL;
    if (!s) return h;
    while (*s) {
        h ^= (uint8_t)(*s++);
        h *= 1099511628211ULL;
    }
    return h;
}

static const int kPixelSize = 240;
static const int kRetinaScale = 2;
static const int kSurfaceSize = 480;

@interface HdCatSprite : NSObject
@property (nonatomic, assign) BOOL isRig4;
@property (nonatomic, assign) CGImageRef singleImg;
@property (nonatomic, assign) CGImageRef bodyImg;
@property (nonatomic, assign) CGImageRef headImg;
@property (nonatomic, assign) CGImageRef tailImg;
@property (nonatomic, assign) CGImageRef hindImg;
@property (nonatomic, assign) CGImageRef frontImg;
@property (nonatomic, assign) CGFloat anchorX;
@property (nonatomic, assign) CGFloat anchorY;
@property (nonatomic, assign) CGFloat unionW;
@property (nonatomic, assign) CGFloat unionH;
@property (nonatomic, assign) CGFloat bodyCx;
@property (nonatomic, assign) CGFloat bodyCy;
@property (nonatomic, assign) CGFloat headPx;
@property (nonatomic, assign) CGFloat headPy;
@property (nonatomic, assign) CGFloat tailPx;
@property (nonatomic, assign) CGFloat tailPy;
@property (nonatomic, assign) CGFloat hindPx;
@property (nonatomic, assign) CGFloat hindPy;
@property (nonatomic, assign) CGFloat frontPx;
@property (nonatomic, assign) CGFloat frontPy;
@end

@implementation HdCatSprite
- (void)dealloc {
    if (_singleImg) CGImageRelease(_singleImg);
    if (_bodyImg) CGImageRelease(_bodyImg);
    if (_headImg) CGImageRelease(_headImg);
    if (_tailImg) CGImageRelease(_tailImg);
    if (_hindImg) CGImageRelease(_hindImg);
    if (_frontImg) CGImageRelease(_frontImg);
}
@end

@class CyberCatAppDelegate;
static __weak CyberCatAppDelegate *gDelegate = nil;

@interface CyberCatWindow : NSWindow
@end

@implementation CyberCatWindow
- (BOOL)canBecomeKeyWindow { return YES; }
- (BOOL)canBecomeMainWindow { return NO; }
@end

@interface CyberCatView : NSView {
    NSPoint _dragStartScreen;
    NSPoint _winStartOrigin;
    NSPoint _lastScreenPt;
    NSTimeInterval _lastMoveTime;
    BOOL _dragging;
    BOOL _moved;
    BOOL _hovering;
    NSTrackingArea *_trackingArea;
}
@property (nonatomic, weak) NSMenu *contextMenuRef;
@property (nonatomic, weak) CyberCatAppDelegate *appDelegateRef;
- (void)refreshBorderStyle:(BOOL)transparent;
@end

@interface CyberCatAppDelegate : NSObject <NSApplicationDelegate, NSURLSessionWebSocketDelegate, NSMenuDelegate, NSSoundDelegate>
@property (nonatomic, strong) CyberCatWindow *window;
@property (nonatomic, strong) CyberCatView *catView;
@property (nonatomic, strong) NSStatusItem *statusItem;
@property (nonatomic, strong) NSMenu *sharedMenu;
@property (nonatomic, strong) NSMenuItem *statusMenuItem;
@property (nonatomic, strong) NSMenuItem *statsHeaderItem;
@property (nonatomic, strong) NSMenuItem *statsBarsItem;
@property (nonatomic, strong) NSMenuItem *lockMenuItem;
@property (nonatomic, strong) NSMenuItem *soundMenuItem;
@property (nonatomic, strong) NSTimer *frameTimer;
@property (nonatomic, strong) NSTimer *pingTimer;
@property (nonatomic, strong) NSURLSession *wsSession;
@property (nonatomic, strong) NSURLSessionWebSocketTask *wsTask;
@property (nonatomic, assign) IOSurfaceRef pixelSurface;
@property (nonatomic, assign) CGColorSpaceRef srgbSpace;
@property (nonatomic, strong) NSMutableDictionary<NSNumber *, HdCatSprite *> *hdSprites;
@property (nonatomic, assign) CFAbsoluteTime lastTick;
@property (nonatomic, assign) int32_t lastTransparent;
@property (nonatomic, assign) uint32_t currentIntervalMs;
@property (nonatomic, assign) BOOL useOsLocale;
@property (nonatomic, copy) NSString *roomCode;
@property (nonatomic, copy) NSString *roomKey;
@property (nonatomic, copy) NSString *deviceLabel;
@property (nonatomic, copy) NSString *serverUrl;
@property (nonatomic, copy) NSString *deviceId;
@property (nonatomic, copy) NSString *sessionToken;
@property (nonatomic, assign) int connState; // 0=offline, 1=connecting, 2=online
@property (nonatomic, assign) int onlineCount;
@property (nonatomic, assign) uint64_t wsGen;
@property (nonatomic, assign) BOOL clickThrough;
@property (nonatomic, strong) NSSound *activeSound;
@property (nonatomic, strong) NSMutableDictionary<NSString *, NSNumber *> *spriteRevMap;
@property (nonatomic, strong) NSMutableSet<NSString *> *pendingSpriteReqs;
- (void)openRoomDialog;
- (void)toggleClickThrough;
- (void)toggleSound;
- (void)updateStatusMenuText;
- (void)updateStatsMenuText;
- (void)playWavData:(const uint8_t *)bytes length:(size_t)len;
- (void)sendWsJson:(NSString *)json;
@end

@implementation CyberCatView

- (BOOL)isOpaque { return NO; }
- (BOOL)acceptsFirstResponder { return YES; }
- (BOOL)acceptsFirstMouse:(NSEvent *)event { return YES; }

- (void)updateTrackingAreas {
    [super updateTrackingAreas];
    if (_trackingArea) {
        [self removeTrackingArea:_trackingArea];
    }
    _trackingArea = [[NSTrackingArea alloc]
        initWithRect:self.bounds
             options:(NSTrackingMouseEnteredAndExited | NSTrackingActiveAlways | NSTrackingInVisibleRect)
               owner:self
            userInfo:nil];
    [self addTrackingArea:_trackingArea];
}

- (void)refreshBorderStyle:(BOOL)transparent {
    if (!self.layer) return;
    if (transparent) {
        if (_hovering || _dragging) {
            self.layer.cornerRadius = 18.0;
            self.layer.borderWidth = 1.0;
            self.layer.borderColor = [NSColor colorWithCalibratedRed:0.0 green:0.95 blue:1.0 alpha:0.28].CGColor;
            self.layer.masksToBounds = YES;
        } else {
            self.layer.cornerRadius = 0.0;
            self.layer.borderWidth = 0.0;
            self.layer.masksToBounds = NO;
        }
        self.window.hasShadow = NO;
    } else {
        self.layer.cornerRadius = 22.0;
        self.layer.borderWidth = 1.0;
        self.layer.borderColor = [NSColor colorWithCalibratedRed:0.0 green:0.95 blue:1.0 alpha:0.35].CGColor;
        self.layer.masksToBounds = YES;
        self.window.hasShadow = YES;
    }
}

- (void)mouseEntered:(NSEvent *)event {
    _hovering = YES;
    rust_set_hovered(1);
    [self refreshBorderStyle:(self.appDelegateRef.lastTransparent != 0)];
    [[NSCursor openHandCursor] set];
}

- (void)mouseExited:(NSEvent *)event {
    _hovering = NO;
    rust_set_hovered(0);
    if (!_dragging) {
        [self refreshBorderStyle:(self.appDelegateRef.lastTransparent != 0)];
        [[NSCursor arrowCursor] set];
    }
}

- (void)mouseDown:(NSEvent *)event {
    if (event.clickCount >= 2) {
        NSPoint loc = [self convertPoint:event.locationInWindow fromView:nil];
        CGFloat w = self.bounds.size.width > 1 ? self.bounds.size.width : 1;
        int32_t nx = (int32_t)((loc.x / w) * 1000.0);
        rust_on_feed_at(nx);
        _dragging = NO;
        return;
    }
    _dragStartScreen = [NSEvent mouseLocation];
    _lastScreenPt = _dragStartScreen;
    _winStartOrigin = self.window.frame.origin;
    _lastMoveTime = event.timestamp;
    _dragging = YES;
    _moved = NO;
    [[NSCursor closedHandCursor] set];
}

- (void)mouseDragged:(NSEvent *)event {
    if (!_dragging) return;
    NSPoint cur = [NSEvent mouseLocation];
    CGFloat dx = cur.x - _dragStartScreen.x;
    CGFloat dy = cur.y - _dragStartScreen.y;
    if (fabs(dx) > 3.0 || fabs(dy) > 3.0) {
        _moved = YES;
    }
    if (_moved) {
        NSPoint nextOrigin = NSMakePoint(_winStartOrigin.x + dx, _winStartOrigin.y + dy);
        [self.window setFrameOrigin:nextOrigin];

        NSTimeInterval now = event.timestamp;
        double dt = now - _lastMoveTime;
        if (dt > 0.005) {
            double vx = (cur.x - _lastScreenPt.x) / dt;
            if (fabs(vx) > 1350.0) {
                rust_on_shake(vx > 0 ? 1 : -1);
            }
            _lastScreenPt = cur;
            _lastMoveTime = now;
        }
    }
}

- (void)mouseUp:(NSEvent *)event {
    if (_dragging) {
        if (_moved) {
            NSPoint o = self.window.frame.origin;
            rust_save_window_pos(o.x, o.y);
        } else {
            NSPoint loc = [self convertPoint:event.locationInWindow fromView:nil];
            CGFloat w = self.bounds.size.width > 1 ? self.bounds.size.width : 1;
            CGFloat h = self.bounds.size.height > 1 ? self.bounds.size.height : 1;
            int32_t nx = (int32_t)((loc.x / w) * 1000.0);
            int32_t ny = (int32_t)(((h - loc.y) / h) * 1000.0);
            rust_on_click(nx, ny);
        }
    }
    _dragging = NO;
    [self refreshBorderStyle:(self.appDelegateRef.lastTransparent != 0)];
    if (_hovering) {
        [[NSCursor openHandCursor] set];
    } else {
        [[NSCursor arrowCursor] set];
    }
}

- (void)rightMouseDown:(NSEvent *)event {
    if (self.contextMenuRef) {
        [self.appDelegateRef updateStatusMenuText];
        [self.appDelegateRef updateStatsMenuText];
        [NSMenu popUpContextMenu:self.contextMenuRef withEvent:event forView:self];
    }
}

- (void)keyDown:(NSEvent *)event {
    NSString *chars = [[event charactersIgnoringModifiers] lowercaseString];
    if (chars.length == 0) return;
    unichar ch = [chars characterAtIndex:0];
    switch (ch) {
        case 'f': rust_on_action(1); break;
        case 't': rust_on_action(2); break;
        case 'c': rust_on_action(3); break;
        case 'b': rust_on_action(4); break;
        case ' ': rust_on_action(5); break;
        case 'u': rust_on_action(6); break;
        case 's': rust_on_action(8); break;
        case 'e': rust_on_action(9); break;
        case 'j': [self.appDelegateRef openRoomDialog]; break;
        case 'l': [self.appDelegateRef toggleClickThrough]; break;
        case 'm': [self.appDelegateRef toggleSound]; break;
        case 'q':
        case 27:
            [NSApp terminate:nil];
            break;
        default:
            [super keyDown:event];
            break;
    }
}

@end

@implementation CyberCatAppDelegate

- (NSString *)formattedStatusTitle {
    NSString *rawCode = [self.roomCode uppercaseString] ?: @"HOME";
    NSString *code = (self.roomKey.length > 0) ? [NSString stringWithFormat:@"🔐%@", rawCode] : rawCode;
    if (self.connState == 2) {
        return [NSString stringWithFormat:T(STR_STATUS_ONLINE), code, self.onlineCount > 0 ? self.onlineCount : 1];
    } else if (self.connState == 1) {
        return [NSString stringWithFormat:T(STR_STATUS_CONNECTING), code];
    } else {
        return [NSString stringWithFormat:T(STR_STATUS_OFFLINE), code];
    }
}

- (void)updateStatusMenuText {
    if (self.statusMenuItem) {
        self.statusMenuItem.title = [self formattedStatusTitle];
    }
    if (self.statusItem.button) {
        if (self.connState == 2 && self.onlineCount > 1) {
            self.statusItem.button.title = [NSString stringWithFormat:@"🐱%d", self.onlineCount];
        } else {
            self.statusItem.button.title = @"🐱";
        }
    }
}

- (NSMenuItem *)makeItem:(uint8_t)strId action:(SEL)sel {
    NSMenuItem *item = [[NSMenuItem alloc] initWithTitle:T(strId) action:sel keyEquivalent:@""];
    item.target = self;
    return item;
}

- (void)updateStatsMenuText {
    uint32_t ageDays = 1;
    uint8_t stage = 1, satiety = 80, energy = 85, affection = 35, mood = 0;
    rust_get_stats(&ageDays, &stage, &satiety, &energy, &affection, &mood);
    if (mood > 5) mood = 0;
    NSString *moodName = T((uint8_t)(STR_MOOD_CURIOUS + mood));
    if (self.statsHeaderItem) {
        self.statsHeaderItem.title = [NSString stringWithFormat:T(STR_STATS_HEADER_FMT),
                                      (unsigned)ageDays, (unsigned)stage, moodName];
    }
    if (self.statsBarsItem) {
        self.statsBarsItem.title = [NSString stringWithFormat:T(STR_STATS_BARS_FMT),
                                    (unsigned)satiety, (unsigned)energy, (unsigned)affection];
    }
}

- (void)menuNeedsUpdate:(NSMenu *)menu {
    [self updateStatusMenuText];
    [self updateStatsMenuText];
}

- (NSMenu *)buildMenu {
    NSMenu *menu = [[NSMenu alloc] initWithTitle:T(STR_APP_TITLE)];
    menu.delegate = self;

    // Live pet stats & room status at top
    self.statsHeaderItem = [[NSMenuItem alloc] initWithTitle:@"" action:nil keyEquivalent:@""];
    self.statsHeaderItem.enabled = NO;
    [menu addItem:self.statsHeaderItem];

    self.statsBarsItem = [[NSMenuItem alloc] initWithTitle:@"" action:nil keyEquivalent:@""];
    self.statsBarsItem.enabled = NO;
    [menu addItem:self.statsBarsItem];

    self.statusMenuItem = [[NSMenuItem alloc] initWithTitle:[self formattedStatusTitle] action:nil keyEquivalent:@""];
    self.statusMenuItem.enabled = NO;
    [menu addItem:self.statusMenuItem];
    [menu addItem:[NSMenuItem separatorItem]];

    [menu addItem:[self makeItem:STR_MENU_FEED action:@selector(actFeed:)]];
    [menu addItem:[self makeItem:STR_MENU_HABIT action:@selector(actHabit:)]];
    [menu addItem:[self makeItem:STR_MENU_VISITOR action:@selector(actVisitor:)]];
    [menu addItem:[NSMenuItem separatorItem]];

    [menu addItem:[self makeItem:STR_MENU_JOIN_ROOM action:@selector(actJoinRoom:)]];
    [menu addItem:[self makeItem:STR_MENU_COPY_LINK action:@selector(actCopyLink:)]];
    [menu addItem:[self makeItem:STR_MENU_SUMMON action:@selector(actSummon:)]];
    [menu addItem:[self makeItem:STR_MENU_SEND_CAT action:@selector(actSendCat:)]];
    [menu addItem:[NSMenuItem separatorItem]];

    [menu addItem:[self makeItem:STR_MENU_THEME action:@selector(actTheme:)]];
    [menu addItem:[self makeItem:STR_MENU_COLOR action:@selector(actColor:)]];
    [menu addItem:[self makeItem:STR_MENU_TOGGLE_BG action:@selector(actBg:)]];
    [menu addItem:[NSMenuItem separatorItem]];

    [menu addItem:[self makeItem:STR_MENU_SIZE_SMALL action:@selector(actSize240:)]];
    [menu addItem:[self makeItem:STR_MENU_SIZE_MEDIUM action:@selector(actSize320:)]];
    [menu addItem:[self makeItem:STR_MENU_SIZE_LARGE action:@selector(actSize400:)]];

    self.lockMenuItem = [self makeItem:STR_MENU_CLICK_THROUGH action:@selector(actClickThrough:)];
    self.lockMenuItem.state = self.clickThrough ? NSControlStateValueOn : NSControlStateValueOff;
    [menu addItem:self.lockMenuItem];

    self.soundMenuItem = [self makeItem:STR_MENU_SOUND action:@selector(actToggleSound:)];
    self.soundMenuItem.state = rust_get_sound_enabled() ? NSControlStateValueOn : NSControlStateValueOff;
    [menu addItem:self.soundMenuItem];
    [menu addItem:[NSMenuItem separatorItem]];

    NSMenuItem *langRoot = [[NSMenuItem alloc] initWithTitle:T(STR_MENU_LANG) action:nil keyEquivalent:@""];
    NSMenu *langSub = [[NSMenu alloc] initWithTitle:T(STR_MENU_LANG)];
    NSArray<NSString *> *langNames = @[@"中文", @"English", @"日本語", @"한국어"];
    uint8_t curLang = rust_get_lang();
    for (NSUInteger i = 0; i < langNames.count; i++) {
        NSMenuItem *li = [[NSMenuItem alloc] initWithTitle:langNames[i] action:@selector(actPickLang:) keyEquivalent:@""];
        li.target = self;
        li.tag = (NSInteger)i;
        li.state = (curLang == (uint8_t)i) ? NSControlStateValueOn : NSControlStateValueOff;
        [langSub addItem:li];
    }
    langRoot.submenu = langSub;
    [menu addItem:langRoot];

    [menu addItem:[self makeItem:STR_MENU_RESET_POS action:@selector(actResetPos:)]];
    [menu addItem:[self makeItem:STR_MENU_QUIT action:@selector(actQuit:)]];

    return menu;
}

- (void)rebuildMenus {
    self.sharedMenu = [self buildMenu];
    self.catView.contextMenuRef = self.sharedMenu;
    self.statusItem.menu = self.sharedMenu;
    [self updateStatusMenuText];
    [self updateStatsMenuText];
}

// =========================================================================
// Native NSURLSessionWebSocketTask Room Sync (zero external crates!)
// =========================================================================

static NSString *deriveRoomKeyHash32(NSString *roomCode, NSString *passkey) {
    if (!passkey || passkey.length == 0) return nil;
    NSString *raw = [NSString stringWithFormat:@"ccv2:%@:%@", roomCode ?: @"home", passkey];
    NSData *data = [raw dataUsingEncoding:NSUTF8StringEncoding];
    if (!data) return nil;
    uint8_t digest[CC_SHA256_DIGEST_LENGTH];
    CC_SHA256(data.bytes, (CC_LONG)data.length, digest);
    NSMutableString *hex = [NSMutableString stringWithCapacity:32];
    for (int i = 0; i < 16; i++) {
        [hex appendFormat:@"%02x", digest[i]];
    }
    return hex;
}

- (void)connectRoom {
    self.wsGen += 1;
    uint64_t myGen = self.wsGen;

    if (self.wsTask) {
        [self.wsTask cancelWithCloseCode:NSURLSessionWebSocketCloseCodeNormalClosure reason:nil];
        self.wsTask = nil;
    }

    self.connState = 1; // connecting
    [self updateStatusMenuText];

    NSString *base = self.serverUrl ?: @"https://cyber-cat.jackgametest.workers.dev";
    NSString *wsBase = base;
    if ([base hasPrefix:@"https://"]) {
        wsBase = [@"wss://" stringByAppendingString:[base substringFromIndex:8]];
    } else if ([base hasPrefix:@"http://"]) {
        wsBase = [@"ws://" stringByAppendingString:[base substringFromIndex:7]];
    }
    NSString *encodedRoom = [self.roomCode stringByAddingPercentEncodingWithAllowedCharacters:[NSCharacterSet URLQueryAllowedCharacterSet]] ?: @"home";
    NSString *encodedDev = [self.deviceId stringByAddingPercentEncodingWithAllowedCharacters:[NSCharacterSet URLQueryAllowedCharacterSet]] ?: @"node";
    NSString *encodedLabel = [(self.deviceLabel.length > 0 ? self.deviceLabel : @"Spot") stringByAddingPercentEncodingWithAllowedCharacters:[NSCharacterSet URLQueryAllowedCharacterSet]] ?: @"Spot";
    // Privacy: omit device `kind` so hardware/OS type is never exposed on the wire!
    NSString *urlStr = [NSString stringWithFormat:@"%@/ws?room=%@&deviceId=%@&label=%@", wsBase, encodedRoom, encodedDev, encodedLabel];
    NSURL *url = [NSURL URLWithString:urlStr];
    if (!url) {
        self.connState = 0;
        [self updateStatusMenuText];
        return;
    }

    NSMutableURLRequest *req = [NSMutableURLRequest requestWithURL:url];
    req.timeoutInterval = 15.0;
    // Match Cloudflare Worker's strict same-origin check & Sec-WebSocket-Protocol token + optional room passkey!
    [req setValue:base forHTTPHeaderField:@"Origin"];
    NSString *keyHash = deriveRoomKeyHash32(self.roomCode, self.roomKey);
    NSString *proto = keyHash.length > 0
        ? [NSString stringWithFormat:@"cybercat.v1, tok.%@, key.%@", self.sessionToken ?: @"", keyHash]
        : [NSString stringWithFormat:@"cybercat.v1, tok.%@", self.sessionToken ?: @""];
    [req setValue:proto forHTTPHeaderField:@"Sec-WebSocket-Protocol"];

    if (!self.wsSession) {
        NSURLSessionConfiguration *cfg = [NSURLSessionConfiguration ephemeralSessionConfiguration];
        cfg.waitsForConnectivity = YES;
        self.wsSession = [NSURLSession sessionWithConfiguration:cfg delegate:self delegateQueue:[NSOperationQueue mainQueue]];
    }

    self.wsTask = [self.wsSession webSocketTaskWithRequest:req];
    [self.wsTask resume];
    [self listenLoopForGen:myGen];
}

- (void)listenLoopForGen:(uint64_t)gen {
    __weak CyberCatAppDelegate *weakSelf = self;
    [self.wsTask receiveMessageWithCompletionHandler:^(NSURLSessionWebSocketMessage *message, NSError *error) {
        dispatch_async(dispatch_get_main_queue(), ^{
            CyberCatAppDelegate *strongSelf = weakSelf;
            if (!strongSelf || strongSelf.wsGen != gen) return;
            if (error) {
                fprintf(stderr, "[ws] error: %s\n", [[error localizedDescription] UTF8String]);
                fflush(stderr);
                [strongSelf handleWsDisconnectForGen:gen];
                return;
            }
            if (message.type == NSURLSessionWebSocketMessageTypeString && message.string) {
                [strongSelf handleWsMessage:message.string];
            }
            [strongSelf listenLoopForGen:gen];
        });
    }];
}

- (void)handleWsDisconnectForGen:(uint64_t)gen {
    if (self.wsGen != gen) return;
    self.connState = 0;
    self.onlineCount = 1;
    rust_room_offline();
    [self updateStatusMenuText];

    __weak CyberCatAppDelegate *weakSelf = self;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(4.0 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
        CyberCatAppDelegate *strongSelf = weakSelf;
        if (strongSelf && strongSelf.wsGen == gen) {
            [strongSelf connectRoom];
        }
    });
}

- (void)URLSession:(NSURLSession *)session
     webSocketTask:(NSURLSessionWebSocketTask *)webSocketTask
didOpenWithProtocol:(NSString *)protocol {
    if (webSocketTask != self.wsTask) return;
    self.connState = 2;
    fprintf(stderr, "[ws] connected room=#%s protocol=%s\n",
            [self.roomCode UTF8String], protocol ? [protocol UTF8String] : "none");
    fflush(stderr);
    [self updateStatusMenuText];
}

- (void)URLSession:(NSURLSession *)session
     webSocketTask:(NSURLSessionWebSocketTask *)webSocketTask
  didCloseWithCode:(NSURLSessionWebSocketCloseCode)closeCode
            reason:(NSData *)reason {
    if (webSocketTask != self.wsTask) return;
    [self handleWsDisconnectForGen:self.wsGen];
}

- (void)sendWsJson:(NSString *)json {
    if (!self.wsTask || self.connState != 2 || !json) return;
    NSURLSessionWebSocketMessage *msg = [[NSURLSessionWebSocketMessage alloc] initWithString:json];
    [self.wsTask sendMessage:msg completionHandler:^(NSError *error) {
        (void)error;
    }];
}

static CGImageRef createCGImageFromRGBA(const uint8_t *rgba, int w, int h, CGColorSpaceRef srgb) {
    if (!rgba || w <= 0 || h <= 0) return NULL;
    size_t byteLen = (size_t)w * (size_t)h * 4;
    CFDataRef data = CFDataCreate(kCFAllocatorDefault, rgba, (CFIndex)byteLen);
    if (!data) return NULL;
    CGDataProviderRef provider = CGDataProviderCreateWithCFData(data);
    CFRelease(data);
    if (!provider) return NULL;
    CGImageRef img = CGImageCreate(
        (size_t)w, (size_t)h, 8, 32, (size_t)w * 4, srgb,
        kCGBitmapByteOrder32Big | kCGImageAlphaPremultipliedLast,
        provider, NULL, true, kCGRenderingIntentDefault
    );
    CGDataProviderRelease(provider);
    return img;
}

static void extractMask64(const uint8_t *rgba128, uint8_t mask[64 * 64], int *outCnt, double *outCx, double *outCy) {
    memset(mask, 0, 64 * 64);
    double sx = 0, sy = 0;
    int cnt = 0;
    for (int gy = 0; gy < 64; gy++) {
        for (int gx = 0; gx < 64; gx++) {
            int x0 = gx * 2, y0 = gy * 2;
            uint8_t a0 = rgba128[(y0 * 128 + x0) * 4 + 3];
            uint8_t a1 = rgba128[(y0 * 128 + x0 + 1) * 4 + 3];
            uint8_t a2 = rgba128[((y0 + 1) * 128 + x0) * 4 + 3];
            uint8_t a3 = rgba128[((y0 + 1) * 128 + x0 + 1) * 4 + 3];
            if (a0 > 24 || a1 > 24 || a2 > 24 || a3 > 24) {
                mask[gy * 64 + gx] = 1;
                sx += (double)(x0 + 1);
                sy += (double)(y0 + 1);
                cnt++;
            }
        }
    }
    *outCnt = cnt;
    *outCx = cnt > 0 ? sx / (double)cnt : 64.0;
    *outCy = cnt > 0 ? sy / (double)cnt : 64.0;
}

static void findContactJoint64(
    const uint8_t *partMask,
    const uint8_t *bodyMask,
    double fallbackX,
    double fallbackY,
    CGFloat *outPx,
    CGFloat *outPy
) {
    if (!partMask || !bodyMask) {
        *outPx = (CGFloat)fallbackX;
        *outPy = (CGFloat)fallbackY;
        return;
    }
    double ovX = 0, ovY = 0;
    int ovCnt = 0;
    for (int y = 0; y < 64; y++) {
        int row = y * 64;
        for (int x = 0; x < 64; x++) {
            if (partMask[row + x] && bodyMask[row + x]) {
                ovX += (double)(x * 2 + 1);
                ovY += (double)(y * 2 + 1);
                ovCnt++;
            }
        }
    }
    if (ovCnt >= 2) {
        *outPx = (CGFloat)(ovX / (double)ovCnt);
        *outPy = (CGFloat)(ovY / (double)ovCnt);
        return;
    }

    int pPts[256][2], bPts[256][2];
    int pAll = 0, bAll = 0;
    for (int i = 0; i < 4096; i++) {
        if (partMask[i]) pAll++;
        if (bodyMask[i]) bAll++;
    }
    if (pAll == 0 || bAll == 0) {
        *outPx = (CGFloat)fallbackX;
        *outPy = (CGFloat)fallbackY;
        return;
    }
    int pStep = MAX(1, pAll / 180);
    int bStep = MAX(1, bAll / 180);
    int pLen = 0, bLen = 0, pi = 0, bi = 0;
    for (int y = 0; y < 64; y++) {
        for (int x = 0; x < 64; x++) {
            int idx = y * 64 + x;
            if (partMask[idx]) {
                if ((pi++ % pStep) == 0 && pLen < 256) {
                    pPts[pLen][0] = x;
                    pPts[pLen][1] = y;
                    pLen++;
                }
            }
            if (bodyMask[idx]) {
                if ((bi++ % bStep) == 0 && bLen < 256) {
                    bPts[bLen][0] = x;
                    bPts[bLen][1] = y;
                    bLen++;
                }
            }
        }
    }
    int minD2 = 1 << 28;
    for (int i = 0; i < pLen; i++) {
        for (int j = 0; j < bLen; j++) {
            int dx = pPts[i][0] - bPts[j][0];
            int dy = pPts[i][1] - bPts[j][1];
            int d2 = dx * dx + dy * dy;
            if (d2 < minD2) minD2 = d2;
        }
    }
    double thresh = (sqrt((double)minD2) + 1.8);
    double thresh2 = thresh * thresh;
    double sX = 0, sY = 0;
    int sCnt = 0;
    for (int i = 0; i < pLen; i++) {
        for (int j = 0; j < bLen; j++) {
            int dx = pPts[i][0] - bPts[j][0];
            int dy = pPts[i][1] - bPts[j][1];
            if ((double)(dx * dx + dy * dy) <= thresh2) {
                sX += (double)(pPts[i][0] + bPts[j][0]);
                sY += (double)(pPts[i][1] + bPts[j][1]);
                sCnt++;
            }
        }
    }
    if (sCnt > 0) {
        *outPx = (CGFloat)(sX / (double)sCnt);
        *outPy = (CGFloat)(sY / (double)sCnt);
    } else {
        *outPx = (CGFloat)fallbackX;
        *outPy = (CGFloat)fallbackY;
    }
}

/// Decode a web hand-drawn custom cat (`data:image/png;base64,...`, 4-part RIG_MAGIC atlas OR legacy 256x256)
/// into full-resolution 32-bit RGBA CoreGraphics layers with adaptive anatomical joints (zero color shift, zero tearing!).
static HdCatSprite *decodeHdCatSprite(NSString *dataUrl, CGColorSpaceRef srgb) {
    if (![dataUrl isKindOfClass:[NSString class]]) return nil;
    if (dataUrl.length > 72000) return nil;
    NSRange comma = [dataUrl rangeOfString:@","];
    if (comma.location == NSNotFound) return nil;
    NSString *b64 = [dataUrl substringFromIndex:comma.location + 1];
    NSData *imgBytes = [[NSData alloc] initWithBase64EncodedString:b64 options:NSDataBase64DecodingIgnoreUnknownCharacters];
    if (!imgBytes || imgBytes.length < 24 || imgBytes.length > 56000) return nil;

    NSBitmapImageRep *rep = [NSBitmapImageRep imageRepWithData:imgBytes];
    if (!rep) {
        NSImage *nsImg = [[NSImage alloc] initWithData:imgBytes];
        if (!nsImg) return nil;
        CGImageRef cgTmp = [nsImg CGImageForProposedRect:NULL context:nil hints:nil];
        if (!cgTmp) return nil;
        rep = [[NSBitmapImageRep alloc] initWithCGImage:cgTmp];
    }
    CGImageRef cgImg = [rep CGImage];
    if (!cgImg) return nil;
    size_t imgW = CGImageGetWidth(cgImg);
    size_t imgH = CGImageGetHeight(cgImg);
    if (imgW == 0 || imgH == 0 || imgW > 512 || imgH > 512) return nil;

    // Retag with sRGB so macOS Display P3 ICC color matching NEVER alters the 4 RIG_MAGIC header pixels!
    CGImageRef rawImg = CGImageCreateCopyWithColorSpace(cgImg, srgb);
    if (!rawImg) rawImg = CGImageRetain(cgImg);

    const int A = 256;
    uint8_t *atlas = (uint8_t *)calloc((size_t)A * (size_t)A * 4, 1);
    if (!atlas) {
        CGImageRelease(rawImg);
        return nil;
    }

    CGContextRef ctx = CGBitmapContextCreate(
        atlas, A, A, 8, A * 4, srgb,
        kCGBitmapByteOrder32Big | kCGImageAlphaPremultipliedLast
    );
    if (!ctx) {
        CGImageRelease(rawImg);
        free(atlas);
        return nil;
    }
    CGContextSetInterpolationQuality(ctx, kCGInterpolationNone);
    CGContextDrawImage(ctx, CGRectMake(0, 0, A, A), rawImg);
    CGContextRelease(ctx);
    CGImageRelease(rawImg);

    static const uint8_t kMagic[4][3] = {
        {87, 255, 255},
        {255, 94, 247},
        {255, 228, 36},
        {87, 238, 82},
    };
    BOOL isRig4 = YES;
    for (int i = 0; i < 4; i++) {
        const uint8_t *p = &atlas[i * 4];
        if (p[3] < 210 ||
            abs((int)p[0] - (int)kMagic[i][0]) > 14 ||
            abs((int)p[1] - (int)kMagic[i][1]) > 14 ||
            abs((int)p[2] - (int)kMagic[i][2]) > 14) {
            isRig4 = NO;
            break;
        }
    }

    HdCatSprite *spr = [[HdCatSprite alloc] init];

    if (isRig4) {
        spr.isRig4 = YES;
        for (int i = 0; i < 4; i++) memset(&atlas[i * 4], 0, 4);

        // Extract 4 full-res 128x128 quadrants: body(0,0), head(128,0), tail(0,128), legs(128,128)
        uint8_t *parts[4];
        for (int q = 0; q < 4; q++) {
            parts[q] = (uint8_t *)calloc(128 * 128 * 4, 1);
        }
        const int qxy[4][2] = { {0, 0}, {128, 0}, {0, 128}, {128, 128} };
        for (int q = 0; q < 4; q++) {
            int qx = qxy[q][0], qy = qxy[q][1];
            for (int y = 0; y < 128; y++) {
                memcpy(&parts[q][y * 128 * 4], &atlas[((qy + y) * A + qx) * 4], 128 * 4);
            }
        }

        // Auto-detect facing from head vs body centroid and normalize to canonical RIGHT-facing
        uint8_t masks[4][64 * 64];
        int cnts[4];
        double cxs[4], cys[4];
        for (int q = 0; q < 4; q++) {
            extractMask64(parts[q], masks[q], &cnts[q], &cxs[q], &cys[q]);
        }
        BOOL flipH = NO;
        if (cnts[1] > 0 && cnts[0] > 0) {
            if (cxs[1] < cxs[0] - 4.0) flipH = YES;
        } else if (cnts[2] > 0 && cnts[0] > 0) {
            if (cxs[2] > cxs[0] + 4.0) flipH = YES;
        } else if (cnts[1] > 0 && cnts[2] > 0) {
            if (cxs[1] < cxs[2] - 4.0) flipH = YES;
        }
        if (flipH) {
            uint8_t rowBuf[128 * 4];
            for (int q = 0; q < 4; q++) {
                for (int y = 0; y < 128; y++) {
                    uint8_t *row = &parts[q][y * 128 * 4];
                    for (int x = 0; x < 128; x++) {
                        memcpy(&rowBuf[(127 - x) * 4], &row[x * 4], 4);
                    }
                    memcpy(row, rowBuf, 128 * 4);
                }
                extractMask64(parts[q], masks[q], &cnts[q], &cxs[q], &cys[q]);
            }
        }

        // Compute tight union bounding box across all 4 layers in 128x128 space
        int uMinX = 128, uMaxX = -1, uMinY = 128, uMaxY = -1;
        int lMinX = 128, lMaxX = -1, lMinY = 128, lMaxY = -1;
        for (int q = 0; q < 4; q++) {
            for (int y = 0; y < 128; y++) {
                for (int x = 0; x < 128; x++) {
                    if (parts[q][(y * 128 + x) * 4 + 3] > 20) {
                        if (x < uMinX) uMinX = x;
                        if (x > uMaxX) uMaxX = x;
                        if (y < uMinY) uMinY = y;
                        if (y > uMaxY) uMaxY = y;
                        if (q == 3) {
                            if (x < lMinX) lMinX = x;
                            if (x > lMaxX) lMaxX = x;
                            if (y < lMinY) lMinY = y;
                            if (y > lMaxY) lMaxY = y;
                        }
                    }
                }
            }
        }

        if (uMaxX < uMinX || uMaxY < uMinY) {
            for (int q = 0; q < 4; q++) free(parts[q]);
            free(atlas);
            return nil;
        }

        spr.anchorX = (CGFloat)(uMinX + uMaxX + 1) * 0.5;
        spr.anchorY = (CGFloat)(uMaxY + 1);
        spr.unionW = (CGFloat)(uMaxX - uMinX + 1);
        spr.unionH = (CGFloat)(uMaxY - uMinY + 1);
        spr.bodyCx = (CGFloat)(cnts[0] > 0 ? cxs[0] : spr.anchorX);
        spr.bodyCy = (CGFloat)(cnts[0] > 0 ? cys[0] : (uMinY + uMaxY) * 0.5);

        const uint8_t *bodyMask = cnts[0] > 0 ? masks[0] : NULL;
        CGFloat px = 64, py = 64;
        findContactJoint64(masks[1], bodyMask, cxs[1], cys[1], &px, &py);
        spr.headPx = px; spr.headPy = py;
        findContactJoint64(masks[2], bodyMask, cxs[2], cys[2], &px, &py);
        spr.tailPx = px; spr.tailPy = py;

        // BFS connected-component split of legs into hind & front (never chops asymmetric legs in half!)
        uint8_t *hindRgba = (uint8_t *)calloc(128 * 128 * 4, 1);
        uint8_t *frontRgba = (uint8_t *)calloc(128 * 128 * 4, 1);
        if (cnts[3] > 0 && lMaxX >= lMinX) {
            uint8_t visited[64 * 64] = {0};
            int compIdMap[64 * 64];
            for (int i = 0; i < 4096; i++) compIdMap[i] = -1;
            double compCx[64];
            int compCount = 0;
            int queue[4096];
            for (int y = 0; y < 64 && compCount < 64; y++) {
                for (int x = 0; x < 64 && compCount < 64; x++) {
                    int start = y * 64 + x;
                    if (!masks[3][start] || visited[start]) continue;
                    int qh = 0, qt = 0;
                    queue[qt++] = start;
                    visited[start] = 1;
                    double sx = 0;
                    int cells = 0;
                    int cid = compCount;
                    while (qh < qt) {
                        int idx = queue[qh++];
                        int cx0 = idx % 64, cy0 = idx / 64;
                        compIdMap[idx] = cid;
                        sx += (double)cx0;
                        cells++;
                        int nbrs[4] = {
                            cx0 > 0 ? idx - 1 : -1,
                            cx0 + 1 < 64 ? idx + 1 : -1,
                            cy0 > 0 ? idx - 64 : -1,
                            cy0 + 1 < 64 ? idx + 64 : -1,
                        };
                        for (int k = 0; k < 4; k++) {
                            int ni = nbrs[k];
                            if (ni >= 0 && masks[3][ni] && !visited[ni]) {
                                visited[ni] = 1;
                                queue[qt++] = ni;
                            }
                        }
                    }
                    if (cells >= 2) {
                        compCx[compCount++] = sx / (double)cells;
                    }
                }
            }

            if (compCount >= 2) {
                int order[64];
                for (int i = 0; i < compCount; i++) order[i] = i;
                for (int i = 0; i < compCount; i++) {
                    for (int j = i + 1; j < compCount; j++) {
                        if (compCx[order[j]] < compCx[order[i]]) {
                            int tmp = order[i]; order[i] = order[j]; order[j] = tmp;
                        }
                    }
                }
                int split = compCount / 2;
                uint8_t isHind[64] = {0};
                for (int i = 0; i < split; i++) isHind[order[i]] = 1;
                for (int y = 0; y < 128; y++) {
                    int gy = y >> 1;
                    for (int x = 0; x < 128; x++) {
                        int cid = compIdMap[gy * 64 + (x >> 1)];
                        if (cid < 0) continue;
                        const uint8_t *sp = &parts[3][(y * 128 + x) * 4];
                        if (sp[3] <= 12) continue;
                        if (isHind[cid]) {
                            memcpy(&hindRgba[(y * 128 + x) * 4], sp, 4);
                        } else {
                            memcpy(&frontRgba[(y * 128 + x) * 4], sp, 4);
                        }
                    }
                }
            } else {
                // Single merged leg blob: split at lowest vertical ink valley in middle 30%..70%
                int bw = lMaxX - lMinX + 1;
                int xLo = lMinX + (bw * 3) / 10;
                int xHi = lMinX + (bw * 7) / 10;
                int bestX = (lMinX + lMaxX) / 2;
                int minInk = 1 << 20;
                for (int x = xLo; x <= xHi; x++) {
                    int gx = MIN(63, x >> 1);
                    int ink = 0;
                    for (int gy = 0; gy < 64; gy++) ink += masks[3][gy * 64 + gx];
                    if (ink < minInk) { minInk = ink; bestX = x; }
                }
                for (int y = 0; y < 128; y++) {
                    for (int x = 0; x < 128; x++) {
                        const uint8_t *sp = &parts[3][(y * 128 + x) * 4];
                        if (sp[3] <= 12) continue;
                        if (x <= bestX) {
                            memcpy(&hindRgba[(y * 128 + x) * 4], sp, 4);
                        } else {
                            memcpy(&frontRgba[(y * 128 + x) * 4], sp, 4);
                        }
                    }
                }
            }
        }

        uint8_t hindMask[64 * 64], frontMask[64 * 64];
        int hCnt = 0, fCnt = 0;
        double hCx = 50, hCy = 90, fCx = 78, fCy = 90;
        extractMask64(hindRgba, hindMask, &hCnt, &hCx, &hCy);
        extractMask64(frontRgba, frontMask, &fCnt, &fCx, &fCy);
        findContactJoint64(hindMask, bodyMask, hCx, lMinY < 128 ? (double)lMinY : hCy, &px, &py);
        spr.hindPx = px; spr.hindPy = py;
        findContactJoint64(frontMask, bodyMask, fCx, lMinY < 128 ? (double)lMinY : fCy, &px, &py);
        spr.frontPx = px; spr.frontPy = py;

        if (cnts[0] > 0) spr.bodyImg = createCGImageFromRGBA(parts[0], 128, 128, srgb);
        if (cnts[1] > 0) spr.headImg = createCGImageFromRGBA(parts[1], 128, 128, srgb);
        if (cnts[2] > 0) spr.tailImg = createCGImageFromRGBA(parts[2], 128, 128, srgb);
        if (hCnt > 0) spr.hindImg = createCGImageFromRGBA(hindRgba, 128, 128, srgb);
        if (fCnt > 0) spr.frontImg = createCGImageFromRGBA(frontRgba, 128, 128, srgb);

        free(hindRgba);
        free(frontRgba);
        for (int q = 0; q < 4; q++) free(parts[q]);
        free(atlas);
        return spr;
    }

    // Legacy single-canvas custom drawing (full 256x256 HD RGBA, tightly measured!)
    spr.isRig4 = NO;
    int minX = A, maxX = -1, minY = A, maxY = -1;
    for (int y = 0; y < A; y++) {
        for (int x = 0; x < A; x++) {
            if (atlas[(y * A + x) * 4 + 3] > 20) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }
    if (maxX < minX || maxY < minY) {
        free(atlas);
        return nil;
    }
    spr.anchorX = (CGFloat)(minX + maxX + 1) * 0.5;
    spr.anchorY = (CGFloat)(maxY + 1);
    spr.unionW = (CGFloat)(maxX - minX + 1);
    spr.unionH = (CGFloat)(maxY - minY + 1);
    spr.singleImg = createCGImageFromRGBA(atlas, A, A, srgb);
    free(atlas);
    return spr;
}

static void drawPartPivoted(
    CGContextRef ctx,
    CGImageRef img,
    CGFloat anchorX,
    CGFloat anchorY,
    CGFloat px,
    CGFloat py,
    CGFloat angleRad,
    CGFloat dx,
    CGFloat dy
) {
    if (!img) return;
    CGFloat plx = px - anchorX;
    CGFloat ply = anchorY - py;
    CGContextSaveGState(ctx);
    CGContextTranslateCTM(ctx, plx + dx, ply - dy);
    if (fabs(angleRad) > 0.0005) {
        CGContextRotateCTM(ctx, -angleRad);
    }
    CGContextTranslateCTM(ctx, -plx, -ply);
    CGContextDrawImage(ctx, CGRectMake(-anchorX, anchorY - 128.0, 128.0, 128.0), img);
    CGContextRestoreGState(ctx);
}

static void drawHdCatSprite(CGContextRef ctx, HdCatSprite *spr, const CatRenderStateC *cs) {
    if (!ctx || !spr || !cs) return;
    double tSec = (double)cs->t_ms / 1000.0;
    double walkPh = (double)cs->walk_phase_mrad / 1000.0;
    double growth = (double)cs->growth_permille / 1000.0;
    double dir = (cs->facing >= 0) ? 1.0 : -1.0;

    // Target visual size in 480x480 Retina space (96px at adult 1.0x -> ~62px Day 1 -> ~108px Day 58)
    double targetBox = 96.0 * growth;
    double maxDim = fmax(16.0, fmax((double)spr.unionW, (double)spr.unionH));
    double S = targetBox / maxDim;

    // Pose-driven continuous hierarchical skeletal animation (matches Web pixel-cat.js!)
    uint8_t pose = cs->pose;
    double bodyHopY = 0.0;
    double bodySwayX = 0.0;
    double bodyTilt = 0.0;
    double sx = 1.0, sy = 1.0;
    double headRot = 0.0, headDx = 0.0, headDy = 0.0;
    double tailRot = sin(tSec * 2.6) * 0.14;
    double hindRot = 0.0, frontRot = 0.0;
    double spinAngle = 0.0;

    switch (pose) {
        case 1: // Walk
        case 2: { // Zoomies
            double fast = (pose == 2) ? 1.45 : 1.0;
            double sw = sin(walkPh);
            bodyHopY = -fabs(sw) * (pose == 2 ? 7.0 : 3.5);
            bodyTilt = sw * 0.045 * fast;
            hindRot = sw * 0.24 * fast;
            frontRot = -sw * 0.24 * fast;
            tailRot = sin(walkPh * 1.1) * 0.28 * fast;
            headRot = -sw * 0.06 * fast;
            break;
        }
        case 3: // Sleep
            sx = 1.08; sy = 0.72;
            tailRot = 0.22 + sin(tSec * 1.4) * 0.05;
            headRot = 0.14 + sin(tSec * 1.2) * 0.03;
            headDy = 3.0;
            break;
        case 4: // Purr
            bodyHopY = -fabs(sin(tSec * 5.0)) * 2.5;
            headRot = sin(tSec * 5.0) * 0.10;
            tailRot = sin(tSec * 4.5) * 0.22;
            break;
        case 5: // Stretch
            sx = 1.13; sy = 0.86;
            bodyTilt = 0.08;
            headRot = -0.10;
            tailRot = -0.32;
            break;
        case 6: // Groom
            headRot = 0.18 + sin(tSec * 7.0) * 0.11;
            headDy = 2.0;
            frontRot = -0.22 + sin(tSec * 7.0) * 0.08;
            break;
        case 7: // Loaf
            sx = 1.05; sy = 0.85;
            tailRot = 0.16 + sin(tSec * 1.8) * 0.05;
            break;
        case 8: // Yawn
            sy = 1.0 + sin(tSec * 3.0) * 0.05;
            headRot = -0.18;
            break;
        case 9: // Knead
            bodyHopY = -fabs(sin(tSec * 6.0)) * 2.0;
            frontRot = sin(tSec * 8.0) * 0.18;
            headRot = sin(tSec * 4.0) * 0.06;
            break;
        case 10: // Scratch
            hindRot = sin(tSec * 18.0) * 0.30;
            headRot = 0.12 + sin(tSec * 18.0) * 0.05;
            break;
        case 11: // Wiggle (pounce prep)
            bodySwayX = sin(tSec * 20.0) * 3.5;
            sy = 0.88; sx = 1.06;
            tailRot = sin(tSec * 20.0) * 0.30;
            break;
        case 12: // PoopSquat
            bodySwayX = sin(tSec * 16.0) * 2.0;
            sy = 0.88;
            tailRot = -0.28;
            break;
        case 13: // PoopBury
            frontRot = sin(tSec * 14.0) * 0.28;
            bodyTilt = 0.06;
            break;
        case 14: // Tumble
            bodyHopY = -10.0;
            spinAngle = fmod(tSec * 8.0, M_PI * 2.0);
            break;
        case 15: // Dance
            bodyHopY = -fabs(sin(tSec * 10.0)) * 7.0;
            bodySwayX = sin(tSec * 5.0) * 3.0;
            bodyTilt = sin(tSec * 10.0) * 0.10;
            headRot = -sin(tSec * 10.0) * 0.14;
            frontRot = sin(tSec * 10.0) * 0.26;
            hindRot = -sin(tSec * 10.0) * 0.20;
            tailRot = sin(tSec * 10.0) * 0.34;
            break;
        case 16: // Sunbathe
            sy = -0.95; // Belly-up!
            bodyHopY = -targetBox * 0.85;
            hindRot = sin(tSec * 3.2) * 0.14;
            frontRot = -sin(tSec * 3.2) * 0.14;
            break;
        case 17: // Fight
            bodyHopY = -fabs(sin(tSec * 12.0)) * 6.0;
            frontRot = -0.32 + sin(tSec * 18.0) * 0.26;
            tailRot = -0.35;
            break;
        default: // Sit / idle breathing
            sy = 1.0 + sin(tSec * 2.4) * 0.022;
            headRot = sin(tSec * 1.7) * 0.04;
            break;
    }

    CGFloat catX480 = (CGFloat)cs->screen_x * (CGFloat)kRetinaScale + (CGFloat)bodySwayX;
    CGFloat catY480 = (CGFloat)cs->screen_y * (CGFloat)kRetinaScale + (CGFloat)bodyHopY;
    CGFloat cgFloorY = (CGFloat)kSurfaceSize - catY480;

    CGContextSaveGState(ctx);
    CGContextSetInterpolationQuality(ctx, kCGInterpolationHigh);
    CGContextSetAllowsAntialiasing(ctx, true);
    CGContextSetShouldAntialias(ctx, true);

    CGContextTranslateCTM(ctx, catX480, cgFloorY);
    if (fabs(spinAngle) > 0.001) {
        CGFloat halfH = (CGFloat)(spr.unionH * S * 0.5);
        CGContextTranslateCTM(ctx, 0.0, halfH);
        CGContextRotateCTM(ctx, -spinAngle * dir);
        CGContextTranslateCTM(ctx, 0.0, -halfH);
    }
    CGContextScaleCTM(ctx, (CGFloat)(dir * S * sx), (CGFloat)(S * sy));

    if (spr.isRig4) {
        if (fabs(bodyTilt) > 0.0005) {
            CGFloat blx = spr.bodyCx - spr.anchorX;
            CGFloat bly = spr.anchorY - spr.bodyCy;
            CGContextTranslateCTM(ctx, blx, bly);
            CGContextRotateCTM(ctx, -bodyTilt);
            CGContextTranslateCTM(ctx, -blx, -bly);
        }
        // Painter order: tail -> hindLegs -> frontLegs -> body -> head (watertight continuous joints!)
        drawPartPivoted(ctx, spr.tailImg, spr.anchorX, spr.anchorY, spr.tailPx, spr.tailPy, tailRot, 0, 0);
        drawPartPivoted(ctx, spr.hindImg, spr.anchorX, spr.anchorY, spr.hindPx, spr.hindPy, hindRot, 0, 0);
        drawPartPivoted(ctx, spr.frontImg, spr.anchorX, spr.anchorY, spr.frontPx, spr.frontPy, frontRot, 0, 0);
        if (spr.bodyImg) {
            CGContextDrawImage(ctx, CGRectMake(-spr.anchorX, spr.anchorY - 128.0, 128.0, 128.0), spr.bodyImg);
        }
        drawPartPivoted(ctx, spr.headImg, spr.anchorX, spr.anchorY, spr.headPx, spr.headPy, headRot, headDx, headDy);
    } else if (spr.singleImg) {
        if (fabs(bodyTilt) > 0.0005) {
            CGFloat midY = spr.unionH * 0.5;
            CGContextTranslateCTM(ctx, 0.0, midY);
            CGContextRotateCTM(ctx, -bodyTilt);
            CGContextTranslateCTM(ctx, 0.0, -midY);
        }
        CGContextDrawImage(ctx, CGRectMake(-spr.anchorX, spr.anchorY - 256.0, 256.0, 256.0), spr.singleImg);
    }

    CGContextRestoreGState(ctx);
}

- (void)applySpriteForCatId:(NSString *)catId rev:(NSInteger)rev dataUrl:(id)rawSprite {
    if (![catId isKindOfClass:[NSString class]] || catId.length == 0) return;
    uint64_t h = fnv1a_hash([catId UTF8String]);
    [self.pendingSpriteReqs removeObject:catId];
    self.spriteRevMap[catId] = @(rev);

    if ([rawSprite isKindOfClass:[NSString class]] && [(NSString *)rawSprite hasPrefix:@"data:image/"]) {
        HdCatSprite *hd = decodeHdCatSprite((NSString *)rawSprite, self.srgbSpace);
        if (hd) {
            if (self.hdSprites.count >= 6 && !self.hdSprites[@(h)]) {
                [self.hdSprites removeAllObjects];
            }
            self.hdSprites[@(h)] = hd;
            rust_set_cat_hd_sprite(h, 1);
            fprintf(stderr, "[ws] HD custom sprite decoded cat=%s rev=%ld mode=%s size=%.0fx%.0f\n",
                    [catId UTF8String], (long)rev, hd.isRig4 ? "rig4" : "legacy",
                    (double)hd.unionW, (double)hd.unionH);
            fflush(stderr);
            return;
        }
    }
    [self.hdSprites removeObjectForKey:@(h)];
    rust_set_cat_hd_sprite(h, 0);
    rust_set_cat_sprite(h, NULL, 0);
}

- (void)sendWsDict:(NSDictionary *)dict {
    if (!dict) return;
    NSError *err = nil;
    NSData *data = [NSJSONSerialization dataWithJSONObject:dict options:0 error:&err];
    if (err || !data) return;
    NSString *json = [[NSString alloc] initWithData:data encoding:NSUTF8StringEncoding];
    if (json) [self sendWsJson:json];
}

- (void)handleWsMessage:(NSString *)text {
    // Security guard: cap incoming WS frame size before JSON parsing
    if (!text || text.length > 85000) return;
    NSData *data = [text dataUsingEncoding:NSUTF8StringEncoding];
    if (!data) return;
    NSError *err = nil;
    id obj = [NSJSONSerialization JSONObjectWithData:data options:0 error:&err];
    if (err || ![obj isKindOfClass:[NSDictionary class]]) return;
    NSDictionary *dict = (NSDictionary *)obj;
    NSString *type = dict[@"type"];
    if (![type isKindOfClass:[NSString class]]) return;

    if ([type isEqualToString:@"sprite_update"]) {
        NSString *cid = [dict[@"catId"] isKindOfClass:[NSString class]] ? dict[@"catId"] : @"";
        NSInteger rev = [dict[@"spriteRev"] respondsToSelector:@selector(integerValue)] ? [dict[@"spriteRev"] integerValue] : 0;
        [self applySpriteForCatId:cid rev:rev dataUrl:dict[@"customSprite"]];
        return;
    }

    if ([type isEqualToString:@"snapshot"] || [type isEqualToString:@"transfer"]) {
        self.connState = 2;
        NSArray *devices = [dict[@"devices"] isKindOfClass:[NSArray class]] ? dict[@"devices"] : @[];
        int online = (int)devices.count;
        if (online < 1) online = 1;
        self.onlineCount = online;

        BOOL autoRoam = [dict[@"autoRoam"] respondsToSelector:@selector(boolValue)]
            ? [dict[@"autoRoam"] boolValue]
            : YES;

        NSArray *cats = [dict[@"cats"] isKindOfClass:[NSArray class]] ? dict[@"cats"] : @[];
        RemoteCatInfoC buf[6];
        size_t count = 0;

        for (id item in cats) {
            if (![item isKindOfClass:[NSDictionary class]]) continue;
            NSDictionary *c = (NSDictionary *)item;
            NSString *cid = [c[@"id"] isKindOfClass:[NSString class]] ? c[@"id"] : @"cat";
            NSInteger rev = [c[@"spriteRev"] respondsToSelector:@selector(integerValue)] ? [c[@"spriteRev"] integerValue] : 0;
            BOOL hasSprite = [c[@"hasSprite"] respondsToSelector:@selector(boolValue)] ? [c[@"hasSprite"] boolValue] : NO;
            id inlineSprite = c[@"customSprite"];

            // Sync custom hand-drawn PNG sprites for ALL cats in the room (so visiting phone cats look 100% authentic!)
            if ([inlineSprite isKindOfClass:[NSString class]] && [(NSString *)inlineSprite hasPrefix:@"data:image/"]) {
                NSNumber *cachedRev = self.spriteRevMap[cid];
                if (!cachedRev || cachedRev.integerValue < rev || cachedRev.integerValue == 0) {
                    [self applySpriteForCatId:cid rev:MAX(rev, 1) dataUrl:inlineSprite];
                }
            } else if (hasSprite) {
                NSNumber *cachedRev = self.spriteRevMap[cid];
                if ((!cachedRev || cachedRev.integerValue < rev) && ![self.pendingSpriteReqs containsObject:cid]) {
                    [self.pendingSpriteReqs addObject:cid];
                    [self sendWsDict:@{ @"type": @"get_sprite", @"catId": cid }];
                }
            } else {
                if (self.spriteRevMap[cid] != nil) {
                    [self.spriteRevMap removeObjectForKey:cid];
                    uint64_t ch = fnv1a_hash([cid UTF8String]);
                    [self.hdSprites removeObjectForKey:@(ch)];
                    rust_set_cat_hd_sprite(ch, 0);
                    rust_set_cat_sprite(ch, NULL, 0);
                }
            }

            if (count >= 6) continue;
            NSString *hostId = [c[@"hostDeviceId"] isKindOfClass:[NSString class]] ? c[@"hostDeviceId"] : @"";
            if (![hostId isEqualToString:self.deviceId]) continue;

            NSString *ownerId = [c[@"ownerDeviceId"] isKindOfClass:[NSString class]] ? c[@"ownerDeviceId"] : @"";
            NSString *country = [c[@"country"] isKindOfClass:[NSString class]] ? c[@"country"] : @"";
            NSString *entryEdge = [c[@"entryEdge"] isKindOfClass:[NSString class]] ? c[@"entryEdge"] : @"left";
            NSString *mood = [c[@"mood"] isKindOfClass:[NSString class]] ? c[@"mood"] : @"";

            RemoteCatInfoC info;
            info.id_hash = fnv1a_hash([cid UTF8String]);
            info.color_idx = [c[@"colorIdx"] respondsToSelector:@selector(intValue)] ? (uint8_t)([c[@"colorIdx"] intValue] & 0xff) : 0;
            info.age_days = [c[@"ageDays"] respondsToSelector:@selector(unsignedIntValue)] ? [c[@"ageDays"] unsignedIntValue] : 1;
            if (info.age_days < 1) info.age_days = 1;
            info.country[0] = (country.length >= 2) ? (uint8_t)[country characterAtIndex:0] : 0;
            info.country[1] = (country.length >= 2) ? (uint8_t)[country characterAtIndex:1] : 0;
            info.entry_right = [entryEdge isEqualToString:@"right"] ? 1 : 0;
            info.is_own = [ownerId isEqualToString:self.deviceId] ? 1 : 0;
            info.hunger = [c[@"hunger"] respondsToSelector:@selector(intValue)] ? (uint8_t)MAX(0, MIN(100, [c[@"hunger"] intValue])) : 22;
            info.energy = [c[@"energy"] respondsToSelector:@selector(intValue)] ? (uint8_t)MAX(0, MIN(100, [c[@"energy"] intValue])) : 86;
            info.affection = [c[@"affection"] respondsToSelector:@selector(intValue)] ? (uint8_t)MAX(0, MIN(100, [c[@"affection"] intValue])) : 38;
            if ([mood isEqualToString:@"happy"]) {
                info.mood_code = 1;
            } else if ([mood isEqualToString:@"purring"]) {
                info.mood_code = 2;
            } else if ([mood isEqualToString:@"playful"]) {
                info.mood_code = 3;
            } else if ([mood isEqualToString:@"sleepy"]) {
                info.mood_code = 4;
            } else if ([mood isEqualToString:@"hungry"]) {
                info.mood_code = 5;
            } else {
                info.mood_code = 0;
            }
            buf[count++] = info;
        }

        rust_room_sync(buf, count, (uint8_t)(online > 255 ? 255 : online), autoRoam ? 1 : 0);
        [self updateStatusMenuText];
        [self updateStatsMenuText];
    }
}

- (void)openRoomDialog {
    [NSApp activateIgnoringOtherApps:YES];

    NSAlert *alert = [[NSAlert alloc] init];
    alert.messageText = T(STR_DIALOG_ROOM_TITLE);
    alert.informativeText = T(STR_DIALOG_ROOM_MSG);
    [alert addButtonWithTitle:T(STR_DIALOG_CONNECT)];
    [alert addButtonWithTitle:T(STR_DIALOG_CANCEL)];

    NSView *acc = [[NSView alloc] initWithFrame:NSMakeRect(0, 0, 320, 122)];
    NSTextField *roomField = [[NSTextField alloc] initWithFrame:NSMakeRect(0, 94, 320, 24)];
    roomField.stringValue = self.roomCode ?: @"home";
    roomField.placeholderString = T(STR_DIALOG_ROOM_PH);
    [acc addSubview:roomField];

    NSSecureTextField *keyField = [[NSSecureTextField alloc] initWithFrame:NSMakeRect(0, 64, 320, 24)];
    keyField.stringValue = self.roomKey ?: @"";
    keyField.placeholderString = T(STR_DIALOG_KEY_PH);
    [acc addSubview:keyField];

    NSTextField *labelField = [[NSTextField alloc] initWithFrame:NSMakeRect(0, 34, 320, 24)];
    labelField.stringValue = self.deviceLabel ?: @"Spot";
    labelField.placeholderString = T(STR_DIALOG_DEVICE_PH);
    [acc addSubview:labelField];

    NSTextField *serverField = [[NSTextField alloc] initWithFrame:NSMakeRect(0, 4, 320, 24)];
    serverField.stringValue = self.serverUrl ?: @"https://cyber-cat.jackgametest.workers.dev";
    serverField.placeholderString = T(STR_DIALOG_SERVER_PH);
    [acc addSubview:serverField];

    alert.accessoryView = acc;
    [alert.window setInitialFirstResponder:roomField];

    NSModalResponse resp = [alert runModal];
    if (resp == NSAlertFirstButtonReturn) {
        NSString *nextRoom = [[roomField.stringValue stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]] lowercaseString];
        NSString *nextKey = [keyField.stringValue stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]];
        NSString *nextLabel = [labelField.stringValue stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]];
        NSString *nextServer = [serverField.stringValue stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]];
        if (nextRoom.length == 0) nextRoom = @"home";
        if (nextLabel.length == 0) nextLabel = @"Spot";
        if (![nextServer hasPrefix:@"http://"] && ![nextServer hasPrefix:@"https://"]) {
            nextServer = @"https://cyber-cat.jackgametest.workers.dev";
        }
        while ([nextServer hasSuffix:@"/"]) {
            nextServer = [nextServer substringToIndex:nextServer.length - 1];
        }

        BOOL needReconnect =
            ![nextRoom isEqualToString:(self.roomCode ?: @"")] ||
            ![(nextKey ?: @"") isEqualToString:(self.roomKey ?: @"")] ||
            ![nextServer isEqualToString:(self.serverUrl ?: @"")];
        BOOL labelChanged = ![nextLabel isEqualToString:(self.deviceLabel ?: @"")];

        self.roomCode = nextRoom;
        self.roomKey = nextKey ?: @"";
        self.deviceLabel = nextLabel;
        self.serverUrl = nextServer;
        rust_save_room_config(
            [self.roomCode UTF8String],
            [self.roomKey UTF8String],
            [self.deviceLabel UTF8String],
            [self.serverUrl UTF8String]
        );

        if (needReconnect) {
            [self connectRoom];
        } else if (labelChanged && self.connState == 2) {
            [self sendWsDict:@{ @"type": @"rename_device", @"label": self.deviceLabel }];
        }
    }
}

- (void)applicationDidFinishLaunching:(NSNotification *)notification {
    gDelegate = self;
    self.spriteRevMap = [NSMutableDictionary dictionary];
    self.pendingSpriteReqs = [NSMutableSet set];
    self.hdSprites = [NSMutableDictionary dictionary];
    self.srgbSpace = CGColorSpaceCreateWithName(kCGColorSpaceSRGB);

    if (self.useOsLocale) {
        NSArray<NSString *> *langs = [NSLocale preferredLanguages];
        if (langs.count > 0) {
            rust_detect_os_locale([langs[0] UTF8String]);
        }
    }

    // Allocate ONE single reusable 480x480 Retina BGRA IOSurface (900 KB total, ZERO per-frame allocations!)
    NSDictionary *surfProps = @{
        (__bridge NSString *)kIOSurfaceWidth: @(kSurfaceSize),
        (__bridge NSString *)kIOSurfaceHeight: @(kSurfaceSize),
        (__bridge NSString *)kIOSurfaceBytesPerElement: @(4),
        (__bridge NSString *)kIOSurfaceBytesPerRow: @(kSurfaceSize * 4),
        (__bridge NSString *)kIOSurfacePixelFormat: @((uint32_t)'BGRA'),
    };
    self.pixelSurface = IOSurfaceCreate((__bridge CFDictionaryRef)surfProps);
    self.lastTransparent = -1;
    self.onlineCount = 1;

    CGFloat winSize = 320.0;
    NSScreen *screen = [NSScreen mainScreen];
    NSRect visible = screen ? screen.visibleFrame : NSMakeRect(0, 0, 1280, 800);
    double savedX = NSMaxX(visible) - winSize - 24.0;
    double savedY = NSMinY(visible) + 18.0;
    double lx = 0, ly = 0;
    if (rust_load_window_pos(&lx, &ly)) {
        // Keep within visible desktop bounds if displays changed
        if (lx > visible.origin.x - winSize && lx < NSMaxX(visible) + 100 &&
            ly > visible.origin.y - winSize && ly < NSMaxY(visible) + 100) {
            savedX = lx;
            savedY = ly;
        }
    }
    NSRect frame = NSMakeRect(savedX, savedY, winSize, winSize);

    self.window = [[CyberCatWindow alloc]
        initWithContentRect:frame
                  styleMask:NSWindowStyleMaskBorderless
                    backing:NSBackingStoreBuffered
                      defer:NO];
    self.window.opaque = NO;
    // Ultra-subtle 1% alpha lets macOS WindowServer hit-test & drag anywhere inside the pet area!
    self.window.backgroundColor = [NSColor colorWithCalibratedWhite:0.0 alpha:0.01];
    self.window.hasShadow = NO;
    self.window.ignoresMouseEvents = NO;
    self.window.level = NSFloatingWindowLevel;
    self.window.collectionBehavior =
        NSWindowCollectionBehaviorCanJoinAllSpaces |
        NSWindowCollectionBehaviorStationary |
        NSWindowCollectionBehaviorFullScreenAuxiliary;

    self.catView = [[CyberCatView alloc] initWithFrame:NSMakeRect(0, 0, winSize, winSize)];
    self.catView.wantsLayer = YES;
    self.catView.autoresizingMask = NSViewWidthSizable | NSViewHeightSizable;
    // Crisp 2x Retina 480x480 backing surface with smooth linear filtering for HD hand-drawn cats!
    self.catView.layer.contentsScale = (CGFloat)kRetinaScale;
    self.catView.layer.magnificationFilter = kCAFilterLinear;
    self.catView.layer.minificationFilter = kCAFilterLinear;
    self.catView.layer.contentsGravity = kCAGravityResizeAspect;
    self.catView.layer.backgroundColor = [NSColor clearColor].CGColor;
    // Disable ALL implicit CoreAnimation cross-fade transitions so old CGImages are freed immediately!
    self.catView.layer.actions = @{
        @"contents": [NSNull null],
        @"bounds": [NSNull null],
        @"position": [NSNull null],
        @"cornerRadius": [NSNull null],
        @"borderWidth": [NSNull null],
        @"borderColor": [NSNull null],
    };
    self.catView.appDelegateRef = self;

    self.window.contentView = self.catView;
    [self.window orderFrontRegardless];

    self.statusItem = [[NSStatusBar systemStatusBar] statusItemWithLength:NSVariableStatusItemLength];
    self.statusItem.button.title = @"🐱";

    [self rebuildMenus];

    self.lastTick = CFAbsoluteTimeGetCurrent();
    [self scheduleTimerMs:33];
    [self onFrame:nil];

    // 25s heartbeat ping to keep WebSocket alive through home routers / NAT
    self.pingTimer = [NSTimer scheduledTimerWithTimeInterval:25.0
                                                      target:self
                                                    selector:@selector(onPing:)
                                                    userInfo:nil
                                                     repeats:YES];
    self.pingTimer.tolerance = 3.0;
    [[NSRunLoop currentRunLoop] addTimer:self.pingTimer forMode:NSRunLoopCommonModes];

    [self connectRoom];
}

- (void)scheduleTimerMs:(uint32_t)intervalMs {
    if (self.currentIntervalMs == intervalMs && self.frameTimer) return;
    self.currentIntervalMs = intervalMs;
    [self.frameTimer invalidate];
    NSTimeInterval sec = (NSTimeInterval)intervalMs / 1000.0;
    self.frameTimer = [NSTimer scheduledTimerWithTimeInterval:sec
                                                       target:self
                                                     selector:@selector(onFrame:)
                                                     userInfo:nil
                                                      repeats:YES];
    // Allow OS timer coalescing so CPU stays in deep idle states
    self.frameTimer.tolerance = sec * 0.25;
    [[NSRunLoop currentRunLoop] addTimer:self.frameTimer forMode:NSRunLoopCommonModes];
}

- (void)onPing:(NSTimer *)timer {
    [self sendWsJson:@"{\"type\":\"ping\"}"];
}

- (void)onFrame:(NSTimer *)timer {
    @autoreleasepool {
        CFAbsoluteTime now = CFAbsoluteTimeGetCurrent();
        uint32_t dt_ms = (uint32_t)((now - self.lastTick) * 1000.0);
        if (dt_ms == 0) dt_ms = 16;
        if (dt_ms > 140) dt_ms = 140;
        self.lastTick = now;

        const uint8_t *rgba = NULL;
        int32_t transparent = 1;
        uint32_t nextIntervalMs = 33;
        CatRenderStateC cats[6];
        size_t catsLen = 0;
        rust_tick_and_render(dt_ms, &rgba, &transparent, &nextIntervalMs, cats, &catsLen);
        if (!rgba) return;

        [CATransaction begin];
        [CATransaction setDisableActions:YES];

        if (transparent != self.lastTransparent) {
            self.lastTransparent = transparent;
            [self.catView refreshBorderStyle:(transparent != 0)];
        }

        if (self.pixelSurface) {
            IOSurfaceLock(self.pixelSurface, 0, NULL);
            uint8_t *dst = (uint8_t *)IOSurfaceGetBaseAddress(self.pixelSurface);
            size_t dstStride = IOSurfaceGetBytesPerRow(self.pixelSurface);
            if (dst) {
                // 1. Crisp 2x pixel-exact upscale of 240x240 core scene (atmosphere, wireframe cats, HUD, particles)
                const uint32_t *src32 = (const uint32_t *)rgba;
                for (int y = 0; y < kPixelSize; y++) {
                    const uint32_t *srow = src32 + (size_t)y * (size_t)kPixelSize;
                    uint32_t *drow0 = (uint32_t *)(dst + (size_t)(y * 2) * dstStride);
                    uint32_t *drow1 = (uint32_t *)(dst + (size_t)(y * 2 + 1) * dstStride);
                    for (int x = 0; x < kPixelSize; x++) {
                        uint32_t p = srow[x];
                        drow0[x * 2] = p;
                        drow0[x * 2 + 1] = p;
                        drow1[x * 2] = p;
                        drow1[x * 2 + 1] = p;
                    }
                }

                // 2. Composite full-res Retina 4-part skeletal HD hand-drawn cats directly into 480x480 IOSurface!
                BOOL anyHd = NO;
                for (size_t i = 0; i < catsLen; i++) {
                    if (cats[i].has_hd_sprite && self.hdSprites[@(cats[i].id_hash)] != nil) {
                        anyHd = YES;
                        break;
                    }
                }
                if (anyHd) {
                    CGContextRef ctx = CGBitmapContextCreate(
                        dst, (size_t)kSurfaceSize, (size_t)kSurfaceSize, 8, dstStride, self.srgbSpace,
                        kCGBitmapByteOrder32Little | kCGImageAlphaPremultipliedFirst
                    );
                    if (ctx) {
                        for (size_t i = 0; i < catsLen; i++) {
                            if (!cats[i].has_hd_sprite) continue;
                            HdCatSprite *spr = self.hdSprites[@(cats[i].id_hash)];
                            if (spr) {
                                drawHdCatSprite(ctx, spr, &cats[i]);
                            }
                        }
                        CGContextRelease(ctx);
                    }
                }
            }
            IOSurfaceUnlock(self.pixelSurface, 0, NULL);
            // Re-bind the SAME single IOSurface (0 bytes allocated, 0 CGImage cache!)
            self.catView.layer.contents = nil;
            self.catView.layer.contents = (__bridge id)self.pixelSurface;
        }

        [CATransaction commit];

        if (nextIntervalMs != self.currentIntervalMs) {
            [self scheduleTimerMs:nextIntervalMs];
        }
    }
}

- (void)resizeWindowTo:(CGFloat)size {
    NSRect f = self.window.frame;
    CGFloat centerX = NSMidX(f);
    NSRect next = NSMakeRect(centerX - size * 0.5, f.origin.y, size, size);
    [self.window setFrame:next display:YES animate:NO];
}

- (void)actJoinRoom:(id)sender { [self openRoomDialog]; }
- (void)actCopyLink:(id)sender {
    NSString *link = [NSString stringWithFormat:@"%@/?room=%@", self.serverUrl, self.roomCode];
    if (self.roomKey.length > 0) {
        NSString *encKey = [self.roomKey stringByAddingPercentEncodingWithAllowedCharacters:[NSCharacterSet URLFragmentAllowedCharacterSet]] ?: self.roomKey;
        link = [NSString stringWithFormat:@"%@#k=%@", link, encKey];
    }
    NSPasteboard *pb = [NSPasteboard generalPasteboard];
    [pb clearContents];
    [pb setString:link forType:NSPasteboardTypeString];
    // Brief visual feedback in menu bar!
    if (self.statusItem.button) {
        self.statusItem.button.title = @"✅";
        dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(1.4 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
            [self updateStatusMenuText];
        });
    }
}
- (void)actSummon:(id)sender { rust_on_action(8); }
- (void)actSendCat:(id)sender { rust_on_action(9); }
- (void)actFeed:(id)sender { rust_on_action(1); }
- (void)actTheme:(id)sender { rust_on_action(2); }
- (void)actColor:(id)sender { rust_on_action(3); }
- (void)actBg:(id)sender { rust_on_action(4); }
- (void)actHabit:(id)sender { rust_on_action(5); }
- (void)actVisitor:(id)sender { rust_on_action(6); }
- (void)actPickLang:(NSMenuItem *)sender {
    rust_set_lang((uint8_t)sender.tag);
    [self rebuildMenus];
}
- (void)toggleClickThrough {
    self.clickThrough = !self.clickThrough;
    self.window.ignoresMouseEvents = self.clickThrough;
    self.window.backgroundColor = self.clickThrough
        ? [NSColor clearColor]
        : [NSColor colorWithCalibratedWhite:0.0 alpha:0.01];
    self.lockMenuItem.state = self.clickThrough ? NSControlStateValueOn : NSControlStateValueOff;
}

- (void)toggleSound {
    int32_t enabled = rust_toggle_sound();
    self.soundMenuItem.state = enabled ? NSControlStateValueOn : NSControlStateValueOff;
}

- (void)sound:(NSSound *)sound didFinishPlaying:(BOOL)flag {
    if (self.activeSound == sound) {
        self.activeSound = nil;
    }
}

- (void)playWavData:(const uint8_t *)bytes length:(size_t)len {
    if (!bytes || len < 44) return;
    NSData *data = [NSData dataWithBytes:bytes length:len];
    NSSound *snd = [[NSSound alloc] initWithData:data];
    if (snd) {
        if (self.activeSound && self.activeSound.isPlaying) {
            [self.activeSound stop];
        }
        snd.delegate = self;
        self.activeSound = snd;
        [snd play];
    }
}

- (void)actClickThrough:(id)sender { [self toggleClickThrough]; }
- (void)actToggleSound:(id)sender { [self toggleSound]; }
- (void)actSize240:(id)sender { [self resizeWindowTo:240.0]; }
- (void)actSize320:(id)sender { [self resizeWindowTo:320.0]; }
- (void)actSize400:(id)sender { [self resizeWindowTo:400.0]; }
- (void)actResetPos:(id)sender {
    NSScreen *screen = [NSScreen mainScreen];
    NSRect visible = screen ? screen.visibleFrame : NSMakeRect(0, 0, 1280, 800);
    CGFloat w = self.window.frame.size.width;
    CGFloat rx = NSMaxX(visible) - w - 24.0;
    CGFloat ry = NSMinY(visible) + 18.0;
    [self.window setFrameOrigin:NSMakePoint(rx, ry)];
    rust_save_window_pos(rx, ry);
    [self.window orderFrontRegardless];
}
- (void)actQuit:(id)sender { [NSApp terminate:nil]; }

- (void)applicationWillTerminate:(NSNotification *)notification {
    [self.frameTimer invalidate];
    [self.pingTimer invalidate];
    [self.wsTask cancelWithCloseCode:NSURLSessionWebSocketCloseCodeGoingAway reason:nil];
    if (self.pixelSurface) {
        CFRelease(self.pixelSurface);
        self.pixelSurface = NULL;
    }
    if (self.srgbSpace) {
        CGColorSpaceRelease(self.srgbSpace);
        self.srgbSpace = NULL;
    }
}

@end

void macos_ws_send_json(const char *json_cstr) {
    if (!json_cstr) return;
    NSString *s = [NSString stringWithUTF8String:json_cstr];
    CyberCatAppDelegate *d = gDelegate;
    if (d && s) {
        [d sendWsJson:s];
    }
}

void macos_play_wav(const uint8_t *data, size_t len) {
    CyberCatAppDelegate *d = gDelegate;
    if (d && data && len >= 44) {
        [d playWavData:data length:len];
    }
}

void macos_run_cyber_cat_app(
    int32_t use_os_locale,
    const char *room,
    const char *room_key,
    const char *device_label,
    const char *server,
    const char *device_id,
    const char *session_token
) {
    @autoreleasepool {
        NSApplication *app = [NSApplication sharedApplication];
        [app setActivationPolicy:NSApplicationActivationPolicyAccessory];
        CyberCatAppDelegate *delegate = [[CyberCatAppDelegate alloc] init];
        delegate.useOsLocale = (use_os_locale != 0);
        delegate.roomCode = room ? [NSString stringWithUTF8String:room] : @"home";
        delegate.roomKey = room_key ? [NSString stringWithUTF8String:room_key] : @"";
        delegate.deviceLabel = (device_label && device_label[0]) ? [NSString stringWithUTF8String:device_label] : @"Spot";
        delegate.serverUrl = server ? [NSString stringWithUTF8String:server] : @"https://cyber-cat.jackgametest.workers.dev";
        delegate.deviceId = device_id ? [NSString stringWithUTF8String:device_id] : @"mac";
        delegate.sessionToken = session_token ? [NSString stringWithUTF8String:session_token] : @"";
        app.delegate = delegate;
        [app run];
    }
}
