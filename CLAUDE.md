# NEO-PARIS 2077 — instructions pour Claude Code

Boîte à outils web de la campagne **Cyberpunk Edgerunners** de Tom (MJ).
Site statique (HTML/CSS/JS pur, aucun build) hébergé sur **GitHub Pages** :
https://tomgrd22-wq.github.io/neo-paris-2077/ — dépôt `tomgrd22-wq/neo-paris-2077` (branche `main`).

## Règles de travail (importantes)

- **Toujours répondre en français.** Tom est le MJ ; les joueurs utilisent le site en session.
- **Le site est modifié depuis deux endroits** : Claude Code (ici, sur le PC) et une conversation
  Claude sur claude.ai. Les deux poussent sur le même dépôt. Donc :
  1. `git pull --rebase` **avant** chaque modification ;
  2. après chaque changement terminé et testé : `git add -A && git commit -m "…" && git push` ;
  3. messages de commit en français, courts, qui disent ce qui change pour Tom.
- Un push sur `main` met le site à jour en 1 à 2 minutes. Rappeler à Tom de cliquer sur **⟳**
  (bouton de rafraîchissement de cache présent sur les pages) pour voir la nouvelle version.
- Pas de framework, pas de bundler, pas de `npm` côté site : chaque page est un fichier HTML
  autonome (style + script dedans). Les bibliothèques viennent de CDN (`cdn.jsdelivr.net`,
  `cdnjs.cloudflare.com`).
- Garder le style visuel : fond très sombre, néons (rose `#ff33cc`, cyan `#00ccff`, vert `#00ff88`,
  jaune `#ffd400`, rouge `#ff2040`), polices *Orbitron* (titres) et *Share Tech Mono* (texte).
- Livrer des fonctionnalités complètes plutôt que poser beaucoup de questions (Tom préfère itérer).
- Tester avant de pousser (voir `docs/TESTS.md`) : au minimum `node --check` sur les scripts
  extraits, et si possible un test navigateur (Playwright) avec le broker MQTT local.

## Carte du site (détails dans `docs/ARCHITECTURE.md`)

| Dossier | Contenu |
|---|---|
| `index.html` | **Portail** : connexion Firebase, menu plein écran par personnage (bandeau héros), espace MJ (verrous, joueurs, clés de Moon, fermeture du site…) |
| `personnages/` | Applis des personnages : Kiki (van, garage, convoi), Fury (scanner, labo), Tamuro (terminal, viseur 3D), Keiyo (NéoGram), Moon/Hunter (téléphone, piratage), téléphones de chacun |
| `activites/` | Activités de table : **casino 3D**, blackjack (MJ croupier), désamorçage, crochetage, enchère, interrogatoire, oracle, piratage de relais, carte interactive |
| `outils-session/` | Outils MJ/joueurs : **banque CRED//NOIR** (`finances.html`), suivi narratif, bilan, dilemme, flashback, outils MJ |
| `minijeux/` | Mini-jeux + classement (`scores.js`) : Neon Run, Chrome Rush, etc. |
| `missions/`, `lore/`, `guide/`, `dossiers/`, `fiches/`, `ambiance/` | Contenu de campagne (pages surtout statiques) |
| `assets/` | Scripts partagés (`toolsync.js`, `fx.js`, `kick.js`, `inv-docs.js`, `bandeau.js`, `cle-moon.js`, `refresh.js`), images, textures et modèles 3D du casino (`assets/casino/`) |

## Points techniques clés

- **Temps réel = MQTT** sur le broker public `wss://broker.emqx.io:8084/mqtt` (messages retenus
  pour l'état). Tous les sujets commencent par `spectre_…` et contiennent le **code de session**
  (en minuscules, espaces → `_`). Liste : `docs/ARCHITECTURE.md`.
- **Identité** : les pages reçoivent `?code=<session>&role=<perso>` depuis le portail.
  Rôles : `tamuro`, `kiki`, `fury`, `hunter` (= Moon), `keiyo`, `mj`.
- **Comptes** : Firebase Auth + Firestore (`users/{uid}` : `role`, `approved`, `isMJ`, `sessionCode`).
  Règles dans `firestore.rules`.
- **Banque** : état retenu sur `spectre_finances_v1_<code>` `{type:'state',state:{money,debt,history,pins}}`.
  Le code secret est haché : `'h'+hsh(code+'|pin|'+role+'|'+pin).toString(36)` (hash djb2).
  Le garage de Kiki et la caisse du casino débitent ce compte (catégories `garage`, `casino`).
- **Inventaires** : un sujet retenu par perso (`spectre_kinv_v1_`, `spectre_finv_v1_`, `spectre_tinv_v1_`,
  `spectre_keinv_v1_`, `spectre_hinv_v1_` + code). Les objets « documents » (cartes d'identité,
  datashard à déchiffrer, ordonnance, masques…) sont gérés par `assets/inv-docs.js`.
- **Casino 3D** (`activites/casino.html`) : three.js 0.149 chargé en module + GLTFLoader,
  modèles Blender `assets/casino/casino_models.glb`, textures cuites `assets/casino/*.jpg`.
  Les scripts Blender qui les régénèrent sont dans `assets/casino/blender_*.py` (Blender 4+/bpy).

## Vérifier avant de pousser

```bash
# extraire les <script> d'une page et vérifier la syntaxe
python3 outils-dev/check_js.py activites/casino.html
# serveur local
python3 -m http.server 8765        # puis http://localhost:8765/
```
Tests multi-joueurs : `docs/TESTS.md` (broker MQTT local + Playwright).
