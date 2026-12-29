// Kufengeneral — Bauteile für die Nahansicht. Alles entsteht aus Code; Maße in Metern: x rechts, y hoch, f nach vorn (−z).
// Jeder Eintrag ist [Geometrie, Farbe, Matrix, Stoff]. Der Stoff sagt dem Material, ob es Lack, Gummi, Glas, Metall, Tuch, Haut oder Teamfarbe ist.
'use strict';
HK.Teile = T3 => {
const PI = Math.PI, TAU = PI * 2, v3 = (x, y, z) => new T3.Vector3(x, y, z), rn = HK.rng(4711);
const MATT = 0, LACK = 1, GUMMI = 2, GLAS = 3, METALL = 4, TUCH = 5, HAUT = 6, MARKE = 7, LICHT = 8;
const M4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T3.Matrix4().compose(v3(x, y, z), new T3.Quaternion().setFromEuler(new T3.Euler(rx, ry, rz)), v3(sx, sy, sz));
const colC = {}, lin = c => colC[c] || (colC[c] = new T3.Color(c));
// Zusammenfassen: eine Geometrie mit Farbe und Stoff je Ecke
function merge(list) { let n = 0; const G = []; for (const e of list) { const g = e[0]; n += g.index ? g.index.count : g.attributes.position.count } const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), A = new Float32Array(n); let o = 0; const nm = new T3.Matrix3();
  for (const [g, c, m, s = 0] of list) { const p = g.attributes.position.array, q = g.attributes.normal.array, ix = g.index && g.index.array, k = ix ? ix.length : p.length / 3, l = lin(c), e = m ? m.elements : null; let f = null, flip = false; if (m) { f = nm.getNormalMatrix(m).elements; flip = m.determinant() < 0 }
    for (let i = 0; i < k; i++) { const t = flip ? i - i % 3 + [0, 2, 1][i % 3] : i, j = (ix ? ix[t] : t) * 3, w = (o + i) * 3, x = p[j], y = p[j + 1], z = p[j + 2], a = q[j], b = q[j + 1], d = q[j + 2]; if (e) { P[w] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[w + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[w + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; const X = f[0] * a + f[3] * b + f[6] * d, Y = f[1] * a + f[4] * b + f[7] * d, Z = f[2] * a + f[5] * b + f[8] * d, L = 1 / (Math.hypot(X, Y, Z) || 1); N[w] = X * L; N[w + 1] = Y * L; N[w + 2] = Z * L } else { P[w] = x; P[w + 1] = y; P[w + 2] = z; N[w] = a; N[w + 1] = b; N[w + 2] = d } C[w] = l.r; C[w + 1] = l.g; C[w + 2] = l.b; A[o + i] = s } o += k }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(P, 3)); g.setAttribute('normal', new T3.BufferAttribute(N, 3)); g.setAttribute('color', new T3.BufferAttribute(C, 3)); g.setAttribute('aM', new T3.BufferAttribute(A, 1)); return g }
const an = (L, m) => L.map(([g, c, q, s]) => [g, c, q ? m.clone().multiply(q) : m, s]);
const spiegel = L => [...L, ...an(L, M4(0, 0, 0, 0, 0, 0, -1, 1, 1))], zwei = f => [...f(1), ...f(-1)], stoff = (s, L) => L.map(e => [e[0], e[1], e[2], s]);

// ---------- Grundformen (mit Zwischenspeicher)
const G = {}, merk = (k, f) => G[k] || (G[k] = f());
const flach = P => { const N = new Float32Array(P.length); for (let i = 0; i < P.length; i += 9) { const ax = P[i + 3] - P[i], ay = P[i + 4] - P[i + 1], az = P[i + 5] - P[i + 2], bx = P[i + 6] - P[i], by = P[i + 7] - P[i + 1], bz = P[i + 8] - P[i + 2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const l = 1 / (Math.hypot(x, y, z) || 1); for (let k = 0; k < 3; k++) { N[i + k * 3] = x * l; N[i + k * 3 + 1] = y * l; N[i + k * 3 + 2] = z * l } } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T3.BufferAttribute(N, 3)); return g };
// Quader mit gebrochenen Kanten; die Kanten fangen Licht und nehmen dem Kasten das Klotzige
const kante = (w, h, d, r = .02) => { if (r < .0085 || Math.min(w, h, d) < .034) return box(w, h, d); r = Math.min(r, w * .49, h * .49, d * .49); return merk(`k${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${r.toFixed(3)}`, () => { const H = [w / 2, h / 2, d / 2], P = [], N = [], v = (a, s) => { const p = [0, 1, 2].map(i => s[i] * (H[i] - (i === a ? 0 : r))), n = [0, 0, 0]; n[a] = s[a]; return [p, n] };
  const tri = (a, b, c) => { const u = [0, 1, 2].map(i => b[0][i] - a[0][i]), q = [0, 1, 2].map(i => c[0][i] - a[0][i]), x = [u[1] * q[2] - u[2] * q[1], u[2] * q[0] - u[0] * q[2], u[0] * q[1] - u[1] * q[0]], m = [0, 1, 2].reduce((t, i) => t + x[i] * (a[1][i] + b[1][i] + c[1][i]), 0); for (const e of m < 0 ? [a, c, b] : [a, b, c]) { P.push(...e[0]); N.push(...e[1]) } }, quad = (a, b, c, e) => { tri(a, b, c); tri(a, c, e) };
  for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, c = (a + 2) % 3; for (const s of [-1, 1]) { const q = (x, y) => { const t = [0, 0, 0]; t[a] = s; t[b] = x; t[c] = y; return v(a, t) }; quad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)); for (const t of [-1, 1]) { const e = (ax, z) => { const S = [0, 0, 0]; S[a] = s; S[b] = t; S[c] = z; return v(ax, S) }; quad(e(a, -1), e(b, -1), e(b, 1), e(a, 1)) } } }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri(v(0, [x, y, z]), v(1, [x, y, z]), v(2, [x, y, z]));
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T3.BufferAttribute(new Float32Array(N), 3)); return g }) };
const zyl = (a, b, h, s = 12, o = false) => merk(`z${a.toFixed(3)},${b.toFixed(3)},${h.toFixed(3)},${s},${o}`, () => new T3.CylinderGeometry(a, b, h, s, 1, o));
const kugel = (a = 10, b = 8, t = PI) => merk(`s${a},${b},${t.toFixed(2)}`, () => new T3.SphereGeometry(1, a, b, 0, TAU, 0, t)), box = (a, b, c) => merk(`b${a.toFixed(3)},${b.toFixed(3)},${c.toFixed(3)}`, () => new T3.BoxGeometry(a, b, c));
// Kasten-Ei: Brust, Sandsack, Packtasche
const ei = (e = .6, a = 10, b = 7) => merk(`e${e},${a},${b}`, () => { const g = new T3.SphereGeometry(1, a, b), p = g.attributes.position, q = x => Math.sign(x) * Math.abs(x) ** e; for (let i = 0; i < p.count; i++) p.setXYZ(i, q(p.getX(i)), q(p.getY(i)), q(p.getZ(i))); g.computeVertexNormals(); return g });
const ring = (r, t, a = 6, b = 20, bog = TAU) => merk(`t${r.toFixed(3)},${t.toFixed(3)},${a},${b},${bog.toFixed(2)}`, () => new T3.TorusGeometry(r, t, a, b, bog));

