// Gemeinsame Basis fuer alle Silbenwelt-Module (index.html, silben.html, 1x1.html, 1plus1.html):
// Sprache, Sprachausgabe, Zahlenwoerter, Sterne/Konfetti, UI-Basistexte, VERSION.
"use strict";

// Deploy-Versionsnummer: muss identisch sein mit der Cache-Version in sw.js
// (silbenwelt-vN) und den ?v=N-Querystrings in allen HTML-Dateien.
const VERSION = "35";

// ---------- Sprache ----------
// "de" oder "en". Wird in localStorage geteilt, damit alle Module mitziehen.
let sprache = "de";
try {
  const s = localStorage.getItem("silbenwelt-sprache");
  if (s === "en" || s === "de") sprache = s;
} catch (e) {}

function setSprache(s) {
  sprache = (s === "en") ? "en" : "de";
  document.documentElement.lang = sprache;
  try { localStorage.setItem("silbenwelt-sprache", sprache); } catch (e) {}
}

// ---------- Sprachausgabe ----------
// Stumm-Modus (Mute) fuer TTS, systemweit in localStorage geteilt.
let stumm = false;
try {
  if (localStorage.getItem("silbenwelt-stumm") === "1") stumm = true;
} catch (e) {}

function toggleMute() {
  stumm = !stumm;
  try { localStorage.setItem("silbenwelt-stumm", stumm ? "1" : "0"); } catch (e) {}
}

function muteLabel() { return stumm ? UI[sprache].tonAus : UI[sprache].tonAn; }

// Kleinschreiben: einzelne Großbuchstaben würden sonst als
// Buchstabennamen vorgelesen.
function aussprechbar(t) { return t.toLowerCase(); }

function sprich(text) {
  if (stumm) return;
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(aussprechbar(text));
  u.lang = sprache === "de" ? "de-DE" : "en-US";
  u.rate = 0.85;
  window.speechSynthesis.speak(u);
}

// ---------- Zahlenwoerter 1..100 (fuer TTS im 1x1-Modul) ----------
const ZAHLEN_DE = ["null","eins","zwei","drei","vier","fünf","sechs","sieben","acht","neun","zehn","elf","zwölf"];
const ZEHNER_DE = ["","","zwanzig","dreißig","vierzig","fünfzig","sechzig","siebzig","achtzig","neunzig"];
function zahlWortDe(n) {
  if (n <= 12) return ZAHLEN_DE[n];
  if (n < 20) return ZAHLEN_DE[n - 10] + "zehn";
  if (n === 100) return "hundert";
  const z = Math.floor(n / 10), e = n % 10;
  // "einundzwanzig" (nicht "einsundzwanzig")
  return e === 0 ? ZEHNER_DE[z] : (e === 1 ? "ein" : ZAHLEN_DE[e]) + "und" + ZEHNER_DE[z];
}

