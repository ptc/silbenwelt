# Plan: neues Spielmodul „Subtraktion“ (`subtraktion.html`)

Fahrstuhl-Spiel im Haus: 5 Obergeschosse + Erdgeschoss + 3 Keller = Etagen
**5 … 0 … -3** (9 Ebenen). Eine Figur steht auf einer Etage, die Ziel-Etage
blinkt. Das Kind tippt auf dem Zahlenfeld, wie viele Etagen zu fahren sind.

## Spielablauf

- Aufgabe als Gleichung mit Lücke: **Runterfahrt** als Subtraktion `3 - _ = 0`,
  **Hochfahrt** als Addition mit negativer Startzahl `-1 + _ = 2`
  (RICHTUNG bestimmt das Rechenzeichen, Etagen sind durchnummeriert).
- Eingabe wie in 1×1/1+1: Onscreen-Tastatur 0–9, ⌫ (rot), ✓ (grün), eigenes
  Eingabefeld; max. 2 Stellen (max. Fahrtweite ist 8).
- **Richtig (✓):** Figur läuft in den Fahrstuhl, der fährt etagenweise hoch/runter
  (jede Etage einzeln, ~250 ms), Figur steigt in der blinkenden Ziel-Etage aus.
  Dann Stern + Konfetti + TTS (Ergebnis + Lob), nächste Aufgabe.
- **Falsch:** Eingabefeld schüttelt, Eingabe bleibt zum Korrigieren stehen.
- Tippen auf die Aufgabe liest sie vor.

## Haus-Visualisierung (CSS/DOM, keine Bilder)

- Links das Haus: 9 Etagen-Zeilen (Etage 5 oben bis -3 unten), jede mit
  Etagen-Nummer; Ziel-Etage blinkt (CSS-Puls, Klasse `.ziel`).
- Rechts der Fahrstuhlschacht: Wagen (🛗 oder CSS-Box) und Figur (🧍) absolut
  positioniert; Position über Etage: `top = (5 - etage) * etagenHoehe`.
- Animation per CSS-`transition` auf `top`/`left`, etagenweise mit setTimeout-Kette:
  1. Figur → in den Wagen (horizontal), 2. Wagen+Figur fahren jede Etage einzeln,
  3. Figur → raus auf die Ziel-Etage.

## Adaptive Schwierigkeit (wie 1×1/1+1)

- `subtraktion-stufe` = maximale Fahrtweite (1..8), Start **2**, persistiert.
- 3 richtige in Folge → Stufe +1; 2 falsche in Folge → Stufe −1 (min 1).
- Aufgabe: Start `a` ∈ [-3, 5], Weite `d` ∈ [1, stufe], Richtung zufällig,
  Ziel `b = a ∓ d` nur wenn b ∈ [-3, 5]; nie dieselbe Aufgabe zweimal direkt.

## TTS

- `zahlWort()` in `shared.js` muss **negative Zahlen** können („minus eins“ /
  „minus one“) — sonst undefined. Änderung: Vorzeichen in `zahlWort()` abfangen.
- Aufgabe vorlesen: z. B. „drei minus null“ / „minus one plus two“ (Rechenzeichen
  je nach Richtung); Ergebnis: „drei!“ + Lob.

## Dateien

| Datei | Änderung |
|---|---|
| `subtraktion.html` | neu, gleicher PWA-Shell; `shared.js` + `spiele.js`, `renderSpiele()` in `render()` |
| `spiele.js` | `SPIELE` += `{ id: "sub", href: "./subtraktion.html", label: "➖" }`; `aktuellesSpiel()` erkennt `subtraktion.html` |
| `index.html` | Hub: `AUSWAHL` += `{ symbol: "➖", href: "./subtraktion.html" }` + `UIP.games`-Eintrag (de „Minus“ / „Etagen fahren“, en „Subtraction“ / „Elevator ride“) |
| `shared.js` | `zahlWort()` mit Vorzeichen |
| `sw.js` | ASSETS += `./subtraktion.html`, Cache-Version +1, `VERSION` in `shared.js` und `?v=` in allen HTML synchron bumpen |
| `README.md`, `AGENTS.md` | Modul aufnehmen |
| `docs/subtraktion-plan.md` | dieser Plan |

## Layout

- Oben `#topbar`/`#einstellungen` (Sprache, LevelInfo „Stufe x / 8“), unten feste
  `#spiele`-Leiste, dazwischen: Aufgabe + Eingabefeld, Haus mit Schacht, Tastatur.