// ---------- Kürzel: Quader, Rohr nach vorn, Säule, Kugel, Schlauch, Stab zwischen zwei Punkten
const Q = (w, h, l, c, x, y, f, s = LACK, r = .025, rx = 0, ry = 0, rz = 0) => [kante(w, h, l, r), c, M4(x, y, -f, rx, ry, rz), s];
const R = (r1, r2, l, c, x, y, f, s = METALL, n = 12, rx = 0, ry = 0) => [zyl(r1, r2, l, n), c, M4(x, y, -f, -PI / 2 + rx, 0, ry), s]; // r1 vorn
const V = (r1, r2, h, c, x, y, f, s = METALL, n = 12, rx = 0, rz = 0) => [zyl(r1, r2, h, n), c, M4(x, y, -f, rx, 0, rz), s];
const X = (r1, r2, w, c, x, y, f, s = METALL, n = 14) => [zyl(r1, r2, w, n), c, M4(x, y, -f, 0, 0, PI / 2), s];
const K = (rx, ry, rf, c, x, y, f, s = LACK, a = 10, b = 8) => [kugel(a, b), c, M4(x, y, -f, 0, 0, 0, rx, ry, rf), s];
const E = (rx, ry, rf, c, x, y, f, s = TUCH, e = .6, ax = 0, ay = 0, az = 0) => [ei(e), c, M4(x, y, -f, ax, ay, az, rx, ry, rf), s];
const T = (pts, r, c, s = METALL, n = 12, k = 5) => [new T3.TubeGeometry(new T3.CatmullRomCurve3(pts.map(p => v3(p[0], p[1], -p[2]))), n, r, k), c, null, s];
const UP = v3(0, 1, 0), stab = (a, b, r1, r2, c, s = METALL, n = 7) => { const p = v3(a[0], a[1], -a[2]), q = v3(b[0], b[1], -b[2]), L = p.distanceTo(q); return [zyl(r2, r1, L, n), c, new T3.Matrix4().compose(p.clone().add(q).multiplyScalar(.5), new T3.Quaternion().setFromUnitVectors(UP, q.sub(p).normalize()), v3(1, 1, 1)), s] };
// Körper zwischen zwei Vielecken [x,f] (Turm) und Rumpf aus Querschnitten [f, [[x,y] …]] (halbes Profil von unten Mitte nach oben Mitte)
const seite = (P, a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d);
const prisma = (u, o, y0, y1, c, s = LACK) => { const P = [], n = u.length, a = i => [u[i % n][0], y0, -u[i % n][1]], b = i => [o[i % n][0], y1, -o[i % n][1]], cu = [0, y0, -u.reduce((t, p) => t + p[1], 0) / n], co = [0, y1, -o.reduce((t, p) => t + p[1], 0) / n]; for (let i = 0; i < n; i++) { seite(P, a(i), b(i), b(i + 1), a(i + 1)); P.push(...co, ...b(i + 1), ...b(i), ...cu, ...a(i), ...a(i + 1)) } return [flach(P), c, null, s] };
const rumpf = (S, c, s = LACK) => { const P = [], ganz = S.map(([f, h]) => [...h.map(([x, y]) => [x, y, -f]), ...h.slice().reverse().filter(p => p[0] > 1e-6).map(([x, y]) => [-x, y, -f])]), n = ganz[0].length; for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < n; j++) seite(P, ganz[i][j], ganz[i][(j + 1) % n], ganz[i + 1][(j + 1) % n], ganz[i + 1][j]); for (const [e, d] of [[ganz[0], 0], [ganz[ganz.length - 1], 1]]) { const m = [0, e.reduce((t, p) => t + p[1], 0) / n, e[0][2]]; for (let j = 0; j < n; j++) { const a = e[j], b = e[(j + 1) % n]; d ? P.push(...m, ...a, ...b) : P.push(...m, ...b, ...a) } } return [flach(P), c, null, s] };

