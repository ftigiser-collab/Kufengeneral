// Kufengeneral — Gelände: Höhen, Fluss, Straßen, Außenposten, Wald, Wegekosten (ohne Grafik)
'use strict';
if (typeof require !== 'undefined' && typeof HK === 'undefined') globalThis.HK = require('./data.js');
{
const TAU = Math.PI * 2, hyp = Math.hypot;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k;
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) };
Object.assign(HK, { clamp, mix, sstep, TAU });
HK.wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
HK.yawOf = (dx, dz) => Math.atan2(-dx, -dz);           // Modelle schauen nach -z
HK.rng = seed => { let s = (seed * 7919 + 13) % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647 };

const HALF = 1300, CS = 5, N = 2 * HALF / CS, NV = 20, NN = 2 * HALF / NV;   // Feinraster 5 m, Wegeraster 20 m
Object.assign(HK, { HALF, GN: N, GCS: CS, NN, NV });

// Glatte Kurve durch Punkte, gleichmäßig abgetastet
HK.spline = (P, step) => {
  const out = [], n = P.length, g = i => P[clamp(i, 0, n - 1)], cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  let last = null, acc = 0;
  for (let i = 0; i < n - 1; i++) { const m = Math.max(2, Math.ceil(hyp(g(i + 1)[0] - g(i)[0], g(i + 1)[1] - g(i)[1]) / 1.5));
    for (let k = 0; k < m; k++) { const t = k / m, p = [cr(g(i - 1)[0], g(i)[0], g(i + 1)[0], g(i + 2)[0], t), cr(g(i - 1)[1], g(i)[1], g(i + 1)[1], g(i + 2)[1], t)]; if (last) acc += hyp(p[0] - last[0], p[1] - last[1]); if (!last || acc >= step) { out.push(p); acc = 0 } last = p } }
  out.push(g(n - 1).slice()); return out };

const NAMES = ['Sägewerk', 'Funkturm', 'Gutshof', 'Kieswerk', 'Kapelle', 'Umspannwerk', 'Ziegelei', 'Forsthaus'];

