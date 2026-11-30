# Solutions — Nébula Air (SPOILERS)

## 1. Plan de vol oublié — Reconnaissance
`/robots.txt` interdit `/ancien-intranet/`. Sur cette page, affichez le code source (Ctrl+U) : le flag est dans un commentaire HTML.
**Correctif** : ne jamais compter sur `robots.txt` pour cacher une page ; supprimer les pages de test avant la mise en production.

## 2. Embarquement prioritaire — Injection SQL
La requête est construite par concaténation :
`SELECT ... WHERE username = '{u}' AND password = '{p}'`
Identifiant : `admin' --` (mot de passe quelconque). Le `--` commente la vérification du mot de passe.
**Correctif** : requêtes paramétrées (`?`), mots de passe hachés (bcrypt/argon2), pas de message d'erreur SQL affiché.

## 3. Le siège du commandant — IDOR
Connecté en `voyageur`, vos réservations sont `/reservation/1042` et `1043`. Essayez les numéros inférieurs : `/reservation/1001` appartient au commandant et contient le flag.
**Correctif** : vérifier côté serveur que `reservation.user_id == session.user.id`.

## 4. Surclassement gratuit — Cookie non signé
Le cookie `fidelite` est du JSON en Base64, sans signature :
`{"membre": "invite", "statut": "bronze", "miles": 1200}`
Remplacez `bronze` par `platine`, réencodez en Base64, remplacez le cookie (DevTools > Application > Cookies) et rechargez `/fidelite`.
**Correctif** : stocker le statut côté serveur, ou signer le cookie (HMAC, `itsdangerous`).

## 5. Bagage égaré — Path traversal
`/robots.txt` indique que le plan de vol est dans `/interne/`, à côté de `documents/`. Le filtre supprime `../` **une seule fois** :
`/documents?fichier=....//interne/plan_de_vol_confidentiel.txt`
Après suppression, `....//` devient `../`.
**Correctif** : liste blanche de noms de fichiers, ou vérifier que le chemin résolu reste dans le dossier autorisé.

## 6. Porte 42 — Injection de commande
L'entrée est concaténée après `ping -c 2`. Testez :
`127.0.0.1; ls -la` → un fichier caché `.cle_maintenance` apparaît.
`127.0.0.1 && cat .cle_maintenance` → flag.
**Correctif** : ne jamais passer d'entrée utilisateur à un shell ; `subprocess.run([...], shell=False)` + validation stricte de l'hôte.

## 7. Code promo — Reverse JavaScript
Dans `/static/promo.js` :
- `_0x1` = le code attendu, inversé, chaque caractère décalé de +7. Décodez : `NORD-2026`.
- `_0x2` = le flag XORé avec la clé `_0x3` = `AURORE`.
Entrez `NORD-2026` dans le formulaire, ou en console : `_0x2.map((v,i)=>String.fromCharCode(v^"AURORE".charCodeAt(i%6))).join('')`.
**Correctif** : jamais de secret ni de logique de validation côté client.

## 8. Nom sur la carte — SSTI
Le nom saisi est concaténé dans le template Jinja2. `{{7*7}}` affiche `49`.
`{{config}}` affiche la configuration, dont `SECRET_EMBARQUEMENT`.
**Correctif** : passer l'entrée comme **variable** (`render("PASSAGER : {{ nom }}", nom=nom)`), jamais comme template.

## 9. Cockpit — JWT
Connecté, le cookie `jeton_equipage` contient `{"sub": "voyageur", "role": "passager"}`.
- **Chemin A (`alg: none`)** : en-tête `{"alg":"none","typ":"JWT"}`, payload `{"role":"pilote"}`, encodez en base64url et terminez par un point sans signature : `xxxxx.yyyyy.`
- **Chemin B (secret faible)** : `hashcat -m 16500 jeton.txt rockyou.txt` → `sunshine`. Re-signez avec `"role": "pilote"` (jwt.io).
**Correctif** : imposer l'algorithme attendu côté serveur, secret long et aléatoire.

## 10. Boîte noire — Forensique
Dans `journal_acces.log`, l'IP `185.220.101.47` se démarque (User-Agent `sqlmap`, puis `curl`). Après la connexion réussie (302), elle lit le plan de vol puis envoie trois requêtes `/static/pixel.gif?sid=nbN&d=...`.
```bash
grep 185.220.101.47 journal_acces.log | grep -o '&d=[^ ]*' | cut -d= -f2 | tr -d '\n' | sed 's/%3D/=/g' | base64 -d
```
Attention au leurre : une autre IP envoie `NEBULA{fake_flag}`.
**Leçon** : l'exfiltration se fait souvent par petits morceaux encodés dans des requêtes anodines.