- Portrait: Spalte (kompakte Etagenhöhen via clamp/vh); Landscape: Haus links,
  Steuerung rechts (Media-Query wie bei den anderen Modulen).

## Mehrsprachigkeit

- `UIP = { de: { titel: "Subtraktion", stufe: "Stufe", minus: " minus ", plus: " plus ", lob: "Super!" }, en: { titel: "Subtraction", … } }` in `subtraktion.html`; sprachautomatig über `silbenwelt-sprache`.

## Validierung

- `node --check`, CSS-Klammern, Smoke-Test mit gestubbtem DOM: Etagen 5..-3
  gerendert, Ziel blinkt, Aufgabe „3 - _ = 0“ bei a=3,b=0 bzw. „-1 + _ = 2“ bei
  a=-1,b=2, richtige Antwort → Animation + Stern + stufe hoch nach 3 richtigen,
  falsche → Shake, EN-Wechsel, Navigation in `spiele.js`/Hub.
- Manuell: 10×10-analog — weiteste Fahrt (5 → -3 = 8) animiert sauber.

## Offene Entscheidungen (Default)

1. Rechenzeichen richtungsabhängig (runter = minus, hoch = plus) — so wie im
   Beispiel des Benutzers; keine negativen Ergebnisse.
2. Haus immer sichtbar (keine extra Hilfe nötig); Stufe = max. Fahrtweite.
3. Figur 🧍, Wagen 🛗; Animation etagenweise (jede Etage ~250 ms).

---

# Zusatz-Features (geplant, noch nicht implementiert)

## 1. Advanced-Modus per Button

- Neuer Button in `#einstellungen` (neben Sprache/Sterne):
  de „Modus: einfach“ / „Modus: fortgeschritten“, en „Mode: easy“ / „Mode: advanced".
  Persistiert in `localStorage` unter `subtraktion-modus` (`einfach` = Default).
- **Einfach** = bisher: Aufgabe `a − _ = b` bzw. `a + _ = b`, nur die Distanz eingeben.
- **Fortgeschritten**: Aufgabe zeigt Start und Ziel, z. B. `3 [ ] [ ] 5`
  (Ziel-Etage blinkt wie gehabt). Das Kind muss **beides** selbst bestimmen:
  das Rechenzeichen (`−` bei Fahrt nach unten, `+` bei Fahrt nach oben) **und**
  die Distanz `|a − b|`.
  - Tastenfeld wird um zwei Tasten `−` und `+` ergänzt (eigene Farben, z. B. blau),
    die in ein eigenes Zeichen-Feld gehen; Ziffern landen im Zahlen-Feld.
  - Anzeige in der Aufgabe inline: `a [±] [zahl] = b` (zwei Eingabe-Spans).
  - `enter()` prüft erst das Zeichen, dann die Zahl; beides muss stimmen.
  - Falsches Zeichen oder falsche Zahl → Fehlfahrt (siehe unten).
- Stufe (max. Distanz) gilt in beiden Modi gleich.

## 2. Fehlfahrt-Animation bei falscher Eingabe

