#!/usr/bin/env python3
"""Korrigiert die Silbentrennung in index.html auf Duden-konform (pyphen de_DE).
Aufruf: PYTHONPATH=<venv-site-packages> python3 -c "exec(open('tools/fix_syl.py').read())"
Danach: tools/check_syl.py -> muss 'abweichend: 0' melden.
"""
import re

import pyphen

D = pyphen.Pyphen(lang="de_DE")
html = open("index.html").read()

# Eine Zeile pro Wort: { emoji:"..", word:"X", syl:[...] },
ENTRY = re.compile(r'(\{\s*emoji:"[^"]*",\s*word:"([^"]+)",\s*syl:)\[[^\]]*\](\s*\},?)')

changed = []

def fix(m):
    word = m.group(2)
    ref = D.inserted(word, hyphen="-").split("-")
    if word[:1].isupper():
        ref[0] = ref[0][:1].upper() + ref[0][1:]
    current = re.search(r"\[([^\]]*)\]", m.group(0)).group(1)
    if current == ",".join(f'"{s}"' for s in ref):
        return m.group(0)  # schon korrekt
    changed.append((word, current, "-".join(ref)))
    return m.group(1) + str(ref).replace("'", '"') + m.group(3)  # str(ref) enthaelt bereits [ ]

html2 = ENTRY.sub(fix, html)
if html2 != html:
    open("index.html", "w").write(html2)

print("geaendert:", len(changed))
for word, alt, neu in changed:
    print(f"  {word:15} {alt}  ->  {neu}")
