# Kufengeneral

Hubschrauber-Autobattler fürs Handy, Ableger von Heiße Kufen. Du bist nur der Air General: Du zeichnest auf der Lagekarte die Flugwege, alles andere entscheidet die KI. Drei Seiten kämpfen auf 2,3 km Durchmesser um eine Zone mit wandernder Hot Zone.

## Spielprinzip
- **Weg zeichnen:** Finger auf den Hubschrauber, Linie ziehen. Am Ende und an jedem Punkt der Linie legst du fest, was passiert: Absetzen, Angriff, Aufnehmen, Kreisen, Versorgen.
- **Mehrere Halte:** Vom letzten Punkt weiterziehen oder die Karte antippen („Danach“). So entsteht eine Kette, zum Beispiel absetzen, woanders zwei Minuten kreisen, dann ins Lager. Die Kette steht unten als Leiste, jeder Halt lässt sich antippen und ändern. „Weiter“ überspringt den Rest eines Kreises oder Angriffs.
- **Umplanen:** Linie anfassen und neu ziehen, auch mitten im Flug. Antippen setzt einen weiteren Punkt. „Stattdessen“ ersetzt den ganzen Auftrag.
- **Flugbild:** Aus der Zeichnung wird vorab eine komplette Flugbahn mit Tempo, Höhe und Schräglage gerechnet. Weite Kurven werden geglättet, eine enge Umkehr wird als J-Hook geflogen, ebenso ein hakenförmiges Ende vor der Landung.
- **Schleife:** Der Hubschrauber fliegt denselben Weg immer wieder.
- **Truppen** steigen im Lager zu. Was du absetzt, bestimmt, was dort passiert: Stoßtrupps nehmen Zone und Außenposten, Panzerjäger gehen auf Fahrzeuge und FOBs, Fliegerfäuste sperren den Luftraum, Scharfschützen halten Höhen, Pioniere bauen am Absetzpunkt eine FOB.
- **Bodentruppen** handeln selbstständig: Sie bauen bis zu zwei FOBs, erobern Außenposten, schützen eigene Stellungen, greifen gegnerische FOBs an und kämpfen um die Zone.
- **Flugabwehr:** Bekannte Stellungen sind rot schraffiert. Höhenrücken werfen Schatten, dahinter bist du sicher. Flugabwehrpanzer wechseln die Stellung.
- **Schäden:** Rumpf, Rotor, Triebwerk und Heckrotor werden einzeln getroffen. Lenkwaffen gehen meist ins Triebwerk. Schäden kosten Tempo, das Triebwerk raucht erst hell, dann schwarz, und es kann Feuer ausbrechen. Triebwerk aus: Notlandung, die Leute steigen aus. Heckrotor weg: Trudeln. Rotor bricht: Absturz. Schwerer Volltreffer: Explosion in der Luft. Am Platz wird repariert.
- **Automatische Umkehr:** Nach dem Auftrag, bei leerer Munition und bei schwerem Schaden fliegt er von selbst zurück, bei Schaden zum nächsten Platz, auch an eine FOB. Ein neuer Befehl geht immer vor. In den Einstellungen lässt sich die Umkehr bei Schaden abschalten.
- **Täuschkörper:** Jede Maschine hat eine Ladung. Sie wirkt drei Sekunden gegen alles, was anfliegt.
- **Wartung:** Im Lager und an der FOB wird repariert, aufmunitioniert und nachgefüllt. Das dauert, erst danach startet er. „Sofort los“ bricht ab.
- **Ausbau:** Täuschkörper, Abgaskühler, Panzerung, Triebwerk und Munition je Maschine, eingebaut im Lager.
- **Bordschützen** an den Türen decken jeweils ihre Seite und schießen auch während des Absetzens.
- **Geld:** fürs Absetzen (am Brennpunkt mehr), für Abschüsse, ein Anteil für Abschüsse abgesetzter Trupps. Das passive Einkommen reicht etwa alle vier Minuten für einen Little Bird.
- **Sieg:** Wer die meisten Leute in der Zone hat, bekommt alle fünf Sekunden einen Punkt. In der Hot Zone zählt jeder doppelt.

## Bedienung
| | Handy | PC |
|---|---|---|
| Karte schieben, zoomen | ein Finger auf freier Fläche, zwei Finger | ziehen, Mausrad |
| Mitfliegen groß | Livebild antippen | F oder M |
| Abbrechen und heim | Taste „Zur Basis“ auf der Karte und im Mitflug | H |
| Pause | Taste auf der Karte und im Mitflug | Leertaste |
| Legende | Fragezeichen auf der Karte | L |
| Livebild oder Flottenleiste einklappen | Griff antippen, am Livebild auch ziehen | |
| Kamera wechseln | Taste im Livebild | C |
| Pause | Taste auf der Karte | Leertaste |
| Hubschrauber wählen | Karte unten | 1 bis 6 |

## Grafikstufen
„Auto“ wählt nach Gerät und nimmt bei zu wenig Bildern pro Sekunde selbst Auflösung und Aufwand zurück. „Sparsam“ läuft ohne Nachbearbeitung und Gras, „Schön“ ist für Handys gedacht, „Voll“ für den PC. Alle Texturen entstehen beim Laden aus Code.

