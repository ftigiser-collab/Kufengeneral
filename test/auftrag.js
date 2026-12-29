// Spielt jede Auftragsart mit jeder Wendung durch: node test/auftrag.js
const HK = require('../auftrag.js'), hyp = Math.hypot;
const W = { crew: ['streife', 'umzug', 'mehr', 'glatt'], dach: ['schneller', 'ingenieur', 'hund', 'einsturz'], ueber: ['falle', 'koffer', 'karte', 'agent'], sani: ['manv', 'geburt', 'streife', 'glatt'], spaeh: ['lager', 'wetter', 'fund', 'karte'], konvoi: ['muni', 'flak', 'beute', 'glatt'], depot: ['falle', 'geld', 'panzer', 'heli', 'karte'] };
let gut = 0, n = 0, kaputt = 0;
for (const typ in W) for (const dreh of W[typ]) for (const map of typ === 'dach' ? ['stadt'] : ['tal', 'stadt']) {
  const M = HK.makeMap(map, 5 + n, [0, 1, 2]), s = new HK.Sim({ map: M, on: [0, 1, 2], me: 0, ai: HK.DIFF[0], goal: 9999, modus: 'einsatz' }), T = s.teams[0]; s.AU = { next: 1e9, gut: 0, schlecht: 0, letzte: [], tk: 0 }; T.money = 9000; s.buy(0, 'apache'); for (let i = 0; i < 1500; i++) { s.step(1 / 30); s.ev.length = 0 }
  const m = s.neuerAuftrag(typ); n++; if (!m) { console.log('KEIN PLATZ', typ, map); continue } m.dreh = dreh; const t0 = s.time; let aus = 'offen';
  try { for (let i = 0; i < 30 * 620; i++) { s.step(1 / 30); s.ev.length = 0; if (!s.auf.includes(m)) { aus = m.st; break } if (i % 30 || m.heim) continue;
    const L = T.slots.filter(Boolean), H = L.filter(a => ({ auf: a.A.role === 'T' && a.A.seat >= 4 && (!m.turm || a.A.R <= 9), med: a.A.role === 'M' || a.A.seat >= 8, feuer: a.A.role === 'K', warte: a.A.role === 'K', ab: a.A.role === 'T' && a.load.length > 2 }[m.act]));
    for (const a of H) { const voll = a.wund.length || a.gast.length, e = a.path && a.path[a.path.length - 1]; if (a.st === 'pad' && !a.path && !voll || ['route', 'orbit', 'hunt'].includes(a.st) && !a.rtb && e && hyp(e.x - m.x, e.z - m.z) > 110 && !voll) { s.order(a, [{ x: m.x, z: m.z }], m.act); a.now = 1 } } } } catch (e) { aus = 'ABSTURZ ' + e.message; kaputt++ }
  if (aus === 'fertig') gut++; console.log(aus === 'fertig' ? 'ok    ' : 'nein  ', typ.padEnd(7), dreh.padEnd(10), map.padEnd(6), Math.round(s.time - t0) + ' s', aus) }
console.log(`\n${gut} von ${n} erfüllt, ${kaputt} Abstürze`); process.exit(kaputt || gut < n * .85 ? 1 : 0);