const ZAHLEN_EN = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
const ZEHNER_EN = ["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
function zahlWortEn(n) {
  if (n < 20) return ZAHLEN_EN[n];
  if (n === 100) return "one hundred";
  const z = Math.floor(n / 10), e = n % 10;
  return e === 0 ? ZEHNER_EN[z] : ZEHNER_EN[z] + "-" + ZAHLEN_EN[e];
}

function zahlWort(n) {
  if (n < 0) return "minus " + zahlWort(-n); // de/en: "minus eins" / "minus one"
  return sprache === "de" ? zahlWortDe(n) : zahlWortEn(n);
}

// ---------- UI-Basistexte (Module ergaenzen eigene Keys in UIP) ----------
const UI = {
  de: { zaehler: (g, h) => "⭐ gesamt: " + g + " · heute gelöst: " + h, tonAn: "🔊 Ton an", tonAus: "🔇 stumm" },
  en: { zaehler: (g, h) => "⭐ total: " + g + " · solved today: " + h, tonAn: "🔊 sound on", tonAus: "🔇 muted" }
};

// ---------- Sterne & Konfetti ----------
// Reine Erfolgsanzeige, lokal gespeichert, ohne Dark Patterns:
// keine Timer, keine Streaks, keine Bestrafung, alles löschbar.
// Wird von allen Modulen geteilt (gleiche localStorage-Keys).
let gamification = true;
try {
  if (localStorage.getItem("silbenwelt-gami") === "0") gamification = false;
} catch (e) {}

let sterneGesamt = 0;
let heute = { datum: "", n: 0 };
try {
  sterneGesamt = parseInt(localStorage.getItem("silbenwelt-sterne") || "0", 10) || 0;
  const h = JSON.parse(localStorage.getItem("silbenwelt-heute") || "null");
  const heuteStr = new Date().toISOString().slice(0, 10);
  heute = (h && h.datum === heuteStr) ? h : { datum: heuteStr, n: 0 };
} catch (e) {}

function renderSterne() {
  const sterneEl = document.getElementById("sterne");
  if (!sterneEl) return;
  const zaehlerEl = document.getElementById("zaehler");
  const sicht = gamification ? "" : "none";
  sterneEl.style.display = sicht;
  if (zaehlerEl) zaehlerEl.style.display = sicht;
  sterneEl.innerHTML = "";
  const voll = sterneGesamt % 5;
  for (let i = 0; i < 5; i++) {
    const s = document.createElement("span");
    s.className = "stern" + (i < voll ? " voll" : "");
    s.textContent = "⭐";
    sterneEl.appendChild(s);
  }
  if (zaehlerEl) zaehlerEl.textContent = UI[sprache].zaehler(sterneGesamt, heute.n);
}

// Zaehlt einen Stern (wenn Gamification an), speichert und rendert.
// Rueckgabe true = gezaehlt (Modul darf feiern).
function sternGewinnen() {
  if (!gamification) return false; // Gamification aus: weder zählen noch feiern
  sterneGesamt++;
  const heuteStr = new Date().toISOString().slice(0, 10);
  if (heute.datum !== heuteStr) heute = { datum: heuteStr, n: 0 };
  heute.n++;
  try {
    localStorage.setItem("silbenwelt-sterne", String(sterneGesamt));
    localStorage.setItem("silbenwelt-heute", JSON.stringify(heute));
  } catch (e) {}
  renderSterne();
  return true;
}

// Long-Press auf die Sternleiste setzt Sterne zurück (Eltern-Kontrolle).
function initSterneReset() {
  const sterneEl = document.getElementById("sterne");
  if (!sterneEl) return;
  let resetTimer = null;
  sterneEl.addEventListener("pointerdown", () => {
    resetTimer = setTimeout(() => {
      sterneGesamt = 0; heute.n = 0;
      try {
        localStorage.setItem("silbenwelt-sterne", "0");
        localStorage.setItem("silbenwelt-heute", JSON.stringify(heute));
      } catch (e) {}
      renderSterne();
    }, 1200);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach(ev =>
    sterneEl.addEventListener(ev, () => clearTimeout(resetTimer))
  );
}

function konfetti(anzahl) {
  const symbole = ["⭐", "🎉", "🌟", "🎈", "🦄"];
  for (let i = 0; i < anzahl; i++) {
    const k = document.createElement("span");
    k.className = "konfetti";
    k.textContent = symbole[Math.floor(Math.random() * symbole.length)];
    k.style.left = Math.random() * 100 + "vw";
    k.style.fontSize = (20 + Math.random() * 20) + "px";
    k.style.animationDuration = (1.2 + Math.random() * 1.2) + "s";
    document.body.appendChild(k);
    setTimeout(() => k.remove(), 2600);
  }
}

// Konfetti-Explosion: Partikel starten am Element und fliegen radial auseinander.
function explosion(anzahl, el) {
  const symbole = ["⭐", "🎉", "🌟", "🎈", "🦄", "💜", "💛", "💚", "🧡", "💙"];
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < anzahl; i++) {
    const k = document.createElement("span");
    k.className = "konfetti explosion";
    k.textContent = symbole[Math.floor(Math.random() * symbole.length)];
    const winkel = Math.random() * Math.PI * 2;
    const dist = 120 + Math.random() * 340;
    k.style.left = cx + "px";
    k.style.top = cy + "px";
    k.style.fontSize = (16 + Math.random() * 26) + "px";
    k.style.setProperty("--dx", Math.cos(winkel) * dist + "px");
    k.style.setProperty("--dy", Math.sin(winkel) * dist + "px");
    k.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
    k.style.animationDuration = (2.2 + Math.random() * 1.2) + "s"; // Zeitlupe
    document.body.appendChild(k);
    setTimeout(() => k.remove(), 3800);
  }
}

// ---------- SW-Update ----------
// Nach einem Service-Worker-Update laeuft die aktuelle Seite noch mit den alten
// JS-Dateien. Einmal automatisch neu laden, sobald der neue SW die Kontrolle
// uebernimmt (controllerchange), damit Aenderungen sofort sichtbar sind.
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    try {
      if (sessionStorage.getItem("silbenwelt-sw-reloaded")) return; // nur einmal pro Tab
      sessionStorage.setItem("silbenwelt-sw-reloaded", "1");
    } catch (e) {}
    location.reload();
  });
}
