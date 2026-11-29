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
WM = re.sub(r"\b(emoji|word|syl)\s*:", r'"\1":', WM)  # JS-Keys -> Python-Strings
WOERTER = eval(WM)

bad = []
for w in WOERTER:
    word = w["word"]
    mine = "-".join(w["syl"])
    ref = D.inserted(word, hyphen="-")
    if mine.lower() != ref.lower():
        bad.append((word, mine, ref))

print("gesamt:", len(WOERTER), "abweichend:", len(bad))
for word, mine, ref in bad:
    print(f"  {word:15} repo: {mine:22} pyphen: {ref}")
