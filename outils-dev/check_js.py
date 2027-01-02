#!/usr/bin/env python3
"""Extrait les <script> inline de pages HTML et vérifie leur syntaxe avec node --check."""
import re, subprocess, sys, tempfile, os
ok = True
for page in sys.argv[1:]:
    html = open(page, encoding='utf-8').read()
    blocks = re.findall(r'<script(?![^>]*\bsrc=)(?![^>]*type="(?:importmap|module)")[^>]*>(.*?)</script>', html, flags=re.S)
    for i, js in enumerate(blocks):
        with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as f:
            f.write(js); name = f.name
        r = subprocess.run(['node', '--check', name], capture_output=True, text=True)
        os.unlink(name)
        if r.returncode:
            ok = False; print(f'✖ {page} (script {i+1})\n{r.stderr}')
    print(('✔ ' if ok else '… ') + page)
sys.exit(0 if ok else 1)
