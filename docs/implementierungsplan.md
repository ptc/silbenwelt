# Implementierungsplan: Silbenwelt als PWA

Ziel: Silbenwelt läuft als installierbare App (PWA) auf iPhone und Android,
sieht auf allen Bildschirmgrößen gut aus und hat eine saubere Einstellungsleiste.
Alles lokal, ohne Dark Patterns, deploy via bestehender SFTP-Config
(`uploadOnSave` lädt neue Dateien automatisch nach `httpdocs/0x4e.de/silbenwelt/`).

Voraussetzung: Service Worker braucht HTTPS — `https://0x4e.de/silbenwelt/` muss
mit gültigem Zertifikat laufen (Hosting-Panel prüfen).

---

## 1. PWA-App

### 1.1 `manifest.webmanifest` (neu)
```json
{
  "name": "Silbenwelt",
  "short_name": "Silbenwelt",
  "description": "Lesespiel für Kinder: Wörter aus Silben-Kacheln legen.",
  "lang": "de",
  "start_url": "./index.html",
  "scope": "./",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#c7d2fe",
  "theme_color": "#bae6fd",
  "icons": [
    { "src": "icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "icon-512-maskable.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

### 1.2 `sw.js` (neu) — Service Worker
- Cache-first für `./`, `./index.html`, `./manifest.webmanifest`, alle Icons.
- Bei neuem Deploy: `activate`-Handler löscht alte Caches (versionsbasiert, z. B. `silbenwelt-v1` → `v2`).
- Netzwerk-Fallback: offline immer die gecachte Version.
- Registrierung in `index.html` ganz am Ende des `<script>`:
```js
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js"));
}
```

### 1.3 Meta-Tags in `index.html` `<head>`
```html
<link rel="manifest" href="./manifest.webmanifest" />
<meta name="theme-color" content="#bae6fd" />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="default" />
<meta name="apple-mobile-web-app-title" content="Silbenwelt" />
<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png" />
<link rel="icon" type="image/png" sizes="32x32" href="favicon-32.png" />
```

### 1.4 Test
- Chrome DevTools → Application → Manifest/Service Workers prüfen.
- Android: „Zum Startbildschirm hinzufügen", App startet ohne Browser-Chrome.
- iPhone (Safari): Teilen → „Zum Home-Bildschirm"; Icon und Name stimmen.
- Flugmodus-Test: App startet offline aus dem Cache.

---

## 2. Favicon & App-Icons (iPhone, Android)

Ein Motiv, mehrere Größen (Quelle z. B. „🧱“/„Aa" auf Verlauf `#bae6fd → #c7d2fe`):

| Datei | Größe | Zweck |
|---|---|---|
| `icons/favicon-32.png` | 32×32 | Browser-Tab |
| `icons/apple-touch-icon.png` | 180×180 | iOS Home-Bildschirm (nicht komprimiert, kein Transparenz-Alpha nötig) |
| `icons/icon-192.png` | 192×192 | Android/PWA klein |
| `icons/icon-512.png` | 512×512 | PWA groß |
| `icons/icon-512-maskable.png` | 512×512 | Android-Maskable (Motiv mit ~20 % Innenabstand, damit nichts abgeschnitten wird) |

Erzeugung ohne Grafikprogramm: `sips` (macOS) von einem 1024×1024-PNG, oder SVG + `rsvg-convert`. Kein Tool nötig: Emoji als SVG rendern und konvertieren.

---

## 3. Responsive

Aktuell: feste Pixelwerte (Slot 96×80, Bild 84px, Kacheln fest). Umbau:

- `body`: `min-height: 100dvh` (mobile Browser-UI), `padding: 16px`.
- Größen per `clamp()` statt fester px, z. B.:
  - `#bild`: `font-size: clamp(56px, 18vw, 96px)`
  - `.slot`: `width: clamp(64px, 22vw, 96px); height: clamp(56px, 18vw, 80px); font-size: clamp(20px, 6vw, 30px)`
  - `.kachel`: `font-size: clamp(20px, 6vw, 30px); padding: clamp(10px, 3vw, 16px) clamp(16px, 4vw, 24px)`
- `#kacheln`: `max-width: min(460px, 100%)`.
- Media Query klein (< 380 px): Buttons kompakter, `#zaehler` ausblendbar.
- Test: DevTools-Geräteemulation 360×640 (kleines Android), 768×1024 (Tablet), 1440×900 (Desktop); Drag & Drop per Touch testen.

---

## 4. Einstellungs-Buttons besser anordnen

Aktuell drei absolut positionierte Pills (links / mittig / mittig zweite Reihe) — bricht bei schmalen Screens und langen Labels um. Umbau auf eine **flex-Zeile**:

- Neuer Container `<div id="einstellungen">` um `modusBtn`, `silbenBtn`, `gamiBtn`; `levelInfo` bleibt rechts oder wandert in die zweite Zeile.
- CSS: `#einstellungen { position: absolute; top: 12px; left: 12px; right: 12px; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }` — Buttons links, `levelInfo` mit `margin-left: auto` rechts.
- `#gamiBtn` verliert `top: 56px` (fällt weg, alles in einer Zeile, wrap bei Bedarf).
- Buttons: gleiche Höhe, `white-space: nowrap`, bei sehr schmal: `flex-wrap` lässt sie umbrechen.
- Sterne-Leiste (`#sterne`) und `#zaehler` rücken nach unten in den normalen Flow (nicht mehr absolute), damit nichts überlappt.

---

## 5. Reihenfolge & Abnahme

1. Icons generieren (Abschnitt 2) → 2. Meta-Tags + Manifest + sw.js (1) → 3. Responsive CSS (3) → 4. Einstellungsleiste (4) → 5. Deploy per SFTP testen → 6. PWA-Installation auf Android + iPhone testen, offline-Test, Screenshots in README ergänzen.

## 6. Offene Punkte

- Hosting: SSL-Zertifikat für `0x4e.de` aktiv? (Pflicht für Service Worker)
- Sollen bestehende `localStorage`-Daten (Sterne, Modus) bei neuem Deploy erhalten bleiben? (Ja — Keys bleiben gleich, SW cached nur Dateien.)
