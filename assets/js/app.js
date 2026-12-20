/* =========================================================
   NOËL 24 · 极光星愿邮局
   Vanilla JS · no dependencies · works offline
   ========================================================= */
(() => {
  'use strict';

  /* ---------- tiny helpers ---------- */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const pad2 = n => String(n).padStart(2, '0');
  const TAU = Math.PI * 2;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stackedHeroQuery = window.matchMedia('(max-width: 900px), (max-width: 1100px) and (orientation: portrait)');
  const isStackedHero = () => stackedHeroQuery.matches;
  const rand = (min = 0, max = 1) => min + Math.random() * (max - min);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  const esc = value => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const storage = {
    get(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (error) { return fallback; }
    },
    set(key, value) {
      try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (error) { /* private mode / file URL */ }
    }
  };

  const STORE = {
    wishes: 'noel24.wishes.v1',
    windows: 'noel24.windows.v1',
    sound: 'noel24.sound.v1'
  };
  const MAX_WISHES = 24;
  const MAX_WISH_LENGTH = 42;
  const MAX_AUTHOR_LENGTH = 8;
  const INITIAL_NOTES = 8;

  /* ---------- colour recipes ---------- */
  const COLORS = {
    gold:  { name: '香槟金', glow: 'rgba(245, 204, 128, .56)' },
    mint:  { name: '极光绿', glow: 'rgba(124, 240, 207, .52)' },
    red:   { name: '红丝绒', glow: 'rgba(255, 139, 132, .52)' },
    blue:  { name: '星夜蓝', glow: 'rgba(143, 196, 255, .54)' },
    pearl: { name: '月光白', glow: 'rgba(217, 245, 255, .48)' }
  };
  const USER_COLORS = ['gold', 'mint', 'red', 'blue'];
  const POSTER_PALETTE = {
    gold:  { light: '#fff6dc', mid: '#f2c66a', deep: '#85501e', glow: '#ffd080' },
    mint:  { light: '#e4fff3', mid: '#78e7c4', deep: '#0f514c', glow: '#7ef3d1' },
    red:   { light: '#ffd8c8', mid: '#ef7068', deep: '#651121', glow: '#ff8a80' },
    blue:  { light: '#e2f3ff', mid: '#84c1f5', deep: '#1b2c63', glow: '#8bc7ff' },
    pearl: { light: '#ffffff', mid: '#e8f3ef', deep: '#6b8896', glow: '#dff6ff' }
  };

  /* ---------- wishes already hanging on the tree ---------- */
  const SEED_WISHES = [
    { id: 'seed-01', text: '愿外婆的膝盖不再疼，冬天也能去公园晒太阳。', author: '小满', color: 'red', pattern: 'stripe', date: '12.18', x: 946, y: 520, r: 13 },
    { id: 'seed-02', text: '希望明年此时，我们还在彼此身边。', author: '阿澈', color: 'mint', pattern: 'snow', date: '12.18', x: 1152, y: 464, r: 12 },
    { id: 'seed-03', text: '今年一定要亲眼看到一次极光。', author: '林深', color: 'gold', pattern: 'stripe', date: '12.17', x: 1044, y: 330, r: 10 },
    { id: 'seed-04', text: '愿所有深夜赶路的人，都能遇见一盏等他的灯。', author: '山止', color: 'blue', pattern: 'star', date: '12.17', x: 1114, y: 612, r: 14 },
    { id: 'seed-05', text: '希望妈妈的新年，少一点操劳，多一点甜。', author: '七喜', color: 'pearl', pattern: 'plain', date: '12.16', x: 990, y: 402, r: 11 },
    { id: 'seed-06', text: '愿我勇敢一点，把喜欢说出口。', author: '鹿遥', color: 'gold', pattern: 'dots', date: '12.16', x: 1204, y: 570, r: 12 },
    { id: 'seed-07', text: '希望明年可以带爸妈去看海。', author: '南栀', color: 'red', pattern: 'stripe', date: '12.15', x: 898, y: 648, r: 13 },
    { id: 'seed-08', text: '愿这世界少一点分别，多一点不期而遇。', author: '佚名', color: 'blue', pattern: 'swirl', date: '12.15', x: 992, y: 705, r: 12 },
    { id: 'seed-09', text: '希望我的小猫健康快乐，陪我很多很多年。', author: '团子', color: 'mint', pattern: 'swirl', date: '12.14', x: 1091, y: 650, r: 15 },
    { id: 'seed-10', text: '愿每个认真生活的人，都被温柔以待。', author: '冬至', color: 'gold', pattern: 'snow', date: '12.14', x: 954, y: 602, r: 11 },
    { id: 'seed-11', text: '希望考研上岸，去喜欢的城市读书。', author: '阿昼', color: 'pearl', pattern: 'star', date: '12.13', x: 1164, y: 712, r: 13 },
    { id: 'seed-12', text: '愿爸爸戒烟成功，我们一起去滑雪。', author: '小北', color: 'red', pattern: 'dots', date: '12.13', x: 1102, y: 505, r: 11 },
    { id: 'seed-13', text: '希望下一场雪，落在我们重逢的那天。', author: '旧友', color: 'blue', pattern: 'stripe', date: '12.12', x: 1036, y: 392, r: 10 },
    { id: 'seed-14', text: '愿今年所有的遗憾，都是明年惊喜的铺垫。', author: '晚星', color: 'gold', pattern: 'plain', date: '12.12', x: 1232, y: 676, r: 12 },
    { id: 'seed-15', text: '希望奶奶的院子里，每年都有一棵新的小松树。', author: '松果', color: 'mint', pattern: 'star', date: '12.11', x: 1038, y: 738, r: 11 },
    { id: 'seed-16', text: '愿我们不必成为很厉害的大人，也能快乐。', author: '小岛', color: 'pearl', pattern: 'snow', date: '12.11', x: 1119, y: 382, r: 10 }
  ];
  const SEED_BY_ID = new Map(SEED_WISHES.map((w, index) => [w.id, { ...w, seedNo: index + 1 }]));

  /* spare places on the tree for wishes written by the visitor */
  const USER_SLOTS = [
    { x: 973, y: 562, r: 11 }, { x: 1082, y: 422, r: 11 }, { x: 1176, y: 532, r: 12 }, { x: 1024, y: 602, r: 10 },
    { x: 1136, y: 668, r: 11 }, { x: 924, y: 704, r: 11 }, { x: 1244, y: 612, r: 11 }, { x: 958, y: 472, r: 10 },
    { x: 1100, y: 722, r: 11 }, { x: 914, y: 598, r: 10 }, { x: 1208, y: 748, r: 10 }, { x: 1020, y: 648, r: 10 }
  ];
  const USER_PATTERNS = ['snow', 'swirl', 'stripe', 'dots', 'star', 'plain'];
  const userSlot = index => {
    const slot = USER_SLOTS[index % USER_SLOTS.length];
    const lap = Math.floor(index / USER_SLOTS.length);
    return { ...slot, x: slot.x + (lap ? (lap % 2 ? 5 : -5) : 0), y: slot.y + (lap ? 4 : 0), r: lap ? 9 : slot.r };
  };

  /* ---------- 24 little miracles ---------- */
  const WINDOW_STORIES = [
    { icon: 'cocoa', text: '热可可上，漂着三颗胖乎乎的棉花糖。' },
    { icon: 'letter', text: '给很久没联系的朋友，写一张手写卡。' },
    { icon: 'snowflake2', text: '在初雪里，踩下今冬第一行脚印。' },
    { icon: 'stocking', text: '把圣诞袜挂好，也留一颗糖给自己。' },
    { icon: 'music', text: '循环一首，能让你想起从前的歌。' },
    { icon: 'heart', text: '把红围巾系紧，去见想见的人。' },
    { icon: 'gift', text: '礼物不必昂贵，但要用心包好。' },
    { icon: 'bell', text: '听到钟声时，给想念的人发句问候。' },
    { icon: 'tree', text: '给窗台放棵小松树，让冬天有香气。' },
    { icon: 'candle', text: '平安夜，为晚归的人留一盏小灯。' },
    { icon: 'letter', text: '寄一张明信片，地址写“远方”。' },
    { icon: 'star-outline', text: '在零点之前，郑重地许一个愿望。' },
    { icon: 'cocoa', text: '烤一炉苹果派，让肉桂香铺满房间。' },
    { icon: 'snowman', text: '摸摸雪人的胡萝卜鼻子，说声辛苦了。' },
    { icon: 'heart', text: '和陌生人交换一个微笑，冬天暖一度。' },
    { icon: 'cocoa', text: '围着餐桌多坐十分钟，把话慢慢说完。' },
    { icon: 'book', text: '把今年最开心的事，写进年末的手账。' },
    { icon: 'star-outline', text: '给明年的自己，留一句只有你懂的暗号。' },
    { icon: 'snowflake2', text: '听雪落在松针上的声音，什么也不做。' },
    { icon: 'heart', text: '给爱的人一个比平时长三秒的拥抱。' },
    { icon: 'moon', text: '把旧年的疲惫，交给今晚的晚风。' },
    { icon: 'star-outline', text: '数一数今晚的星星，至少数到十。' },
    { icon: 'snowflake2', text: '对着初雪说一声：“你好呀，冬天。”' },
    { icon: 'star-outline', text: '原谅这一年的不完美，然后继续发光。' }
  ];

  /* =========================================================
     SOUND · an original little music box, synthesised live
     ========================================================= */

  const Sound = (() => {
    let enabled = storage.get(STORE.sound, true) !== false;
    let ctx = null;
    let master = null;
    let unlocked = false;
    let ambientStarted = false;
    let ambientTimer = null;
    let ambientStep = 0;

    const AMBIENT_LEVEL = .56;
    const PAD_CHORDS = [
      [146.83, 220.00, 293.66, 369.99, 440.00],   // D
      [123.47, 185.00, 246.94, 293.66, 369.99],   // Bm
      [98.00, 146.83, 196.00, 246.94, 392.00],    // G
      [110.00, 164.81, 220.00, 277.18, 329.63]    // A
    ];
    const SPARKLE_SCALE = [587.33, 659.25, 739.99, 880.00, 987.77, 1174.66, 1318.51, 1479.98];
    const WINDOW_SCALE = [587.33, 659.25, 739.99, 880.00, 987.77];

    function makeContext() {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = enabled ? AMBIENT_LEVEL : 0;
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -18;
        compressor.knee.value = 18;
        compressor.ratio.value = 3;
        compressor.attack.value = .02;
        compressor.release.value = .25;
        master.connect(compressor);
        compressor.connect(ctx.destination);
      } catch (error) {}
      return !!ctx;
    }

    function bell(freq, when = 0, dur = 2.8, vol = .06, bright = .22) {
      if (!ctx || !enabled || !Number.isFinite(freq)) return;
      const t = Math.max(ctx.currentTime + .025, when);
      const out = ctx.createGain();
      out.gain.setValueAtTime(.0001, t);
      out.gain.exponentialRampToValueAtTime(Math.max(.0002, vol), t + .012);
      out.gain.exponentialRampToValueAtTime(.0001, t + dur);
      out.connect(master);
      [[1, 1], [2.005, bright * .55], [3.01, bright * .24], [4.2, bright * .09]].forEach(([mul, amp]) => {
        const oscillator = ctx.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = freq * mul;
        const gain = ctx.createGain();
        gain.gain.value = amp;
        oscillator.connect(gain);
        gain.connect(out);
        oscillator.start(t);
        oscillator.stop(t + dur + .06);
      });
    }

    function padNote(freq, when, hold, level) {
      if (!ctx) return;
      const attack = 2.5;
      const release = 2.6;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(.0001, when);
      gain.gain.exponentialRampToValueAtTime(level, when + attack);
      gain.gain.setValueAtTime(level, when + Math.max(attack + .2, hold - release));
      gain.gain.exponentialRampToValueAtTime(.0001, when + hold + release);
      gain.connect(master);

      const sine = ctx.createOscillator();
      sine.type = 'sine';
      sine.frequency.value = freq;
      sine.detune.value = -4;
      sine.connect(gain);

      const soft = ctx.createOscillator();
      soft.type = 'triangle';
      soft.frequency.value = freq;
      soft.detune.value = 6;
      const softGain = ctx.createGain();
      softGain.gain.value = .18;
      soft.connect(softGain);
      softGain.connect(gain);

      sine.start(when);
      soft.start(when);
      sine.stop(when + hold + release + .08);
      soft.stop(when + hold + release + .08);
    }

    function playBar(when) {
      if (!ctx) return;
      const chord = PAD_CHORDS[ambientStep % PAD_CHORDS.length];
      ambientStep += 1;
      const hold = 5.5;
      chord.forEach((freq, index) => {
        const level = index === 0 ? .034 : (index === 1 ? .024 : .015);
        padNote(freq, when, hold, level);
      });
      // three sleepy, high notes dropping into the snow
      for (let i = 0; i < 3; i += 1) {
        const note = pick(SPARKLE_SCALE);
        bell(note, when + 1.5 + Math.random() * 5.4, 3.7, .028, .2);
      }
    }

    function startAmbient() {
      if (ambientStarted || !ctx) return;
      ambientStarted = true;
      ambientStep = 0;
      playBar(ctx.currentTime + .12);
      ambientTimer = window.setInterval(() => {
        if (ctx && ambientStarted) playBar(ctx.currentTime + .06);
      }, 8000);
    }

    function unlock() {
      if (!enabled || unlocked) return;
      if (!makeContext()) return;
      unlocked = true;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      master.gain.setTargetAtTime(AMBIENT_LEVEL, ctx.currentTime, .35);
      startAmbient();
    }

    function chime(freqs, gap = .11, vol = .07, dur = 3.2) {
      if (!enabled) return;
      if (!ctx) unlock();
      if (!ctx) return;
      const base = ctx.currentTime + .04;
      freqs.forEach((freq, index) => bell(freq, base + index * gap, dur * (index > 0 ? .9 : 1), vol, .26));
    }

    function popNote(index = Math.floor(Math.random() * 5)) {
      if (!enabled) return;
      if (!ctx) unlock();
      if (!ctx) return;
      bell(SPARKLE_SCALE[index % SPARKLE_SCALE.length], ctx.currentTime + .025, 2.2, .038, .24);
    }

    function windowNote(n) {
      if (!enabled) return;
      if (!ctx) unlock();
      if (!ctx) return;
      const octave = n > 12 ? 2 : 1;
      bell(WINDOW_SCALE[(n - 1) % WINDOW_SCALE.length] * octave, ctx.currentTime + .035, 2.6, .05, .22);
    }

    function lightChime() {
      chime([587.33, 739.99, 880.00, 1174.66, 1479.98], .12, .068, 3.4);
      if (!ctx) return;
      window.setTimeout(() => {
        if (ctx && enabled) chime([1174.66, 1479.98, 1760.00], .15, .038, 3.6);
      }, 760);
    }

    function sealChime() {
      chime([523.25, 659.25, 783.99, 1046.50, 1318.51], .085, .06, 3.3);
    }

    function fanfare() {
      chime([293.66, 369.99, 440.00, 587.33, 739.99, 880.00, 1174.66], .105, .065, 3.8);
      if (!ctx) return;
      window.setTimeout(() => {
        if (!ctx || !enabled) return;
        [587.33, 739.99, 880.00, 1174.66].forEach((f, i) => bell(f, ctx.currentTime + .05 + i * .025, 4.2, .052, .28));
      }, 900);
    }

    function toggle() {
      enabled = !enabled;
      storage.set(STORE.sound, enabled);
      if (enabled) {
        if (!makeContext()) { enabled = false; return false; }
        unlock();
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        master.gain.setTargetAtTime(AMBIENT_LEVEL, ctx.currentTime, .25);
        chime([659.25, 880.00, 1174.66], .085, .045, 2.6);
      } else if (ctx && master) {
        master.gain.setTargetAtTime(0, ctx.currentTime, .12);
      }
      return enabled;
    }

    return {
      get enabled() { return enabled; },
      unlock, toggle, chime, popNote, windowNote, lightChime, sealChime, fanfare
    };
  })();

  /* =========================================================
     WISHES · localStorage, ornaments, wall, postcard
     ========================================================= */

  const hero = $('#home');
  const sceneArt = $('#sceneArt');
  const ornamentsGroup = $('#treeOrnaments');
  const lightsGroup = $('#treeLights');
  const treeStarShape = $('.tree-star .star-shape');
  const postcard = $('#postcard');
  const wishForm = $('#wishForm');
  const wishText = $('#wishText');
  const wishAuthor = $('#wishAuthor');
  const charCount = $('#charCount');
  const wishError = $('#wishError');
  const sentCard = $('#sentCard');
  const orbOptions = $$('.orb-option');
  const wishNotes = $('#wishNotes');
  const wishCount = $('#wishCount');
  const toggleNotes = $('#toggleNotes');
  const sendWishButton = $('#sendWish');
  const popover = $('#wishPopover');
  const popText = $('#popText');
  const popAuthor = $('#popAuthor');
  const popOrb = $('#popOrb');
  const popMeta = $('#popMeta');
  const popKicker = $('#popKicker');
  const popWishAction = $('#popWishAction');
  const closePopoverButton = $('#closePopover');
  const shareWishButton = $('#shareWish');
  const shareModal = $('#shareModal');
  const closeShareButton = $('#closeShare');
  const shareOrb = $('#shareOrb');
  const sharePreviewText = $('#sharePreviewText');
  const sharePreviewAuthor = $('#sharePreviewAuthor');
  const copyShareLinkButton = $('#copyShareLink');
  const copyShareLabel = $('#copyShareLabel');
  const systemShareButton = $('#systemShare');
  const shareStatus = $('#shareStatus');
  const shareCard = $('.share-card', shareModal);
  const shareTabs = $('.share-tabs', shareModal);
  const shareTabPoster = $('#shareTabPoster');
  const shareTabLink = $('#shareTabLink');
  const sharePanelPoster = $('#sharePanelPoster');
  const sharePanelLink = $('#sharePanelLink');
  const posterFrame = $('#posterFrame');
  const posterImage = $('#posterImage');
  const posterLoading = $('#posterLoading');
  const downloadPosterLink = $('#downloadPoster');
  const copyMomentsTextButton = $('#copyMomentsText');
  const copyMomentsLabel = $('#copyMomentsLabel');
  const posterStatus = $('#posterStatus');
  const toast = $('#toast');

  const dateLabel = timestamp => {
    const date = new Date(timestamp);
    return `${pad2(date.getMonth() + 1)}.${pad2(date.getDate())}`;
  };

  const loadWishes = () => {
    const raw = storage.get(STORE.wishes, []);
    if (!Array.isArray(raw)) return [];
    const clean = [];
    raw.forEach(item => {
      if (!item || typeof item !== 'object') return;
      const text = String(item.text ?? '').trim().slice(0, MAX_WISH_LENGTH);
      if (!text) return;
      const author = String(item.author ?? '').trim().slice(0, MAX_AUTHOR_LENGTH) || '一位旅人';
      const color = USER_COLORS.includes(item.color) ? item.color : 'gold';
      const createdAt = Number.isFinite(Number(item.createdAt)) ? Number(item.createdAt) : Date.now();
      let id = typeof item.id === 'string' && /^user-[a-z0-9-]+$/i.test(item.id) ? item.id : `user-${createdAt.toString(36)}-${clean.length}`;
      if (clean.some(w => w.id === id)) id += `-${clean.length}`;
      clean.push({ id, text, author, color, createdAt });
    });
    return clean.slice(-MAX_WISHES);
  };
  let localWishes = loadWishes();

  /* ---------- shareable wish links (no backend: the wish travels inside the URL) ---------- */
  const GUEST_SLOT = { x: 1066, y: 565, r: 16, pattern: 'swirl' };

  const encodeSharePayload = wish => {
    // Compact binary format: [version, flags(color+pattern), authorBytes, author, text]
    // Keeping the token short matters because it is also drawn inside the QR code.
    const colorIndex = Math.max(0, USER_COLORS.indexOf(wish.color));
    const patternIndex = Math.max(0, USER_PATTERNS.indexOf(wish.pattern || 'swirl'));
    const encoder = new TextEncoder();
    const authorBytes = encoder.encode(String(wish.author || '一位旅人').slice(0, MAX_AUTHOR_LENGTH));
    const textBytes = encoder.encode(String(wish.text || '').slice(0, MAX_WISH_LENGTH));
    const bytes = new Uint8Array(3 + authorBytes.length + textBytes.length);
    bytes[0] = 2;
    bytes[1] = (colorIndex & 7) | ((patternIndex & 7) << 3);
    bytes[2] = authorBytes.length;
    bytes.set(authorBytes, 3);
    bytes.set(textBytes, 3 + authorBytes.length);
    let binary = '';
    bytes.forEach(byte => { binary += String.fromCharCode(byte); });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };

  const decodeSharePayload = token => {
    if (!token || token.length > 2000) return null;
    try {
      const clean = token.replace(/-/g, '+').replace(/_/g, '/');
      const binary = atob(clean + '='.repeat((4 - clean.length % 4) % 4));
      const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
      const decoder = new TextDecoder();
      if (bytes[0] === 2) {
        if (bytes.length < 4) return null;
        const flags = bytes[1];
        const color = USER_COLORS[flags & 7];
        if (!color) return null;
        const pattern = USER_PATTERNS[(flags >> 3) & 7] || 'swirl';
        const authorLength = bytes[2];
        if (authorLength > 32 || 3 + authorLength > bytes.length) return null;
        const author = decoder.decode(bytes.slice(3, 3 + authorLength)).trim().slice(0, MAX_AUTHOR_LENGTH) || '一位旅人';
        const text = decoder.decode(bytes.slice(3 + authorLength)).replace(/\s+/g, ' ').trim().slice(0, MAX_WISH_LENGTH);
        if (text.length < 2) return null;
        return { text, author, color, pattern };
      }
      // Legacy v1 links (base64url of a JSON payload) stay valid forever.
      const data = JSON.parse(decoder.decode(bytes));
      if (!data || data.v !== 1) return null;
      const text = String(data.t ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_WISH_LENGTH);
      if (text.length < 2) return null;
      const author = String(data.a ?? '').trim().slice(0, MAX_AUTHOR_LENGTH) || '一位旅人';
      const color = USER_COLORS.includes(data.c) ? data.c : 'gold';
      const pattern = USER_PATTERNS.includes(data.p) ? data.p : 'swirl';
      return { text, author, color, pattern };
    } catch (error) {
      return null;
    }
  };

  const loadGuestWish = () => {
    let token = null;
    try { token = new URLSearchParams(window.location.search).get('wish'); } catch (error) { /* ignore malformed URL */ }
    const data = decodeSharePayload(token);
    return data ? { ...data, id: 'guest-wish', guest: true, date: '来自分享' } : null;
  };
  let guestWish = loadGuestWish();

  function getAllWishes() {
    return [
      ...localWishes.map((wish, index) => ({ ...wish, mine: true, localIndex: index, date: dateLabel(wish.createdAt) })).reverse(),
      ...(guestWish ? [{ ...guestWish, mine: false }] : []),
      ...SEED_WISHES.map((wish, index) => ({ ...wish, mine: false, seedNo: index + 1 }))
    ];
  }

  function findWish(id) {
    const localIndex = localWishes.findIndex(w => w.id === id);
    if (localIndex !== -1) {
      const w = localWishes[localIndex];
      return { ...w, mine: true, localIndex, date: dateLabel(w.createdAt) };
    }
    if (guestWish && id === guestWish.id) return guestWish;
    return SEED_BY_ID.get(id) || null;
  }

  /* ---------- little glass baubles, drawn as SVG ---------- */
  function patternFor(pattern, r) {
    switch (pattern) {
      case 'stripe':
        return `<path d="M ${-r * 1.2} ${r * .4} L ${r * .18} ${-r * 1.15} M ${-r * .55} ${r * .92} L ${r * .86} ${-r * .58}" fill="none" stroke="rgba(255,247,226,.38)" stroke-width="${r * .22}"/>`;
      case 'dots':
        return `<g fill="rgba(255,251,239,.43)"><circle cx="${-r * .38}" cy="${-r * .34}" r="${r * .17}"/><circle cx="${r * .26}" cy="${-r * .43}" r="${r * .11}"/><circle cx="${r * .05}" cy="${r * .1}" r="${r * .17}"/><circle cx="${r * .46}" cy="${r * .35}" r="${r * .11}"/><circle cx="${-r * .4}" cy="${r * .34}" r="${r * .12}"/></g>`;
      case 'snow':
        return `<g fill="none" stroke="rgba(255,251,240,.53)" stroke-width="${r * .105}" stroke-linecap="round"><path d="M0 ${-r * .58}V${r * .58}M${-r * .5} ${-r * .29}L${r * .5} ${r * .29}M${r * .5} ${-r * .29}L${-r * .5} ${r * .29}"/><circle r="${r * .16}" fill="rgba(255,251,240,.5)" stroke="none"/></g>`;
      case 'swirl':
        return `<path d="M ${-r * .86} ${r * .26}C ${-r * .5} ${-r * .7} ${r * .18} ${-r * .8} ${r * .52} ${-r * .15}S ${r * .18} ${r * .8} ${-r * .12} ${r * .38}" fill="none" stroke="rgba(255,249,230,.42)" stroke-width="${r * .16}" stroke-linecap="round"/><path d="M ${r * .2} ${r * .82}H${r * .52}" fill="none" stroke="rgba(255,249,230,.32)" stroke-width="${r * .14}" stroke-linecap="round"/>`;
      case 'star':
        return `<path d="M0 ${-r * .64}C ${r * .1} ${-r * .18} ${r * .24} ${-r * .12} ${r * .64} 0C ${r * .24} ${r * .12} ${r * .1} ${r * .18} 0 ${r * .64}C ${-r * .1} ${r * .18} ${-r * .24} ${r * .12} ${-r * .64} 0C ${-r * .24} ${-r * .12} ${-r * .1} ${-r * .18} 0 ${-r * .64}Z" fill="rgba(255,248,226,.54)"/><circle cx="${r * .5}" cy="${-r * .4}" r="${r * .09}" fill="rgba(255,250,232,.55)"/>`;
      default:
        return `<path d="M ${-r * .55} ${-r * .05}Q 0 ${r * .4} ${r * .55} ${-r * .05}" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="${r * .12}" stroke-linecap="round"/>`;
    }
  }

  function ornamentMarkup(wish, highlightId) {
    const r = wish.r;
    const pattern = wish.pattern || 'plain';
    const glow = COLORS[wish.color]?.glow || COLORS.gold.glow;
    const clipId = `orb-clip-${wish.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
    const guest = wish.guest === true;
    const label = `${guest ? '打开朋友的星愿' : '打开星愿球'}：${wish.text}——${wish.author}`;
    return `<g class="bauble-anchor" transform="translate(${wish.x} ${wish.y})">
      <g class="bauble${wish.id === highlightId ? ' is-new' : ''}${guest ? ' is-guest' : ''}" data-wish-id="${esc(wish.id)}" tabindex="0" role="button" aria-label="${esc(label)}" aria-haspopup="dialog" aria-expanded="false" style="color:${glow}">
        <circle class="b-halo" r="${(r * 2.2).toFixed(1)}" fill="currentColor" opacity=".18"/>
        <circle r="${(r * 1.5).toFixed(1)}" fill="currentColor" opacity=".22"/>
        <circle r="${r}" fill="url(#orb-${wish.color})" stroke="rgba(255,240,208,.45)" stroke-width=".8"/>
        <g clip-path="url(#${clipId})">${patternFor(pattern, r)}<circle r="${(r * .86).toFixed(1)}" fill="none" stroke="rgba(255,247,224,.19)" stroke-width=".7"/></g>
        <ellipse cx="${-r * .34}" cy="${-r * .4}" rx="${r * .26}" ry="${r * .13}" fill="#fff" opacity=".66" transform="rotate(-32 ${-r * .34} ${-r * .4})"/>
        <path d="M ${r * .7} ${r * .38} A ${r * .82} ${r * .82} 0 0 1 ${r * .2} ${r * .79}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width=".8" stroke-linecap="round"/>
        <rect x="${-r * .23}" y="${-r - r * .33}" width="${r * .46}" height="${r * .27}" rx="1.2" fill="url(#gGold)"/>
        <circle cy="${-r - r * .52}" r="${r * .16}" fill="none" stroke="#f7d894" stroke-width="1.1"/>
        <circle class="b-ring" r="${r + 4.5}"/>
        ${guest ? `<circle class="b-ring guest-ring" r="${(r + 6.5).toFixed(1)}"/>` : ''}
        <clipPath id="${clipId}"><circle r="${r}"/></clipPath>
      </g>
    </g>`;
  }

  function renderOrnaments(highlightId = null) {
    const parts = [];
    localWishes.forEach((wish, index) => {
      const slot = userSlot(index);
      const pattern = USER_PATTERNS[index % USER_PATTERNS.length];
      parts.push(ornamentMarkup({ ...wish, ...slot, pattern }, highlightId));
    });
    SEED_WISHES.forEach(wish => parts.push(ornamentMarkup(wish, highlightId)));
    if (guestWish) {
      parts.push(ornamentMarkup({ ...guestWish, ...GUEST_SLOT, pattern: guestWish.pattern || GUEST_SLOT.pattern, guest: true }, highlightId));
    }
    ornamentsGroup.innerHTML = parts.join('');
  }

  /* ---------- fairy-light garlands, sampled along gentle swags ---------- */
  const GARLANDS = [
    'M 1014 318 C 1038 348 1061 357 1080 343 S 1105 318 1119 314',
    'M 979 414 C 1009 448 1048 452 1081 431 S 1130 390 1152 401',
    'M 941 508 C 978 544 1026 555 1068 528 S 1143 480 1184 502',
    'M 897 613 C 942 657 1002 670 1054 637 S 1151 579 1214 618',
    'M 859 716 C 909 754 979 766 1038 732 S 1161 680 1252 716'
  ];
  const BULB_COLORS = ['#ffe1a0', '#ffe1a0', '#fff1c8', '#ffd17c', '#ffe1a0', '#8debd0', '#ffab96'];

  function buildTreeLights() {
    let html = '';
    const probe = document.createElementNS(SVG_NS, 'path');
    probe.style.visibility = 'hidden';
    lightsGroup.appendChild(probe);
    GARLANDS.forEach((d, gi) => {
      probe.setAttribute('d', d);
      const length = probe.getTotalLength();
      html += `<path class="garland-line" d="${d}"/>`;
      const count = Math.max(4, Math.round(length / 25));
      for (let i = 0; i < count; i += 1) {
        const point = probe.getPointAtLength(length * (.03 + .94 * (i / (count - 1))));
        const color = pick(BULB_COLORS);
        const radius = 1.7 + Math.random() * 1.05;
        html += `<g class="bulb">` +
          `<circle cx="${point.x.toFixed(1)}" cy="${point.y.toFixed(1)}" r="${(radius * 3).toFixed(1)}" fill="${color}" opacity=".14"/>` +
          `<circle cx="${point.x.toFixed(1)}" cy="${point.y.toFixed(1)}" r="${(radius * 1.9).toFixed(1)}" fill="${color}" opacity=".26"/>` +
          `<circle cx="${point.x.toFixed(1)}" cy="${point.y.toFixed(1)}" r="${radius.toFixed(2)}" fill="${color}"/></g>`;
      }
    });
    probe.remove();
    lightsGroup.innerHTML = html;
  }

  /* ---------- greeting line when an ornament is opened ---------- */
  let popoverAnchor = null;
  let ignoreScrollCloseUntil = 0;

  function closePopover(returnFocus = false) {
    if (popover.hidden) return;
    popover.hidden = true;
    if (popoverAnchor) {
      popoverAnchor.setAttribute('aria-expanded', 'false');
      if (returnFocus && popoverAnchor.isConnected) popoverAnchor.focus({ preventScroll: true });
    }
    popoverAnchor = null;
  }

  function openPopover(wishId, anchor, options = {}) {
    const wish = findWish(wishId);
    if (!wish) return;
    closePopover(false);
    popoverAnchor = anchor;
    popText.textContent = wish.text;
    popAuthor.textContent = `—— ${wish.author}`;
    popOrb.className = `pop-orb orb-${wish.color} glow-${wish.color}`;
    popKicker.textContent = wish.guest ? 'A WISH FROM A FRIEND' : 'A WISH FROM THE TREE';
    popWishAction.querySelector('span').textContent = wish.guest ? '回赠一枚我的星愿' : '也寄一枚我的星愿';
    popMeta.textContent = wish.guest
      ? '来自朋友的分享 · 已挂在你的极光雪国'
      : wish.mine
        ? `MY WISH · ${wish.date} · 星愿球已挂上圣诞树`
        : `第 ${pad2(wish.seedNo)} 枚星愿球 · ${wish.date} · 来自北极星`;
    popover.hidden = false;
    popover.classList.remove('is-below');
    popover.style.left = '';
    popover.style.top = '';
    anchor.setAttribute('aria-expanded', 'true');
    if (options.focus !== false) closePopoverButton.focus({ preventScroll: true });

    if (window.innerWidth <= 600) {
      popover.style.removeProperty('--tip-x');
      return;
    }
    requestAnimationFrame(() => {
      const anchorRect = anchor.getBoundingClientRect();
      const popRect = popover.getBoundingClientRect();
      let left = anchorRect.left + anchorRect.width / 2 - popRect.width / 2;
      left = clamp(left, 12, window.innerWidth - popRect.width - 12);
      let top = anchorRect.top - popRect.height - 16;
      let below = false;
      if (top < 78) { top = anchorRect.bottom + 16; below = true; }
      top = clamp(top, 74, Math.max(74, window.innerHeight - popRect.height - 12));
      popover.style.left = `${left}px`;
      popover.style.top = `${top}px`;
      popover.style.setProperty('--tip-x', `${clamp(anchorRect.left + anchorRect.width / 2 - left, 22, popRect.width - 22)}px`);
      popover.classList.toggle('is-below', below);
    });
  }

  ornamentsGroup.addEventListener('click', event => {
    const bauble = event.target.closest('.bauble');
    if (!bauble) return;
    event.stopPropagation();
    openPopover(bauble.dataset.wishId, bauble);
  });
  ornamentsGroup.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const bauble = event.target.closest('.bauble');
    if (!bauble) return;
    event.preventDefault();
    openPopover(bauble.dataset.wishId, bauble);
  });
  closePopoverButton.addEventListener('click', () => closePopover(true));
  popWishAction.addEventListener('click', () => {
    closePopover(false);
    goToWishForm(true);
  });
  document.addEventListener('pointerdown', event => {
    if (popover.hidden) return;
    if (popover.contains(event.target) || event.target.closest('.bauble')) return;
    closePopover(false);
  }, true);
  window.addEventListener('scroll', () => {
    if (!popover.hidden && performance.now() > ignoreScrollCloseUntil) closePopover(false);
  }, { passive: true });
  window.addEventListener('resize', () => { if (!popover.hidden) closePopover(false); });

  /* ---------- toast ---------- */
  let toastTimer = 0;
  function showToast(message, duration = 2800) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), duration);
  }

  /* ---------- the wish wall ---------- */
  let wallExpanded = false;
  let newestWishId = null;

  function renderWall() {
    const list = getAllWishes();
    const limit = wallExpanded ? list.length : Math.min(INITIAL_NOTES, list.length);
    const fragment = document.createDocumentFragment();
    list.slice(0, limit).forEach((wish, index) => {
      const note = document.createElement('article');
      note.className = `wish-note glow-${wish.color}${wish.mine ? ' is-mine' : ''}${wish.guest ? ' is-guest' : ''}${wish.id === newestWishId ? ' is-new' : ''}`;
      note.style.setProperty('--tint', COLORS[wish.color]?.glow || COLORS.gold.glow);

      const top = document.createElement('div');
      top.className = 'wish-note-top';
      const tag = document.createElement('span');
      tag.className = 'wish-note-tag';
      const orb = document.createElement('i');
      orb.className = `note-orb orb-${wish.color} glow-${wish.color}`;
      orb.setAttribute('aria-hidden', 'true');
      tag.appendChild(orb);
      tag.appendChild(document.createTextNode(
        wish.guest ? "FRIEND'S WISH · 朋友的星愿" : wish.mine ? 'MY WISH · 我的星愿' : `WISH No.${pad2(wish.seedNo)} · 树上的星愿`
      ));
      top.appendChild(tag);
      if (wish.mine) {
        const shareButton = document.createElement('button');
        shareButton.type = 'button';
        shareButton.className = 'wish-note-share';
        shareButton.dataset.shareWish = wish.id;
        shareButton.setAttribute('aria-label', `分享这枚星愿：${wish.text}`);
        shareButton.innerHTML = '<svg aria-hidden="true"><use href="#ico-share"></use></svg><span>分享</span>';
        top.appendChild(shareButton);
      }
      const text = document.createElement('p');
      text.className = 'wish-note-text';
      text.textContent = `“${wish.text}”`;
      const foot = document.createElement('div');
      foot.className = 'wish-note-foot';
      const author = document.createElement('span');
      author.className = 'wish-note-author';
      author.textContent = wish.author;
      const date = document.createElement('span');
      date.className = 'wish-note-date';
      date.textContent = wish.date;
      foot.appendChild(author);
      foot.appendChild(date);
      note.appendChild(top);
      note.appendChild(text);
      note.appendChild(foot);
      fragment.appendChild(note);
    });
    wishNotes.replaceChildren(fragment);
    wishCount.textContent = String(list.length);
    toggleNotes.hidden = list.length <= INITIAL_NOTES;
    toggleNotes.setAttribute('aria-expanded', String(wallExpanded));
    toggleNotes.querySelector('span').textContent = wallExpanded ? '收起星愿簿' : `展开全部 ${list.length} 枚星愿`;
    toggleNotes.querySelector('svg').style.transform = wallExpanded ? 'rotate(180deg)' : '';
  }

  toggleNotes.addEventListener('click', () => {
    wallExpanded = !wallExpanded;
    renderWall();
  });

  /* ---------- poster studio: a 1080 × 1440 collectible drawn in the browser ---------- */
  const POSTER_W = 1080;
  const POSTER_H = 1440;
  const POSTER_FONT_SERIF = '"Noel Serif", "Noto Serif SC", "Songti SC", "SimSun", "Segoe UI Emoji", "Apple Color Emoji", serif';
  const POSTER_FONT_DISPLAY = '"Cormorant Garamond", Georgia, "Times New Roman", serif';
  const POSTER_FONT_UI = '"Manrope", "Noto Sans SC", "Microsoft YaHei", sans-serif';
  let qrLoaderPromise = null;

  function loadQrLibrary() {
    if (typeof window.qrcode === 'function') return Promise.resolve(window.qrcode);
    if (!qrLoaderPromise) {
      qrLoaderPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'assets/js/qrcode.js';
        script.async = true;
        script.onload = () => {
          if (typeof window.qrcode === 'function') resolve(window.qrcode);
          else reject(new Error('QR library unavailable'));
        };
        script.onerror = () => reject(new Error('QR library could not be loaded'));
        document.head.appendChild(script);
      }).catch(error => {
        qrLoaderPromise = null;
        throw error;
      });
    }
    return qrLoaderPromise;
  }

  async function preparePosterFonts() {
    if (!document.fonts || typeof document.fonts.load !== 'function') return;
    const specimen = '星愿圣诞快乐';
    try {
      await Promise.all([
        document.fonts.load('600 64px "Noel Serif"', specimen),
        document.fonts.load('500 30px "Noel Serif"', specimen),
        document.fonts.load('600 40px "Cormorant Garamond"', 'NOEL'),
        document.fonts.load('600 16px Manrope', 'AURORA WISH POST'),
        document.fonts.load('500 16px Manrope', 'AURORA WISH POST')
      ]);
    } catch (error) { /* system fallbacks will still render the poster */ }
  }

  const posterRgba = (hex, alpha) => {
    const value = parseInt(hex.replace('#', ''), 16);
    return `rgba(${(value >> 16) & 255},${(value >> 8) & 255},${value & 255},${alpha})`;
  };

  function posterRng(seed) {
    let a = seed >>> 0;
    return () => {
      a += 0x6D2B79F5;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function posterRoundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function posterStar(ctx, cx, cy, radius, rotation, color, inner = .28) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const r = i % 2 === 0 ? radius : radius * inner;
      const angle = i * Math.PI / 4;
      const x = Math.sin(angle) * r;
      const y = -Math.cos(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function posterSpaced(ctx, text, x, y, spacing, align = 'center') {
    const chars = Array.from(text);
    const widths = chars.map(char => ctx.measureText(char).width);
    const total = widths.reduce((sum, width) => sum + width, 0) + spacing * Math.max(0, chars.length - 1);
    let cursor = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    ctx.textAlign = 'left';
    chars.forEach((char, index) => {
      ctx.fillText(char, cursor, y);
      cursor += widths[index] + spacing;
    });
  }

  function posterGraphemes(text) {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      const segmenter = new Intl.Segmenter('zh', { granularity: 'grapheme' });
      return Array.from(segmenter.segment(text), part => part.segment);
    }
    return Array.from(text);
  }

  function wrapPosterText(ctx, text, maxWidth) {
    const lines = [];
    let line = '';
    posterGraphemes(text).forEach(part => {
      if (part === '\n') {
        if (line.trim()) lines.push(line.trim());
        line = '';
        return;
      }
      const next = line + part;
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line.trimEnd());
        line = part === ' ' ? '' : part;
      } else {
        line = next;
      }
    });
    if (line.trim()) lines.push(line.trimEnd());
    return lines;
  }

  function balancePosterLines(ctx, text, maxWidth, expectedLines) {
    if (expectedLines <= 1) return wrapPosterText(ctx, text, maxWidth);
    // Find the narrowest measure that still needs the same number of lines.
    // The greedy wrap at that width leaves much more even, poster-like lines.
    let low = 1;
    let high = maxWidth;
    for (let i = 0; i < 18; i += 1) {
      const mid = (low + high) / 2;
      if (wrapPosterText(ctx, text, mid).length <= expectedLines) high = mid;
      else low = mid;
    }
    return wrapPosterText(ctx, text, high + 2);
  }

  function posterColorStops(colors) {
    return colors.map(css => {
      const match = css.match(/rgba?\(([^)]+)\)/);
      if (!match) return [255, 255, 255, 0];
      const parts = match[1].split(',').map(Number);
      return [parts[0], parts[1], parts[2], parts[3] ?? 1];
    });
  }

  function posterColorAt(stops, t) {
    const positions = [0, .2, .5, .8, 1];
    for (let i = 1; i < positions.length; i += 1) {
      if (t <= positions[i]) {
        const k = Math.min(1, Math.max(0, (t - positions[i - 1]) / (positions[i] - positions[i - 1])));
        return stops[i - 1].map((value, channel) => value + (stops[i][channel] - value) * k);
      }
    }
    return stops[stops.length - 1];
  }

  function paintPosterAuroraSoft(ctx, ribbons) {
    // CanvasRenderingContext2D.filter is missing on older iOS / WeChat
    // webviews. Paint the same ribbons from overlapping radial-gradient
    // glows and fine curtain filaments instead of relying on ctx.filter.
    ribbons.forEach(rb => {
      const stops = posterColorStops(rb.colors);
      const sample = t => {
        const wave = Math.sin(t * TAU * rb.freq + rb.phase) + .43 * Math.sin(t * TAU * rb.freq * 2.12 - rb.phase * .65 + rb.f2) + .22 * Math.sin(t * TAU * rb.freq * 3.5 + rb.phase * .3);
        const taper = Math.pow(Math.max(0, Math.sin(t * Math.PI)), .45);
        return {
          center: rb.y + rb.amp * wave,
          thickness: rb.thick * (.55 + .38 * Math.sin(t * TAU * rb.f2 - rb.phase * 1.4)) * taper + 2,
          color: posterColorAt(stops, t)
        };
      };
      const stamps = 74;
      for (let i = 0; i <= stamps; i += 1) {
        const t = i / stamps;
        const point = sample(t);
        const alpha = point.color[3];
        if (alpha <= .005) continue;
        const rx = Math.max(46, point.thickness * .78);
        const ry = Math.max(12, point.thickness * .52);
        const rgb = point.color.slice(0, 3).map(Math.round).join(',');
        ctx.save();
        ctx.translate(t * POSTER_W, point.center);
        ctx.scale(1, ry / rx);
        const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        glow.addColorStop(0, `rgba(${rgb},${(alpha * .2).toFixed(3)})`);
        glow.addColorStop(.45, `rgba(${rgb},${(alpha * .1).toFixed(3)})`);
        glow.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 30; j += 1) {
        const t = (j + .5) / 30;
        const point = sample(t);
        const alpha = point.color[3];
        if (alpha <= .02) continue;
        const rgb = point.color.slice(0, 3).map(Math.round).join(',');
        const top = point.center - point.thickness * .82 - (j % 4) * 6;
        const bottom = point.center + point.thickness * .26;
        const filament = ctx.createLinearGradient(0, top, 0, bottom);
        filament.addColorStop(0, `rgba(${rgb},0)`);
        filament.addColorStop(.34, `rgba(${rgb},${(alpha * .085).toFixed(3)})`);
        filament.addColorStop(1, `rgba(${rgb},0)`);
        ctx.strokeStyle = filament;
        ctx.lineWidth = 1.6 + (j % 3) * .6;
        ctx.beginPath();
        ctx.moveTo(t * POSTER_W, top);
        ctx.quadraticCurveTo(t * POSTER_W + Math.sin(t * 20 + j) * 8, point.center, t * POSTER_W + Math.sin(t * 31 + j) * 7, bottom);
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function paintPosterBackground(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, POSTER_H);
    sky.addColorStop(0, '#020c16');
    sky.addColorStop(.24, '#071a2a');
    sky.addColorStop(.45, '#0c2b3b');
    sky.addColorStop(.67, '#0a2432');
    sky.addColorStop(.82, '#061723');
    sky.addColorStop(1, '#04111a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, POSTER_W, POSTER_H);

    // Aurora curtains
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const ribbons = [
      { y: 222, amp: 58, freq: .95, thick: 168, phase: .4, f2: 2.1, colors: ['rgba(76,236,192,0)', 'rgba(76,236,192,.72)', 'rgba(107,190,236,.62)', 'rgba(167,133,255,.55)', 'rgba(167,133,255,0)'] },
      { y: 314, amp: 43, freq: 1.24, thick: 104, phase: 2.4, f2: 1.85, colors: ['rgba(80,232,196,0)', 'rgba(80,232,196,.48)', 'rgba(87,178,220,.45)', 'rgba(145,129,240,.42)', 'rgba(145,129,240,0)'] },
      { y: 166, amp: 32, freq: 1.56, thick: 78, phase: 4.0, f2: 2.6, colors: ['rgba(95,211,236,0)', 'rgba(100,208,236,.35)', 'rgba(160,141,240,.31)', 'rgba(220,136,210,.3)', 'rgba(220,136,210,0)'] }
    ];
    if ('filter' in ctx) {
      ribbons.forEach(rb => {
        const gradient = ctx.createLinearGradient(70, 0, 1010, 0);
        gradient.addColorStop(0, rb.colors[0]);
        gradient.addColorStop(.2, rb.colors[1]);
        gradient.addColorStop(.5, rb.colors[2]);
        gradient.addColorStop(.8, rb.colors[3]);
        gradient.addColorStop(1, rb.colors[4]);
        const steps = 48;
        const top = [], bottom = [];
        for (let i = 0; i <= steps; i += 1) {
          const xn = i / steps;
          const wave = Math.sin(xn * TAU * rb.freq + rb.phase) + .43 * Math.sin(xn * TAU * rb.freq * 2.12 - rb.phase * .65 + rb.f2) + .22 * Math.sin(xn * TAU * rb.freq * 3.5 + rb.phase * .3);
          const center = rb.y + rb.amp * wave;
          const taper = Math.pow(Math.max(0, Math.sin(xn * Math.PI)), .45);
          const thickness = rb.thick * (.55 + .38 * Math.sin(xn * TAU * rb.f2 - rb.phase * 1.4)) * taper + 2;
          top.push(center - thickness * .5);
          bottom.push(center + thickness * .5);
        }
        ctx.beginPath();
        ctx.moveTo(0, top[0]);
        for (let i = 1; i <= steps; i += 1) ctx.lineTo(i / steps * POSTER_W, top[i]);
        for (let i = steps; i >= 0; i -= 1) ctx.lineTo(i / steps * POSTER_W, bottom[i]);
        ctx.closePath();
        ctx.filter = 'blur(20px)';
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.filter = 'none';
      });
    } else {
      paintPosterAuroraSoft(ctx, ribbons);
    }
    ctx.restore();

    // Stars
    const rng = posterRng(241224);
    ctx.save();
    for (let i = 0; i < 118; i += 1) {
      const x = rng() * POSTER_W;
      const y = 24 + Math.pow(rng(), 1.08) * 592;
      const bright = rng();
      if (bright > .9) {
        posterStar(ctx, x, y, 3 + rng() * 4, rng() * Math.PI, `rgba(255,236,190,${.35 + rng() * .42})`);
      } else {
        ctx.fillStyle = `rgba(232,246,255,${.22 + rng() * .6})`;
        ctx.beginPath();
        ctx.arc(x, y, .7 + rng() * 1.9, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();

    // Moon & orbit
    drawPosterMoon(ctx, 846, 232, 71);

    // Mountains — far ridge
    const farPoints = [[0, 596], [64, 544], [118, 512], [178, 474], [228, 452], [268, 488], [318, 518], [376, 542], [434, 508], [486, 524], [540, 548], [604, 506], [662, 524], [730, 494], [790, 466], [838, 500], [890, 520], [942, 488], [996, 526], [1040, 502], [1080, 534]];
    ctx.save();
    const farGrad = ctx.createLinearGradient(0, 440, 0, 730);
    farGrad.addColorStop(0, '#224b60');
    farGrad.addColorStop(.55, '#12364a');
    farGrad.addColorStop(1, '#0a2132');
    ctx.fillStyle = farGrad;
    ctx.beginPath();
    farPoints.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
    ctx.lineTo(1080, 740);
    ctx.lineTo(0, 740);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(213,241,247,.32)';
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    [[178, 474], [228, 452], [268, 488]].forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
    [[376, 542], [434, 508], [486, 524], [540, 548], [604, 506]].forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
    [[730, 494], [790, 466], [838, 500], [890, 520], [942, 488]].forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
    ctx.stroke();
    ctx.restore();

    // Near ridge
    const nearPoints = [[0, 648], [70, 614], [132, 584], [190, 602], [252, 568], [310, 592], [370, 618], [438, 592], [500, 624], [560, 606], [624, 622], [690, 584], [748, 606], [810, 578], [866, 602], [925, 588], [982, 614], [1040, 588], [1080, 606]];
    ctx.save();
    const nearGrad = ctx.createLinearGradient(0, 560, 0, 760);
    nearGrad.addColorStop(0, '#163e52');
    nearGrad.addColorStop(.6, '#0c283a');
    nearGrad.addColorStop(1, '#071b29');
    ctx.fillStyle = nearGrad;
    ctx.beginPath();
    nearPoints.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
    ctx.lineTo(1080, 790);
    ctx.lineTo(0, 790);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(196,232,240,.18)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    nearPoints.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
    ctx.stroke();
    ctx.restore();

    // Snowfield
    ctx.save();
    const snow = ctx.createLinearGradient(0, 624, 0, 830);
    snow.addColorStop(0, '#3d7085');
    snow.addColorStop(.35, '#214b60');
    snow.addColorStop(1, '#0a2233');
    ctx.fillStyle = snow;
    ctx.beginPath();
    ctx.moveTo(0, 652);
    ctx.bezierCurveTo(190, 618, 340, 636, 486, 654);
    ctx.bezierCurveTo(654, 672, 840, 628, 1080, 642);
    ctx.lineTo(1080, 840);
    ctx.lineTo(0, 840);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(207,238,245,.36)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 652);
    ctx.bezierCurveTo(190, 618, 340, 636, 486, 654);
    ctx.bezierCurveTo(654, 672, 840, 628, 1080, 642);
    ctx.stroke();
    ctx.restore();

    // Pine silhouettes peeking from the sides
    drawPosterPine(ctx, 34, 702, 150, '#061b27', '#0d2c38');
    drawPosterPine(ctx, 1048, 714, 176, '#051822', '#0c2835');

    // Fine snow sparkles
    ctx.save();
    for (let i = 0; i < 82; i += 1) {
      const x = rng() * POSTER_W;
      const y = 290 + rng() * 510;
      ctx.fillStyle = `rgba(238,250,255,${.25 + rng() * .56})`;
      ctx.beginPath();
      ctx.arc(x, y, .8 + rng() * 2.4, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPosterMoon(ctx, x, y, r) {
    ctx.save();
    const halo = ctx.createRadialGradient(x, y, r * .2, x, y, r * 2.9);
    halo.addColorStop(0, 'rgba(255,237,190,.34)');
    halo.addColorStop(.4, 'rgba(255,225,163,.12)');
    halo.addColorStop(1, 'rgba(255,225,163,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.9, 0, TAU);
    ctx.fill();

    const body = ctx.createRadialGradient(x - r * .36, y - r * .36, r * .08, x, y, r * 1.05);
    body.addColorStop(0, '#fffdf0');
    body.addColorStop(.45, '#f9e7bb');
    body.addColorStop(.8, '#d6bd8e');
    body.addColorStop(1, '#a58d67');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.clip();
    ctx.fillStyle = 'rgba(122,101,72,.22)';
    [[-25, -25, 17, 13, .2], [22, -32, 8, 7, 0], [31, 7, 19, 12, .4], [-38, 25, 8, 7, 0], [-8, 45, 11, 9, 0], [8, -5, 5, 4, 0]].forEach(([dx, dy, rx, ry, rot]) => {
      ctx.save();
      ctx.translate(x + dx, y + dy);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    ctx.strokeStyle = 'rgba(255,246,216,.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(249,220,163,.25)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.55, r * .42, -.4, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = '#ffe6a8';
    ctx.beginPath();
    ctx.arc(x + r * 1.36, y + r * .68, 3.2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawPosterPine(ctx, x, base, height, dark, light) {
    ctx.save();
    const w = height * .28;
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(x, base - height);
    ctx.lineTo(x - w * .32, base - height * .66);
    ctx.lineTo(x - w * .16, base - height * .68);
    ctx.lineTo(x - w * .62, base - height * .4);
    ctx.lineTo(x - w * .36, base - height * .42);
    ctx.lineTo(x - w, base);
    ctx.lineTo(x + w, base);
    ctx.lineTo(x + w * .36, base - height * .42);
    ctx.lineTo(x + w * .62, base - height * .4);
    ctx.lineTo(x + w * .16, base - height * .68);
    ctx.lineTo(x + w * .32, base - height * .66);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = light;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, base - height + 12);
    ctx.lineTo(x - w * .38, base - height * .66);
    ctx.moveTo(x - w * .12, base - height * .6);
    ctx.lineTo(x - w * .67, base - height * .4);
    ctx.stroke();
    ctx.restore();
  }

  function drawPosterOrb(ctx, cx, cy, r, colorKey, pattern) {
    const p = POSTER_PALETTE[colorKey] || POSTER_PALETTE.gold;
    // Coloured halo
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const halo = ctx.createRadialGradient(cx, cy, r * .45, cx, cy, r * 2.6);
    halo.addColorStop(0, posterRgba(p.glow, .48));
    halo.addColorStop(.38, posterRgba(p.mid, .18));
    halo.addColorStop(1, posterRgba(p.mid, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 2.6, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Orbit ring & stray sparkles
    ctx.save();
    ctx.strokeStyle = 'rgba(250,225,173,.26)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 1.62, r * .45, -.34, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,230,172,.9)';
    ctx.beginPath();
    ctx.arc(cx + r * 1.18, cy + r * .97, 4.2, 0, TAU);
    ctx.fill();
    ctx.restore();
    posterStar(ctx, cx - r * 1.12, cy - r * .96, 14, .2, 'rgba(255,232,169,.86)');
    posterStar(ctx, cx + r * 1.06, cy + r * .84, 8, .5, 'rgba(255,232,169,.64)');
    posterStar(ctx, cx + r * .94, cy - r * .78, 5, -.2, 'rgba(255,242,211,.58)');

    // Glass body
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.clip();
    const body = ctx.createRadialGradient(cx - r * .36, cy - r * .44, r * .05, cx, cy, r * 1.04);
    body.addColorStop(0, p.light);
    body.addColorStop(.34, p.mid);
    body.addColorStop(.76, p.deep);
    body.addColorStop(1, p.deep);
    ctx.fillStyle = body;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    ctx.save();
    ctx.translate(cx, cy);
    if (pattern === 'stripe') {
      ctx.strokeStyle = 'rgba(255,247,226,.27)';
      ctx.lineWidth = r * .19;
      ctx.beginPath();
      ctx.moveTo(-r * 1.2, r * .4);
      ctx.lineTo(r * .18, -r * 1.15);
      ctx.moveTo(-r * .55, r * .92);
      ctx.lineTo(r * .86, -r * .58);
      ctx.stroke();
    } else if (pattern === 'dots') {
      ctx.fillStyle = 'rgba(255,251,239,.31)';
      [[-.38, -.34, .15], [.26, -.43, .095], [.05, .1, .155], [.46, .35, .095], [-.4, .34, .1]].forEach(([dx, dy, dr]) => {
        ctx.beginPath();
        ctx.arc(dx * r, dy * r, dr * r, 0, TAU);
        ctx.fill();
      });
    } else if (pattern === 'snow') {
      ctx.strokeStyle = 'rgba(255,251,240,.44)';
      ctx.lineWidth = r * .065;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -r * .58);
      ctx.lineTo(0, r * .58);
      ctx.moveTo(-r * .5, -r * .29);
      ctx.lineTo(r * .5, r * .29);
      ctx.moveTo(r * .5, -r * .29);
      ctx.lineTo(-r * .5, r * .29);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,251,240,.4)';
      ctx.beginPath();
      ctx.arc(0, 0, r * .1, 0, TAU);
      ctx.fill();
    } else if (pattern === 'swirl') {
      ctx.strokeStyle = 'rgba(255,249,230,.34)';
      ctx.lineWidth = r * .11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * .86, r * .26);
      ctx.bezierCurveTo(-r * .5, -r * .7, r * .18, -r * .8, r * .52, -r * .15);
      ctx.bezierCurveTo(r * .72, r * .25, r * .34, r * .8, -r * .12, r * .38);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * .2, r * .82);
      ctx.lineTo(r * .52, r * .82);
      ctx.stroke();
    } else if (pattern === 'star') {
      posterStar(ctx, 0, 0, r * .62, 0, 'rgba(255,248,226,.4)', .28);
      ctx.fillStyle = 'rgba(255,250,232,.42)';
      ctx.beginPath();
      ctx.arc(r * .5, -r * .4, r * .07, 0, TAU);
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,.23)';
      ctx.lineWidth = r * .085;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * .55, -r * .05);
      ctx.quadraticCurveTo(0, r * .4, r * .55, -r * .05);
      ctx.stroke();
    }
    ctx.restore();

    // Depth vignette inside the glass
    const shade = ctx.createRadialGradient(cx - r * .1, cy - r * .1, r * .45, cx, cy, r);
    shade.addColorStop(0, 'rgba(0,8,16,0)');
    shade.addColorStop(.78, 'rgba(0,8,16,.06)');
    shade.addColorStop(1, 'rgba(0,8,16,.5)');
    ctx.fillStyle = shade;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Reflections
    ctx.save();
    ctx.translate(cx - r * .34, cy - r * .4);
    ctx.rotate(-.56);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * .25, r * .115, 0, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,.68)';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(r * .05, r * .26, r * .07, r * .035, 0, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,.32)';
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.26)';
    ctx.lineWidth = r * .018;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, r * .86, .35, 1.15);
    ctx.stroke();
    ctx.restore();

    // Rim
    ctx.strokeStyle = 'rgba(255,244,214,.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.stroke();

    // Metal cap & hook
    const capX = cx - 22;
    const capY = cy - r - 34;
    const capW = 44;
    const capH = 27;
    const capGrad = ctx.createLinearGradient(capX, 0, capX + capW, 0);
    capGrad.addColorStop(0, '#a97637');
    capGrad.addColorStop(.35, '#ffe5a2');
    capGrad.addColorStop(.7, '#e5b55e');
    capGrad.addColorStop(1, '#8e602d');
    ctx.fillStyle = capGrad;
    posterRoundRect(ctx, capX, capY, capW, capH, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(100,68,27,.42)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(88,58,22,.28)';
    ctx.beginPath();
    ctx.moveTo(capX + 5, capY + 9);
    ctx.lineTo(capX + capW - 5, capY + 9);
    ctx.moveTo(capX + 5, capY + 17);
    ctx.lineTo(capX + capW - 5, capY + 17);
    ctx.stroke();
    ctx.strokeStyle = '#f4d48d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, capY - 8, 7.5, 0, TAU);
    ctx.stroke();
  }

  function drawPosterPaper(ctx, wish) {
    const x = 80, y = 694, w = 920, h = 438;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.44)';
    ctx.shadowBlur = 38;
    ctx.shadowOffsetY = 18;
    const paper = ctx.createLinearGradient(0, y, 0, y + h);
    paper.addColorStop(0, '#fcf3e1');
    paper.addColorStop(.55, '#f5e8d0');
    paper.addColorStop(1, '#edddc1');
    ctx.fillStyle = paper;
    posterRoundRect(ctx, x, y, w, h, 22);
    ctx.fill();
    ctx.restore();

    // Paper fibre texture and soft shading, clipped to the card
    ctx.save();
    posterRoundRect(ctx, x, y, w, h, 22);
    ctx.clip();
    const rng = posterRng(20261224);
    for (let i = 0; i < 460; i += 1) {
      ctx.fillStyle = `rgba(104,78,44,${(.018 + rng() * .035).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(x + rng() * w, y + rng() * h, 1 + rng() * 3, .8 + rng() * 1.8, rng() * TAU, 0, TAU);
      ctx.fill();
    }
    const light = ctx.createRadialGradient(x + w * .22, y + h * .06, 10, x + w * .22, y + h * .06, w * .75);
    light.addColorStop(0, 'rgba(255,255,255,.27)');
    light.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = light;
    ctx.fillRect(x, y, w, h);
    const spine = ctx.createLinearGradient(x, 0, x + 26, 0);
    spine.addColorStop(0, 'rgba(76,48,22,.15)');
    spine.addColorStop(1, 'rgba(76,48,22,0)');
    ctx.fillStyle = spine;
    ctx.fillRect(x, y, 26, h);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(86,67,42,.18)';
    ctx.lineWidth = 1.5;
    posterRoundRect(ctx, x + 14, y + 14, w - 28, h - 28, 12);
    ctx.stroke();
    ctx.restore();

    // Red wax seal sitting on the edge of the card
    const sealX = 540, sealY = y;
    ctx.save();
    ctx.shadowColor = 'rgba(60,28,22,.36)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    const seal = ctx.createRadialGradient(sealX - 9, sealY - 10, 3, sealX, sealY, 33);
    seal.addColorStop(0, '#d06557');
    seal.addColorStop(.55, '#a23b39');
    seal.addColorStop(1, '#6d2228');
    ctx.fillStyle = seal;
    ctx.beginPath();
    ctx.arc(sealX, sealY, 31, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(251,225,173,.72)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(sealX, sealY, 23.5, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([2, 4]);
    ctx.strokeStyle = 'rgba(251,225,173,.35)';
    ctx.beginPath();
    ctx.arc(sealX, sealY, 18.5, 0, TAU);
    ctx.stroke();
    ctx.restore();
    posterStar(ctx, sealX, sealY, 11.5, 0, '#f8e2b1', .3);

    // Wish text — largest size that fits in at most 4 lines and 260px height
    const maxTextWidth = 808;
    const maxTextHeight = 260;
    let fontSize = 76;
    let lines = [];
    let lineHeight = fontSize * 1.62;
    for (; fontSize >= 32; fontSize -= 2) {
      lineHeight = fontSize * 1.62;
      ctx.font = `600 ${fontSize}px ${POSTER_FONT_SERIF}`;
      lines = wrapPosterText(ctx, wish.text, maxTextWidth);
      if (lines.length <= 4 && (lines.length - 1) * lineHeight + fontSize <= maxTextHeight) break;
    }
    lines = balancePosterLines(ctx, wish.text, maxTextWidth, lines.length);
    const totalHeight = (lines.length - 1) * lineHeight + fontSize;
    const firstLineY = 886 - totalHeight / 2 + fontSize * .5;
    ctx.save();
    ctx.font = `600 ${fontSize}px ${POSTER_FONT_SERIF}`;
    ctx.fillStyle = '#1f3838';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((line, index) => ctx.fillText(line, 540, firstLineY + index * lineHeight));
    ctx.restore();

    // Author
    ctx.save();
    ctx.strokeStyle = 'rgba(146,108,62,.32)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(374, 1038);
    ctx.lineTo(512, 1038);
    ctx.moveTo(568, 1038);
    ctx.lineTo(706, 1038);
    ctx.stroke();
    posterStar(ctx, 540, 1038, 7.5, 0, 'rgba(165,116,58,.72)', .28);
    ctx.fillStyle = '#6c4c30';
    ctx.font = `500 30px ${POSTER_FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`—— ${wish.author}`, 540, 1073);
    ctx.fillStyle = 'rgba(87,73,52,.64)';
    ctx.font = `600 11px ${POSTER_FONT_UI}`;
    ctx.textBaseline = 'alphabetic';
    posterSpaced(ctx, 'FROM AURORA TOWN · WINTER 2026', 540, 1108, 2.6, 'center');
    ctx.restore();
  }

  function drawPosterQr(ctx, url, x, y, size) {
    if (typeof window.qrcode !== 'function') throw new Error('QR generator unavailable');
    const qr = window.qrcode(0, 'M');
    qr.addData(url, 'Byte');
    qr.make();
    const count = qr.getModuleCount();
    const cell = size / (count + 8);
    ctx.save();
    ctx.fillStyle = '#0a2430';
    for (let row = 0; row < count; row += 1) {
      for (let col = 0; col < count; col += 1) {
        if (!qr.isDark(row, col)) continue;
        const x0 = Math.round(x + (col + 4) * cell);
        const x1 = Math.round(x + (col + 5) * cell);
        const y0 = Math.round(y + (row + 4) * cell);
        const y1 = Math.round(y + (row + 5) * cell);
        ctx.fillRect(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0));
      }
    }
    ctx.restore();
  }

  function drawPosterHeader(ctx) {
    ctx.save();
    ctx.strokeStyle = 'rgba(244,213,158,.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(88, 87, 21, 0, TAU);
    ctx.stroke();
    posterStar(ctx, 88, 87, 12.5, 0, '#f3d291', .27);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#f7e8cd';
    ctx.font = `600 38px ${POSTER_FONT_DISPLAY}`;
    ctx.fillText('NOËL 24', 122, 96);
    ctx.font = `600 10.5px ${POSTER_FONT_UI}`;
    ctx.fillStyle = 'rgba(242,218,168,.68)';
    posterSpaced(ctx, 'AURORA WISH POST OFFICE', 123, 118, 2.8, 'left');
    ctx.fillStyle = 'rgba(243,212,160,.85)';
    ctx.font = `600 13px ${POSTER_FONT_UI}`;
    posterSpaced(ctx, 'MERRY CHRISTMAS · 2026', 1000, 89, 3.2, 'right');
    ctx.fillStyle = 'rgba(241,222,190,.45)';
    ctx.font = `500 11px ${POSTER_FONT_UI}`;
    posterSpaced(ctx, 'A WISH FOR THE WINTER SOLSTICE', 1000, 111, 2.4, 'right');
    ctx.restore();
  }

  function drawPosterFooter(ctx, url) {
    const fade = ctx.createLinearGradient(0, 1108, 0, POSTER_H);
    fade.addColorStop(0, 'rgba(4,16,25,0)');
    fade.addColorStop(.25, 'rgba(4,16,25,.84)');
    fade.addColorStop(1, '#04111a');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 1108, POSTER_W, 332);

    ctx.save();
    posterStar(ctx, 86, 1202, 10, 0, '#f2cf88', .28);
    ctx.fillStyle = '#f7e8cf';
    ctx.font = `600 53px ${POSTER_FONT_DISPLAY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('NOËL 24', 110, 1219);
    ctx.font = `600 10.5px ${POSTER_FONT_UI}`;
    ctx.fillStyle = 'rgba(241,215,165,.68)';
    posterSpaced(ctx, 'AURORA WISH POST OFFICE', 114, 1241, 2.6, 'left');
    ctx.strokeStyle = 'rgba(240,218,177,.17)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(80, 1254);
    ctx.lineTo(700, 1254);
    ctx.stroke();
    ctx.fillStyle = '#f6e8cf';
    ctx.font = `600 30px ${POSTER_FONT_SERIF}`;
    ctx.fillText('长按识别二维码', 80, 1304);
    ctx.fillStyle = 'rgba(210,231,230,.9)';
    ctx.font = `500 25px ${POSTER_FONT_SERIF}`;
    ctx.fillText('把你的星愿，也挂上这棵圣诞树。', 80, 1347);
    ctx.fillStyle = 'rgba(240,216,166,.65)';
    ctx.font = `500 18px ${POSTER_FONT_SERIF}`;
    ctx.fillText('极光雪国 · 2026 年冬 · 一年只营业一夜', 80, 1390);
    ctx.restore();

    const bx = 784, by = 1160, bs = 216;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.4)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#fff8eb';
    posterRoundRect(ctx, bx, by, bs, bs, 16);
    ctx.fill();
    ctx.restore();
    drawPosterQr(ctx, url, bx + 10, by + 10, bs - 20);
    ctx.save();
    ctx.fillStyle = 'rgba(243,214,158,.9)';
    ctx.font = `500 21px ${POSTER_FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('扫码寄一枚星愿', bx + bs / 2, 1406);
    ctx.restore();
  }

  function renderWishPoster(wish, url) {
    const canvas = document.createElement('canvas');
    canvas.width = POSTER_W;
    canvas.height = POSTER_H;
    const ctx = canvas.getContext('2d');
    paintPosterBackground(ctx);
    drawPosterHeader(ctx);

    // Hanging chain
    ctx.save();
    const chain = ctx.createLinearGradient(0, 0, 0, 272);
    chain.addColorStop(0, 'rgba(255,236,187,.06)');
    chain.addColorStop(.45, 'rgba(255,226,165,.6)');
    chain.addColorStop(1, 'rgba(248,210,143,.95)');
    ctx.strokeStyle = chain;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(540, 0);
    ctx.lineTo(540, 271);
    ctx.stroke();
    [[92, 3], [152, 2.3], [206, 3.2], [246, 2.1]].forEach(([py, pr]) => {
      ctx.fillStyle = 'rgba(255,232,178,.82)';
      ctx.beginPath();
      ctx.arc(540, py, pr, 0, TAU);
      ctx.fill();
    });
    ctx.restore();

    const pattern = wish.pattern || USER_PATTERNS[(wish.localIndex ?? 0) % USER_PATTERNS.length];
    drawPosterOrb(ctx, 540, 452, 132, wish.color, pattern);
    ctx.save();
    ctx.fillStyle = 'rgba(243,215,164,.72)';
    ctx.font = `600 11.5px ${POSTER_FONT_UI}`;
    ctx.textBaseline = 'alphabetic';
    posterSpaced(ctx, 'A WISH FROM THE AURORA · 2026', 540, 646, 3.8, 'center');
    ctx.restore();

    drawPosterPaper(ctx, wish);
    drawPosterFooter(ctx, url);
    return canvas.toDataURL('image/png');
  }

  /* ---------- sharing a wish (the wish travels inside the link) ---------- */
  let shareTargetId = null;
  let shareUrl = '';
  let shareReturnFocus = null;
  let shareMode = 'poster';
  let sharePosterData = '';
  let sharePosterJob = 0;

  async function copyText(text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) { /* clipboard permission can be refused — use the legacy path below */ }
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    let helper = null;
    try {
      helper = document.createElement('textarea');
      helper.value = text;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.top = '-1000px';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      helper.setSelectionRange(0, helper.value.length);
      return document.execCommand('copy');
    } catch (error) {
      return false;
    } finally {
      if (helper && helper.parentNode) helper.remove();
      if (previousFocus && document.contains(previousFocus)) previousFocus.focus({ preventScroll: true });
    }
  }

  function buildShareUrl(wish) {
    const pattern = USER_PATTERNS[(wish.localIndex ?? 0) % USER_PATTERNS.length];
    const token = encodeSharePayload({ text: wish.text, author: wish.author, color: wish.color, pattern });
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('wish', token);
    return url.toString();
  }

  function setPosterStatus(message, tone = '') {
    posterStatus.textContent = message;
    posterStatus.classList.toggle('is-success', tone === 'success');
    posterStatus.classList.toggle('is-error', tone === 'error');
  }

  function setShareTab(mode, options = {}) {
    const next = mode === 'link' ? 'link' : 'poster';
    const posterActive = next === 'poster';
    shareMode = next;
    shareTabPoster.classList.toggle('is-active', posterActive);
    shareTabLink.classList.toggle('is-active', !posterActive);
    shareTabPoster.setAttribute('aria-selected', String(posterActive));
    shareTabLink.setAttribute('aria-selected', String(!posterActive));
    shareTabPoster.tabIndex = posterActive ? 0 : -1;
    shareTabLink.tabIndex = posterActive ? -1 : 0;
    sharePanelPoster.hidden = !posterActive;
    sharePanelLink.hidden = posterActive;
    const panel = posterActive ? sharePanelPoster : sharePanelLink;
    panel.classList.remove('is-active');
    void panel.offsetWidth;
    panel.classList.add('is-active');
    if (options.focusTab) (posterActive ? shareTabPoster : shareTabLink).focus({ preventScroll: true });
  }

  async function createWishPoster(wish, url) {
    const job = ++sharePosterJob;
    sharePosterData = '';
    posterFrame.classList.remove('is-ready', 'is-error');
    posterFrame.setAttribute('aria-busy', 'true');
    posterImage.removeAttribute('src');
    posterImage.alt = '你的专属星愿朋友圈海报';
    posterLoading.querySelector('p').textContent = '正在把星光装进海报…';
    downloadPosterLink.classList.add('is-poster-pending');
    downloadPosterLink.setAttribute('aria-disabled', 'true');
    downloadPosterLink.removeAttribute('href');
    copyMomentsLabel.textContent = '复制朋友圈文案';
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    try {
      await Promise.all([loadQrLibrary(), preparePosterFonts()]);
      if (job !== sharePosterJob) return;
      const dataUrl = renderWishPoster(wish, url);
      if (job !== sharePosterJob) return;
      sharePosterData = dataUrl;
      posterImage.src = dataUrl;
      posterImage.alt = `你的专属星愿海报：${wish.text}——${wish.author}`;
      downloadPosterLink.href = dataUrl;
      downloadPosterLink.removeAttribute('aria-disabled');
      downloadPosterLink.classList.remove('is-poster-pending');
      posterFrame.classList.add('is-ready');
      posterFrame.removeAttribute('aria-busy');
      setPosterStatus('海报已生成。手机端若没有自动保存，可以长按图片保存到相册。');
    } catch (error) {
      if (job !== sharePosterJob) return;
      posterFrame.classList.add('is-error');
      posterFrame.removeAttribute('aria-busy');
      posterLoading.querySelector('p').textContent = '海报暂时没能生成，可刷新页面或改用「链接分享」。';
      setPosterStatus('海报生成失败，请刷新后重试。', 'error');
    }
  }

  function openShareModal(wishId, trigger, preferredMode = 'poster') {
    const wish = findWish(wishId);
    if (!wish || wish.guest || !wish.mine) return;
    const mode = preferredMode === 'link' ? 'link' : 'poster';
    shareTargetId = wishId;
    shareUrl = buildShareUrl(wish);
    shareReturnFocus = trigger || (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    shareOrb.className = `share-orb orb-${wish.color} glow-${wish.color}`;
    sharePreviewText.textContent = `“${wish.text}”`;
    sharePreviewAuthor.textContent = wish.author;
    copyShareLabel.textContent = '复制分享链接';
    shareStatus.textContent = '';
    systemShareButton.hidden = typeof navigator.share !== 'function';
    closePopover(false);
    shareModal.classList.add('is-open');
    shareModal.setAttribute('aria-hidden', 'false');
    setInert(shareModal, false);
    document.body.classList.add('no-scroll');
    setShareTab(mode);
    setPosterStatus('正在把星光装进海报…');
    sharePosterData = '';
    posterImage.removeAttribute('src');
    posterFrame.classList.remove('is-ready', 'is-error');
    posterLoading.querySelector('p').textContent = '正在把星光装进海报…';
    downloadPosterLink.classList.add('is-poster-pending');
    downloadPosterLink.setAttribute('aria-disabled', 'true');
    downloadPosterLink.removeAttribute('href');
    copyMomentsLabel.textContent = '复制朋友圈文案';
    createWishPoster(wish, shareUrl);
    window.setTimeout(() => {
      if (!shareModal.classList.contains('is-open')) return;
      (shareMode === 'poster' ? shareTabPoster : copyShareLinkButton).focus({ preventScroll: true });
    }, reducedMotion ? 30 : 140);
  }

  function closeShareModal(returnFocus = true) {
    if (!shareModal.classList.contains('is-open')) return;
    shareModal.classList.remove('is-open');
    shareModal.setAttribute('aria-hidden', 'true');
    setInert(shareModal, true);
    document.body.classList.remove('no-scroll');
    sharePosterJob += 1;
    const closedJob = sharePosterJob;
    let focusTarget = shareReturnFocus;
    if (!focusTarget || !document.contains(focusTarget)) {
      focusTarget = $$('.wish-note-share').find(button => button.dataset.shareWish === shareTargetId)
        || (postcard.classList.contains('is-sent') ? shareWishButton : null);
    }
    if (returnFocus && focusTarget && document.contains(focusTarget)) {
      focusTarget.focus({ preventScroll: true });
    }
    window.setTimeout(() => {
      if (sharePosterJob !== closedJob || shareModal.classList.contains('is-open')) return;
      posterImage.removeAttribute('src');
      downloadPosterLink.removeAttribute('href');
      downloadPosterLink.classList.add('is-poster-pending');
      downloadPosterLink.setAttribute('aria-disabled', 'true');
      posterFrame.classList.remove('is-ready', 'is-error');
      posterFrame.removeAttribute('aria-busy');
    }, 500);
    shareTargetId = null;
    shareUrl = '';
    sharePosterData = '';
    shareStatus.textContent = '';
  }

  closeShareButton.addEventListener('click', () => closeShareModal(true));
  $$('[data-close-share]', shareModal).forEach(el => el.addEventListener('click', () => closeShareModal(true)));

  shareTabPoster.addEventListener('click', () => setShareTab('poster'));
  shareTabLink.addEventListener('click', () => setShareTab('link'));
  shareTabs.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    let next;
    if (event.key === 'Home') next = 'poster';
    else if (event.key === 'End') next = 'link';
    else next = shareMode === 'poster' ? 'link' : 'poster';
    setShareTab(next, { focusTab: true });
  });

  downloadPosterLink.addEventListener('click', event => {
    if (!sharePosterData) {
      event.preventDefault();
      return;
    }
    setPosterStatus('海报正在下载。若手机端没有自动保存，可以长按海报保存到相册。', 'success');
  });

  copyMomentsTextButton.addEventListener('click', async () => {
    const wish = findWish(shareTargetId || '');
    if (!wish || !shareUrl) return;
    const homeUrl = new URL(window.location.href);
    homeUrl.search = '';
    homeUrl.hash = '';
    const caption = `今年，我把一枚星愿挂进了极光雪国的圣诞树。\n“${wish.text}”\n—— ${wish.author}\n\n长按海报里的二维码，也寄一枚属于你的星愿吧 ✨\n${homeUrl.toString()}`;
    const copied = await copyText(caption);
    if (copied) {
      copyMomentsLabel.textContent = '文案已复制，去发布吧';
      setPosterStatus('朋友圈文案已复制。海报保存后，配上这段文字一起发布吧。', 'success');
      Sound.popNote();
    } else {
      setPosterStatus('复制没有成功，请长按海报保存，并手动输入想说的话。', 'error');
    }
  });

  copyShareLinkButton.addEventListener('click', async () => {
    if (!shareUrl) return;
    const copied = await copyText(shareUrl);
    if (copied) {
      copyShareLabel.textContent = '已复制，发给朋友吧';
      shareStatus.textContent = '分享链接已复制。朋友打开后，会在圣诞树上看到这枚星愿。';
      Sound.popNote();
    } else {
      shareStatus.textContent = '复制没有成功，请长按或从地址栏手动复制链接。';
    }
  });

  systemShareButton.addEventListener('click', async () => {
    if (!shareUrl || typeof navigator.share !== 'function') return;
    const wish = findWish(shareTargetId || '');
    if (!wish) return;
    try {
      await navigator.share({
        title: '一枚来自极光雪国的星愿',
        text: `${wish.author} 把一枚星愿挂上了极光雪国：“${wish.text}”`,
        url: shareUrl
      });
      shareStatus.textContent = '系统分享面板已打开。';
    } catch (error) {
      if (error && error.name !== 'AbortError') shareStatus.textContent = '系统分享暂不可用，可以改用复制链接。';
    }
  });

  wishNotes.addEventListener('click', event => {
    const button = event.target.closest('.wish-note-share');
    if (!button) return;
    openShareModal(button.dataset.shareWish, button, 'poster');
  });

  /* ---------- writing a wish ---------- */
  let sending = false;
  let lastSentId = null;

  function setInert(element, on) {
    if (on) element.setAttribute('inert', '');
    else element.removeAttribute('inert');
  }

  function syncOrbOptions() {
    orbOptions.forEach(label => {
      const input = $('input', label);
      label.classList.toggle('is-selected', !!input?.checked);
    });
  }

  function autoGrowWish() {
    wishText.style.height = 'auto';
    wishText.style.height = `${clamp(wishText.scrollHeight, 83, 156)}px`;
  }

  function showFormError(message) {
    wishError.textContent = message;
    wishError.classList.toggle('is-visible', !!message);
    postcard.classList.toggle('has-error', !!message);
  }

  function resetPostcardForm() {
    wishForm.reset();
    syncOrbOptions();
    showFormError('');
    charCount.textContent = `0 / ${MAX_WISH_LENGTH}`;
    wishText.style.height = '';
    postcard.classList.remove('is-sent');
    sentCard.setAttribute('aria-hidden', 'true');
    setInert(sentCard, true);
    setInert(wishForm, false);
    setInert($('.postcard-top', postcard), false);
    sending = false;
    sendWishButton.disabled = false;
    const label = $('[data-label]', sendWishButton);
    if (label) label.textContent = '盖上星愿邮戳';
  }

  function goToWishForm(focus = true) {
    if (postcard.classList.contains('is-sent')) resetPostcardForm();
    closePopover(false);
    const target = $('#wishes');
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    if (!focus) return;
    window.setTimeout(() => {
      wishText.focus({ preventScroll: true });
    }, reducedMotion ? 40 : 720);
  }

  $$('[data-open-wish]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      goToWishForm(true);
    });
  });

  wishText.addEventListener('input', () => {
    if (wishText.value.length > MAX_WISH_LENGTH) {
      wishText.value = wishText.value.slice(0, MAX_WISH_LENGTH);
    }
    charCount.textContent = `${wishText.value.length} / ${MAX_WISH_LENGTH}`;
    autoGrowWish();
    if (wishError.classList.contains('is-visible')) showFormError('');
  });
  orbOptions.forEach(label => $('input', label).addEventListener('change', syncOrbOptions));

  function sendWish() {
    if (sending) return;
    const text = wishText.value.trim().replace(/\s+/g, ' ');
    if (text.length < 2) {
      showFormError('先写下一句心愿吧，哪怕只有几个字。');
      wishText.focus({ preventScroll: true });
      if (!reducedMotion && postcard.animate) {
        postcard.animate([
          { transform: 'rotate(1.15deg) translateX(0)' },
          { transform: 'rotate(1.15deg) translateX(-6px)' },
          { transform: 'rotate(1.15deg) translateX(5px)' },
          { transform: 'rotate(1.15deg) translateX(-3px)' },
          { transform: 'rotate(1.15deg) translateX(0)' }
        ], { duration: 380, easing: 'ease-out' });
      }
      return;
    }
    showFormError('');
    sending = true;
    sendWishButton.disabled = true;
    const label = $('[data-label]', sendWishButton);
    label.textContent = '正在穿过极光…';

    const author = wishAuthor.value.trim().slice(0, MAX_AUTHOR_LENGTH) || '一位旅人';
    const colorInput = $('input[name="orbColor"]:checked', wishForm);
    const color = USER_COLORS.includes(colorInput?.value) ? colorInput.value : 'gold';

    window.setTimeout(() => {
      const wish = {
        id: `user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        text: text.slice(0, MAX_WISH_LENGTH),
        author,
        color,
        createdAt: Date.now()
      };
      localWishes.push(wish);
      if (localWishes.length > MAX_WISHES) localWishes = localWishes.slice(-MAX_WISHES);
      storage.set(STORE.wishes, localWishes);
      newestWishId = wish.id;
      lastSentId = wish.id;
      closePopover(false);
      renderOrnaments(wish.id);
      renderWall();

      $('#sentColorName').textContent = COLORS[color].name;
      $('#sentQuote').textContent = `“${wish.text}”`;
      $('#sentAuthor').textContent = author;
      sentCard.setAttribute('aria-hidden', 'false');
      setInert(sentCard, false);
      postcard.classList.add('is-sent');
      setInert(wishForm, true);
      setInert($('.postcard-top', postcard), true);
      sending = false;
      sendWishButton.disabled = false;
      label.textContent = '盖上星愿邮戳';
      Sound.sealChime();
      const rect = postcard.getBoundingClientRect();
      domSparkles(rect.left + rect.width * .5, rect.top + 80, ['#ffe1a0', '#fff3d1', '#8debd0', '#ffb59f'], 16);
      window.setTimeout(() => {
        if (postcard.classList.contains('is-sent')) shareWishButton.focus({ preventScroll: true });
      }, 420);
      window.setTimeout(() => {
        if (newestWishId === wish.id) {
          newestWishId = null;
          renderWall();
        }
      }, 4200);
    }, reducedMotion ? 180 : 820);
  }

  wishForm.addEventListener('submit', event => {
    event.preventDefault();
    sendWish();
  });

  $('#writeAgain').addEventListener('click', () => {
    newestWishId = null;
    resetPostcardForm();
    renderWall();
    window.setTimeout(() => wishText.focus({ preventScroll: true }), 60);
  });

  shareWishButton.addEventListener('click', () => {
    if (lastSentId) openShareModal(lastSentId, shareWishButton);
  });

  $('#viewOrb').addEventListener('click', () => {
    if (!lastSentId) return;
    closePopover(false);
    ignoreScrollCloseUntil = performance.now() + 2600;
    hero.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    window.setTimeout(() => {
      const bauble = $$('.bauble', ornamentsGroup).find(el => el.dataset.wishId === lastSentId);
      if (!bauble) return;
      ignoreScrollCloseUntil = performance.now() + 1600;
      openPopover(lastSentId, bauble);
      if (!reducedMotion) {
        bauble.classList.remove('is-wiggling');
        void bauble.getBoundingClientRect();
        bauble.classList.add('is-wiggling');
        window.setTimeout(() => bauble.classList.remove('is-wiggling'), 900);
      }
    }, reducedMotion ? 60 : 1050);
  });

  /* =========================================================
     ADVENT WINDOWS · North Street No. 24
     ========================================================= */

  const windowsGrid = $('#windowsGrid');
  const openCount = $('#openCount');
  const windowProgress = $('#windowProgress');
  const windowProgressFill = $('#windowProgressFill');
  const openAllBtn = $('#openAllBtn');
  const celebration = $('#celebration');
  const closeCelebrationButton = $('#closeCelebration');
  const celebrateButton = $('#celebrateBtn');
  const resetWindowsButton = $('#resetWindows');

  const loadOpened = () => {
    const raw = storage.get(STORE.windows, []);
    if (!Array.isArray(raw)) return new Set();
    return new Set(raw.map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 24));
  };
  let openedWindows = loadOpened();
  let celebrationTimer = 0;
  let lastCelebrationFocus = null;
  const today = new Date();
  const todayWindow = today.getMonth() === 11 && today.getDate() >= 1 && today.getDate() <= 24 ? today.getDate() : 0;

  const windowBaseLabel = n => `第 ${n} 扇窗：${WINDOW_STORIES[n - 1].text}`;

  function renderWindows() {
    windowsGrid.classList.remove('is-batch');
    windowsGrid.innerHTML = WINDOW_STORIES.map((story, index) => {
      const n = index + 1;
      const open = openedWindows.has(n);
      return `<button class="advent-window${open ? ' is-open' : ''}${n === todayWindow ? ' is-today' : ''}" type="button" data-window="${n}" aria-pressed="${open}" aria-label="${esc(windowBaseLabel(n))}${open ? '（已点亮）' : ''}">
        ${n === todayWindow ? '<span class="win-today">今日</span>' : ''}
        <span class="win-inner">
          <span class="win-face win-front"><span class="win-cross"></span><span class="win-frost"></span><span class="win-num">${pad2(n)}</span><span class="win-front-snow"></span></span>
          <span class="win-face win-back"><svg class="win-icon" aria-hidden="true"><use href="#ico-${story.icon}"></use></svg><span class="win-message">${esc(story.text)}</span></span>
        </span>
      </button>`;
    }).join('');
    updateWindowsUI();
  }

  function updateWindowsUI() {
    const count = openedWindows.size;
    openCount.textContent = String(count);
    windowProgress.setAttribute('aria-valuenow', String(count));
    windowProgressFill.style.transform = `scaleX(${count / 24})`;
    const label = openAllBtn.querySelector('span:last-child');
    if (label) label.textContent = count === 24 ? '再点亮一次' : '把整条街点亮';
  }

  function saveOpened() {
    storage.set(STORE.windows, Array.from(openedWindows).sort((a, b) => a - b));
  }

  function openWindow(n, options = {}) {
    if (openedWindows.has(n)) return false;
    const bulk = options.bulk === true;
    openedWindows.add(n);
    saveOpened();
    const button = windowsGrid.querySelector(`[data-window="${n}"]`);
    if (button) {
      button.classList.add('is-open');
      button.setAttribute('aria-pressed', 'true');
      button.setAttribute('aria-label', `${windowBaseLabel(n)}（已点亮）`);
      const rect = button.getBoundingClientRect();
      if (!bulk && rect.top < window.innerHeight && rect.bottom > 0) {
        domSparkles(rect.left + rect.width / 2, rect.top + rect.height * .4, ['#ffe1a0', '#fff3d1', '#8debd0', '#ffb59f'], 13);
      }
    }
    updateWindowsUI();
    // During the "light the whole street" sequence, play a lighter melody
    // and skip 24 sets of flying sparkles so the 3D flips stay satin-smooth.
    if (!bulk || n % 3 === 1) Sound.windowNote(n);
    if (openedWindows.size === 24 && options.checkComplete !== false) {
      window.clearTimeout(celebrationTimer);
      celebrationTimer = window.setTimeout(openCelebration, reducedMotion ? 180 : 780);
    }
    return true;
  }

  windowsGrid.addEventListener('click', event => {
    const button = event.target.closest('.advent-window');
    if (!button) return;
    openWindow(Number(button.dataset.window));
  });

  openAllBtn.addEventListener('click', () => {
    if (openedWindows.size === 24) {
      openCelebration();
      return;
    }
    if (openAllBtn.disabled) return;
    const missing = WINDOW_STORIES.map((_, i) => i + 1).filter(n => !openedWindows.has(n));
    const step = reducedMotion ? 10 : 78;
    openAllBtn.disabled = true;
    // The one-click sequence is a ripple of light, not 24 simultaneous 3D
    // flips: switching the batch to an instant flip keeps low-end devices
    // smooth while individual windows still have their full flip animation.
    windowsGrid.classList.add('is-batch');
    missing.forEach((n, i) => {
      window.setTimeout(() => openWindow(n, { checkComplete: false, bulk: true }), i * step);
    });
    window.setTimeout(() => {
      openAllBtn.disabled = false;
      windowsGrid.classList.remove('is-batch');
      openCelebration();
    }, missing.length * step + (reducedMotion ? 80 : 640));
  });

  function focusableIn(root) {
    return $$('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])', root)
      .filter(el => el.getClientRects().length > 0 && el.tabIndex >= 0);
  }

  function openCelebration() {
    if (celebration.classList.contains('is-open')) return;
    window.clearTimeout(celebrationTimer);
    closePopover(false);
    lastCelebrationFocus = document.activeElement instanceof HTMLElement && document.activeElement !== document.body
      ? document.activeElement
      : openAllBtn;
    celebration.classList.add('is-open');
    celebration.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    Sound.fanfare();
    const landFocus = () => {
      if (celebration.classList.contains('is-open') && !celebration.contains(document.activeElement)) {
        celebrateButton.focus({ preventScroll: true });
      }
    };
    requestAnimationFrame(() => requestAnimationFrame(landFocus));
    window.setTimeout(landFocus, reducedMotion ? 80 : 220);
  }

  function closeCelebration(returnFocus = true) {
    if (!celebration.classList.contains('is-open')) return;
    celebration.classList.remove('is-open');
    celebration.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    if (returnFocus && lastCelebrationFocus && document.contains(lastCelebrationFocus)) {
      lastCelebrationFocus.focus({ preventScroll: true });
    }
  }

  closeCelebrationButton.addEventListener('click', () => closeCelebration(true));
  celebrateButton.addEventListener('click', () => closeCelebration(true));
  $$('[data-close-celebration]', celebration).forEach(el => el.addEventListener('click', () => closeCelebration(true)));

  resetWindowsButton.addEventListener('click', () => {
    openedWindows = new Set();
    saveOpened();
    renderWindows();
    closeCelebration(false);
    showToast('北极街的灯都熄灭了，等待下一次点亮。');
    const first = windowsGrid.querySelector('.advent-window');
    if (first) first.focus({ preventScroll: true });
  });

  document.addEventListener('keydown', event => {
    const shareOpen = shareModal.classList.contains('is-open');
    if (event.key === 'Escape') {
      if (!popover.hidden) { closePopover(true); return; }
      if (shareOpen) { closeShareModal(true); return; }
      if (celebration.classList.contains('is-open')) { closeCelebration(true); return; }
    }
    if (event.key !== 'Tab') return;
    const openModal = shareOpen
      ? $('.share-card', shareModal)
      : celebration.classList.contains('is-open') ? $('.celebration-card', celebration) : null;
    if (!openModal) return;
    const focusables = focusableIn(openModal);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !openModal.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !openModal.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  });

  /* =========================================================
     DOM SPARKLES (for wishes & windows outside the hero canvas)
     ========================================================= */
  function domSparkles(x, y, colors, count = 12) {
    if (reducedMotion) return;
    const layer = document.createElement('div');
    layer.className = 'dom-sparkles';
    layer.style.left = `${x}px`;
    layer.style.top = `${y}px`;
    layer.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < count; i += 1) {
      const particle = document.createElement('span');
      const angle = (i / count) * TAU + rand(-.25, .25);
      const distance = rand(24, 92);
      particle.style.setProperty('--dx', `${(Math.cos(angle) * distance).toFixed(1)}px`);
      particle.style.setProperty('--dy', `${(Math.sin(angle) * distance - rand(4, 28)).toFixed(1)}px`);
      particle.style.setProperty('--rot', `${rand(-160, 160).toFixed(0)}deg`);
      particle.style.setProperty('--c', colors[i % colors.length]);
      particle.style.setProperty('--del', `${rand(0, .16).toFixed(2)}s`);
      layer.appendChild(particle);
    }
    document.body.appendChild(layer);
    window.setTimeout(() => layer.remove(), 1400);
  }

  /* =========================================================
     THE NIGHT SKY · aurora, stars, snowfall, fireworks
     ========================================================= */

  const skyCanvas = $('#skyCanvas');
  const fxCanvas = $('#fxCanvas');
  const snowCanvas = $('#snowCanvas');
  const skyCtx = skyCanvas.getContext('2d');
  const fxCtx = fxCanvas.getContext('2d');
  const snowCtx = snowCanvas.getContext('2d');

  const FX = (() => {
    let W = 0, H = 0, DPR = 1, lowPower = false;
    let stars = [], flakes = [], particles = [], rings = [], shooters = [];
    let running = false, rafId = 0, lastFrame = 0, startTime = performance.now();
    let nextFrameAt = 0;
    let heroVisible = true;
    let intensity = .82, targetIntensity = .82;
    let snowBoost = 0;
    let px = 0, py = 0;
    let lastSceneX = -999, lastSceneY = -999;
    let shootTimer = 2.6;
    let dustTime = 0;
    let lastAuroraDraw = -1e9, lastSkyDraw = -1e9, fxNeedsClear = false;
    const FRAME_STEP = 1000 / 60;
    const auroraCanvas = document.createElement('canvas');
    const auroraCtx = auroraCanvas.getContext('2d');
    const pointer = { tx: 0, ty: 0, vx: 0, lastClientX: 0, wind: 0, active: false };

    function seededRandom(seed) {
      let a = seed >>> 0;
      return () => {
        a += 0x6D2B79F5;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    const RIBBONS = [
      { base: .265, amp: .068, freq: 1.25, freq2: 2.6, thick: .18, speed: .09, phase: .6, alpha: .88, a: [82, 236, 192], b: [110, 195, 236], c: [170, 135, 255] },
      { base: .378, amp: .052, freq: 1.05, freq2: 1.9, thick: .12, speed: .065, phase: 2.5, alpha: .64, a: [96, 240, 207], b: [83, 179, 207], c: [148, 133, 243] },
      { base: .205, amp: .05, freq: 1.62, freq2: 3.15, thick: .11, speed: .108, phase: 4.2, alpha: .45, a: [106, 211, 239], b: [170, 143, 246], c: [226, 139, 210] }
    ];

    function rgba(rgb, alpha) {
      return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${Math.max(0, alpha).toFixed(3)})`;
    }

    function makeStars() {
      const rng = seededRandom(122425);
      const count = clamp(Math.round(W / (lowPower ? 8 : 7)), 58, lowPower ? 160 : 205);
      stars = [];
      for (let i = 0; i < count; i += 1) {
        const big = rng() > .935;
        stars.push({
          x: rng() * W,
          y: Math.pow(rng(), 1.12) * H * .74,
          r: big ? 1.2 + rng() * .9 : .35 + Math.pow(rng(), 2.2) * 1.05,
          a: .26 + rng() * .6,
          tw: .4 + rng() * 1.25,
          phase: rng() * TAU,
          big,
          color: rng() > .84 ? '#ffe8c4' : '#e7f6ff'
        });
      }
    }

    function makeFlakes() {
      const rng = seededRandom(241225);
      const count = clamp(Math.round(W * H / (lowPower ? 12500 : 9800)), lowPower ? 32 : 42, 118);
      flakes = [];
      for (let i = 0; i < count; i += 1) {
        const z = .3 + rng() * .7;
        flakes.push({
          x: rng() * W,
          y: rng() * H,
          z,
          r: .55 + z * 2.35 + (rng() > .93 ? 1.2 : 0),
          vy: 13 + z * 40,
          drift: 6 + z * 18,
          freq: .35 + rng() * .85,
          phase: rng() * TAU,
          alpha: .18 + z * .52
        });
      }
    }

    function resize() {
      W = hero.clientWidth;
      H = hero.clientHeight;
      // Phones, tablets and modest laptops get a lighter pipeline: a 1×
      // canvas, fewer flakes and a smaller offscreen aurora. The scene still
      // looks the same, but there is far less for the GPU to chew through.
      lowPower = window.matchMedia('(pointer: coarse)').matches || W <= 700 ||
        (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
      hero.dataset.fxQuality = lowPower ? 'lite' : 'full';
      if (lowPower) sceneArt.style.transform = '';
      DPR = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.35);
      [skyCanvas, fxCanvas, snowCanvas].forEach(canvas => {
        canvas.width = Math.max(1, Math.round(W * DPR));
        canvas.height = Math.max(1, Math.round(H * DPR));
      });
      [skyCtx, fxCtx, snowCtx].forEach(ctx => ctx.setTransform(DPR, 0, 0, DPR, 0, 0));
      // The aurora is a soft, slowly drifting light. Painting it offscreen at
      // a fraction of the resolution (and a fraction of the frame rate) lets
      // the blur filters run over ~20% of the pixels, then upscale smoothly.
      const auroraW = Math.round(clamp(W * (lowPower ? .34 : .45), 200, 800));
      auroraCanvas.width = auroraW;
      auroraCanvas.height = Math.max(1, Math.round(auroraW * H / W));
      lastAuroraDraw = -1e9;
      lastSkyDraw = -1e9;
      fxNeedsClear = false;
      lastSceneX = -999;
      lastSceneY = -999;
      makeStars();
      makeFlakes();
      particles = [];
      rings = [];
      shooters = [];
      fitScene();
      if (reducedMotion) drawStillFrame();
    }

    function fitScene() {
      const art = $('.hero-art');
      const rect = art.getBoundingClientRect();
      const aspect = rect.width / Math.max(1, rect.height);
      if (isStackedHero()) {
        const vbH = 900;
        const vbW = vbH * aspect;
        const x = 1064 - vbW * .56;
        sceneArt.setAttribute('viewBox', `${x.toFixed(1)} 0 ${vbW.toFixed(1)} ${vbH}`);
        sceneArt.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      } else {
        if (aspect > 1.95) {
          const vbW = 900 * aspect;
          sceneArt.setAttribute('viewBox', `${(1440 - vbW).toFixed(1)} 0 ${vbW.toFixed(1)} 900`);
        } else {
          sceneArt.setAttribute('viewBox', '0 0 1440 900');
        }
        sceneArt.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      }
    }

    function spawnShooter(fromX, fromY, direction = -1) {
      const x = fromX ?? W * rand(.48, .9);
      const y = fromY ?? H * rand(.07, .34);
      shooters.push({
        x, y,
        vx: direction * rand(330, 520),
        vy: rand(75, 155),
        life: 0,
        max: rand(.8, 1.25),
        len: rand(.14, .22)
      });
    }

    function paintAurora(ctx, t, Wc, Hc) {
      const now = clamp(intensity, 0, 1.25);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      RIBBONS.forEach((ribbon, ri) => {
        const phase = t * ribbon.speed + ribbon.phase + pointer.tx * .55;
        const baseY = Hc * ribbon.base + pointer.ty * Hc * .012 + Math.sin(t * ribbon.speed * .63 + ribbon.phase) * Hc * .008;
        const samples = 36;
        const top = [], bottom = [];
        for (let i = 0; i <= samples; i += 1) {
          const xn = i / samples;
          const wave =
            Math.sin(xn * ribbon.freq * TAU + phase) +
            .43 * Math.sin(xn * ribbon.freq * 2.13 * TAU - phase * .67 + ribbon.phase * 1.7) +
            .22 * Math.sin(xn * ribbon.freq * 3.7 * TAU + phase * .32);
          const center = baseY + Hc * ribbon.amp * wave;
          const taper = Math.pow(Math.max(0, Math.sin(xn * Math.PI)), .46);
          const thickness = Hc * ribbon.thick * (.56 + .38 * Math.sin(xn * ribbon.freq2 * TAU - phase * 1.3 + ribbon.phase)) * taper + .5;
          top.push(center - thickness * .55);
          bottom.push(center + thickness * .55);
        }
        const gradient = ctx.createLinearGradient(Wc * .06, 0, Wc * 1.02, 0);
        gradient.addColorStop(0, rgba(ribbon.a, 0));
        gradient.addColorStop(.2, rgba(ribbon.a, ribbon.alpha * .82 * now));
        gradient.addColorStop(.48, rgba(ribbon.b, ribbon.alpha * .8 * now));
        gradient.addColorStop(.76, rgba(ribbon.c, ribbon.alpha * .74 * now));
        gradient.addColorStop(1, rgba(ribbon.c, 0));
        ctx.beginPath();
        ctx.moveTo(0, top[0]);
        for (let i = 1; i <= samples; i += 1) ctx.lineTo((i / samples) * Wc, top[i]);
        for (let i = samples; i >= 0; i -= 1) ctx.lineTo((i / samples) * Wc, bottom[i]);
        ctx.closePath();
        ctx.filter = `blur(${Math.max(1, Math.round(clamp(Hc * .018, 2, 22)))}px)`;
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.filter = 'none';
        // fine, vertical curtain filaments
        const curtain = ctx.createLinearGradient(0, baseY - Hc * ribbon.amp, 0, baseY + Hc * (ribbon.amp + ribbon.thick * 1.45));
        curtain.addColorStop(0, rgba(ribbon.b, .25 * now));
        curtain.addColorStop(.52, rgba(ribbon.a, .10 * now));
        curtain.addColorStop(1, rgba(ribbon.a, 0));
        ctx.strokeStyle = curtain;
        ctx.lineWidth = Math.max(.65, Wc / 1250);
        ctx.globalAlpha = ri === 0 ? .95 : .7;
        for (let j = 0; j < 78; j += 1) {
          const xn = j / 77;
          const sample = Math.round(xn * samples);
          const flicker = Math.sin(j * 2.71 + ri * 1.7 + t * ribbon.speed * 5.2);
          if (flicker < -.36) continue;
          const len = (bottom[sample] - top[sample]) * (.6 + .32 * flicker);
          ctx.beginPath();
          ctx.moveTo(xn * Wc, top[sample] + (bottom[sample] - top[sample]) * .06);
          ctx.lineTo(xn * Wc, top[sample] + len);
          ctx.stroke();
        }
      });
      ctx.restore();
    }

    function updateAurora(t, now) {
      const interval = lowPower ? 1000 / 14 : 1000 / 20;
      if (now - lastAuroraDraw < interval - 1) return;
      lastAuroraDraw = now;
      const aw = auroraCanvas.width;
      const ah = auroraCanvas.height;
      auroraCtx.setTransform(1, 0, 0, 1, 0, 0);
      auroraCtx.clearRect(0, 0, aw, ah);
      paintAurora(auroraCtx, t, aw, ah);
    }

    function drawSky(t, now) {
      updateAurora(t, now);
      skyCtx.clearRect(0, 0, W, H);
      skyCtx.save();
      skyCtx.globalCompositeOperation = 'screen';
      skyCtx.drawImage(auroraCanvas, 0, 0, W, H);
      skyCtx.restore();
      drawStars(t);
      drawShooters();
    }

    function drawStars(t) {
      skyCtx.save();
      skyCtx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const fade = 1 - clamp(s.y / (H * 1.05), 0, .78);
        const alpha = s.a * (.64 + .36 * Math.sin(t * s.tw + s.phase)) * fade;
        if (alpha <= .01) continue;
        skyCtx.globalAlpha = alpha;
        skyCtx.fillStyle = s.color;
        if (s.big) {
          const glow = skyCtx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 6);
          glow.addColorStop(0, 'rgba(255,244,219,.9)');
          glow.addColorStop(.35, 'rgba(255,236,196,.28)');
          glow.addColorStop(1, 'rgba(255,236,196,0)');
          skyCtx.fillStyle = glow;
          skyCtx.beginPath();
          skyCtx.arc(s.x, s.y, s.r * 6, 0, TAU);
          skyCtx.fill();
          skyCtx.strokeStyle = s.color;
          skyCtx.lineWidth = .8;
          skyCtx.beginPath();
          skyCtx.moveTo(s.x - s.r * 4.2, s.y);
          skyCtx.lineTo(s.x + s.r * 4.2, s.y);
          skyCtx.moveTo(s.x, s.y - s.r * 4.2);
          skyCtx.lineTo(s.x, s.y + s.r * 4.2);
          skyCtx.stroke();
          skyCtx.fillStyle = '#fff9e9';
        }
        skyCtx.beginPath();
        skyCtx.arc(s.x, s.y, s.r, 0, TAU);
        skyCtx.fill();
      }
      skyCtx.restore();
    }

    function updateShooters(dt) {
      if (reducedMotion) return;
      shootTimer -= dt;
      if (shootTimer <= 0) {
        spawnShooter();
        shootTimer = rand(6.5, 13);
      }
      for (let i = shooters.length - 1; i >= 0; i -= 1) {
        const s = shooters[i];
        s.life += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.life > s.max) shooters.splice(i, 1);
      }
    }

    function drawShooters() {
      if (!shooters.length) return;
      skyCtx.save();
      skyCtx.globalCompositeOperation = 'lighter';
      shooters.forEach(s => {
        const p = s.life / s.max;
        const alpha = Math.sin(Math.min(1, p) * Math.PI);
        const tx = s.x - s.vx * s.len;
        const ty = s.y - s.vy * s.len;
        const gradient = skyCtx.createLinearGradient(s.x, s.y, tx, ty);
        gradient.addColorStop(0, `rgba(255,247,224,${(.95 * alpha).toFixed(3)})`);
        gradient.addColorStop(.35, `rgba(199,240,232,${(.5 * alpha).toFixed(3)})`);
        gradient.addColorStop(1, 'rgba(199,240,232,0)');
        skyCtx.strokeStyle = gradient;
        skyCtx.lineWidth = 1.6;
        skyCtx.lineCap = 'round';
        skyCtx.beginPath();
        skyCtx.moveTo(tx, ty);
        skyCtx.lineTo(s.x, s.y);
        skyCtx.stroke();
        skyCtx.fillStyle = `rgba(255,250,232,${alpha.toFixed(3)})`;
        skyCtx.beginPath();
        skyCtx.arc(s.x, s.y, 1.8, 0, TAU);
        skyCtx.fill();
      });
      skyCtx.restore();
    }

    function drawStaticSky() {
      skyCtx.clearRect(0, 0, W, H);
      skyCtx.save();
      paintAurora(skyCtx, 0, W, H);
      skyCtx.restore();
      drawStars(0);
    }

    function drawSnow(dt, t) {
      snowCtx.clearRect(0, 0, W, H);
      const boost = 1 + snowBoost * .95;
      snowCtx.fillStyle = '#edf9ff';
      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        if (dt > 0) {
          f.y += f.vy * boost * dt;
          f.x += (Math.sin(t * f.freq + f.phase) * f.drift + pointer.wind * f.z * 64) * dt;
          if (f.y > H + 12) { f.y = -12; f.x = Math.random() * W; }
          if (f.x < -14) f.x = W + 12;
          if (f.x > W + 14) f.x = -12;
        }
        snowCtx.globalAlpha = clamp(f.alpha * (1 + snowBoost * .25), 0, 1);
        snowCtx.beginPath();
        snowCtx.arc(f.x, f.y, f.r, 0, TAU);
        snowCtx.fill();
      }
      snowCtx.globalAlpha = 1;
    }

    function drawSpark(x, y, radius, shape, rotation) {
      if (shape === 'star') {
        fxCtx.save();
        fxCtx.translate(x, y);
        fxCtx.rotate(rotation);
        fxCtx.beginPath();
        for (let i = 0; i < 8; i += 1) {
          const rr = i % 2 === 0 ? radius : radius * .32;
          const angle = (i / 8) * TAU;
          const sx = Math.cos(angle) * rr;
          const sy = Math.sin(angle) * rr;
          if (i === 0) fxCtx.moveTo(sx, sy);
          else fxCtx.lineTo(sx, sy);
        }
        fxCtx.closePath();
        fxCtx.fill();
        fxCtx.restore();
      } else if (shape === 'diamond') {
        fxCtx.save();
        fxCtx.translate(x, y);
        fxCtx.rotate(rotation + Math.PI / 4);
        fxCtx.fillRect(-radius * .72, -radius * .72, radius * 1.44, radius * 1.44);
        fxCtx.restore();
      } else {
        fxCtx.beginPath();
        fxCtx.arc(x, y, Math.max(.5, radius), 0, TAU);
        fxCtx.fill();
      }
    }

    function drawFX(dt) {
      if (!particles.length && !rings.length) {
        if (fxNeedsClear) {
          fxCtx.clearRect(0, 0, W, H);
          fxNeedsClear = false;
        }
        return;
      }
      fxCtx.clearRect(0, 0, W, H);
      fxNeedsClear = true;
      fxCtx.save();
      fxCtx.globalCompositeOperation = 'lighter';
      for (let i = rings.length - 1; i >= 0; i -= 1) {
        const ring = rings[i];
        ring.life += dt;
        const p = ring.life / ring.max;
        if (p >= 1) { rings.splice(i, 1); continue; }
        ring.r += ring.grow * dt * (1 - p * .5);
        fxCtx.globalAlpha = (1 - p) * .42;
        fxCtx.strokeStyle = ring.color;
        fxCtx.lineWidth = 1.3 * (1 - p) + .35;
        fxCtx.beginPath();
        fxCtx.arc(ring.x, ring.y, ring.r, 0, TAU);
        fxCtx.stroke();
      }
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += dt;
        const progress = p.life / p.max;
        if (progress >= 1) { particles.splice(i, 1); continue; }
        if (dt > 0) {
          p.vy += p.gravity * dt;
          const drag = Math.pow(p.drag, dt * 60);
          p.vx *= drag;
          p.vy *= drag;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vr * dt;
        }
        fxCtx.globalAlpha = Math.pow(1 - progress, 1.5);
        fxCtx.fillStyle = p.color;
        drawSpark(p.x, p.y, p.size * (1 - progress * .35), p.shape, p.rot);
      }
      fxCtx.restore();
    }

    const BURST_COLORS = ['#ffe2a0', '#fff3d1', '#8debd0', '#ffb59f', '#a9c9ff', '#f3d591'];

    function burstAt(x, y, options = {}) {
      const count = options.count ?? 30;
      const power = options.power ?? 1;
      const colors = options.colors || BURST_COLORS;
      if (!W || !H) return;
      for (let i = 0; i < count; i += 1) {
        const angle = rand(0, TAU);
        const speed = rand(55, 250) * power * (i % 5 === 0 ? 1.25 : 1);
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(10, 42) * power,
          life: 0,
          max: rand(.65, 1.5),
          size: rand(1.1, 3.4) * (options.big ? 1.18 : 1),
          color: colors[i % colors.length],
          shape: ['star', 'dot', 'dot', 'diamond', 'dot'][i % 5],
          rot: rand(0, TAU),
          vr: rand(-4.5, 4.5),
          gravity: rand(22, 70),
          drag: .976
        });
      }
      rings.push({ x, y, r: 4, life: 0, max: rand(.65, .95), grow: rand(100, 155) * power, color: colors[0] });
      if (particles.length > 520) particles.splice(0, particles.length - 520);
    }

    function burstClient(clientX, clientY, options = {}) {
      const rect = hero.getBoundingClientRect();
      burstAt(clientX - rect.left, clientY - rect.top, options);
    }

    function dustAt(clientX, clientY) {
      const rect = hero.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      particles.push({
        x, y, vx: rand(-15, 15), vy: rand(-22, 2),
        life: 0, max: rand(.55, 1.1), size: rand(.8, 2.1),
        color: Math.random() > .35 ? '#ffe7b0' : '#a5f1da',
        shape: Math.random() > .55 ? 'star' : 'dot',
        rot: rand(0, TAU), vr: rand(-2, 2), gravity: -9, drag: .965
      });
    }

    function drawStillFrame() {
      drawStaticSky();
      drawSnow(0, 0);
      fxCtx.clearRect(0, 0, W, H);
      fxNeedsClear = false;
    }

    function frame(now) {
      if (!running) return;
      rafId = requestAnimationFrame(frame);
      // Cap the canvas pipeline at 60fps even on 90/120Hz screens.
      if (now < nextFrameAt - 2.5) return;
      nextFrameAt = now + FRAME_STEP - 2.5;
      const t = (now - startTime) / 1000;
      const dt = clamp((now - lastFrame) / 1000, 0, .05);
      lastFrame = now;
      // ease the light level
      intensity += (targetIntensity - intensity) * Math.min(1, dt * 1.55);
      snowBoost *= Math.exp(-dt * .58);
      // smooth parallax and wind
      px += (pointer.tx - px) * Math.min(1, dt * 3);
      py += (pointer.ty - py) * Math.min(1, dt * 3);
      pointer.wind += (clamp(pointer.vx * .016, -1.4, 1.4) - pointer.wind) * Math.min(1, dt * 1.5);
      pointer.vx *= Math.exp(-dt * 4.2);
      if (!isStackedHero() && !lowPower) {
        const sceneX = px * 6;
        const sceneY = py * 3.2;
        // Only touch the transform while it is actually moving. Writing the
        // same style every frame forces Chrome to restyle the whole SVG scene.
        if (Math.abs(sceneX - lastSceneX) > .025 || Math.abs(sceneY - lastSceneY) > .025) {
          sceneArt.style.transform = `translate3d(${sceneX.toFixed(2)}px, ${sceneY.toFixed(2)}px, 0) scale(1.022)`;
          lastSceneX = sceneX;
          lastSceneY = sceneY;
        }
      }
      updateShooters(dt);
      const skyInterval = lowPower ? 1000 / 24 : 1000 / 30;
      if (now - lastSkyDraw >= skyInterval - 1) {
        lastSkyDraw = now;
        drawSky(t, now);
      }
      drawSnow(dt, t);
      drawFX(dt);
    }

    function start() {
      if (running || reducedMotion) return;
      running = true;
      const now = performance.now();
      lastFrame = now;
      nextFrameAt = now;
      lastSkyDraw = -1e9;
      lastAuroraDraw = -1e9;
      lastSceneX = -999;
      lastSceneY = -999;
      rafId = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(rafId);
    }

    function setLit(lit) {
      targetIntensity = lit ? 1.08 : .82;
      if (lit) snowBoost = 1.25;
      if (reducedMotion) {
        intensity = targetIntensity;
        snowBoost = 0;
        drawStillFrame();
      }
    }

    function triggerShootingStar() {
      if (reducedMotion || !W) return;
      spawnShooter(W * rand(.58, .82), H * rand(.07, .16), -1);
    }

    function pointerMove(event) {
      const rect = hero.getBoundingClientRect();
      const nx = clamp(((event.clientX - rect.left) / rect.width - .5) * 2, -1, 1);
      const ny = clamp(((event.clientY - rect.top) / rect.height - .5) * 2, -1, 1);
      pointer.tx = nx;
      pointer.ty = ny;
      const now = performance.now();
      if (pointer.active) pointer.vx = clamp(event.clientX - pointer.lastClientX, -56, 56);
      pointer.lastClientX = event.clientX;
      pointer.active = true;
      if (event.pointerType !== 'touch' && !reducedMotion && !lowPower && now - dustTime > 58) {
        dustTime = now;
        const r = hero.getBoundingClientRect();
        if (event.clientY >= r.top && event.clientY <= r.bottom) dustAt(event.clientX, event.clientY);
      }
    }

    function pointerLeave() {
      pointer.tx = 0;
      pointer.ty = 0;
      pointer.active = false;
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else if (heroVisible && !reducedMotion) start();
    });

    return {
      resize, start, stop, setLit, drawStillFrame, burstAt, burstClient, dustAt,
      triggerShootingStar, pointerMove, pointerLeave,
      get pointer() { return pointer; },
      get W() { return W; },
      get H() { return H; },
      set visible(value) {
        heroVisible = value;
        if (!document.hidden && !reducedMotion) { if (value) start(); else stop(); }
      }
    };
  })();

  /* ---------- lighting ceremony ---------- */
  const lightButton = $('#lightBtn');
  const lightButtonLabel = $('#lightBtnLabel');
  let lit = false;

  function starBurstSequence() {
    if (!treeStarShape) return;
    const rect = treeStarShape.getBoundingClientRect();
    const heroRect = hero.getBoundingClientRect();
    const x = rect.left + rect.width / 2 - heroRect.left;
    const y = rect.top + rect.height / 2 - heroRect.top;
    FX.burstAt(x, y, { count: 34, power: 1.35, big: true });
    [240, 520, 860].forEach((delay, i) => {
      window.setTimeout(() => FX.burstAt(x + rand(-8, 8), y + rand(-8, 8), { count: 14, power: .75 + i * .12, big: true }), reducedMotion ? 0 : delay);
    });
  }

  function lightTheNight() {
    const replay = lit;
    lit = true;
    hero.classList.add('is-lit');
    lightButton.setAttribute('aria-pressed', 'true');
    lightButtonLabel.textContent = '极光雪国已点亮';
    FX.setLit(true);
    starBurstSequence();
    Sound.unlock();
    // Let the visual bloom reach the screen before scheduling the melody.
    window.setTimeout(() => Sound.lightChime(), reducedMotion ? 0 : 90);
    FX.triggerShootingStar();
    window.setTimeout(() => FX.triggerShootingStar(), reducedMotion ? 0 : 1800);
    const sleigh = $('.sleigh-flyby');
    if (replay && sleigh && !reducedMotion) {
      sleigh.style.animation = 'none';
      void sleigh.offsetWidth;
      sleigh.style.animation = '';
    }
    if (replay) showToast('极光又一次漫过了雪线。');
    else showToast('极光已点亮。圣诞树上的每一颗星，都在回应你。');
  }
  lightButton.addEventListener('click', lightTheNight);

  /* ---------- clicking the night sky makes stars bloom ---------- */
  hero.addEventListener('click', event => {
    if (event.target.closest('.bauble, .hero-copy, .hero-rail, .site-header, .wish-popover, a, button, input, textarea, label')) return;
    if (event.clientY < hero.getBoundingClientRect().top) return;
    FX.burstClient(event.clientX, event.clientY, { count: 32, power: 1 });
    FX.triggerShootingStar();
    Sound.popNote();
  });

  hero.addEventListener('pointermove', FX.pointerMove, { passive: true });
  hero.addEventListener('pointerleave', FX.pointerLeave, { passive: true });

  // keep the starry cloth in step with viewport changes
  let resizeRaf = 0;
  const queueResize = () => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      FX.resize();
      if (!popover.hidden) closePopover(false);
    });
  };
  window.addEventListener('resize', queueResize);
  window.addEventListener('orientationchange', queueResize);
  if ('ResizeObserver' in window) {
    new ResizeObserver(queueResize).observe(hero);
  }

  /* =========================================================
     PAGE CHROME · countdown, nav, header, reveal, sound
     ========================================================= */

  /* countdown to the next local midnight before December 25 */
  const cdDays = $('#cdDays');
  const cdHours = $('#cdHours');
  const cdMinutes = $('#cdMinutes');
  const cdSeconds = $('#cdSeconds');
  const cdText = $('#countdownText');
  function updateCountdown() {
    const now = new Date();
    let year = now.getFullYear();
    let target = new Date(year, 11, 25, 0, 0, 0, 0);
    if (now.getTime() >= target.getTime()) {
      year += 1;
      target = new Date(year, 11, 25, 0, 0, 0, 0);
    }
    const total = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    if (cdDays) cdDays.textContent = pad2(days);
    if (cdHours) cdHours.textContent = pad2(hours);
    if (cdMinutes) cdMinutes.textContent = pad2(minutes);
    if (cdSeconds) cdSeconds.textContent = pad2(seconds);
    if (cdText) {
      const spoken = `距离圣诞夜还有 ${days} 天 ${hours} 小时 ${minutes} 分钟`;
      if (cdText.textContent !== spoken) cdText.textContent = spoken;
    }
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  /* header state + active nav link */
  const header = $('#siteHeader');
  const navLinks = $$('.site-nav a');
  const sections = ['home', 'wishes', 'windows'].map(id => document.getElementById(id));
  let scrollRaf = 0;
  let headerStuck = false;
  let activeNavId = '';
  function onScroll() {
    const stuck = window.scrollY > 34;
    if (stuck !== headerStuck) {
      headerStuck = stuck;
      header.classList.toggle('is-stuck', stuck);
    }
    const marker = window.innerHeight * .44;
    let activeId = 'home';
    sections.forEach(section => {
      if (section && section.getBoundingClientRect().top <= marker) activeId = section.id;
    });
    if (activeId === activeNavId) return;
    activeNavId = activeId;
    navLinks.forEach(link => {
      const active = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      onScroll();
    });
  }, { passive: true });
  onScroll();

  /* sections reveal as the night unfolds */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  /* pause the hero's painting when it has scrolled out of view */
  if ('IntersectionObserver' in window) {
    const heroObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => { FX.visible = entry.isIntersecting; });
    }, { threshold: .01 });
    heroObserver.observe(hero);
  }

  /* sound UI and first-gesture unlock */
  const soundToggle = $('#soundToggle');
  function syncSoundButton() {
    soundToggle.setAttribute('aria-pressed', String(Sound.enabled));
  }
  soundToggle.addEventListener('click', () => {
    Sound.toggle();
    syncSoundButton();
  });
  const firstGesture = event => {
    if (event.target instanceof Element && event.target.closest('#soundToggle')) return;
    Sound.unlock();
  };
  window.addEventListener('pointerdown', firstGesture, true);
  window.addEventListener('keydown', firstGesture, true);

  /* init */
  buildTreeLights();
  renderOrnaments();
  renderWall();
  renderWindows();
  syncOrbOptions();
  syncSoundButton();
  setInert(sentCard, true);
  setInert(shareModal, true);
  FX.resize();
  if (!reducedMotion) FX.start();

  // Arriving through a shared wish link? Let the gift introduce itself once
  // the tree is painted — but never interrupt a visitor who has already
  // started scrolling or typing.
  function presentGuestWish() {
    if (!guestWish) return;
    if (window.scrollY > 80 || !popover.hidden || shareModal.classList.contains('is-open')) return;
    if (celebration.classList.contains('is-open') || postcard.classList.contains('is-sent')) return;
    const active = document.activeElement;
    if (active && active !== document.body && active.matches && active.matches('input, textarea, button, a')) return;
    const bauble = $$('.bauble', ornamentsGroup).find(el => el.dataset.wishId === guestWish.id);
    if (!bauble) return;
    openPopover(guestWish.id, bauble, { focus: false });
    if (!reducedMotion) {
      bauble.classList.remove('is-wiggling');
      void bauble.getBoundingClientRect();
      bauble.classList.add('is-wiggling');
      window.setTimeout(() => bauble.classList.remove('is-wiggling'), 900);
    }
  }
  if (guestWish) window.setTimeout(presentGuestWish, reducedMotion ? 180 : 950);

  // resume the sky once fonts have settled (dimensions can shift a little)
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { FX.resize(); }).catch(() => {});
  }
  window.addEventListener('load', () => { FX.resize(); });

})();
