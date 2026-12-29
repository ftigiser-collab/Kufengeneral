// Kufengeneral — Regeldaten: Seiten, Waffen, Bodeneinheiten, Ladungen, Hubschrauber, Karten
'use strict';
const HK = {};

// Drei erfundene Söldnerfraktionen. c = Teamfarbe, uni = Uniform, veh = Fahrzeuglack
HK.TEAMS = [
  { id: 'nord', name: 'Nordstern', c: '#2f8ff0', uni: '#7f93a3', veh: '#9aa39a', call: 'Polar', text: 'Modern und vielseitig: Little Bird, Black Hawk, Apache, fliegender Kran.' },
  { id: 'karsk', name: 'Karsk', c: '#ea4a33', uni: '#8f6f55', veh: '#6f7f55', call: 'Wolga', text: 'Schwer gepanzert: Hind bringt Truppen und bleibt zum Kämpfen, Halo trägt Panzer.' },
  { id: 'falk', name: 'Falkenried', c: '#e0a000', uni: '#76804a', veh: '#5d7048', call: 'Falke', text: 'Günstig und flink: Gazelle, Huey, BO 105, Tiger.' }
];

// Waffen: r Reichweite, cd Pause, n Schüsse je Feuerstoß, acc Trefferchance,
// d = Schaden je Treffer gegen [Infanterie, leichte Fahrzeuge, Panzerung, Luft]
HK.W = {
  rifle:  { r: 72, cd: 1.7, n: 3, acc: .3, d: [10, 2, 0, 1.1], snd: 'rifle' },
  carb:   { r: 56, cd: 2, n: 3, acc: .3, d: [10, 2, 0, .8], snd: 'rifle' },
  mg:     { r: 96, cd: 1.7, n: 6, acc: .25, d: [10, 4, .4, 2.2], snd: 'mg' },
  sniper: { r: 165, cd: 4.4, n: 1, acc: .74, d: [92, 12, 1, 9], snd: 'sniper' },
  rpg:    { r: 95, cd: 8.5, n: 1, acc: .8, d: [32, 225, 200, 105], proj: 'rocket', v: 66, sp: 3.4, low: 1, min: 8 },
  manpad: { r: 225, cd: 24, n: 1, acc: .9, d: [0, 0, 0, 150], proj: 'sam', v: 104, air: 1, lock: 2.2 },
  hmg:    { r: 108, cd: 1.35, n: 5, acc: .34, d: [13, 12, 2.6, 5], snd: 'hmg' },
  ac20:   { r: 118, cd: 1.35, n: 4, acc: .4, d: [18, 24, 10, 8], snd: 'ac' },
  ac30:   { r: 128, cd: 1.35, n: 4, acc: .4, d: [22, 34, 20, 10], snd: 'ac', sp: 1.6 },
  cannon: { r: 185, cd: 6.2, n: 1, acc: .82, d: [68, 290, 250, 0], proj: 'shell', v: 190, sp: 5 },
  flak:   { r: 165, cd: 1.6, n: 6, acc: .22, d: [13, 12, 4, 13], snd: 'ac', pref: 'a' },
  samv:   { r: 275, cd: 23, n: 1, acc: .92, d: [0, 0, 0, 165], proj: 'sam', v: 118, air: 1, lock: 2 },
  sam:    { r: 370, cd: 17, n: 1, acc: .95, d: [0, 0, 0, 185], proj: 'sam', v: 132, air: 1, lock: 1.9 },
  // Bordwaffen. arc = halber Schusswinkel zur Nase
  // side = Waffe in der Seitentür mit eigenem Schützen: die erste rechts, die zweite links
  door:   { r: 108, cd: 1.1, n: 6, acc: .24, d: [10, 5, .5, 3.5], snd: 'mg', arc: 1.15, side: 1 },
  dmini:  { r: 122, cd: .95, n: 9, acc: .23, d: [10, 6, .6, 4.5], snd: 'mini', arc: 1.2, side: 1 },
  bmg:    { r: 130, cd: 1.2, n: 6, acc: .32, d: [12, 11, 2, 6], snd: 'hmg', arc: 1.2, mag: 70 },
  mini:   { r: 135, cd: 1, n: 9, acc: .3, d: [10, 7, .7, 6], snd: 'mini', arc: 1.3, mag: 80 },
  chain:  { r: 165, cd: 1.4, n: 5, acc: .42, d: [24, 31, 16, 16], snd: 'ac', sp: 2.4, arc: 1.7, mag: 60 },
  hrock:  { r: 180, cd: 6.5, n: 6, acc: 1, d: [42, 74, 42, 0], proj: 'rocket', v: 95, sp: 4.6, spread: 7, salvo: .13, arc: .5, mag: 5 },
  atgm:   { r: 260, cd: 6.5, n: 1, acc: .92, d: [48, 350, 400, 130], proj: 'atgm', v: 82, sp: 3.2, pref: 'h', arc: .6, mag: 8 }
};

