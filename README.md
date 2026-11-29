# Silbenwelt

Ein browserbasiertes Lesespiel für Kinder ab etwa 6 Jahren, die schon einzelne Buchstaben erkennen. Das Kind baut aus Silben-Kacheln das Wort zusammen, das zum angezeigten Bild passt.

## Starten

Die Datei `index.html` in einem beliebigen Browser öffnen (Doppelklick) — das ist die Startseite mit der Spielauswahl. Keine Installation, kein Server, kein Internet nötig. Läuft auch auf Tablet und Smartphone. Links im Footer: Quellcode auf GitHub und ptch.de.

## So wird gespielt

1. Oben erscheint ein Bild. Ein Tipp auf das Bild liest das ganze Wort vor.
2. Darunter stehen leere Silben-Kästchen mit dem Text der gesuchten Silben.
3. Erster Tipp auf eine Silben-Kachel: die Silbe wird vorgelesen, mehr passiert nicht. Das Kind kann also erst hören und überlegen.
4. Zweiter Tipp auf dieselbe Kachel (innerhalb einer Sekunde): die Silbe wird eingesetzt.
5. Passt die Silbe nicht, wackelt die Kachel kurz. Es gibt keine Bestrafung, keinen Zeitdruck.
6. Ist das Wort vollständig, wird es vorgelesen und das nächste zufällige Wort erscheint.

## Einstellungen

- Oben links kann zwischen Großbuchstaben (ABC, Standard für Anfänger) und normaler Schreibweise (Abc) umgeschaltet werden. Die Auswahl wird im Browser gespeichert.
- Über den Sprach-Button (DE → EN) wechselt die App zwischen Deutsch und Englisch: Wortliste, alle Texte und die Sprachausgabe (de-DE / en-US) schalten mit um. Die Auswahl wird im Browser gespeichert.
- **Spiele:** Silben (`silben.html`), Mal (`1x1.html`) und Plus (`1plus1.html`, Plan in `docs/1x1-plan.md`). Auswahl auf der Startseite (`index.html`) oder unten über die Spielauswahl-Leiste (`spiele.js`) auf den Spielseiten.
- Die Rechen-Module: adaptive Aufgaben bis 10×10 bzw. 10+10, Onscreen-Tastatur (0–9, ⌫ rot, ✓ grün) im Kachel-Stil und Zug-Hilfe (Mal: a Waggons à b Kringel; Plus: zwei Züge mit je einem Waggon à a bzw. b Kringel). Die Stufe passt sich dem Erfolg an (Start 3, max 10) und wird gespeichert; Sterne werden mit allen Modulen geteilt.
- Die Wortlisten liegen in `words.de.json` und `words.en.json` und können frei erweitert werden: pro Eintrag Bild (Emoji), Wort und Silben. Beide Dateien müssen dieselben Emojis in derselben Reihenfolge haben (`tools/check_syl.py` prüft das). Die Wörter kommen in zufälliger Reihenfolge, nie zweimal hintereinander dasselbe.

## Pädagogischer Hintergrund

- Schrittweiser Aufbau nach dem Silbenansatz: Buchstaben-Laut-Zuordnung und Silbenaufbau statt reinem Buchstabier-Drill.
- Die Wörter sind überwiegend lauttreu (Banane, Tomate, Igel), einige schwierigere (Schmetterling, Pizza) sind bewusst für Fortgeschrittene enthalten.
- Jede getippte Silbe wird sofort akustisch bestätigt, damit das Kind seine Dekodierung selbst prüfen kann.
- Fehler haben keine Konsequenz; Motivation entsteht durch das sofortige Erfolgserlebnis.

## Technische Hinweise

- Die Sprachausgabe nutzt die eingebaute Browser-Stimme (Web Speech API) mit der Stimme der gewählten Sprache (de-DE bzw. en-US). Qualität und Stimme hängen vom Gerät und Browser ab.
- Alle Daten liegen lokal; es werden keine Daten versendet.
