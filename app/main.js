/* FoyerLauncher Home. Static materials, local preferences and public Tizen app controls. */
(function () {
  'use strict';

  /* ---------- Bundled data ---------- */
  var ASSETS = 'assets/', ICONS = ASSETS + 'icons/', WP = ASSETS + 'wallpapers/';
  var CAP = 12, SCRIM_Y = 560, HOLD_MS = 600;
  var DOCK_MODES = { both: { tw: 288, th: 200, pitch: 296 }, text: { tw: 288, th: 104, pitch: 296 }, icons: { tw: 176, th: 144, pitch: 184 } };
  var GRID_ROW = 240, GRID_COL = 344, COLS = 5;
  var ED_ROW = 80, ED_SEP = 56, ED_VIEW = 752, ED_HOME_VISIBLE = 9;
  var PH_TOP = 220, PH_PITCH = 128, PH_FULL = 5, PH_HEIGHT = 944;
  var WALL_VISIBLE = 6, WALL_ROW = 92, WALL_DELAY = 200;
  var KEYS = { 37: 'left', 38: 'up', 39: 'right', 40: 'down', 13: 'ok', 27: 'back', 8: 'back', 10009: 'back', 461: 'back' };
  var FULL = 'Home holds twelve apps. Remove one first.', LAST = 'Home needs one app';

  // A platform adapter may supply its own default apps, extra marks and labels.
  var DEVICE = window.FoyerDevice || {}, LABELS = DEVICE.labels || {}, EXTRA_MARKS = DEVICE.brands || ['hbomax', 'spotify', 'tubi'];
  var PRIMARY_APPS = DEVICE.primary || [
    { id: 'stremio', name: 'Stremio', mark: true, appId: 'IkWsFHtOY9.Stremio' },
    { id: 'netflix', name: 'Netflix', mark: true, appId: 'org.tizen.netflix-app' },
    { id: 'disneyplus', name: 'Disney+', mark: true, appId: 'MCmYXNxgcu.DisneyPlus' },
    { id: 'youtube', name: 'YouTube', mark: true, appId: '9Ur5IzDKqV.TizenYouTube' },
    { id: 'appletv', name: 'Apple TV', mark: true, appId: 'com.samsung.tv.aria-video' },
    { id: 'primevideo', name: 'Prime Video', mark: true, appId: 'org.tizen.primevideo' },
    { id: 'abciview', name: 'ABC iview', mark: true, appId: 'mWK87Xghap.ABCiview' },
    { id: 'sbs', name: 'SBS On Demand', mark: true, appId: 'OyE7OuxlUi.SBSOnDemand' },
    { id: 'applemusic', name: 'Apple Music', mark: true, appId: 'org.tizen.apple.apple-music' }
  ];
  var PRIMARY = PRIMARY_APPS.map(function (a) { return a.id; }), APPS = PRIMARY_APPS.slice(), ALPHA = [];
  // Bundled photos, then any Google ambient photos the platform has already prepared (collection 'google').
  var WALLS = (window.FoyerWallpapers || [{ id: 'misty', name: 'Misty coast', tone: 'light', ut: { tr: 'mist', br: 'mist' }, frostVeil: .20 }])
    .concat(DEVICE.walls ? DEVICE.walls() : []);
  var ADAPTIVE_INK = window.FoyerAdaptiveInk || {};
  // Settings → About: the version, What's New, the privacy policy and links (scripts/build_about.py).
  var ABOUT = window.FoyerAbout || null;
  WALLS.forEach(function (w) { w.ut = w.ut || { tr: 'light', br: 'light' }; w.frostVeil = w.frostVeil || .12; });
  var MODES = [
    { id: 'fixed', name: 'Fixed', min: 0 }, { id: 'open', name: 'Each time Home opens', min: 0 },
    { id: '1', name: 'Every minute', min: 1 }, { id: '5', name: 'Every 5 minutes', min: 5 }, { id: '15', name: 'Every 15 minutes', min: 15 },
    { id: '60', name: 'Every hour', min: 60 }
  ];
  var KEY = 'foyer.home.v1', storageOk = true, catalog = { loading: false, loaded: false, error: null, request: 0, revision: 0 };
  var QA = window.FoyerQA = { minuteMs: window.FoyerQA && window.FoyerQA.minuteMs || 60000 };
  var FONTS = {
    manrope: { name: 'Manrope', family: 'Manrope', display: 600, ui: 500, clock: 500 },
    montreal: { name: 'Neue Montreal', family: 'Study Montreal', display: 300, ui: 400, clock: 300 },
    mori: { name: 'Mori', family: 'Study Mori', display: 200, ui: 400, clock: 200 },
    pangram: { name: 'Pangram Sans', family: 'Study Pangram', display: 300, ui: 400, clock: 300 },
    geist: { name: 'Geist', family: 'Study Geist', display: 300, ui: 400, clock: 300 },
    roboto: { name: 'Roboto', family: 'Study Roboto', display: 300, ui: 400, clock: 300 },
    newsreader: { name: 'Newsreader', family: 'Study Newsreader', display: 400, ui: 400, clock: 400 }
  };
  var PRIVATE_FONTS = window.FoyerPrivateFontIDs || [], fontMetrics = {}, unavailableFonts = {}, widthCache = {}, fontsReady = false;
  var LOOK_VALUES = { bg: ['dark', 'light', 'photo'], layout: ['list', 'dock'], apps: ['icons', 'both', 'text'], font: Object.keys(FONTS).filter(function (id) { return id === 'manrope' || PRIVATE_FONTS.indexOf(id) >= 0; }), controls: ['icons', 'both', 'text'], focus: ['type', 'glass'], material: ['soft', 'frost', 'tint'],
    size: ['small', 'medium', 'large'], weather: ['on', 'off'], units: ['c', 'f'], photos: ['builtin', 'google'], appearance: ['auto', 'light', 'dark'],
    clock: ['12', '24'], date: ['off', 'on'], order: ['manual', 'recent'], idle: ['off', '5', '15'], place: ['address', 'zone', 'city'] };
  var LOOK_NAMES = { bg: 'Background', layout: 'Layout', apps: 'Apps', font: 'Font', controls: 'Home controls', focus: 'Focus', material: 'Material', size: 'Text size', weather: 'Weather', units: 'Temperature', photos: 'Photos', appearance: 'Photo appearance', clock: 'Time', date: 'Date', order: 'App order', idle: 'When idle', place: 'Location' };
  var VALUE_NAMES = { dark: 'Dark', light: 'Light', photo: 'Photo', list: 'List', dock: 'Dock', type: 'Type', glass: 'Glass', soft: 'Soft', frost: 'Frost', tint: 'Clear tint', icons: 'Icons', both: 'Icons and text', text: 'Text',
    small: 'Small', medium: 'Medium', large: 'Large', on: 'On', off: 'Off', c: '°C', f: '°F', builtin: 'FoyerLauncher', google: 'Google ambient', auto: 'Auto',
    '12': '12-hour', '24': '24-hour', manual: 'As arranged', recent: 'Recently used', '5': 'After 5 minutes', '15': 'After 15 minutes', address: 'Automatic', zone: 'Time zone', city: 'City' };
  // App names in List and Dock scale around their own centre; Medium is the original design.
  var TEXT_SCALE = { small: .85, medium: 1, large: 1.15 };
  var UTIL = { art: [LABELS.art || 'Art Mode', LABELS.artIcon || 'art'], apps: ['All apps', 'apps'], settings: ['Settings', 'settings'] };
  var MSG = {
    leave: { title: 'Leave Home?', line: LABELS.leaveLine || 'Open Samsung Home?', note: '', actions: [['stay', 'Stay'], ['samsung', LABELS.home || 'Samsung Home']] }
  };
  var SVG = {
    art: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="9.8" r="1.5"/><path d="m4.5 17.5 4.5-4.5 3 3 2.5-2.5 5 5"/>',
    apps: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
    settings: '<path d="m9 3-.6 2.4-2 1.2L4 6l-2 3.5L3.8 11v2L2 14.5 4 18l2.4-.6 2 1.2L9 21h6l.6-2.4 2-1.2 2.4.6 2-3.5-1.8-1.5v-2L22 9.5 20 6l-2.4.6-2-1.2L15 3Z"/><circle cx="12" cy="12" r="3.2"/>',
    home: '<path d="M4 11 12 4.5l8 6.5v8a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1Z"/>',
    undo: '<path d="M9 6 5 10l4 4"/><path d="M5 10h9.5a4.5 4.5 0 0 1 0 9H11"/>',
    check: '<path d="m5.5 12.5 4 4 9-9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    left: '<path d="m14.5 5-7 7 7 7"/>',
    right: '<path d="m9.5 5 7 7-7 7"/>',
    up: '<path d="m5 15.5 7-7 7 7"/>',
    down: '<path d="m5 8.5 7 7 7-7"/>',
    updown: '<path d="m7.5 9.5 4.5-4.5 4.5 4.5M7.5 14.5l4.5 4.5 4.5-4.5"/>',
    input: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8.5 20h7"/><path d="M7.5 10.5h8M12.5 7.5l3 3-3 3"/>',
    // Weather glyphs from Lucide 0.460.0 (ISC), assets/icons/LUCIDE-LICENSE.txt.
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    partday: '<path d="M12 2v2m-7.07.93 1.41 1.41M20 12h2m-2.93-7.07-1.41 1.41M15.947 12.65a4 4 0 0 0-5.925-4.128"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/>',
    partnight: '<path d="M10.188 8.5A6 6 0 0 1 16 4a1 1 0 0 0 6 6 6 6 0 0 1-3 5.197"/><path d="M13 16a3 3 0 1 1 0 6H7a5 5 0 1 1 4.9-6Z"/>',
    rain: '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242M16 14v6M8 14v6m4-4v6"/>',
    snow: '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242M8 15h.01M8 19h.01M12 17h.01M12 21h.01M16 15h.01M16 19h.01"/>',
    storm: '<path d="M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973"/><path d="m13 12-3 5h4l-3 5"/>',
    fog: '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242M16 17H7m10 4H9"/>'
  };

  /* ---------- State ---------- */
  var REDUCED_MOTION = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var S = {
    c: null, stack: null,
    sel: null, selIdx: 0, lastUtil: 0, appsFocus: null, settingsFocus: 'background', appearanceFocus: 'bg', detailFocus: {},
    undo: [], removedAt: {}, note: null, err: null,
    writes: 0, failed: 0, log: [], logN: 0, press: null,
    wallShown: null, wallPending: null, wallError: null,
    shown: null, pending: null, lookError: null, bundleKey: null, previewBundle: null, reflow: false, fontSwitch: false, idle: false
  };
  var scroll = { first: 0, off: 0, photo: 0 };
  function pick(v, list, fallback) {
    v = String(v || '').toLowerCase();
    for (var i = 0; i < list.length; i++) if (list[i].toLowerCase() === v) return list[i];
    return fallback;
  }
  function lookOf(c) { return { bg: c.bg, wall: c.wall, layout: c.layout, apps: c.apps, font: c.font, controls: c.controls, focus: c.focus, material: c.material, size: c.size, weather: c.weather, units: c.units, photos: c.photos, appearance: c.appearance, clock: c.clock, date: c.date, order: c.order, idle: c.idle, place: c.place }; }
  function materialApplies(c) { c = c || S.c; return c.bg === 'photo' && (c.layout === 'dock' || c.focus === 'glass'); }

  /* ---------- Helpers ---------- */
  function app(id) { for (var i = 0; i < APPS.length; i++) if (APPS[i].id === id) return APPS[i]; return null; }
  function wall(id) { for (var i = 0; i < WALLS.length; i++) if (WALLS[i].id === id) return WALLS[i]; return null; }
  function wallIndex(id) { for (var i = 0; i < WALLS.length; i++) if (WALLS[i].id === id) return i; return 0; }
  function isGoogle(w) { return !!w && w.collection === 'google'; }
  /* The photos of the chosen source. Google falls back to the bundled set until its photos are ready. */
  function gallery(c) {
    var google = (c || S.c).photos === 'google', list = WALLS.filter(function (w) { return isGoogle(w) === google; });
    return list.length ? list : WALLS.filter(function (w) { return !isGoogle(w); });
  }
  function nextWall(c) { var g = gallery(c), i = g.indexOf(wall(c.wall)); return g[(i + 1) % g.length].id; }
  function wallDir(id) { var w = wall(id); return w && w.base || WP; }
  function materialDir(id) { var w = wall(id); return w && w.base || ASSETS + 'materials/'; }
  function frostClass(w) { var i = [.12, .20, .30, .36, .44].indexOf(w.frostVeil); return i > 0 ? ' fv-' + (i + 1) : ''; }
  function wallClasses(w) { return frostClass(w) + (w.listColumn ? ' lc-' + w.listColumn : '') + (w.dockQuiet ? ' db-quiet' : '') + (w.clockMist ? ' tl-mist' : ''); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function without(list, id) { return list.filter(function (x) { return x !== id; }); }
  function same(a, b) { if (a.length !== b.length) return false; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function onHome(id) { return S.c.home.indexOf(id) >= 0; }
  /* Home as shown: the arranged order, or the most recently opened app first. */
  function homeList() {
    var used = S.c.used;
    if (S.c.order !== 'recent') return S.c.home;
    return S.c.home.map(function (id, i) { return { id: id, i: i, at: used[id] || 0 }; })
      .sort(function (a, b) { return b.at - a.at || a.i - b.i; }).map(function (x) { return x.id; });
  }
  /* A city chosen for the weather: a name to show and where it is. */
  function cleanCity(c) {
    function text(v) { return typeof v === 'string' ? v.replace(/[\x00-\x1f]/g, '').slice(0, 60) : ''; }
    if (!c || typeof c !== 'object' || !text(c.name).trim() || typeof c.latitude !== 'number' || typeof c.longitude !== 'number'
      || !(Math.abs(c.latitude) <= 90) || !(Math.abs(c.longitude) <= 180)) return null;
    return { name: text(c.name), region: text(c.region), country: text(c.country), latitude: Math.round(c.latitude * 100) / 100, longitude: Math.round(c.longitude * 100) / 100 };
  }
  function cityLabel(c) { return c.name + (c.region && c.region !== c.name ? ', ' + c.region : c.country ? ', ' + c.country : ''); }
  /* A TV input shown as an app. Its own ID can hold any character, so the app ID is a safe form of it. */
  function safeInput(id) { return typeof id === 'string' && /^[\x20-\x7e]{1,300}$/.test(id) ? id : ''; }
  function inputAppId(id) { return 'input.' + id.replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 150); }
  function top() { return S.stack[S.stack.length - 1]; }
  function push(e) { S.stack.push(e); return e; }
  function pop() { if (S.stack.length > 1) S.stack.pop(); }
  function px(n) { return n.toFixed(2) + 'px'; }
  function icon(name, cls, underlay) {
    return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">'
      + (underlay ? '<g class="ut-underlay" transform="translate(0 .5)">' + SVG[name] + '</g><g class="ut-ink">' + SVG[name] + '</g>' : SVG[name]) + '</svg>';
  }
  function badge(on) {
    return on
      ? '<svg class="badge is-on" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path class="badge-tick" d="m7.6 12.4 3 3 5.8-6.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      : '<svg class="badge is-off" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
  }
  function log(text) { S.log.unshift('#' + (++S.logN) + ' ' + text); if (S.log.length > 10) S.log.pop(); }

  var maskSupport = 'webkitMaskImage' in document.documentElement.style || 'maskImage' in document.documentElement.style, markProbes = {};
  function probeMark(id) {
    if (markProbes[id]) return;
    var im = new Image(); markProbes[id] = 'loading';
    im.onload = function () { markProbes[id] = 'ok'; };
    im.onerror = function () {
      markProbes[id] = 'bad';
      Array.prototype.forEach.call(document.querySelectorAll('[data-mark="' + id + '"]'), function (el) { el.className += ' is-bad'; });
    };
    im.src = ICONS + id + '.svg';
  }
  /* Optical placement is identical for the CSS mask and the image fallback. */
  function markHtml(id, w, h, size) {
    var m = window.FoyerIconMetrics && window.FoyerIconMetrics[id], st;
    if (m) {
      var weight = clamp(Math.pow(0.45 / m.fill, 0.3), 0.84, 1.25);
      var k = Math.min(w / m.w, h / m.h, size * weight / Math.sqrt(m.w * m.h)), s = m.n * k;
      st = 'width:' + px(s) + ';height:' + px(s) + ';left:' + px(w / 2 - (m.x + m.w / 2) * k) + ';top:' + px(h / 2 - (m.y + m.h / 2) * k);
    } else st = 'width:' + w + 'px;height:' + h + 'px;left:0;top:0;object-fit:contain';
    probeMark(id);
    return '<span class="mark' + (markProbes[id] === 'bad' ? ' is-bad' : '') + '" data-mark="' + id + '" style="width:' + w + 'px;height:' + h + 'px">'
      + (maskSupport ? '<span class="mk" style="' + st + ';-webkit-mask-image:url(' + ICONS + id + '.svg);mask-image:url(' + ICONS + id + '.svg)"></span>' : '<img alt="" src="' + ICONS + id + '.svg" style="' + st + '">') + '</span>';
  }
  function appMark(a, w, h, size) {
    if (a.input) return '<span class="mark input-mark" style="width:' + w + 'px;height:' + h + 'px"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true" style="width:' + Math.round(size * .9) + 'px;height:' + Math.round(size * .9) + 'px">' + SVG.input + '</svg></span>';
    if (a.mark && (maskSupport || S.c.bg !== 'light')) return markHtml(a.brand || a.id, w, h, size);
    var words = a.name.split(/\s+/), letters = words[0].charAt(0) + (words.length > 1 ? words[1].charAt(0) : '');
    return '<span class="mark monogram' + (a.icon ? ' native-icon' : '') + '" style="width:' + w + 'px;height:' + h + 'px;font-size:' + Math.round(size * .65) + 'px"><span>' + esc(letters.toUpperCase()) + '</span>'
      + (a.icon ? '<img alt="" data-native-icon="true" src="' + esc(a.icon) + '">' : '') + '</span>';
  }
  function smallMark(a) { return appMark(a, 56, 44, 36); }
  function brandOf(appId) { var b = DEVICE.brandOf ? DEVICE.brandOf(appId) : ''; return EXTRA_MARKS.indexOf(b) >= 0 ? b : ''; }
  var measureCanvas = document.createElement('canvas'), measureContext = measureCanvas.getContext('2d'), measureSpan = document.createElement('span');
  measureSpan.setAttribute('aria-hidden', 'true');
  measureSpan.style.cssText = 'position:absolute;left:-10000px;top:0;visibility:hidden;white-space:pre;font-synthesis:none;';
  document.body.appendChild(measureSpan);
  function homeFont() { return S.shown && S.shown.font || 'manrope'; }
  function fontRole(id, role, size) {
    var f = FONTS[id], serif = id === 'newsreader';
    return { family: f.family,
      weight: role === 'display' ? f.display : role === 'clock' ? f.clock : serif ? 400 : f.ui,
      opsz: serif ? role === 'display' ? 72 : role === 'clock' ? 48 : role === 'ui' && (!size || size === 28) ? 28 : 36 : 0 };
  }
  function measureFace(id, faces) {
    var result = { roles: {}, digits: [], digitCell: 0 }, roles = { display: [88, 76], clock: [48], primary: [30, 32, 34, 36, 40], ui: [28, 30, 48] };
    var face = id === 'newsreader' ? faces[0][0] : null, original = face ? face.variationSettings : '', r, widths, min, max;
    Object.keys(roles).forEach(function (role) {
      result.roles[role] = {};
      // Canvas has no optical-size property. Set this face's default only while measuring;
      // CSS specifies each rendered role explicitly, and the descriptor is restored below.
      roles[role].forEach(function (size) {
        r = fontRole(id, role, size);
        if (face) face.variationSettings = r.opsz ? '"opsz" ' + r.opsz : original;
        measureContext.font = r.weight + ' ' + size + 'px "' + r.family + '"';
        var m = measureContext.measureText('H'), d = measureContext.measureText('gjpqy');
        result.roles[role][size] = { cap: m.actualBoundingBoxAscent || size * .72, ascent: m.fontBoundingBoxAscent || size * 1.066, descent: m.fontBoundingBoxDescent || size * .3, lower: d.actualBoundingBoxDescent || size * .255 };
      });
    });
    if (face) face.variationSettings = original;
    r = fontRole(id, 'clock');
    measureSpan.style.font = r.weight + ' 48px/64px "' + r.family + '"';
    measureSpan.style.letterSpacing = '0'; measureSpan.style.fontVariantNumeric = 'tabular-nums';
    measureSpan.style.fontVariationSettings = r.opsz ? '"opsz" ' + r.opsz : 'normal';
    widths = '0123456789'.split('').map(function (n) { measureSpan.textContent = n; return measureSpan.getBoundingClientRect().width; });
    min = Math.min.apply(Math, widths); max = Math.max.apply(Math, widths);
    result.digits = widths; result.digitCell = max - min > .02 ? max : 0;
    return result;
  }
  function fontChoices() {
    LOOK_VALUES.font = Object.keys(FONTS).filter(function (id) { return id === 'manrope' || PRIVATE_FONTS.indexOf(id) >= 0 && !unavailableFonts[id]; });
  }
  function retryFontFaces(id) {
    // A rejected CSS FontFace cannot load again. Recreate only that failed family's
    // rules; the displayed family's faces and the rest of the stylesheet stay intact.
    Array.prototype.forEach.call(document.styleSheets, function (sheet) {
      var rules, i, rule, family, css;
      try { rules = sheet.cssRules; } catch (e) { return; }
      if (!rules) return;
      for (i = 0; i < rules.length; i++) {
        rule = rules[i];
        if (rule.type !== 5) continue;
        family = rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
        if (family !== FONTS[id].family) continue;
        css = rule.cssText; sheet.deleteRule(i); sheet.insertRule(css, i);
      }
    });
  }
  function loadFont(id, done) {
    var f = FONTS[id], weights = [f.display], timer, ended = false;
    if (fontMetrics[id]) { done(true); return; }
    if (!document.fonts || !document.fonts.load) { if (id === 'manrope') { fontMetrics.manrope = measureFace('manrope', []); fontsReady = true; done(true); } else done(false, 'unsupported'); return; }
    if (unavailableFonts[id]) retryFontFaces(id);
    if (id !== 'newsreader' && weights.indexOf(f.ui) < 0) weights.push(f.ui);
    function finish(ok, reason, faces) {
      if (ended) return;
      ended = true; clearTimeout(timer);
      if (ok) {
        fontMetrics[id] = measureFace(id, faces); delete unavailableFonts[id];
        if (id === 'manrope') fontsReady = true;
      } else if (reason !== 'timeout') unavailableFonts[id] = true;
      fontChoices(); done(ok, reason);
    }
    timer = setTimeout(function () { finish(false, 'timeout'); }, 3000);
    Promise.all(weights.map(function (weight) { return document.fonts.load(weight + ' 88px "' + f.family + '"'); })).then(function (faces) {
      finish(faces.every(function (list) { return list.length > 0 && list.every(function (face) { return face.status === 'loaded'; }); }), 'load', faces);
    }, function () { finish(false, 'load'); });
  }
  var baselineRecovery = false;
  function ensureFont(id, done) {
    loadFont('manrope', function (ok, reason) {
      if (!ok && id === 'manrope') {
        // The local fallback keeps Home usable if the baseline face is slow or missing.
        fontMetrics.manrope = measureFace('manrope', []); fontMetrics.manrope.fallback = true; fontsReady = true;
        done(true, reason);
        if (!baselineRecovery && document.fonts && document.fonts.ready) {
          baselineRecovery = true;
          document.fonts.ready.then(function () {
            delete fontMetrics.manrope; delete unavailableFonts.manrope;
            loadFont('manrope', function (loaded) {
              if (!loaded) { fontMetrics.manrope = measureFace('manrope', []); fontMetrics.manrope.fallback = true; fontsReady = true; }
              render();
            });
          });
        }
        return;
      }
      if (!ok || id === 'manrope') done(ok, reason); else loadFont(id, done);
    });
  }
  function fontShift(role, size) {
    var id = homeFont(), base = fontMetrics.manrope, metrics = fontMetrics[id], a, b;
    if (id === 'manrope' || !base || !metrics) return 0;
    a = base.roles[role][size]; b = metrics.roles[role][size];
    return (a.ascent - a.descent - a.cap - b.ascent + b.descent + b.cap) / 2;
  }
  function textWidth(text, size, weight, spacing, role) {
    var id = homeFont(), r = fontRole(id, role || 'ui', size), key, width;
    if (id !== 'manrope') { weight = r.weight; spacing = role === 'display' ? -size * .01 : 0; }
    key = [id, role || 'ui', text, size, weight, spacing].join('|');
    if (widthCache.hasOwnProperty(key)) return widthCache[key];
    if (r.opsz) {
      measureSpan.style.font = weight + ' ' + size + 'px "' + r.family + '"';
      measureSpan.style.fontVariationSettings = '"opsz" ' + r.opsz;
      measureSpan.style.fontVariantNumeric = 'normal'; measureSpan.style.letterSpacing = '0'; measureSpan.textContent = text;
      width = measureSpan.getBoundingClientRect().width;
    } else {
      measureContext.font = (weight || 500) + ' ' + size + 'px "' + r.family + '", Arial, sans-serif';
      width = measureContext.measureText(text).width;
    }
    width += Math.max(0, text.length - 1) * (spacing || 0);
    // Do not retain fallback measurements made before the baseline font is ready.
    if (fontMetrics[id]) widthCache[key] = width;
    return width;
  }
  function textScale() { return TEXT_SCALE[S.c.size] || 1; }
  /* A label keeps its fixed line box centred while text size scales it. Font metrics are measured
     at the design sizes, so the font shift is taken there and scaled. */
  function scaledLine(top, lineHeight, shift, k) { return 'top:' + px(top + shift * k - lineHeight * (k - 1) / 2) + ';line-height:' + px(lineHeight * k); }
  function dockLabelBase(id) { var k = textScale(); return S.c.apps === 'text' ? (textWidth(app(id).name, 40 * k, 600, -.8, 'primary') > 264 ? 34 : 40) : textWidth(app(id).name, 36 * k, 500, -.8, 'primary') > 280 ? 32 : 36; }
  function dockLabelSize(id) { return dockLabelBase(id) * textScale(); }
  function reducedDockLabel(id) { return S.c.apps !== 'icons' && dockLabelBase(id) === (S.c.apps === 'text' ? 34 : 32); }
  function photoLabel(id) {
    var text = app(id).name, k = textScale(), base = 88, limit = 992, lineHeight = 104, width = textWidth(text, base * k, 600, -1.8, 'display'), top;
    if (width > limit) { base = 76; width = textWidth(text, base * k, 600, -1.8, 'display'); }
    top = base === 76 ? 10.36 : 9.68;
    return { size: base * k, reduced: base === 76, top: top + fontShift('display', base) * k - lineHeight * (k - 1) / 2, lineHeight: lineHeight * k, width: Math.min(limit, width), ellipsis: width > limit };
  }
  function listPlateWidth(id) {
    if (S.c.apps === 'icons') return 144;
    var text = S.c.apps === 'text';
    return clamp(Math.ceil(photoLabel(id).width + (text ? 84 : 184)), text ? 280 : 360, text ? 1076 : 1176);
  }

  /* Keyed children: elements persist by key so transforms animate instead of re-creating.
     Children are absolutely positioned, so DOM order never needs to change. */
  function keyed(parent, items, update) {
    var map = parent._k || (parent._k = {}), seen = {}, i, it, el, isNew, k;
    for (i = 0; i < items.length; i++) {
      it = items[i]; el = map[it.key]; isNew = !el;
      if (isNew) { el = document.createElement('div'); map[it.key] = el; }
      update(el, it, i);
      if (isNew) parent.appendChild(el);
      seen[it.key] = 1;
    }
    for (k in map) if (map.hasOwnProperty(k) && !seen[k]) { if (map[k].parentNode === parent) parent.removeChild(map[k]); delete map[k]; }
  }
  function setContent(el, sig, html) {
    sig += '|' + catalog.revision;
    if (el._sig === sig) return;
    el._sig = sig; el.innerHTML = html;
    Array.prototype.forEach.call(el.querySelectorAll('[data-native-icon]'), function (img) {
      function ready() { img.parentNode.classList.add('has-native-icon'); }
      function failed() { img.style.display = 'none'; img.parentNode.classList.remove('has-native-icon'); }
      img.onload = ready; img.onerror = failed;
      if (img.complete) { if (img.naturalWidth) ready(); else failed(); }
    });
  }
  function setHTML(el, html) { if (el._html !== html) { el._html = html; el.innerHTML = html; } }
  function attrs(el, z, i, action) { el.setAttribute('data-z', z); el.setAttribute('data-i', String(i)); el.setAttribute('data-action', action); }

  /* ---------- Saved preferences ---------- */
  function safeId(id) { return typeof id === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{0,160}$/.test(id) && ['constructor', 'prototype', '__proto__'].indexOf(id) < 0; }
  function safeIcon(path) { return typeof path === 'string' && path.length < 2048 && /^(?:\/[^\/]|file:\/\/\/|wgt-package:\/\/\/)/.test(path) ? path : ''; }
  function load() {
    var saved;
    try {
      saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) return saved;
    } catch (e) { storageOk = false; }
    return null;
  }
  function clean(saved) {
    var s = saved && typeof saved === 'object' ? saved : {}, modern = s.look && typeof s.look === 'object' ? s.look : s;
    var legacyList = s.theme === 'list', h = [], recent = [], records = Array.isArray(s.appRecords) ? s.appRecords : [];
    records.slice(0, 256).forEach(function (a) {
      if (!a || !safeId(a.id) || !safeId(a.appId) || typeof a.name !== 'string' || !a.name.trim() || app(a.id)) return;
      if (a.input) { if (safeInput(a.input) && DEVICE.inputs) APPS.push({ id: a.id, appId: a.id, name: a.name.slice(0, 160), input: a.input, brand: '', mark: false, icon: '' }); return; }
      // A mark added since the app was saved applies straight away, before the catalogue is read.
      var brand = brandOf(a.appId) || a.brand;
      APPS.push({ id: a.id, appId: a.appId, name: a.name.slice(0, 160), brand: EXTRA_MARKS.indexOf(brand) >= 0 ? brand : '', mark: EXTRA_MARKS.indexOf(brand) >= 0, icon: safeIcon(a.icon) });
    });
    (Array.isArray(s.home) ? s.home : Array.isArray(s.dock) ? s.dock : []).forEach(function (id) {
      if (!safeId(id) || h.indexOf(id) >= 0 || h.length >= CAP) return;
      if (!app(id) && id.indexOf('.') > 0) APPS.push({ id: id, appId: id, name: id.split('.').pop(), brand: brandOf(id), mark: !!brandOf(id) });
      if (app(id)) h.push(id);
    });
    if (!h.length) h = PRIMARY.slice();
    var used = {}, city = DEVICE.cities ? cleanCity(s.city) : null;
    if (s.used && typeof s.used === 'object') Object.keys(s.used).slice(0, 64).forEach(function (id) { if (safeId(id) && app(id) && typeof s.used[id] === 'number' && isFinite(s.used[id])) used[id] = s.used[id]; });
    (Array.isArray(s.recent) ? s.recent : []).forEach(function (id) { if (safeId(id) && app(id) && h.indexOf(id) < 0 && recent.indexOf(id) < 0 && recent.length < 5) recent.push(id); });
    return {
      bg: pick(modern.bg, LOOK_VALUES.bg, legacyList ? 'dark' : 'photo'), layout: pick(modern.layout, LOOK_VALUES.layout, legacyList ? 'list' : 'dock'),
      apps: pick(modern.apps, LOOK_VALUES.apps, legacyList ? 'text' : 'both'), controls: pick(modern.controls, LOOK_VALUES.controls, 'both'),
      focus: pick(modern.focus, LOOK_VALUES.focus, legacyList ? 'type' : 'glass'), material: pick(modern.material, LOOK_VALUES.material, 'soft'),
      font: pick(modern.font, LOOK_VALUES.font, 'manrope'), wall: wall(modern.wall || s.wallpaper) ? modern.wall || s.wallpaper : WALLS[0].id,
      size: pick(modern.size, LOOK_VALUES.size, 'medium'), weather: pick(modern.weather, LOOK_VALUES.weather, 'on'), units: pick(modern.units, LOOK_VALUES.units, 'c'), photos: pick(modern.photos, LOOK_VALUES.photos, 'builtin'), appearance: pick(modern.appearance, LOOK_VALUES.appearance, 'auto'),
      clock: pick(modern.clock, LOOK_VALUES.clock, '12'), date: pick(modern.date, LOOK_VALUES.date, 'off'), order: pick(modern.order, LOOK_VALUES.order, 'manual'), idle: pick(modern.idle, LOOK_VALUES.idle, 'off'), place: pick(modern.place, city ? LOOK_VALUES.place : ['address', 'zone'], 'address'),
      used: used, city: city,
      home: h, recent: recent, lastApp: h.indexOf(s.lastApp) >= 0 ? s.lastApp : h[0],
      mode: pick(s.mode, MODES.map(function (m) { return m.id; }), 'fixed')
    };
  }
  function serialise(c) {
    var out = {}, id;
    Object.keys(c).forEach(function (key) { out[key] = c[key]; });
    out.version = 2; out.look = lookOf(c); out.dock = c.home.slice(); out.wallpaper = c.wall;
    out.theme = c.layout === 'list' ? 'list' : 'shore';
    out.appRecords = [];
    c.home.concat(c.recent).forEach(function (key) {
      var a = app(key);
      // Default apps too: on Android they depend on what the TV reports at start, so a record keeps one
      // that is briefly missing (mid-update, say) on Home instead of dropping it.
      if (a && a.appId && !out.appRecords.some(function (r) { return r.id === key; })) out.appRecords.push({ id: a.id, appId: a.appId, name: a.name, brand: a.brand || (a.mark ? a.id : ''), icon: a.icon || '', input: a.input || '' });
    });
    return out;
  }
  function initialise() {
    var saved = load(), initial; S.c = clean(saved); initial = next(S.c.home.slice(), S.c.recent.slice());
    S.stack = [{ id: 'home', f: { zone: 'apps', u: 0 } }];
    S.sel = S.c.lastApp; S.selIdx = homeList().indexOf(S.sel);
    // Google ambient chosen while its photos were still on the way: start on one now that they are here.
    // Google photos are streamed after start (see the end of this file); until then, one already on the TV.
    if (initial.photos === 'google' && DEVICE.ambient) { if (!isGoogle(wall(initial.wall)) && WALLS.some(isGoogle)) initial.wall = WALLS.filter(isGoogle)[0].id; }
    else if (saved && initial.mode === 'open') initial.wall = nextWall(initial);
    // Keep the old schema keys alongside the builder values for in-place updates.
    try { localStorage.setItem(KEY, JSON.stringify(serialise(initial))); S.c = initial; storageOk = true; } catch (e) { storageOk = false; }
  }
  function clearSession() { S.undo = []; S.removedAt = {}; S.note = null; S.err = null; }
  function begin() { S.note = null; }
  function next(home, recent) { var c = lookOf(S.c); c.home = home; c.recent = recent; c.lastApp = S.c.lastApp; c.mode = S.c.mode; c.used = S.c.used; c.city = S.c.city; return c; }
  function snap() { return { home: S.c.home.slice(), recent: S.c.recent.slice() }; }
  function pushRecent(list, id) { return [id].concat(without(list, id)).slice(0, 5); }
  function write(c, label) {
    try { localStorage.setItem(KEY, JSON.stringify(serialise(c))); }
    catch (e) { storageOk = false; S.failed++; S.err = label; log('Not saved: ' + label); return false; }
    if (c.wall !== S.c.wall || c.mode !== S.c.mode) resetRotation();
    storageOk = true; S.c = c; S.writes++; S.err = null; log('Saved: ' + label);
    return true;
  }

  function ensureSel() {
    var h = homeList(), i;
    if (!h.length) { S.sel = null; return -1; }
    i = h.indexOf(S.sel);
    if (i < 0) { i = clamp(S.selIdx, 0, h.length - 1); S.sel = h[i]; }
    S.selIdx = i;
    return i;
  }
  function setSel(id) { S.sel = id; S.selIdx = homeList().indexOf(id); }

  /* Membership and order operations for the Home editor. */
  function homeRemove(id) {
    var a = app(id), i = S.c.home.indexOf(id), before = snap(), h;
    if (i < 0) return false;
    if (S.c.home.length <= 1) { S.note = LAST; return false; }
    h = S.c.home.slice(); h.splice(i, 1);
    if (!write(next(h, pushRecent(S.c.recent, id)), 'Remove ' + a.name + ' from Home')) return false;
    S.removedAt[id] = i;
    S.undo.push({ label: 'Remove ' + a.name, snap: before });
    return true;
  }
  function homeAdd(id) {
    var a = app(id), before = snap(), h = S.c.home.slice(), at;
    if (h.length >= CAP) { S.note = FULL; return false; }
    at = S.removedAt.hasOwnProperty(id) ? Math.min(S.removedAt[id], h.length) : h.length;
    h.splice(at, 0, id);
    if (!write(next(h, without(S.c.recent, id)), 'Add ' + a.name + ' to Home')) return false;
    S.undo.push({ label: 'Add ' + a.name, snap: before });
    return true;
  }
  function homeMove(order, id, before) {
    var a = app(id);
    if (!write(next(order, S.c.recent.slice()), 'Move ' + a.name)) return false;
    S.undo.push({ label: 'Move ' + a.name, snap: before });
    return true;
  }
  function undoLast() {
    var u = S.undo[S.undo.length - 1];
    if (!u) { S.note = 'Nothing to undo'; return false; }
    if (!write(next(u.snap.home.slice(), u.snap.recent.slice()), 'Undo ' + u.label)) return false;
    S.undo.pop();
    S.note = 'Undone: ' + u.label + '.';
    return true;
  }
  function undoLabel() { var u = S.undo[S.undo.length - 1]; return u ? u.label : ''; }
  function undoCaption() { var label = undoLabel(); return label ? 'Undo ' + label.charAt(0).toLowerCase() + label.slice(1) : 'Nothing to undo'; }
  function editStatus(hint, move) {
    if (S.err) return '<span class="warn error-chip">Couldn’t save. Nothing changed.</span>';
    if (S.note === FULL || S.note === LAST) return '<span class="warn">' + esc(S.note) + '</span>';
    if (hint === FULL || hint === LAST) return '<span class="warn">' + esc(hint) + '</span>';
    return esc(move || hint || S.note || '');
  }

  var busy = false, busyTimer = 0;
  function release() { busy = false; clearTimeout(busyTimer); S.press = null; }
  function message(title, line, note) {
    push({ id: 'message', msg: 'error', content: { title: title, line: line, note: note || '', actions: [['back', 'Back']] }, f: { b: 0 } });
  }
  function perform(title, run) {
    if (busy) return;
    busy = true; busyTimer = setTimeout(release, 10000);
    run(function (err) {
      release();
      if (err) message(title, err.message || 'The TV could not open this screen.', err.detail || '');
      render(); syncRotation();
    });
  }
  function launch(id) {
    var a = app(id), c;
    if (!a || busy) return;
    if (onHome(id)) {
      // When each Home app was last opened, for the Recently used order. Apps no longer kept are dropped.
      c = next(S.c.home.slice(), S.c.recent.slice()); c.lastApp = id; c.used = {};
      c.home.concat(c.recent).forEach(function (key) { if (S.c.used[key]) c.used[key] = S.c.used[key]; });
      c.used[id] = Date.now(); write(c, 'Last app');
    }
    S.press = id;
    perform(a.name, function (done) { if (a.input) DEVICE.openInput(a.input, done); else FoyerDevice.launchApp(a.appId, done); });
  }
  function refreshCatalog() {
    var request, oldFocus;
    if (catalog.loading) return;
    request = ++catalog.request; catalog.loading = true; catalog.error = null;
    FoyerDevice.apps(function (err, entries) {
      if (request !== catalog.request) return;
      // The TV's inputs join the apps, so one can be put on Home. A TV that reports none still lists its apps.
      if (!err && DEVICE.inputs) DEVICE.inputs(function (inputError, inputs) { if (request === catalog.request) filled(null, entries, inputError ? [] : inputs); });
      else filled(err, entries, []);
    });
    function filled(err, entries, inputs) {
      catalog.loading = false;
      if (err) { catalog.error = err.message || 'Could not read installed apps.'; if (!catalog.loaded) ALPHA = []; render(); return; }
      oldFocus = top().id === 'apps' ? ALPHA[top().f.i] : null;
      ALPHA = [];
      entries.forEach(function (entry) {
        // A default app restored from its record keeps its short ID when it is found again.
        var known = entry.brand && app(entry.brand), id = PRIMARY.indexOf(entry.brand) >= 0 || (known && known.appId === entry.appId) ? entry.brand : entry.appId, a;
        if (!safeId(id) || !safeId(entry.appId) || ALPHA.indexOf(id) >= 0) return;
        a = app(id);
        if (!a) { a = { id: id }; APPS.push(a); }
        a.appId = entry.appId; a.brand = entry.brand || ''; a.mark = !!entry.brand;
        a.icon = safeIcon(entry.icon);
        a.name = PRIMARY.indexOf(id) >= 0 ? PRIMARY_APPS[PRIMARY.indexOf(id)].name : String(entry.name).slice(0, 160);
        ALPHA.push(id);
      });
      inputs.forEach(function (input) {
        var raw = input && safeInput(input.id), id = raw && inputAppId(raw), a, n = 1;
        if (!raw || typeof input.name !== 'string' || !input.name.trim()) return;
        // An input already known keeps its app ID. Two inputs whose IDs reduce to the same safe form get a number.
        a = APPS.filter(function (x) { return x.input === raw; })[0];
        if (a) id = a.id;
        else while (app(id) && n < 20) id = inputAppId(raw) + '.' + (++n);
        if (ALPHA.indexOf(id) >= 0 || app(id) && app(id).input !== raw) return;
        a = app(id);
        if (!a) { a = { id: id }; APPS.push(a); }
        a.appId = id; a.input = raw; a.name = input.name.slice(0, 160); a.brand = ''; a.mark = false; a.icon = '';
        ALPHA.push(id);
      });
      ALPHA.sort(function (a, b) { return app(a).name.toLowerCase().localeCompare(app(b).name.toLowerCase()); });
      catalog.loaded = true; catalog.error = null; catalog.revision++;
      if (top().id === 'apps' && oldFocus && ALPHA.indexOf(oldFocus) >= 0) top().f.i = ALPHA.indexOf(oldFocus);
      norm(); render();
    }
  }

  /* ---------- Navigation targets ---------- */
  function utils() { return ['art', 'apps', 'settings']; }
  /* prev/next run along the apps; out goes to the controls, inn comes back (or to a per-app action). */
  function axes() {
    var v = S.c.layout === 'list';
    return { prev: v ? 'up' : 'left', next: v ? 'down' : 'right', out: v ? 'right' : 'up', inn: v ? 'left' : 'down' };
  }
  function utilAction(u) {
    if (u === 'art' && DEVICE.inputs) openInputs();
    else if (u === 'art') perform('Art Mode', FoyerDevice.art);
    else if (u === 'apps') openApps();
    else openSettings();
  }
  /* Inputs reuse the message sheet: one action per input, in the TV's order. */
  function openInputs() {
    perform(UTIL.art[0], function (done) {
      DEVICE.inputs(function (err, list) {
        if (!err && !list.length) err = { message: 'This TV reported no inputs.' };
        if (!err) push({ id: 'message', msg: 'inputs', f: { b: 0 }, content: { title: UTIL.art[0], line: 'Switch the TV to another input.', note: '',
          inputs: list, actions: list.map(function (input, i) { return ['input.' + i, input.name]; }) } });
        done(err);
      });
    });
  }
  function openInput(input) {
    if (input) perform(input.name, function (done) { DEVICE.openInput(input.id, done); });
  }
  function addAppsRoute() { openEditor('home'); }
  function openSettings() { push({ id: 'settings', f: { id: S.settingsFocus } }); }
  function openAppearance(group) {
    var axis = { background: 'bg', layout: 'layout', typography: 'font', focus: 'focus', weather: 'weather', clock: 'clock' }[group];
    var action = S.detailFocus[group] || (axis ? 'choice.' + axis + '.' + S.c[axis] : group === 'rotation' ? 'rotation.' + S.c.mode : group === 'photos' ? 'choice.photos.' + S.c.photos : group === 'about' ? 'about.whatsnew' : 'samsung.home');
    push({ id: 'appearance', group: group, f: { action: action } });
  }
  function openMessage(key) { push({ id: 'message', msg: key, f: { b: 0 } }); }
  function openApps() {
    var e = { id: 'apps', mode: 'browse', top: 0, f: { zone: 'grid', i: Math.max(0, ALPHA.indexOf(S.appsFocus)), h: 0 } };
    push(e); refreshCatalog(); return e;
  }
  function openEditor(origin) {
    var i = (ensureSel(), S.c.home.indexOf(S.sel)); // The editor lists the arranged order, whatever Home shows.
    clearSession();
    refreshCatalog();
    push({ id: 'editor', origin: origin, lifted: null, top: 0, homeTop: 0, otherReturn: { id: otherList()[0] || null, index: 0, top: 0 }, f: { zone: S.c.home.length ? 'home' : 'other', i: Math.max(0, i), part: 'name', h: 1, j: 0 } });
  }
  function openWallpaper() {
    var walls = gallery(), i = Math.max(0, walls.indexOf(wall(S.c.wall)));
    S.err = null; S.wallError = null;
    push({ id: 'wallpaper', walls: walls, i: i, top: clamp(i - 2, 0, Math.max(0, walls.length - WALL_VISIBLE)), f: { zone: 'photo' },
      previewTimer: 0, previewDue: null, applyPending: null, failedId: null, failedApply: false, retryBundle: null });
  }
  function isSettingsDetail(t) { return t.id === 'appearance' || t.id === 'wallpaper' || t.id === 'reader'; }
  function parentName(t) { return t.group === 'rotation' || t.group === 'photos' ? 'Background' : 'Settings'; }
  // About's pages: a document (whatsnew, privacy) to scroll, or a link shown as a QR code.
  function openReader(page) { push({ id: 'reader', page: page, scroll: 0, f: { zone: readerLink(page) ? 'back' : 'text' } }); }
  function readerLink(page) { return ABOUT && ABOUT.links.filter(function (link) { return link.id === page; })[0] || null; }

  var V = {};

  /* ---------- Home (browse) ---------- */
  V.home = {
    key: function (t, k) {
      var f = t.f, h = homeList(), U = utils(), x = axes(), i = ensureSel();
      if (t.lift) { liftKey(t, k, x); return; }
      if (S.c.layout === 'list') { listHomeKey(t, k, i, U); return; }
      if (f.zone === 'util') {
        f.u = clamp(f.u, 0, U.length - 1);
        if (k === x.prev && f.u > 0) f.u--;
        else if (k === x.next && f.u < U.length - 1) f.u++;
        else if (k === x.inn || k === 'back') f.zone = 'apps';
        else if (k === 'ok') { S.lastUtil = f.u; utilAction(U[f.u]); return; }
        S.lastUtil = f.u;
        return;
      }
      f.zone = 'apps';
      if (k === x.out) { f.zone = 'util'; f.u = clamp(S.lastUtil, 0, U.length - 1); }
      else if (k === 'back') openMessage('leave');
      else if (!h.length) { if (k === 'ok') addAppsRoute(); }
      else if (k === x.prev && i > 0) setSel(h[i - 1]);
      else if (k === x.next && i < h.length - 1) setSel(h[i + 1]);
      else if (k === 'ok') launch(S.sel);
    },
    point: function (t, z, i) {
      if (t.lift) return;
      if (z === 'util') { t.f.zone = 'util'; t.f.u = i; S.lastUtil = i; }
      else if (z === 'app') { t.f.zone = 'apps'; setSel(homeList()[i]); }
      else if (z === 'empty') t.f.zone = 'apps';
      else return;
      this.key(t, 'ok');
    }
  };
  /* Holding OK on a Home app picks it up where it is: move it along the row, place it, or take it off Home. */
  function canLift() { var t = top(); return t.id === 'home' && !t.lift && !S.idle && !busy && t.f.zone !== 'util' && S.c.home.length > 0; }
  function liftStart() {
    var t = top();
    if (!canLift()) return false;
    ensureSel(); t.f.zone = 'apps'; S.note = null; S.err = null;
    t.lift = { id: S.sel, order: S.c.home.slice(), fixed: S.c.order === 'recent' };
    return true;
  }
  function liftKey(t, k, x) {
    var L = t.lift, i = L.order.indexOf(L.id), d = k === x.prev ? -1 : k === x.next ? 1 : 0, c;
    S.note = null;
    if (k === 'back') { t.lift = null; S.err = null; }
    else if (d && !L.fixed) { if (i + d >= 0 && i + d < L.order.length) { L.order[i] = L.order[i + d]; L.order[i + d] = L.id; S.err = null; } }
    else if (k === 'ok') {
      if (!same(L.order, S.c.home)) { c = next(L.order.slice(), S.c.recent.slice()); if (!write(c, 'Move ' + app(L.id).name)) return; }
      t.lift = null;
    } else if (k === x.out) {
      if (!homeRemove(L.id)) return;
      t.lift = null; S.undo = []; S.removedAt = {};
    }
    if (!t.lift) ensureSel();
  }
  /* What each button does while an app is held, drawn as remote keys: a line of keys, with a line above
     it when something needs saying. */
  function liftBarHtml(t) {
    var list = S.c.layout === 'list', L = t.lift, note = '', keys = '';
    function key(inner, label) { return '<span class="lift-key"><span class="remote-key">' + inner + '</span><span>' + label + '</span></span>'; }
    if (S.err) { note = 'Couldn’t save.'; keys = key('OK', 'Try again'); }
    else if (S.note === LAST) note = LAST;
    else {
      // In Recently used order say why Move is missing, and where to change it.
      if (L.fixed) note = 'To move apps, choose As arranged in Settings → Layout';
      else keys = key(list ? icon('up') + icon('down') : icon('left') + icon('right'), 'Move') + key('OK', 'Place');
      keys += key(icon(list ? 'right' : 'up'), 'Remove');
    }
    return (note ? '<span class="lift-note">' + note + '</span>' : '') + '<span class="lift-keys">' + keys + key('Back', 'Cancel') + '</span>';
  }
  /* Dock: centred above the dock. List: on the right, under the clock; or just above the Home controls, or
     between the two, when an app name on those rows reaches that far. rows: each visible row's top and right edge. */
  function renderLiftBar(hs, dockTop, rows) {
    var w, h, x, y, sr, scale, spots, i;
    if (!hs.lift) { liftBar.className = 'lift-bar'; return; }
    setHTML(liftBar, liftBarHtml(top()));
    liftBar.className = 'lift-bar is-on';
    w = liftBar.offsetWidth; h = liftBar.offsetHeight;
    if (dockTop !== null) { x = 960 - w / 2; y = dockTop - 24 - h; }
    else {
      sr = sceneEl.getBoundingClientRect(); scale = sr.width / 1920 || 1;
      x = 1780 - w;
      spots = [(caption.getBoundingClientRect().bottom - sr.top) / scale + 20, (utilsEl.getBoundingClientRect().top - sr.top) / scale - 24 - h];
      spots.push((spots[0] + spots[1]) / 2);
      y = spots[0];
      for (i = 0; i < spots.length; i++) if (!rows.some(function (r) { return r.right + 24 > x && r.top < spots[i] + h && r.top + 134 > spots[i]; })) { y = spots[i]; break; }
    }
    liftBar.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
  }
  function listHomeKey(t, k, i, U) {
    var f = t.f, h = homeList();
    if (f.zone === 'util') {
      f.u = clamp(f.u, 0, U.length - 1);
      if (k === 'up' && f.u > 0) f.u--;
      else if (k === 'down' && f.u < U.length - 1) f.u++;
      else if (k === 'left' || k === 'back') f.zone = 'apps';
      else if (k === 'ok') { S.lastUtil = f.u; utilAction(U[f.u]); return; }
      S.lastUtil = f.u;
      return;
    }
    f.zone = 'apps';
    if (k === 'up' && i > 0) setSel(h[i - 1]);
    else if (k === 'right') { f.zone = 'util'; f.u = clamp(S.lastUtil, 0, U.length - 1); }
    else if (k === 'down' && i < h.length - 1) setSel(h[i + 1]);
    else if (k === 'back') openMessage('leave');
    else if (k === 'ok') { if (h.length) launch(S.sel); else addAppsRoute(); }
  }

  /* ---------- Wallpaper child: focus previews, activation applies ---------- */
  function cancelWallpaperTimer(t) {
    clearTimeout(t.previewTimer); t.previewTimer = 0; t.previewDue = null;
  }
  function failWallpaper(t, id, apply, bundle) {
    t.applyPending = null; t.failedId = id; t.failedApply = apply; t.retryBundle = bundle || null;
    restoreLook();
    if (!bundle) S.wallError = id;
  }
  function applyWallpaper(t, prepared) {
    var w = t.walls[t.i], c, bundle = prepared || S.previewBundle;
    if (!prepared && (S.wallPending || t.previewDue || S.wallShown !== w.id || S.wallError)) {
      t.applyPending = w.id;
      if (t.previewDue || S.wallPending !== w.id) { cancelWallpaperTimer(t); loadWallpaperPreview(t); }
      return;
    }
    t.applyPending = null;
    if (w.id === S.c.wall) { S.err = null; t.failedId = null; t.failedApply = false; t.retryBundle = null; return; }
    if (!bundle || bundle.key !== bundleKey({ wall: w.id, material: S.c.material })) { t.applyPending = w.id; loadWallpaperPreview(t); return; }
    c = next(S.c.home.slice(), S.c.recent.slice()); c.wall = w.id;
    if (!write(c, 'Wallpaper ' + w.name)) { failWallpaper(t, w.id, true, bundle); return; }
    installBundle(bundle, c); committedBundle = bundle; S.previewBundle = null;
    t.failedId = null; t.failedApply = false; t.retryBundle = null;
  }
  function loadWallpaperPreview(t) {
    var id = t.walls[t.i].id;
    cancelWallpaperTimer(t);
    showWall(id, function (ok) {
      if (top() !== t || t.walls[t.i].id !== id) return;
      if (!ok) failWallpaper(t, id, t.applyPending === id, null);
      else if (t.applyPending === id) applyWallpaper(t);
      render(); syncRotation();
    });
  }
  function previewWallpaper(t, index, apply, immediate) {
    var id, target;
    cancelWallpaperTimer(t); cancelLook();
    t.i = index; t.f.zone = 'photo'; id = t.walls[index].id;
    t.applyPending = apply ? id : null; t.failedId = null; t.failedApply = false; t.retryBundle = null;
    S.err = null; S.wallError = null;
    if (id === S.c.wall && committedBundle) {
      installBundle(committedBundle, S.c, true); S.previewBundle = null;
      if (apply) applyWallpaper(t);
      return;
    }
    if (S.wallShown === id && S.previewBundle && S.previewBundle.key === bundleKey({ wall: id, material: S.c.material })) {
      if (apply) applyWallpaper(t);
      return;
    }
    if (apply || immediate) { loadWallpaperPreview(t); return; }
    target = lookOf(S.c); target.wall = id;
    S.pending = { patch: { wall: id }, target: target, row: 'bg', preview: true, transient: false, deferred: true };
    t.previewDue = id;
    t.previewTimer = setTimeout(function () { if (top() === t && t.walls[t.i].id === id) loadWallpaperPreview(t); }, WALL_DELAY);
  }
  function retryWallpaper(t) {
    var apply = t.failedApply, bundle = t.retryBundle;
    t.f.zone = 'photo';
    if (bundle && apply) applyWallpaper(t, bundle);
    else previewWallpaper(t, t.i, apply, true);
  }
  function closeWallpaper(t) {
    cancelWallpaperTimer(t); t.applyPending = null; S.err = null; pop(); restoreLook();
    if (top().id === 'appearance' && top().group === 'background') detailFocus(top(), { action: 'background.wallpaper' }, 0);
  }
  V.wallpaper = {
    norm: function (t) {
      t.i = clamp(t.i, 0, t.walls.length - 1);
      if (t.f.zone === 'retry' && !t.failedId) t.f.zone = 'photo';
      if (t.i < t.top) t.top = t.i;
      if (t.i >= t.top + WALL_VISIBLE) t.top = t.i - WALL_VISIBLE + 1;
      t.top = clamp(t.top, 0, Math.max(0, t.walls.length - WALL_VISIBLE));
    },
    key: function (t, k) {
      if (k === 'back') { closeWallpaper(t); return; }
      if (t.f.zone === 'back') {
        if (k === 'ok') closeWallpaper(t);
        else if (k === 'down' || k === 'right') t.f.zone = 'photo';
        return;
      }
      if (t.f.zone === 'retry') {
        if (k === 'ok') retryWallpaper(t);
        else if (k === 'up' || k === 'left') t.f.zone = 'photo';
        return;
      }
      if (k === 'left' || k === 'up' && t.i === 0) { t.f.zone = 'back'; t.applyPending = null; }
      else if (k === 'up' && t.i > 0) previewWallpaper(t, t.i - 1, false);
      else if (k === 'down' && t.i < t.walls.length - 1) previewWallpaper(t, t.i + 1, false);
      else if ((k === 'right' || k === 'down') && t.failedId) t.f.zone = 'retry';
      else if (k === 'ok') { if (t.retryBundle) applyWallpaper(t, t.retryBundle); else applyWallpaper(t); }
    },
    point: function (t, z, i) {
      if (z === 'wall-back') closeWallpaper(t);
      else if (z === 'wall-retry') retryWallpaper(t);
      else if (z === 'wall-choice' && i >= 0 && i < t.walls.length) {
        if (i === t.i) { t.f.zone = 'photo'; this.key(t, 'ok'); }
        else previewWallpaper(t, i, true);
      }
    }
  };

  /* ---------- Installed apps ---------- */
  function appsItems() { return catalog.error ? [] : ALPHA; }
  function appsHead() { return catalog.error ? [['retry', 'Try again', '', '']] : [['editor', 'Apps on Home', '', 'home']]; }
  V.apps = {
    sheet: true,
    norm: function (t) {
      var n = appsItems().length;
      t.f.i = clamp(t.f.i, 0, Math.max(0, n - 1));
      if (!n) t.f.zone = 'head';
    },
    key: function (t, k) {
      var f = t.f, items = appsItems(), n = items.length, col = f.i % COLS, row = Math.floor(f.i / COLS);
      if (k === 'back') { pop(); return; }
      if (f.zone === 'head') {
        if (k === 'down' && n) f.zone = 'grid';
        else if (k === 'ok') { if (catalog.error) refreshCatalog(); else openEditor('apps'); }
        return;
      }
      if (k === 'left' && col > 0) f.i--;
      else if (k === 'right' && col < COLS - 1 && f.i < n - 1) f.i++;
      else if (k === 'down' && row < Math.ceil(n / COLS) - 1) f.i = Math.min(f.i + COLS, n - 1);
      else if (k === 'up') { if (row > 0) f.i -= COLS; else f.zone = 'head'; }
      else if (k === 'ok' && n) launch(items[f.i]);
      S.appsFocus = items[f.i] || null;
    },
    point: function (t, z, i) { if (z === 'grid') { t.f.zone = 'grid'; t.f.i = i; } else if (z === 'head') t.f.zone = 'head'; else return; this.key(t, 'ok'); }
  };

  /* ---------- B: two-zone Home editor ---------- */
  function otherGroups() {
    var rec = S.c.recent.filter(function (id) { return !onHome(id) && app(id); });
    return { recent: rec, rest: ALPHA.filter(function (id) { return !onHome(id) && rec.indexOf(id) < 0; }) };
  }
  function otherList() { var o = otherGroups(); return o.recent.concat(o.rest); }
  function editorCut() { return 5; }
  function editorHomeY(i) { return i * ED_ROW + (i >= editorCut() ? 24 : 0); }
  function editorOtherY(j) {
    var o = otherGroups();
    return j * ED_ROW + (o.recent.length ? ED_SEP : 0) + (o.recent.length && j >= o.recent.length ? ED_SEP : 0);
  }
  function rememberOther(t) {
    var list = otherList();
    t.otherReturn = { id: list[t.f.j] || null, index: t.f.j, top: t.top };
  }
  function returnOther(t) {
    var list = otherList(), memory = t.otherReturn, i = memory ? list.indexOf(memory.id) : -1;
    t.f.zone = 'other';
    t.f.j = i >= 0 ? i : clamp(memory ? memory.index : 0, 0, Math.max(0, list.length - 1));
    if (memory) t.top = memory.top;
  }
  function nearestHome(t, count) {
    var first = t.homeTop || 0, target = editorOtherY(t.f.j) - t.top + 36 + editorHomeY(first), best = first, distance = Infinity, i, d;
    for (i = first; i < Math.min(count, first + ED_HOME_VISIBLE); i++) {
      d = Math.abs(editorHomeY(i) + 36 - target);
      if (d < distance) { best = i; distance = d; }
    }
    return best;
  }
  V.editor = {
    sheet: true,
    norm: function (t) {
      var f = t.f, nh = (t.lifted ? t.lifted.order : S.c.home).length, no = otherList().length;
      f.i = clamp(f.i, 0, Math.max(0, nh - 1));
      f.j = clamp(f.j, 0, Math.max(0, no - 1));
      if (f.zone === 'home' && !nh) f.zone = no ? 'other' : 'head';
      if (f.zone === 'other' && !no) f.zone = nh ? 'home' : 'head';
    },
    key: function (t, k) {
      var f = t.f, H = t.lifted ? t.lifted.order : S.c.home, O = otherList(), nh = H.length, no = O.length, d, tmp;
      if (k !== 'ok') begin(); // What the last OK did is said until the next move.
      if (t.lifted) {
        d = k === 'up' ? -1 : k === 'down' ? 1 : 0;
        if (d && f.i + d >= 0 && f.i + d < nh) { tmp = H[f.i + d]; H[f.i + d] = H[f.i]; H[f.i] = tmp; f.i += d; S.err = null; }
        else if (k === 'ok') editorPlace(t);
        else if (k === 'back') { f.i = t.lifted.from; t.lifted = null; S.err = null; }
        return;
      }
      if (k === 'back') { closeEditor(t); return; }
      if (f.zone === 'head') {
        if (k === 'left' && f.h > 0) f.h--;
        else if (k === 'right' && f.h < 1) f.h++;
        else if (k === 'down') { if (no) returnOther(t); else if (nh) f.zone = 'home'; }
        else if (k === 'ok') { begin(); if (f.h === 0) undoLast(); else closeEditor(t); }
      } else if (f.zone === 'home') {
        if (k === 'up') { if (f.i > 0) f.i--; else f.zone = 'head'; }
        else if (k === 'down') { if (f.i < nh - 1) f.i++; }
        else if (k === 'right') { if (f.part === 'name') f.part = 'remove'; else if (no) returnOther(t); }
        else if (k === 'left') { if (f.part === 'remove') f.part = 'name'; }
        else if (k === 'ok') {
          begin();
          if (f.part === 'name') t.lifted = { id: H[f.i], from: f.i, order: H.slice(), snap: snap() };
          else editorRemove(t, H[f.i]);
        }
      } else {
        if (k === 'up') { if (f.j > 0) { f.j--; rememberOther(t); } else f.zone = 'head'; }
        else if (k === 'down') { if (f.j < no - 1) { f.j++; rememberOther(t); } }
        else if (k === 'left') { if (nh) { rememberOther(t); f.i = nearestHome(t, nh); f.zone = 'home'; f.part = 'name'; } }
        else if (k === 'ok') { begin(); editorAdd(t, O[f.j]); }
      }
    },
    point: function (t, z, i) {
      if (t.lifted) { if (z === 'name' && i === t.f.i) this.key(t, 'ok'); return; }
      if (z === 'name' || z === 'remove') { t.f.zone = 'home'; t.f.i = i; t.f.part = z; }
      else if (z === 'other') { t.f.zone = 'other'; t.f.j = i; rememberOther(t); }
      else if (z === 'head') { t.f.zone = 'head'; t.f.h = i; }
      else return;
      this.key(t, 'ok');
    }
  };
  /* Focus follows the app between zones, so a repeated OK toggles the same app. */
  function editorRemove(t, id) {
    if (!homeRemove(id)) return;
    t.f.zone = 'other'; t.f.j = otherList().indexOf(id);
    S.note = app(id).name + ' is in Recently removed. OK puts it back.';
  }
  function editorAdd(t, id) {
    rememberOther(t);
    if (!homeAdd(id)) return;
    var remaining = otherList(), at = clamp(t.otherReturn.index, 0, Math.max(0, remaining.length - 1));
    t.otherReturn.id = remaining[at] || null; t.otherReturn.index = at;
    t.f.zone = 'home'; t.f.i = S.c.home.indexOf(id); t.f.part = 'remove';
    S.note = app(id).name + ' is on Home, position ' + (t.f.i + 1) + '.';
  }
  function editorPlace(t) {
    var L = t.lifted;
    begin();
    if (same(L.order, S.c.home)) { t.lifted = null; return; }
    if (!homeMove(L.order.slice(), L.id, L.snap)) return;
    t.lifted = null;
    S.note = app(L.id).name + ' moved to position ' + (t.f.i + 1) + '.';
  }
  function closeEditor() { clearSession(); pop(); }

  /* ---------- Settings, Layout and messages ---------- */
  function mode() { for (var i = 0; i < MODES.length; i++) if (MODES[i].id === S.c.mode) return MODES[i]; return MODES[0]; }
  function settingsRows() {
    var n = S.c.home.length;
    return [{ id: 'background', label: 'Background', value: S.c.bg === 'photo' ? wall(S.c.wall).name : VALUE_NAMES[S.c.bg] },
      { id: 'layout', label: 'Layout', value: VALUE_NAMES[S.c.layout] },
      { id: 'typography', label: 'Typography', value: FONTS[S.c.font].name + (S.c.size !== 'medium' ? ', ' + VALUE_NAMES[S.c.size].toLowerCase() + ' names' : '') },
      { id: 'focus', label: 'Focus', value: VALUE_NAMES[S.c.focus] + (materialApplies() ? ', ' + VALUE_NAMES[S.c.material] : '') + (S.c.bg === 'photo' && S.c.appearance !== 'auto' ? ', ' + VALUE_NAMES[S.c.appearance].toLowerCase() : '') }]
      .concat([{ id: 'clock', label: 'Clock', value: VALUE_NAMES[S.c.clock] + (S.c.date === 'on' ? ', date' : '') + (S.c.idle !== 'off' ? ', dims when idle' : '') }])
      .concat(DEVICE.weather ? [{ id: 'weather', label: 'Weather', value: S.c.weather === 'off' ? 'Off' : (weather.data && weather.data.place ? weather.data.place + ', ' : '') + VALUE_NAMES[S.c.units] }] : [])
      .concat([{ id: 'editor', label: 'Apps on Home', value: n + (n === 1 ? ' app' : ' apps') },
      { id: 'samsung', label: LABELS.platform || 'Samsung', value: LABELS.platformValue || 'Home and TV settings' }])
      .concat(ABOUT ? [{ id: 'about', label: 'About', value: 'FoyerLauncher ' + ABOUT.version }] : []);
  }
  function settingsIds() { return settingsRows().map(function (r) { return r.id; }); }
  V.settings = {
    sheet: true,
    norm: function (t) { var ids = settingsIds(); if (ids.indexOf(t.f.id) < 0) t.f.id = ids[0]; },
    key: function (t, k) {
      var ids = settingsIds(), i = Math.max(0, ids.indexOf(t.f.id));
      if (k === 'up' && i > 0) i--;
      else if (k === 'down' && i < ids.length - 1) i++;
      else if (k === 'back') { pop(); return; }
      t.f.id = ids[i]; S.settingsFocus = ids[i];
      if (k === 'ok') settingsOk(ids[i]);
    },
    point: function (t, z, i, id) { if (z === 'row' && id) { t.f.id = id; this.key(t, 'ok'); } }
  };
  function settingsOk(id) {
    if (id === 'editor') openEditor('settings');
    else openAppearance(id);
  }
  var DETAIL_NAMES = { background: 'Background', layout: 'Layout', typography: 'Typography', focus: 'Focus', rotation: 'Rotation', photos: 'Photos', weather: 'Weather', clock: 'Clock', samsung: LABELS.platform || 'Samsung', about: 'About' };
  function choice(axis, value, disabled) {
    return { action: axis === 'mode' ? 'rotation.' + value : 'choice.' + axis + '.' + value, axis: axis, value: value, disabled: !!disabled,
      label: axis === 'font' ? FONTS[value].name : axis === 'mode' ? MODES.filter(function (m) { return m.id === value; })[0].name : value === 'both' ? 'Both' : VALUE_NAMES[value] };
  }
  function detailSections(t) {
    var flat = S.c.bg !== 'photo', inactive = !materialApplies();
    function options(axis, values, disabled) { return values.map(function (value) { return choice(axis, value, disabled); }); }
    if (t.group === 'background') return [
      { id: 'bg', title: 'Background type', items: options('bg', ['photo', 'light', 'dark']) },
      { id: 'wall', title: 'Wallpaper', items: (DEVICE.ambient ? [{ action: 'background.photos', label: 'From ' + VALUE_NAMES[S.c.photos], disabled: flat }] : [])
        .concat([DEVICE.ambient && S.c.photos === 'google'
          ? { action: 'background.another', label: isGoogle(wall(S.c.wall)) ? wall(S.c.wall).name : 'Getting a photo…', thumbnail: true, disabled: flat || ambient.loading }
          : { action: 'background.wallpaper', label: wall(S.c.wall).name, thumbnail: true, disabled: flat }]) },
      { id: 'rotation', title: 'Rotation', items: [{ action: 'background.rotation', label: mode().name, disabled: flat }], reason: flat ? 'Choose Photo to use wallpaper and rotation.' : '' }
    ];
    if (t.group === 'photos') return [{ id: 'photos', title: '', items: options('photos', ['builtin', 'google'], flat),
      reason: flat ? 'Choose Photo in Background to use wallpapers.' : S.c.photos === 'google' ? ambientReason() : 'The fifteen photographs that come with FoyerLauncher.' }];
    if (t.group === 'layout') return [
      { id: 'layout', title: 'Layout', horizontal: true, items: options('layout', ['list', 'dock']) },
      { id: 'apps', title: 'App display', horizontal: true, items: options('apps', ['text', 'icons', 'both']) },
      { id: 'controls', title: 'Home controls', horizontal: true, items: options('controls', ['text', 'icons', 'both']) },
      { id: 'order', title: 'App order', horizontal: true, items: options('order', ['manual', 'recent']) }
    ];
    if (t.group === 'typography') return [{ id: 'font', title: 'Font', items: options('font', LOOK_VALUES.font) },
      { id: 'size', title: 'App name size', horizontal: true, items: options('size', ['small', 'medium', 'large']) }];
    if (t.group === 'focus') return [
      { id: 'focus', title: 'Focus style', horizontal: true, items: options('focus', ['type', 'glass']) },
      { id: 'material', title: 'Material', horizontal: true, items: options('material', ['soft', 'frost', 'tint'], inactive),
        reason: inactive ? flat ? 'Materials are available with a Photo background.' : 'Choose Glass focus or the Dock layout to use materials.' : '' },
      { id: 'appearance', title: 'Photo appearance', horizontal: true, items: options('appearance', ['auto', 'light', 'dark'], flat),
        reason: flat ? 'Appearance applies to the Photo background.' : S.c.appearance === 'light' ? 'A pale veil over the photo, with dark text and white glass.' : S.c.appearance === 'dark' ? 'The photo deepened, with white text and smoky glass.' : 'Auto: text and glass adapt to each photo.' }
    ];
    if (t.group === 'rotation') return [{ id: 'mode', title: '', items: options('mode', MODES.map(function (m) { return m.id; }), flat),
      reason: flat ? 'Choose Photo in Background to use rotation.' : 'Timed changes pause while Settings or another panel is open.' }];
    if (t.group === 'weather') return [
      { id: 'weather', title: 'Weather on Home', horizontal: true, items: options('weather', ['on', 'off']) },
      { id: 'units', title: 'Temperature', horizontal: true, items: options('units', ['c', 'f'], S.c.weather === 'off') },
      { id: 'place', title: 'Location from', horizontal: true, items: options('place', DEVICE.cities ? ['address', 'zone', 'city'] : ['address', 'zone'], S.c.weather === 'off'), reason: DEVICE.cities ? '' : weatherReason() }
    ].concat(DEVICE.cities ? [{ id: 'city', title: '', items: [{ action: 'weather.city', label: S.c.city ? cityLabel(S.c.city) : 'Choose a city', disabled: S.c.weather === 'off' }], reason: weatherReason() }] : []);
    if (t.group === 'clock') return [
      { id: 'clock', title: 'Time', horizontal: true, items: options('clock', ['12', '24']) },
      { id: 'date', title: 'Date under the clock', horizontal: true, items: options('date', ['off', 'on']) },
      { id: 'idle', title: 'Dim Home when idle', items: options('idle', ['off', '5', '15']),
        reason: S.c.idle === 'off' ? '' : 'Home fades to the clock, which moves a little each minute. Any button brings it back.' }
    ];
    if (t.group === 'about') return [{ id: 'about', title: '', items: [
      { action: 'about.whatsnew', label: 'FoyerLauncher', description: 'Version ' + ABOUT.version + ' · What’s new' },
      { action: 'about.privacy', label: 'Privacy Policy', description: 'What stays on the TV and what is sent' }
    ].concat(ABOUT.links.map(function (link) { return { action: 'about.' + link.id, label: link.label, description: link.shown }; })) }];
    return [{ id: 'samsung', title: '', items: [
      { action: 'samsung.home', label: LABELS.home || 'Samsung Home', description: LABELS.homeDescription || 'Open Samsung’s Home screen' },
      { action: 'samsung.settings', label: 'TV settings', description: LABELS.settingsDescription || 'Picture, sound and network settings' }
    ] }];
  }
  function detailRows(t) {
    var rows = [[{ action: 'settings.back', label: parentName(t) }]];
    detailSections(t).forEach(function (section) {
      var enabled = section.items.filter(function (item) { return !item.disabled; });
      if (section.horizontal && enabled.length) rows.push(enabled);
      else enabled.forEach(function (item) { rows.push([item]); });
    });
    if (S.lookError) rows.push([{ action: 'settings.retry', label: 'Try again' }]);
    return rows;
  }
  function detailLocation(t) {
    var rows = detailRows(t), row = 0, column = 0;
    rows.forEach(function (items, r) { items.forEach(function (item, c) { if (item.action === t.f.action) { row = r; column = c; } }); });
    return { rows: rows, row: row, column: column, item: rows[row][column] };
  }
  function detailFocus(t, item, column) {
    t.f.action = item.action;
    if (item.action !== 'settings.back') S.detailFocus[t.group] = item.action;
    if (column !== undefined) t.f.column = column;
    if (item.axis) S.appearanceFocus = item.axis;
  }
  function applyRotation(value) {
    var c;
    if (S.c.bg !== 'photo') return;
    S.err = null; S.lookError = null;
    if (value === S.c.mode) return;
    c = next(S.c.home.slice(), S.c.recent.slice()); c.mode = value;
    if (!write(c, 'Wallpaper rotation')) S.lookError = { type: 'save', patch: { mode: value }, row: 'mode', transient: false };
  }
  function detailBack() { cancelLook(); S.err = null; pop(); }
  function detailOk(t, item) {
    var patch = {}, error = S.lookError, c;
    if (item.action === 'settings.back') { detailBack(); return; }
    if (item.disabled || S.pending) return;
    if (item.action === 'settings.retry') {
      if (error && error.patch[error.row] !== undefined) detailFocus(t, choice(error.row, error.patch[error.row]), 0);
      if (error && error.row === 'mode') applyRotation(error.patch.mode);
      else if (error) setLook(error.patch, { row: error.row });
    } else if (item.axis === 'mode') applyRotation(item.value);
    else if (item.action === 'weather.city' || item.axis === 'place' && item.value === 'city' && !S.c.city) openCity();
    else if (item.axis === 'photos') {
      // Choosing a source also chooses one of its photos, in one change.
      patch.photos = item.value;
      if (item.value === 'builtin' && isGoogle(wall(S.c.wall))) patch.wall = gallery({ photos: 'builtin' })[0].id;
      setLook(patch, { row: 'photos' }); if (item.value === 'google') streamAmbient();
    } else if (item.axis) { patch[item.axis] = item.value; setLook(patch, { row: item.axis }); if (item.axis === 'weather' || item.axis === 'place') { weather.data = item.axis === 'place' ? null : weather.data; refreshWeather(true); } }
    else if (item.action === 'background.wallpaper') openWallpaper();
    else if (item.action === 'background.rotation') openAppearance('rotation');
    else if (item.action === 'background.photos') openAppearance('photos');
    else if (item.action === 'background.another') streamAmbient();
    else if (item.action === 'samsung.home') perform(LABELS.home || 'Samsung Home', FoyerDevice.home);
    else if (item.action === 'samsung.settings') perform('TV settings', FoyerDevice.settings);
    else if (item.action.indexOf('about.') === 0) openReader(item.action.slice(6));
  }
  V.appearance = {
    norm: function (t) {
      var rows = detailRows(t), exists = false, applied = null;
      var axis = { background: 'bg', layout: 'layout', typography: 'font', focus: 'focus', rotation: 'mode', photos: 'photos', weather: 'weather', clock: 'clock' }[t.group];
      rows.forEach(function (items) { items.forEach(function (item) {
        if (item.action === t.f.action) exists = true;
        if (item.axis === axis && item.value === S.c[axis]) applied = item;
      }); });
      if (!exists) detailFocus(t, applied || (rows[1] || rows[0])[0], 0);
      if (t.f.column === undefined) t.f.column = detailLocation(t).column;
    },
    key: function (t, k) {
      var at = detailLocation(t), row = at.row, column = at.column;
      if (k === 'back') { detailBack(); return; }
      if (k === 'ok') { detailOk(t, at.item); return; }
      if (k === 'up' || k === 'down') {
        row = clamp(row + (k === 'up' ? -1 : 1), 0, at.rows.length - 1);
        column = Math.min(t.f.column || 0, at.rows[row].length - 1);
        detailFocus(t, at.rows[row][column]);
      } else if (k === 'left' || k === 'right') {
        column = clamp(column + (k === 'left' ? -1 : 1), 0, at.rows[row].length - 1);
        detailFocus(t, at.rows[row][column], column);
      }
    },
    point: function (t, z, i, action) {
      if (z !== 'detail') return;
      detailRows(t).some(function (items) { return items.some(function (item, column) {
        if (item.action !== action) return false;
        detailFocus(t, item, column); detailOk(t, item); return true;
      }); });
    }
  };
  var READER_STEP = 184;
  V.reader = {
    key: function (t, k) {
      var body = appearanceRows.querySelector('.reader-body'), max = body ? Math.max(0, body.scrollHeight - body.clientHeight) : 0;
      if (k === 'back' || (k === 'ok' && t.f.zone === 'back')) pop();
      else if (t.f.zone === 'back') { if (k === 'down' && body) t.f.zone = 'text'; }
      else if (k === 'up') { if (t.scroll <= 0) t.f.zone = 'back'; else t.scroll = Math.max(0, t.scroll - READER_STEP); }
      else if (k === 'down') t.scroll = Math.min(max, t.scroll + READER_STEP);
    },
    point: function (t, z) { if (z === 'reader-back') pop(); }
  };
  /* ---------- Weather city: letters picked with the remote, places found by the platform adapter ---------- */
  var CITY_KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat(['space', 'delete']), CITY_COLS = 7, CITY_DELAY = 500;
  function openCity() { push({ id: 'city', q: '', results: [], loading: false, error: null, token: 0, timer: 0, f: { zone: 'keys', k: 0, r: 0 } }); }
  function closeCity(t) { clearTimeout(t.timer); t.token++; S.err = null; pop(); }
  function citySearch(t) {
    var query = t.q.trim(), token = ++t.token;
    // The places shown belong to the letters before this one: they go, so OK can never choose from a list about to change.
    clearTimeout(t.timer); t.error = null; t.results = []; S.err = null;
    if (query.length < 2) { t.loading = false; return; }
    t.loading = true;
    // Searched once the letters settle, not for every letter.
    t.timer = setTimeout(function () {
      DEVICE.cities(query, function (err, list) {
        if (token !== t.token || top() !== t) return;
        t.loading = false; t.error = err ? 'Couldn’t search right now. Check the TV’s connection.' : null;
        t.results = err || !Array.isArray(list) ? [] : list.map(cleanCity).filter(Boolean).slice(0, 6);
        norm(); render();
      });
    }, CITY_DELAY);
  }
  function cityType(t, key) {
    if (key === 'delete') t.q = t.q.slice(0, -1);
    else if (key === 'space') { if (t.q && t.q.slice(-1) !== ' ' && t.q.length < 30) t.q += ' '; }
    else if (t.q.length < 30) t.q += t.q && t.q.slice(-1) !== ' ' ? key.toLowerCase() : key;
    citySearch(t);
  }
  function cityChoose(t, city) {
    var c = next(S.c.home.slice(), S.c.recent.slice());
    c.place = 'city'; c.city = city;
    if (!write(c, 'Weather city')) return;
    closeCity(t); weather.data = null; refreshWeather(true);
  }
  V.city = {
    sheet: true,
    norm: function (t) {
      t.f.k = clamp(t.f.k, 0, CITY_KEYS.length - 1); t.f.r = clamp(t.f.r, 0, Math.max(0, t.results.length - 1));
      if (t.f.zone === 'results' && !t.results.length) t.f.zone = 'keys';
    },
    key: function (t, k) {
      var f = t.f, col = f.k % CITY_COLS, row = Math.floor(f.k / CITY_COLS);
      if (k === 'back') { closeCity(t); return; }
      if (f.zone === 'results') {
        if (k === 'up' && f.r > 0) f.r--;
        else if (k === 'down' && f.r < t.results.length - 1) f.r++;
        else if (k === 'left') f.zone = 'keys';
        else if (k === 'ok') cityChoose(t, t.results[f.r]);
        return;
      }
      if (k === 'left' && col > 0) f.k--;
      else if (k === 'right') { if (col < CITY_COLS - 1) f.k++; else if (t.results.length) f.zone = 'results'; }
      else if (k === 'up' && row > 0) f.k -= CITY_COLS;
      else if (k === 'down' && f.k + CITY_COLS < CITY_KEYS.length) f.k += CITY_COLS;
      else if (k === 'ok') cityType(t, CITY_KEYS[f.k]);
    },
    point: function (t, z, i) {
      if (z === 'key') { t.f.zone = 'keys'; t.f.k = i; }
      else if (z === 'result') { t.f.zone = 'results'; t.f.r = i; }
      else return;
      this.key(t, 'ok');
    }
  };
  function messageContent(t) { return t.content || MSG[t.msg]; }
  V.message = {
    sheet: true,
    key: function (t, k) {
      var A = messageContent(t).actions, a;
      if (k === 'left') t.f.b = Math.max(0, t.f.b - 1);
      else if (k === 'right') t.f.b = Math.min(A.length - 1, t.f.b + 1);
      else if (k === 'back') pop();
      else if (k === 'ok') {
        a = A[t.f.b][0]; pop();
        if (a === 'samsung') perform(LABELS.home || 'Samsung Home', FoyerDevice.home);
        else if (a.indexOf('input.') === 0) openInput(t.content.inputs[Number(a.slice(6))]);
      }
    },
    point: function (t, z, i) { if (z === 'act') { t.f.b = i; this.key(t, 'ok'); } }
  };

  /* ---------- Dispatch ---------- */
  function norm() { var t = top(), v = V[t.id]; if (v.norm) v.norm(t); }
  /* ---------- Idle: Home fades to its clock until a button is pressed ---------- */
  var idleTimer = 0;
  function armIdle() {
    clearTimeout(idleTimer); idleTimer = 0;
    if (S.idle || S.c.idle === 'off' || document.hidden || top().id !== 'home' || top().lift) return;
    idleTimer = setTimeout(function () {
      idleTimer = 0;
      if (document.hidden || top().id !== 'home' || top().lift || S.pending) { armIdle(); return; }
      S.idle = true; render();
    }, Number(S.c.idle) * QA.minuteMs);
  }
  function wake() { if (!S.idle) return false; S.idle = false; render(); armIdle(); return true; }
  function press(k) {
    if (wake()) return; // The first button only brings Home back.
    norm();
    var t = top();
    V[t.id].key(t, k);
    norm();
    render();
    syncRotation(); armIdle();
  }

  /* ---------- Rendering ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), homeEl = $('home'), caption = $('caption'), utilsEl = $('utils');
  var utilFocusLabel = $('utilFocusLabel'), utilFocusKey = '', appFocusName = $('appFocusName'), liftBar = $('liftBar');
  var dock = $('dock'), shelf = $('shelf'), track = $('track'), plate = $('plate'), matScrim = $('matScrim'), dockEmpty = $('dockEmpty');
  var cueL = $('cueL'), cueR = $('cueR');
  var focusStatus = $('focusStatus'), sceneEl = $('scene'), appearanceEl = $('appearance'), appearanceRows = $('appearanceRows'), appearanceDesc = $('appearanceDesc');
  var appearanceBack = $('appearanceBack'), appearanceTitle = $('appearanceTitle'), appearanceStatus = $('appearanceStatus');
  var phPlate = $('phPlate'), phField = $('phField'), phList = $('phList'), phRows = $('phRows'), phEmpty = $('phEmpty');
  var phPlates = [phPlate, $('phPlateAlt')], phFields = [phField, $('phFieldAlt')], photoPlateIndex = 0, photoPlateKey = null;
  var utPlates = [$('utLens'), $('utLensAlt')], utFields = [$('utField'), $('utFieldAlt')], utPlateIndex = 0, utPlateKey = null;
  var sheetEl = $('sheet'), sheetView = $('sheetView');
  var IMG = { photo: $('photo'), mat: $('matImg'), bg: $('sheetBg'), field: $('phFieldImg'), fieldAlt: $('phFieldImgAlt'), utility: $('utFieldImg'), utilityAlt: $('utFieldImgAlt') };
  var sheetKey = '', slotEls = {}, dockEdgeFrame = 0, dockEdgeUntil = 0, dockAnchorCenter = 960;
  var appliedPalette = null, appliedPhoto = null, appliedFont = null, appliedFontMetrics = null;

  /* Curated locked palettes keep the existing rendering path exactly. */
  function applyAdaptiveInk(palette) {
    var active = S.c.bg === 'photo' && palette && !palette.locked && palette.light && palette.tl && palette.tr && palette.br;
    if (appliedPalette === palette && appliedPhoto === (S.c.bg === 'photo')) return !!active;
    appliedPalette = palette; appliedPhoto = S.c.bg === 'photo';
    ['tl', 'tr', 'br'].forEach(function (zone) {
      var r = active ? palette[zone] : null;
      var values = r ? { ink: r.ink, 'clock-ink': r.clockInk || r.ink, 'rest-ink': r.restInk, 'peer-ink': r.peerInk, rest: r.restAlpha, peer: r.peerAlpha, under: r.halo, shadow: r.shadow } : {};
      ['ink', 'clock-ink', 'rest-ink', 'peer-ink', 'rest', 'peer', 'under', 'shadow'].forEach(function (key) {
        var name = '--' + zone + '-' + key, value = values[key];
        if (value !== undefined && value !== null) stage.style.setProperty(name, String(value));
        else stage.style.removeProperty(name);
      });
    });
    if (active && palette.light) stage.style.setProperty('--home-app-ink', palette.light);
    else stage.style.removeProperty('--home-app-ink');
    return !!active;
  }
  function inkRungClasses(palette, active) {
    if (!active) return '';
    return ['tl', 'tr', 'br'].map(function (zone) {
      var rung = palette[zone].rung;
      return ['light', 'mist', 'mist-high', 'dark', 'dark-halo'].indexOf(rung) >= 0 ? ' ink-' + zone + '-' + rung : '';
    }).join('');
  }
  function render() {
    var t = top(), sheet = !!V[t.id].sheet, shown = wall(S.shown ? S.shown.wall : S.c.wall), palette = ADAPTIVE_INK[shown.id];
    // Photo appearance Light or Dark sets one ink for the whole stage instead of each photo's own.
    var pa = S.c.bg === 'photo' && S.c.appearance !== 'auto' ? S.c.appearance : '', fixed = pa ? (pa === 'dark' ? 'mist' : 'dark') : '';
    var adaptive = applyAdaptiveInk(pa ? null : palette), tr = fixed || (adaptive && palette.tr ? palette.tr.pol : shown.ut.tr), br = fixed || (adaptive && palette.br ? palette.br.pol : shown.ut.br);
    var tone = pa ? (pa === 'dark' ? 'light' : 'dark') : shown.tone, clockInk = !adaptive && !pa && shown.clockInk, dockClockInk = !adaptive && !pa && shown.dockClockInk;
    stage.className = 'stage bg-' + S.c.bg + ' l-' + S.c.layout + ' m-' + (materialApplies() ? S.c.material : 'none') + ' f-' + S.c.focus + ' a-' + S.c.apps + ' u-' + S.c.controls + ' tone-' + tone + (pa ? ' pa-' + pa : '') + ' tr-' + tr + ' br-' + br + wallClasses(shown) + inkRungClasses(palette, adaptive) + ' at-' + t.id + ' font-' + homeFont() + (homeFont() !== 'manrope' ? ' font-custom' : '') + (S.fontSwitch ? ' is-font-switch' : '') + (adaptive ? ' has-adaptive-ink adaptive-tl-' + palette.tl.pol : '') + (clockInk ? ' has-clock-ink' : '') + (dockClockInk ? ' has-dock-clock-ink' : '') + (registeredMaterial(shown.id) ? ' registered-material' : '') + (sheet ? ' is-sheet' : '') + (S.reflow ? ' is-reflow' : '') + (S.idle ? ' is-idle idle-at-' + (new Date().getMinutes() % 4) : '') + (t.lift ? ' is-lifting' : '');
    if (clockInk) stage.style.setProperty('--clock-ink', shown.clockInk);
    else stage.style.removeProperty('--clock-ink');
    if (dockClockInk) stage.style.setProperty('--dock-clock-ink', shown.dockClockInk);
    else stage.style.removeProperty('--dock-clock-ink');
    applyHomeFont();
    if (!t.lift) liftBar.className = 'lift-bar';
    if (!sheet) renderHome(t);
    renderSheet(t, sheet);
    renderAppearance(t);
    renderFocusStatus(t);
  }

  function applyHomeFont() {
    var id = homeFont(), f = FONTS[id], primary = fontRole(id, 'primary'), ui = fontRole(id, 'ui'), metrics = fontMetrics[id];
    if (appliedFont === id && appliedFontMetrics === metrics) return;
    appliedFont = id; appliedFontMetrics = metrics;
    var values = { 'display-family': '"' + f.family + '"', 'ui-family': '"' + ui.family + '"', 'primary-family': '"' + primary.family + '"', 'display-weight': f.display, 'ui-weight': ui.weight, 'primary-weight': primary.weight, 'clock-weight': f.clock,
      'clock-shift': px(fontShift('clock', 48)), 'utility-shift': px(fontShift('ui', 28)), 'action-shift': px(fontShift('ui', 30)), 'heading-shift': px(fontShift('ui', 48)), 'full-name-shift': px(fontShift('primary', 30)), 'clock-digit': px(metrics ? metrics.digitCell : 0) };
    Object.keys(values).forEach(function (key) { homeEl.style.setProperty('--font-' + key, String(values[key])); });
  }

  function homeState(t) {
    var lift = t.id === 'home' && t.lift, h = lift && !lift.fixed ? lift.order : homeList();
    var hs = { zone: null, i: Math.max(0, lift ? h.indexOf(lift.id) : ensureSel()), u: -1, lift: lift || null, items: h.map(function (id) { return { key: id, kind: 'app', id: id }; }) };
    if (isSettingsDetail(t)) hs.zone = 'preview';
    else if (t.id === 'home') { hs.zone = t.f.zone; hs.u = t.f.u; }
    return hs;
  }

  function renderHome(t) {
    var hs = homeState(t);
    renderCaption(t, hs);
    renderUtils(hs);
    if (S.c.layout === 'list') renderList(hs);
    else renderDock(hs);
    renderAppFocusName(hs);
  }

  function timeText(d) {
    var h = d.getHours(), m = d.getMinutes();
    return (S.c.clock === '24' ? h : h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m;
  }
  function clockText() { return timeText(new Date()); }
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function dateText() { var d = new Date(); return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()]; }
  /* ---------- Weather, when the platform adapter provides it ---------- */
  // The adapter always answers in Celsius; units only change the display.
  var WEATHER_MS = 15 * 60000, WEATHER_RETRY_MS = 2 * 60000, WEATHER_STALE_MS = 2 * 3600000;
  var weather = { data: null, at: 0, loading: false, error: null, token: 0 };
  function weatherAsk(done) {
    var city = S.c.place === 'city' ? S.c.city : null;
    // A chosen city is already a place: the adapter is given it, and the reading is labelled with its name.
    DEVICE.weather(function (err, data) { if (!err && data && city) { data.place = city.name; data.source = 'city'; } done(err, data); }, S.c.place, city);
  }
  function refreshWeather(force) {
    var token;
    if (!DEVICE.weather || S.c.weather !== 'on' || document.hidden || weather.loading && !force) return;
    if (!force && Date.now() - weather.at < (weather.error ? WEATHER_RETRY_MS : WEATHER_MS)) return;
    // A forced reading (a new place or units) replaces one still on its way, whose answer is then ignored.
    weather.loading = true; token = ++weather.token;
    weatherAsk(function (err, data) {
      if (token !== weather.token) return;
      weather.loading = false; weather.at = Date.now();
      if (err || !data || typeof data.temp !== 'number' || !isFinite(data.temp)) weather.error = err && err.message || 'No weather reported.';
      else {
        weather.error = null;
        weather.data = { temp: data.temp, code: Number(data.code), day: data.day !== false, hi: typeof data.hi === 'number' && isFinite(data.hi) ? data.hi : null, lo: typeof data.lo === 'number' && isFinite(data.lo) ? data.lo : null, place: typeof data.place === 'string' ? data.place.slice(0, 60) : '', source: data.source === 'timezone' || data.source === 'city' ? data.source : 'address', at: Date.now() };
      }
      if (top().id === 'home' || top().id === 'settings' || isSettingsDetail(top())) render();
    });
  }
  /* ---------- Google ambient photos, streamed when the platform adapter provides them ---------- */
  // Each change asks the platform for a random photo; it renders the materials off this page and keeps
  // the next one ready, so nothing is collected and a one-minute rotation never waits.
  var AMBIENT_RETRY_MS = 2 * 60000;
  var ambient = { loading: false, error: null, at: 0 };
  function streamAmbient() {
    if (!DEVICE.ambient || S.c.photos !== 'google' || ambient.loading) return;
    ambient.loading = true; ambient.error = null;
    DEVICE.ambient(isGoogle(wall(S.c.wall)) ? S.c.wall : '', function (err, value) {
      ambient.loading = false; ambient.at = Date.now();
      if (err) ambient.error = err.message;
      else showAmbient(value.photo, value.ready);
      if (top().id === 'home' || top().id === 'settings' || isSettingsDetail(top())) render();
      // Rotation cleared its timer to ask for this photo; re-arm it, so a failed stream retries next interval.
      syncRotation();
    });
  }
  function showAmbient(photo, ready) {
    var ids = ready.map(function (w) { return w.id; });
    WALLS = WALLS.filter(function (w) { return !isGoogle(w) || ids.indexOf(w.id) >= 0 || w.id === S.c.wall; });
    ready.concat([photo]).forEach(function (w) { if (!wall(w.id)) { w.ut = w.ut || { tr: 'light', br: 'light' }; w.frostVeil = w.frostVeil || .12; WALLS.push(w); } });
    if (S.c.photos !== 'google' || S.c.bg !== 'photo') return;
    // Another change is still loading: show this photo once it settles.
    if (S.pending) { setTimeout(function () { showAmbient(photo, ready); }, 400); return; }
    setLook({ wall: photo.id }, { row: 'bg' });
  }
  /* Rotation's next photo: the following bundled one, or a new random one from Google. */
  function advanceWall() {
    if (S.c.photos === 'google' && DEVICE.ambient) streamAmbient();
    else setLook({ wall: nextWall(S.c) }, { row: 'bg' });
  }
  function ambientReason() {
    var showing = isGoogle(wall(S.c.wall));
    if (ambient.loading) return showing ? 'Getting another photo from Google…' : 'Getting a photo from Google…';
    if (ambient.error && !showing) return 'Google’s photos aren’t available right now. FoyerLauncher tries again in a couple of minutes.';
    return 'A random Featured photo from Google’s ambient mode, streamed each time it changes. The TV keeps only three: this photo, the one before and the next. Photographers keep their rights.';
  }
  // WMO weather interpretation codes as Open-Meteo reports them: [glyph, words].
  function weatherLook(code, day) {
    if (code === 0) return [day ? 'sun' : 'moon', day ? 'Sunny' : 'Clear'];
    if (code === 1) return [day ? 'sun' : 'moon', day ? 'Mostly sunny' : 'Mostly clear'];
    if (code === 2) return [day ? 'partday' : 'partnight', 'Partly cloudy'];
    if (code === 3) return ['cloud', 'Cloudy'];
    if (code === 45 || code === 48) return ['fog', 'Fog'];
    if (code >= 51 && code <= 57) return ['rain', 'Drizzle'];
    if (code === 61 || code === 80) return ['rain', code === 80 ? 'Light showers' : 'Light rain'];
    if (code === 63 || code === 81) return ['rain', code === 81 ? 'Showers' : 'Rain'];
    if (code === 65 || code === 82) return ['rain', code === 82 ? 'Heavy showers' : 'Heavy rain'];
    if (code === 66 || code === 67) return ['rain', 'Freezing rain'];
    if (code >= 71 && code <= 77 || code === 85 || code === 86) return ['snow', 'Snow'];
    if (code >= 95 && code <= 99) return ['storm', 'Thunderstorm'];
    return ['cloud', ''];
  }
  function weatherShown() { return !!(DEVICE.weather && S.c.weather === 'on' && weather.data && Date.now() - weather.data.at < WEATHER_STALE_MS); }
  function degrees(celsius) { var t = Math.round(S.c.units === 'f' ? celsius * 9 / 5 + 32 : celsius); return t === 0 ? 0 : t; }
  function weatherHtml() {
    if (!weatherShown()) return '';
    var d = weather.data, look = weatherLook(d.code, d.day), temp = degrees(d.temp), range = d.hi !== null && d.lo !== null;
    return '<span class="cap-line weather-line" aria-label="' + esc(temp + (S.c.units === 'f' ? ' degrees Fahrenheit' : ' degrees Celsius') + (look[1] ? ', ' + look[1] : '') + (range ? ', high ' + degrees(d.hi) + ', low ' + degrees(d.lo) : '')) + '">'
      + icon(look[0]) + '<span class="wx-temp">' + temp + '°</span>' + (look[1] ? '<span class="wx-sep" aria-hidden="true">·</span><span class="wx-cond">' + look[1] + '</span>' : '')
      + (range ? '<span class="wx-sep" aria-hidden="true">·</span><span class="wx-range">' + degrees(d.hi) + '° / ' + degrees(d.lo) + '°</span>' : '') + '</span>';
  }
  function weatherReason() {
    if (S.c.weather === 'off') return 'Turn weather on to choose units and location.';
    if (weather.loading && !weather.data) return 'Getting the weather…';
    if (weather.data) {
      var d = new Date(weather.data.at), h = d.getHours();
      return (weather.data.place ? 'Near ' + weather.data.place + (weather.data.source === 'city' ? ', the city you chose. ' : weather.data.source === 'timezone' ? ', from the TV’s time zone. ' : ', found from your internet connection. ') : '') + 'Open-Meteo, updated ' + timeText(d) + (S.c.clock === '24' ? '.' : h < 12 ? ' AM.' : ' PM.');
    }
    return weather.error ? 'Weather isn’t available right now. FoyerLauncher tries again in a few minutes.' : 'Getting the weather…';
  }
  function clockHtml() {
    var text = clockText(), metrics = fontMetrics[homeFont()], suffix = S.c.clock === '24' ? '' : '<span class="clock-ampm">' + (new Date().getHours() < 12 ? 'AM' : 'PM') + '</span>';
    if (!metrics || !metrics.digitCell) return text + suffix;
    return text.replace(/[0-9]/g, function (digit) { return '<span class="clock-digit">' + digit + '</span>'; }) + suffix;
  }
  function renderCaption(t, hs) {
    var html = '<span class="clock">' + clockHtml() + '</span>';
    if (S.c.date === 'on') html += '<span class="cap-line date-line">' + dateText() + '</span>';
    html += weatherHtml();
    if (!hs.lift && S.c.apps !== 'icons' && hs.items[hs.i] && (S.c.layout === 'list' ? photoLabel(hs.items[hs.i].id).reduced || photoLabel(hs.items[hs.i].id).ellipsis : hs.zone === 'apps' && reducedDockLabel(hs.items[hs.i].id))) html += '<span class="cap-line full-name">' + esc(app(hs.items[hs.i].id).name) + '</span>';
    setHTML(caption, html);
  }

  function utilBtn(z, i, action, inner, extra, name) {
    return '<button type="button" tabindex="-1" class="u' + (extra || '') + '" data-z="' + z + '" data-i="' + i + '" data-action="' + action + '" aria-label="' + esc(name) + '"><span class="u-content">' + inner + '</span></button>';
  }
  function renderUtils(hs) {
    var html = '', style = S.c.controls;
    var iconsOnly = style === 'icons', U = utils(), focused = null;
    utilsEl.className = 'utils quiet-utils is-' + style + (hs.zone === 'util' ? ' is-awake' : '');
    U.forEach(function (u, i) { html += utilBtn('util', i, 'util.' + u, icon(UTIL[u][1], '', true) + '<span class="u-label">' + UTIL[u][0] + '</span>', '', UTIL[u][0]); });
    setHTML(utilsEl, html);
    Array.prototype.forEach.call(utilsEl.querySelectorAll('.u'), function (b) {
      var z = b.getAttribute('data-z'), focus = hs.zone === z && hs.u === Number(b.getAttribute('data-i'));
      b.className = b.className.replace(/\s+is-focus/g, '') + (focus ? ' is-focus' : '');
      if (focus) focused = b;
    });
    renderUtilFocusLabel(iconsOnly ? focused : null);
    renderUtilityLens(focused, iconsOnly);
  }
  function renderUtilFocusLabel(button) {
    var text, key, r, sr, scale, width, x;
    if (!button) { utilFocusLabel.className = 'util-focus-label'; utilFocusKey = ''; return; }
    text = S.err ? 'Not saved. OK tries again.' : button.getAttribute('aria-label');
    key = button.getAttribute('data-action') + '|' + text + '|' + homeFont();
    if (key !== utilFocusKey) {
      utilFocusLabel.className = 'util-focus-label'; utilFocusLabel.textContent = text;
      utilFocusLabel.offsetWidth;
      utilFocusKey = key;
    }
    r = button.getBoundingClientRect(); sr = sceneEl.getBoundingClientRect(); scale = sr.width / 1920 || 1;
    width = Math.ceil(textWidth(text, 28, 500, -.2) + 8); x = (r.left + r.width / 2 - sr.left) / scale - width / 2;
    if (S.c.layout === 'list') x = 1730 - width;
    utilFocusLabel.style.width = width + 'px'; utilFocusLabel.style.left = clamp(x, 112, 1808 - width) + 'px';
    utilFocusLabel.style.top = ((S.c.layout === 'list' ? (r.top + r.height / 2 - sr.top) / scale - 19 : 140) + fontShift('ui', 28)) + 'px';
    utilFocusLabel.className = 'util-focus-label is-on';
  }
  function renderUtilityLens(button, iconsOnly) {
    var r, label, sr, scale, x, y, width, key, el;
    if (!button || S.c.focus !== 'glass') {
      utPlates.forEach(function (plateEl) { plateEl.className = 'ph-plate ut-lens is-outgoing'; });
      utPlateKey = null;
      return;
    }
    r = button.getBoundingClientRect(); sr = sceneEl.getBoundingClientRect(); scale = sr.width / 1920 || 1;
    y = (r.top - sr.top) / scale + 2;
    if (S.c.layout === 'list') {
      label = iconsOnly ? utilFocusLabel : button.querySelector('.u-label');
      x = (label.getBoundingClientRect().left - sr.left) / scale - 24;
      width = 1800 - x;
    } else {
      // Dock icons keep a fixed lens; the separate caption cannot overlap its neighbours.
      x = (r.left - sr.left) / scale; width = r.width / scale;
    }
    key = button.getAttribute('data-action') + '|' + x + '|' + y + '|' + width;
    if (key !== utPlateKey) {
      utPlates[utPlateIndex].className = 'ph-plate ut-lens is-outgoing';
      utPlateIndex = 1 - utPlateIndex; el = utPlates[utPlateIndex];
      el.className = 'ph-plate ut-lens is-preparing';
      el.style.width = width + 'px'; el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      fieldTransform(utFields[utPlateIndex], x, y, width, 60);
      el.offsetWidth;
      utPlateKey = key;
    }
    fieldTransform(utFields[utPlateIndex], x, y, width, 60);
    utPlates[utPlateIndex].className = 'ph-plate ut-lens is-current on-focus';
  }
  function renderAppFocusName(hs) {
    var it = hs.items[hs.i], width, x, y, placement;
    if (S.c.apps !== 'icons' || hs.zone !== 'apps' || !it || S.idle) { appFocusName.className = 'app-focus-name'; return; }
    var k = textScale(), base = S.c.layout === 'list' ? 40 : 36, lineHeight = S.c.layout === 'list' ? 48 : 44;
    appFocusName.textContent = app(it.id).name;
    width = Math.min(S.c.layout === 'list' ? 1056 : 1640, Math.ceil(textWidth(app(it.id).name, base * k, 500, -.6, 'primary') + 8));
    appFocusName.style.width = width + 'px';
    appFocusName.style.fontSize = px(base * k); appFocusName.style.lineHeight = px(lineHeight * k);
    if (S.c.layout === 'list') {
      placement = phFields[photoPlateIndex]._placement; x = hs.lift ? placement.x + placement.width + 24 : 280;
      y = placement.y + placement.height / 2 - 24;
    } else {
      x = clamp(dockAnchorCenter - width / 2, 140, 1780 - width); y = 932;
    }
    appFocusName.style.left = x + 'px'; appFocusName.style.top = (y + fontShift('primary', base) * k - lineHeight * (k - 1) / 2) + 'px';
    appFocusName.className = 'app-focus-name is-on';
  }

  function dockGeom(n) {
    var m = DOCK_MODES[S.c.apps], vis = Math.max(1, Math.min(5, n)), shelfW = vis * m.pitch - 8, w = shelfW + 32;
    var broad = n > 5;
    if (n < 0) { w = 912; shelfW = 880; }
    else if (broad) { w = 1728; shelfW = 1696; }
    return { x: Math.round((1920 - w) / 2), y: 908 - m.th - 32, h: m.th + 32, w: w, shelf: shelfW, vis: vis, broad: broad, empty: n < 0, tw: m.tw, th: m.th, pitch: m.pitch };
  }
  /* Five centred: the window moves one tile when focus passes an edge. Broad: keep a
     148px glimpse of the neighbour, as the current dock does. */
  function dockOffset(n, i, g) {
    var off, left, first, glimpse = g.tw / 2;
    if (g.broad) {
      off = scroll.off * g.pitch; left = i * g.pitch;
      if (left - off < (i > 0 ? glimpse : 0)) off = left - (i > 0 ? glimpse : 0);
      if (left + g.tw - off > g.shelf - (i < n - 1 ? glimpse : 0)) off = left + g.tw - g.shelf + (i < n - 1 ? glimpse : 0);
      off = clamp(off, 0, Math.max(0, n * g.pitch - 8 - g.shelf));
      if (!S.reflow) { scroll.off = off / g.pitch; scroll.first = Math.round(scroll.off); }
      return off;
    }
    first = clamp(scroll.first, 0, Math.max(0, n - g.vis));
    if (i < first) first = i;
    if (i > first + g.vis - 1) first = i - g.vis + 1;
    if (!S.reflow) { scroll.first = first; scroll.off = first; }
    return first * g.pitch;
  }
  function dockTileHtml(it) {
    var a = app(it.id), body;
    body = S.c.apps === 'text' ? '' : appMark(a, S.c.apps === 'icons' ? 136 : 120, S.c.apps === 'icons' ? 88 : 72, S.c.apps === 'icons' ? 72 : 58);
    return body + (S.c.apps === 'icons' ? '' : '<span class="label" style="font-size:' + px(dockLabelSize(a.id)) + ';' + scaledLine(S.c.apps === 'text' ? 28 : 128, S.c.apps === 'text' ? 48 : 44, fontShift('primary', dockLabelBase(a.id)), textScale()) + '"><span class="label-ink">' + esc(a.name) + '</span></span>') + '<span class="nudge nudge-l">' + icon('left') + '</span><span class="nudge nudge-r">' + icon('right') + '</span>';
  }
  /* A wide label can reach the shelf before its icon. Check the rendered icon box,
     including during the track's 180ms transition, so both disappear together. */
  function syncDockEdges() {
    var broad = S.c.layout === 'dock', clip = shelf.getBoundingClientRect(), changes = [];
    Array.prototype.forEach.call(track.querySelectorAll('.tile'), function (tile) {
      var content = tile.querySelector(S.c.apps === 'text' ? '.label-ink' : '.mark'), r = content ? content.getBoundingClientRect() : null;
      var outside = broad && r && (r.right <= clip.left || r.left >= clip.right);
      var cls = tile.className.replace(/\s+is-outside-icon/g, '') + (outside ? ' is-outside-icon' : '');
      if (tile.className !== cls) changes.push({ tile: tile, cls: cls });
    });
    changes.forEach(function (change) { change.tile.className = change.cls; });
  }
  function trackDockEdges() {
    dockEdgeFrame = 0;
    if (S.c.layout !== 'dock') return;
    syncDockEdges();
    if (Date.now() < dockEdgeUntil) dockEdgeFrame = window.requestAnimationFrame(trackDockEdges);
  }

  function renderDock(hs) {
    var items = hs.items, n = items.length, empty = !n, g = dockGeom(empty ? -1 : n);
    var anchor = clamp(hs.i, 0, Math.max(0, n - 1)), off = empty ? 0 : dockOffset(n, anchor, g);
    var tileFocus = hs.zone === 'apps', tileSel = hs.zone === 'util' || hs.zone === 'preview';

    dock.className = 'dock' + (empty ? ' is-empty' : '');
    dock.style.left = g.x + 'px'; dock.style.top = g.y + 'px'; dock.style.width = g.w + 'px'; dock.style.height = g.h + 'px';
    dock.style.setProperty('--tile-w', g.tw + 'px'); dock.style.setProperty('--tile-h', g.th + 'px'); dock.style.setProperty('--dock-h', g.h + 'px');
    dock.style.setProperty('--nudge-top', ((g.th - 48) / 2) + 'px');
    dockAnchorCenter = g.x + 16 + anchor * g.pitch - off + g.tw / 2;
    IMG.mat.style.left = (-g.x) + 'px'; IMG.mat.style.top = (-g.y) + 'px';
    IMG.mat.style.transformOrigin = '960px ' + (g.y + g.h / 2) + 'px';
    matScrim.style.left = (-g.x) + 'px'; matScrim.style.top = (SCRIM_Y - g.y) + 'px';
    matScrim.style.transformOrigin = '960px ' + (g.y + g.h / 2 - SCRIM_Y) + 'px';
    shelf.style.width = g.shelf + 'px';
    shelf.className = 'shelf' + (g.broad && off > 0 ? ' fade-l' : '') + (g.broad && off + g.shelf < n * g.pitch - 8 ? ' fade-r' : '');

    keyed(track, items, function (el, it, i) {
      var a = app(it.id), left = i * g.pitch, focus = tileFocus && i === anchor, sel = tileSel && i === anchor;
      var partial = g.broad && (left - off < -1 || left + g.tw - off > g.shelf + 1), lifted = !!hs.lift && i === anchor;
      setContent(el, [it.id, dockLabelSize(it.id), S.c.size, S.c.bg, S.c.apps, homeFont()].join('|'), '<span class="tile-content">' + dockTileHtml(it) + '</span>');
      el.className = 'tile k-app' + (focus ? ' is-focus' : '') + (sel ? ' is-sel' : '') + (partial ? ' is-partial' : '')
        + (a.mark ? '' : ' is-text') + (S.press === it.id ? ' is-press' : '')
        + (lifted ? ' is-lifted' + (hs.lift.fixed || i === 0 ? ' no-l' : '') + (hs.lift.fixed || i === n - 1 ? ' no-r' : '') : '');
      el.style.transform = 'translate3d(' + left + 'px,0,0)';
      el.setAttribute('role', 'button'); el.setAttribute('aria-label', a.name);
      attrs(el, 'app', i, 'home.app.' + it.id);
    });
    track.style.transform = 'translate3d(' + (-off) + 'px,0,0)';
    syncDockEdges();
    if (g.broad) {
      dockEdgeUntil = Date.now() + 220;
      if (!dockEdgeFrame) dockEdgeFrame = window.requestAnimationFrame(trackDockEdges);
    }
    plate.className = 'plate' + (empty || hs.zone === null ? '' : hs.lift ? ' on-lift' : tileFocus ? ' on-focus' : tileSel ? ' on-sel' : '');
    plate.style.transform = 'translate3d(' + (anchor * g.pitch) + 'px,0,0)';

    cueL.style.left = (g.x - 72) + 'px'; cueR.style.left = (g.x + g.w + 24) + 'px';
    cueL.style.top = cueR.style.top = (g.y + g.h / 2 - 24) + 'px';
    cueL.className = 'cue' + (!g.broad && !empty && scroll.first > 0 ? ' is-on' : '');
    cueR.className = 'cue' + (!g.broad && !empty && scroll.first + g.vis < n ? ' is-on' : '');

    renderLiftBar(hs, g.y);
    setHTML(dockEmpty, empty ? '<p>No apps on Home</p><button type="button" tabindex="-1" class="btn' + (hs.zone === 'empty' ? ' is-focus' : '') + '" data-z="empty" data-i="0" data-action="home.add-apps">' + icon('plus') + '<span>Add apps</span></button>' : '');
  }

  /* Each plate keeps a stationary, stage-registered field while its opacity changes.
     Reuse the hidden group for the next label; never animate plate width or position. */
  function renderPhotoPlate(id, width, height, y, state) {
    var key = id + '|' + width + '|' + height + '|' + y, plateEl, fieldEl;
    if (key !== photoPlateKey) {
      phPlates[photoPlateIndex].className = phPlates[photoPlateIndex].className.replace(' is-current', '') + ' is-outgoing';
      photoPlateIndex = 1 - photoPlateIndex;
      plateEl = phPlates[photoPlateIndex]; fieldEl = phFields[photoPlateIndex];
      plateEl.className = 'ph-plate is-preparing';
      plateEl.style.width = width + 'px'; plateEl.style.height = height + 'px';
      plateEl.style.transform = 'translate3d(0,' + y + 'px,0)';
      fieldTransform(fieldEl, 112, y, width, height);
      plateEl.offsetWidth; // Establish zero opacity before the incoming crossfade.
      photoPlateKey = key;
    }
    fieldTransform(phFields[photoPlateIndex], 112, y, width, height);
    phPlates[photoPlateIndex].className = 'ph-plate is-current' + (state ? ' ' + state : '');
  }
  function fieldTransform(el, x, y, width, height) {
    el._placement = { x: x, y: y, width: width, height: height };
    el.style.transformOrigin = (x + width / 2) + 'px ' + (y + height / 2) + 'px';
    el.style.transform = 'translate3d(' + (-x) + 'px,' + (-y) + 'px,0)' + (S.c.bg === 'photo' && S.c.material === 'tint' && !REDUCED_MOTION ? ' scale(1.04)' : '');
  }
  function renderList(hs) {
    var items = hs.items, n = items.length, anchor = clamp(hs.i, 0, Math.max(0, n - 1)), first, width, y, plateState;
    var rowFocus = hs.zone === 'apps', remembered = hs.zone === 'util' || hs.zone === 'preview';
    first = clamp(scroll.photo, anchor - 3, anchor - 1);
    first = clamp(first, 0, Math.max(0, n - PH_FULL));
    scroll.photo = first;
    width = (items[anchor] ? listPlateWidth(items[anchor].id) : 360) + (hs.lift ? 64 : 0); // Room for the held row's arrows.
    phList.style.height = PH_HEIGHT + 'px';
    phRows.style.top = '148px';
    keyed(phRows, items, function (row, it, i) {
      var typography = photoLabel(it.id), icons = S.c.apps === 'icons', markImage, body = '';
      if (S.c.apps !== 'text') body += appMark(app(it.id), icons ? 88 : 84, icons ? 88 : 64, icons ? 72 : 54);
      if (!icons) body += '<span class="ph-name" style="font-size:' + typography.size + 'px;top:' + typography.top + 'px;line-height:' + typography.lineHeight + 'px">' + esc(app(it.id).name) + '</span>';
      setContent(row, it.id + '|' + typography.size + '|' + S.c.bg + '|' + S.c.apps + '|' + homeFont(), '<span class="ph-group">' + body + '</span><span class="ph-move ph-move-up">' + icon('up') + '</span><span class="ph-move ph-move-down">' + icon('down') + '</span>');
      markImage = row.querySelector('.mark img');
      if (markImage) {
        markImage.onerror = function () { this.style.visibility = 'hidden'; };
        if (markImage.complete && !markImage.naturalWidth) markImage.style.visibility = 'hidden';
      }
      row.className = 'ph-row k-app' + (rowFocus && i === anchor ? ' is-focus' : '') + (remembered && i === anchor ? ' is-sel' : '') + (S.press === it.id ? ' is-press' : '')
        + (hs.lift && i === anchor ? ' is-lifted' + (hs.lift.fixed || i === 0 ? ' no-up' : '') + (hs.lift.fixed || i === n - 1 ? ' no-down' : '') : '');
      row.style.width = (hs.lift && i === anchor ? width : 1200) + 'px'; row.style.height = PH_PITCH + 'px';
      row.style.transform = 'translate3d(0,' + (i * PH_PITCH) + 'px,0)';
      row.setAttribute('role', 'button'); row.setAttribute('aria-label', app(it.id).name);
      attrs(row, 'app', i, 'home.app.' + it.id);
    });
    phRows.style.transform = 'translate3d(0,' + (-first * PH_PITCH) + 'px,0)';
    y = PH_TOP + 1 + (anchor - first) * PH_PITCH;
    plateState = !n || hs.zone === null ? '' : hs.lift ? 'on-lift' : S.c.focus === 'glass' && rowFocus ? 'on-focus' : S.c.focus === 'glass' && remembered ? 'on-sel' : '';
    renderPhotoPlate(items[anchor] ? items[anchor].id : '', width, 134, y, plateState);
    if (hs.lift) renderLiftBar(hs, null, items.map(function (it, i) {
      // A held icon-only row has its name drawn beside it.
      var right = 112 + (i === anchor ? width : listPlateWidth(it.id));
      if (i === anchor && S.c.apps === 'icons') right += 24 + Math.ceil(textWidth(app(it.id).name, 40 * textScale(), 500, -.6, 'primary') + 8);
      return { top: PH_TOP + 1 + (i - first) * PH_PITCH, right: right };
    }).filter(function (r) { return r.top > PH_TOP - PH_PITCH && r.top < 1080; }));
    else renderLiftBar(hs, null);
    phEmpty.className = 'ph-empty' + (n ? '' : ' is-on');
    setHTML(phEmpty, n ? '' : '<p>No apps on Home</p><button type="button" tabindex="-1" class="btn" data-z="empty" data-i="0" data-action="home.add-apps">' + icon('plus') + '<span>Add apps</span></button>');
  }

  /* Sheets: a frame is built once per view/mode; fill() updates its slots. Persistent
     scrollers let transforms animate. */
  function renderSheet(t, sheet) {
    var v = V[t.id], key;
    sheetEl.hidden = !(sheet || isSettingsDetail(t));
    sheetView.hidden = !sheet;
    if (sheet) sheetView.setAttribute('aria-modal', 'true');
    else sheetView.removeAttribute('aria-modal');
    sceneEl.setAttribute('aria-hidden', sheet || isSettingsDetail(t) ? 'true' : 'false');
    if (!sheet) { sheetView.innerHTML = ''; sheetKey = ''; return; }
    key = t.id + '|' + (t.mode || '') + '|' + (t.msg || '') + '|' + S.c.bg;
    if (key !== sheetKey) {
      sheetView.innerHTML = FRAMES[t.id](t);
      sheetKey = key; slotEls = {};
      Array.prototype.forEach.call(sheetView.querySelectorAll('[data-slot]'), function (el) { slotEls[el.getAttribute('data-slot')] = el; });
    }
    FILLS[t.id](t, slotEls);
  }
  function renderAppearance(t) {
    appearanceEl.hidden = !isSettingsDetail(t);
    if (appearanceEl.hidden) { appearanceEl.removeAttribute('aria-modal'); return; }
    appearanceEl.setAttribute('aria-modal', 'true');
    if (t.id === 'wallpaper') { renderWallpaper(t); return; }
    if (t.id === 'reader') { renderReader(t); return; }
    V.appearance.norm(t);
    appearanceEl.className = 'appearance detail-' + t.group;
    appearanceRows.className = 'appearance-rows';
    appearanceTitle.textContent = DETAIL_NAMES[t.group];
    var at = detailLocation(t), selected = at.item, error = S.lookError, status = '', hint;
    function command(item, inner, cls) {
      var applied = item.axis && S.c[item.axis] === item.value;
      var loading = !!(item.axis && S.pending && S.pending.target[item.axis] === item.value && S.pending.row === item.axis);
      return '<button type="button" tabindex="-1" class="setting-choice' + (cls ? ' ' + cls : '') + (t.f.action === item.action ? ' is-focus' : '') + (item.disabled ? ' is-disabled' : '') + (applied ? ' is-applied' : '') + (loading ? ' is-loading' : '') + '"'
        + (item.axis ? ' role="radio" aria-checked="' + !!applied + '"' : '') + ' aria-label="' + esc(item.axis && item.value === 'both' ? 'Icons and text' : item.label) + '" aria-disabled="' + !!item.disabled + '" aria-busy="' + loading + '"'
        + ' data-z="detail" data-i="0" data-id="' + item.action + '" data-action="' + item.action + '">' + inner
        + (item.axis ? '<span class="setting-tick" aria-hidden="true">' + (applied ? icon('check') : '') + '</span>' : '') + '</button>';
    }
    setHTML(appearanceBack, command({ action: 'settings.back', label: parentName(t) }, icon('left') + '<span>' + parentName(t) + '</span>', 'setting-back'));
    setHTML(appearanceRows, detailSections(t).map(function (section) {
      return '<section class="setting-section' + (section.horizontal ? ' is-horizontal' : '') + ' section-' + section.id + '">'
        + (section.title ? '<h3 class="setting-label" id="setting-' + section.id + '">' + section.title + '</h3>' : '')
        + '<div class="setting-options"' + (section.items[0].axis ? ' role="radiogroup" aria-label="' + esc(section.title || LOOK_NAMES[section.id] || DETAIL_NAMES[t.group]) + '"' : '') + '>'
        + section.items.map(function (item) {
          var swatch = item.axis === 'bg', body = '';
          if (swatch || item.thumbnail) body += item.value === 'light' || item.value === 'dark'
            ? '<span class="setting-swatch swatch-' + item.value + '" aria-hidden="true"></span>'
            : '<img class="setting-swatch" src="' + wallDir(S.c.wall) + S.c.wall + '-thumb.jpg" alt="">';
          body += '<span class="setting-copy"><span class="setting-name">' + esc(item.label) + '</span>'
            + (item.description ? '<span class="setting-description">' + esc(item.description) + '</span>' : '') + '</span>';
          if (!item.axis) body += icon('right', 'setting-forward');
          return command(item, body, item.description ? 'has-description' : '');
        }).join('') + '</div>'
        + (section.reason ? '<p class="setting-reason">' + esc(section.reason) + '</p>' : '') + '</section>';
    }).join(''));
    if (S.pending) status = '<p>Loading ' + esc(S.pending.row === 'font' ? FONTS[S.pending.target.font].name : 'your choice') + '…</p><p>Back cancels this change.</p>';
    else if (error) {
      status = '<p class="setting-error">' + (error.type === 'save' ? 'Couldn’t save this change.' : error.type === 'font' ? 'Couldn’t load ' + esc(FONTS[error.font].name) + '.' : 'Couldn’t load this appearance.') + ' Your current choice is kept.</p>'
        + command({ action: 'settings.retry', label: 'Try again' }, '<span>Try again</span>', 'setting-retry');
    }
    setHTML(appearanceStatus, status);
    hint = selected.disabled ? '' : selected.action === 'settings.back' ? 'Return to ' + parentName(t) : selected.action === 'settings.retry' ? 'Retry this change' : selected.axis === 'order' && selected.value === 'recent' ? 'Put the app you opened last first' : selected.axis ? 'Apply selected setting' : selected.action === 'background.wallpaper' ? 'Choose a wallpaper' : selected.action === 'background.rotation' ? 'Choose a rotation interval' : selected.action === 'background.photos' ? 'Choose where photos come from' : selected.action === 'background.another' ? 'Show another random photo'
      : selected.action === 'weather.city' ? 'Search for a city'
      : selected.action === 'about.whatsnew' ? 'Read what’s new' : selected.action === 'about.privacy' ? 'Read the privacy policy' : selected.action.indexOf('about.') === 0 ? 'Show a code to scan with your phone' : 'Open on the TV';
    setHTML(appearanceDesc, hint ? '<span class="remote-key">OK</span><span>' + esc(hint) + '</span>' : '');
  }
  function renderReader(t) {
    var link = readerLink(t.page), body, more;
    appearanceEl.className = 'appearance detail-reader' + (link ? ' reader-link' : '');
    appearanceTitle.textContent = link ? link.label : t.page === 'privacy' ? 'Privacy Policy' : 'What’s New';
    appearanceRows.className = 'appearance-rows reader';
    setHTML(appearanceBack, '<button type="button" tabindex="-1" class="setting-choice setting-back' + (t.f.zone === 'back' ? ' is-focus' : '') + '" data-z="reader-back" data-action="reader.back">' + icon('left') + '<span>About</span></button>');
    setHTML(appearanceStatus, '');
    if (link) {
      setHTML(appearanceRows, '<div class="reader-code"><img src="assets/about/' + link.id + '.svg" alt="QR code for ' + esc(link.shown) + '"></div>'
        + '<div class="reader-link-copy"><p class="reader-line">' + esc(link.line) + '</p><p class="reader-url">' + esc(link.shown) + '</p>'
        + '<p class="reader-scan">Scan the code with your phone’s camera to open it there.</p></div>');
      setHTML(appearanceDesc, '<span class="remote-key">OK</span><span>Return to About</span>');
      return;
    }
    // Generated from the project's own Markdown at build time, so it is trusted HTML.
    setHTML(appearanceRows, '<div class="reader-body' + (t.f.zone === 'text' ? ' is-focus' : '') + '" role="document" aria-label="' + (t.page === 'privacy' ? 'Privacy Policy' : 'What’s New') + '" data-z="reader-text" data-i="0" data-action="reader.text">'
      + '<div class="reader-text">' + (t.page === 'privacy' ? ABOUT.privacy : ABOUT.whatsNew) + '</div></div>');
    body = appearanceRows.firstChild;
    t.scroll = Math.min(t.scroll, Math.max(0, body.scrollHeight - body.clientHeight));
    body.scrollTop = t.scroll;
    more = body.scrollHeight - body.clientHeight - t.scroll > 1;
    body.className = 'reader-body' + (t.f.zone === 'text' ? ' is-focus' : '') + (more ? ' has-more' : '');
    setHTML(appearanceDesc, t.f.zone === 'back' ? '<span class="remote-key">OK</span><span>Return to About</span>'
      : '<span class="remote-key">' + icon('up') + icon('down') + '</span><span>' + (more || t.scroll ? 'Scroll' : 'Up returns to About') + '</span>');
  }
  function renderWallpaper(t) {
    V.wallpaper.norm(t);
    appearanceEl.className = 'appearance detail-wallpaper';
    appearanceTitle.textContent = 'Wallpaper';
    appearanceRows.className = 'appearance-rows wallpaper-picker';
    setHTML(appearanceBack, '<button type="button" tabindex="-1" class="setting-choice setting-back' + (t.f.zone === 'back' ? ' is-focus' : '') + '" data-z="wall-back" data-action="wallpaper.back">' + icon('left') + '<span>Background</span></button>');
    setHTML(appearanceRows, '<div class="wallpaper-edge wallpaper-before" aria-hidden="true">' + icon('up') + '</div><div class="wallpaper-list" role="radiogroup" aria-label="Wallpaper"><div class="wallpaper-rows"></div></div><div class="wallpaper-edge wallpaper-after" aria-hidden="true">' + icon('down') + '</div>');
    var rows = appearanceRows.querySelector('.wallpaper-rows'), shown = wall(S.wallShown) || wall(S.c.wall), candidate = t.walls[t.i], status, note, hint;
    keyed(rows, t.walls.map(function (w) { return { key: w.id, wall: w }; }), function (row, item, i) {
      var visible = i >= t.top && i < t.top + WALL_VISIBLE, w = item.wall, image;
      setContent(row, w.id + '|' + visible, '<span class="wallpaper-thumb">' + (visible ? '<img src="' + (w.base || WP) + w.id + '-thumb.jpg" alt="">' : '') + '</span><span class="setting-copy"><span class="setting-name">' + esc(w.name) + '</span></span><span class="setting-tick" aria-hidden="true"></span>');
      row.className = 'setting-choice wallpaper-choice' + (t.f.zone === 'photo' && t.i === i ? ' is-focus' : '') + (w.id === S.c.wall ? ' is-applied' : '');
      row.style.transform = 'translate3d(0,' + (i * WALL_ROW) + 'px,0)'; row.style.visibility = visible ? 'visible' : 'hidden';
      row.setAttribute('role', 'radio'); row.setAttribute('tabindex', '-1'); row.setAttribute('aria-label', w.name);
      row.setAttribute('aria-checked', String(w.id === S.c.wall)); row.setAttribute('aria-posinset', String(i + 1)); row.setAttribute('aria-setsize', String(t.walls.length));
      row.setAttribute('aria-busy', String(t.previewDue === w.id || S.wallPending === w.id));
      attrs(row, 'wall-choice', i, 'wallpaper.choose.' + w.id);
      setHTML(row.querySelector('.setting-tick'), w.id === S.c.wall ? icon('check') : '');
      image = row.querySelector('img');
      if (image && !image._wallBound) {
        image._wallBound = true;
        image.onerror = function () { this.parentNode.className = 'wallpaper-thumb is-missing'; };
        if (image.complete && !image.naturalWidth) image.onerror();
      }
    });
    rows.style.transform = 'translate3d(0,' + (-t.top * WALL_ROW) + 'px,0)';
    appearanceRows.querySelector('.wallpaper-before').className = 'wallpaper-edge wallpaper-before' + (t.top > 0 ? ' is-on' : '');
    appearanceRows.querySelector('.wallpaper-after').className = 'wallpaper-edge wallpaper-after' + (t.top + WALL_VISIBLE < t.walls.length ? ' is-on' : '');
    note = t.previewDue ? 'Preparing ' + candidate.name + '…' : S.wallPending ? (t.applyPending ? 'Applying ' : 'Loading ') + candidate.name + '…' : shown.id === S.c.wall ? 'Applied' : 'Preview';
    if (t.failedId) note = S.err ? 'Couldn’t save ' + wall(t.failedId).name + '.' : 'Couldn’t load ' + wall(t.failedId).name + '.';
    status = '<p class="wallpaper-preview-name"><span>' + esc(shown.name) + '</span><span class="wallpaper-count">' + (Math.max(0, t.walls.indexOf(shown)) + 1) + ' of ' + t.walls.length + '</span></p><p class="wallpaper-preview-state' + (t.failedId ? ' setting-error' : '') + '">' + esc(note) + '</p>';
    if (t.failedId) status += '<button type="button" tabindex="-1" class="setting-choice setting-retry' + (t.f.zone === 'retry' ? ' is-focus' : '') + '" data-z="wall-retry" data-action="wallpaper.retry">Try again</button>';
    setHTML(appearanceStatus, status);
    hint = t.f.zone === 'back' ? 'Return to Background' : t.f.zone === 'retry' ? 'Retry this photo' : 'Apply selected photo';
    if (t.f.zone === 'photo' && candidate.id === S.c.wall && !S.pending && !t.failedId) hint = '';
    setHTML(appearanceDesc, hint ? '<span class="remote-key">OK</span><span>' + hint + '</span>' : '');
  }
  /* Keep the retry or membership state on the focused control. The stage-level line
     shares its position without changing the control's identity or key behaviour. */
  function renderFocusStatus(t) {
    // A panel of its own, or a held app, whose key bar already says a save failed.
    if (isSettingsDetail(t) || t.lift) { focusStatus.className = 'focus-status'; return; }
    var root = sheetEl.hidden ? homeEl : sheetEl, active = root.querySelectorAll('.is-focus[data-action]'), target = null, text = S.err ? 'Not saved. OK tries again.' : '', i, r, sr, scale, x, y, w, action, solid, photoRow;
    Array.prototype.forEach.call(stage.querySelectorAll('.has-local-status'), function (el) { el.className = el.className.replace(/\s+has-local-status/g, ''); });
    for (i = 0; i < active.length; i++) if (renderedAction(active[i])) { target = active[i]; break; }
    if (!target || !text) { focusStatus.className = 'focus-status'; return; }
    if (target.parentNode === utilsEl && utilsEl.className.indexOf('is-icons') >= 0) { renderUtilFocusLabel(target); focusStatus.className = 'focus-status'; return; }
    // The editor's icon buttons are too narrow for a line of text; its header already carries the status.
    if (/(?:^|\s)er-rm(?:\s|$)/.test(target.className)) { focusStatus.className = 'focus-status'; return; }
    photoRow = S.c.layout === 'list' && target.className.indexOf('ph-row') >= 0;
    target.className += ' has-local-status';
    action = target.getAttribute('data-action');
    r = target.getBoundingClientRect(); sr = stage.getBoundingClientRect(); scale = sr.width / 1920 || 1;
    x = (r.left - sr.left) / scale; y = (r.top - sr.top) / scale; w = r.width / scale;
    if (photoRow) { x = 112 + parseFloat(phPlates[photoPlateIndex].style.width) + 24; y += (r.height / scale - 28) / 2; w = 400; }
    else y += action.indexOf('home.app.') === 0 ? 171 : 40;
    solid = /(?:^|\s)(?:u|btn|set-row)(?:\s|$)/.test(target.className) && target.parentNode !== utilsEl && target.parentNode.className.indexOf('s-head') < 0;
    focusStatus.className = 'focus-status is-on' + (solid ? ' dark-ink' : '') + (photoRow ? ' photo-status' : '');
    focusStatus.textContent = text;
    focusStatus.style.left = clamp(x + 8, 112, 1808 - Math.min(w - 16, 800)) + 'px';
    focusStatus.style.top = clamp(y, 72, 988) + 'px';
    focusStatus.style.width = Math.min(w - 16, 800) + 'px';
  }
  function headButtons(list, fi, prefix) {
    return list.map(function (b, i) {
      return '<button type="button" tabindex="-1" class="btn' + (i === fi ? ' is-focus' : '') + (b[2] ? ' ' + b[2] : '') + '" data-z="head" data-i="' + i + '" data-action="' + prefix + '.' + b[0] + '" aria-label="' + esc(b[0] === 'undo' ? undoCaption() : b[1]) + '">' + (b[3] ? icon(b[3]) : '') + '<span>' + b[1] + '</span></button>';
    }).join('');
  }
  var FRAMES = {
    apps: function () {
      return '<h2 class="s-title" data-slot="title"></h2><p class="s-sub" data-slot="sub"></p><div class="s-head" data-slot="head"></div>'
        + '<div class="grid-view" data-slot="view"><div class="grid-in" data-slot="grid"></div></div>'
        + '<div class="row-cue grid-before" data-slot="before" aria-hidden="true">' + icon('up') + '</div><div class="row-cue grid-after" data-slot="after" aria-hidden="true">' + icon('down') + '</div>';
    },
    editor: function () {
      return '<h2 class="s-title">Apps on Home</h2><p class="s-sub" data-slot="sub"></p><div class="s-head" data-slot="head"></div>'
        + '<p class="s-label z-home" data-slot="lh"></p><p class="s-label z-other">Not on Home</p>'
        + '<div class="ed-home" data-slot="home"></div><div class="ed-order-break" data-slot="break">Then scroll</div><div class="ed-other-view" data-slot="ov"><div class="ed-other" data-slot="other"></div></div><div class="ed-origin" data-slot="origin"></div>'
        + '<div class="row-cue editor-before" data-slot="otherBefore" aria-hidden="true">' + icon('up') + '</div><div class="row-cue editor-after" data-slot="otherAfter" aria-hidden="true">' + icon('down') + '</div>';
    },
    city: function () { return '<h2 class="s-title">Weather city</h2><p class="city-query" data-slot="query" aria-live="polite"></p><div class="city-keys" data-slot="keys"></div><p class="city-status" data-slot="status" aria-live="polite"></p><div class="city-results" data-slot="results" role="listbox" aria-label="Cities found"></div>'; },
    settings: function () { return '<h2 class="s-title">Settings</h2><div class="settings-overview" data-slot="list"></div><p class="settings-overview-hint"><span class="remote-key">OK</span><span>Open selected group</span></p>'; },
    message: function (t) {
      var m = messageContent(t);
      return '<h2 class="msg-title">' + esc(m.title) + '</h2><p class="msg-line">' + esc(m.line) + '</p><p class="msg-note">' + esc(m.note) + '</p><div class="msg-acts" data-slot="acts"></div>';
    }
  };
  function gridTileHtml(id) {
    var a = app(id), state = onHome(id) ? badge(true) + '<span>On Home</span>' : '';
    return '<span class="panel-content">' + appMark(a, 120, 72, 58) + '<span class="label">' + esc(a.name) + '</span></span><span class="state">' + state + '</span>';
  }
  var FILLS = {
    apps: function (t, el) {
      var f = t.f, items = appsItems(), n = items.length, rows = Math.ceil(n / COLS), vis = 3, row = Math.floor(f.i / COLS);
      setHTML(el.title, 'All apps');
      setHTML(el.sub, esc(catalog.loading ? 'Loading installed apps…' : catalog.error || (!n ? 'No installed apps found.' : '')));
      setHTML(el.head, headButtons(appsHead(), f.zone === 'head' ? 0 : -1, 'apps'));
      el.head.className = 's-head' + (f.zone === 'head' ? ' is-awake' : '');
      if (f.zone === 'grid') { if (row < t.top) t.top = row; if (row > t.top + vis - 1) t.top = row - vis + 1; }
      t.top = clamp(t.top, 0, Math.max(0, rows - vis));
      keyed(el.grid, items.map(function (id) { return { key: id, id: id }; }), function (tile, it, i) {
        var focus = f.zone === 'grid' && i === f.i;
        setContent(tile, [it.id, app(it.id).name, onHome(it.id)].join('|'), gridTileHtml(it.id));
        tile.className = 'gt' + (focus ? ' is-focus' : '');
        tile.style.transform = 'translate3d(' + ((i % COLS) * GRID_COL) + 'px,' + (Math.floor(i / COLS) * GRID_ROW) + 'px,0)';
        tile.setAttribute('role', 'button'); tile.setAttribute('aria-label', app(it.id).name);
        attrs(tile, 'grid', i, 'apps.open.' + it.id);
      });
      el.grid.style.transform = 'translate3d(0,' + (-t.top * GRID_ROW) + 'px,0)';
      el.view.className = 'grid-view' + (t.top > 0 ? ' more-before' : '') + (rows - t.top > vis ? ' more-after' : '');
      el.before.className = 'row-cue grid-before' + (t.top > 0 ? ' is-on' : '');
      el.after.className = 'row-cue grid-after' + (rows - t.top > vis ? ' is-on' : '');
    },
    editor: function (t, el) {
      var f = t.f, H = t.lifted ? t.lifted.order : S.c.home, O = otherGroups(), list = O.recent.concat(O.rest), full = S.c.home.length >= CAP;
      var entries = [], ys = [], y = 0, yf, minTop, maxTop = 0, rowEnd, before = false, afterRows = false, homeOff;
      var hint = catalog.error ? catalog.error : catalog.loading ? 'Loading installed apps…' : f.zone === 'head' && f.h === 0 ? undoCaption() : S.note && S.note !== FULL && S.note !== LAST ? S.note : f.zone === 'home' && f.part === 'remove' ? (H.length <= 1 ? LAST : 'Remove ' + app(H[f.i]).name + ' from Home. It stays installed.')
        : f.zone === 'other' && list[f.j] ? (full ? FULL : 'Add ' + app(list[f.j]).name + ' to Home.') : '';
      setHTML(el.sub, editStatus(hint, t.lifted ? 'Moving ' + app(t.lifted.id).name + '. OK places it, Back puts it back.' : ''));
      setHTML(el.head, headButtons([['undo', 'Undo', S.undo.length ? '' : 'is-idle', 'undo'], ['done', 'Done', '', 'check']], f.zone === 'head' ? f.h : -1, 'editor'));
      el.head.className = 's-head' + (f.zone === 'head' ? ' is-awake' : '');
            // More apps than fit: the column follows the focused row.
      if (f.zone === 'home' || t.lifted) t.homeTop = clamp(t.homeTop, f.i - ED_HOME_VISIBLE + 1, f.i);
      t.homeTop = clamp(t.homeTop, 0, Math.max(0, H.length - ED_HOME_VISIBLE)); homeOff = editorHomeY(t.homeTop);
setHTML(el.lh, 'On Home <span class="s-count">' + S.c.home.length + ' of ' + CAP + (H.length > ED_HOME_VISIBLE ? t.homeTop > 0 ? t.homeTop + ED_HOME_VISIBLE < H.length ? ' · more above and below' : ' · more above' : ' · more below' : '') + '</span>');
      el['break'].className = 'ed-order-break' + (H.length > editorCut() && t.homeTop <= editorCut() ? ' is-on' : '');
      el['break'].style.top = (264 + editorCut() * ED_ROW - homeOff) + 'px';

      keyed(el.home, H.map(function (id) { return { key: id, id: id }; }), function (row, it, i) {
        var a = app(it.id), here = f.zone === 'home' && i === f.i, lifted = !!t.lifted && i === f.i;
        setContent(row, it.id, '<div class="er-name" role="button"><span class="panel-content"><span class="er-num"></span>' + smallMark(a) + '<span class="er-text">' + esc(a.name) + '</span><span class="er-move">' + icon('updown') + '</span></span></div><div class="er-rm" role="button"><span></span></div>');
        row.className = 'er' + (here ? ' is-active' : '') + (lifted ? ' is-lifted' : '');
        row.style.transform = 'translate3d(' + (lifted ? 16 : 0) + 'px,' + (editorHomeY(i) - homeOff) + 'px,0)';
        row.style.visibility = i >= t.homeTop && i < t.homeTop + ED_HOME_VISIBLE ? 'visible' : 'hidden';
        row.querySelector('.er-num').textContent = String(i + 1);
        row.firstChild.className = 'er-name' + (here && (f.part === 'name' || lifted) ? ' is-focus' : '');
        row.lastChild.className = 'er-rm' + (here && f.part === 'remove' && !lifted ? ' is-focus' : '') + (H.length <= 1 ? ' is-limit' : '');
        setHTML(row.lastChild.firstChild, icon('minus'));
        row.lastChild.setAttribute('aria-label', H.length <= 1 ? LAST : 'Remove ' + a.name + ' from Home');
        attrs(row.firstChild, 'name', i, 'editor.move.' + it.id);
        attrs(row.lastChild, 'remove', i, 'editor.remove.' + it.id);
      });
      el.origin.className = 'ed-origin' + (t.lifted && t.lifted.from !== f.i && t.lifted.from >= t.homeTop && t.lifted.from < t.homeTop + ED_HOME_VISIBLE ? ' is-on' : '');
      if (t.lifted) el.origin.style.transform = 'translate3d(0,' + (264 + editorHomeY(t.lifted.from) + 16 - homeOff) + 'px,0)';

      if (O.recent.length) { entries.push({ key: 'sep-recent', sep: 'Recently removed', y: y }); y += ED_SEP; }
      O.recent.forEach(function (id) { entries.push({ key: id, id: id, y: y }); ys.push(y); y += ED_ROW; });
      if (O.recent.length && O.rest.length) { entries.push({ key: 'sep-rest', sep: 'Other installed apps', y: y }); y += ED_SEP; }
      O.rest.forEach(function (id) { entries.push({ key: id, id: id, y: y }); ys.push(y); y += ED_ROW; });
      if (f.zone === 'other' && ys.length) {
        yf = ys[f.j] - (O.recent.length && (f.j === 0 || f.j === O.recent.length) ? ED_SEP : 0);
        if (yf < t.top) t.top = yf;
        if (ys[f.j] + 72 > t.top + ED_VIEW) {
          minTop = ys[f.j] + 72 - ED_VIEW;
          entries.some(function (it) { if (it.y < minTop) return false; t.top = it.y; return true; });
        }
      }
      entries.some(function (it) { if (it.y < Math.max(0, y - ED_VIEW)) return false; maxTop = it.y; return true; });
      t.top = clamp(t.top, 0, maxTop);
      keyed(el.other, entries, function (row, it) {
        var j, focus, a;
        row.style.transform = 'translate3d(0,' + it.y + 'px,0)';
        rowEnd = it.y + (it.sep ? ED_SEP : 72);
        row.style.visibility = it.y >= t.top && rowEnd <= t.top + ED_VIEW ? 'visible' : 'hidden';
        before = before || it.y < t.top; afterRows = afterRows || rowEnd > t.top + ED_VIEW;
        if (it.sep) { setContent(row, 'sep|' + it.sep, esc(it.sep)); row.className = 'eo-sep'; return; }
        j = list.indexOf(it.id); focus = f.zone === 'other' && j === f.j; a = app(it.id);
        setContent(row, it.id, '<span class="panel-content">' + smallMark(a) + '<span class="eo-text">' + esc(a.name) + '</span><span class="eo-verb"></span></span>');
        setHTML(row.querySelector('.eo-verb'), '<span class="verb' + (full ? ' is-off' : '') + '">' + icon('plus') + '</span>');
        row.className = 'eo' + (focus ? ' is-focus' : '');
        row.setAttribute('role', 'button'); row.setAttribute('aria-label', full ? a.name + '. ' + FULL : 'Add ' + a.name + ' to Home');
        attrs(row, 'other', j, 'editor.add.' + it.id);
      });
      el.other.style.transform = 'translate3d(0,' + (-t.top) + 'px,0)';
      el.ov.className = 'ed-other-view';
      el.otherBefore.className = 'row-cue editor-before' + (before ? ' is-on' : '');
      el.otherAfter.className = 'row-cue editor-after' + (afterRows ? ' is-on' : '');
    },
    city: function (t, el) {
      var f = t.f, n = t.results.length;
      setHTML(el.query, t.q ? '<span class="city-text">' + esc(t.q).replace(/ /g, '&nbsp;') + '</span><span class="city-caret" aria-hidden="true"></span>' : '<span class="city-hint">Type the first letters of a city</span>');
      setHTML(el.keys, CITY_KEYS.map(function (key, i) {
        var label = key === 'space' ? 'Space' : key === 'delete' ? 'Delete' : key;
        return '<button type="button" tabindex="-1" class="city-key' + (key.length > 1 ? ' is-word' : '') + (f.zone === 'keys' && f.k === i ? ' is-focus' : '') + '" data-z="key" data-i="' + i + '" data-action="city.key.' + key.toLowerCase() + '" aria-label="' + label + '">' + label + '</button>';
      }).join(''));
      setHTML(el.status, esc(S.err ? 'Couldn’t save. Nothing changed.' : t.error || (t.loading ? 'Searching…' : t.q.trim().length < 2 ? 'Results appear here after two letters.' : n ? 'Right reaches the results. OK chooses one.' : 'No city found. Check the spelling.')));
      setHTML(el.results, t.results.map(function (c, i) {
        var where = [c.region !== c.name ? c.region : '', c.country].filter(Boolean).join(', ');
        return '<button type="button" tabindex="-1" role="option" class="city-result' + (f.zone === 'results' && f.r === i ? ' is-focus' : '') + '" data-z="result" data-i="' + i + '" data-action="city.result.' + i + '"><span class="city-name">' + esc(c.name) + '</span><span class="city-where">' + esc(where) + '</span></button>';
      }).join(''));
    },
    settings: function (t, el) {
      var html = '', rows = settingsRows();
      // More than six groups (Weather and About on Android TV) use shorter rows, so all fit above the hint.
      el.list.className = 'settings-overview' + (rows.length > 6 ? ' is-compact' : '') + (rows.length > 8 ? ' is-dense' : '');
      rows.forEach(function (r) {
        html += '<button type="button" tabindex="-1" class="settings-group' + (r.id === t.f.id ? ' is-focus' : '') + '" data-z="row" data-i="0" data-id="' + r.id + '" data-action="settings.' + (r.id === 'editor' ? 'editor' : 'group.' + r.id) + '"><span class="settings-group-copy"><span class="settings-group-name">' + esc(r.label) + '</span><span class="settings-group-value">' + esc(r.value) + '</span></span>' + icon('right') + '</button>';
      });
      setHTML(el.list, html);
    },
    message: function (t, el) {
      setHTML(el.acts, messageContent(t).actions.map(function (a, i) {
        return '<button type="button" tabindex="-1" class="btn' + (i === t.f.b ? ' is-focus' : '') + '" data-z="act" data-i="' + i + '" data-action="message.' + a[0] + '"><span>' + esc(a[1]) + '</span></button>';
      }).join(''));
    }
  };

  /* ---------- Atomic appearance bundles ---------- */
  var wallToken = 0, committedBundle = null, reflowToken = 0, fontSwitchToken = 0;
  function registeredMaterial(id) { return S.c.bg === 'photo' && S.c.material === 'soft' && !!wall(id); }
  function matSrc(id, material) { return materialDir(id) + id + (material === 'soft' ? '-study-soft.jpg' : material === 'tint' ? '-field-clear.jpg' : '-field-frost.jpg'); }
  function fieldSrc(id, material) { return materialDir(id) + id + (material === 'soft' ? '-field-blur.jpg' : material === 'tint' ? '-field-clear.jpg' : '-field-frost.jpg'); }
  function makeImg(cls, src) { var im = document.createElement('img'); im.className = cls; im.alt = ''; im._src = src; im.src = src; return im; }
  function whenReady(im, done) {
    var fin = false, timer = setTimeout(function () { finish(false); }, 8000);
    function finish(ok) { if (fin) return; fin = true; clearTimeout(timer); done(ok); }
    function ready() { if (im.decode) im.decode().then(function () { finish(true); }, function () { finish(false); }); else finish(true); }
    if (im.complete) { if (im.naturalWidth) ready(); else finish(false); }
    else { im.onload = ready; im.onerror = function () { finish(false); }; }
  }
  function swapImg(k, im) { var old = IMG[k]; if (old === im) return; im.style.cssText = old.style.cssText; if (old.id) im.id = old.id; old.parentNode.replaceChild(im, old); IMG[k] = im; }
  function bundleKey(look) { return look.wall + '|' + look.material; }
  function loadBundle(look, token, done) {
    var imgs = { photo: makeImg('photo', wallDir(look.wall) + look.wall + '.jpg'), bg: makeImg('sheet-bg', wallDir(look.wall) + look.wall + '-panel.jpg') }, keys, left, allOk = true;
    imgs.mat = makeImg('mat-img', matSrc(look.wall, look.material));
    imgs.field = makeImg('ph-field-img', fieldSrc(look.wall, look.material));
    imgs.fieldAlt = makeImg('ph-field-img', fieldSrc(look.wall, look.material));
    imgs.utility = makeImg('ph-field-img', fieldSrc(look.wall, look.material));
    imgs.utilityAlt = makeImg('ph-field-img', fieldSrc(look.wall, look.material));
    keys = Object.keys(imgs); left = keys.length;
    keys.forEach(function (k) { whenReady(imgs[k], function (ok) {
      allOk = allOk && ok;
      if (--left || token !== wallToken) return;
      done(allOk ? { key: bundleKey(look), imgs: imgs } : null);
    }); });
  }
  function installBundle(bundle, look, previewOnly) {
    if (bundle) {
      Object.keys(bundle.imgs).forEach(function (k) { if (!previewOnly || k !== 'bg') swapImg(k, bundle.imgs[k]); });
      S.bundleKey = bundle.key;
    }
    S.shown = { bg: look.bg, wall: look.wall, material: look.material, font: look.font };
    phFields.concat(utFields).forEach(function (el) { var p = el._placement; if (p) fieldTransform(el, p.x, p.y, p.width, p.height); });
    S.wallShown = look.wall; S.wallPending = null; S.wallError = null;
  }
  function cleanPatch(patch) {
    var out = {}, k;
    if (!patch || typeof patch !== 'object') throw new Error('look needs an appearance patch');
    for (k in patch) if (patch.hasOwnProperty(k)) {
      if (k === 'wall') { if (!wall(patch[k])) throw new Error('Unknown wallpaper: ' + patch[k]); }
      else if (k === 'font') { if (!FONTS[patch[k]] || patch[k] !== 'manrope' && PRIVATE_FONTS.indexOf(patch[k]) < 0) throw new Error('Unavailable font: ' + patch[k]); }
      else if (!LOOK_VALUES[k] || LOOK_VALUES[k].indexOf(patch[k]) < 0) throw new Error('Invalid appearance value: ' + k);
      out[k] = patch[k];
    }
    return out;
  }
  function cancelLook() { wallToken++; S.pending = null; S.wallPending = null; S.lookError = null; }
  function setLook(patch, options) {
    var opts = options || {}, changes = cleanPatch(patch), target = lookOf(S.c), k, token, needs, needsFont, changed, loadedBundle = null, imageDone, fontDone, failed = false;
    for (k in changes) if (changes.hasOwnProperty(k)) target[k] = changes[k];
    changed = Object.keys(target).some(function (key) { return target[key] !== S.c[key]; });
    cancelLook(); S.err = null; token = wallToken;
    function finish(bundle) {
      var c = next(S.c.home.slice(), S.c.recent.slice()), fontChanged = target.font !== S.c.font, reflow = target.apps !== S.c.apps || target.controls !== S.c.controls || target.size !== S.c.size || fontChanged, frame, fontFrame;
      Object.keys(target).forEach(function (key) { c[key] = target[key]; });
      S.pending = null; S.wallPending = null;
      if (!opts.transient && changed && !write(c, 'Appearance')) { S.lookError = { type: 'save', patch: changes, row: opts.row || S.appearanceFocus, transient: false }; render(); syncRotation(); return; }
      if (opts.transient) S.c = c;
      if (reflow) { S.reflow = true; frame = ++reflowToken; }
      if (fontChanged) { S.fontSwitch = true; fontFrame = ++fontSwitchToken; }
      installBundle(bundle, target);
      if (bundle) committedBundle = bundle;
      S.lookError = null; S.previewBundle = null;
      render(); syncRotation();
      if (reflow) window.requestAnimationFrame(function () { window.requestAnimationFrame(function () {
        if (frame !== reflowToken) return;
        S.reflow = false; stage.className = stage.className.replace(/\s+is-reflow/g, '');
      }); });
      if (fontChanged) setTimeout(function () {
        if (fontFrame !== fontSwitchToken) return;
        S.fontSwitch = false; stage.className = stage.className.replace(/\s+is-font-switch/g, '');
      }, REDUCED_MOTION ? 130 : 170);
    }
    function fail(type, reason) {
      if (token !== wallToken || failed) return;
      failed = true; S.pending = null; S.wallPending = null;
      if (type === 'load') S.wallError = target.wall;
      S.lookError = { type: type, reason: reason || null, patch: changes, row: opts.row || (type === 'font' ? 'font' : S.appearanceFocus), transient: !!opts.transient, wall: target.wall, font: target.font };
      if (type === 'font') log((opts.startup ? 'font fallback: ' : 'Font kept: ') + (opts.startup ? target.font : FONTS[S.c.font].name) + (opts.startup ? '' : ' (' + reason + ')'));
      if (type === 'font' && opts.startup && target.font !== 'manrope') { setLook({ font: 'manrope' }, { transient: true }); return; }
      render(); syncRotation();
    }
    function complete() {
      if (!imageDone || !fontDone || failed || token !== wallToken) return;
      window.requestAnimationFrame(function () { if (!failed && token === wallToken) finish(loadedBundle); });
    }
    needs = target.bg === 'photo' && S.bundleKey !== bundleKey(target) && (!S.shown || S.shown.bg !== 'photo' || target.wall !== S.c.wall || materialApplies(target));
    needsFont = !fontMetrics[target.font]; imageDone = !needs; fontDone = !needsFont;
    if (!needs && !needsFont) { finish(null); return; }
    S.pending = { patch: changes, target: target, row: opts.row || (needsFont ? 'font' : S.appearanceFocus), transient: !!opts.transient, preview: false };
    if (needs) {
      S.wallPending = target.wall;
      loadBundle(target, token, function (bundle) {
        if (!bundle) { fail('load'); return; }
        loadedBundle = bundle; imageDone = true; complete();
      });
    }
    if (needsFont) ensureFont(target.font, function (ok, reason) {
      if (!ok) { fail('font', reason); return; }
      fontDone = true; complete();
    });
    render();
  }
  function showWall(id, done) {
    var target = lookOf(S.c), token;
    target.bg = 'photo'; target.wall = id;
    cancelLook(); token = wallToken; S.wallError = null;
    S.pending = { patch: { wall: id }, target: target, row: 'bg', preview: true, transient: false }; S.wallPending = id;
    loadBundle(target, token, function (bundle) {
      S.pending = null; S.wallPending = null;
      if (!bundle) { S.wallError = id; done(false); return; }
      S.previewBundle = bundle; installBundle(bundle, target, true); done(true);
    });
    render();
  }
  function restoreLook() {
    cancelLook(); S.previewBundle = null;
    if (S.c.bg === 'photo' && committedBundle && committedBundle.key === bundleKey(S.c)) installBundle(committedBundle, S.c);
    else if (S.c.bg !== 'photo' || S.bundleKey === bundleKey(S.c)) installBundle(null, S.c);
    else setLook({}, { transient: true });
  }

  /* ---------- Lifecycle and remote input ---------- */
  var clockTimer = 0, rotationTimer = 0, activeSince = 0, activeMs = 0, rotationKey = '';
  function rotationActive() { return !document.hidden && top().id === 'home' && S.c.bg === 'photo' && !S.pending && mode().min > 0; }
  function pauseRotation() {
    if (activeSince) { activeMs += Date.now() - activeSince; activeSince = 0; }
    clearTimeout(rotationTimer); rotationTimer = 0;
  }
  function resetRotation() { pauseRotation(); activeMs = 0; rotationKey = ''; }
  function syncRotation() {
    var key = S.c.wall + '|' + S.c.mode;
    pauseRotation();
    if (key !== rotationKey) { activeMs = 0; rotationKey = key; }
    if (!rotationActive()) return;
    activeSince = Date.now();
    rotationTimer = setTimeout(function () {
      pauseRotation(); activeMs = 0;
      if (rotationActive()) advanceWall();
    }, Math.max(10, mode().min * QA.minuteMs - activeMs));
  }
  function updateClock() {
    clearTimeout(clockTimer);
    if (document.hidden) return;
    if (S.idle) render();
    else if (top().id === 'home' || isSettingsDetail(top())) renderCaption(top(), homeState(top()));
    refreshWeather();
    if (S.c.photos === 'google' && S.c.bg === 'photo' && !isGoogle(wall(S.c.wall)) && Date.now() - ambient.at > AMBIENT_RETRY_MS) streamAmbient();
    clockTimer = setTimeout(updateClock, 60000 - (Date.now() % 60000) + 30);
  }
  function focusStage() { try { stage.focus({ preventScroll: true }); } catch (e) { stage.focus(); } }
  function after() { norm(); render(); syncRotation(); armIdle(); }
  function goScene(name) {
    if (top().id === 'wallpaper') cancelWallpaperTimer(top());
    S.stack = [S.stack[0]]; S.stack[0].f.zone = 'apps'; S.stack[0].lift = null; S.idle = false; clearSession(); restoreLook();
    if (name === 'apps') openApps();
    else if (name === 'settings') openSettings();
    else if (name === 'appearance') { openSettings(); top().f.id = 'background'; S.settingsFocus = 'background'; openAppearance('background'); }
    else if (name === 'editor') { openSettings(); openEditor('settings'); }
    after();
  }
  function fit() {
    // Android WebView widens innerWidth to the unscaled 1920px stage; the root box is the visible area.
    var root = document.documentElement, w = root.clientWidth || window.innerWidth, h = root.clientHeight || window.innerHeight;
    var scale = Math.min(w / 1920, h / 1080);
    stage.style.transform = 'scale(' + scale + ')';
    stage.style.left = ((w - 1920 * scale) / 2) + 'px';
    stage.style.top = ((h - 1080 * scale) / 2) + 'px';
  }
  function renderedAction(el) {
    return el.getClientRects().length > 0 && window.getComputedStyle(el).visibility !== 'hidden';
  }
  function focusedAction() {
    var root = isSettingsDetail(top()) ? appearanceEl : sheetEl.hidden ? homeEl : sheetEl, els = root.querySelectorAll('.is-focus[data-action]'), i;
    for (i = 0; i < els.length; i++) if (renderedAction(els[i])) return els[i].getAttribute('data-action');
    return null;
  }
  function activate(action) {
    var root = isSettingsDetail(top()) ? appearanceEl : sheetEl.hidden ? homeEl : sheetEl, els = root.querySelectorAll('[data-action]'), i;
    if (action === 'appearance.bg' && top().id === 'appearance' && top().group === 'background') action = 'background.wallpaper';
    if (action === 'settings.appearance' && top().id === 'settings') action = 'settings.group.background';
    for (i = 0; i < els.length; i++) if (renderedAction(els[i]) && els[i].getAttribute('data-action') === action) { pointAt(els[i]); return true; }
    return false;
  }
  function pointAt(el) {
    var t = top(), v = V[t.id];
    if (wake()) return;
    norm();
    if (v.point) v.point(t, el.getAttribute('data-z'), +el.getAttribute('data-i'), el.getAttribute('data-id'));
    norm();
    render();
    syncRotation(); armIdle();
  }

  utilsEl.addEventListener('mouseover', function (ev) {
    var b = ev.target, t = top(), z, i;
    while (b && b !== utilsEl && !(b.getAttribute && b.getAttribute('data-z'))) b = b.parentNode;
    if (!b || b === utilsEl || (ev.relatedTarget && b.contains(ev.relatedTarget))) return;
    z = b.getAttribute('data-z'); i = Number(b.getAttribute('data-i'));
    if (t.id !== 'home' || z !== 'util' || t.lift || S.idle) return;
    if (t.f.zone === z && t.f.u === i) return;
    t.f.zone = z; t.f.u = i; S.lastUtil = i;
    render();
  });
  stage.addEventListener('click', function (ev) {
    var el = ev.target;
    while (el && el !== stage && !(el.getAttribute && el.getAttribute('data-z'))) el = el.parentNode;
    focusStage();
    if (!el || el === stage) return;
    pointAt(el);
  });
  var heldKeys = {}, holdTimer = 0, holdCode = 0;
  function cancelHold() { clearTimeout(holdTimer); holdTimer = 0; holdCode = 0; }
  document.addEventListener('keydown', function (ev) {
    var code = ev.keyCode, k = KEYS[code];
    if (code === 9) { ev.preventDefault(); return; }
    if (!k || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    ev.preventDefault();
    if (k === 'ok' || k === 'back') { if (ev.repeat || heldKeys[code]) return; heldKeys[code] = true; }
    // OK on a Home app waits for the release: a short press opens the app, a held one picks it up.
    if (k === 'ok' && canLift()) {
      cancelHold(); holdCode = code;
      holdTimer = setTimeout(function () { cancelHold(); if (liftStart()) after(); }, HOLD_MS);
      return;
    }
    cancelHold();
    press(k);
  });
  document.addEventListener('keyup', function (ev) {
    var short = holdTimer && holdCode === ev.keyCode;
    delete heldKeys[ev.keyCode];
    if (short) { cancelHold(); press('ok'); }
  });
  window.addEventListener('blur', function () { heldKeys = {}; cancelHold(); });
  window.addEventListener('focus', function () { release(); focusStage(); after(); updateClock(); });
  document.addEventListener('visibilitychange', function () {
    heldKeys = {}; cancelHold();
    if (document.hidden) { pauseRotation(); clearTimeout(clockTimer); clearTimeout(idleTimer); S.idle = false; if (S.stack[0].lift) { S.stack[0].lift = null; S.err = null; } }
    else { release(); after(); updateClock(); focusStage(); }
  });
  window.addEventListener('resize', fit);

  /* Readable browser checks use the real state and actions, without fake outcomes. */
  var NAV = { left: 'left', right: 'right', up: 'up', down: 'down', ok: 'ok', enter: 'ok', back: 'back', escape: 'back' };
  QA.state = function () {
    var out = serialise(S.c), t = top(), item = t.id === 'appearance' ? detailLocation(t).item : null;
    out.committed = S.c; out.shown = S.shown; out.pending = S.pending; out.view = t.id; out.selected = S.sel;
    out.focusAction = focusedAction(); out.writes = S.writes; out.failedWrites = S.failed; out.error = S.err;
    out.catalog = { loading: catalog.loading, loaded: catalog.loaded, error: catalog.error, ids: ALPHA.slice() };
    out.fonts = { available: LOOK_VALUES.font.slice(), loaded: Object.keys(fontMetrics).filter(function (id) { return !fontMetrics[id].fallback; }), baselineFallback: !!(fontMetrics.manrope && fontMetrics.manrope.fallback), error: S.lookError && S.lookError.type === 'font' ? S.lookError : null };
    out.rotation = { activeMs: activeMs + (activeSince ? Date.now() - activeSince : 0), active: !!activeSince };
    out.draft = t.lifted ? { id: t.lifted.id, order: t.lifted.order.slice() } : null;
    out.settingsGroup = t.id === 'wallpaper' ? 'wallpaper' : t.id === 'appearance' ? t.group : null;
    out.focusedChoice = item && item.axis ? { axis: item.axis, value: item.value, action: item.action, disabled: item.disabled } : null;
    out.candidate = out.focusedChoice ? { axis: item.axis, value: item.value, action: item.action, pending: !!S.pending, pendingTarget: S.pending ? S.pending.target : null } : null;
    out.wallpaperPicker = t.id === 'wallpaper' ? { candidate: t.walls[t.i].id, applied: S.c.wall, shown: S.wallShown, pending: t.previewDue || S.wallPending,
      queuedApplying: !!t.applyPending, applyPending: t.applyPending, failed: t.failedId, zone: t.f.zone, top: t.top, visible: WALL_VISIBLE, backdrop: IMG.bg.src } : null;
    out.lift = t.lift ? { id: t.lift.id, order: t.lift.order.slice(), fixed: t.lift.fixed } : null; out.idle = S.idle; out.shownHome = homeList().slice();
    out.cityPicker = t.id === 'city' ? { q: t.q, results: t.results.slice(), loading: t.loading, error: t.error, zone: t.f.zone } : null;
    out.undo = S.undo.map(function (u) { return u.label; }); out.storageOk = storageOk;
    out.weatherState = { data: weather.data, error: weather.error, loading: weather.loading, shown: weatherShown() };
    out.ambient = { loading: ambient.loading, error: ambient.error, photos: WALLS.filter(isGoogle).map(function (w) { return w.id; }), gallery: gallery().map(function (w) { return w.id; }) };
    return JSON.parse(JSON.stringify(out));
  };
  QA.where = function () {
    var action = focusedAction(), active = stage.querySelectorAll('.is-focus[data-action]'), count = 0, name = '';
    Array.prototype.forEach.call(active, function (el) { if (renderedAction(el)) { count++; if (el.getAttribute('data-action') === action) name = el.getAttribute('aria-label') || el.textContent.replace(/\s+/g, ' ').trim(); } });
    return { view: top().id, settingsGroup: top().id === 'wallpaper' ? 'wallpaper' : top().id === 'appearance' ? top().group : null, focus: name, focusAction: action, focusCount: count, wallpaper: S.wallShown, zone: top().f.zone || null };
  };
  QA.ready = function () { return fontsReady && !S.pending && !!S.shown && S.shown.bg === S.c.bg && S.shown.wall === S.c.wall && S.shown.font === S.c.font; };
  QA.nav = function () { var keys = arguments.length === 1 && Array.isArray(arguments[0]) ? arguments[0] : Array.prototype.slice.call(arguments); keys.forEach(function (key) { if (!NAV[key]) throw new Error('Unknown key'); press(NAV[key]); }); return QA.state(); };
  QA.hold = function () { if (liftStart()) after(); return QA.state(); };
  QA.look = function (patch) { setLook(patch, {}); return QA.state(); };
  QA.scene = function (name) { if (['home', 'apps', 'settings', 'appearance', 'editor'].indexOf(name) < 0) throw new Error('Unknown view'); goScene(name); return QA.state(); };
  QA.activate = function (action) { return activate(action) ? QA.state() : null; };
  QA.actions = function () { var view = isSettingsDetail(top()) ? appearanceEl : sheetEl.hidden ? homeEl : sheetEl; return Array.prototype.filter.call(view.querySelectorAll('[data-action]'), renderedAction).map(function (el) { return el.getAttribute('data-action'); }); };

  /* ---------- Start ---------- */
  cueL.innerHTML = icon('left'); cueR.innerHTML = icon('right');
  initialise();
  setLook({}, { transient: true, startup: true });
  norm(); render(); fit(); focusStage(); updateClock(); syncRotation(); armIdle();
  if (S.c.photos === 'google' && S.c.mode === 'open' && isGoogle(wall(S.c.wall))) streamAmbient();
})();
