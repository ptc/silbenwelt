# AGENTS.md – Silbenwelt

Browser-Lernspiel (PWA) für Kinder ab ~6: Silben legen (`index.html`) und kleines
1×1 (`1x1.html`). Deutsch/englisch, komplett lokal (kein Backend, keine Datenübertragung),
offline-fähig, installierbar. Plain HTML/CSS/JS — **kein Build, kein Framework, keine Abhängigkeiten**.

## Repo-Layout

| Pfad | Bedeutung |
|---|---|
| `index.html` | **Startseite/Einstiegspunkt**: Spielauswahl als große Kacheln, Footer mit Links (GitHub + ptch.de). Genau ein Inline-`<script>` plus `shared.js` |
| `silben.html` | Silben-Modul (früher index.html), Inline-`<script>` plus `shared.js` + `spiele.js` |
| `1x1.html` | 1×1-Modul (gleicher Aufbau wie silben.html) |
| `1plus1.html` | 1+1-Modul (Addition; Hilfe: zwei Züge mit je einem Waggon) |
| `subtraktion.html` | Subtraktions-Modul (Fahrstuhl im Haus, Etagen 5 bis −3, animierte Fahrt; Plan: `docs/subtraktion-plan.md`) |
| `shared.js` | Gemeinsame Basis aller Module: Sprache, TTS (`sprich`), Zahlenwörter 1–100 (`zahlWort`), Sterne/Konfetti (`sternGewinnen`, `renderSterne`, `initSterneReset`), UI-Basis (`UI`) |
| `spiele.js` | Spielauswahl: rendert die Leiste `#spiele` (unten, fest) auf den Spielseiten — inkl. 🏠-Button zurück zur Startseite (`index.html`); Navigation + aktiv-Markierung am Dateinamen; in jede Spielseite nach `shared.js` einbinden und in `render()` `renderSpiele()` aufrufen |
| `words.de.json` / `words.en.json` | Wortlisten, **kompakt: ein Wort pro Zeile**. Parität Pflicht: gleiche Emojis, gleiche Reihenfolge |
| `manifest.webmanifest`, `icons/` | PWA-Metadaten und Icons |
| `sw.js` | Service Worker, cache-first. ASSETS-Liste + Cache-Version (`silbenwelt-vN`) |
| `tools/` | Dev-Skripte (Checker/Fixer/Icon-Generator). **Wird nicht deployt** (SFTP-ignore) |
| `docs/` | Pläne (`implementierungsplan.md`, `1x1-plan.md`) |
| `.vscode/sftp.json` | **Nur lokal, gitignored, enthält Zugangsdaten — niemals committen** (per `git filter-repo` aus der History entfernt) |

## Code-Konventionen