// ---------- Baugruppen
const SW = '#17191a', DK = '#262b2c', ST = '#6b7174', RO = '#6a4a35', HO = '#7a6240', GN = '#59633f', GL = '#16242c', PT = '#ffffff', P2 = '#d6d6d0', P3 = '#a8a89f';
// Reifen mit Stollen, Felge, Nabe und Radbolzen
const reifenG = (r, w) => merk(`rf${r},${w}`, () => { const n = 26, P = [], prof = [[.62, .5], [.9, .5], [1, .4], [1, 0], [1, -.4], [.9, -.5], [.62, -.5], [.59, -.3], [.59, .3], [.62, .5]], pt = (i, j) => { const a = i / n * TAU, [q, b] = prof[j], k = q >= .9 && ((i + (b > 0 ? 1 : 0)) % 2) ? q - .055 : q; return [b * w, Math.sin(a) * r * k, Math.cos(a) * r * k] }; for (let i = 0; i < n; i++) for (let j = 0; j < prof.length - 1; j++) seite(P, pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)); return flach(P) });
const rad = (x, y, f, r, w, fel = P3, fs = LACK) => { const s = Math.sign(x) || 1, L = [[reifenG(r, w), SW, null, GUMMI], X(r * .6, r * .6, w * .62, fel, 0, 0, 0, fs, 16), X(r * .5, r * .56, w * .1, DK, s * w * .34, 0, 0, MATT, 16), X(r * .2, r * .26, w * .3, fel, s * w * .42, 0, 0, fs, 10), X(r * .1, r * .1, w * .14, ST, s * w * .58, 0, 0, METALL, 8)]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; L.push([box(w * .1, r * .09, r * .09), ST, M4(s * w * .4, Math.sin(a) * r * .36, Math.cos(a) * r * .36), METALL]) } return an(L, M4(x, y, -f)) };
// Laufrolle, Trieb- und Leitrad, Gleiskette mit einzelnen Gliedern
const rolle = (x, y, f, r, w, c = P3) => { const s = Math.sign(x) || 1, L = [X(r, r, w * .36, SW, w * .29, 0, 0, GUMMI, 16), X(r, r, w * .36, SW, -w * .29, 0, 0, GUMMI, 16), X(r * .8, r * .8, w * 1.0, c, 0, 0, 0, LACK, 14), X(r * .3, r * .42, w * .2, c, s * w * .56, 0, 0, LACK, 10), X(r * .14, r * .16, w * .16, ST, s * w * .7, 0, 0, METALL, 7)]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; L.push([box(w * .06, r * .12, r * .12), DK, M4(s * w * .52, Math.sin(a) * r * .58, Math.cos(a) * r * .58), METALL]) } return an(L, M4(x, y, -f)) };
const kranz = (x, y, f, r, w) => { const s = Math.sign(x) || 1, L = [X(r * .78, r * .78, w * .9, ST, 0, 0, 0, METALL, 14), X(r * .3, r * .5, w * .3, P3, s * w * .5, 0, 0, LACK, 10)]; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; for (const q of [-.3, .3]) L.push([box(w * .14, r * .3, r * .16), ST, M4(q * w, Math.sin(a) * r * .86, Math.cos(a) * r * .86, -a + PI / 2, 0, 0), METALL]) } return an(L, M4(x, y, -f)) };
const gliedL = (w, p) => [[box(w, .05, p * .8), '#3a3a37', null, METALL], [box(w * .96, .04, p * .34), '#201f1e', M4(0, -.04, 0), GUMMI], [box(w * .1, .08, p * .34), '#55534d', M4(0, .055, 0), METALL]];
function kette(x, w, bahn, p = .15) { // bahn: Punkte [f,y] im Umlauf
  const cu = new T3.CatmullRomCurve3(bahn.map(([f, y]) => v3(0, y, -f)), true, 'centripetal'), len = cu.getLength(), n = Math.round(len / p), q = len / n, G1 = merge(gliedL(w, q)), L = [], mx = new T3.Matrix4(); cu.arcLengthDivisions = 400;
  for (let i = 0; i < n; i++) { const t = i / n, c = cu.getPointAt(t), d = cu.getTangentAt(t), up = v3(0, d.z, -d.y); mx.makeBasis(v3(1, 0, 0), up, d.clone()); L.push(mx.clone().setPosition(x, c.y, c.z)) } return { G1, L } }
