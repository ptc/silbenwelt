// Gemeinsame Spielauswahl fuer alle Module (index.html, 1x1.html, 1plus1.html).
// Wird nach shared.js eingebunden. Rendert die Leiste #spiele (unten) und
// verdrahtet die Navigation. Das aktuelle Spiel erkennt sich am Dateinamen.
"use strict";

const SPIELE = [
  { id: "home", href: "./index.html", label: "🏠" },
  { id: "silben", href: "./silben.html", label: "🧩" },
  { id: "1x1", href: "./1x1.html", label: "1×1" },
  { id: "1plus1", href: "./1plus1.html", label: "1+1" },
  { id: "sub", href: "./subtraktion.html", label: "1-1" }
];

const SPIELE_UI = {
  de: { home: "Startseite", silben: "Silben" },
  en: { home: "Home", silben: "Syllables" }
};

function aktuellesSpiel() {
  const p = (location.pathname || "").split("/").pop() || "index.html";
  if (p === "silben.html") return "silben";
  if (p === "1x1.html") return "1x1";
  if (p === "1plus1.html") return "1plus1";
  if (p === "subtraktion.html") return "sub";
  return "home"; // index.html = Startseite
}

// Baut die Spiel-Leiste neu auf (nach Rendern/Sprachwechsel aufrufen).
function renderSpiele() {
  const el = document.getElementById("spiele");
  if (!el) return;
  const akt = aktuellesSpiel();
  const ui = SPIELE_UI[sprache] || SPIELE_UI.de;
  el.innerHTML = "";
  for (const s of SPIELE) {
    const b = document.createElement("button");
    b.id = "spiel-" + s.id;
    b.textContent = s.label + (s.id === "silben" ? " " + ui.silben : s.id === "home" ? " " + ui.home : "");
    if (s.id === akt) {
      b.classList.add("aktiv"); // aktuelles Spiel: markiert, nicht klickbar
    } else {
      b.onclick = () => { location.href = s.href; };
    }
    el.appendChild(b);
  }
}
