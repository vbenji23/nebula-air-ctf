# ✦ Nébula Air — CTF d'entraînement

Site web **volontairement vulnérable** d'une compagnie aérienne fictive qui dessert le Grand Nord.
Dix défis, 1 400 points, des flags au format `NEBULA{...}` et un tableau de score intégré.

### 🛫 [Jouer en ligne → vbenji23.github.io/nebula-air-ctf](https://vbenji23.github.io/nebula-air-ctf/)

> ⚠️ **À usage pédagogique uniquement.** La version web est simulée dans le navigateur, sans danger.
> La version Flask se lance en local (127.0.0.1) ou dans le conteneur fourni : ne l'exposez jamais sur Internet.

## Les défis

| # | Défi | Catégorie | Points | Niveau |
|---|------|-----------|--------|--------|
| 1 | Plan de vol oublié | Reconnaissance | 50 | Facile |
| 2 | Embarquement prioritaire | Injection SQL | 100 | Facile |
| 3 | Le siège du commandant | IDOR | 100 | Facile |
| 4 | Surclassement gratuit | Cookie non signé | 100 | Facile |
| 5 | Bagage égaré | Path traversal | 150 | Moyen |
| 6 | Porte 42 | Injection de commande | 150 | Moyen |
| 7 | Code promo | Reverse JavaScript | 150 | Moyen |
| 8 | Nom sur la carte | SSTI (Jinja2) | 200 | Moyen |
| 9 | Cockpit | JWT (`alg: none` / secret faible) | 200 | Difficile |
| 10 | Boîte noire | Forensique / analyse de logs | 200 | Difficile |

Compte démo : `voyageur` / `bonvoyage`

## 🌐 Jouer en ligne (version web)

**https://vbenji23.github.io/nebula-air-ctf/**

Rien à installer : le « serveur » est simulé dans le navigateur (dossier `docs/`).
L'injection SQL tourne sur une vraie base SQLite dans le navigateur (sql.js), le JWT est signé en HMAC-SHA256 avec WebCrypto,
et la progression est enregistrée dans le `localStorage`.

> Dans la version web, tout le code est côté client : un joueur déterminé peut aussi retrouver les flags
> en faisant du reverse sur `app.js` (ils y sont obfusqués). Pour une vraie partie, utilisez la version Flask.

Pour régénérer la version web après une modification : `python tools/build_pages.py && python tools/build_web.py`.

## Lancer la version Flask (en local)

**Avec Python**

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

**Avec Docker**

```bash
docker compose up --build
```

Puis ouvrez http://127.0.0.1:5000 et allez sur **CTF** (en haut à droite).

## Sécurité du labo

Les failles sont réelles du point de vue du joueur, mais confinées pour ne pas mettre en danger la machine hôte :

- **Injection de commande** : le shell est **simulé** (faux système de fichiers), aucune commande n'est réellement exécutée.
- **SSTI** : Jinja2 tourne dans un `SandboxedEnvironment` ; `{{config}}` fonctionne, l'exécution de code non.
- **Path traversal** : la lecture est limitée aux fichiers `.txt` du dossier du projet.
- **Docker** : utilisateur non root, système de fichiers en lecture seule, port lié à 127.0.0.1.

## Outils conseillés

Navigateur + outils de développement, Burp Suite, `curl`, CyberChef, jwt.io, `hashcat`/`john` (avec rockyou.txt), `grep`/`awk`.

## Spoilers

- `flags.py` contient les flags en clair : ne l'ouvrez pas si vous jouez.
- `SOLUTIONS.md` détaille la résolution de chaque défi.

## Arborescence

```
docs/               version web statique (GitHub Pages)
tools/              scripts qui génèrent docs/ (pages + app.js)
app.py              backend Flask (toutes les routes vulnérables)
flags.py            flags (spoiler)
templates/          pages HTML (Jinja2)
static/             CSS, promo.js, journal_acces.log
documents/          documents publics du site
interne/            fichier confidentiel (cible du path traversal)
```