const kettenL = (x, w, bahn, p) => { const { L } = kette(x, w, bahn, p), len = new T3.CatmullRomCurve3(bahn.map(([f, y]) => v3(0, y, -f)), true, 'centripetal').getLength(), q = len / L.length, g = gliedL(w, q); return L.flatMap(m => an(g, m)) };
// Sandsack, Sandsackring, Kanister, Kisten, Fässer
const sack = (x, y, f, ry = 0, k = 1, c) => [ei(.58, 8, 6), c || ['#a8966c', '#9b8a61', '#b3a279', '#8f8059'][Math.floor(rn() * 4)], M4(x, y, -f, (rn() - .5) * .12, ry + (rn() - .5) * .14, (rn() - .5) * .1, .36 * k, .145 * k, .22 * k), TUCH];
const ringS = (r, h, luecke = .42, k = 1) => { const L = [], n = Math.round(TAU * r / (.66 * k)); for (let j = 0; j < Math.round(h / (.235 * k)); j++) for (let i = 0; i < n; i++) { const a = (i + (j % 2) * .5) / n * TAU, b = Math.atan2(Math.sin(a - PI), Math.cos(a - PI)); if (Math.abs(b) < luecke) continue; L.push(sack(Math.sin(a) * (r - j * .02), .13 * k + j * .235 * k, Math.cos(a) * (r - j * .02), -a, k)) } return L };
const kanister = (x, y, f, ry = 0, c = GN) => an([Q(.17, .44, .34, c, 0, 0, 0, LACK, .03), Q(.18, .3, .03, c, 0, -.02, 0, LACK, .01, .7), Q(.18, .3, .03, c, 0, -.02, 0, LACK, .01, -.7), V(.035, .035, .07, DK, 0, .25, .1, METALL, 8), T([[0, .21, .04], [0, .28, .0], [0, .28, -.1], [0, .21, -.14]], .016, c, LACK, 6, 4)], M4(x, y, -f, 0, ry, 0));
const kiste = (x, y, f, w = .9, h = .4, l = .5, c = '#5c6644', ry = 0) => an([Q(w, h, l, c, 0, 0, 0, MATT, .02), Q(w + .02, .05, l + .03, c, 0, h * .32, 0, MATT, .012), ...[-.34, .34].flatMap(k => [Q(.05, h + .03, l + .04, '#3d4430', k * w, 0, 0, MATT, .01)]), ...[-1, 1].map(s => T([[s * w * .5, h * .1, .1], [s * (w * .5 + .05), 0, .08], [s * (w * .5 + .05), 0, -.08], [s * w * .5, h * .1, -.1]], .014, '#8d7c55', TUCH, 6, 4)), Q(w * .4, h * .22, .01, '#c9b45e', 0, -.02, l / 2 + .002, MATT, .004)], M4(x, y, -f, 0, ry, 0));
const fass = (x, y, f, c = '#6c3b2c', k = 1) => an([V(.29, .29, .88, c, 0, 0, 0, MATT, 16), ...[-.42, -.14, .14, .42].map(q => [ring(.292, .018, 5, 16), c, M4(0, q, 0, PI / 2), MATT]), V(.045, .045, .03, ST, .14, .45, 0, METALL, 8)], M4(x, y + .44 * k, -f, 0, rn() * 6, 0, k));
// Luke, Winkelspiegel, Scheinwerfer, Antenne, Nebelwerfer, Lüftungsgitter, Schleppseil, Werkzeug
const luke = (x, y, f, r = .3, c = PT, ry = 0) => an([V(r, r * 1.04, .06, c, 0, 0, 0, LACK, 18), [ring(r * 1.05, .022, 5, 18), P3, M4(0, -.01, 0, PI / 2), LACK], Q(r * .5, .05, .09, DK, 0, .03, -r, METALL, .01), T([[-.07, .03, r * .55], [-.06, .08, r * .55], [.06, .08, r * .55], [.07, .03, r * .55]], .012, DK, METALL, 6, 4)], M4(x, y, -f, 0, ry, 0));
const spiegelB = (x, y, f, ry = 0) => an([Q(.17, .09, .1, P3, 0, 0, 0, LACK, .014), Q(.13, .05, .012, GL, 0, .005, .052, GLAS, .004)], M4(x, y, -f, 0, ry, 0));
const lampe = (x, y, f, r = .1, gu = true, ry = 0) => an([R(r, r * .7, r * 1.1, P3, 0, 0, 0, LACK, 14), R(r * .84, r * .84, .02, '#fff2cf', 0, 0, r * .56, LICHT, 14), ...(gu ? [T([[-r * 1.3, -r, r * .3], [-r * 1.3, r * 1.2, r * .9], [r * 1.3, r * 1.2, r * .9], [r * 1.3, -r, r * .3]], .012, DK, METALL, 10, 4), T([[0, -r, r * .2], [0, 0, r * 1.3], [0, r * 1.15, r * .8]], .01, DK, METALL, 6, 4)] : [])], M4(x, y, -f, 0, ry, 0));
const antenne = (x, y, f, h = 2.4, n = -.1) => { const L = [V(.045, .06, .12, DK, 0, .06, 0, GUMMI, 8), V(.022, .03, .1, ST, 0, .16, 0, METALL, 6)]; L.push(T([[0, .18, 0], [0, h * .5, n * h * .25], [0, h, n * h]], .009, '#1d2020', MATT, 6, 4)); return an(L, M4(x, y, -f)) };
const nebel = (x, y, f, ry = 0, n = 4) => { const L = [Q(.09, .08, n * .15 + .02, P3, 0, 0, 0, LACK, .012)]; for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) * .15; L.push([zyl(.06, .055, .24, 9), PT, M4(.07, .1, q, 0, 0, -.75), LACK], [zyl(.045, .045, .02, 9), SW, M4(.155, .178, q, 0, 0, -.75), MATT]) } return an(L, M4(x, y, -f, 0, ry, 0)) };
const gitter = (x, y, f, w, l, n = 7) => { const L = [Q(w, .03, l, SW, 0, 0, 0, MATT, .008)]; for (let i = 0; i < n; i++) L.push([box(w * .94, .02, l / n * .42), P3, M4(0, .025, ((i + .5) / n - .5) * l, .5), LACK]); for (const s of [-1, 1]) L.push([box(.03, .05, l), P3, M4(s * w * .5, .02, 0), LACK]); return an(L, M4(x, y, -f)) };
const seil = (pts, r = .022) => [T(pts, r, '#5a5751', METALL, 26, 5), ...[pts[0], pts[pts.length - 1]].map(p => [ring(.055, .02, 5, 10), '#4a4844', M4(p[0], p[1], -p[2], 0, PI / 2, 0), METALL])];
const spaten = (x, y, f, l = 1.1) => an([R(.018, .018, l, HO, 0, 0, 0, MATT, 6), Q(.17, .025, .24, DK, 0, 0, l * .5 + .08, METALL, .01), Q(.12, .03, .03, HO, 0, 0, -l * .5, MATT, .01)], M4(x, y, -f));
const axt = (x, y, f, l = .9) => an([R(.017, .02, l, HO, 0, 0, 0, MATT, 6), Q(.2, .035, .1, '#7c1f18', .06, 0, l * .46, METALL, .01)], M4(x, y, -f));
const haken = (x, y, f) => [[ring(.075, .024, 6, 12), '#57564f', M4(x, y, -f, 0, PI / 2, 0), METALL], Q(.05, .09, .09, P3, x, y, f - .08, LACK, .012)];
const rolleT = (x, y, f, l = 1.1, r = .15, c = '#747556') => [X(r, r, l, c, x, y, f, TUCH, 12), ...[-.32, .32].map(k => [ring(r * 1.02, .014, 4, 12), '#3b3a2c', M4(x + k * l, y, -f, 0, PI / 2, 0), TUCH]), X(r * .5, r * .5, l + .01, '#5e6047', x, y, f, TUCH, 10)];
const beutel = (x, y, f, k = 1, ry = 0, c = '#6b6a4e') => [E(.24 * k, .19 * k, .15 * k, c, x, y, f, TUCH, .62, 0, ry), Q(.4 * k, .035, .02, '#3b3a2c', x, y + .03 * k, f + .142 * k, TUCH, .006, 0, ry)];
// MG auf Lafette mit Kasten und Gurt; Ursprung ist der Drehpunkt
const smg = (k = 1, kas = true) => an([Q(.09, .13, .56, DK, 0, 0, .02, METALL, .015), R(.026, .03, .84, '#1d1f20', 0, .01, .7, METALL, 8), R(.045, .045, .3, '#2b2f30', 0, .01, .42, METALL, 9), R(.036, .03, .09, '#1a1b1c', 0, .01, 1.13, METALL, 8), Q(.05, .05, .1, DK, 0, .1, .1, METALL, .01), Q(.02, .06, .02, DK, 0, .1, .95, METALL, .004), ...zwei(s => [R(.017, .017, .13, HO, s * .07, .02, -.32, MATT, 6)]), Q(.18, .03, .04, DK, 0, .0, -.27, METALL, .008), ...(kas ? [Q(.16, .2, .3, '#5a6342', -.17, -.06, .06, MATT, .015), T([[-.14, .06, .08], [-.08, .1, .08], [-.03, .05, .08]], .025, '#b08a3e', METALL, 6, 4)] : [])], M4(0, 0, 0, 0, 0, 0, k));

