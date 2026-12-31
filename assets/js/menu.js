// The preview of the mod's menu. The pages are data; names and first values are those of the mod (mod.json, src/shell_ui.inc).
(function () {
  'use strict';
  var box = document.getElementById('preview'), STAGE = window.STAGE, R = window.SYNCA_RELEASE || {};
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var MODES = ['Cube', 'Ship', 'Ball', 'UFO', 'Wave', 'Robot', 'Spider', 'Swing'], FIRST = [24, 4, 24, 16, 12, 24, 16, 16], MAX = 120;
  var STAGES = ['2 ticks', '4 ticks', '8 ticks', '16 ticks', '24 ticks', '32 ticks', 'PER MODE', 'OFF'];
  var S = { tab: 'home', mode: 0, ticks: FIRST.slice(), stage: 6, on: true, v: {}, log: [] };
  function pic(m) { return '<img src="assets/img/gd/' + MODES[m].toLowerCase() + '.png" alt="">'; }
  function ms(t) { return Math.round(t / 240 * 1000) + ' ms'; }

  // rows: t = switch, s = slider (least, most, value), k = key, b = buttons, c = one of several, n = words
  var ICON = {
    home: 'M3 11 12 4l9 7M6 10v10h12V10', buffer: 'm5 4 14 7-6 2-2 6z', prediction: 'M4 18c3-12 12-12 16-2M4 18h.1M20 16h.1M12 8.500h.1', visuals: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 9.500a2.500 2.500 0 1 0 .1 0',
    gamemodes: 'M4 4h16v16H4zM8 9h.1M16 9h.1M8 15h8', orbs: 'M12 3a9 9 0 1 0 .1 0M12 8a4 4 0 1 0 .1 0', keybinds: 'M3 6h18v12H3zM7 10h.1M12 10h.1M17 10h.1M8 14h8', macro: 'M12 3a9 9 0 1 0 .1 0M10 8.500l6 3.500-6 3.500z',
    editor: 'm4 20 1-5L16 4l4 4L9 19z', themes: 'M12 3a9 9 0 1 0 0 18c2 0 1-3 3-4s6 0 6-5-4-9-9-9M8 9h.1M13 7h.1M7 14h.1', advanced: 'M6 3v18M12 3v18M18 3v18M4 9h4M10 15h4M16 7h4', assist: 'm3 17 6-6 4 4 8-9M15 6h6v6',
    late: 'M12 4a8 8 0 1 1-7 4M5 3v5h5M12 8v5l3 2', graph: 'M4 20V4M4 20h17M9 20v-7M14 20V8M19 20v-4', clicksync: 'M4 9v6h4l5 4V5L8 9zM17 9c2 2 2 4 0 6M20 6c4 4 4 8 0 12', stage: 'M4 18h5v-6h6V6h5', engine: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
    terminal: 'M3 5h18v14H3zM7 10l3 2-3 2M12 15h5', experimental: 'M10 3v6l-5 10h14L14 9V3M8 3h8', fun: 'M12 3a9 9 0 1 0 .1 0M9 10h.1M15 10h.1M8 14c2 3 6 3 8 0', display: 'M3 5h18v11H3zM9 20h6M12 16v4', presets: 'm3 8 9-5 9 5-9 5zM3 13l9 5 9-5', language: 'M12 3a9 9 0 1 0 .1 0M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18'
  };
  var LANGS = ['English', 'Русский', 'Español', 'Polski', 'Deutsch', 'Português', 'Français', 'Español (LatAm)', 'Suomi', 'Čeština', 'Українська', 'Türkçe', 'Svenska', 'Italiano', 'Nederlands', 'Norsk', 'Dansk', 'Română'];
  function modeRows(list) { return list.map(function (m) { return ['m', m]; }); }
  var PAGES = [
    ['home', 'Home', 'Your quick settings, the macro panel and every window of the mod.', home],
    ['buffer', 'Buffer', 'The input buffer: when a click would kill you, the ghost finds the nearby tick that saves it.', [
      ['Buffer', [['t', 'Low latency', 0], ['t', 'Robust saves', 1], ['t', 'Practice fix', 1], ['t', 'Pattern lock', 1], ['t', 'Help fast wave clicks', 1]]],
      ['More', [['t', 'Ship buffering', 1], ['t', 'CBF sync', 1], ['t', 'Pause menu button', 1], ['t', 'Orb / portal prediction', 1]]],
      ['Stage', [['stages'], ['n', 'How early a click may land. PER MODE uses the numbers of the Gamemodes page.']]]]],
    ['prediction', 'Prediction', 'Orbs, pads, portals, moving hazards: how much the ghost understands of the level.', [
      ['Orbs', [['t', 'Orb alignment', 1], ['t', 'Orb timing', 1], ['t', 'Orb target lock', 1], ['t', 'Never move an orb click', 0]]],
      ['Smart gamemodes', [['t', 'Smart UFO', 1], ['t', 'Smart ball', 1], ['t', 'Smart swing', 1], ['t', 'Wave safety margin', 1], ['t', 'Smart robot jumps', 1], ['t', 'Smart spider flips', 1], ['t', 'Cube spam method', 1]]],
      ['Moving hazards', [['t', 'Avoid moving hazards', 0], ['t', 'Predict moving hazards', 1], ['t', 'Learn moving hazards', 1]]],
      ['Memory and practice', [['t', 'Level memory', 1], ['t', 'More time at deaths', 1], ['t', 'Training hints', 0], ['t', 'Assists in normal runs', 0]]]]],
    ['visuals', 'Visuals', 'What the mod draws: the heatmap, the HUD, and the physics rate.', [
      ['On screen', [['t', 'Death heatmap', 1], ['t', 'Ding on save', 1], ['t', 'Hide watermark', 0]]],
      ['Performance', [['t', 'Performance mode', 0], ['t', 'Explain inputs (debug)', 0]]],
      ['Physics rate', [['s', 'Physics TPS', 240, 1000, 240]]]]],
    ['gamemodes', 'Gamemodes', 'A delay window for every gamemode, and the wave, robot and dash releases.', [
      ['Ticks early', [['ring']]], ['On the ground', modeRows([0, 2, 5, 6])], ['In the air', modeRows([1, 3, 4, 7])],
      ['Releases', [['s', 'Wave release ticks', 0, 64, 0], ['s', 'Robot release ticks', 0, 64, 24], ['s', 'Dash release ticks', 0, 64, 0]]]]],
    ['orbs', 'Orb Timing', "Each orb's own timing window. 0 follows the gamemode.", [
      ['Jump orbs', [['s', 'Yellow', 0, 240, 0], ['s', 'Pink', 0, 240, 0], ['s', 'Red', 0, 240, 0]]],
      ['Gravity orbs', [['s', 'Blue', 0, 240, 0], ['s', 'Black', 0, 240, 0], ['s', 'Green', 0, 240, 0]]],
      ['Special orbs', [['s', 'Spider orb', 0, 240, 0], ['s', 'Green dash', 0, 240, 0], ['s', 'Pink dash', 0, 240, 0]]]]],
    ['keybinds', 'Keybinds', 'Press SET KEY, then the new key. Backspace takes the key away.', [
      ['Main keys', [['k', 'Open the menu', '7'], ['k', 'Buffer on / off', 'F6'], ['k', 'Copy log', 'F8'], ['k', 'Record a video', '8']]],
      ['Macro', [['k', 'Macro window', 'F3'], ['k', 'Frame stepper on / off', 'C'], ['k', 'Frame step', 'V'], ['k', 'Frame step back', 'B']]]]],
    ['macro', 'Macro', 'Record and play macros. In the game this is a window of its own.', shot('macro')],
    ['editor', 'Macro Editor', 'Change single clicks, or make a path without playing the level first.', shot('editor')],
    ['themes', 'Themes', 'Press one: this whole site wears it. Twelve live scenes of the 44 themes in the mod.', themes],
    ['advanced', 'Advanced', 'Click bias, orb margin, the adaptive buffer and the stage bands.', [
      ['Auto assists', [['t', 'Auto-on in levels with movers', 1], ['t', 'Hide the AUTO INPUTS ON text', 0], ['s', 'Auto tag opacity (%)', 25, 100, 100]]],
      ['Click timing', [['s', 'Orb margin (ticks)', 0, 4, 1], ['s', 'Swing look (ticks)', 16, 96, 48], ['t', 'Orb confidence dot', 0], ['t', 'Centre saves in the safe window', 1]]],
      ['Adaptive buffer', [['t', 'Adaptive buffer', 0], ['s', 'Adaptive max (ticks)', 2, 32, 16], ['t', 'Extra buffer near my best %', 0]]]]],
    ['assist', 'Alt Assist', 'Help while you spam: how much of it, and from how many clicks a second on.', [
      ['Spam assist', [['t', 'Help me while I spam', 0], ['c', 'Level', ['Safe', 'Aggressive', 'Full'], 0], ['n', 'Safe only moves a click that would kill you. Aggressive clicks when you are late. Full flies the spam for you while you click.']]],
      ['Limits', [['s', 'Starts at (clicks a second)', 3, 30, 6], ['t', 'Orb spam', 1], ['t', 'Also in normal runs', 0]]], ['For which gamemode', [['pick']]]]],
    ['straight', 'Straight Flight', 'Straight fly and the ship guard for tight corridors. Move a slider: the line follows.', [
      ['How straight you fly', [['fly'], ['n', 'Pink: with the assist. Orange: without. A drawing for this site, not the engine.']], 's8'],
      ['Gap centering', [['t', 'Center me in tight gaps', 1], ['s', 'Center strength (%)', 10, 100, 80], ['s', 'Dead zone (ticks)', 0, 6, 1], ['s', 'Allowed drift (ship)', 0, 12, 3], ['s', 'Line height (ship)', -60, 60, 0]]]]],
    ['late', 'Late Click', 'A press that came a moment too late is played a few ticks earlier.', [
      ['Late click rescue', [['t', 'Late click rescue', 0], ['t', 'Fix an early release too', 1], ['t', 'Smooth move after a rescue', 1], ['t', 'Show rescues on the level', 0]]],
      ['Rescue limits', [['s', 'Maximum (ticks)', 0, 16, 16], ['s', 'Must live past the hit (ticks)', 1, 30, 14]]]]],
    ['graph', 'Click Graph', 'How early your clicks are, level by level and all together.', shot('graph')],
    ['clicksync', 'Click Sync', 'One key records your level and makes the video, with every click where the game took it.', shot('clicksync')],
    ['stage', 'Stage Switch', 'Stages that change with your progress in the level.', shot('stage')],
    ['engine', 'Engine', 'How deep the ghost looks, and what it assumes.', [
      ['Prediction', [['t', 'Full ghost state', 1], ['t', 'Predict through portals', 1], ['t', 'Assume orb hits', 1], ['t', 'Try both orb choices', 1], ['t', 'Ignore hazards you touch', 1]]],
      ['This level', [['t', 'Settings per level', 0], ['t', 'Click catalogue (132 click kinds)', 1], ['s', 'Cube / ball lookahead (ticks)', 48, 240, 130], ['s', 'Wave lookahead (ticks)', 20, 160, 65]]],
      ['Timing engine', [['t', 'Delta-time normalization', 1], ['t', 'Sub-frame interpolator', 1], ['t', 'Auto-safety gate', 1]]]]],
    ['terminal', 'Terminal', 'In the game: what the buffer does with every click. Here: what you do with this menu.', [['Log', [['log']], 's12']]],
    ['experimental', 'Experimental', 'New things, still being tested.', [
      ['On the level', [['t', 'Trail: hitboxes', 0], ['t', 'Trail: clicks and releases', 0], ['t', 'Trail: path', 0], ['t', 'Death warning (click / release)', 0], ['t', 'Showcase mode (hide the visuals)', 0]]],
      ['Replay ghost', [['t', 'Replay ghost (best attempt)', 0], ['s', 'Ghost opacity', 10, 100, 60]]], ['Brain', [['t', 'Explain every death', 0], ['t', 'Show it on screen', 0]]]]],
    ['fun', 'Fun', 'On-screen info, sounds and flashes. Everything optional.', [
      ['On-screen info', [['t', 'Buffer stage in use', 0], ['t', 'Assist delay (last click)', 0], ['t', 'Average earliness', 0], ['t', 'Click evenness meter', 0], ['t', 'Last 5 deaths', 0]]],
      ['Sounds and flashes', [['t', 'Click sound', 0], ['t', 'New best flash', 0], ['t', 'Spot cleared flash', 0]]], ['Text and look', [['t', 'Recap after a death', 0], ['t', 'Rainbow info text', 0], ['t', 'Zen mode (hide the HUD)', 0]]]]],
    ['display', 'Display', 'The colours of the whole game.', [['Picture', [['t', 'Adjust the picture', 0], ['s', 'Brightness', 0, 100, 50], ['s', 'Contrast', 0, 100, 50], ['s', 'Gamma', 0, 100, 50]]], ['Colour', [['s', 'Digital vibrance', 0, 100, 50], ['s', 'Hue', 0, 100, 50]]]]],
    ['presets', 'Presets', 'Whole setups in one press.', [['Buffer presets', [['b', ['Safe', 'Balanced', 'Aggressive', 'Performance']], ['n', 'The real numbers of the mod: look at the Gamemodes page after a press.']]], ['Saved setups', [['b', ['Reset everything here']], ['n', 'In the mod you also copy and paste your whole setup as one line of text.']]]]],
    ['language', 'Language', 'The menu in 18 languages.', [['Language', [['b', LANGS]], 's12']]]
  ];
  var BY = {}; PAGES.forEach(function (p) { BY[p[0]] = p; });
  function get(key, first) { return key in S.v ? S.v[key] : first; }

  function ring() {
    var pts = []; for (var i = 0; i <= 6; i++) { var a = (i * 60 - 90) * Math.PI / 180; pts.push((100 + 88 * Math.cos(a)).toFixed(1) + ' ' + (100 + 88 * Math.sin(a)).toFixed(1)); }
    var d = 'M' + pts.join('L');
    return '<div class="m-ring" data-ring tabindex="0" role="slider" aria-label="Ticks early" aria-valuemin="0" aria-valuemax="' + MAX + '"><svg viewBox="0 0 200 200" aria-hidden="true"><g transform="translate(-12 -12) scale(1.12)"><path class="thin" d="' + d + '"/></g><g transform="translate(22 22) scale(.78)"><path class="thin" style="animation-direction:reverse" d="' + d + '"/></g><path class="bg" d="' + d + '"/><path class="fg" pathLength="1" d="' + d + '"/><path class="fl" pathLength="1" d="' + d + '"/><path class="kn" d="M0-12L10-6V6L0 12L-10 6V-6z"/></svg><div></div></div>';
  }
  function modeBar() { return '<div class="m-modes">' + MODES.map(function (m, i) { return '<button type="button" data-mode="' + i + '">' + pic(i) + '<i></i>' + m + '<b></b></button>'; }).join('') + '</div>'; }
  function home() {
    return '<div class="m-home s12"><div><h3 data-name></h3><div class="m-row"><span>The buffer helps here</span><input type="checkbox" data-t="modeOn" aria-label="The buffer helps here"></div><div class="m-row"><span>Stage</span><span data-stage></span></div><div class="m-row"><span>Physics</span><span>240 TPS</span></div></div>' +
      '<div><div class="m-big"><span data-num></span><small>ticks early, <span data-ms></span></small></div><input type="range" min="0" max="' + MAX + '" data-ticks aria-label="Ticks early"><div class="m-btns"><button class="m-btn" type="button" data-do="all">Copy to every mode</button><button class="m-btn" type="button" data-do="reset">Reset</button></div></div>' + ring() + '</div><div class="s12">' + modeBar() + '</div>';
  }
  function shot(n) { return function () { return '<button type="button" class="m-pic s12" data-big="assets/img/menu/' + n + '.jpg" aria-label="Make the picture big"><img src="assets/img/menu/' + n + '.jpg" alt="' + esc(BY[S.tab][1]) + ' in the game" width="1280" height="720"></button>'; }; }
  function themes() {
    return '<div class="m-scenes s12">' + STAGE.themes.map(function (t, i) { return '<button type="button" data-theme="' + i + '" style="--p:' + STAGE.rgb(t.a) + ';--q:' + STAGE.rgb(t.b) + '"><canvas width="288" height="138" aria-hidden="true"></canvas><span>' + t.name + '</span></button>'; }).join('') + '</div>';
  }
  function row(pg, r) {
    var key = pg + '.' + r[1], v;
    switch (r[0]) {
      case 't': return '<label class="m-row"><span>' + esc(r[1]) + '</span><input type="checkbox" data-t="' + esc(key) + '"' + (get(key, r[2]) ? ' checked' : '') + '></label>';
      case 's': v = get(key, r[4]); return '<label class="m-row"><span>' + esc(r[1]) + '</span><input type="range" min="' + r[2] + '" max="' + r[3] + '" value="' + v + '" data-s="' + esc(key) + '"><output>' + v + '</output></label>';
      case 'k': v = get(key, r[2]); return '<div class="m-row"><span>' + esc(r[1]) + '</span><output>' + esc(v || '-') + '</output><button class="m-btn" type="button" data-key="' + esc(key) + '" aria-label="Set the key: ' + esc(r[1]) + '">SET KEY</button></div>';
      case 'b': return '<div class="m-btns">' + r[1].map(function (b) { return '<button class="m-btn' + (get(pg + '.pick', pg === 'language' ? 'English' : '') === b ? ' on' : '') + '" type="button" data-b="' + pg + '.' + esc(b) + '">' + esc(b) + '</button>'; }).join('') + '</div>';
      case 'c': v = get(key, r[3]); return '<div class="m-btns" role="group" aria-label="' + esc(r[1]) + '">' + r[2].map(function (b, i) { return '<button class="m-btn' + (i === v ? ' on' : '') + '" type="button" aria-pressed="' + (i === v) + '" data-c="' + esc(key) + '" data-i="' + i + '">' + b + '</button>'; }).join('') + '</div>';
      case 'm': return '<label class="m-row">' + pic(r[1]) + '<span>' + MODES[r[1]] + '</span><input type="range" min="0" max="' + MAX + '" value="' + S.ticks[r[1]] + '" data-m="' + r[1] + '"><output>' + S.ticks[r[1]] + '</output></label>';
      case 'n': return '<p class="m-note">' + esc(r[1]) + '</p>';
      case 'ring': return ring() + '<div style="height:12px"></div>' + modeBar();
      case 'pick': return modeBar();
      case 'stages': return '<div class="m-btns">' + STAGES.map(function (s, i) { return '<button class="m-btn' + (i === S.stage ? ' on' : '') + '" type="button" data-stage-set="' + i + '">' + s + '</button>'; }).join('') + '</div>';
      case 'log': return '<p class="m-log">' + esc(S.log.slice(-60).reverse().join('\n') || 'Nothing yet. Change a setting on another page and come back.') + '</p>';
      case 'fly': return '<canvas class="m-fly" width="760" height="260" role="img" aria-label="A ship in a narrow corridor, with and without the assist"></canvas>';
    }
    return '';
  }
  function boxes(pg, list) { return list.map(function (b) { return '<div class="m-box ' + (b[2] || '') + '"><h4>' + esc(b[0]) + '</h4>' + b[1].map(function (r) { return row(pg, r); }).join('') + '</div>'; }).join(''); }

  box.innerHTML = '<div class="m-top"><img src="assets/img/synca-mark.png" alt=""><i class="word"></i><div class="m-strip" role="tablist" aria-label="Pages of the menu">' + PAGES.map(function (p) {
    return '<button type="button" role="tab" data-tab="' + p[0] + '">' + (p[0] === 'straight' ? pic(1) : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICON[p[0]] + '"/></svg>') + p[1] + '</button>';
  }).join('') + '</div><div class="m-stage"><button type="button" data-do="less" aria-label="Stage before">‹</button><span><small>STAGE</small><span data-stage></span></span><button type="button" data-do="more" aria-label="Next stage">›</button></div><button class="m-power" type="button" data-do="power" aria-label="Mod on or off" aria-pressed="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v9M7 6a8 8 0 1 0 10 0"/></svg></button></div>' +
    '<div class="m-head"><h3></h3><p></p><input class="m-find" type="search" placeholder="Search settings..." aria-label="Search settings"></div><div class="m-page" role="tabpanel" tabindex="0"></div>' +
    '<div class="m-foot"><button type="button" data-changelog>What\'s new</button><a class="t" href="#online">Online</a><button type="button" data-tab="macro">Macro</button><button type="button" data-tab="presets">Presets</button><a href="https://discord.gg/GnCNT2uCZZ" rel="noopener" aria-label="Discord"><img src="assets/img/discord.png" alt=""></a><a href="https://www.tiktok.com/@synca08" rel="noopener" aria-label="TikTok"><img src="assets/img/tiktok.png" alt=""></a><a href="https://github.com/qdev139/-" rel="noopener" aria-label="GitHub"><img src="assets/img/github.png" alt=""></a><small></small></div>';
  var page = box.querySelector('.m-page'), strip = box.querySelector('.m-strip'), find = box.querySelector('.m-find'), title = box.querySelector('.m-head h3'), words = box.querySelector('.m-head p');
  function all(q, f) { box.querySelectorAll(q).forEach(f); }
  function say(t) { S.log.push(new Date().toTimeString().slice(0, 8) + '  ' + t); }

  // everything that shows the ticks, the gamemode, the stage or the power
  function paint() {
    var t = S.ticks[S.mode], f = t / MAX, on = get('on' + S.mode, 1);
    all('[data-name]', function (e) { e.textContent = MODES[S.mode]; }); all('[data-num]', function (e) { e.textContent = t; }); all('[data-ms]', function (e) { e.textContent = ms(t); });
    all('[data-ticks]', function (e) { e.value = t; }); all('[data-stage]', function (e) { e.textContent = STAGES[S.stage]; }); all('[data-t="modeOn"]', function (e) { e.checked = !!on; });
    all('[data-mode]', function (e) { var i = +e.dataset.mode; e.setAttribute('aria-pressed', i === S.mode); e.querySelector('b').textContent = S.ticks[i]; });
    all('[data-m]', function (e) { e.value = S.ticks[+e.dataset.m]; e.nextElementSibling.textContent = e.value; });
    all('[data-ring]', function (e) {
      var g = Math.min(5.9999, f * 6), i = Math.floor(g), p = function (n) { var a = (n * 60 - 90) * Math.PI / 180; return [100 + 88 * Math.cos(a), 100 + 88 * Math.sin(a)]; }, a = p(i), b = p(i + 1), q = g - i;
      e.querySelector('.fg').style.strokeDasharray = f + ' 2'; e.querySelector('.fl').style.strokeDasharray = Math.min(.05, f / 3) + ' 2'; e.style.setProperty('--f', f * .96);
      e.querySelector('.kn').setAttribute('transform', 'translate(' + (a[0] + (b[0] - a[0]) * q) + ' ' + (a[1] + (b[1] - a[1]) * q) + ')');
      e.querySelector('div').innerHTML = pic(S.mode) + t + ' TICKS<small>' + ms(t) + '</small>'; e.setAttribute('aria-valuenow', t); e.setAttribute('aria-valuetext', MODES[S.mode] + ', ' + t + ' ticks');
    });
    all('input[type=range]', function (e) { e.style.setProperty('--v', (e.value - e.min) / (e.max - e.min) * 100); });
    box.classList.toggle('off', !S.on); box.querySelector('.m-power').setAttribute('aria-pressed', S.on);
    all('.m-fly', fly);
  }
  function show(id) {
    S.tab = id; find.value = '';
    var p = BY[id]; title.textContent = p[1]; words.textContent = p[2];
    page.innerHTML = typeof p[3] === 'function' ? p[3]() : boxes(id, p[3]);
    page.scrollTop = 0; page.classList.remove('swap'); void page.offsetWidth; page.classList.add('swap');
    all('[role=tab]', function (b) { var me = b.dataset.tab === id; b.setAttribute('aria-selected', me); b.tabIndex = me ? 0 : -1; if (me) strip.scrollTo({ left: b.offsetLeft - strip.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2, behavior: STAGE.calm ? 'auto' : 'smooth' }); });
    all('[data-theme]', function (b) { b.classList.toggle('on', +b.dataset.theme === STAGE.current()); });
    if (id === 'themes') STAGE.thumbs(page.querySelectorAll('canvas'));
    paint();
  }
  function setTicks(m, v) { S.ticks[m] = Math.max(0, Math.min(MAX, Math.round(v))); paint(); }

  function fly(c) {
    var g = c.getContext('2d'), W = c.width, H = c.height, css = getComputedStyle(document.documentElement), on = get('straight.Center me in tight gaps', 1);
    var amp = on ? 3 + (100 - get('straight.Center strength (%)', 80)) * .3 + get('straight.Allowed drift (ship)', 3) * .9 + get('straight.Dead zone (ticks)', 1) * 1.2 : 34, up = on ? -get('straight.Line height (ship)', 0) * .5 : 0;
    function mid(x) { return H / 2 + Math.sin(x / 120) * 22; }
    function line(col, w, f) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (var x = 0; x <= W; x += 4) g.lineTo(x, f(x)); g.stroke(); }
    var A = css.getPropertyValue('--a');
    g.clearRect(0, 0, W, H); g.fillStyle = 'color-mix(in srgb,' + A + ' 28%,#0a0309)';
    [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(0, s < 0 ? 0 : H); for (var x = 0; x <= W; x += 4) g.lineTo(x, mid(x) + s * 62); g.lineTo(W, s < 0 ? 0 : H); g.fill(); line(A, 3, function (x) { return mid(x) + s * 62; }); });
    g.setLineDash([10, 8]); line('#fff', 1.5, mid); g.setLineDash([]);
    line('#ffb45a', 2, function (x) { return mid(x) + Math.sin(x / 31) * 34 + Math.sin(x / 13) * 6; });
    var way = function (x) { return mid(x) + up + Math.sin(x / 27 + 1) * amp; }; line(A, 4, way);
    var im = fly.im || (fly.im = Object.assign(new Image(), { onload: function () { all('.m-fly', fly); }, src: 'assets/img/gd/ship.png' }));
    g.imageSmoothingQuality = 'high'; if (im.complete && im.naturalWidth) g.drawImage(im, W * .62 - 27, way(W * .62) - 21, 54, 42);
  }

  /* ---------- hands ---------- */
  var ACTS = {
    all: function () { S.ticks = S.ticks.map(function () { return S.ticks[S.mode]; }); say('every gamemode: ' + S.ticks[0] + ' ticks'); },
    reset: function () { S.ticks[S.mode] = FIRST[S.mode]; say(MODES[S.mode] + ': back to ' + FIRST[S.mode] + ' ticks'); },
    less: function () { S.stage = (S.stage + STAGES.length - 1) % STAGES.length; say('stage: ' + STAGES[S.stage]); }, more: function () { S.stage = (S.stage + 1) % STAGES.length; say('stage: ' + STAGES[S.stage]); },
    power: function () { S.on = !S.on; say('mod ' + (S.on ? 'on' : 'off')); }
  };
  var wait = null;
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
    if (d.tab) show(d.tab);
    else if (d.do) { ACTS[d.do](); paint(); if (S.tab === 'buffer') show('buffer'); }
    else if (d.mode) { S.mode = +d.mode; paint(); }
    else if (d.stageSet) { S.stage = +d.stageSet; say('stage: ' + STAGES[S.stage]); show(S.tab); }
    else if (d.theme) { STAGE.theme(+d.theme); say('theme: ' + STAGE.themes[+d.theme].name); all('[data-theme]', function (x) { x.classList.toggle('on', x === b); }); }
    else if (d.big) window.showPicture(d.big, BY[S.tab][1]);
    else if (d.c) { S.v[d.c] = +d.i; say(d.c.split('.')[1] + ': ' + b.textContent); b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); }
    else if (d.key) { if (wait) wait.textContent = 'SET KEY'; wait = b; b.textContent = 'PRESS...'; }
    else if (d.b) preset(d.b.slice(d.b.indexOf('.') + 1), b);
  });
  function preset(name, b) {
    var at = ['Safe', 'Balanced', 'Aggressive', 'Performance'].indexOf(name);
    if (name === 'Reset everything here') { S.v = {}; S.ticks = FIRST.slice(); S.stage = 6; S.on = true; say('everything back to the first values'); paint(); return; }
    if (at >= 0) { var g = [8, 16, 48, 8][at]; S.ticks = [g, [2, 4, 8, 2][at], g, g, [8, 8, 16, 8][at], g, g, g]; }   // studioBuiltinPreset in src/synca_state.hpp
    S.v[S.tab + '.pick'] = name; say((S.tab === 'language' ? 'language: ' : 'preset: ') + name);
    b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
  }
  box.addEventListener('input', function (e) {
    var t = e.target, d = t.dataset;
    if (t === find) { search(); return; }
    if ('ticks' in d) setTicks(S.mode, +t.value); else if (d.m) { S.mode = +d.m; setTicks(S.mode, +t.value); }
    else if (d.s) { S.v[d.s] = +t.value; t.nextElementSibling.textContent = t.value; paint(); }
    else if (d.t === 'modeOn') S.v['on' + S.mode] = t.checked ? 1 : 0; else if (d.t) { S.v[d.t] = t.checked ? 1 : 0; paint(); }
  });
  box.addEventListener('change', function (e) {
    var t = e.target, d = t.dataset;
    if ('ticks' in d || d.m) say(MODES[S.mode] + ': ' + S.ticks[S.mode] + ' ticks (' + ms(S.ticks[S.mode]) + ')'); else if (d.s) say(d.s.split('.')[1] + ': ' + t.value);
    else if (d.t) say((d.t === 'modeOn' ? 'buffer in ' + MODES[S.mode] : d.t.split('.')[1]) + ': ' + (t.checked ? 'on' : 'off'));
  });
  function search() {
    var q = find.value.trim().toLowerCase(); if (!q) { show(S.tab); return; }
    var out = ''; PAGES.forEach(function (p) {
      if (typeof p[3] === 'function') return;
      var hit = []; p[3].forEach(function (b) { b[1].forEach(function (r) { if ('tsk'.indexOf(r[0]) >= 0 && r[0].length === 1 && r[1].toLowerCase().indexOf(q) >= 0) hit.push(r); }); });
      if (hit.length) out += '<div class="m-box"><h4>' + p[1] + '</h4>' + hit.map(function (r) { return row(p[0], r); }).join('') + '</div>';
    });
    title.textContent = 'Search'; words.textContent = out ? 'Found on these pages.' : 'No setting with this name in the preview.'; page.innerHTML = out; paint();
  }
  addEventListener('keydown', function (e) {
    if (!wait) return;
    e.preventDefault(); e.stopPropagation(); var b = wait; wait = null; b.textContent = 'SET KEY'; if (e.key === 'Escape') return;
    var k = e.key === 'Backspace' ? '' : e.key === ' ' ? 'Space' : e.key.length === 1 ? e.key.toUpperCase() : e.key; S.v[b.dataset.key] = k; b.previousElementSibling.textContent = k || '-'; say(b.dataset.key.split('.')[1] + ': ' + (k || 'no key'));
  }, true);
  strip.addEventListener('keydown', function (e) {
    var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault();
    var i = (PAGES.indexOf(BY[S.tab]) + d + PAGES.length) % PAGES.length; show(PAGES[i][0]); strip.children[i].focus({ preventScroll: true });
  });

  // the ring: the hand's direction from the middle is a place on the hexagon
  var held = null;
  function turn(e) {
    var r = held.getBoundingClientRect(), a = (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI + 450) % 360, i = Math.floor(a / 60);
    var f = (i + .5 + Math.tan((a - i * 60 - 30) * Math.PI / 180) / (2 * Math.tan(Math.PI / 6))) / 6, now = S.ticks[S.mode] / MAX;
    if (Math.abs(f - now) > .5) f = now > .5 ? 1 : 0;   // not over the top from full to nothing
    setTicks(S.mode, f * MAX);
  }
  box.addEventListener('pointerdown', function (e) { var r = e.target.closest('[data-ring]'); if (!r) return; held = r; r.setPointerCapture(e.pointerId); turn(e); });
  box.addEventListener('pointermove', function (e) { if (held) turn(e); });
  ['pointerup', 'pointercancel'].forEach(function (n) { box.addEventListener(n, function () { if (held) { held = null; say(MODES[S.mode] + ': ' + S.ticks[S.mode] + ' ticks'); } }); });
  box.addEventListener('keydown', function (e) {
    if (!e.target.matches('[data-ring]')) return; var d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key]; if (d) { e.preventDefault(); setTicks(S.mode, S.ticks[S.mode] + d); }
  });
  var foot = box.querySelector('.m-foot small');
  setInterval(function () { foot.textContent = (R.version || '') + (STAGE.calm ? '' : ' - ' + STAGE.fps() + ' fps'); }, 700);
  show('home');
})();
