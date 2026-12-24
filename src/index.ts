import { DurableObject } from "cloudflare:workers";

export interface Env {
  CAT_ROOM: DurableObjectNamespace<CatRoomDO>;
  ASSETS: Fetcher;
}

export type DeviceKind = "desktop" | "mobile" | "esp32";
export type CatMood = "happy" | "purring" | "playful" | "sleepy" | "hungry" | "grumpy" | "curious";

export interface DeviceInfo {
  id: string;
  kind: DeviceKind;
  label: string;
  country: string;
  connectedAt: number;
}

export interface CatMember {
  id: string;
  ownerDeviceId: string;
  ownerLabel: string;
  country: string;
  name: string;
  colorIdx: number;
  hasSprite?: boolean;
  spriteRev?: number;
  customSprite?: string | null;
  hostDeviceId: string;
  entryEdge: "left" | "right";
  mood: CatMood;
  energy: number;
  hunger: number;
  affection: number;
  petCount: number;
  feedCount: number;
  xp: number;
  level: number;
  bornAt: number;
  ageDays: number;
  growthScale: number;
  personality: string;
  updatedAt: number;
}

interface StoredCatProfile extends Omit<CatMember, "hostDeviceId" | "entryEdge" | "hasSprite" | "ageDays" | "growthScale"> {
  ownerToken?: string;
  ownerTokenHash?: string;
}

interface PersistedRoomState {
  autoRoam: boolean;
  roomKeyHash?: string;
  profiles: Record<string, StoredCatProfile>;
  locations?: Record<string, { hostDeviceId: string; entryEdge: "left" | "right" }>;
  updatedAt: number;
}

interface SocketAttachment {
  deviceId: string;
  sessionTokenHash: string;
  protoVersion: 1 | 2;
  kind: DeviceKind;
  label: string;
  country: string;
  connectedAt: number;
}

const DEFAULT_NAMES = ["青团", "丁香", "琥珀", "桃桃", "薄荷"];
const COLOR_COUNT = 5;

// WebSocket & storage security limits + strict whitelists
const MAX_CONNECTIONS_PER_ROOM = 16;
const MAX_PROFILES_PER_ROOM = 24;
const MAX_STATE_BYTES = 1_200_000;
const MAX_WS_MSG_BYTES = 80_000;
const RATE_WINDOW_MS = 5_000;
const RATE_MAX_MSGS = 30;
const RATE_ABUSE_DISCONNECT = 80;
const SPRITE_MIN_INTERVAL_MS = 400;
const SUMMON_MIN_INTERVAL_MS = 3_000;
const TRANSFER_MIN_INTERVAL_MS = 1_500;

// CyberCat Binary Wire Protocol v2 constants (shared with Rust Desktop & ESP32!)
const PROTO_MAGIC = 0xcc;
const PROTO_V2 = 2;
const BIN_HEADER_LEN = 7;
const PACKED_CAT_LEN = 24;
const OP_PING = 0x01;
const OP_PONG = 0x02;
const OP_SNAPSHOT_BIN = 0x10;
const OP_INTERACT = 0x20;
const OP_CHANGE_COLOR = 0x21;
const OP_SUMMON = 0x22;
const OP_TRANSFER_REQ = 0x23;

const ALLOWED_MSG_TYPES = new Set([
  "ping",
  "rename_device",
  "rename_cat",
  "change_color",
  "set_custom_sprite",
  "get_sprite",
  "toggle_autoroam",
  "interact",
  "transfer",
  "summon",
]);
const ALLOWED_INTERACT_ACTIONS = new Set(["pet", "feed", "play", "wave", "nap"]);
const ALLOWED_INTERACT_ZONES = new Set(["head", "chin", "belly"]);
const ALLOWED_REASONS = new Set(["manual", "flick", "auto", "summon", "voice", "shake", "air_wave", "interact"]);

function sanitizeCountry(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const cc = raw.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc) || cc === "XX" || cc === "T1") return "";
  return cc;
}

async function sha256Hex(input: string): Promise<string> {
  const buf = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", buf);
  const arr = new Uint8Array(digest);
  let hex = "";
  for (let i = 0; i < arr.length; i++) {
    hex += arr[i].toString(16).padStart(2, "0");
  }
  return hex;
}

function fnv1a64(str: string): bigint {
  let h = 0xcbf29ce484222325n;
  const bytes = new TextEncoder().encode(str);
  for (let i = 0; i < bytes.length; i++) {
    h ^= BigInt(bytes[i]);
    h = (h * 0x00000100000001b3n) & 0xffffffffffffffffn;
  }
  return h;
}

function moodToCode(mood: CatMood): number {
  switch (mood) {
    case "happy": return 1;
    case "purring": return 2;
    case "playful": return 3;
    case "sleepy": return 4;
    case "hungry": return 5;
    default: return 0;
  }
}

function encodeV2Frame(op: number, flags: number, seq: number, payload: Uint8Array): Uint8Array {
  const out = new Uint8Array(BIN_HEADER_LEN + payload.length);
  const dv = new DataView(out.buffer);
  out[0] = PROTO_MAGIC;
  out[1] = (flags & 0xf0) | PROTO_V2;
  out[2] = op & 0xff;
  dv.setUint16(3, seq & 0xffff, true);
  dv.setUint16(5, payload.length & 0xffff, true);
  out.set(payload, BIN_HEADER_LEN);
  return out;
}