// ---------- Kopf mit Gesicht, Helm, Gehörschutz, Brille; Ursprung am Halsansatz, blickt nach vorn
const SK = '#d9a37c';
function kopf(o = {}) { const { helm = PT, hm = TUCH, haut = SK, brille = 1, funk = 1, visier = 0, band = 1, nvg = 1, bart = 0, muetze = 0 } = o, L = [];
  L.push(stab([0, -.03, 0], [0, .1, .01], .058, .054, haut, HAUT, 9), K(.083, .108, .098, haut, 0, .165, .008, HAUT, 12, 10), K(.058, .05, .06, haut, 0, .092, .045, HAUT, 9, 6), [zyl(.004, .02, .045, 4), haut, M4(0, .163, -.108, -.35), HAUT], Q(.052, .012, .012, '#8c5a48', 0, .108, .093, HAUT, .004));
  if (bart) L.push(K(.063, .04, .06, '#4d3626', 0, .088, .05, MATT, 9, 6)); if (!brille && !visier) for (const s of [-1, 1]) L.push(K(.012, .009, .006, '#1b1a18', s * .033, .183, .1, MATT, 6, 4), Q(.034, .008, .012, '#5a3f2e', s * .034, .2, .1, HAUT, .003));
  for (const s of [-1, 1]) L.push(K(.014, .03, .02, haut, s * .084, .16, .0, HAUT, 6, 5));
  if (brille) L.push(Q(.15, .045, .03, '#0d1416', 0, .186, .092, GLAS, .014), Q(.172, .016, .1, '#1c1f1e', 0, .192, .045, GUMMI, .006));
  if (muetze) return L.concat([K(.092, .07, .108, helm, 0, .215, 0, hm, 12, 6), Q(.12, .014, .1, helm, 0, .215, .13, hm, .006, .12)]);
  L.push([kugel(14, 9, PI * .56), helm, M4(0, .19, .008, .1, 0, 0, .118, .125, .14), hm], [ring(.116, .008, 5, 20), '#2c2d25', M4(0, .18, .006, PI / 2 + .1, 0, 0, 1, 1.18, 1), GUMMI]);
  if (visier) { L.push([merk('visier', () => new T3.SphereGeometry(1, 16, 7, PI * 1.14, PI * .72, PI * .36, PI * .2)), '#10201c', M4(0, .188, .004, .06, 0, 0, .1225, .13, .1475), GLAS], Q(.022, .02, .1, '#23282a', 0, .309, .07, GUMMI, .006, .5)); for (const s of [-1, 1]) L.push(X(.045, .045, .03, '#23282a', s * .114, .155, .0, GUMMI, 10)); L.push(T([[-.115, .13, .02], [-.09, .085, .1], [-.02, .1, .125]], .007, SW, MATT, 6, 4), Q(.045, .03, .022, '#1c2022', 0, .1, .104, GUMMI, .008)); return L }
  if (nvg) L.push(Q(.05, .055, .02, DK, 0, .262, .128, METALL, .006), Q(.03, .02, .03, DK, 0, .285, .128, METALL, .005)); for (const s of [-1, 1]) L.push(Q(.012, .03, .13, DK, s * .117, .2, .0, MATT, .005)); L.push(Q(.07, .045, .025, P3, 0, .23, -.143, TUCH, .01));
  if (band) L.push([ring(.1205, .0065, 4, 20), PT, M4(0, .224, .004, PI / 2 + .1, 0, 0, 1, 1.17, 1.3), MARKE]);
  if (funk) { for (const s of [-1, 1]) L.push(X(.04, .036, .034, '#30342c', s * .098, .15, -.005, GUMMI, 10)); L.push(T([[-.105, .135, .02], [-.085, .1, .09], [-.03, .098, .122]], .006, SW, MATT, 6, 4)) }
  for (const s of [-1, 1]) L.push(stab([s * .098, .15, .025], [s * .03, .05, .07], .006, .006, '#3a3a2e', TUCH, 4)); return L }