- **localStorage-Keys:** `silbenwelt-sprache` (de/en, von allen Modulen geteilt), `silbenwelt-modus`, `silbenwelt-nur2`, `silbenwelt-gami`, `silbenwelt-trennung`, `silbenwelt-sterne`, `silbenwelt-heute`; 1×1: `1x1-stufe`, `1x1-zug`.
- **Mehrsprachigkeit:** UI-Texte pro Seite in `UIP = { de: {...}, en: {...} }`; TTS über `sprich()` (Text kleinschreiben, `lang` de-DE/en-US je nach Sprache). Neue Texte immer **de + en** pflegen.
- **Wortlisten:** `syl` = orthografisch korrekte Trennung (Rechtschreibung), optionales `syl2` = lautgetreue Variante. Beim Erweitern **beide Dateien** (de+en) an derselben Stelle ändern, Format kompakt halten, dann `tools/check_syl.py` laufen lassen (prüft Orthografie via pyphen/de_DE + de/en-Parität + Silben-Join).
- **`file://` muss funktionieren:** Wortlisten per `fetch` mit eingebautem Fallback (Mini-Liste pro Sprache). Das 1×1 braucht kein JSON.
- **PWA/Service Worker:** Bei jedem Deploy Cache-Version in `sw.js` erhöhen (`silbenwelt-vN`) und neue Dateien in `ASSETS` eintragen, sonst hängen alte Caches. **Version bumpen an drei Stellen mit derselben Nummer N:** `CACHE` in `sw.js`, `VERSION` in `shared.js` und die `?v=N`-Querystrings in allen HTML-Dateien (Scripts, Manifest, Icons). Seiten registrieren den SW als `./sw.js?v=VERSION`; `sw.js` matcht mit `ignoreSearch`, damit die Query den SW-Cache nicht sprengt.
- **Kein Dark Patterns:** keine Timer, keine Streak-Druck, keine Bestrafung; Gamification (Sterne/Konfetti) ist abschaltbar und per Long-Press auf die Sternleiste zurücksetzbar.
- **UI-Stil:** Oben `#einstellungen` (Sprache, Modus, Sterne …), **unten** die feste Spielauswahl-Leiste `#spiele` (eigene Pills, aktuelles Spiel `.aktiv`, Logik in `spiele.js`). Pills responsiv mit `clamp()`, Kacheln mit `border-bottom`-3D-Effekt, falsche Eingabe schüttelt (`shake`), Slots zeigen Lösungen erst nach dem Einsetzen. `body` hat unten Padding, damit die feste Leiste nichts verdeckt.
- **Neues Modul:** eigene HTML-Seite nach Muster `docs/1x1-plan.md` — `shared.js` + `spiele.js` einbinden, Seite in `sw.js` ASSETS + Cache bumpen, in `spiele.js` (`SPIELE`) und auf der Startseite (`index.html`, `AUSWAHL`) eintragen.

## Vorgaben
- das Spiel soll immer Reponsive sein und als PWA funktionieren. 
- Bedenke die bereits vorhande Mehrsprachigkeit (aktuell de und en)
- 

## Deploy

- Live: `https://0x4e.de/silbenwelt/`. Deploy läuft **über die VS-Code-Extension „SFTP" (Natizyskunk)** via `.vscode/sftp.json` (`uploadOnSave` + Watcher `autoUpload`), `remotePath: httpdocs/0x4e.de/silbenwelt`. Direkter SFTP-Zugriff aus Agent-Sandboxes ist blockiert — Deploy macht das VS Code des Users.
- `ignore` in `sftp.json` braucht `**/`-Präfixe (`**/.git/**`, `**/.vscode/**`, `**/tools/**`), sonst matchen die Globs nicht und es landet alles auf dem Server. `autoDelete` ist an — remote-only Dateien (z. B. alte `woerter.json`) werden entfernt.
- Nach dem Upload am Gerät **zweimal neu laden**, damit der neue Service Worker greift und den alten Cache verwirft.

## Git

- Branch `main`, Remote `origin` (github.com/ptc/silbenwelt, public). Push nur auf ausdrückliche Anweisung.
- Commit-Messages **kurz und deutsch**, **kein** „Generated by Mistral Vibe"-Footer (siehe `~/.vibe/AGENTS.md`).
- Nach History-Rewrites Force-Push nur mit `--force-with-lease` und nach `git fetch`.

## Validierung vor dem Commit

```bash
node --check shared.js sw.js                      # Syntax
# Inline-Skripte: <script> aus der HTML extrahieren und node --check
PYTHONPATH=$(echo /tmp/pyphen-venv/lib/python*/site-packages) \
  python3 -c "exec(open('tools/check_syl.py').read())"   # Orthografie + Parität + Joins
python3 -c "import json; json.load(open('words.de.json')); json.load(open('words.en.json'))"
```

Smoke-Tests ohne Browser: `shared.js` + Inline-Skript concateniert in `node` mit gestubbtem DOM (`document`/`localStorage`/`fetch`) ausführen — fängt doppelte Deklarationen zwischen `shared.js` und Seiten auf und prüft Render/Handler.