function encodeV2Snapshot(
  autoRoam: boolean,
  onlineDevices: number,
  cats: CatMember[],
  selfDeviceId: string,
  seq: number
): Uint8Array {
  const n = Math.min(cats.length, 6);
  const payload = new Uint8Array(3 + n * PACKED_CAT_LEN);
  const dv = new DataView(payload.buffer);
  payload[0] = autoRoam ? 1 : 0;
  payload[1] = Math.min(255, Math.max(1, onlineDevices));
  payload[2] = n;

  for (let i = 0; i < n; i++) {
    const c = cats[i];
    const base = 3 + i * PACKED_CAT_LEN;
    let cflags = 0;
    if (c.ownerDeviceId === selfDeviceId) cflags |= 0x01;
    if (c.hostDeviceId === selfDeviceId) cflags |= 0x02;
    if (c.entryEdge === "right") cflags |= 0x04;
    if (c.hasSprite) cflags |= 0x08;
    dv.setBigUint64(base, fnv1a64(c.id), true);
    payload[base + 8] = c.colorIdx & 0xff;
    payload[base + 9] = cflags;
    dv.setUint16(base + 10, (c.spriteRev || 0) & 0xffff, true);
    dv.setUint32(base + 12, Math.max(1, c.ageDays || 1) >>> 0, true);
    payload[base + 16] = c.country && c.country.length >= 2 ? c.country.charCodeAt(0) : 0;
    payload[base + 17] = c.country && c.country.length >= 2 ? c.country.charCodeAt(1) : 0;
    payload[base + 18] = moodToCode(c.mood);
    payload[base + 19] = clamp(c.hunger);
    payload[base + 20] = clamp(c.energy);
    payload[base + 21] = clamp(c.affection);
  }
  return encodeV2Frame(OP_SNAPSHOT_BIN, 0x40, seq, payload);
}

function safeTokenEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return "";
  // Strip control chars, HTML/script delimiters, quotes & backticks
  return raw
    .replace(/[\u0000-\u001f\u007f<>'"`\\]/g, "")
    .trim()
    .slice(0, maxLen);
}

function sanitizeId(raw: unknown, maxLen = 48): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, maxLen);
}

function isValidCustomSprite(raw: unknown): raw is string {
  if (typeof raw !== "string") return false;
  if ((raw.length === 256 || raw.length === 576) && /^[.0-9a-f]+$/i.test(raw)) {
    return true;
  }
  if (raw.length > 65_536) return false;
  // Strictly verify PNG or WebP magic byte prefixes AND PNG IHDR dimensions <= 256x256 (blocks decompression bombs!)
  if (raw.startsWith("data:image/png;base64,iVBORw0KGgo")) {
    if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(raw)) return false;
    try {
      const b64Head = raw.slice("data:image/png;base64,".length, "data:image/png;base64,".length + 36);
      const bin = atob(b64Head);
      if (bin.length < 24) return false;
      // PNG IHDR starts at byte 12 ("IHDR"), width at bytes 16..20, height at bytes 20..24 (big-endian)
      if (bin.slice(12, 16) !== "IHDR") return false;
      const w =
        ((bin.charCodeAt(16) << 24) |
          (bin.charCodeAt(17) << 16) |
          (bin.charCodeAt(18) << 8) |
          bin.charCodeAt(19)) >>>
        0;
      const h =
        ((bin.charCodeAt(20) << 24) |
          (bin.charCodeAt(21) << 16) |
          (bin.charCodeAt(22) << 8) |
          bin.charCodeAt(23)) >>>
        0;
      return w >= 1 && w <= 256 && h >= 1 && h <= 256;
    } catch {
      return false;
    }
  }
  if (raw.startsWith("data:image/webp;base64,UklGR")) {
    return /^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(raw);
  }
  return false;
}

function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function hashDeviceToColor(deviceId: string): number {
  let h = 0;
  for (let i = 0; i < deviceId.length; i++) {
    h = (h * 31 + deviceId.charCodeAt(i)) >>> 0;
  }
  return h % COLOR_COUNT;
}

function derivePersonality(petCount: number, feedCount: number, affection: number): string {
  if (affection >= 80 && petCount >= 12) return "粘人呼噜怪";
  if (feedCount >= 6 && feedCount > petCount) return "干饭小饕餮";
  if (petCount >= 6) return "傲娇小甜猫";
  if (affection <= 20) return "高冷社恐猫";
  return "好奇探索型";
}

const DAY_MS = 86_400_000;
const ADULT_DAYS = 58;

function calcGrowthMetrics(bornAt: number, now: number): { ageDays: number; stage: number; growthScale: number } {
  const elapsedMs = Math.max(0, now - bornAt);
  const ageDays = Math.floor(elapsedMs / DAY_MS) + 1; // Day 1 on hatch, Day 58 = full-grown adult cat!
  const progress = Math.min(1, elapsedMs / ((ADULT_DAYS - 1) * DAY_MS));
  // Smooth continuous physical growth: 0.64x tiny kitten on Day 1 -> 1.12x majestic big cat on Day 58+
  const growthScale = Math.round((0.64 + progress * 0.48) * 1000) / 1000;
  let stage = 1;
  if (ageDays >= ADULT_DAYS) stage = 4; // Day 58+: Full-grown adult cat (prismatic stardust)
  else if (ageDays >= 21) stage = 3;    // Day 21-57: Teen cat (pixel crown)
  else if (ageDays >= 7) stage = 2;     // Day 7-20: Young kitty (cardboard box)
  return { ageDays, stage, growthScale };
}

export class CatRoomDO extends DurableObject<Env> {
  private room: PersistedRoomState = {
    autoRoam: true,
    profiles: {},
    updatedAt: Date.now(),
  };

