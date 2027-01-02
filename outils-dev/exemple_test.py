"""Exemple : un MJ et Kiki sur la banque, vérifie que l'état circule par MQTT (broker local requis)."""
import time, pathlib
from playwright.sync_api import sync_playwright
HOOK = pathlib.Path(__file__).with_name('mqtt-hook.js').read_text()
CODE = 'test' + str(int(time.time()))
with sync_playwright() as p:
    b = p.chromium.launch()
    def page(role):
        pg = b.new_context().new_page(); pg.add_init_script(HOOK)
        pg.goto(f'http://localhost:8765/outils-session/finances.html?code={CODE}&role={role}')
        pg.wait_for_timeout(2500); return pg
    mj, kiki = page('mj'), page('kiki')
    print('MJ :', mj.title(), '| Kiki :', kiki.title())
    b.close()
