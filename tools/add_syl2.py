#!/usr/bin/env python3
"""Ergaenzt bei den 9 Woertern mit abweichender lautgetreuer Trennung ein syl2-Feld.
Aufruf: python3 -c "exec(open('tools/add_syl2.py').read())"
"""
import re

html = open("index.html").read()

# Duden-syl (aktuell) -> lautgetreue/phonetische Variante
SYL2 = {
    "Elefant": ["E", "le", "fant"],
    "Ananas": ["A", "na", "nas"],
    "Igel": ["I", "gel"],
    "Pinguin": ["Pin", "guin"],
    "Koala": ["Ko", "a", "la"],
    "Hamster": ["Ham", "ster"],
    "Ufo": ["U", "fo"],
    "Puzzle": ["Puz", "zle"],
    "Zahnbürste": ["Zahn", "bür", "ste"],
}

n = 0
for word, s2 in SYL2.items():
    pat = re.compile(r'(\{\s*emoji:"[^"]*",\s*word:"' + re.escape(word) + r'",\s*syl:\[[^\]]*\])(\s*\},)')
    html, k = pat.subn(r'\1, syl2:' + str(s2).replace("'", '"') + r'\2', html)
    n += k

open("index.html", "w").write(html)
print("syl2 ergaenzt:", n)
