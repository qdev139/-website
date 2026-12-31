// made from src/sora_shaders.hpp: the live scenes of the mod's menu
window.SCENES = {
  PRELUDE: `
uniform float uT;
uniform vec2 uR;
uniform vec2 uM;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float hash1(float n) { return fract(sin(n * 91.3458) * 47453.5453); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
    return v;
}
float sdHex(vec2 p, float r) {
    p = abs(p.yx);
    p -= 2.0 * min(dot(vec2(-0.8660254, 0.5), p), 0.0) * vec2(-0.8660254, 0.5);
    p -= vec2(clamp(p.x, -0.5773503 * r, 0.5773503 * r), r);
    return length(p) * sign(p.y);
}
vec4 hexGrid(vec2 p) {
    vec2 s = vec2(1.0, 1.7320508);
    vec2 a = mod(p, s) - s * 0.5;
    vec2 b = mod(p - s * 0.5, s) - s * 0.5;
    vec2 g = dot(a, a) < dot(b, b) ? a : b;
    return vec4(g, floor((p - g) * 2.0 + 0.5));
}
vec3 stars(vec2 uv, float n) {
    vec2 g = uv * n, c = floor(g), f = fract(g) - 0.5;
    float h = hash(c);
    vec2 o = vec2(hash(c + 3.1), hash(c + 7.7)) - 0.5;
    float d = length(f - o * 0.7);
    float tw = 0.6 + 0.4 * sin(uT * (0.5 + h * 2.0) + h * 40.0);
    return vec3(smoothstep(0.045, 0.0, d) * step(0.86, h) * tw);
}
`,
  MAIN: `
void main() {
    vec2 st = gl_FragCoord.xy / uR;
    vec2 uv = (gl_FragCoord.xy * 2.0 - uR) / uR.y;
    vec3 c = scene(uv, st);
    c = c / (1.0 + max(max(c.r, c.g), c.b) * 0.18);
    c += (hash(gl_FragCoord.xy + fract(uT) * 61.0) - 0.5) / 160.0;
    gl_FragColor = vec4(max(c, 0.0), 1.0);
}
`,
  HEX: `
float gEdge;
float gKind;
float ring(vec3 p, float r, float w, float h) {
    vec2 q = vec2(abs(sdHex(p.xy, r)) - w, abs(p.z) - h);
    float d = min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - 0.008;
    gEdge = abs(min(q.x, q.y));
    return d;
}
float field(vec3 p) {
    vec3 q = p;
    q.z += uT * 0.55;
    vec3 cell = vec3(3.4, 3.1, 4.2);
    vec3 id = floor(q / cell);
    q = mod(q, cell) - cell * 0.5;
    float h = hash(id.xy + id.z * 7.31);
    float h2 = hash(id.yx + id.z * 3.17 + 5.0);
    q += (vec3(h, h2, fract(h * 7.0)) - 0.5) * 0.9;
    q.xy = rot(uT * (h - 0.5) * 0.8 + h * 6.28) * q.xy;
    q.xz = rot(uT * (h2 - 0.5) * 0.9 + h2 * 6.28) * q.xz;
    float r = 0.10 + 0.26 * h * h;
    float d;
    if (h2 > 0.45) d = ring(q, r, r * 0.16, r * 0.22);
    else {
        vec2 e = vec2(sdHex(q.xy, r), abs(q.z) - r * 0.30);
        d = min(max(e.x, e.y), 0.0) + length(max(e, 0.0)) - 0.006;
        gEdge = abs(min(e.x, e.y));
    }
    float keep = length(p.xy) - 1.75;
    return max(d, -keep);
}
float map(vec3 p) {
    vec3 a = p;
    a.xz = rot(0.34 * sin(uT * 0.27) + uM.x * 0.16) * a.xz;
    a.yz = rot(0.30 * cos(uT * 0.23) - uM.y * 0.14) * a.yz;
    float d = ring(a, 1.20, 0.085, 0.10);
    float e = gEdge, k = 0.0;
    vec3 b = p;
    b.yz = rot(uT * 0.42 + 0.6) * b.yz;
    b.xy = rot(0.5236) * b.xy;
    float d2 = ring(b, 0.965, 0.045, 0.07);
    if (d2 < d) { d = d2; e = gEdge; k = 0.35; }
    vec3 c = p;
    c.xz = rot(-uT * 0.56) * c.xz;
    float d3 = ring(c, 0.80, 0.028, 0.05);
    if (d3 < d) { d = d3; e = gEdge; k = 0.7; }
    float d4 = field(p) * 0.72;
    if (d4 < d) { d = d4; e = gEdge; k = 1.0; }
    gEdge = e;
    gKind = k;
    return d;
}
vec3 env(vec3 r) {
    float v = r.y * 0.5 + 0.5;
    vec3 c = mix(uB * 0.10, uA * 0.30, v);
    c += uA * 1.5 * smoothstep(0.86, 1.0, sin(r.x * 5.0 + r.y * 3.0 + 1.0));
    c += uB * 1.2 * smoothstep(0.80, 1.0, sin(r.y * 6.0 - r.x * 2.0));
    c += vec3(1.0, 0.92, 1.0) * 1.6 * smoothstep(0.965, 1.0, sin(r.x * 4.0 - r.z * 3.0 + r.y * 7.0));
    return c;
}
vec3 shade(vec3 p, vec3 rd, float edge, float w) {
    vec2 e = vec2(max(0.003, w), 0.0);
    float d0 = map(p);
    vec3 n = normalize(vec3(map(p + e.xyy), map(p + e.yxy), map(p + e.yyx)) - d0);
    vec3 grad = mix(uB, uA, smoothstep(-1.15, 1.05, p.y + 0.25 * p.x));
    vec3 l = normalize(vec3(-0.5, 0.8, 0.75));
    float dif = max(dot(n, l), 0.0);
    float back = max(dot(n, normalize(vec3(0.4, -0.5, -0.7))), 0.0);
    float fre = pow(1.0 - clamp(dot(n, -rd), 0.0, 1.0), 3.0);
    vec3 m = grad * (0.10 + 0.55 * dif) + uB * back * 0.35;
    m += env(reflect(rd, n)) * (0.35 + 0.8 * fre) * mix(vec3(1.0), grad, 0.45);
    m += mix(grad, vec3(1.0, 0.9, 1.0), 0.45) * smoothstep(max(0.020, w * 3.0), 0.0, edge) * 0.95;
    return m + grad * fre * 0.7;
}
vec3 scene(vec2 uv, vec2 st) {
    vec3 ro = vec3(uM.x * 0.22, uM.y * 0.14, 3.55);
    vec3 rd = normalize(vec3(uv * 0.62 - ro.xy * 0.10, -1.55));
    float r = length(uv);
    // the hall behind: hexagon tiles, lit near the middle, pillars at the sides
    vec4 hg = hexGrid(uv * 3.4 + uM * 0.12 + vec2(0.0, uT * 0.03));
    float tile = hash(hg.zw);
    float line = smoothstep(0.055, 0.0, abs(sdHex(hg.xy, 0.5)));
    float pulse = pow(0.5 + 0.5 * sin(uT * 0.7 + tile * 40.0), 8.0);
    vec3 col = mix(uB, uA, smoothstep(-0.9, 0.9, uv.y)) * (0.030 + 0.05 * exp(-r * 1.3));
    col += mix(uB, uA, tile) * line * (0.05 * exp(-r * 0.9) + 0.10 * pulse * exp(-r * 0.7));
    col += uA * pulse * step(0.8, tile) * 0.045;
    float pillar = smoothstep(0.35, 0.0, abs(fract(uv.x * 0.9 + uM.x * 0.04) - 0.5) - 0.12) * smoothstep(0.7, 1.7, abs(uv.x));
    col *= 1.0 - 0.65 * pillar;
    // the light behind the rings
    vec2 dir = uv / max(r, 0.001);
    float rays = 0.55 * noise(dir * 6.0 + vec2(uT * 0.18, 9.0)) + 0.45 * noise(dir * 15.0 + vec2(4.0, -uT * 0.13));
    rays = pow(rays, 3.0) * exp(-r * 0.95);
    col += mix(uA, vec3(1.0, 0.86, 1.0), 0.35) * rays * 1.7;
    col += uA * 0.32 * exp(-r * r * 2.2) + uC * 0.10 * exp(-r * r * 7.0);
    // the solid hexagons. A ray that only just misses one leaves its colour in part (close / nearT): the edges are smooth, not stairs
    float px = 0.80 / uR.y;
    float t = 0.6, glow = 0.0, hit = 0.0, close = 9.0, nearT = 0.0, passed = 0.0;
    vec3 p;
    for (int i = 0; i < 72; i++) {
        p = ro + rd * t;
        float d = map(p);
        glow += 0.010 / (0.030 + d * d * 26.0) * (gKind < 0.9 ? 1.0 : 0.35);
        float w = px * t, k = d / w;
        if (k < 0.45) { hit = 1.0; break; }
        if (passed < 0.5) {
            if (k < close) { close = k; nearT = t; }
            else if (close < 1.9 && k > 3.0) passed = 1.0;
        }
        t += max(d * 0.92, w * 0.7);
        if (t > 13.0) break;
    }
    if (hit > 0.5) {
        float kind = gKind;
        vec3 m = shade(p, rd, gEdge, px * t);
        col = mix(col, m, exp(-max(0.0, t - 3.0) * 0.24) * (kind > 0.9 ? 0.85 : 1.0));
    }
    if (passed > 0.5) {
        p = ro + rd * nearT;
        map(p);
        float kind = gKind;
        vec3 m = shade(p, rd, gEdge, px * nearT);
        col = mix(col, m, exp(-max(0.0, nearT - 3.0) * 0.24) * (kind > 0.9 ? 0.85 : 1.0) * (1.0 - smoothstep(0.45, 1.9, close)));
    }
    col += mix(uB, uA, 0.6 + 0.4 * uv.y) * glow * 0.050;
    // dust in the light
    for (int i = 0; i < 3; i++) {
        float f = float(i);
        vec2 q = uv * (2.2 + f * 1.3) + uM * (0.10 + 0.08 * f) + vec2(uT * 0.03 * (f + 1.0), -uT * 0.045);
        vec2 c = floor(q);
        float h = hash(c + f * 19.0);
        vec2 o = (vec2(h, fract(h * 13.0)) - 0.5) * 0.7;
        col += mix(uA, vec3(1.0), h) * smoothstep(0.030, 0.0, length(fract(q) - 0.5 - o)) * step(0.62, h) * 0.55 * (0.5 + 0.5 * sin(uT + h * 30.0));
    }
    col *= 1.0 - 0.32 * smoothstep(0.9, 2.0, r);
    return col;
}
`,
  HOLE: `
vec3 disc(vec3 p) {
    float r = length(p.xz);
    // the inside goes round faster than the outside. Two pictures of it take turns: one alone would be wound up into noise after a minute
    float a0 = atan(p.z, p.x) + 9.0 / (r + 0.6) - uT * 0.75, more = 1.35 / (0.5 + r * 0.35) - 0.75;
    float k = fract(uT / 10.0), k2 = fract(uT / 10.0 + 0.5), w = 1.0 - abs(2.0 * k - 1.0);
    float a = a0 - more * 10.0 * (k - 0.5), b = a0 - more * 10.0 * (k2 - 0.5) + 40.0;
    float n = mix(fbm(vec2(b * 2.4, r * 3.2)) * 0.65 + 0.35 * fbm(vec2(b * 7.0 + 3.0, r * 9.0)),
        fbm(vec2(a * 2.4, r * 3.2)) * 0.65 + 0.35 * fbm(vec2(a * 7.0 + 3.0, r * 9.0)), w);
    float band = smoothstep(1.15, 1.5, r) * smoothstep(3.7, 1.7, r);
    vec3 hot = mix(uB, uA, smoothstep(3.2, 1.6, r));
    hot = mix(hot, uC, smoothstep(1.9, 1.2, r));
    float dop = 1.0 + 0.75 * p.x / max(r, 0.2);
    return hot * pow(n, 2.0) * band * 3.6 * dop;
}
vec3 scene(vec2 uv, vec2 st) {
    vec3 ro = vec3(uM.x * 0.7, 0.85 + uM.y * 0.45, 5.0);
    vec3 f = normalize(-ro), rt = normalize(cross(f, vec3(0.12, 1.0, 0.0))), up = cross(rt, f);
    vec3 rd = normalize(f * 1.7 + rt * uv.x + up * uv.y);
    vec3 p = ro, v = rd, col = vec3(0.0);
    float cap = 0.0;
    for (int i = 0; i < 72; i++) {
        float r2 = dot(p, p), r = sqrt(r2);
        if (r < 0.92) { cap = 1.0; break; }
        float s = clamp(r * 0.10, 0.045, 0.32);
        v = normalize(v - p * (1.05 / (r2 * r)) * s * 1.5);
        vec3 q = p + v * s;
        if (p.y * q.y < 0.0) {
            vec3 h = mix(p, q, p.y / (p.y - q.y));
            col += disc(h) * (1.0 - cap);
        }
        p = q;
        if (r > 9.0 && dot(p, v) > 0.0) break;
    }
    vec2 sky = vec2(atan(v.z, v.x), v.y * 2.0);
    vec3 bg = stars(sky * 1.6, 9.0) + stars(sky * 1.6 + 3.0, 19.0) * 0.6;
    bg += uB * 0.16 * pow(fbm(sky * 1.5 + 2.0), 2.0) + uA * 0.10 * pow(fbm(sky * 2.3 + 9.0), 3.0);
    col += bg * (1.0 - cap);
    return col;
}
`,
  GALAXY: `
vec3 scene(vec2 uv, vec2 st) {
    vec2 p = uv + uM * 0.05;
    p = rot(-0.42) * p;
    p.y *= 2.1 + uM.y * 0.25;
    float r = length(p), a = atan(p.y, p.x);
    float sw = a + 3.1 * log(r + 0.10) - uT * 0.26;
    float arm = pow(0.5 + 0.5 * cos(sw * 2.0), 2.2);
    float arm2 = pow(0.5 + 0.5 * cos(sw * 2.0 + 1.6), 4.0);
    // the dust goes round with the arms, the middle faster (two pictures take turns, see the black hole)
    float k = fract(uT / 12.0), k2 = fract(uT / 12.0 + 0.5), wk = 1.0 - abs(2.0 * k - 1.0), more = 0.20 / (0.35 + r) - 0.12;
    vec2 q = rot(uT * 0.26 + more * 12.0 * (k - 0.5)) * p, q2 = rot(uT * 0.26 + more * 12.0 * (k2 - 0.5)) * p + 30.0;
    float cloud = mix(fbm(q2 * 3.2 + 4.0), fbm(q * 3.2 + 4.0), wk), dust = mix(fbm(q2 * 6.5 + 11.0), fbm(q * 6.5 + 11.0), wk);
    float fall = exp(-r * 1.35);
    vec3 col = mix(uB, uA, smoothstep(1.5, 0.2, r)) * arm * cloud * fall * 3.4;
    col += uC * arm2 * pow(dust, 2.0) * fall * 1.8;
    col *= 0.45 + 0.85 * smoothstep(0.25, 0.75, dust);
    col += mix(uA, vec3(1.0, 0.95, 0.9), 0.75) * exp(-r * r * 26.0) * 1.7 + uA * exp(-r * 4.2) * 0.75;
    vec2 s = rot(uT * 0.05) * uv;
    col += stars(s, 13.0) * (0.45 + arm * fall * 2.0) + stars(s + 5.0, 27.0) * (0.35 + arm * fall * 3.0);
    col += stars(q * 1.2, 34.0) * fall * 2.0 * wk;
    col += uB * 0.055 * fbm(uv * 1.4 + 20.0);
    return col;
}
`,
  TIDE: `
float sea(vec2 p) {
    float h = 0.0, a = 0.32;
    mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
    float t = uT * 0.95;
    for (int i = 0; i < 5; i++) {
        float w = sin(p.x * 1.1 + t) * 0.6 + noise(p * 1.5 + t * 0.7) * 1.3;
        h += a * (1.0 - abs(sin(w + p.y * 0.8)));
        p = m * p * 1.72;
        a *= 0.46;
        t *= 1.25;
    }
    return h;
}
vec3 scene(vec2 uv, vec2 st) {
    vec2 mp = vec2(0.0, 0.46) + uM * vec2(0.03, 0.02);
    float md = length(uv - mp);
    vec3 sky = mix(uB * 0.10, uA * 0.13, smoothstep(1.0, -0.2, uv.y)) + stars(uv, 15.0) * 0.8;
    sky += uA * 0.24 * exp(-md * 2.2);
    float crater = fbm((uv - mp) * 5.0 + 3.0);
    sky = mix(sky, mix(vec3(1.0, 0.95, 1.0), uA, 0.18 + 0.5 * crater) * (0.95 - 0.35 * crater), smoothstep(0.392, 0.385, md));
    float band = smoothstep(0.45, 0.62, fbm(vec2(uv.x * 0.9 + uT * 0.045, uv.y * 3.6)));
    sky = mix(sky, uB * 0.22 + uA * 0.10, band * 0.55);
    float hz = -0.10 + uM.y * 0.03;
    if (uv.y > hz) return sky;
    vec3 ro = vec3(0.0, 1.15, uT * 0.80);
    vec3 rd = normalize(vec3(uv.x + uM.x * 0.10, uv.y - hz - 0.02, 1.25));
    float t = 0.3;
    vec3 p = ro;
    for (int i = 0; i < 36; i++) {
        p = ro + rd * t;
        float d = p.y - sea(p.xz) * 0.72;
        if (d < 0.004 * t) break;
        t += d * 0.62 + 0.004 * t;
        if (t > 24.0) break;
    }
    vec2 e = vec2(0.03 + 0.012 * t, 0.0);
    float h = sea(p.xz);
    vec3 n = normalize(vec3(h - sea(p.xz + e.xy), e.x * 1.5, h - sea(p.xz + e.yx)));
    vec3 l = normalize(vec3(0.0, 0.35, 1.0));
    float spec = pow(max(dot(reflect(rd, n), l), 0.0), 26.0);
    float fre = pow(1.0 - max(dot(n, -rd), 0.0), 4.0);
    vec3 col = mix(uB * 0.05, uB * 0.30, h) + uA * 0.20 * fre;
    col += mix(uA, vec3(1.0), 0.6) * spec * 1.5;
    float foam = smoothstep(0.52, 0.68, h);
    col = mix(col, mix(uC, vec3(1.0), 0.55) * 0.85, foam * 0.65);
    float lines = smoothstep(0.10, 0.0, abs(fract(h * 9.0) - 0.5) - 0.02) * 0.10;
    col += uA * lines;
    return mix(col, sky, smoothstep(6.0, 22.0, t));
}
`,
  CODE: `
float glyph(vec2 f, float s) {
    vec2 g = floor(f * vec2(4.0, 5.0));
    vec2 q = fract(f * vec2(4.0, 5.0)) - 0.5;
    float on = step(0.48, hash(vec2(g.x > 1.5 ? 3.0 - g.x : g.x, g.y) + s * 17.0));
    float in1 = step(0.08, f.x) * step(f.x, 0.92) * step(0.06, f.y) * step(f.y, 0.94);
    return on * in1 * smoothstep(0.62, 0.30, max(abs(q.x), abs(q.y)));
}
vec3 scene(vec2 uv, vec2 st) {
    vec3 col = uB * 0.035 + uA * 0.05 * exp(-length(uv) * 1.2);
    for (int i = 0; i < 4; i++) {
        float f = float(i);
        float sc = 15.0 - f * 2.9;
        vec2 p = (uv + uM * (0.02 + 0.025 * f)) * vec2(sc, sc * 0.62);
        float cx = floor(p.x);
        float h = hash1(cx + f * 57.0);
        float y = p.y + uT * (1.6 + h * 3.4) * (0.55 + 0.25 * f) + h * 90.0;
        float cy = floor(y);
        float run = 14.0 + 12.0 * h;
        float tail = fract(cy / run + h);
        float s = hash(vec2(cx, cy) + f * 7.0) + floor(uT * (1.0 + 3.0 * h)) * step(0.82, hash(vec2(cy, cx))) * 0.37;
        float g = glyph(vec2(fract(p.x), fract(y)), s);
        float b = pow(1.0 - tail, 2.4);
        float head = smoothstep(1.5 / run, 0.0, tail);
        vec3 tint = mix(uB, uA, b);
        float depth = 0.16 + 0.24 * f;
        col += (tint * b * 1.25 + mix(uC, vec3(1.0), 0.65) * head * 1.3) * g * depth * step(0.28, h);
    }
    col *= 0.85 + 0.15 * sin(uv.y * 260.0);
    return col;
}
`,
  FIRE: `
vec3 scene(vec2 uv, vec2 st) {
    vec2 p = uv * vec2(1.15, 0.85) + uM * 0.05;
    float t = uT * 0.75;
    vec2 q = vec2(fbm(p * 2.0 + vec2(0.0, -t)), fbm(p * 2.0 + vec2(5.2, -t * 1.2)));
    float n = fbm(p * 2.4 + q * 1.6 + vec2(0.0, -t * 1.9));
    float h = uv.y * 0.55 + 0.72 + 0.14 * abs(uv.x) * -1.0;
    float f = clamp(n * 1.75 - h * 0.98, 0.0, 1.4);
    float g = pow(f, 1.35);
    vec3 col = uB * 0.05 + uB * smoothstep(0.0, 0.42, g) * 0.75;
    col = mix(col, uA * 1.05, smoothstep(0.16, 0.62, g));
    col = mix(col, mix(uC, vec3(1.0, 0.97, 0.85), 0.35) * 1.25, smoothstep(0.55, 1.05, g));
    col += uA * 0.10 * smoothstep(0.5, -1.2, uv.y);
    for (int i = 0; i < 5; i++) {
        float k = float(i);
        vec2 e = uv * (2.6 + k * 0.7) + vec2(sin(uT * 0.7 + k * 2.0 + uv.y * 2.4) * 0.35, -uT * (0.55 + 0.17 * k));
        vec2 c = floor(e);
        float r = hash(c + k * 11.0);
        vec2 o = (vec2(r, fract(r * 9.0)) - 0.5) * 0.75;
        float d = length(fract(e) - 0.5 - o);
        col += mix(uA, uC, r) * smoothstep(0.045, 0.0, d) * step(0.66, r) * (0.6 + 0.4 * sin(uT * 9.0 + r * 60.0)) * 1.3;
    }
    return col * 0.86;
}
`,
  HYPER: `
vec2 proj(vec4 v) {
    v.xw = rot(uT * 0.46) * v.xw;
    v.yz = rot(uT * 0.21 + uM.y * 0.4) * v.yz;
    v.zw = rot(uT * 0.17) * v.zw;
    float w = 1.0 / (2.35 - v.w);
    vec3 p = v.xyz * w * 1.55;
    p.xz = rot(uT * 0.13 + uM.x * 0.5) * p.xz;
    return p.xy * (1.75 / (3.3 - p.z));
}
float seg(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a, ba = b - a;
    return length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0));
}
vec3 scene(vec2 uv, vec2 st) {
    float r = length(uv);
    vec3 col = uB * 0.05 * (1.0 - 0.4 * r);
    vec2 g = uv * rot(uT * 0.02);
    for (int k = 0; k < 7; k++) {
        float z = fract(float(k) / 7.0 + uT * 0.10);
        float s = 0.10 + z * z * 2.4;
        vec2 q = abs(rot(z * 0.8) * g);
        float d = abs(max(q.x, q.y) - s);
        col += mix(uB, uA, z) * smoothstep(0.012 + 0.02 * z, 0.0, d) * 0.16 * z * (1.0 - z) * 4.0;
    }
    float glow = 0.0, core = 0.0;
    for (int i = 0; i < 8; i++) {
        float f = float(i);
        float b0 = mod(f, 2.0) * 2.0 - 1.0, b1 = mod(floor(f * 0.5), 2.0) * 2.0 - 1.0, b2 = mod(floor(f * 0.25), 2.0) * 2.0 - 1.0;
        float d = seg(uv, proj(vec4(-1.0, b0, b1, b2)), proj(vec4(1.0, b0, b1, b2)));
        d = min(d, seg(uv, proj(vec4(b0, -1.0, b1, b2)), proj(vec4(b0, 1.0, b1, b2))));
        d = min(d, seg(uv, proj(vec4(b0, b1, -1.0, b2)), proj(vec4(b0, b1, 1.0, b2))));
        d = min(d, seg(uv, proj(vec4(b0, b1, b2, -1.0)), proj(vec4(b0, b1, b2, 1.0))));
        core += smoothstep(0.011, 0.003, d);
        glow += 0.0045 / (d + 0.010);
    }
    vec3 tint = mix(uB, uA, smoothstep(-0.9, 0.9, uv.y + 0.4 * uv.x));
    col += tint * glow * 0.55 + mix(tint, vec3(1.0), 0.6) * min(core, 1.6) * 0.75;
    col += stars(uv, 17.0) * 0.4;
    return col;
}
`,
  HALL: `
float arch(vec2 p, float w, float h) {
    float s = length(vec2(abs(p.x) + w * 0.55, max(p.y - h, 0.0))) - w * 1.55;
    return p.y < h ? abs(p.x) - w : s;
}
vec3 scene(vec2 uv, vec2 st) {
    vec3 col = vec3(0.0);
    float t = uT * 0.30;
    vec2 c = uv - vec2(0.0, 0.10);
    float r = length(c), a = atan(c.y, c.x) + uT * 0.16;
    vec3 win = mix(uC, vec3(1.0, 0.96, 0.98), 0.5) * 1.25;
    float petal = abs(sin(a * 6.0));
    float glass = smoothstep(0.02, 0.05, abs(r - 0.20 - 0.05 * petal)) * smoothstep(0.012, 0.03, abs(sin(a * 6.0)) * r);
    vec3 rose = mix(uA, uC, 0.5 + 0.5 * sin(a * 12.0 + floor(r * 14.0) * 2.0)) * glass * 1.4;
    col = mix(uB * 0.05, mix(rose, win, exp(-r * r * 40.0)), smoothstep(0.42, 0.40, r));
    for (int i = 0; i < 6; i++) {
        float k = float(i), z;
        z = (k + fract(t)) / 6.0;
        float s = 0.34 + z * z * 2.9;
        vec2 p = (uv - vec2(uM.x * -0.10 * z, -0.10 - 0.05 * z)) / s;
        float d = arch(p - vec2(0.0, -0.25), 0.62, 0.42);
        float wall = smoothstep(0.0, 0.012 / s, d);
        float rim = smoothstep(0.070, 0.0, abs(d - 0.035)) + 0.5 * smoothstep(0.03, 0.0, abs(d - 0.13));
        float col2 = smoothstep(0.05, 0.0, abs(fract(p.x * 5.0) - 0.5) - 0.32) * 0.35;
        vec3 stone = mix(uB, uA, 0.35) * (0.035 + 0.05 * col2 + 0.05 * noise(p * 9.0 + k)) * (1.0 - z * 0.55);
        stone += mix(uA, uC, 0.4) * rim * 0.30 * (1.0 - z * 0.7);
        col = mix(col, stone, wall * smoothstep(0.0, 0.08, 1.0 - z * 0.92));
    }
    float ray = 0.0;
    vec2 q = uv - vec2(0.0, 0.12);
    float ra = atan(q.x, -q.y);
    ray = pow(noise(vec2(ra * 9.0 + uM.x, uT * 0.32)), 2.0) * smoothstep(1.35, 0.0, abs(ra)) * exp(-length(q) * 0.75);
    col += mix(uA, uC, 0.5) * ray * 0.85;
    col += mix(uA, vec3(1.0), 0.4) * exp(-r * 3.4) * 0.22;
    for (int i = 0; i < 2; i++) {
        vec2 e = uv * (3.0 + 2.0 * float(i)) + vec2(uT * 0.09, uT * 0.12);
        float h = hash(floor(e) + float(i) * 9.0);
        col += uC * smoothstep(0.03, 0.0, length(fract(e) - 0.5 - (vec2(h, fract(h * 7.0)) - 0.5) * 0.7)) * step(0.7, h) * 0.6;
    }
    return col;
}
`,
  HEAVEN: `
float cloud(vec2 p) { return fbm(p + 0.7 * vec2(fbm(p * 1.3 + uT * 0.08), fbm(p * 1.1 + 4.0))); }
vec3 scene(vec2 uv, vec2 st) {
    float r = length(uv - vec2(0.0, 0.12)), a = atan(uv.y - 0.12, uv.x);
    vec3 col = mix(mix(uC, vec3(1.0), 0.30), mix(uB, vec3(1.0), 0.25), smoothstep(-0.6, 1.1, uv.y));
    vec2 dir = (uv - vec2(0.0, 0.12)) / max(r, 0.001);
    float rays = noise(dir * 7.0 + vec2(uT * 0.32, 3.0)) * 0.6 + noise(dir * 17.0 + vec2(8.0, -uT * 0.27)) * 0.4;
    col += vec3(1.0, 0.95, 0.85) * pow(rays, 2.0) * exp(-r * 0.9) * 0.55;
    col += vec3(1.0, 0.97, 0.90) * exp(-r * r * 3.0) * 0.35;
    for (int i = 0; i < 3; i++) {
        float f = float(i);
        vec2 p = uv - vec2(0.0, 0.12);
        float sq = 0.55 + 0.45 * sin(uT * (0.50 + 0.13 * f) + f * 2.1);
        p = rot(f * 0.7 + uT * (0.10 + 0.05 * f) * (f > 0.5 && f < 1.5 ? -1.0 : 1.0)) * p;
        p.x /= max(0.18, sq);
        float d = abs(sdHex(p, 0.60 + 0.20 * f)) - 0.022 - 0.007 * f;
        vec3 gold = mix(uA, vec3(1.0, 0.93, 0.72), 0.45 + 0.45 * sin(a * 3.0 + uT + f));
        col = mix(col, gold * (0.70 + 0.35 * sq + 0.30 * smoothstep(-0.020, 0.0, d)), smoothstep(0.012, 0.0, d) * 0.95);
        col += gold * 0.05 * exp(-max(d, 0.0) * 20.0);
    }
    for (int i = 0; i < 4; i++) {
        float f = float(i);
        float y = -0.18 - 0.20 * f + 0.02 * sin(uT * 0.2 + f) + uM.y * 0.02 * f;
        float c = cloud(vec2(uv.x * (1.5 - 0.16 * f) + uT * (0.055 + 0.030 * f) + f * 7.0 + uM.x * 0.06 * f, f * 3.0));
        float top = y + (c - 0.5) * 0.55;
        float m = smoothstep(top + 0.05, top - 0.05, uv.y);
        float sh = cloud(uv * vec2(2.4, 3.2) + vec2(uT * 0.07, f * 5.0));
        vec3 cc = mix(mix(uB, vec3(1.0), 0.55), vec3(1.0, 0.985, 0.97), clamp(sh * 2.1 - 0.42 + (uv.y - top) * 0.9, 0.0, 1.0));
        col = mix(col, cc, m * 0.93);
    }
    return col * 0.93;
}
`,
  CHINA: `
vec3 cracks(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    float d1 = 9.0, d2 = 9.0, id = 0.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
        vec2 g = vec2(float(x), float(y));
        vec2 o = vec2(hash(i + g), hash(i + g + 31.7)) * 0.86 + 0.07;
        float d = length(g + o - f);
        if (d < d1) { d2 = d1; d1 = d; id = hash(i + g + 5.0); }
        else if (d < d2) d2 = d;
    }
    return vec3(d2 - d1, id, d1);
}
vec3 scene(vec2 uv, vec2 st) {
    vec2 p = uv * 1.45 + 3.0 + uT * vec2(0.060, 0.026);
    p += 0.10 * vec2(noise(p * 2.6), noise(p * 2.6 + 9.0));
    vec3 k = cracks(p);
    vec2 lp = vec2(1.0 * sin(uT * 0.55) + uM.x * 0.6, 0.35 + 0.40 * cos(uT * 0.43) + uM.y * 0.4);
    float l = exp(-dot(uv - lp, uv - lp) * 0.75);
    vec3 base = mix(vec3(0.80, 0.78, 0.83), vec3(0.97, 0.955, 0.975), 0.35 + 0.65 * l);
    base = mix(base, mix(base, uA, 0.10), k.y);
    base -= 0.05 * smoothstep(0.35, 0.0, k.x);
    float flower = 0.0;
    for (int i = 0; i < 3; i++) {
        float f = float(i);
        vec2 q = uv - vec2(-1.25 + 1.25 * f + 0.12 * sin(f * 9.0), -0.42 + 0.72 * hash1(f + 2.0));
        float a = atan(q.y, q.x) + uT * (0.16 + 0.05 * f) * (f > 0.5 && f < 1.5 ? -1.0 : 1.0), r = length(q);
        float pt = 0.27 * (0.45 + 0.55 * sqrt(abs(cos(a * 2.5))));
        flower += smoothstep(0.012, 0.0, abs(r - pt)) * 0.8 + smoothstep(0.008, 0.0, abs(r - pt * 0.62)) * 0.5 + smoothstep(0.05, 0.03, r) * 0.6;
    }
    base = mix(base, mix(uB, uA, 0.4), clamp(flower, 0.0, 1.0) * 0.42);
    float vein = smoothstep(0.045, 0.012, k.x);
    float shine = 0.55 + 0.45 * sin(p.x * 5.0 + p.y * 4.0 + uT * 1.9 + uM.x * 3.0);
    vec3 metal = mix(uA * 0.85, mix(uC, vec3(1.0), 0.55), shine);
    base = mix(base, metal, vein);
    base += vec3(1.0) * pow(l, 6.0) * 0.10;
    return base * 0.90;
}
`,
  PRISM: `
vec3 spectrum(float x) { return clamp(1.5 - abs(4.0 * x - vec3(1.0, 2.0, 3.0)), 0.0, 1.0); }
vec3 scene(vec2 uv, vec2 st) {
    vec3 col = uB * 0.035 + vec3(0.006, 0.004, 0.012);
    float th = uT * 0.30 + uM.x * 0.25;
    float beam = abs(uv.y - 0.20 * uv.x - 0.12 + uM.y * 0.05);
    float left = smoothstep(-0.30, -0.42, uv.x);
    col += vec3(1.0, 0.98, 1.0) * left * (smoothstep(0.014, 0.004, beam) + 0.010 / (beam + 0.03) * 0.5);
    if (uv.x > 0.05) {
        vec2 q = uv - vec2(0.10, 0.10);
        float an = atan(q.y, q.x);
        float s = (an + 0.62 + 0.06 * sin(th * 2.0)) / 0.92;
        float inb = smoothstep(0.0, 0.05, s) * smoothstep(1.0, 0.95, s);
        vec3 sp = mix(spectrum(s), mix(uA, uB, s) * 1.2, 0.45);
        col += sp * inb * (0.78 * exp(-length(q) * 0.55) + 0.12) * (0.85 + 0.15 * noise(vec2(an * 40.0, uT * 1.6)));
    }
    vec2 p = rot(th) * uv;
    float d = sdHex(p, 0.46);
    float inside = smoothstep(0.006, -0.006, d);
    float a = atan(p.y, p.x);
    float facet = 0.5 + 0.5 * cos(a * 6.0 + 0.6);
    vec3 glass = mix(uB, uA, facet) * 0.12 + vec3(1.0) * 0.05 * smoothstep(0.35, 0.0, abs(fract(a / 1.0472 + 0.5) - 0.5));
    col = mix(col, col * 0.55 + glass, inside);
    col += mix(spectrum(fract(a / 6.2832 + uT * 0.14)), vec3(1.0), 0.45) * (smoothstep(0.012, 0.0, abs(d)) * 0.95 + 0.010 / (abs(d) + 0.02) * 0.35);
    col += mix(uA, uC, 0.5) * smoothstep(0.006, 0.0, abs(sdHex(p, 0.30))) * 0.35;
    col += stars(uv, 21.0) * 0.35;
    return col;
}
`,
  RAIN: `
vec3 city(vec2 p) {
    vec3 c = mix(uB * 0.16, vec3(0.006, 0.004, 0.014), smoothstep(-1.0, 0.9, p.y));
    for (int i = 0; i < 3; i++) {
        float f = float(i);
        vec2 q = p * (2.1 + f * 0.9) + vec2(f * 7.0 + uM.x * 0.12 * (f + 1.0), f * 3.0);
        vec2 g = floor(q);
        float h = hash(g + f * 13.0);
        vec2 o = (vec2(h, fract(h * 11.0)) - 0.5) * 0.5;
        float r = 0.17 + 0.20 * fract(h * 5.0);
        float d = abs(sdHex(fract(q) - 0.5 - o, r * 0.9));
        float disc = smoothstep(0.02, -0.03, sdHex(fract(q) - 0.5 - o, r * 0.9));
        vec3 t = h < 0.55 ? uA : (h < 0.80 ? uB : uC);
        float on = step(0.42, h) * (0.75 + 0.25 * sin(uT * (0.4 + h) + h * 30.0)) * smoothstep(1.2, 0.1, abs(p.y + 0.15));
        c += t * (disc * 0.34 + smoothstep(0.05, 0.0, d) * 0.22) * on;
    }
    return c;
}
vec3 drops(vec2 uv, float t) {
    vec2 a = vec2(2.0, 1.0);
    vec2 u = uv * a * 1.7;
    u.y += t * 0.55;
    vec2 g = floor(u);
    float n = hash(vec2(g.x, 7.0));
    u.y += n;
    g = floor(u);
    vec2 f = fract(u) - 0.5;
    float h = hash(g);
    float tt = t * 0.9 + h * 6.28;
    float x = (h - 0.5) * 0.75 + (0.4 - abs((h - 0.5) * 0.75)) * sin(3.0 * uv.y * 10.0) * pow(abs(sin(uv.y * 10.0)), 6.0) * 0.4;
    float y = -sin(tt + sin(tt + sin(tt) * 0.5)) * 0.42;
    vec2 dp = (f - vec2(x, y)) / a;
    float drop = smoothstep(0.062, 0.022, length(dp)) * step(0.35, h);
    vec2 tp = (f - vec2(x, t * 0.55)) / a;
    tp.y = (fract(tp.y * 8.0) - 0.5) / 8.0;
    float trail = step(0.35, h) * smoothstep(0.026, 0.006, length(tp)) * smoothstep(-0.05, 0.05, dp.y) * smoothstep(0.5, y, f.y);
    return vec3(drop * dp + trail * tp, drop + trail);
}
vec3 scene(vec2 uv, vec2 st) {
    float t = uT * 0.55;
    vec3 a = drops(uv, t), b = drops(uv * 1.37 + 7.3, t * 1.1), c = drops(uv * 1.9 + 3.1, t * 1.25);
    vec2 off = a.xy + b.xy + c.xy;
    vec3 col = city(uv + off * 7.0);
    float wet = clamp(a.z + b.z + c.z, 0.0, 1.0);
    col += mix(uA, vec3(1.0), 0.6) * wet * (0.05 + 0.4 * smoothstep(0.012, 0.03, length(off)));
    float s = smoothstep(0.985, 1.0, noise(vec2(uv.x * 60.0 + uv.y * 6.0, uv.y * 1.6 + uT * 9.0)));
    col += mix(uB, vec3(1.0), 0.5) * s * 0.16;
    return col;
}
`,
  TUNNEL_MAIN: `
void main() {
    vec2 uv = (gl_FragCoord.xy * 2.0 - uR) / uR.y;
    float k = clamp(uT, 0.0, 1.0);
    vec2 p = rot(0.35 * (k - 0.5)) * uv;
    vec2 h = abs(p);
    float d = max(h.x * 0.8660254 + h.y * 0.5, h.y) + 0.0001;
    float cover = k < 0.5 ? smoothstep(0.0, 0.46, k) : 1.0;
    float hole = k < 0.5 ? 0.0 : pow(clamp((k - 0.5) / 0.46, 0.0, 1.0), 1.7) * 2.6;
    float reach = pow(cover, 1.3) * 2.6;
    float depth = log(d) * 2.6 - k * 7.0;
    float f = fract(depth);
    float id = floor(depth);
    float edge = smoothstep(0.90, 1.0, f) + smoothstep(0.10, 0.0, f) * 0.5;
    vec3 c = mix(uB, uA, clamp(d * 0.75 + 0.2 * sin(id * 2.3), 0.0, 1.0));
    vec3 col = c * (0.035 + 0.10 * f * f) + mix(c, vec3(1.0, 0.92, 1.0), 0.45) * edge * (0.25 + 0.55 * smoothstep(1.8, 0.1, d));
    col += vec3(1.0, 0.94, 1.0) * exp(-d * d * 60.0) * smoothstep(0.05, 0.45, k) * smoothstep(0.62, 0.48, k) * 1.5;
    float a = smoothstep(reach, reach - 0.10, d) * smoothstep(hole - 0.02, hole + 0.03, d + 0.0002);
    float rim = smoothstep(0.045, 0.0, abs(d - hole)) * step(0.5, k) + smoothstep(0.05, 0.0, abs(d - reach)) * step(k, 0.5) * step(0.01, k);
    col += mix(uA, vec3(1.0), 0.55) * rim * 1.2;
    a = clamp(max(a, rim * 0.9 * step(0.02, k)), 0.0, 1.0);
    gl_FragColor = vec4(min(col, 1.0) * a, a);
}
`,
};
