# Plan: neues Spielmodul „Kleines 1×1"

Malaufgaben von 1×1 bis max. 10×10, adaptive Schwierigkeit, Onscreen-Tastatur
im Kachel-Stil, Zug-Hilfe als Visualisierung, deutsch/englisch wie Silbenwelt.

## Dateien

| Datei | Änderung |
|---|---|
| `1x1.html` | neu: eigene Seite mit gleichem PWA-Shell (Meta, Manifest, SW-Registrierung) |
| `shared.js` | neu: Sprache (`silbenwelt-sprache`), `sprich()` (de-DE/en-US), Zahlenwörter de/en 1–100, Konfetti, Sterne, UI-Strings |
| `index.html` | Button „1×1" in der Einstellungsleiste → `./1x1.html`; `sprich`/Konfetti/Sterne/UI auf `shared.js` umgestellt |
| `sw.js` | ASSETS += `./1x1.html`, `./shared.js`; Cache-Version `silbenwelt-v3` |
| `docs/1x1-plan.md` | dieser Plan |

Kein JSON nötig — das Modul braucht keine Wortliste, daher läuft es auch per
`file://` ohne Fallback.

## Ablauf / UI

- Einstellungsleiste wie in Silbenwelt: Sprach-Button (DE → EN), Zurück-Button
  „🧩 Silben" → `./index.html`, Zug-Hilfe-Button „🚂" (an/aus, persistiert in
  `1x1-zug`, default an), LevelInfo „Stufe 3 / 10".
- Mitte: Aufgabe groß `3 × 5 =` und darunter ein Eingabefeld im Slot-Look mit den
  getippten Ziffern (max. 3 Stellen, weil 10×10 = 100).
- Zug-Hilfe: Lok 🚂 + **a Waggons à b Kringel** (reine CSS-Boxen/Kreise, keine
  Bilder). 3 × 5 = 3 Waggons mit je 5 Kringeln. Waggons brechen bei schmalem
  Bildschirm um.
- Tastatur unten im Kachel-Stil (amber wie die Silben-Kacheln), 4 Spalten:

```
1  2  3  ⌫   (⌫ rot)
4  5  6
7  8  9
0     ✓      (✓ grün)
```

- Richtig: Eingabefeld wird grün, Konfetti, TTS spricht Ergebnis + Lob
  („fünfzehn! Super!“ / „fifteen! Great!“), dann nächste Aufgabe.
- Falsch: Eingabefeld schüttelt (Shake wie in Silbenwelt), Ziffern bleiben stehen
  zum Korrigieren per ⌫ — keine Bestrafung.
- TTS: Aufgabe wird beim Erscheinen vorgelesen („drei mal fünf“ / „three times
  five“); Tippen auf die Aufgabe liest sie erneut.

## Adaptive Schwierigkeit

- localStorage `1x1-stufe` = maximaler Faktor, Start **3**, min **2**, max **10**.
- `1x1-streak`: 3 richtige in Folge → Stufe +1; 2 falsche in Folge → Stufe −1.
- Aufgabe: a, b ∈ 1..stufe, zufällig; nie dieselbe Aufgabe wie zuletzt (auch
  nicht vertauscht a/b).

## Zahlenwörter (für TTS)

- de 1–100: 1–12 Sonderfälle, 13–19 „…zehn“, 20/30/…/90 „…zig“, sonst
  „einundzwanzig“-Form; 100 = „hundert“.
- en 1–100: 1–19 Sonderfälle, 20/30/…/90 „…ty“, sonst „twenty-one“-Form.
- Je ~15 Zeilen als Lookup-Funktion in `shared.js`.

## Mehrsprachigkeit

- Gleicher localStorage-Key `silbenwelt-sprache` — Sprachwahl aus Silbenwelt
  übernimmt; eigener Sprach-Button auch in `1x1.html`.
- UI-Strings zentral in `shared.js`: DE „Kleines 1×1“, „Stufe“, EN „Times tables“,
  „Level“ usw. ⌫/✓ bleiben sprachneutrale Symbole.

## Gamification

Sterne werden **geteilt**: `shared.js` liest/schreibt dieselben Keys
(`silbenwelt-sterne`, `silbenwelt-heute`) inkl. Long-Press-Reset — ein
Belohnungskonto für beide Module.

## Validierung

- `node --check` für `shared.js` und das Inline-Skript aus `1x1.html`.
- Manuelle Checkliste: Stufe steigt nach 3 richtigen / fällt nach 2 falschen;
  10×10 = 100 (3 Stellen) geht ein; Zug zeigt a Waggons à b Kringel; TTS de/en;
  Sprachwechsel; `file://`-Start; SW-Cache v3 lädt beide Seiten offline.

## Getroffene Entscheidungen (Default, leicht änderbar)

1. Eigene Seite `1x1.html` statt In-App-Umschalter — sauberer, eigener SW-Cache-Eintrag.
2. Sterne-System wird mit Silbenwelt geteilt.
3. Zug-Hilfe default **an**, per 🚂-Button umschaltbar.
4. Start-Stufe 3 (Reihen 1–3), Obergrenze 10.
5. Falsche Eingabe bleibt zur Korrektur stehen (⌫), kein Auto-Clear.
