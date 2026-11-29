#!/usr/bin/env python3
"""Prueft die Silbentrennung in index.html gegen pyphen (de_DE).
Aufruf: PYTHONPATH=<venv-site-packages> python3 -c "exec(open('tools/check_syl.py').read())"
"""
import re

import pyphen

D = pyphen.Pyphen(lang="de_DE")
HTML = open("index.html").read()
CODE = re.search(r"<script>(.*?)</script>", HTML, re.S).group(1)
WM = re.search(r"const WOERTER = (\[[\s\S]*?\]);", CODE).group(1)
WM = re.sub(r"(?m)^\s*//.*$", "", WM)  # JS-Kommentare entfernen
WM = re.sub(r"\b(emoji|word|syl|syl2)\s*:", r'"\1":', WM)  # JS-Keys -> Python-Strings
WOERTER = eval(WM)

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