// Bodeneinheiten: cl i=Infanterie l=leicht h=gepanzert, k=Köpfe in der Zone, val=Wert in Punkten
HK.U = {
  rifle:  { name: 'Schütze', cl: 'i', hp: 100, sp: 6.4, w: ['rifle'], k: 1, val: 22 },
  mg:     { name: 'MG-Schütze', cl: 'i', hp: 105, sp: 5.9, w: ['mg'], k: 1, val: 24 },
  at:     { name: 'Panzerjäger', cl: 'i', hp: 95, sp: 6, w: ['rpg', 'carb'], k: 1, val: 26 },
  aa:     { name: 'Fliegerfaust', cl: 'i', hp: 95, sp: 6, w: ['manpad', 'carb'], k: 1, val: 32 },
  sniper: { name: 'Scharfschütze', cl: 'i', hp: 80, sp: 6, w: ['sniper'], k: 1, val: 30 },
  medic:  { name: 'Sanitäter', cl: 'i', hp: 100, sp: 6.6, w: ['carb'], k: 1, val: 24 },
  pio:    { name: 'Pionier', cl: 'i', hp: 105, sp: 6.2, w: ['carb'], k: 1, val: 26 },
  jeep:   { name: 'Geländewagen', cl: 'l', hp: 430, sp: 15, w: ['hmg'], k: 2, val: 110, len: 4.8 },
  wiesel: { name: 'Wiesel', cl: 'h', hp: 430, sp: 13, w: ['ac20'], k: 2, val: 120, len: 3.6 },
  apc:    { name: 'Radpanzer', cl: 'h', hp: 850, sp: 12, w: ['ac30'], k: 3, val: 180, len: 7 },
  tank:   { name: 'Kampfpanzer', cl: 'h', hp: 1200, sp: 9.5, w: ['cannon', 'mg'], k: 3, val: 240, len: 6.6 },
  flak:   { name: 'Flugabwehrpanzer', cl: 'l', hp: 520, sp: 12, w: ['samv', 'flak'], k: 1, val: 210, len: 4.6, ad: 1 },
  lkw:    { name: 'Lastwagen', cl: 'l', hp: 240, sp: 8, w: [], k: 0, val: 90, len: 6 },
  // Leute, die man abholt: kämpfen nicht und werden nicht beschossen
  pilot:  { name: 'Besatzung', cl: 'i', hp: 100, sp: 5, w: [], k: 0, val: 0, zivil: 1 },
  zivil:  { name: 'Zivilist', cl: 'i', hp: 100, sp: 4.2, w: [], k: 0, val: 0, zivil: 1 },
  vip:    { name: 'Überläufer', cl: 'i', hp: 100, sp: 5, w: [], k: 0, val: 0, zivil: 1 },
  // feste Stellungen
  rturm:  { name: 'SAM-Stellung', cl: 'l', hp: 620, sp: 0, w: ['sam'], k: 0, val: 230, fix: 1, ad: 1 },
  fsam:   { name: 'FOB-Flugabwehr', cl: 'l', hp: 560, sp: 0, w: ['samv'], k: 0, val: 210, fix: 1, ad: 1 },
  turm:   { name: 'MG-Turm', cl: 'l', hp: 480, sp: 0, w: ['hmg'], k: 0, val: 90, fix: 1 },
  fob:    { name: 'FOB', cl: 'h', hp: 1700, sp: 0, w: [], k: 0, val: 420, fix: 1 }
};
HK.U.aa.ad = 1;