- Falsche Zahl `d'` (Distanz ist immer einstellig, 0–9; `0` wird nicht akzeptiert):
  - Figur steigt in den Fahrstuhl, fährt etagenweise (wie `fahre()`, gleiches Tempo)
    in Richtung der Aufgabe um `d'` Etagen: Ziel `a ± d'`.
  - **Etage existiert** (`-3 ≤ a ± d' ≤ 5`): Figur steigt aus, „sucht" kurz
    (läuft hin und her: `left` 40% → 15% → 40%, je ~300 ms), steigt wieder ein,
    Fahrstuhl fährt zurück zu `a`, Figur steigt aus. Danach bleibt die Eingabe
    zum Korrigieren stehen (Verhalten wie bisher: Shake, `falschStreak`, Stufe runter).
  - **Etage existiert nicht**: Fahrstuhl blinkt kurz rot (3× ~250 ms, Wagen
    `background` #ef4444 ↔ normal), Figur bleibt im Wagen, Fahrstuhl fährt
    zurück zu `a`, Figur steigt aus. Ebenfalls Eingabe bleibt zur Korrektur.
- Im Advanced-Modus gilt dasselbe; ein falsches Zeichen bedeutet Fahrt in die
  entgegengesetzte Richtung (analoge Fehlfahrt).
- Umsetzung: `fahre()` zu `fahreZu(ziel, {aussteigen, suchen})` verallgemeinern;
  neue Funktion `fehlFahrt(richtung, distanz)`; CSS-Klasse `.fahrstuhl.fehler`
  mit `@keyframes rotBlink`; Suchen als kleine `left`-Animation der Figur.
- Danach: keine neue Aufgabe — erst bei richtiger Eingabe wie gehabt
  (grün, Stern, Fahrt zur Ziel-Etage, Geschenk einsammeln, nächste Aufgabe
  startet vom letzten Standort).

## Validierung (neu)

- Smoke-Test: Advanced-Modus an → Aufgabe hat zwei Eingabefelder, Zeichen falsch
  → Fehlfahrt in Gegenrichtung, Zahl falsch → Fehlfahrt in richtige Richtung,
  Etage außerhalb → `.fehler` blinkt, Figur steigt aus und zurück; danach Eingabe
  noch da, nächster richtiger Versuch → normaler Ablauf.
- `node --check`, Version bumpen (CACHE + `VERSION` + `?v=`).

## Status: implementiert vs. offen

| Feature | Status | Bemerkung |
|---|---|---|
| Haus mit 9 Etagen (5 OG … EG … 3 Keller) | implementiert | Etagen 5 bis −3, Nummer links an der Wand (rechtsbündig) |
| Ziel-Etage blinkt | implementiert | weiches Blinken, 1.2 s |
| Aufgabe `a − _ = b` / `a + _ = b` mit inline-Eingabefeld | implementiert | Feld sitzt direkt an der `_`-Stelle |
| Figur fährt etagenweise, steigt ein/aus | implementiert | ~0.48 s pro Etage |
| Geschenk in Ziel-Etage, wird nach Aussteigen eingesammelt | implementiert | Figur trägt danach kurz 🧍🎁 |
| Nächste Aufgabe startet vom letzten Standort | implementiert | |
| Stufe = max. Fahrtweite (1–8, Start 2), adaptiv | implementiert | 3 richtige → hoch, 2 falsche → runter, in `subtraktion-stufe` |
| Falsche Eingabe: Shake, Eingabe bleibt zur Korrektur | implementiert | |
| Sterne/Gamification-Button (an/aus) | implementiert | `silbenwelt-gami`, systemweit wie Silbenspiel |
| Deutsch/Englisch per Button | implementiert | TTS de-DE/en-US |
| Haus-Optik: Dach, schmal, Umgebung (EG Wiese + Bäume, Keller Erde) | implementiert | außerhalb des Gebäudes |
| Spieleleiste mit „1-1", Kachel auf Startseite | implementiert | `spiele.js`, `index.html` |
| Advanced-Modus: Zeichen (−/+) + Distanz selbst wählen | implementiert (v33) | Button „Modus“, Key subtaktion-modus in localStorage |
| Fehlfahrt bei falscher Zahl: falsche Etage, suchen, zurückfahren | implementiert (v33) | inkl. Rot-Blinken, wenn Etage nicht existiert |
| Point-and-Click: Figur läuft per Klick innerhalb ihrer Etage | implementiert (v33) | Klick in andere Etagen tabu |

## 3. Point-and-Click: Figur in der Etage herumlaufen lassen

- Klick/Tap auf eine Stelle **innerhalb der aktuellen Etage** (wo die Figur gerade
  steht) lässt die Figur dorthin laufen (horizontale Bewegung, ~0.3 s, Ease).
- **Andere Etagen sind tabu**: Klick auf eine andere Etage ändert nichts
  (ggf. kurzer Shake der Figur oder gar keine Reaktion — noch offen, Default: keine Reaktion).
- Umsetzung: `hausEl.onclick` mit `event.target.closest(".etage")`; wenn
  `dataset.f === a` (aktuelle Etage), setze `figurEl.style.left` auf die
  Klick-X-Position relativ zum Haus (clamp innerhalb der Etagenbreite).
  Figur bleibt bei `left` bis zum nächsten `render()` (das setzt `left: 40%` zurück).
- Während einer Fahrt (`gesperrt`) keine Klick-Bewegung.
- Gilt in beiden Modi (einfach/fortgeschritten); kollidiert nicht mit der
  Fahrstuhl-Animation, da die Figur dann im Wagen ist (`left` = Schacht).
