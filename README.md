# Silbenwelt

Browserbasierte Lernspiele (PWA) für Kinder ab etwa 6 Jahren — komplett lokal, ohne Server und ohne Internet spielbar, auf Deutsch und Englisch:

- **Silben** (`silben.html`): Das Kind baut aus Silben-Kacheln das Wort zusammen, das zum angezeigten Bild passt.
- **1×1** (`1x1.html`): Malaufgaben, adaptiv von kleinen Zahlen bis 10×10.
- **1+1** (`1plus1.html`): Additionsaufgaben, adaptiv bis 10+10.
- **Subtraktion** (`subtraktion.html`, Plan in `docs/subtraktion-plan.md`): Fahrstuhl im Haus (5 OG + EG + 3 Keller, Etagen 5 bis −3). Ziel-Etage blinkt, Aufgabe als Gleichung mit Lücke (`3 - _ = 0` runter, `-1 + _ = 2` hoch); bei richtiger Antwort fährt die Figur animiert etagenweise mit dem Fahrstuhl. Stufe = max. Fahrtweite (Start 2, max 8), adaptiv wie bei den Rechen-Modulen.

## Starten

`index.html` im Browser öffnen (Doppelklick) — oder live spielen unter **[https://0x4e.de/silbenwelt/](https://0x4e.de/silbenwelt/)**. Das ist die Startseite mit der Spielauswahl. Keine Installation nötig; als PWA installierbar und offline spielbar.

Zwischen den Spielen wechselt man auf der Startseite über die großen Kacheln oder auf den Spielseiten über die feste Auswahlleiste unten (`spiele.js`).

## Silben — so wird gespielt

1. Oben erscheint ein Bild. Ein Tipp auf das Bild liest das ganze Wort vor.
2. Darunter stehen leere Silben-Kästchen.
3. Erster Tipp auf eine Silben-Kachel: die Silbe wird vorgelesen, mehr passiert nicht — das Kind kann erst hören und überlegen.
4. Zweiter Tipp auf dieselbe Kachel (innerhalb einer Sekunde) oder die Kachel auf das nächste Kästchen ziehen: die Silbe wird eingesetzt.
5. Passt die Silbe nicht, wackelt die Kachel kurz. Keine Bestrafung, kein Zeitdruck.
6. Ist das Wort vollständig, wird es vorgelesen, und das nächste zufällige Wort erscheint.

## 1×1 und 1+1 — so wird gespielt

1. Es erscheint eine Aufgabe, z. B. `3 × 5 =` oder `3 + 5 =`, und wird vorgelesen („drei mal fünf“ / „three times five“).
2. Die Lösung wird über die Onscreen-Tastatur im Kachel-Stil eingetippt: Ziffern 0–9, ⌫ (rot) löscht, ✓ (grün) gibt ab.
3. Richtig: grünes Feld, Stern, Konfetti, das Ergebnis wird vorgelesen. Falsch: das Feld wackelt, die Eingabe bleibt zum Korrigieren stehen.
4. **Zug-Hilfe** (per Button an/aus): Mal zeigt `a` Waggons mit je `b` Kringeln, Plus zeigt zwei Züge mit je einem Waggon (a bzw. b Kringel) — z. B. `3 × 5` = 🚂[●●●] 🚂[●●●] 🚂[●●●].
5. Die **Stufe** (maximale Zahl, Start 3, max 10) passt sich an: 3 richtige in Folge → Stufe hoch, 2 falsche in Folge → Stufe runter. Sie wird gespeichert (`1x1-stufe` / `1plus1-stufe`).

## Einstellungen

- **Sprache (DE → EN):** Alle Texte, Wortlisten und die Sprachausgabe (de-DE / en-US) schalten mit um. Wird im Browser gespeichert und von allen Spielen geteilt.
- **ABC / Abc** (nur Silben): Großbuchstaben (Standard für Anfänger) oder normale Schreibweise.
- **nur 2 Buchstaben** (nur Silben): nur Wörter, deren Silben alle genau 2 Buchstaben haben.
- **Trennung: orthografisch / lautgetreu** (nur Silben, nur Deutsch): zwei Silben-Varianten pro Wort (`syl` = Rechtschreibung, `syl2` = lautgetreu).
- **Sterne an/aus** (nur Silben-Seite): Gamification komplett abschaltbar; Long-Press auf die Sternleiste setzt die Sterne zurück (Eltern-Kontrolle). Die Sterne werden von allen Spielen geteilt.

## Wortlisten

Die Wörter liegen in `words.de.json` und `words.en.json` (kompakt: ein Wort pro Zeile) und können frei erweitert werden: pro Eintrag Bild (Emoji), Wort und Silben. Beide Dateien müssen dieselben Emojis in derselben Reihenfolge haben; `tools/check_syl.py` prüft das plus die Duden-Konformheit der Silbentrennung (pyphen de_DE). Die Wörter kommen in zufälliger Reihenfolge, nie zweimal hintereinander dasselbe.

## Pädagogischer Hintergrund

- Schrittweiser Aufbau nach dem Silbenansatz: Buchstaben-Laut-Zuordnung und Silbenaufbau statt reinem Buchstabier-Drill.
- Die Wörter sind überwiegend lauttreu (Banane, Tomate, Igel), einige schwierigere (Schmetterling, Pizza) sind bewusst für Fortgeschrittene enthalten.
- Jede getippte Silbe wird sofort akustisch bestätigt, damit das Kind seine Dekodierung selbst prüfen kann.
- Fehler haben keine Konsequenz; Motivation entsteht durch das sofortige Erfolgserlebnis. Keine Timer, keine Streaks als Druck, keine Bestrafung.
- Die Zug-Hilfe macht Multiplikation und Addition anschaulich (Anzahlen als Kringel in Waggons).

## Technische Hinweise

- Reines HTML/CSS/JS, kein Build, keine Abhängigkeiten. Gemeinsame Basis in `shared.js` (Sprache, TTS, Zahlenwörter, Sterne), Spielauswahl in `spiele.js`.
- PWA: `manifest.webmanifest` + Service Worker (`sw.js`, cache-first). Funktioniert offline; `file://` (Doppelklick) geht dank Fallback-Wortlisten ebenfalls. Beim Deploy Version bumpen: `sw.js` (Cache `silbenwelt-vN`), `VERSION` in `shared.js` und `?v=N` in den HTML-Dateien (gleiche Nummer N).
- Sprachausgabe über die Browser-Stimme (Web Speech API, de-DE / en-US); Qualität hängt vom Gerät ab.
- Alle Daten liegen lokal im Browser (localStorage); es werden keine Daten versendet.
- Deploy via VS Code SFTP (siehe `AGENTS.md`); `tools/` und `.vscode/` werden nicht hochgeladen.
