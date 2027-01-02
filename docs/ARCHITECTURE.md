# Architecture du site NEO-PARIS 2077

## Fonctionnement général

- Site 100 % statique sur GitHub Pages. Aucune base de données côté site, sauf Firebase (comptes).
- Tout le « temps réel » (MJ ↔ joueurs) passe par **MQTT** (`mqtt.js` depuis jsDelivr) sur
  `wss://broker.emqx.io:8084/mqtt`. L'état durable est stocké en **messages retenus** (retain) ;
  les pages gardent aussi une copie en `localStorage`.
- Le portail (`index.html`) ouvre les outils avec `?code=<code de session>&role=<rôle>`.
- Bouton **⟳** (`assets/refresh.js`) : recharge la page en contournant le cache.

## Scripts partagés (`assets/`)

| Fichier | Rôle |
|---|---|
| `toolsync.js` | `NPTools` : identité (joueur/MJ), envoi d'événements au MJ (`spectre_tools_v1_<code>/ev`), messages MJ, `keep/unkeep` (messages retenus par joueur) |
| `fx.js` + `fx.css` | Effets visuels communs ; charge aussi `cle-moon.js` et `kick.js` |
| `kick.js` | ⏏ déconnexion d'un joueur par le MJ, **anti-console** (joueurs), **fermeture du site** (`spectre_site_v1/etat`) |
| `cle-moon.js` | Code de piratage de Moon transmis à un joueur (alerte plein écran) |
| `inv-docs.js` | Objets-documents de l'inventaire : examiner, donner, déchiffrer (QTE de Moon), cartes d'identité, masques, ordonnance, objets spéciaux du MJ |
| `bandeau.js` | Bandeaux « héros » plein écran (menu d'accueil des joueurs) |

## Sujets MQTT (préfixe + code de session)

| Sujet | Usage |
|---|---|
| `spectre_locks_v1_<code>` | Verrous / outils cachés / missions faites (portail) |
| `spectre_tools_v1_<code>/…` | Événements et messages des outils (`/ev`, `/mj`, `/key/<rôle>`) |
| `spectre_finances_v1_<code>` | Banque CRED//NOIR (état complet retenu) |
| `spectre_kinv_v1_`, `spectre_finv_v1_`, `spectre_tinv_v1_`, `spectre_keinv_v1_`, `spectre_hinv_v1_` | Inventaires Kiki, Fury, Tamuro, Keiyo, Moon (`{type:'inventory',placed,gridW,gridH,cells}` ; ajout direct `{type:'npAdd',item}`) |
| `spectre_kcoffre_v1_` | Coffre du van de Kiki |
| `spectre_van_v1_` | Van de Kiki (état, garage : `{type:'garage',mods,prices}`) |
| `spectre_carte_v3_` | Carte / navigation |
| `spectre_phone_`, `spectre_pmsg_`, `spectre_cmsg_v1_` | Téléphones et messagerie joueur-à-joueur |
| `spectre_noir_v1_` | Réseau noir (terminal de piratage) |
| `spectre_casino_v1_<code>/…` | Casino : `/chips/<rôle>` (retenu), `/pos/<rôle>` (positions), `/live/<rôle>` (spectateur), `/ev` (annonces), `/net/<rôle>` (bilan, retenu), `/mj` (jeux fermés, retenu), `/scene` (ambiance `police`/`noir`/`vip`, retenu, ignoré après 2 h) |
| `spectre_blackjack_v1_` | Table de blackjack |
| `spectre_bombe_v1_<code>` | Désamorçage (`/cfg`, `/st`) |
| `spectre_kick_v1_<code>/<rôle>` | Ordre de déconnexion (retenu, valable 1 min) |
| `spectre_site_v1/etat` | Site fermé / ouvert (global, toutes sessions) |
| `spectre_scores_v2_` | Classement des mini-jeux |
| autres `spectre_*_v1_` | Une activité chacun (enchère, interrogatoire, duel, gala, coffre, relais, radio, etc.) |

## Rôles

`tamuro`, `kiki`, `fury`, `hunter` (affiché **Moon**), `keiyo`, `mj`.
Couleurs : Tamuro `#ff2040`, Kiki `#ffaa00`, Fury `#00ff88`, Moon `#00ccff`, Keiyo `#ff33cc`.

## Firebase

- Config dans `index.html` (`firebaseConfig`). Auth e-mail/mot de passe.
- `users/{uid}` : `username`, `role`, `approved`, `isMJ`, `sessionCode`. Le MJ approuve les comptes
  depuis le portail. Règles : `firestore.rules` (à publier dans la console Firebase si modifiées).

## Casino 3D (`activites/casino.html`)

- three.js **0.149** chargé via *import map* (module) + `GLTFLoader` ; le script principal attend
  l'événement `three-ready`.
- Salle, lumières (projecteurs avec ombres, cônes), halos néon, reflets (capture cube de la salle).
- Modèles : `assets/casino/casino_models.glb` (nœuds `SlotMachine`, `RouletteTable`, `RouletteTurret`,
  `DiceTable`, `DiceCup`, `FortuneWheel`, `Pachinko`, `Drone`, `RaceTable`, `BlackjackTable`).
  Les matériaux sont renommés (`Wood`, `Leather`, `Gold`, `Felt`, `FeltRed`, `DarkMetal`, `Chrome`,
  `Accent`…) et remplacés côté site par les textures `assets/casino/*.jpg`.
- Régénérer : `python3.11 assets/casino/blender_models.py` (textures : `blender_textures.py`,
  marbre : `blender_marble.py`) avec le module `bpy` (pip `bpy`) ou Blender en ligne de commande
  (`blender -b -P script.py`). Chemins de sortie à adapter en haut des scripts.
- Jeux : machines à sous, roulette, Chō-han, roue de la fortune, pachinko, course de drones, bar,
  blackjack (renvoie vers `table-blackjack.html`), caisse (jetons ↔ banque), panneau MJ.
  Mode spectateur via `/live/<rôle>`.
- Son : tout est synthétisé en WebAudio (musique, brouhaha, bruits de salle placés selon la position du
  joueur, effets), sans fichier audio. Volumes dans `localStorage` (`casino_son`). « Tout fermer » côté
  MJ coupe musique et foule.
