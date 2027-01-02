# Tester le site en local

## 1. Vérifier la syntaxe

```bash
python3 outils-dev/check_js.py index.html activites/casino.html personnages/kiki-dashboard.html
```

## 2. Serveur local

```bash
python3 -m http.server 8765
# http://localhost:8765/activites/casino.html?code=test&role=kiki
```
Attention : sans paramètre de test, les pages se connectent au **vrai** broker public et donc aux
vraies sessions. Utiliser un code de session de test (ex. `test123`) pour ne pas gêner une partie.

## 3. Tests multi-joueurs hors ligne (broker MQTT local + Playwright)

```bash
cd outils-dev
npm install                 # aedes, websocket-stream, mqtt
node broker.js              # broker MQTT WebSocket sur ws://localhost:8888
pip install playwright && python -m playwright install chromium
python3 exemple_test.py     # ouvre un MJ + un joueur, vérifie qu'ils communiquent
```
`mqtt-hook.js` est injecté dans chaque page de test (`page.add_init_script`) : il redirige
tous les `mqtt.connect(...)` vers le broker local, sans toucher au code du site.

Pour la 3D du casino dans Chromium sans écran : lancer avec
`args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']`.
