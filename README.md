# Silbenwelt

Ein browserbasiertes Lesespiel für Kinder ab etwa 6 Jahren, die schon einzelne Buchstaben erkennen. Das Kind baut aus Silben-Kacheln das Wort zusammen, das zum angezeigten Bild passt.

## Starten

Die Datei `index.html` in einem beliebigen Browser öffnen (Doppelklick). Keine Installation, kein Server, kein Internet nötig. Läuft auch auf Tablet und Smartphone.

## So wird gespielt

1. Oben erscheint ein Bild. Ein Tipp auf das Bild liest das ganze Wort vor.
2. Darunter stehen leere Silben-Kästchen mit dem Text der gesuchten Silben.
3. Erster Tipp auf eine Silben-Kachel: die Silbe wird vorgelesen, mehr passiert nicht. Das Kind kann also erst hören und überlegen.
4. Zweiter Tipp auf dieselbe Kachel (innerhalb einer Sekunde): die Silbe wird eingesetzt.
5. Passt die Silbe nicht, wackelt die Kachel kurz. Es gibt keine Bestrafung, keinen Zeitdruck.
6. Ist das Wort vollständig, wird es vorgelesen und das nächste zufällige Wort erscheint.

## Einstellungen

- Oben links kann zwischen Großbuchstaben (ABC, Standard für Anfänger) und normaler Schreibweise (Abc) umgeschaltet werden. Die Auswahl wird im Browser gespeichert.
- Die Wortliste (`WOERTER` in `index.html`) kann frei erweitert werden: Bild (Emoji), Wort und Silben eintragen. Die Wörter kommen in zufälliger Reihenfolge, nie zweimal hintereinander dasselbe.

## Pädagogischer Hintergrund

- Schrittweiser Aufbau nach dem Silbenansatz: Buchstaben-Laut-Zuordnung und Silbenaufbau statt reinem Buchstabier-Drill.
- Die Wörter sind überwiegend lauttreu (Banane, Tomate, Igel), einige schwierigere (Schmetterling, Pizza) sind bewusst für Fortgeschrittene enthalten.
- Jede getippte Silbe wird sofort akustisch bestätigt, damit das Kind seine Dekodierung selbst prüfen kann.
- Fehler haben keine Konsequenz; Motivation entsteht durch das sofortige Erfolgserlebnis.

## Technische Hinweise

- Die Sprachausgabe nutzt die eingebaute Browser-Stimme (Web Speech API) mit deutscher Stimme. Qualität und Stimme hängen vom Gerät und Browser ab.
- Alle Daten liegen lokal; es werden keine Daten versendet.