// Ladungen: p = Reihenfolge, in der die Sitze besetzt werden, v = Fahrzeuge
HK.KIT = {
  sturm:   { n: 'Stoßtrupp', s: 'Zone und Außenposten nehmen', p: ['rifle', 'rifle', 'mg', 'rifle', 'medic', 'at', 'rifle', 'rifle', 'mg', 'rifle', 'at', 'rifle', 'medic', 'rifle'] },
  jagd:    { n: 'Panzerjäger', s: 'gegen Fahrzeuge und FOBs', p: ['at', 'rifle', 'at', 'at', 'rifle', 'medic', 'at', 'rifle', 'at', 'rifle', 'at', 'rifle', 'at', 'medic'] },
  flieger: { n: 'Fliegerfäuste', s: 'holen gegnerische Helis runter', p: ['aa', 'aa', 'rifle', 'aa', 'rifle', 'medic', 'aa', 'rifle', 'aa', 'rifle', 'aa', 'rifle', 'rifle', 'medic'] },
  scharf:  { n: 'Scharfschützen', s: 'halten einen Hügel', p: ['sniper', 'sniper', 'medic', 'sniper', 'mg', 'sniper', 'sniper', 'rifle', 'sniper', 'mg', 'sniper', 'rifle', 'sniper', 'medic'] },
  pio:     { n: 'Pioniere', s: 'bauen am Absetzpunkt eine FOB', p: ['pio', 'pio', 'rifle', 'pio', 'rifle', 'mg', 'pio', 'rifle', 'rifle', 'mg', 'rifle', 'rifle', 'medic', 'rifle'] },
  jeep:    { n: 'Geländewagen', s: 'mit Trupp', v: ['jeep'] },
  apc:     { n: 'Radpanzer', s: 'schwer und zäh', v: ['apc'] },
  tank:    { n: 'Kampfpanzer', s: 'bricht Stellungen auf', v: ['tank'] },
  flak:    { n: 'Flugabwehrpanzer', s: 'sperrt den Luftraum', v: ['flak'] },
  wiesel:  { n: 'Zwei Wiesel', s: 'kleine Panzer, schnell da', v: ['wiesel', 'wiesel'] }
};
const INF = ['sturm', 'jagd', 'flieger', 'scharf', 'pio'];

