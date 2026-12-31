(function () {
  'use strict';
  var calm = window.STAGE.calm, $ = function (id) { return document.getElementById(id); }, r = window.SYNCA_RELEASE || {};
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function each(q, f) { document.querySelectorAll(q).forEach(f); }

  /* ---------- the numbers of the release ---------- */
  if (r.download) each('[data-dl]', function (a) { a.href = r.download.url; a.setAttribute('download', r.download.name); });
  if (r.source) each('[data-src]', function (a) { a.href = r.source.url; a.setAttribute('download', r.source.name); });
  each('[data-v]', function (e) { e.textContent = r[e.dataset.v] || ''; });
  if (r.version) $('meta').textContent = r.version + ', Geometry Dash ' + r.gd + ', Geode ' + r.geode + ', Windows, ' + (r.download.bytes / 1048576).toFixed(1) + ' MB, ' + r.date;
  if (r.download) $('hash').textContent = 'SHA-256 of the file: ' + r.download.sha256;
  var c = r.counts || {};
  $('stats').innerHTML = [['settings', 'settings'], ['tabs', 'pages in the menu'], ['themes', 'themes'], ['languages', 'languages']].filter(function (x) { return c[x[0]]; }).map(function (x) { return '<li class="rv"><b data-n="' + c[x[0]] + '">' + c[x[0]] + '</b>' + x[1] + '</li>'; }).join('');
  $('modes').innerHTML = ['Cube', 'Ship', 'Ball', 'UFO', 'Wave', 'Robot', 'Spider', 'Swing'].map(function (m) { return '<figure><img src="assets/img/gd/' + m.toLowerCase() + '.png" alt=""><i></i>' + m + '</figure>'; }).join('');
  function words(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>'); }
  function entry(v) {
    var out = '', open = false;
    v.lines.forEach(function (l) {
      var li = /^\s*[-*]\s+/.test(l); if (li !== open) { out += li ? '<ul>' : '</ul>'; open = li; }
      out += li ? '<li>' + words(l.replace(/^\s*[-*]\s+/, '')) + '</li>' : '<p>' + words(l.replace(/^#+\s*/, '')) + '</p>';
    });
    return out + (open ? '</ul>' : '');
  }
  $('log').innerHTML = r.changelog && r.changelog[0] ? entry(r.changelog[0]) : '<p class="empty">No changes listed.</p>';

  /* ---------- things come in as you scroll ---------- */
  if ('IntersectionObserver' in window && !calm) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in');
        var b = e.target.querySelector('b[data-n]'); if (b) countUp(b);
      });
    }, { rootMargin: '0px 0px -7% 0px' });
    each('.rv', function (el) { el.style.setProperty('--d', Array.prototype.indexOf.call(el.parentNode.children, el) % 4 * .08 + 's'); io.observe(el); });
  } else each('.rv', function (el) { el.classList.add('in'); });
  function countUp(b) { var n = +b.dataset.n, t0 = performance.now(); (function step(t) { var k = Math.min(1, Math.max(0, t - t0) / 1300); b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0); }

  var nav = $('nav'), bar = $('progress'), was = 0, links = [].slice.call(document.querySelectorAll('.links a'));
  function onScroll() {
    var y = scrollY; bar.style.transform = 'scaleX(' + (y / Math.max(1, document.documentElement.scrollHeight - innerHeight)) + ')';
    if (Math.abs(y - was) > 8) { nav.classList.toggle('hide', y > was && y > 500); was = y; }
    var on = null; links.forEach(function (a) { if (document.querySelector(a.hash).getBoundingClientRect().top < innerHeight * .4) on = a; }); links.forEach(function (a) { a.classList.toggle('on', a === on); });
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- cards lean to the hand, clicks throw hexagons ---------- */
  each('.card', function (el) {
    el.addEventListener('pointermove', function (e) {
      var b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
      if (!calm && e.pointerType === 'mouse') { el.style.setProperty('--ry', (x - .5) * 7 + 'deg'); el.style.setProperty('--rx', (.5 - y) * 7 + 'deg'); }
    });
    el.addEventListener('pointerleave', function () { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });
  if (!calm) addEventListener('pointerdown', function (e) {
    for (var i = 0; i < 7; i++) (function (s) {
      s.className = 'spark'; s.style.left = e.clientX - 4 + 'px'; s.style.top = e.clientY - 5 + 'px'; document.body.appendChild(s); var a = Math.random() * 6.28, d = 26 + Math.random() * 34;
      s.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + Math.sin(a) * d + 'px) rotate(120deg) scale(0)', opacity: 0 }], { duration: 450 + Math.random() * 300, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = function () { s.remove(); };
    })(document.createElement('span'));
  });

  /* ---------- windows ---------- */
  each('dialog', function (d) { d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) d.close(); }); });
  window.showPicture = function (src, name) { $('bigImg').src = src; $('bigImg').alt = name; $('big').showModal(); };

  /* ---------- the ring of pictures ---------- */
  (function () {
    function P(f, n, t) { return { src: 'assets/img/menu/' + f + '.jpg', name: n, text: t }; }
    var SETS = {
      pages: [P('home', 'Home', 'Your quick settings, the macro panel and every window.'), P('buffer', 'Buffer', 'What the buffer may do, and the stage.'), P('prediction', 'Prediction', 'How much the ghost understands of the level.'), P('visuals', 'Visuals', 'The heatmap, the HUD and the physics rate.'),
        P('gamemodes', 'Gamemodes', 'A window for every gamemode, fixed or random.'), P('orbs', 'Orb Timing', 'Nine orbs, each with its own window.'), P('keybinds', 'Keybinds', 'Every key of the mod.'), P('macro', 'Macro bot', 'Record, play, library, tools and video render.'), P('editor', 'Path editor', 'Making a path without playing the level first.'),
        P('themes', 'Themes', '44 themes, panels in three looks, music.'), P('advanced', 'Advanced', 'Click bias, orb margin and the adaptive buffer.'), P('assist', 'Alt Assist', 'The spam assist: Safe, Aggressive or Full.'), P('straight', 'Straight Flight', 'Your line with and without the assist.'), P('late', 'Late Click', 'A press that came too late is played earlier.'),
        P('graph', 'Click Graph', 'How early your clicks are.'), P('clicksync', 'Click Sync', 'Records your level with every click in time.'), P('stage', 'Stage Switch', 'Another stage for each part of a level.'), P('engine', 'Engine', 'How deep the ghost looks.'), P('terminal', 'Terminal', 'What the buffer did with every click.'),
        P('experimental', 'Experimental', 'New things, still being tested.'), P('fun', 'Fun', 'Info on screen, sounds and flashes.'), P('display', 'Display', 'The colours of the whole game.'), P('presets', 'Presets', 'Whole setups in one press.'), P('language', 'Language', 'The menu in 18 languages.')],
      themes: [P('th-event-horizon', 'Event Horizon', 'A black hole swallowing its light.'), P('th-starwheel', 'Starwheel', 'A spiral galaxy turning slowly.'), P('th-inferno', 'Inferno', 'Fire, embers and rising heat.'), P('th-heaven', 'Heaven', 'Golden rings above the clouds.'), P('th-prism', 'Prism', 'Light split by turning glass.'),
        P('th-downpour', 'Downpour', 'Neon city lights through the rain.'), P('th-sakura-dream', 'Sakura Dream', 'Moonlit cherry blossoms over a pagoda.'), P('th-night-star', 'Night Star', 'A heavy metal star before a cold light.')]
    };
    var ring = $('ring'), set, at = 0, cards = [];
    function open(k) {
      set = SETS[k]; at = 0;
      ring.innerHTML = set.map(function (p, i) { return '<button type="button" tabindex="-1" data-i="' + i + '" aria-label="' + p.name + '"><img alt="" width="1280" height="720" draggable="false"></button>'; }).join(''); cards = [].slice.call(ring.children);
      $('chips').innerHTML = set.map(function (p, i) { return '<button type="button" data-i="' + i + '">' + p.name + '</button>'; }).join(''); go(0);
    }
    function go(i) {
      var n = set.length; at = (i + n) % n; var w = Math.min(innerWidth * .62, 880);
      cards.forEach(function (el, j) {
        var d = (j - at + n + Math.floor(n / 2)) % n - Math.floor(n / 2), a = Math.abs(d), s = Math.sign(d), im = el.firstChild;
        if (a < 4 && !im.src) im.src = set[j].src;   // only the pictures near the middle are loaded
        el.style.cssText = '--x:' + (s * (a ? w * (.38 + .26 * a) : 0)) + 'px;--z:' + -230 * a + 'px;--r:' + -s * Math.min(52, 30 + a * 8) + 'deg;--o:' + (a > 3 ? 0 : 1) + ';--l:' + (a ? Math.max(.25, .7 - a * .15) : 1) + ';--i:' + (20 - a) + (a > 3 ? ';pointer-events:none;visibility:hidden' : '');
      });
      $('cap').innerHTML = '<b>' + set[at].name + '</b>' + set[at].text;
      var row = $('chips'); [].forEach.call(row.children, function (b, j) { b.classList.toggle('on', j === at); b.setAttribute('aria-pressed', j === at); if (j === at && row.scrollWidth > row.clientWidth) row.scrollTo({ left: b.offsetLeft - row.offsetLeft - row.clientWidth / 2 + b.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }); });
    }
    var from = null, dragged = false;
    ring.addEventListener('pointerdown', function (e) { from = e.clientX; dragged = false; });
    addEventListener('pointermove', function (e) { if (from === null) return; var d = e.clientX - from, step = Math.max(60, innerWidth * .09); if (Math.abs(d) > step) { go(at - Math.sign(d)); from = e.clientX; dragged = true; } });
    ['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function () { from = null; }); });
    ring.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || dragged) return; if (+b.dataset.i === at) window.showPicture(set[at].src, set[at].name); else go(+b.dataset.i); });
    ring.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') go(at + 1); else if (e.key === 'ArrowLeft') go(at - 1); else if (e.key === 'Enter') window.showPicture(set[at].src, set[at].name); else return; e.preventDefault(); });
    $('chips').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) go(+b.dataset.i); });
    $('prev').onclick = function () { go(at - 1); }; $('next').onclick = function () { go(at + 1); };
    $('shotKind').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; [].forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); open(b.dataset.k); });
    addEventListener('resize', function () { go(at); }); open('pages');
  })();

  /* ---------- the full changelog: its text is loaded when somebody opens it ---------- */
  (function () {
    var body = $('clBody'), side = $('clNav'), timer = 0, asked = false;
    function show() {
      var q = $('clFind').value.trim().toLowerCase(), list = window.CHANGELOG.map(function (v) {
        return !q || v.version.toLowerCase().indexOf(q) >= 0 ? v : { version: v.version, lines: v.lines.filter(function (l) { return l.toLowerCase().indexOf(q) >= 0; }) };
      }).filter(function (v) { return v.lines.length; });
      body.innerHTML = list.map(function (v, i) { return '<section id="cl' + i + '"><h3>' + esc(v.version) + '</h3>' + entry(v) + '</section>'; }).join('') || '<p class="empty">No version says anything about that.</p>';
      side.innerHTML = list.map(function (v, i) { return '<button type="button" data-i="' + i + '">' + esc(v.version.split(/[ (:]/)[0]) + '</button>'; }).join(''); body.scrollTop = 0;
    }
    function open() {
      $('changelog').showModal();
      if (window.CHANGELOG || asked) return; asked = true;
      var s = document.createElement('script'); s.src = 'data/changelog.js?v=' + encodeURIComponent(r.version || ''); s.onload = show;
      s.onerror = function () { asked = false; s.remove(); body.innerHTML = '<p class="empty">The changelog could not be loaded. Close this window and try again.</p>'; }; document.body.appendChild(s);
    }
    document.addEventListener('click', function (e) { if (e.target.closest('[data-changelog]')) open(); });
    side.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) $('cl' + b.dataset.i).scrollIntoView({ block: 'start' }); });
    $('clFind').addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { if (window.CHANGELOG) show(); }, 200); });
  })();

  /* ---------- online ---------- */
  (function () {
    var base = String(window.SORA_ONLINE_URL || '').replace(/\/+$/, ''), kind = 'cfg', page = 0, timer = 0, list = $('list'), pager = $('pager');
    function api(path, opt) {
      return fetch(base + path, opt).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (j) { if (!res.ok) throw new Error(j.error || ('server error ' + res.status)); return j; });
      });
    }
    if (!base) {
      list.innerHTML = '<div class="empty">Online is not switched on for this site yet. Meanwhile, share configs in the mod: CONFIGS, then EXPLORE.</div>';
      $('pSend').disabled = true; each('#kinds button', function (b) { b.disabled = true; }); return;
    }
    function load() {
      list.innerHTML = '<div class="empty">Loading…</div>';
      api('/items?kind=' + kind + '&sort=' + $('sort').value + '&page=' + page + '&q=' + encodeURIComponent($('q').value.trim()) + '&author=' + encodeURIComponent($('who').value.trim())).then(function (j) {
        var items = j.items || [];
        if (!items.length) { list.innerHTML = '<div class="empty">Nothing here yet. Be the first to share one.</div>'; pager.innerHTML = ''; return; }
        list.innerHTML = items.map(function (it) {
          var sub = [it.author ? 'by ' + it.author : '', it.level || '', it.desc || ''].filter(Boolean).join(', ');
          return '<div class="item"><div class="t"><b>' + esc(it.name) + '</b><span>' + esc(sub) + '</span></div><span class="n">' + (+it.downloads || 0) + ' downloads' + (it.mod ? ', ' + esc(it.mod) : '') + '</span>' +
            '<button type="button" class="hx small" data-id="' + esc(it.id) + '" data-name="' + esc(it.name) + '"><span>' + (kind === 'cfg' ? 'Copy code' : 'Download') + '</span></button></div>';
        }).join('');
        pager.innerHTML = j.pages > 1 ? '<button type="button" data-p="-1" aria-label="Page before"' + (page ? '' : ' disabled') + '>‹</button><span>' + (page + 1) + ' / ' + (+j.pages) + '</span><button type="button" data-p="1" aria-label="Next page"' + (page + 1 < j.pages ? '' : ' disabled') + '>›</button>' : '';
      }).catch(function (e) { list.innerHTML = '<div class="empty">The online server did not answer (' + esc(e.message) + ').</div>'; pager.innerHTML = ''; });
    }
    list.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-id]'); if (!b) return;
      var t = b.firstChild, label = t.textContent; t.textContent = '…';
      api('/items/' + encodeURIComponent(b.dataset.id) + '?dl=1').then(function (j) {
        if (kind === 'cfg') return navigator.clipboard.writeText(j.content).then(function () { t.textContent = 'Copied'; });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([j.content], { type: 'application/octet-stream' }));
        a.download = (b.dataset.name || 'item').replace(/[^\w\- ]+/g, '_') + (kind === 'macro' ? '.synca2' : '.txt');
        a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); t.textContent = 'Saved';
      }).catch(function (err) { t.textContent = 'Failed'; b.title = err.message; }).then(function () { setTimeout(function () { t.textContent = label; }, 1800); });
    });
    pager.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b && !b.disabled) { page += +b.dataset.p; load(); } });
    $('kinds').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; each('#kinds button', function (x) { x.classList.toggle('on', x === b); }); kind = b.dataset.kind; page = 0; load();
    });
    ['q', 'who'].forEach(function (id) { $(id).addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { page = 0; load(); }, 350); }); });
    $('sort').addEventListener('change', function () { page = 0; load(); });
    $('pSend').addEventListener('click', function () {
      var msg = $('pMsg'), body = { kind: 'cfg', name: $('pName').value.trim(), author: $('pAuthor').value.trim(), desc: $('pDesc').value.trim(), content: $('pCode').value.trim(), mod: r.version || '' };
      if (body.name.length < 2) { msg.className = 'msg err'; msg.textContent = 'Give it a name (2 letters or more).'; return; }
      if (body.content.indexOf('synca1;') !== 0) { msg.className = 'msg err'; msg.textContent = 'That is not a setup code. In the mod: CONFIGS, then COPY CODE.'; return; }
      msg.className = 'msg'; msg.textContent = 'Publishing…';
      api('/items', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(function (j) {
        msg.className = 'msg ok'; msg.textContent = 'Published. Keep this key if you want to remove it later: ' + j.token;
        $('pCode').value = ''; kind = 'cfg'; page = 0; $('sort').value = 'new'; each('#kinds button', function (x) { x.classList.toggle('on', x.dataset.kind === 'cfg'); }); load();
      }).catch(function (e) { msg.className = 'msg err'; msg.textContent = e.message; });
    });
    load();
  })();
})();
