#!/usr/bin/env python3
"""Extrait les <script> inline de pages HTML et vérifie leur syntaxe avec node --check."""
import re, subprocess, sys, tempfile, os
# console Windows (cp1252) : force l'UTF-8 pour afficher ✔ / ✖
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding='utf-8')
ok = True
for page in sys.argv[1:]:
    html = open(page, encoding='utf-8').read()
    blocks = re.findall(r'<script(?![^>]*\bsrc=)(?![^>]*type="(?:importmap|module)")[^>]*>(.*?)</script>', html, flags=re.S)
    for i, js in enumerate(blocks):
        with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as f:
            f.write(js); name = f.name
        r = subprocess.run(['node', '--check', name], capture_output=True, text=True, encoding='utf-8')
        os.unlink(name)
        if r.returncode:
            ok = False; print(f'✖ {page} (script {i+1})\n{r.stderr}')
    print(('✔ ' if ok else '… ') + page)
sys.exit(0 if ok else 1)