// Hubschrauber. role T Transport, K Kampf. seat Sitze, R Platzbedarf, fl Täuschkörper, stl Erfassung durch Flugabwehr
HK.A = {
  // ---- Nordstern
  bird:    { t: 0, name: 'Little Bird', role: 'T', hp: 270, sp: 54, cost: 600, fl: 2, R: 5, w: [], seat: 4, kit: INF, txt: 'Klein, schnell, billig. Der Trupp sitzt außen auf den Bänken und ist sofort unten.' },
  hawk:    { t: 0, name: 'Black Hawk', role: 'T', hp: 500, sp: 47, cost: 1150, fl: 3, R: 9, w: ['dmini', 'dmini'], seat: 8, kit: INF, txt: 'Arbeitstier. An beiden Türen sitzt ein Schütze mit Minigun.' },
  chinook: { t: 0, name: 'Chinook', role: 'T', hp: 820, sp: 45, cost: 1950, fl: 4, R: 13, w: ['door', 'door'], seat: 14, kit: [...INF, 'jeep'], txt: 'Zwei Rotoren, große Heckrampe, 14 Soldaten auf einmal.' },
  crane:   { t: 0, name: 'Skycrane', role: 'T', hp: 700, sp: 38, cost: 1800, fl: 3, R: 12, w: [], seat: 0, sling: 1, kit: ['apc', 'tank', 'flak', 'jeep'], txt: 'Fliegender Kran. Setzt schweres Gerät direkt an der Front ab.' },
  kiowa:   { t: 0, name: 'Kiowa', role: 'K', hp: 320, sp: 49, cost: 1000, fl: 2, R: 7, w: ['bmg', 'atgm'], txt: 'Leichter Aufklärer mit Mastvisier. Sieht weit, trifft Fahrzeuge.' },
  viper:   { t: 0, name: 'Viper', role: 'K', hp: 500, sp: 51, cost: 1700, fl: 3, R: 9, w: ['chain', 'hrock'], txt: 'Schmal, wendig, viele Raketen gegen Infanterie.' },
  apache:  { t: 0, name: 'Apache', role: 'K', hp: 680, sp: 45, cost: 2300, fl: 4, R: 10, w: ['chain', 'atgm', 'hrock'], txt: 'Panzerjäger mit Bordkanone und Lenkraketen.' },
  comanche: { t: 0, name: 'Comanche', role: 'K', hp: 480, sp: 53, cost: 2600, fl: 3, R: 9, stl: .5, w: ['chain', 'atgm'], txt: 'Tarnhubschrauber: Flugabwehr erfasst ihn erst auf halbe Entfernung.' },
  dustoff: { t: 0, name: 'MediVac', role: 'M', hp: 520, sp: 48, cost: 900, fl: 3, R: 9, w: [], seat: 8, txt: 'Fliegendes Lazarett. Holt Verwundete am Boden ab, an Bord bleiben sie stabil.' },
  // ---- Karsk
  hoplite: { t: 1, name: 'Hoplite', role: 'T', hp: 330, sp: 47, cost: 700, fl: 2, R: 7, w: ['door'], seat: 6, kit: INF, txt: 'Alter, zäher Kleintransporter mit einem MG in der Tür.' },
  helix:   { t: 1, name: 'Helix', role: 'T', hp: 540, sp: 46, cost: 1200, fl: 3, R: 8, w: ['door', 'door'], seat: 8, kit: INF, txt: 'Zwei Rotoren übereinander, kein Heckrotor. Passt in kleine Lücken.' },
  hip:     { t: 1, name: 'Hip', role: 'T', hp: 640, sp: 44, cost: 1700, fl: 3, R: 11, w: ['hrock'], seat: 14, kit: [...INF, 'jeep'], txt: 'Transporter mit Raketenbehältern. Schießt sich den Landeplatz selbst frei.' },
  halo:    { t: 1, name: 'Halo', role: 'T', hp: 1080, sp: 39, cost: 2200, fl: 4, R: 16, w: [], seat: 14, kit: ['apc', 'tank', 'flak', ...INF], txt: 'Der größte Hubschrauber im Spiel. Schluckt einen ganzen Panzer.' },
  salam:   { t: 1, base: 'hoplite', name: 'Salamandra', role: 'K', hp: 340, sp: 47, cost: 1000, fl: 2, R: 7, w: ['bmg', 'hrock'], txt: 'Bewaffnete Hoplite mit Raketenbehältern. Leichter Kampfhubschrauber für wenig Geld.' },
  havoc:   { t: 1, name: 'Havoc', role: 'K', hp: 700, sp: 45, cost: 2050, fl: 4, R: 10, w: ['chain', 'atgm'], txt: 'Schwer gepanzerter Panzerjäger.' },
  hind:    { t: 1, name: 'Hind', role: 'K', hp: 780, sp: 50, cost: 2300, fl: 4, R: 10, w: ['mini', 'hrock'], seat: 6, kit: INF, txt: 'Setzt einen Trupp ab und bleibt danach als Kampfhubschrauber.' },
  hokum:   { t: 1, name: 'Hokum', role: 'K', hp: 560, sp: 52, cost: 2400, fl: 4, R: 9, w: ['chain', 'hrock', 'atgm'], txt: 'Koaxialrotor, extrem wendig, alle drei Waffenarten.' },
  geist:   { t: 1, name: 'Geist', role: 'K', hp: 500, sp: 52, cost: 2600, fl: 3, R: 9, stl: .5, w: ['chain', 'atgm'], txt: 'Tarnhubschrauber mit Koaxialrotor. Flugabwehr sieht ihn erst spät.' },
  hipmed:  { t: 1, name: 'MediVac Hip', role: 'M', hp: 640, sp: 44, cost: 1050, fl: 3, R: 11, w: [], seat: 12, txt: 'Großes fliegendes Lazarett mit zwölf Plätzen. An Bord bleiben Verwundete stabil.' },
  // ---- Falkenried
  gazelle: { t: 2, name: 'Gazelle', role: 'T', hp: 230, sp: 57, cost: 500, fl: 2, R: 6, w: [], seat: 3, kit: INF, txt: 'Winzig und billig, dreht im Handumdrehen um.' },
  huey:    { t: 2, name: 'Huey', role: 'T', hp: 430, sp: 44, cost: 850, fl: 2, R: 8, w: ['door', 'door'], seat: 8, kit: INF, txt: 'Der Teppichklopfer. Günstig, Bordschützen an den Türen.' },
  nh90:    { t: 2, name: 'NH90', role: 'T', hp: 600, sp: 50, cost: 1600, fl: 4, R: 10, w: [], seat: 12, kit: [...INF, 'jeep'], txt: 'Moderner Transporter mit Heckrampe, schnell für seine Größe.' },
  stallion: { t: 2, name: 'Stallion', role: 'T', hp: 860, sp: 45, cost: 2000, fl: 4, R: 12, w: ['door', 'door'], seat: 14, kit: ['wiesel', 'flak', ...INF], txt: 'CH-53: bringt zwei Wiesel im Laderaum oder 14 Soldaten.' },
  bo105:   { t: 2, name: 'BO 105', role: 'K', hp: 300, sp: 50, cost: 950, fl: 2, R: 7, w: ['atgm'], far: 1, txt: 'Lauert auf Abstand und trifft Panzer mit Lenkraketen.' },
  lynx:    { t: 2, name: 'Lynx', role: 'K', hp: 420, sp: 60, cost: 1500, fl: 3, R: 8, w: ['bmg', 'hrock'], seat: 4, kit: INF, txt: 'Schnellster Kampfhubschrauber. Setzt einen kleinen Trupp ab und bleibt.' },
  tiger:   { t: 2, name: 'Tiger', role: 'K', hp: 580, sp: 49, cost: 2150, fl: 4, R: 9, w: ['chain', 'hrock', 'atgm'], txt: 'Schlanker Allrounder mit drei Waffenarten.' },
  kauz:    { t: 2, name: 'Kauz', role: 'K', hp: 470, sp: 54, cost: 2600, fl: 3, R: 9, stl: .5, w: ['chain', 'atgm'], txt: 'Tarnhubschrauber: Flugabwehr erfasst ihn erst auf halbe Entfernung.' },
  christoph: { t: 2, name: 'MediVac 105', role: 'M', hp: 330, sp: 53, cost: 650, fl: 2, R: 7, w: [], seat: 5, txt: 'Klein, schnell, billig. Holt bis zu fünf Verwundete, an Bord bleiben sie stabil.' }
};
// Ruhiger Flug: Reisetempo als Anteil des Höchsttempos, größtes Steigen und Sinken in m/s
HK.FLUG = { ruhe: .72, steig: 4.6, sink: 3.4 };
// Ausstieg: b Außenbank, t Seitentüren, r Heckrampe
const AUS = { bird: 'b', chinook: 'r', hip: 'r', halo: 'r', nh90: 'r', stallion: 'r' };
for (const k in HK.A) { const a = HK.A[k]; a.id = k; a.sp = Math.round(a.sp * HK.FLUG.ruhe * 10) / 10; a.fl = 1; a.aus = AUS[k] || 't'; a.seat = a.seat || 0; a.kit = a.kit || [] }
HK.fleet = t => Object.values(HK.A).filter(a => a.t === t);
// Startaufstellung: drei Maschinen je Seite, ungefähr gleich viel wert
HK.START = [['bird', 'hawk', 'kiowa'], ['hoplite', 'helix', 'salam'], ['huey', 'huey', 'bo105']];
HK.MAXH = 6;

