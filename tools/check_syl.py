#!/usr/bin/env python3
"""Prueft die Silbentrennung in index.html gegen pyphen (de_DE).
Aufruf: PYTHONPATH=<venv-site-packages> python3 -c "exec(open('tools/check_syl.py').read())"
"""
import re

import pyphen

import json

D = pyphen.Pyphen(lang="de_DE")
WOERTER = json.load(open("woerter.json"))  # Wortliste liegt in woerter.json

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