// Mitfahrer im Fahrzeug: Oberkörper in Weste, Hände nach vorn
const halb = (x, y, f, o = {}) => an([E(.17, .24, .12, PT, 0, -.2, 0, TUCH, .8), Q(.34, .32, .28, '#8c8a70', 0, -.2, 0, TUCH, .05), ...zwei(s => [stab([s * .2, -.06, .0], [s * .24, -.28, .16], .06, .05, PT, TUCH, 7), stab([s * .24, -.28, .16], [s * .1, -.2, .4], .05, .04, PT, TUCH, 7), K(.045, .04, .05, '#3a382e', s * .1, -.2, .42, TUCH, 7, 5)]), ...kopf(o)], M4(x, y, -f));

// ---------- Ein Material für alles: Tarnmuster und Staub im Lack, Falten im Tuch, Glanz auf Metall und Glas
const matC = {};
function mat(art = 'wagen') { if (matC[art]) return matC[art]; const mann = art === 'mann', heli = art === 'heli', m = new T3.MeshStandardMaterial({ vertexColors: true, roughness: .7, metalness: .05, envMapIntensity: .85 });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aM;attribute vec3 aT;float vN0;varying float vM,vN;varying vec3 vL,vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;vL=position;vT=aT;vN=vN0;')
      .replace('#include <color_vertex>', 'vColor=color;{float mx=max(color.r,max(color.g,color.b)),mi=min(color.r,min(color.g,color.b));vN0=(abs(aM-1.)<.5||abs(aM-5.)<.5)&&mx>.28&&mx-mi<.07?1.:0.;}\n#ifdef USE_INSTANCING_COLOR\nif(vN0>.5)vColor*=instanceColor;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vM,vN;varying vec3 vL,vT;float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float sRo=.7,sMe=.05,sFa=0.;vec3 sLi=vec3(0.);`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{int q=int(vM+.5);vec3 d=diffuseColor.rgb;float g=n3(vL*${mann ? '30.' : '7.'}),k=n3(vL*${mann ? '95.' : '26.'});
if(q==1){${heli ? 'd*=.93+.1*k;sRo=.6;sMe=.12;' : `float a=n3(vL*vec3(.95,1.3,.8)+3.7)+.35*n3(vL*2.6)-.18;vec3 t=d*vec3(.5,.52,.5);d=mix(d*.86,t,smoothstep(.555,.575,a));d=mix(d,d*vec3(.62,.55,.47)+.012,smoothstep(.70,.72,n3(vL.zyx*vec3(1.1,1.4,.9)+9.)+.2*g));
d*=.9+.22*k;float r=n3(vec3(vL.x*9.,vL.y*.8,vL.z*9.));d*=1.-.22*smoothstep(.55,.85,r);sRo=.66+.14*k;sMe=.06;`}}
else if(q==2){d*=.8+.4*k;sRo=.93;sMe=0.;}
else if(q==3){sRo=.07;sMe=.72;}
else if(q==4){d*=.72+.5*k;d=mix(d,d*vec3(1.05,.78,.56),smoothstep(.6,.8,g)*.5);sRo=.42+.25*g;sMe=.62;}
else if(q==5){${mann ? `float a=n3(vL*vec3(13.,9.,13.)+4.)+.4*n3(vL*31.)-.2;d*=vN>.5?vec3(.74,.71,.64):vec3(.9);d=mix(d,d*vec3(.56,.55,.5),smoothstep(.53,.57,a));d=mix(d,d*vec3(1.35,1.27,1.1),smoothstep(.60,.63,n3(vL.zxy*17.+2.)));` : 'if(vN>.5)d*=vec3(.66,.64,.55);'}d*=.84+.3*k;sRo=.95;sMe=0.;sFa=${mann ? '.55' : '.35'};}
else if(q==6){d*=.93+.12*g;sRo=.58;sMe=0.;}
else if(q==7){if(vT.r+vT.g+vT.b>.01)d=vT;d*=.85+.3*k;sRo=.75;}
else if(q==8){sLi=d*.55;d*=.5;sRo=.15;}
else{d*=.84+.3*k;sRo=.85;}
${mann || heli ? '' : `float st=smoothstep(1.25,.1,vL.y+.5*g-.2);if(q!=3&&q!=8)d=mix(d,vec3(.225,.18,.125)*(.75+.5*k),st*(q==2?.5:.42));`}
diffuseColor.rgb=d;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=sRo;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=sMe;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if(sFa>0.){float w=${mann ? '26.' : '9.'};vec3 e=vec3(.05,0.,0.);vec3 p=vL*vec3(w,w*.45,w);float o=n3(p);vec3 gr=vec3(n3(p+vec3(.12,0,0))-o,n3(p+vec3(0,.12,0))-o,n3(p+vec3(0,0,.12))-o);normal=normalize(normal-(viewMatrix*vec4(gr,0.)).xyz*sFa*4.);}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=sLi;') }; m.customProgramCacheKey = () => 'stoff' + art; return matC[art] = m }

return { MATT, LACK, GUMMI, GLAS, METALL, TUCH, HAUT, MARKE, LICHT, M4, merge, an, spiegel, zwei, stoff, kante, zyl, kugel, box, ei, ring, flach, merk, seite, Q, R, V, X, K, E, T, stab, prisma, rumpf, rad, rolle, kranz, kettenL, sack, ringS, kanister, kiste, fass, luke, spiegelB, lampe, antenne, nebel, gitter, seil, spaten, axt, haken, rolleT, beutel, smg, kopf, halb, mat, farb: { SW, DK, ST, RO, HO, GN, GL, PT, P2, P3, SK } } };
