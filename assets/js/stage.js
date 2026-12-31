// The live scene of the mod's menu behind the page, the change of theme through the mod's own tunnel, and the cat of dots.
window.STAGE = (function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, SRC = window.SCENES, root = document.documentElement;
  // the colours are those of src/sora_scene.cpp (PALETTES); dim = how much darker the page makes this scene
  var THEMES = [
    ['HEXAGON', 'HEX', [1, .18, .72], [.42, .10, 1], [1, .75, .95], .12], ['EVENT HORIZON', 'HOLE', [1, .52, .14], [.62, .16, .06], [1, .93, .78], .15],
    ['STARWHEEL', 'GALAXY', [.62, .42, 1], [.22, .16, .85], [1, .62, .92], .12], ['TIDE', 'TIDE', [.55, .72, 1], [.06, .22, .62], [.80, .94, 1], .3],
    ['SOURCE', 'CODE', [.20, 1, .55], [.02, .45, .28], [.80, 1, .88], .3], ['INFERNO', 'FIRE', [1, .38, .06], [.62, .05, .03], [1, .82, .35], .3],
    ['HYPERCUBE', 'HYPER', [.35, .95, 1], [.30, .25, 1], [.9, 1, 1], .2], ['CATHEDRAL', 'HALL', [1, .62, .30], [.36, .16, .52], [1, .88, .62], .35],
    ['HEAVEN', 'HEAVEN', [.95, .70, .32], [.55, .68, .98], [1, .86, .80], .55], ['PORCELAIN', 'CHINA', [.80, .58, .22], [.22, .36, .72], [1, .88, .55], .5],
    ['PRISM', 'PRISM', [1, .25, .70], [.30, .30, 1], [1, 1, 1], .15], ['DOWNPOUR', 'RAIN', [1, .20, .62], [.20, .55, 1], [1, .75, .35], .3]
  ].map(function (t) { return { name: t[0], key: t[1], a: t[2], b: t[3], c: t[4], dim: t[5] }; });
  function rgb(v) { return 'rgb(' + v.map(function (x) { return Math.round(x * 255); }).join(',') + ')'; }

  function Painter(canvas, alpha) {
    var gl = canvas.getContext('webgl', { alpha: alpha, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return null;
    var made = {}, now = null, side = gl.getExtension('KHR_parallel_shader_compile');
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    function begin(body) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, 'precision highp float;\n' + SRC.PRELUDE + body]].forEach(function (s) {
        var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); gl.attachShader(p, o);
      });
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
      return { p: p };
    }
    function finish(m) {
      var p = m.p;
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
      var u = {}; ['uT', 'uR', 'uM', 'uA', 'uB', 'uC'].forEach(function (k) { u[k] = gl.getUniformLocation(p, k); });
      return { p: p, u: u };
    }
    return {
      // starts to make a scene beside the page and says when it is there (a browser without that makes it in use())
      ready: function (key, body) {
        if (!(key in made)) made[key] = begin(body);
        return !made[key] || !!made[key].u || !side || gl.isContextLost() || gl.getProgramParameter(made[key].p, side.COMPLETION_STATUS_KHR);
      },
      use: function (key, body, th) {
        if (!(key in made)) made[key] = begin(body);
        if (made[key] && !made[key].u) made[key] = finish(made[key]);
        if (!made[key]) return false;
        now = made[key]; gl.useProgram(now.p);
        gl.uniform3fv(now.u.uA, th.a); gl.uniform3fv(now.u.uB, th.b); gl.uniform3fv(now.u.uC, th.c);
        return true;
      },
      draw: function (t, mx, my) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform1f(now.u.uT, t); gl.uniform2f(now.u.uR, canvas.width, canvas.height); gl.uniform2f(now.u.uM, mx, my);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }

  /* ---------- the scene ---------- */
  var cv = document.getElementById('scene'), scene = SRC && Painter(cv, false), cur = THEMES[0], alive = false, frozen = false;
  var budget = innerWidth < 700 ? 200000 : 520000, mx = 0, my = 0, sx = 0, sy = 0, last = 0, slow = 0, count = 0, prev = 0, fps = 60;
  function size() {
    var k = Math.min(1, Math.sqrt(budget / (innerWidth * innerHeight)));
    cv.width = Math.max(1, Math.round(innerWidth * k)); cv.height = Math.max(1, Math.round(innerHeight * k));
    if (alive && (calm || frozen)) scene.draw(9, 0, 0);
  }
  function dress(th) {
    cur = th;
    root.style.setProperty('--a', rgb(th.a)); root.style.setProperty('--b', rgb(th.b)); root.style.setProperty('--c', rgb(th.c));
    if (scene) alive = scene.use(th.key, SRC[th.key] + SRC.MAIN, th) || alive;
    if (alive && (calm || frozen)) scene.draw(9, 0, 0);
    shade();
  }
  var dim = document.getElementById('dim');
  function shade() { dim.style.opacity = Math.min(.8, cur.dim + Math.min(1, scrollY / (innerHeight * .9)) * .5).toFixed(3); }
  addEventListener('scroll', shade, { passive: true });
  addEventListener('resize', size);
  addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; }, { passive: true });
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); alive = false; });
  function frame(ms) {
    var dt = ms - prev; prev = ms;
    if (dt > 0 && dt < 500) {
      fps += (1000 / dt - fps) * .05; slow += dt;
      if (++count === 50) {   // too slow for this computer: fewer pixels, and at the smallest size a still picture
        if (slow / count > 27) { if (budget > 90000) { budget *= .55; size(); } else if (slow / count > 45) { frozen = true; } }
        slow = 0; count = 0;
      }
    }
    if (alive && !frozen && ms - last > 21) { last = ms; sx += (mx - sx) * .06; sy += (my - sy) * .06; scene.draw(ms / 1000 + 8, sx, sy); }
    requestAnimationFrame(frame);
  }
  size(); dress(THEMES[0]);
  if (!calm) requestAnimationFrame(frame);

  /* ---------- another theme, through the tunnel of the mod ---------- */
  var tv = document.getElementById('tunnel'), tunnel = null, busy = false, want = null;
  function theme(i) {
    if (!THEMES[i]) return;
    want = THEMES[i]; go(want);
  }
  function go(th) {
    if (th !== want || busy) return;   // (another one was chosen meanwhile; a running tunnel looks at `want` at its end)
    if (th === cur) return;
    if (scene && !scene.ready(th.key, SRC[th.key] + SRC.MAIN)) { setTimeout(go, 30, th); return; }
    if (calm || !scene || frozen) { dress(th); return; }
    tunnel = tunnel || Painter(tv, true);
    if (!tunnel || !tunnel.use('T', SRC.TUNNEL_MAIN, { a: th.a, b: th.b, c: th.c })) { dress(th); return; }
    busy = true; tv.width = Math.round(innerWidth * .6); tv.height = Math.round(innerHeight * .6); tv.style.display = 'block';
    var k = 0, before = performance.now(), swapped = false;
    (function step(ms) {
      k = Math.min(1, k + Math.min(40, Math.max(0, ms - before)) / 1150); before = ms;   // (a slow moment while the scene is made is not skipped over)
      tunnel.draw(k, 0, 0);
      if (k >= .5 && !swapped) { swapped = true; dress(th); }
      if (k < 1) requestAnimationFrame(step); else { tv.style.display = 'none'; busy = false; go(want); }
    })(before);
  }

  /* ---------- the cat ---------- */
  (function () {
    var c = document.getElementById('cat'), g = c.getContext('2d'), D = window.CAT || [], n = D.length / 2, x = [], y = [], t0 = 0, seen = true, px = -999, py = -999, W, H, k;
    function fit() { var r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = c.width = r.width * d; H = c.height = r.height * d; k = W / 332.6; if (calm) draw(9e9); }
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, r = 300 + Math.random() * 500; x[i] = D[i * 2] + Math.cos(a) * r; y[i] = 343.9 - D[i * 2 + 1] + Math.sin(a) * r; }
    function draw(ms) {
      if (!t0) t0 = ms;
      var s = getComputedStyle(root), A = s.getPropertyValue('--a'), B = 'color-mix(in srgb,' + s.getPropertyValue('--b') + ' 60%,#e9c8ff)', at = calm ? 2 : (ms / 3200) % 1.8 - .4;
      g.clearRect(0, 0, W, H);
      var gr = g.createLinearGradient(0, H * .15, W, H * .85); gr.addColorStop(0, B);
      if (at > .06 && at < .94) { gr.addColorStop(at - .06, 'color-mix(in srgb,' + A + ' ' + Math.round(at * 100) + '%,' + B + ')'); gr.addColorStop(at, '#fff'); gr.addColorStop(at + .06, A); }
      gr.addColorStop(1, A); g.fillStyle = gr; g.beginPath();
      for (var i = 0; i < n; i++) {
        var tx = D[i * 2], ty = 343.9 - D[i * 2 + 1];
        if (calm) { x[i] = tx; y[i] = ty; }
        else {
          var late = (ms - t0) / 1000 - .25 - (i % 97) / 160;
          if (late > 0) { x[i] += (tx - x[i]) * .085; y[i] += (ty - y[i]) * .085; }
          var dx = x[i] - px, dy = y[i] - py, d2 = dx * dx + dy * dy;
          if (d2 < 2600) { var f = (2600 - d2) / 2600 * 7 / Math.sqrt(d2 + 1); x[i] += dx * f; y[i] += dy * f; }
        }
        g.moveTo((x[i] + 2.3) * k, y[i] * k); g.arc(x[i] * k, y[i] * k, 2.1 * k, 0, 6.29);
      }
      g.fill();
    }
    fit(); addEventListener('resize', fit);
    if (calm) return;
    addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); px = (e.clientX - r.left) / r.width * 332.6; py = (e.clientY - r.top) / r.height * 343.9; }, { passive: true });
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(c);
    (function loop(ms) { if (seen && ms) draw(ms); requestAnimationFrame(loop); })(0);
  })();

  return { themes: THEMES, theme: theme, calm: calm, rgb: rgb, current: function () { return THEMES.indexOf(cur); }, fps: function () { return Math.round(fps); } };
})();
