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

// Rust callbacks
extern void rust_tick_and_render(uint32_t dt_ms, const uint8_t **out_rgba, int32_t *out_transparent, uint32_t *out_next_interval_ms);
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

static inline uint16_t rgba_to_rgb565_nonzero(uint8_t r, uint8_t g, uint8_t b) {
    uint16_t c = (uint16_t)(((r >> 3) << 11) | ((g >> 2) << 5) | (b >> 3));
    return c == 0 ? 0x0841 : c; // Keep painted dark strokes visible (0x0000 = transparent)
}

/// Decode a web hand-drawn custom cat (`data:image/png;base64,...`, 4-part RIG_MAGIC atlas OR legacy 256x256)
/// into a crisp bottom-aligned 48x48 RGB565 buffer (zero external crates, exact hand-drawn colors!).
/// Includes strict size & dimension bounds checks against PNG decompression bombs.
static BOOL decodeCustomSpriteDataUrl(NSString *dataUrl, uint16_t outRgb565[48 * 48]) {
    if (![dataUrl isKindOfClass:[NSString class]]) return NO;
    // Security guard: reject oversized payloads before base64 decoding
    if (dataUrl.length > 72000) return NO;
    NSRange comma = [dataUrl rangeOfString:@","];
    if (comma.location == NSNotFound) return NO;
    NSString *b64 = [dataUrl substringFromIndex:comma.location + 1];
    NSData *imgBytes = [[NSData alloc] initWithBase64EncodedString:b64 options:NSDataBase64DecodingIgnoreUnknownCharacters];
    if (!imgBytes || imgBytes.length < 24 || imgBytes.length > 56000) return NO;

    NSBitmapImageRep *rep = [NSBitmapImageRep imageRepWithData:imgBytes];
    if (!rep) {
        NSImage *nsImg = [[NSImage alloc] initWithData:imgBytes];
        if (!nsImg) return NO;
        CGImageRef cgTmp = [nsImg CGImageForProposedRect:NULL context:nil hints:nil];
        if (!cgTmp) return NO;
        rep = [[NSBitmapImageRep alloc] initWithCGImage:cgTmp];
    }
    CGImageRef cgImg = [rep CGImage];
    if (!cgImg) return NO;
    // Security guard: block PNG decompression bombs claiming huge dimensions
    size_t imgW = CGImageGetWidth(cgImg);
    size_t imgH = CGImageGetHeight(cgImg);
    if (imgW == 0 || imgH == 0 || imgW > 512 || imgH > 512) return NO;

    // 1. Render decoded PNG into a 256x256 straight-alpha-friendly RGBA buffer
    const int A = 256;
    uint8_t *atlas = (uint8_t *)calloc((size_t)A * (size_t)A * 4, 1);
    if (!atlas) return NO;

    CGColorSpaceRef cs = CGColorSpaceCreateDeviceRGB();
    CGContextRef ctx = CGBitmapContextCreate(
        atlas, A, A, 8, A * 4, cs,
        kCGBitmapByteOrder32Big | kCGImageAlphaPremultipliedLast
    );
    CGColorSpaceRelease(cs);
    if (!ctx) {
        free(atlas);
        return NO;
    }
    CGContextSetInterpolationQuality(ctx, kCGInterpolationNone);
    CGContextDrawImage(ctx, CGRectMake(0, 0, A, A), cgImg);
    CGContextRelease(ctx);

    // 2. Detect 4-pixel RIG_MAGIC header at (0..3, 0): [87,255,255], [255,94,247], [255,228,36], [87,238,82]
    static const uint8_t kMagic[4][3] = {
        {87, 255, 255},
        {255, 94, 247},
        {255, 228, 36},
        {87, 238, 82},
    };
    BOOL isRig4 = YES;
    for (int i = 0; i < 4; i++) {
        const uint8_t *p = &atlas[i * 4];
        if (p[3] < 220 ||
            abs((int)p[0] - (int)kMagic[i][0]) > 8 ||
            abs((int)p[1] - (int)kMagic[i][1]) > 8 ||
            abs((int)p[2] - (int)kMagic[i][2]) > 8) {
            isRig4 = NO;
            break;
        }
    }

    int srcW = A, srcH = A;
    uint8_t *src = atlas;
    uint8_t *comp128 = NULL;

    if (isRig4) {
        // Clear the 4 magic pixels so they never appear on the cat!
        for (int i = 0; i < 4; i++) {
            memset(&atlas[i * 4], 0, 4);
        }

        // Auto-detect facing direction from Head (128,0) vs Body (0,0) centroid!
        double bodySumX = 0, bodyCnt = 0, headSumX = 0, headCnt = 0;
        for (int y = 0; y < 128; y++) {
            for (int x = 0; x < 128; x++) {
                if (atlas[(y * A + x) * 4 + 3] > 32) { bodySumX += x; bodyCnt += 1; }
                if (atlas[(y * A + (128 + x)) * 4 + 3] > 32) { headSumX += x; headCnt += 1; }
            }
        }
        BOOL flipH = (bodyCnt > 0 && headCnt > 0 && (headSumX / headCnt) < (bodySumX / bodyCnt) - 4.0);

        // Composite 4 layers in painter order: tail (0,128) -> legs (128,128) -> body (0,0) -> head (128,0)
        comp128 = (uint8_t *)calloc(128 * 128 * 4, 1);
        if (!comp128) {
            free(atlas);
            return NO;
        }
        const int quads[4][2] = { {0, 128}, {128, 128}, {0, 0}, {128, 0} };
        for (int q = 0; q < 4; q++) {
            int qx = quads[q][0], qy = quads[q][1];
            for (int y = 0; y < 128; y++) {
                for (int x = 0; x < 128; x++) {
                    const uint8_t *sp = &atlas[((qy + y) * A + (qx + x)) * 4];
                    uint8_t sa = sp[3];
                    if (sa < 24) continue;
                    int dx = flipH ? (127 - x) : x;
                    uint8_t *dp = &comp128[(y * 128 + dx) * 4];
                    // Alpha-over blend (premultiplied)
                    uint32_t inv = 255 - sa;
                    dp[0] = (uint8_t)MIN(255, (int)sp[0] + ((int)dp[0] * (int)inv) / 255);
                    dp[1] = (uint8_t)MIN(255, (int)sp[1] + ((int)dp[1] * (int)inv) / 255);
                    dp[2] = (uint8_t)MIN(255, (int)sp[2] + ((int)dp[2] * (int)inv) / 255);
                    dp[3] = (uint8_t)MIN(255, (int)sa + ((int)dp[3] * (int)inv) / 255);
                }
            }
        }
        src = comp128;
        srcW = 128;
        srcH = 128;
    }

    // 3. Crop tightly to opaque ink bounding box
    int minX = srcW, maxX = -1, minY = srcH, maxY = -1;
    for (int y = 0; y < srcH; y++) {
        for (int x = 0; x < srcW; x++) {
            if (src[(y * srcW + x) * 4 + 3] > 32) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }

    if (maxX < minX || maxY < minY) {
        free(comp128);
        free(atlas);
        return NO;
    }

    // 4. Aspect-fit bottom-aligned into 48x48 RGB565 (preserving every hand-drawn color!)
    memset(outRgb565, 0, sizeof(uint16_t) * 48 * 48);
    int bw = maxX - minX + 1;
    int bh = maxY - minY + 1;
    double scale = MIN(46.0 / (double)bw, 46.0 / (double)bh);
    int dstW = MAX(1, (int)llround(bw * scale));
    int dstH = MAX(1, (int)llround(bh * scale));
    int offX = (48 - dstW) / 2;
    int offY = 48 - dstH; // Bottom-aligned so paws touch the floor cleanly!

    for (int dy = 0; dy < dstH; dy++) {
        int sy = minY + (int)((double)dy / scale);
        if (sy > maxY) sy = maxY;
        for (int dx = 0; dx < dstW; dx++) {
            int sx = minX + (int)((double)dx / scale);
            if (sx > maxX) sx = maxX;
            const uint8_t *p = &src[(sy * srcW + sx) * 4];
            uint8_t a = p[3];
            if (a >= 48) {
                // Un-premultiply RGB so colors stay vivid and true!
                uint8_t r = (a < 255) ? (uint8_t)MIN(255, ((int)p[0] * 255) / (int)a) : p[0];
                uint8_t g = (a < 255) ? (uint8_t)MIN(255, ((int)p[1] * 255) / (int)a) : p[1];
                uint8_t b = (a < 255) ? (uint8_t)MIN(255, ((int)p[2] * 255) / (int)a) : p[2];
                outRgb565[(offY + dy) * 48 + (offX + dx)] = rgba_to_rgb565_nonzero(r, g, b);
            }
        }
    }

    free(comp128);
    free(atlas);
    return YES;
}

- (void)applySpriteForCatId:(NSString *)catId rev:(NSInteger)rev dataUrl:(id)rawSprite {
    if (![catId isKindOfClass:[NSString class]] || catId.length == 0) return;
    uint64_t h = fnv1a_hash([catId UTF8String]);
    [self.pendingSpriteReqs removeObject:catId];
    self.spriteRevMap[catId] = @(rev);

    if ([rawSprite isKindOfClass:[NSString class]] && [(NSString *)rawSprite hasPrefix:@"data:image/"]) {
        uint16_t pixels[48 * 48];
        if (decodeCustomSpriteDataUrl((NSString *)rawSprite, pixels)) {
            fprintf(stderr, "[ws] custom sprite decoded cat=%s rev=%ld\n", [catId UTF8String], (long)rev);
            fflush(stderr);
            rust_set_cat_sprite(h, pixels, 48 * 48);
            return;
        }
    }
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
                    rust_set_cat_sprite(fnv1a_hash([cid UTF8String]), NULL, 0);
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

    if (self.useOsLocale) {
        NSArray<NSString *> *langs = [NSLocale preferredLanguages];
        if (langs.count > 0) {
            rust_detect_os_locale([langs[0] UTF8String]);
        }
    }

    // Allocate ONE single reusable 240x240 BGRA IOSurface (230 KB total, ZERO per-frame allocations!)
    NSDictionary *surfProps = @{
        (__bridge NSString *)kIOSurfaceWidth: @(kPixelSize),
        (__bridge NSString *)kIOSurfaceHeight: @(kPixelSize),
        (__bridge NSString *)kIOSurfaceBytesPerElement: @(4),
        (__bridge NSString *)kIOSurfaceBytesPerRow: @(kPixelSize * 4),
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
    // 1.0 contentsScale avoids 4x Retina GPU backing store for 240x240 pixel art!
    self.catView.layer.contentsScale = 1.0;
    self.catView.layer.magnificationFilter = kCAFilterNearest;
    self.catView.layer.minificationFilter = kCAFilterNearest;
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
    [self scheduleTimerMs:55];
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
        uint32_t nextIntervalMs = 55;
        rust_tick_and_render(dt_ms, &rgba, &transparent, &nextIntervalMs);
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
            size_t srcStride = (size_t)kPixelSize * 4;
            if (dst) {
                if (dstStride == srcStride) {
                    memcpy(dst, rgba, srcStride * (size_t)kPixelSize);
                } else {
                    for (int y = 0; y < kPixelSize; y++) {
                        memcpy(dst + (size_t)y * dstStride, rgba + (size_t)y * srcStride, srcStride);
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