// Ausbau einer Maschine: wird im Lager eingebaut. p = Preis als Anteil am Kaufpreis oder fest
const teil = q => a => Math.round(a.cost * q / 10) * 10;
HK.UP = {
  fl: { n: 'Täuschkörper', s: 'eine Ladung mehr gegen Raketen', max: 2, p: (a, l) => [140, 220][l] },
  ir: { n: 'Abgaskühler', s: 'Flugabwehr erfasst ihn erst später, Raketen treffen schlechter', max: 1, p: teil(.2) },
  pz: { n: 'Panzerung', s: '35 % mehr Rumpf, Triebwerk und Rotor halten mehr aus', max: 1, p: teil(.22) },
  tw: { n: 'Stärkeres Triebwerk', s: '12 % schneller', max: 1, p: teil(.16) },
  mu: { n: 'Mehr Munition', s: 'die Hälfte mehr Schuss und Raketen', max: 1, p: teil(.14), w: 1 }
};
// Wartung am Platz in Sekunden: volle Reparatur, volle Munition, je Ladung Täuschkörper, je Einbau. An der FOB dauert alles länger
HK.WART = { rep: 36, mun: 12, fl: 7, up: 12, fob: .6 };

// Geld: passives Einkommen reicht alle vier Minuten für einen Little Bird
HK.GELD = {
  start: 3050, passiv: 2.5,
  kopf: 19, brenn: 17, fahrzeug: 140,       // je abgesetztem Soldaten, Aufschlag am Brennpunkt, je Fahrzeug
  weit: 260,                                // so weit muss der Absetzpunkt vom Einladen entfernt sein
  treffer: 1, heli: .38, trupp: .25, posten: 80, fob: 120, retten: [95, 60, 35]   // Anteil am Wert je Abschuss; Anteil für Abschüsse abgesetzter Trupps
};
HK.DIFF = [
  { id: 0, name: 'Leicht', inc: .5, kraft: .74, think: 8, sloppy: .8, max: 4 },
  { id: 1, name: 'Mittel', inc: .82, kraft: .95, think: 3.6, sloppy: .3, max: 5 },
  { id: 2, name: 'Schwer', inc: 1.3, kraft: 1.16, think: 1.4, sloppy: .04, max: 6 }
];
HK.MAPS = {
  tal: { name: 'Flusstal', txt: 'Bewaldete Höhenzüge, Felder, ein Fluss quer durchs Tal' },
  stadt: { name: 'Wüstenstadt', th: 'wueste', stadt: 1, txt: 'Hochhäuser mitten in der Wüste, auf den Dächern mit H kannst du landen' },
  wueste: { name: 'Wadi', txt: 'Tafelberge und offene Wüste, wenig Deckung' },
  winter: { name: 'Winterpass', txt: 'Hohe verschneite Rücken, dichter Nadelwald' }
};
// Verwundete: Rot, Gelb, Grün. Sekunden, bis Hilfe zu spät kommt, Tempo zum Hubschrauber, Farbe
HK.TRIAGE = [{ n: 'Rot', s: 270, v: 1.5, c: '#d9311b', w: 3 }, { n: 'Gelb', s: 440, v: 1.7, c: '#e0a000', w: 4 }, { n: 'Grün', s: 720, v: 2.4, c: '#1d7a3e', w: 4 }];
// Zone: Radius, Hot Zone, Sekunden je Wertung. Kräfte je Seite
HK.ZONE = { r: 135, hot: 40, tick: 7, wander: 110 };
HK.KRAFT = { inf: 46, veh: 4, camp: 22, spawn: 2.6, vt: 75, depot: 60 };
HK.FOBMAX = 2;
// Dächer: Diese Leute bleiben oben und schießen weiter, die anderen laufen durchs Treppenhaus auf die Straße
HK.DACH = { bleibt: { sniper: 1, at: 1, aa: 1, mg: 1 }, max: 10, weit: 1.25 };
if (typeof module !== 'undefined') module.exports = HK;
