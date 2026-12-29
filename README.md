# Kufengeneral

Hubschrauber-Autobattler fürs Handy, Ableger von Heiße Kufen. Du bist nur der Air General: Du zeichnest auf der Lagekarte die Flugwege, alles andere entscheidet die KI. Drei Seiten kämpfen auf 2,3 km Durchmesser um eine Zone mit wandernder Hot Zone.

## Spielprinzip
- **Weg zeichnen:** Finger auf den Hubschrauber, Linie ziehen. Am Ende und an jedem Punkt der Linie legst du fest, was passiert: Absetzen, Angriff, Aufnehmen, Kreisen, Versorgen.
- **Umplanen:** Linie anfassen und neu ziehen, auch mitten im Flug. Antippen setzt einen weiteren Punkt. Kurzer Weg: Ziel antippen.
- **Schleife:** Der Hubschrauber fliegt denselben Weg immer wieder.
- **Truppen** steigen im Lager zu. Was du absetzt, bestimmt, was dort passiert: Stoßtrupps nehmen Zone und Außenposten, Panzerjäger gehen auf Fahrzeuge und FOBs, Fliegerfäuste sperren den Luftraum, Scharfschützen halten Höhen, Pioniere bauen am Absetzpunkt eine FOB.
- **Bodentruppen** handeln selbstständig: Sie bauen bis zu zwei FOBs, erobern Außenposten, schützen eigene Stellungen, greifen gegnerische FOBs an und kämpfen um die Zone.
- **Flugabwehr:** Bekannte Stellungen sind rot schraffiert. Höhenrücken werfen Schatten, dahinter bist du sicher. Flugabwehrpanzer wechseln die Stellung.
- **Schäden:** Rumpf, Rotor, Triebwerk und Heckrotor werden einzeln getroffen. Lenkwaffen gehen meist ins Triebwerk. Schäden kosten Tempo, das Triebwerk raucht erst hell, dann schwarz, und es kann Feuer ausbrechen. Triebwerk aus: Notlandung, die Leute steigen aus. Heckrotor weg: Trudeln. Rotor bricht: Absturz. Schwerer Volltreffer: Explosion in der Luft. Am Platz wird repariert.
- **Automatische Umkehr:** Nach dem Auftrag, bei leerer Munition und bei schwerem Schaden fliegt er von selbst zurück, bei Schaden zum nächsten Platz, auch an eine FOB. Ein neuer Befehl geht immer vor. In den Einstellungen lässt sich die Umkehr bei Schaden abschalten.
- **Geld:** fürs Absetzen (am Brennpunkt mehr), für Abschüsse, ein Anteil für Abschüsse abgesetzter Trupps. Das passive Einkommen reicht etwa alle vier Minuten für einen Little Bird.
- **Sieg:** Wer die meisten Leute in der Zone hat, bekommt alle fünf Sekunden einen Punkt. In der Hot Zone zählt jeder doppelt.

## Bedienung
| | Handy | PC |
|---|---|---|
| Karte schieben, zoomen | ein Finger auf freier Fläche, zwei Finger | ziehen, Mausrad |
| Mitfliegen groß | Livebild antippen | F oder M |
| Kamera wechseln | Taste im Livebild | C |
| Pause | Taste auf der Karte | Leertaste |
| Hubschrauber wählen | Karte unten | 1 bis 6 |

## Installieren
Läuft im Browser und lässt sich über „Zum Startbildschirm hinzufügen“ installieren, danach auch offline. Dafür muss GitHub Pages eingeschaltet sein (Settings → Pages → Branch `main`).

## Aufbau
Reines HTML und JavaScript ohne Build-Schritt.

| Datei | Inhalt |
|---|---|
| `data.js` | Seiten, Waffen, Einheiten, Ladungen (`HK.KIT`), Hubschrauber (`HK.A`), Geld (`HK.GELD`), Schwierigkeit |
| `welt.js` | Kartengenerator, Sichtlinien, Wegekosten der Bodentruppen |
| `sim.js` | Gefecht: Trupps, FOBs, Flugführung, Flugabwehr, gegnerische Generäle; läuft auch ohne Grafik |
| `models.js` | 3D-Modelle, unverändert aus Heiße Kufen |
| `view.js` | Gelände, Truppen, Effekte, Kameraregie, Ton |
| `lage.js` | Lagekarte, Zeichnen der Wege |
| `ui.js` | Menü, Flotte, Einweisung, Spielschleife |
| `sw.js`, `manifest.webmanifest`, `lib/`, `icons/` | Offline-Betrieb, three.js und Schriften liegen bei |

Tests: `node test/ablauf.js` prüft alle Befehle des Spielers, `node test/gefechte.js 9` lässt Gefechte durchlaufen (optional Karte und Zahl der Seiten: `node test/gefechte.js 9 tal 2`).

Verwendet: [three.js](https://threejs.org) r159 (MIT), Schriften B612 und Saira Condensed (SIL Open Font License).
