#!/usr/bin/env python3
"""Prueft die Silbentrennung in words.de.json gegen pyphen (de_DE) sowie die
Paritaet von words.de.json und words.en.json (gleiche Emojis, gleiche Reihenfolge,
Silben passen zum Wort).
Aufruf: PYTHONPATH=<venv-site-packages> python3 -c "exec(open('tools/check_syl.py').read())"
"""
import re

import pyphen

import json

D = pyphen.Pyphen(lang="de_DE")
WOERTER = json.load(open("words.de.json"))  # deutsche Wortliste
EN = json.load(open("words.en.json"))       # englische Uebersetzungen

bad = []
join_bad = []
for w in WOERTER:
    word = w["word"]
    mine = "-".join(w["syl"])
    ref = D.inserted(word, hyphen="-")
    if mine.lower() != ref.lower():
        bad.append((word, mine, ref))
    # syl und syl2 muessen beide zum Wort passen
    for key in ("syl", "syl2"):
        if key in w and "".join(w[key]).lower() != word.lower():
            join_bad.append((word, key, "-".join(w[key])))

print("gesamt:", len(WOERTER), "duden-abweichend:", len(bad), "join-fehler:", len(join_bad))
for word, mine, ref in bad:
    print(f"  DUDEN {word:15} repo: {mine:22} pyphen: {ref}")
for word, key, val in join_bad:
    print(f"  JOIN  {word:15} {key}: {val}")

# Paritaet de/en: gleiche Anzahl, gleiche Emojis in gleicher Reihenfolge,
# englische Silben muessen zum englischen Wort passen (Leerzeichen egal).
par_bad = []
if len(EN) != len(WOERTER):
    par_bad.append(("laenge", len(WOERTER), len(EN)))
for d, e in zip(WOERTER, EN):
    if d["emoji"] != e["emoji"]:
        par_bad.append(("emoji", d["word"], e["word"]))
    if "".join(e["syl"]).replace(" ", "").lower() != e["word"].replace(" ", "").lower():
        par_bad.append(("join-en", e["word"], "-".join(e["syl"])))

print("paritaet de/en abweichend:", len(par_bad))
for p in par_bad:
    print("  PARITAET", p)