Hubschrauber, Fahrzeuge, Stellungen und Soldaten gibt es je zweimal: eine einfache Fassung für die Ferne und eine ausgearbeitete, die nur im Umkreis der Kamera gezeichnet wird. Die Reichweite steht in `view.js` (`NAHV` Fahrzeuge, `NAHM` Soldaten, `NAHH` Hubschrauber, jeweils in Metern für die vier Grafikstufen). „Sparsam“ zeigt nur die einfachen Fassungen.

## Installieren
Läuft im Browser und lässt sich über „Zum Startbildschirm hinzufügen“ installieren, danach auch offline. Dafür muss GitHub Pages eingeschaltet sein (Settings → Pages → Branch `main`).

## Aufbau
Reines HTML und JavaScript ohne Build-Schritt.

| Datei | Inhalt |
|---|---|
| `data.js` | Seiten, Waffen, Einheiten, Ladungen (`HK.KIT`), Hubschrauber (`HK.A`), Geld (`HK.GELD`), Schwierigkeit |
| `welt.js` | Kartengenerator, Sichtlinien, Wegekosten der Bodentruppen |
| `sim.js` | Gefecht: Trupps, FOBs, Flugführung, Flugabwehr, gegnerische Generäle; läuft auch ohne Grafik |
| `models.js` | Baupläne der Hubschrauber, Lack, Rotoren, einfache Fassungen aller Modelle |
| `teile.js` | Baukasten für die Nahansicht (Räder, Ketten, Luken, Helme, Sandsäcke …) und das gemeinsame Material |
| `anbauten.js` | Hubschrauber nah: Cockpit mit Besatzung, Kabine, Türen, Antennen, Sensoren |
| `fuhrpark.js` | Fahrzeuge, Flugabwehr, FOB und Landeplatz nah |
| `truppe.js` | Soldaten nah, je Waffengattung eigene Ausrüstung |
| `grafik.js` | Bodentexturen, Gras, Bäume, Baustoffe, Nachbearbeitung (Ecken-Schatten, Leuchten, Farbstimmung) |
| `bauten.js` | Häuser, Lager, Wahrzeichen der Außenposten, Straßenrand; je eine Nah- und Fernfassung |
| `view.js` | Gelände, Truppen, Effekte, Kameraregie, Ton |
| `lage.js` | Lagekarte, Zeichnen der Wege |
| `ui.js` | Menü, Flotte, Einweisung, Spielschleife |
| `sw.js`, `manifest.webmanifest`, `lib/`, `icons/` | Offline-Betrieb, three.js und Schriften liegen bei |

Tests: `node test/ablauf.js` prüft alle Befehle des Spielers, `node test/gefechte.js 9` lässt Gefechte durchlaufen (optional Karte und Zahl der Seiten: `node test/gefechte.js 9 tal 2`).

Verwendet: [three.js](https://threejs.org) r159 (MIT), Schriften B612 und Saira Condensed (SIL Open Font License).

## Flugbahn

Gezeichnete Linien laufen durch `HK.linie(P, mpp)` in `sim.js`. `mpp` ist der Kartenmaßstab in Metern je Bildpunkt: Auf der ganzen Karte sind wenige Bildpunkte Fingerzittern schon 20 Meter. Die Linie wird deshalb als elastisches Band gerechnet (`band`), das nur wenige Bildpunkte vom Gezeichneten abweicht und dabei die Rollbewegung klein hält. Enge Umkehrungen bleiben als J-Hook stehen.

`M.hind` in `welt.js` enthält alle Hindernisse mit wahrer Oberkante (Häuser, Kirchtürme, Masten, Lagerbauten, Wahrzeichen). `M.dach` liefert die Höhe, die zu überfliegen ist, `M.platz` prüft einen Landeplatz auf Rotorfreiheit. Neue Bauten in `bauten.js` müssen dort eingetragen werden.

## Ruhiger Flug

Alle Kräfte bauen sich auf, statt sofort da zu sein. `HK.FLUG` in `data.js` stellt Reisetempo, größtes Steigen und Sinken ein. `hub` begrenzt den Ruck senkrecht, `plan` waagrecht, `shape` formt den Anflug.

## Karten

`HK.MAPS` nennt die Karten. `th` ist die Landschaft, `stadt: 1` setzt das Straßenraster mit Hochhäusern um die Zone. Dächer mit `dach` tragen Landeplätze. Zwei davon sind Außenposten, die nur Truppen auf dem Dach einnehmen können. Scharfschützen, MG, Panzerjäger und Fliegerfäuste bleiben oben, die anderen kommen über das Treppenhaus auf die Straße.

## Verwundete und MediVac

Eigene Soldaten können verwundet liegen bleiben, eingeteilt nach `HK.TRIAGE` in Rot, Gelb und Grün mit Restzeit. Ein Sanitäter in der Nähe verschafft Zeit. Jeder Hubschrauber mit Sitzen kann sie holen, an Bord des MediVac bleiben sie stabil.

## Aufträge

`auftrag.js` enthält sieben Arten mit je vier bis fünf Wendungen, im Gefecht nebenbei oder als Spielart „Einsätze“ (sechs nacheinander, bei drei Fehlschlägen ist Schluss). Eine neue Art ist ein Eintrag in `ARTEN` mit `start`, `tick` und bei Bedarf `ende`.

Prüfen: `node test/ablauf.js` und `node test/auftrag.js`.