  // Runtime location of each active cat: ownerDeviceId -> { hostDeviceId, entryEdge }
  private locations = new Map<string, { hostDeviceId: string; entryEdge: "left" | "right" }>();
  // Per-device sliding-window rate limiter (anti-flood / anti-abuse)
  private rateState = new Map<
    string,
    { windowStart: number; count: number; lastSpriteAt: number; lastSummonAt: number; lastTransferAt: number }
  >();
  private binSeq = 0;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS room_state_v2 (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          payload TEXT NOT NULL
        )
      `);
      const row = this.ctx.storage.sql
        .exec<{ payload: string }>("SELECT payload FROM room_state_v2 WHERE id = 1")
        .toArray()[0];
      if (row?.payload) {
        try {
          const parsed = JSON.parse(row.payload);
          this.room = {
            autoRoam: parsed.autoRoam ?? true,
            roomKeyHash: typeof parsed.roomKeyHash === "string" ? parsed.roomKeyHash : undefined,
            profiles: parsed.profiles && typeof parsed.profiles === "object" ? parsed.profiles : {},
            locations: parsed.locations && typeof parsed.locations === "object" ? parsed.locations : {},
            updatedAt: parsed.updatedAt || Date.now(),
          };
          // Restore cross-screen cat locations across WebSocket Hibernation wakeups!
          for (const [ownerId, loc] of Object.entries(this.room.locations || {})) {
            if (loc && typeof loc.hostDeviceId === "string") {
              this.locations.set(ownerId, {
                hostDeviceId: loc.hostDeviceId,
                entryEdge: loc.entryEdge === "right" ? "right" : "left",
              });
            }
          }
        } catch {
          this.persistState();
        }
      } else {
        this.persistState();
      }
    });
  }

  private pruneProfiles(activeDeviceIds?: Set<string>): void {
    const keys = Object.keys(this.room.profiles);
    if (keys.length > MAX_PROFILES_PER_ROOM) {
      const offlineKeys = keys
        .filter((k) => !activeDeviceIds?.has(k))
        .sort((a, b) => (this.room.profiles[a]?.updatedAt || 0) - (this.room.profiles[b]?.updatedAt || 0));
      let excess = keys.length - MAX_PROFILES_PER_ROOM;
      for (const k of offlineKeys) {
        if (excess <= 0) break;
        delete this.room.profiles[k];
        excess--;
      }
    }

    // Enforce total serialized JSON size cap so SQLite row can never overflow
    let serialized = JSON.stringify(this.room);
    if (serialized.length > MAX_STATE_BYTES) {
      const candidates = Object.keys(this.room.profiles)
        .filter((k) => !activeDeviceIds?.has(k))
        .sort((a, b) => (this.room.profiles[a]?.updatedAt || 0) - (this.room.profiles[b]?.updatedAt || 0));
      for (const k of candidates) {
        if (serialized.length <= MAX_STATE_BYTES) break;
        if (this.room.profiles[k]?.customSprite) {
          this.room.profiles[k].customSprite = null;
          serialized = JSON.stringify(this.room);
        }
      }
      for (const k of candidates) {
        if (serialized.length <= MAX_STATE_BYTES) break;
        delete this.room.profiles[k];
        serialized = JSON.stringify(this.room);
      }
    }
  }

  private persistState(): void {
    this.room.updatedAt = Date.now();
    const activeIds = new Set(this.getDevices().map((d) => d.id));
    // Persist active cat locations so Hibernation wakeups never teleport visiting cats
    const locs: Record<string, { hostDeviceId: string; entryEdge: "left" | "right" }> = {};
    for (const [ownerId, loc] of this.locations.entries()) {
      if (activeIds.has(ownerId) && activeIds.has(loc.hostDeviceId)) {
        locs[ownerId] = loc;
      }
    }
    this.room.locations = locs;
    this.pruneProfiles(activeIds);
    this.ctx.storage.sql.exec(
      "INSERT OR REPLACE INTO room_state_v2 (id, payload) VALUES (1, ?)",
      JSON.stringify(this.room)
    );
  }

  private getDevices(excludeWs?: WebSocket): DeviceInfo[] {
    const byId = new Map<string, DeviceInfo>();
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === excludeWs) continue;
      const att = ws.deserializeAttachment() as SocketAttachment | null;
      if (!att) continue;
      const prev = byId.get(att.deviceId);
      if (!prev || att.connectedAt >= prev.connectedAt) {
        byId.set(att.deviceId, {
          id: att.deviceId,
          kind: att.kind,
          label: att.label,
          country: att.country || "",
          connectedAt: att.connectedAt,
        });
      }
    }
    return Array.from(byId.values());
  }

  private pickDistinctColor(deviceId: string, devices: DeviceInfo[]): number {
    const used = new Set<number>();
    for (const d of devices) {
      if (d.id === deviceId) continue;
      const prof = this.room.profiles[d.id];
      if (prof) used.add(prof.colorIdx % COLOR_COUNT);
    }
    const preferred = hashDeviceToColor(deviceId);
    if (!used.has(preferred)) return preferred;
    for (let i = 0; i < COLOR_COUNT; i++) {
      const c = (preferred + i) % COLOR_COUNT;
      if (!used.has(c)) return c;
    }
    return preferred;
  }

  private ensureDeviceCat(device: DeviceInfo, allDevices: DeviceInfo[], includeSprites = false): CatMember {
    const now = Date.now();
    let prof = this.room.profiles[device.id];
    if (!prof) {
      const colorIdx = this.pickDistinctColor(device.id, allDevices);
      prof = {
        id: `cat-${device.id}`,
        ownerDeviceId: device.id,
        ownerLabel: device.label,
        country: device.country || "",
        name: DEFAULT_NAMES[colorIdx % DEFAULT_NAMES.length],
        colorIdx,
        spriteRev: 0,
        mood: "curious",
        energy: 86,
        hunger: 24,
        affection: 42,
        petCount: 0,
        feedCount: 0,
        xp: 0,
        level: 1,
        bornAt: now,
        personality: "好奇探索型",
        updatedAt: now,
      };
      this.room.profiles[device.id] = prof;
      this.persistState();
    } else {
      prof.ownerLabel = device.label;
      if (device.country) prof.country = device.country;
      if (typeof prof.spriteRev !== "number") prof.spriteRev = prof.customSprite ? 1 : 0;
      if (typeof prof.xp !== "number") {
        prof.xp = (prof.petCount || 0) * 4 + (prof.feedCount || 0) * 8;
      }
      if (typeof prof.bornAt !== "number" || !Number.isFinite(prof.bornAt)) {
        prof.bornAt = prof.updatedAt || now;
      }
    }

    const growth = calcGrowthMetrics(prof.bornAt, now);
    prof.level = growth.stage;

    // Apply gentle natural decay
    const elapsedMin = Math.min(180, (now - prof.updatedAt) / 60000);
    if (elapsedMin >= 1) {
      prof.hunger = clamp(prof.hunger + elapsedMin * 0.4);
      prof.energy = clamp(prof.energy - elapsedMin * 0.22);
      if (prof.hunger > 78) prof.mood = "hungry";
      else if (prof.energy < 20) prof.mood = "sleepy";
      prof.updatedAt = now;
    }

    // Ensure valid host device: if host disconnected, return safely to owner device!
    const validIds = new Set(allDevices.map((d) => d.id));
    let loc = this.locations.get(device.id);
    if (!loc || !validIds.has(loc.hostDeviceId)) {
      loc = { hostDeviceId: device.id, entryEdge: "left" };
      this.locations.set(device.id, loc);
    }

    // Never leak internal ownerToken/ownerTokenHash; omit heavy base64 customSprite unless explicitly requested!
    const { ownerToken: _omitToken, ownerTokenHash: _omitHash, customSprite, ...publicProf } = prof;
    const member: CatMember = {
      ...publicProf,
      level: growth.stage,
      ageDays: growth.ageDays,
      growthScale: growth.growthScale,
      hasSprite: Boolean(customSprite),
      spriteRev: prof.spriteRev || 0,
      country: device.country || publicProf.country || "",
      hostDeviceId: loc.hostDeviceId,
      entryEdge: loc.entryEdge,
    };
    if (includeSprites && customSprite) {
      member.customSprite = customSprite;
    }
    return member;
  }

  private getActiveCats(excludeWs?: WebSocket, includeSprites = false): CatMember[] {
    const devices = this.getDevices(excludeWs);
    const activeIds = new Set(devices.map((d) => d.id));

    // Clean up locations for devices that are no longer online
    for (const ownerId of Array.from(this.locations.keys())) {
      if (!activeIds.has(ownerId)) {
        this.locations.delete(ownerId);
      }
    }

    return devices.map((dev) => this.ensureDeviceCat(dev, devices, includeSprites));
  }

  private broadcast(message: Record<string, unknown>, excludeWs?: WebSocket): void {
    const raw = JSON.stringify(message);
    const isSnap = message.type === "snapshot" || message.type === "transfer";
    const cats = isSnap && Array.isArray(message.cats) ? (message.cats as CatMember[]) : null;
    const devCount = isSnap && Array.isArray(message.devices) ? message.devices.length : 1;
    const autoRoam = Boolean(message.autoRoam);

    for (const ws of this.ctx.getWebSockets()) {
      if (ws === excludeWs) continue;
      const att = ws.deserializeAttachment() as SocketAttachment | null;
      try {
        if (att?.protoVersion === 2 && cats) {
          this.binSeq = (this.binSeq + 1) & 0xffff;
          ws.send(encodeV2Snapshot(autoRoam, devCount, cats, att.deviceId, this.binSeq));
        } else {
          ws.send(raw);
        }
      } catch {
        // Ignore broken sockets; close handler cleans them up.
      }
    }
  }

  private buildSnapshotPayload(
    event?: Record<string, unknown>,
    excludeWs?: WebSocket,
    includeSprites = false
  ): Record<string, unknown> {
    const devices = this.getDevices(excludeWs);
    const cats = this.getActiveCats(excludeWs, includeSprites);
    return {
      type: "snapshot",
      autoRoam: this.room.autoRoam,
      cats,
      devices,
      event: event ?? null,
      serverTime: Date.now(),
    };
  }

  private broadcastSnapshot(event?: Record<string, unknown>, excludeWs?: WebSocket): void {
    this.broadcast(this.buildSnapshotPayload(event, excludeWs, false), excludeWs);
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Upgrade Required", {
        status: 426,
        headers: { "Cache-Control": "no-store" },
      });
    }

    // Parse Sec-WebSocket-Protocol subprotocols first (keeps secret tokens & room keys OUT of URL logs!)
    const protoHeader = request.headers.get("Sec-WebSocket-Protocol") || "";
    const protos = protoHeader
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const hasV2Proto = protos.includes("cybercat.v2");
    const hasV1Proto = protos.includes("cybercat.v1");
    const tokProto = protos.find((p) => p.startsWith("tok."));
    const keyProto = protos.find((p) => p.startsWith("key."));
    const devProto = protos.find((p) => p.startsWith("dev."));
    const headerToken = tokProto ? sanitizeId(tokProto.slice(4), 64) : "";
    const headerRoomKey = keyProto ? sanitizeId(keyProto.slice(4), 64) : "";
    const isNativeHardware =
      hasV2Proto && (devProto === "dev.esp32" || devProto === "dev.desktop") && headerToken.length >= 16;

    // Strict Same-Origin WebSocket handshake check for browsers (blocks CSWSH);
    // authenticated v2 native/ESP32 clients without Origin must provide a >=16-char token!
    const workerIsLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    const origin = request.headers.get("Origin");
    if (!workerIsLocal) {
      if (origin) {
        try {
          const originUrl = new URL(origin);
          if (originUrl.origin !== url.origin) {
            return new Response("Forbidden origin", { status: 403 });
          }
        } catch {
          return new Response("Invalid origin", { status: 403 });
        }
      } else if (!isNativeHardware) {
        return new Response("Origin or v2 device token required", { status: 403 });
      }
    } else if (origin) {
      try {
        const originUrl = new URL(origin);
        const originIsLocal = originUrl.hostname === "localhost" || originUrl.hostname === "127.0.0.1";
        if (!originIsLocal && originUrl.origin !== url.origin) {
          return new Response("Forbidden origin", { status: 403 });
        }
      } catch {
        return new Response("Invalid origin", { status: 403 });
      }
    }

    // Optional private room passkey check (locks predictable room names against unauthorized visitors!)
    const preDeviceId = sanitizeId(url.searchParams.get("deviceId"), 48);
    if (this.room.roomKeyHash) {
      const providedKeyHash = headerRoomKey ? await sha256Hex(`roomkey:${headerRoomKey}`) : "";
      if (!providedKeyHash || !safeTokenEqual(this.room.roomKeyHash, providedKeyHash)) {
        return new Response("Room passkey required", { status: 403 });
      }
    } else if (
      headerRoomKey.length >= 8 &&
      (Object.keys(this.room.profiles).length === 0 || (preDeviceId && Boolean(this.room.profiles[preDeviceId])))
    ) {
      this.room.roomKeyHash = await sha256Hex(`roomkey:${headerRoomKey}`);
      this.persistState();
    }

    const deviceId = sanitizeId(url.searchParams.get("deviceId"), 48) || crypto.randomUUID();
    const sessionToken = headerToken || crypto.randomUUID();
    const sessionTokenHash = await sha256Hex(`tok:${sessionToken}`);
    const rawKind = url.searchParams.get("kind");
    const kind: DeviceKind =
      rawKind === "esp32" || devProto === "dev.esp32"
        ? "esp32"
        : rawKind === "mobile"
          ? "mobile"
          : "desktop";
    const defaultLabel = kind === "esp32" ? "ESP32" : kind === "mobile" ? "Phone" : "Desktop";
    const label = sanitizeText(url.searchParams.get("label"), 24) || defaultLabel;
    // Trusted 2-letter ISO country code injected solely by Worker entrypoint from request.cf.country
    const country = sanitizeCountry(request.headers.get("X-CF-Country"));

    // Anti-impersonation: verify SHA-256(sessionToken) against active socket & stored ownerTokenHash!
    const existingSockets = this.ctx.getWebSockets();
    const matchingSockets: WebSocket[] = [];
    for (const existing of existingSockets) {
      const att = existing.deserializeAttachment() as SocketAttachment | null;
      if (att?.deviceId === deviceId) {
        if (att.sessionTokenHash && !safeTokenEqual(att.sessionTokenHash, sessionTokenHash)) {
          return new Response("Device identity mismatch", { status: 403 });
        }
        matchingSockets.push(existing);
      }
    }
    const existingProf = this.room.profiles[deviceId];
    if (existingProf) {
      if (existingProf.ownerTokenHash) {
        if (!safeTokenEqual(existingProf.ownerTokenHash, sessionTokenHash)) {
          return new Response("Device identity mismatch", { status: 403 });
        }
      } else if (existingProf.ownerToken) {
        // Legacy plaintext migration: verify once, then replace with SHA-256 hash!
        if (!safeTokenEqual(existingProf.ownerToken, sessionToken)) {
          return new Response("Device identity mismatch", { status: 403 });
        }
        existingProf.ownerTokenHash = sessionTokenHash;
        delete existingProf.ownerToken;
        this.persistState();
      }
    }

    // Enforce per-room connection cap (prevents DoS room flooding)
    const existingDevices = this.getDevices();
    const isReconnect = existingDevices.some((d) => d.id === deviceId);
    if (!isReconnect && existingDevices.length >= MAX_CONNECTIONS_PER_ROOM) {
      return new Response("Room is full", { status: 429 });
    }

    // Replace verified duplicate socket for same deviceId
    for (const existing of matchingSockets) {
      try {
        existing.close(1000, "reconnected");
      } catch {
        // ignore
      }
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    this.ctx.acceptWebSocket(server);
    const protoVersion: 1 | 2 = hasV2Proto ? 2 : 1;
    const attachment: SocketAttachment = {
      deviceId,
      sessionTokenHash,
      protoVersion,
      kind,
      label,
      country,
      connectedAt: Date.now(),
    };
    server.serializeAttachment(attachment);

    // Ensure profile exists and bind SHA-256 ownerTokenHash (never store plaintext token!)
    const activeDevices = this.getDevices();
    const selfDevice = activeDevices.find((d) => d.id === deviceId) || {
      id: deviceId,
      kind,
      label,
      country,
      connectedAt: attachment.connectedAt,
    };
    this.ensureDeviceCat(selfDevice, activeDevices);
    const prof = this.room.profiles[deviceId];
    if (prof && (!prof.ownerTokenHash || prof.country !== country)) {
      if (!prof.ownerTokenHash) {
        prof.ownerTokenHash = sessionTokenHash;
        delete prof.ownerToken;
      }
      if (country) prof.country = country;
      this.persistState();
    }

    // Ensure this device's own cat starts on its own screen if not already placed
    if (!this.locations.has(deviceId)) {
      this.locations.set(deviceId, { hostDeviceId: deviceId, entryEdge: "left" });
    }

    // Send full sprite-hydrated snapshot (or compact v2 binary snapshot) to joining client
    const joinEvt = { kind: "device_joined", deviceId, label, country };
    try {
      if (protoVersion === 2) {
        this.binSeq = (this.binSeq + 1) & 0xffff;
        const allCats = this.getActiveCats(undefined, false);
        server.send(encodeV2Snapshot(this.room.autoRoam, activeDevices.length, allCats, deviceId, this.binSeq));
      } else {
        server.send(JSON.stringify(this.buildSnapshotPayload(joinEvt, undefined, true)));
      }
    } catch {
      // ignore
    }
    this.broadcast(this.buildSnapshotPayload(joinEvt, undefined, false), server);

    const respHeaders = new Headers();
    if (hasV2Proto) respHeaders.set("Sec-WebSocket-Protocol", "cybercat.v2");
    else if (hasV1Proto) respHeaders.set("Sec-WebSocket-Protocol", "cybercat.v1");
    return new Response(null, { status: 101, webSocket: client, headers: respHeaders });
  }

  async webSocketMessage(ws: WebSocket, rawMessage: string | ArrayBuffer): Promise<void> {
    const att = ws.deserializeAttachment() as SocketAttachment | null;
    if (!att) return;

    // Sliding-window rate limiting across BOTH JSON (v1) and Binary (v2) frames
    const now = Date.now();
    let rl = this.rateState.get(att.deviceId);
    if (!rl || now - rl.windowStart > RATE_WINDOW_MS) {
      rl = {
        windowStart: now,
        count: 0,
        lastSpriteAt: rl?.lastSpriteAt || 0,
        lastSummonAt: rl?.lastSummonAt || 0,
        lastTransferAt: rl?.lastTransferAt || 0,
      };
      this.rateState.set(att.deviceId, rl);
    }
    rl.count += 1;
    if (rl.count > RATE_ABUSE_DISCONNECT) {
      try { ws.close(1008, "Rate limit exceeded"); } catch {}
      return;
    }
    if (rl.count > RATE_MAX_MSGS) return;

    // Handle CyberCat Protocol v2 binary frames (`0xCC` header) from Rust Desktop & ESP32!
    if (rawMessage instanceof ArrayBuffer) {
      if (rawMessage.byteLength < BIN_HEADER_LEN || rawMessage.byteLength > 8192) return;
      const bytes = new Uint8Array(rawMessage);
      if (bytes[0] !== PROTO_MAGIC || (bytes[1] & 0x0f) !== PROTO_V2) return;
      const op = bytes[2];
      const dv = new DataView(rawMessage);
      const seq = dv.getUint16(3, true);
      const plen = dv.getUint16(5, true);
      if (BIN_HEADER_LEN + plen > bytes.length) return;
      const body = bytes.subarray(BIN_HEADER_LEN, BIN_HEADER_LEN + plen);

      if (op === OP_PING) {
        const pongBody = new Uint8Array(8);
        new DataView(pongBody.buffer).setBigUint64(0, BigInt(now), true);
        try { ws.send(encodeV2Frame(OP_PONG, 0, seq, pongBody)); } catch {}
        return;
      }

      // Translate v2 binary opcodes cleanly into standard JSON command pipeline so v1 & v2 share 100% logic!
      let translated: Record<string, unknown> | null = null;
      if (op === OP_INTERACT && body.length >= 2) {
        const acts = ["pet", "feed", "play", "wave", "nap"];
        const zones = ["head", "chin", "belly"];
        translated = { type: "interact", action: acts[body[0]] || "pet", zone: zones[body[1]] || "head" };
      } else if (op === OP_CHANGE_COLOR && body.length >= 1) {
        translated = { type: "change_color", colorIdx: body[0] % COLOR_COUNT };
      } else if (op === OP_SUMMON) {
        translated = { type: "summon", reason: "summon" };
      } else if (op === OP_TRANSFER_REQ && body.length >= 1) {
        translated = { type: "transfer", exitEdge: body[0] ? "right" : "left", reason: "manual" };
      }
      if (!translated) return;
      rawMessage = JSON.stringify(translated);
    }

    // Reject non-string / oversized JSON payloads before JSON.parse
    if (typeof rawMessage !== "string" || rawMessage.length > MAX_WS_MSG_BYTES) return;

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawMessage);
    } catch {
      return;
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return;
    const msg = parsed as Record<string, unknown>;

    const type = typeof msg.type === "string" ? msg.type : "";
    if (!ALLOWED_MSG_TYPES.has(type)) return;

    if (type === "ping") {
      ws.send(JSON.stringify({ type: "pong", serverTime: now }));
      return;
    }

    const devices = this.getDevices();
    const cats = this.getActiveCats();

    switch (type) {
      case "rename_device": {
        const nextLabel = sanitizeText(msg.label, 24);
        if (nextLabel) {
          ws.serializeAttachment({ ...att, label: nextLabel });
          const prof = this.room.profiles[att.deviceId];
          if (prof) {
            prof.ownerLabel = nextLabel;
            this.persistState();
          }
          this.broadcastSnapshot({ kind: "device_renamed", deviceId: att.deviceId, label: nextLabel });
        }
        return;
      }

      case "rename_cat": {
        const nextName = sanitizeText(msg.name, 16);
        const prof = this.room.profiles[att.deviceId];
        if (nextName && prof) {
          prof.name = nextName;
          this.persistState();
          this.broadcastSnapshot({ kind: "cat_renamed", catId: prof.id, name: nextName });
        }
        return;
      }

      case "change_color": {
        const prof = this.room.profiles[att.deviceId];
        if (prof) {
          const nextColor =
            typeof msg.colorIdx === "number" && Number.isFinite(msg.colorIdx)
              ? ((msg.colorIdx | 0) % COLOR_COUNT + COLOR_COUNT) % COLOR_COUNT
              : (prof.colorIdx + 1) % COLOR_COUNT;
          prof.colorIdx = nextColor;
          this.persistState();
          this.broadcastSnapshot({ kind: "cat_color", catId: prof.id, colorIdx: nextColor });
        }
        return;
      }

      case "set_custom_sprite": {
        if (now - rl.lastSpriteAt < SPRITE_MIN_INTERVAL_MS) return;
        const prof = this.room.profiles[att.deviceId];
        if (prof) {
          const raw = msg.sprite;
          if (raw === null || raw === "") {
            prof.customSprite = null;
          } else if (isValidCustomSprite(raw)) {
            prof.customSprite = raw;
          } else {
            return;
          }
          prof.spriteRev = (prof.spriteRev || 0) + 1;
          rl.lastSpriteAt = now;
          this.persistState();
          // Broadcast targeted sprite delta once (instead of embedding 64KB in every future snapshot!)
          this.broadcast({
            type: "sprite_update",
            catId: prof.id,
            spriteRev: prof.spriteRev,
            customSprite: prof.customSprite ?? null,
            serverTime: now,
          });
        }
        return;
      }

      case "get_sprite": {
        const reqCatId = sanitizeId(msg.catId, 60);
        if (!reqCatId) return;
        // Only allow fetching sprites of currently online cats in this room (never offline history)
        const onlineIds = new Set(devices.map((d) => d.id));
        const target = Object.values(this.room.profiles).find(
          (p) => p.id === reqCatId && onlineIds.has(p.ownerDeviceId)
        );
        if (!target) return;
        try {
          ws.send(
            JSON.stringify({
              type: "sprite_update",
              catId: target.id,
              spriteRev: target.spriteRev || 0,
              customSprite: target.customSprite ?? null,
              serverTime: now,
            })
          );
        } catch {}
        return;
      }

      case "toggle_autoroam": {
        this.room.autoRoam = Boolean(msg.enabled);
        this.persistState();
        this.broadcastSnapshot({ kind: "autoroam_changed", enabled: this.room.autoRoam });
        return;
      }

      case "interact": {
        const action = typeof msg.action === "string" ? msg.action : "";
        if (!ALLOWED_INTERACT_ACTIONS.has(action)) return;
        const zone = typeof msg.zone === "string" && ALLOWED_INTERACT_ZONES.has(msg.zone) ? msg.zone : "head";
        const requestedCatId = sanitizeId(msg.catId, 60);

        // Enforce authorization: sender can only interact with cats on their own screen or owned by them
        const onSenderScreen = cats.filter((c) => c.hostDeviceId === att.deviceId);
        const targets = requestedCatId
          ? cats.filter(
              (c) => c.id === requestedCatId && (c.hostDeviceId === att.deviceId || c.ownerDeviceId === att.deviceId)
            )
          : onSenderScreen.length > 0
            ? onSenderScreen
            : cats.filter((c) => c.ownerDeviceId === att.deviceId);
        if (targets.length === 0) return;

        for (const tCat of targets) {
          const prof = this.room.profiles[tCat.ownerDeviceId];
          if (!prof) continue;
          if (action === "pet") {
            prof.petCount += 1;
            prof.xp = (prof.xp || 0) + 4;
            if (zone === "belly" && prof.affection < 55) {
              prof.mood = "grumpy";
              prof.affection = clamp(prof.affection - 2);
            } else {
              prof.mood = "purring";
              prof.affection = clamp(prof.affection + 4);
              prof.energy = clamp(prof.energy + 2);
            }
          } else if (action === "feed") {
            prof.feedCount += 1;
            prof.xp = (prof.xp || 0) + 10;
            prof.hunger = clamp(prof.hunger - 28);
            prof.energy = clamp(prof.energy + 12);
            prof.affection = clamp(prof.affection + 5);
            prof.mood = "happy";
          } else if (action === "play" || action === "wave") {
            prof.xp = (prof.xp || 0) + 6;
            prof.energy = clamp(prof.energy - 5);
            prof.affection = clamp(prof.affection + 3);
            prof.mood = "playful";
          } else if (action === "nap") {
            prof.xp = (prof.xp || 0) + 3;
            prof.energy = clamp(prof.energy + 20);
            prof.mood = "sleepy";
          }
          prof.level = calcGrowthMetrics(prof.bornAt || Date.now(), Date.now()).stage;
          prof.personality = derivePersonality(prof.petCount, prof.feedCount, prof.affection);
          prof.updatedAt = Date.now();
        }

        this.persistState();
        this.broadcastSnapshot({
          kind: "interact",
          action,
          zone,
          catId: targets[0]?.id ?? null,
          byDeviceId: att.deviceId,
        });
        return;
      }

      case "transfer": {
        if (now - rl.lastTransferAt < TRANSFER_MIN_INTERVAL_MS) return;
        const requestedCatId = sanitizeId(msg.catId, 60);
        const exitEdge = msg.exitEdge === "left" ? "left" : "right";
        const reason = typeof msg.reason === "string" && ALLOWED_REASONS.has(msg.reason) ? msg.reason : "manual";
        rl.lastTransferAt = now;

        // Find the cat to transfer: specific catId (must currently reside on sender's screen!), or sender's cat
        let movingCat = requestedCatId
          ? cats.find((c) => c.id === requestedCatId && c.hostDeviceId === att.deviceId)
          : cats.find((c) => c.ownerDeviceId === att.deviceId && c.hostDeviceId === att.deviceId) ||
            cats.find((c) => c.hostDeviceId === att.deviceId);

        if (!movingCat) return;

        let targetId = sanitizeId(msg.targetDeviceId, 48);
        if (!targetId) {
          const other = devices.find((d) => d.id !== movingCat!.hostDeviceId);
          if (other) targetId = other.id;
        }
        if (!targetId || targetId === movingCat.hostDeviceId) return;
        const target = devices.find((d) => d.id === targetId);
        if (!target) return;

        const fromDeviceId = movingCat.hostDeviceId;
        const entryEdge: "left" | "right" = exitEdge === "right" ? "left" : "right";

        this.locations.set(movingCat.ownerDeviceId, { hostDeviceId: target.id, entryEdge });
        const prof = this.room.profiles[movingCat.ownerDeviceId];
        if (prof) {
          prof.mood = "playful";
          prof.xp = (prof.xp || 0) + 8;
          prof.level = calcGrowthMetrics(prof.bornAt || Date.now(), Date.now()).stage;
          prof.energy = clamp(prof.energy - 2);
          prof.updatedAt = Date.now();
          this.persistState();
        }

        const updatedCats = this.getActiveCats(undefined, false);

        this.broadcast({
          type: "transfer",
          catId: movingCat.id,
          catName: movingCat.name,
          fromDeviceId,
          toDeviceId: target.id,
          exitEdge,
          entryEdge,
          reason,
          autoRoam: this.room.autoRoam,
          cats: updatedCats,
          devices: this.getDevices(),
          serverTime: now,
        });
        return;
      }

      case "summon": {
        if (now - rl.lastSummonAt < SUMMON_MIN_INTERVAL_MS) return;
        const requestedCatId = sanitizeId(msg.catId, 60);
        const reason = typeof msg.reason === "string" && ALLOWED_REASONS.has(msg.reason) ? msg.reason : "summon";
        // Priority 1: summon specific catId; Priority 2: summon own cat home; Priority 3: invite a friend's cat over!
        let targetCat = requestedCatId
          ? cats.find((c) => c.id === requestedCatId && c.hostDeviceId !== att.deviceId)
          : cats.find((c) => c.ownerDeviceId === att.deviceId && c.hostDeviceId !== att.deviceId) ||
            cats.find((c) => c.hostDeviceId !== att.deviceId);

        if (!targetCat) {
          this.broadcastSnapshot({ kind: "already_here", byDeviceId: att.deviceId });
          return;
        }
        rl.lastSummonAt = now;

        const fromDeviceId = targetCat.hostDeviceId;
        const exitEdge: "left" | "right" = att.kind === "mobile" ? "right" : "left";
        const entryEdge: "left" | "right" = exitEdge === "right" ? "left" : "right";

        this.locations.set(targetCat.ownerDeviceId, { hostDeviceId: att.deviceId, entryEdge });
        const prof = this.room.profiles[targetCat.ownerDeviceId];
        if (prof) {
          prof.mood = "curious";
          prof.affection = clamp(prof.affection + 2);
          prof.updatedAt = Date.now();
          this.persistState();
        }

        const updatedCats = this.getActiveCats(undefined, false);

        this.broadcast({
          type: "transfer",
          catId: targetCat.id,
          catName: targetCat.name,
          fromDeviceId,
          toDeviceId: att.deviceId,
          exitEdge,
          entryEdge,
          reason,
          autoRoam: this.room.autoRoam,
          cats: updatedCats,
          devices: this.getDevices(),
          serverTime: now,
        });
        return;
      }
    }
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    const att = ws.deserializeAttachment() as SocketAttachment | null;
    const remaining = this.getDevices(ws);
    const stillConnected = Boolean(att && remaining.some((d) => d.id === att.deviceId));

    if (!stillConnected && att) {
      this.locations.delete(att.deviceId);
      this.rateState.delete(att.deviceId);
      // Any visiting cat from another online device returns home safely
      for (const [ownerId, loc] of this.locations.entries()) {
        if (loc.hostDeviceId === att.deviceId) {
          this.locations.set(ownerId, { hostDeviceId: ownerId, entryEdge: "left" });
        }
      }
      this.persistState();
      this.broadcastSnapshot({ kind: "device_left", deviceId: att.deviceId }, ws);
    }
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    try {
      ws.close(1011, "socket error");
    } catch {
      // ignore
    }
    await this.webSocketClose(ws);
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/ws") {
      const rawRoom = (url.searchParams.get("room") || "home").toLowerCase();
      const room = rawRoom.replace(/[^a-z0-9_-]/g, "").slice(0, 32) || "home";
      const stub = env.CAT_ROOM.getByName(room);

      // Inject authentic Cloudflare IP 2-letter country code (strip any client-spoofed header first!)
      const cfCountry = sanitizeCountry((request.cf as { country?: string } | undefined)?.country);
      const fwdHeaders = new Headers(request.headers);
      fwdHeaders.delete("X-CF-Country");
      if (cfCountry) fwdHeaders.set("X-CF-Country", cfCountry);

      return stub.fetch(new Request(request, { headers: fwdHeaders }));
    }

    if (url.pathname === "/api/health") {
      return Response.json(
        { ok: true, service: "cyber-cat", time: Date.now() },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const assetRes = await env.ASSETS.fetch(request);
    const headers = new Headers(assetRes.headers);
    const isAsset = /\.(js|css|svg|png|webp|ico)$/i.test(url.pathname);
    headers.set(
      "Cache-Control",
      isAsset ? "public, max-age=3600, stale-while-revalidate=86400" : "no-cache"
    );
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("X-Frame-Options", "DENY");
    headers.set("Referrer-Policy", "no-referrer");
    headers.set(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; connect-src 'self' wss: ws:; media-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'; object-src 'none'"
    );
    headers.set(
      "Permissions-Policy",
      "accelerometer=(self), gyroscope=(self), camera=(self), microphone=(self), geolocation=(), payment=(), usb=()"
    );
    return new Response(assetRes.body, {
      status: assetRes.status,
      statusText: assetRes.statusText,
      headers,
    });
  },
} satisfies ExportedHandler<Env>;