HK.makeMap = (id, seed, on = [0, 1, 2]) => {
  const type = id, rnd = HK.rng(seed), M = { id, type, seed, HALF, play: 1160, on };
  const ox = rnd() * 500, oz = rnd() * 500;
  const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7 + seed * .37) * 43758.5453; return s - Math.floor(s) };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return mix(mix(h2(i, j), h2(i + 1, j), u), mix(h2(i, j + 1), h2(i + 1, j + 1), u), v) };
  const fbm = (x, y) => vn(x, y) * .53 + vn(x * 2.1, y * 2.1) * .28 + vn(x * 4.3, y * 4.3) * .19;
  Object.assign(M, { fbm, vn, h2 });

  // ---- Zone, Lager und Außenposten. Der Spieler (on[0]) liegt immer unten (+z)
  const Z = M.zone = { x: (rnd() - .5) * 60, z: (rnd() - .5) * 60, r: HK.ZONE.r }, nT = on.length, BR = nT > 2 ? 985 : 960;
  M.bases = [null, null, null];
  on.forEach((t, i) => { const a = Math.PI / 2 + i * TAU / nT + (rnd() - .5) * .1, x = Math.cos(a) * BR, z = Math.sin(a) * BR, l = hyp(Z.x - x, Z.z - z); M.bases[t] = { t, x, z, fx: (Z.x - x) / l, fz: (Z.z - z) / l } });
  const sa = nT > 2 ? [1, 3, 5].map(k => Math.PI / 2 + k * Math.PI / 3) : [.42, Math.PI - .42, Math.PI + .42, -.42];
  const nm = NAMES.slice().sort(() => rnd() - .5);
  M.posten = sa.map((a, i) => { const q = a + (rnd() - .5) * .16, r = 560 + (rnd() - .5) * 90; return { id: i, name: nm[i], x: Math.cos(q) * r, z: Math.sin(q) * r, r: 52 } });

  // ---- Fluss: quer durchs Tal, an Zone, Lagern und Posten vorbei
  const W = M.riverW = type === 'wueste' ? 8 : 10; M.water = type === 'wueste' ? null : -1.2;
  let best = null, bs = -1; for (let k = 0; k < 90; k++) { const a = rnd() * Math.PI, c = Math.cos(a), s = Math.sin(a), off = (rnd() < .5 ? -1 : 1) * (190 + rnd() * 130), p = rnd() * 6, q = rnd() * 6, P = [];
    for (let v = -1500; v <= 1500; v += 120) { const u = off + 52 * Math.sin(v * .0052 + p) + 26 * Math.sin(v * .013 + q); P.push([Z.x + u * c - v * s, Z.z + u * s + v * c]) }
    let m = 1e9; for (const b of M.bases) if (b) for (const e of P) m = Math.min(m, (hyp(e[0] - b.x, e[1] - b.z) - 175) * .8); for (const o of M.posten) for (const e of P) m = Math.min(m, hyp(e[0] - o.x, e[1] - o.z) - 85); for (const e of P) m = Math.min(m, hyp(e[0] - Z.x, e[1] - Z.z) - 165);
    if (m > bs) { bs = m; best = P } }
  M.river = HK.spline(best, 6);

  // ---- Straßen: Lager zur Zone und ein Ring über die Außenposten
  const wig = (a, b, k) => { const dx = b[0] - a[0], dz = b[1] - a[1], P = [a]; for (const t of [.27, .52, .77]) { const w = (rnd() - .5) * k; P.push([a[0] + dx * t - dz * w, a[1] + dz * t + dx * w]) } P.push(b); return P };
  M.roads = []; const nodes = [...M.bases.filter(Boolean).map(b => [b.x + b.fx * 62, b.z + b.fz * 62, Math.atan2(b.z, b.x)]), ...M.posten.map(o => [o.x, o.z, Math.atan2(o.z, o.x)])].sort((a, b) => a[2] - b[2]);
  for (const b of M.bases) if (b) M.roads.push({ P: HK.spline(wig([b.x + b.fx * 62, b.z + b.fz * 62], [Z.x, Z.z], .2), 5), w: 3.4 });
  nodes.forEach((a, i) => { const b = nodes[(i + 1) % nodes.length]; M.roads.push({ P: HK.spline(wig([a[0], a[1]], [b[0], b[1]], .16), 5), w: 2.6 }) });
  // ein Weg vom ersten Posten direkt in die Zone
  M.posten.forEach((o, i) => { if (i % 2 === 0) M.roads.push({ P: HK.spline(wig([o.x, o.z], [Z.x, Z.z], .24), 5), w: 2.2 }) });

  // Abstandsfelder: jeder Kurvenpunkt trägt sich in seine Umgebung ein
  const field = (L, R) => { const D = new Float32Array(N * N).fill(R), k = Math.ceil(R / CS); for (const P of L) for (const p of P) { const ci = Math.floor((p[0] + HALF) / CS), cj = Math.floor((p[1] + HALF) / CS); for (let j = Math.max(0, cj - k); j <= Math.min(N - 1, cj + k); j++) for (let i = Math.max(0, ci - k); i <= Math.min(N - 1, ci + k); i++) { const d = hyp((i + .5) * CS - HALF - p[0], (j + .5) * CS - HALF - p[1]), q = j * N + i; if (d < D[q]) D[q] = d } }
    return (x, z) => { const a = clamp((x + HALF) / CS - .5, 0, N - 1.001), b = clamp((z + HALF) / CS - .5, 0, N - 1.001), i = a | 0, j = b | 0, u = a - i, v = b - j, q = j * N + i; return (D[q] * (1 - u) + D[q + 1] * u) * (1 - v) + (D[q + N] * (1 - u) + D[q + N + 1] * u) * v } };
  const dRiver = M.dRiver = field([M.river], 170), dRoad = M.dRoad = field(M.roads.map(r => r.P), 36);

  // ---- Höhe
  const amp = { tal: 64, wueste: 52, winter: 84 }[type], flat = [...M.bases.filter(Boolean).map(b => [b.x, b.z, 115, 260, 0]), ...M.posten.map(o => [o.x, o.z, 42, 150, .55]), [Z.x, Z.z, 105, 330, .1]];
  const raw = (x, z) => {
    const r = hyp(x, z), n = fbm(x * .0036 + ox, z * .0036 + oz), g = 1 - Math.abs(2 * vn(x * .0027 + oz + 9, z * .0027 + ox + 4) - 1);
    let q = clamp((n - .3) * 1.75, 0, 1); q = q * q * .72 + g * g * .42 * sstep(.34, .6, n);
    if (type === 'wueste') { const t = q * 4.2, f = Math.floor(t); q = (f + sstep(.28, .72, t - f)) / 4.2 }
    let h = q * amp + (fbm(x * .017 + oz, z * .017 + ox) - .3) * 7;
    const inr = Math.abs(x) < HALF && Math.abs(z) < HALF;
    if (inr) h *= mix(.03, 1, sstep(14, 165, dRiver(x, z)));
    for (const f of flat) { const d = hyp(x - f[0], z - f[1]); if (d < f[3]) { const k = sstep(f[2], f[3], d); h = mix(f[4] ? h * f[4] + 1 : 2.5, h, k) } }
    if (inr) { const d = dRiver(x, z); if (d < W * 3) h = mix(h, Math.min(h, .8), sstep(W * 3, W * 1.4, d)) - 3.6 * Math.exp(-((d / W) ** 2) * 1.1) }
    const e = sstep(1180, 2300, r); if (e > 0) { const w = 1 - Math.abs(2 * fbm(x * .0011 + ox + 31, z * .0011 + oz + 17) - 1); h = mix(h, (type === 'winter' ? w * w * 640 : type === 'wueste' ? Math.floor(w * w * 7) * 46 : w * w * 380) + 8, e) }
    return h };
  const VN = N + 1, H = M.H = new Float32Array(VN * VN); for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H[j * VN + i] = raw(i * CS - HALF, j * CS - HALF);
  M.raw = raw;
  M.h = (x, z) => { const a = (x + HALF) / CS, b = (z + HALF) / CS; if (a < 0 || b < 0 || a >= N || b >= N) return raw(x, z); const i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * VN + i; return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + VN] * (1 - u) + H[k + VN + 1] * u) * v };
  M.inWater = (x, z) => M.water !== null && Math.abs(x) < HALF && Math.abs(z) < HALF && dRiver(x, z) < W * .92 && !M.onBridge(x, z);

  // ---- Brücken: dort, wo eine Straße den Fluss kreuzt
  M.bridges = []; if (M.water !== null) for (const r of M.roads) { let a = null, p = null; for (const e of r.P) { const inn = dRiver(e[0], e[1]) < W + 5; if (inn && !a) a = e; if (inn) p = e; if (!inn && a) { const l = hyp(p[0] - a[0], p[1] - a[1]); if (l > 8 && l < 90 && !M.bridges.some(b => hyp(b.x - (a[0] + p[0]) / 2, b.z - (a[1] + p[1]) / 2) < 14)) M.bridges.push({ a, b: p, x: (a[0] + p[0]) / 2, z: (a[1] + p[1]) / 2, ux: (p[0] - a[0]) / l, uz: (p[1] - a[1]) / l, l, w: r.w + 1.4, y: 1.1 }); a = null } } }
  M.onBridge = (x, z) => { for (const b of M.bridges) { const dx = x - b.x, dz = z - b.z; if (Math.abs(dx) > 60 || Math.abs(dz) > 60) continue; if (Math.abs(dx * b.ux + dz * b.uz) < b.l / 2 + 4 && Math.abs(dx * b.uz - dz * b.ux) < b.w + .6) return b } return null };
  M.ground = (x, z) => { const h = M.h(x, z); if (M.bridges.length && h < 1.1) { const b = M.onBridge(x, z); if (b) return Math.max(h, b.y) } return h };

  // ---- Häuser: Dorf in der Zone, Gebäude an den Posten, Höfe an den Straßen
  const hs = M.houses = [];
  const free = (x, z, r) => dRiver(x, z) > W + r + 5 && dRoad(x, z) > r * .72 + 2.6 && !hs.some(o => hyp(o.x - x, o.z - z) < o.r + r + 2.4);
  const put = (x, z, w, d, h, rot, kind, zn) => { const r = hyp(w, d) / 2; if (hyp(x, z) > 1140 || !free(x, z, r) || M.bases.some(b => b && hyp(b.x - x, b.z - z) < 170)) return false; hs.push({ x, z, w, d, h, rot, kind, r, y: M.h(x, z), s: rnd(), zn: zn || 0 }); return true };
  const along = (P, i0, i1, st, off, prob, zn) => { for (let i = Math.max(1, i0); i < Math.min(P.length - 1, i1); i += st) for (const s of [-1, 1]) { if (rnd() > prob) continue; const [x, z] = P[i], dx = P[i + 1][0] - P[i - 1][0], dz = P[i + 1][1] - P[i - 1][1], l = hyp(dx, dz) || 1, o = s * (off + rnd() * 3.5); put(x - dz / l * o, z + dx / l * o, 7.5 + rnd() * 4.5, 6 + rnd() * 2, 3.2 + rnd() * 1.8, Math.atan2(-dz, dx) + (rnd() > .8 ? Math.PI / 2 : 0), 'haus', zn) } };
  put(Z.x + 24, Z.z - 20, 13, 7.6, 6, rnd() * 3, 'kirche', 1) || put(Z.x - 26, Z.z + 18, 13, 7.6, 6, rnd() * 3, 'kirche', 1);
  for (const r of M.roads) { const e = r.P[r.P.length - 1]; if (hyp(e[0] - Z.x, e[1] - Z.z) < 4) along(r.P, r.P.length - 30, r.P.length - 3, 3, 9.5, .74, 1) }
  for (const o of M.posten) { for (let i = 0, a0 = rnd() * 6; i < 7; i++) { const a = a0 + i * .9, q = 24 + rnd() * 20, k = ['scheune', 'haus', 'silo', 'haus', 'scheune', 'haus', 'silo'][i]; put(o.x + Math.cos(a) * q, o.z + Math.sin(a) * q, ...(k === 'silo' ? [3.6, 3.6, 8] : k === 'scheune' ? [16, 9, 5] : [9, 7, 3.6]), rnd() * 3, k, 2) } }
  for (const r of M.roads) for (let k = 0; k < 2; k++) if (rnd() < .75) { const i = Math.floor(r.P.length * (.25 + rnd() * .5)); if (hyp(r.P[i][0] - Z.x, r.P[i][1] - Z.z) > 200) along(r.P, i, i + 12, 4, 10, .55) }
  for (let i = 0; i < 26; i++) { const a = rnd() * TAU, r = 230 + rnd() * 860, x = Math.cos(a) * r, z = Math.sin(a) * r, q = rnd() * 3; if (put(x, z, 16, 9, 4.8, q, 'scheune')) { put(x + Math.cos(q + 1.6) * 17, z - Math.sin(q + 1.6) * 17, 9, 7, 3.6, q, 'haus'); if (rnd() < .6) put(x + Math.cos(q) * 15, z - Math.sin(q) * 15, 3.4, 3.4, 8, 0, 'silo') } }
  const hg = new Map(), hk = (x, z) => (Math.floor((x + HALF) / 40)) * 100 + Math.floor((z + HALF) / 40);
  for (const o of hs) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const k = hk(o.x + a * 40, o.z + b * 40); if (!hg.has(k)) hg.set(k, []); hg.get(k).push(o) }
  M.housesAt = (x, z) => hg.get(hk(x, z)) || [];
  M.nearHouse = (x, z) => { let m = 40; for (const o of M.housesAt(x, z)) { const d = hyp(o.x - x, o.z - z) - o.r; if (d < m) m = d } return m };

  // ---- Wald
  const thr = { tal: .585, wueste: .69, winter: .56 }[type], wood = M.wood = new Uint8Array(N * N), solid = M.solid = new Uint8Array(N * N), D = M.clear = new Float32Array(N * N); M.trees = [];
  const fl = [...M.bases.filter(Boolean).map(b => [b.x, b.z, 150]), ...M.posten.map(o => [o.x, o.z, 50]), [Z.x, Z.z, 60]];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + .5) * CS - HALF, z = (j + .5) * CS - HALF, k = j * N + i, nh = M.nearHouse(x, z); if (nh < -.6) solid[k] = 1;
    const dr = dRiver(x, z), dd = dRoad(x, z); let w = 0;
    if (dr > W + 5 && dd > 8 && nh > 5 && !fl.some(f => hyp(x - f[0], z - f[1]) < f[2])) { let t = thr + .09 * sstep(320, 120, hyp(x - Z.x, z - Z.z)); if (dr < W + 34) t -= type === 'wueste' ? .22 : .05; const n = fbm(x * .0105 + ox * 1.7 + 40, z * .0105 + oz * 1.3 + 9); if (n > t) w = 1; else if (type !== 'wueste' && h2(i * .37 + 5, j * .73) > .9965) w = 2 }
    if (w) { if (w === 1) wood[k] = 1; const p = w === 2 ? 1 : type === 'winter' ? .27 : type === 'wueste' ? .26 : .26; if (rnd() < p) { const a = x + (rnd() - .5) * CS, b = z + (rnd() - .5) * CS; M.trees.push([a, M.h(a, b), b, 1.15 + rnd() * .75, rnd()]) } if (w === 2) wood[k] = 1 }
    D[k] = wood[k] || dr < W + 2 || nh < 1 ? 0 : 1e3 }
  // Horizontwald außerhalb des Spielfelds
  M.far = []; for (let i = 0; i < 1500; i++) { const a = rnd() * TAU, r = 1330 + rnd() * rnd() * 900, x = Math.cos(a) * r * 1.02, z = Math.sin(a) * r * 1.02; if (Math.abs(x) < HALF && Math.abs(z) < HALF) continue; if (type === 'wueste' ? rnd() < .06 : fbm(x * .006 + 7, z * .006 + 3) > .46) M.far.push([x, raw(x, z), z, 1.6 + rnd() * 1.4, rnd()]) }
  // Abstand zum nächsten Hindernis
  const rel = (k, q, c) => { if (D[q] + c < D[k]) D[k] = D[q] + c }, dg = CS * Math.SQRT2;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; if (i) rel(k, k - 1, CS); if (j) { rel(k, k - N, CS); if (i) rel(k, k - N - 1, dg); if (i < N - 1) rel(k, k - N + 1, dg) } }
  for (let j = N - 1; j >= 0; j--) for (let i = N - 1; i >= 0; i--) { const k = j * N + i; if (i < N - 1) rel(k, k + 1, CS); if (j < N - 1) { rel(k, k + N, CS); if (i < N - 1) rel(k, k + N + 1, dg); if (i) rel(k, k + N - 1, dg) } }
  const cell = (x, z) => { const i = Math.floor((x + HALF) / CS), j = Math.floor((z + HALF) / CS); return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i };
  M.inWood = (x, z) => { const k = cell(x, z); return k >= 0 && wood[k] === 1 };
  M.isSolid = (x, z) => { const k = cell(x, z); return k >= 0 && solid[k] === 1 };
  M.free = (x, z) => { const k = cell(x, z); return k < 0 ? 0 : D[k] };
  const TOP = { haus: 8, scheune: 10, silo: 11, kirche: 19 };
  M.top = (x, z) => { let t = M.inWood(x, z) ? 11.5 : 0; for (const o of M.housesAt(x, z)) if (hyp(o.x - x, o.z - z) < o.r + 5) t = Math.max(t, TOP[o.kind] || 8); return t };
  // Hindernisse für die Hubschrauber: Kästen und Zylinder mit wahrer Oberkante über Meereshöhe
  const HN = M.hind = [], ng = new Map(), nk = (x, z) => Math.floor((x + HALF) / 40) * 100 + Math.floor((z + HALF) / 40), hin = (x, z, w, d, rot, top) => { const o = { x, z, w, d, c: Math.cos(rot), s: Math.sin(rot), top, r: hyp(w, d) / 2 }; HN.push(o); const q = Math.ceil((o.r + 26) / 40); for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) { const X = x + i * 40, Z = z + j * 40, k = nk(X, Z); if (Math.abs(X) > HALF || Math.abs(Z) > HALF) continue; if (!ng.has(k)) ng.set(k, []); ng.get(k).push(o) } }, ort = (x, z, rot, l, f) => { const c = Math.cos(rot), s = Math.sin(rot); return [x + c * l - s * f, z - s * l - c * f] };
  for (const h of hs) { const y = h.y, kr = h.kind === 'kirche'; hin(h.x, h.z, h.w + 1, h.d + 1, h.rot, y + (h.kind === 'silo' ? 9.6 : type === 'wueste' && h.kind !== 'scheune' ? h.h + 2.6 : h.h + h.d * (kr ? .62 : .48) + 1)); if (kr) { const [x, z] = ort(h.x, h.z, h.rot, h.w / 2 + 1, 0); hin(x, z, 5, 5, h.rot, y + (type === 'wueste' ? 15 : 19)) } }
  const WZ = { Funkturm: [[0, 0, 9, 9, 18], [6, 3, 5, 4, 3]], Ziegelei: [[6, -4, 3, 3, 14.5], [1.6, -4, 7, 6, 4], [-5, 4, 6, 6, 3]], Umspannwerk: [[0, -5, 14, 3, 7.5], [0, 0, 14, 5, 4]], Sägewerk: [[-2, -3, 17, 7, 3], [8, 6, 6, 10, 5]], Kieswerk: [[-7, 3, 10, 10, 4], [-1, 1, 6, 12, 6], [2, -6, 8, 8, 3.4], [9, 4, 7, 7, 3]], Kapelle: [[0, 0, 7, 6, 8]], Forsthaus: [[7, -4, 3, 3, 8], [-2, 5, 13, 6, 3]], Gutshof: [[0, 0, 3, 3, 3.4], [-5, 5, 8, 4, 3]] };
  for (const o of M.posten) for (const [l, f, w, d, h] of WZ[o.name] || []) { const rot = o.id * 1.3 + .4, [x, z] = ort(o.x, o.z, rot, l, f); hin(x, z, w, d, rot, M.h(o.x, o.z) + h) }
  // Lager: Turm, Lichtmasten, Zeltreihen, Container, Werkstatt, Fahne
  for (const b of M.bases) if (b) { const y = M.h(b.x, b.z), rot = HK.yawOf(b.fx, b.fz), L = [[66, 6, 7, 7, 19], [66, -2, 9, 8, 4], [0, -52, 122, 11, 3.6], [0, -66, 94, 8, 3.6], [-72, 7, 7, 21, 5.5], [74, -19, 7, 11, 5.5], [-70, 31, 9, 12, 4], [59, 37, 9, 9, 2.6], [-58, -16, 14, 11, 4.8], [0, -40, 1.4, 5, 12.4]]; for (const [l, f] of [[-22, 44], [22, 44], [-54, 6], [54, 24], [-22, -26], [22, -26]]) L.push([l, f, 2.4, 1.2, 8.8]); for (const [l, f] of [[62, 58], [-58, 62], [20, 78]]) L.push([l, f, 7, 7, 7.5]); for (const [l, f, w, d, h] of L) hin(b.x - b.fz * l + b.fx * f, b.z + b.fx * l + b.fz * f, w, d, rot, y + h) }
  // höchste Oberkante im Umkreis R (Meereshöhe, -1e4 wenn frei); o.nah zieht nur Bauten heran
  const abst = (o, x, z) => { const dx = x - o.x, dz = z - o.z, u = Math.abs(o.c * dx - o.s * dz) - o.w / 2, v = Math.abs(o.s * dx + o.c * dz) - o.d / 2; return hyp(Math.max(0, u), Math.max(0, v)) };
  M.bau = (x, z, R) => { let t = -1e4; const L = ng.get(nk(x, z)); if (L) for (const o of L) if (o.top > t && hyp(o.x - x, o.z - z) < o.r + R && abst(o, x, z) < R) t = o.top; return t };
  M.dach = (x, z, R) => { let t = M.bau(x, z, Math.min(R, 26)); const q = R * .75; if (M.inWood(x, z) || M.inWood(x + q, z) || M.inWood(x - q, z) || M.inWood(x, z + q) || M.inWood(x, z - q)) t = Math.max(t, M.h(x, z) + 12); return t };
  // Platz für einen Rotorkreis R: Bäume, Häuser und Masten weit genug weg
  M.platz = (x, z, R, luft = 3) => hyp(x, z) <= M.play && M.slope(x, z) < .3 && !M.inWater(x, z) && M.free(x, z) >= Math.min(R, 9) * .72 + 1 && !M.wald(x, z, R + luft) && M.bau(x, z, R + luft) < M.h(x, z) + .8;
  M.wald = (x, z, R) => { if (M.inWood(x, z)) return true; for (let k = 0; k < 20; k++) { const w = k / 20 * TAU; for (const q of [R, R * .62, R * .3]) if (M.inWood(x + Math.cos(w) * q, z + Math.sin(w) * q)) return true } return false };
  M.cover = (x, z) => M.inWood(x, z) ? .5 : M.inWater(x, z) ? 1.25 : M.nearHouse(x, z) < 3.4 ? .5 : 1;
  M.slope = (x, z) => hyp(M.h(x + 5, z) - M.h(x - 5, z), M.h(x, z + 5) - M.h(x, z - 5)) / 10;
  M.lz = (x, z, R) => { if (hyp(x, z) > M.play) return null; if (M.free(x, z) >= R * .72 + 1 && M.slope(x, z) < .3) return 'land'; return M.inWater(x, z) ? null : 'seil' };

  // ---- Sicht über das Gelände
  M.los = (x0, y0, z0, x1, y1, z1) => { const d = hyp(x1 - x0, z1 - z0), n = Math.ceil(d / 22); for (let i = 1; i < n; i++) { const q = i / n; if (M.h(mix(x0, x1, q), mix(z0, z1, q)) > mix(y0, y1, q) + .5) return false } return true };
  // Reichweite einer Flugabwehr je Richtung gegen Ziele in agl Metern über Grund: Rücken werfen Schatten
  M.viewshed = (x, z, R, agl = 26, n = 72) => { const y0 = M.ground(x, z) + 4, out = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); let mx = -9, r = 0, miss = 0; for (let d = 24; d <= R; d += 12) { const h = M.h(x + c * d, z + s * d), e = (h - y0) / d; if ((h + agl - y0) / d >= mx) { r = d; miss = 0 } else if (++miss > 4) break; if (e > mx) mx = e } out.push(Math.min(R, r + 6)) } return out };

  // ---- Wegeraster: Kosten zu Fuß und im Fahrzeug, darauf Strömungsfelder zu beliebigen Zielen
  const cf = new Float32Array(NN * NN), cv = new Float32Array(NN * NN);
  for (let j = 0; j < NN; j++) for (let i = 0; i < NN; i++) { const x = (i + .5) * NV - HALF, z = (j + .5) * NV - HALF, k = j * NN + i; let wd = 0, wa = 0, so = 0, rd = 99, br = 0; for (const a of [-7, 0, 7]) for (const b of [-7, 0, 7]) { const X = x + a, Zz = z + b; if (M.inWood(X, Zz)) wd++; if (M.isSolid(X, Zz)) so++; if (M.water !== null && dRiver(X, Zz) < W) wa++; rd = Math.min(rd, dRoad(X, Zz)) } if (wa && rd < 6) br = 1; const sl = M.slope(x, z); if (hyp(x, z) > M.play + 40) { cf[k] = cv[k] = 60; continue }
    const road = rd < 5; cf[k] = br ? .8 : (road ? .8 : 1) + wd * .07 + so * .3 + (wa ? 5 : 0) + sl * 2.2; cv[k] = br ? .7 : (road ? .55 : 1.3) + wd * 1.6 + so * 2.5 + (wa ? 70 : 0) + Math.max(0, sl - .12) * (road ? 2 : 16) }
  const heap = () => { const K = [], V = []; return { get n() { return K.length }, push(k, v) { let i = K.length; K.push(k); V.push(v); while (i) { const p = i - 1 >> 1; if (V[p] <= v) break; K[i] = K[p]; V[i] = V[p]; i = p } K[i] = k; V[i] = v }, pop() { const k = K[0], v = V[0], lk = K.pop(), lv = V.pop(), n = K.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && V[c + 1] < V[c]) c++; if (V[c] >= lv) break; K[i] = K[c]; V[i] = V[c]; i = c } K[i] = lk; V[i] = lv } return [k, v] } } };
  const fc = new Map(); M.fieldN = 0;
  M.flow = (x, z, veh) => { const ci = clamp(Math.floor((x + HALF) / NV), 0, NN - 1), cj = clamp(Math.floor((z + HALF) / NV), 0, NN - 1), key = (cj * NN + ci) * 2 + (veh ? 1 : 0); let F = fc.get(key); if (F) { fc.delete(key); fc.set(key, F); return F }
    // Ein ganzes Feld auf einmal hält das Bild an: es entsteht in Scheiben, je Zeitschritt eine
    let J0 = jobs.find(j => j.key === key); if (!J0) { M.fieldN++; F = new Float32Array(NN * NN).fill(1e9); const Q = heap(); F[cj * NN + ci] = 0; Q.push(cj * NN + ci, 0); jobs.push(J0 = { key, F, Q, C: veh ? cv : cf }) } return null };
  const jobs = []; M.rechne = (max = 1300) => { const J0 = jobs[0]; if (!J0) return; const { F, Q, C, key } = J0;
    while (Q.n && max-- > 0) { const [k, v] = Q.pop(); if (v > F[k] + 1e-3) continue; const i = k % NN, j = k / NN | 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b) continue; const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= NN || J >= NN) continue; const q = J * NN + I, w = v + (C[k] + C[q]) * .5 * (a && b ? 1.414 : 1); if (w < F[q]) { F[q] = w; Q.push(q, w) } } }
    if (!Q.n) { jobs.shift(); fc.set(key, F); if (fc.size > 40) fc.delete(fc.keys().next().value) } };
  // Nächster Wegpunkt: ein paar Felder dem Gefälle folgen
  M.step = (F, x, z, n = 3) => { let i = clamp(Math.floor((x + HALF) / NV), 0, NN - 1), j = clamp(Math.floor((z + HALF) / NV), 0, NN - 1); for (let s = 0; s < n; s++) { let b = F[j * NN + i], bi = i, bj = j; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const I = i + u, J = j + v; if (I < 0 || J < 0 || I >= NN || J >= NN) continue; const f = F[J * NN + I]; if (f < b) { b = f; bi = I; bj = J } } if (bi === i && bj === j) break; i = bi; j = bj } return [(i + .5) * NV - HALF, (j + .5) * NV - HALF] };
  return M };
}
if (typeof module !== 'undefined') module.exports = HK;
