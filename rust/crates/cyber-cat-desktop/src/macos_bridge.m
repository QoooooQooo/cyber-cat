#import <AppKit/AppKit.h>
#import <CoreGraphics/CoreGraphics.h>
#import <QuartzCore/QuartzCore.h>
#import <IOSurface/IOSurface.h>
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
extern void rust_save_room_config(const char *room_cstr, const char *server_cstr);
extern void rust_room_sync(const RemoteCatInfoC *cats, size_t len, uint8_t online_devices, uint8_t auto_roam);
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
@property (nonatomic, copy) NSString *serverUrl;
@property (nonatomic, copy) NSString *deviceId;
@property (nonatomic, copy) NSString *sessionToken;
@property (nonatomic, assign) int connState; // 0=offline, 1=connecting, 2=online
@property (nonatomic, assign) int onlineCount;
@property (nonatomic, assign) uint64_t wsGen;
@property (nonatomic, assign) BOOL clickThrough;
@property (nonatomic, strong) NSSound *activeSound;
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
    NSString *code = [self.roomCode uppercaseString] ?: @"HOME";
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
    NSString *encodedDev = [self.deviceId stringByAddingPercentEncodingWithAllowedCharacters:[NSCharacterSet URLQueryAllowedCharacterSet]] ?: @"mac";
    NSString *urlStr = [NSString stringWithFormat:@"%@/ws?room=%@&deviceId=%@&kind=desktop&label=MacDesktop", wsBase, encodedRoom, encodedDev];
    NSURL *url = [NSURL URLWithString:urlStr];
    if (!url) {
        self.connState = 0;
        [self updateStatusMenuText];
        return;
    }

    NSMutableURLRequest *req = [NSMutableURLRequest requestWithURL:url];
    req.timeoutInterval = 15.0;
    // Match Cloudflare Worker's strict same-origin check & Sec-WebSocket-Protocol token auth!
    [req setValue:base forHTTPHeaderField:@"Origin"];
    NSString *proto = [NSString stringWithFormat:@"cybercat.v1, tok.%@", self.sessionToken ?: @""];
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

- (void)handleWsMessage:(NSString *)text {
    NSData *data = [text dataUsingEncoding:NSUTF8StringEncoding];
    if (!data) return;
    NSError *err = nil;
    id obj = [NSJSONSerialization JSONObjectWithData:data options:0 error:&err];
    if (err || ![obj isKindOfClass:[NSDictionary class]]) return;
    NSDictionary *dict = (NSDictionary *)obj;
    NSString *type = dict[@"type"];
    if (![type isKindOfClass:[NSString class]]) return;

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
            if (count >= 6 || ![item isKindOfClass:[NSDictionary class]]) continue;
            NSDictionary *c = (NSDictionary *)item;
            NSString *hostId = [c[@"hostDeviceId"] isKindOfClass:[NSString class]] ? c[@"hostDeviceId"] : @"";
            if (![hostId isEqualToString:self.deviceId]) continue;

            NSString *cid = [c[@"id"] isKindOfClass:[NSString class]] ? c[@"id"] : @"cat";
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

    NSView *acc = [[NSView alloc] initWithFrame:NSMakeRect(0, 0, 320, 62)];
    NSTextField *roomField = [[NSTextField alloc] initWithFrame:NSMakeRect(0, 34, 320, 24)];
    roomField.stringValue = self.roomCode ?: @"home";
    roomField.placeholderString = T(STR_DIALOG_ROOM_PH);
    [acc addSubview:roomField];

    NSTextField *serverField = [[NSTextField alloc] initWithFrame:NSMakeRect(0, 4, 320, 24)];
    serverField.stringValue = self.serverUrl ?: @"https://cyber-cat.jackgametest.workers.dev";
    serverField.placeholderString = T(STR_DIALOG_SERVER_PH);
    [acc addSubview:serverField];

    alert.accessoryView = acc;
    [alert.window setInitialFirstResponder:roomField];

    NSModalResponse resp = [alert runModal];
    if (resp == NSAlertFirstButtonReturn) {
        NSString *nextRoom = [roomField.stringValue stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]];
        NSString *nextServer = [serverField.stringValue stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]];
        if (nextRoom.length == 0) nextRoom = @"home";
        if (![nextServer hasPrefix:@"http://"] && ![nextServer hasPrefix:@"https://"]) {
            nextServer = @"https://cyber-cat.jackgametest.workers.dev";
        }
        while ([nextServer hasSuffix:@"/"]) {
            nextServer = [nextServer substringToIndex:nextServer.length - 1];
        }
        self.roomCode = [nextRoom lowercaseString];
        self.serverUrl = nextServer;
        rust_save_room_config([self.roomCode UTF8String], [self.serverUrl UTF8String]);
        [self connectRoom];
    }
}

- (void)applicationDidFinishLaunching:(NSNotification *)notification {
    gDelegate = self;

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
        delegate.serverUrl = server ? [NSString stringWithUTF8String:server] : @"https://cyber-cat.jackgametest.workers.dev";
        delegate.deviceId = device_id ? [NSString stringWithUTF8String:device_id] : @"mac";
        delegate.sessionToken = session_token ? [NSString stringWithUTF8String:session_token] : @"";
        app.delegate = delegate;
        [app run];
    }
}
