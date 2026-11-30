"""
Nébula Air — CTF d'entraînement
================================
Application Flask VOLONTAIREMENT VULNÉRABLE. À lancer uniquement en local
(127.0.0.1) ou dans le conteneur Docker fourni. Ne jamais l'exposer sur Internet.

Les vulnérabilités dangereuses pour la machine hôte (injection de commande, SSTI)
sont confinées : le shell est simulé et Jinja tourne dans un bac à sable.
"""
import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
from pathlib import Path

from flask import (Flask, abort, g, make_response, redirect, render_template,
                   request, session, url_for)
from jinja2.sandbox import SandboxedEnvironment

from flags import FLAGS

BASE = Path(__file__).resolve().parent
DB_PATH = Path(os.environ.get("NEBULA_DB", BASE / "nebula.db"))
DOCS_DIR = BASE / "documents"

app = Flask(__name__)
app.secret_key = os.environ.get("NEBULA_SECRET", secrets.token_hex(24))

JWT_SECRET = "sunshine"  # secret faible, présent dans rockyou.txt

# --------------------------------------------------------------------------- #
#  Défis (tableau de score)
# --------------------------------------------------------------------------- #
CHALLENGES = [
    {"id": "recon", "nom": "Plan de vol oublié", "cat": "Reconnaissance", "points": 50, "niveau": "Facile",
     "desc": "Les robots d'indexation savent des choses que les passagers ignorent.",
     "indice": "Quel fichier texte, à la racine d'un site, indique aux robots ce qu'ils ne doivent pas visiter ?"},
    {"id": "sqli", "nom": "Embarquement prioritaire", "cat": "Web — Injection SQL", "points": 100, "niveau": "Facile",
     "desc": "Connectez-vous en tant qu'administrateur sans connaître son mot de passe.",
     "indice": "La requête est construite par concaténation. Que se passe-t-il si votre identifiant contient une apostrophe ?"},
    {"id": "idor", "nom": "Le siège du commandant", "cat": "Web — IDOR", "points": 100, "niveau": "Facile",
     "desc": "Avec le compte démo, consultez une réservation qui n'est pas la vôtre.",
     "indice": "Regardez l'URL d'une de vos réservations. Les numéros sont-ils vraiment imprévisibles ?"},
    {"id": "traversal", "nom": "Bagage égaré", "cat": "Web — Path traversal", "points": 150, "niveau": "Moyen",
     "desc": "Le centre de documents ne sert que des fichiers publics… en théorie. Lisez le plan de vol confidentiel.",
     "indice": "Le filtre supprime « ../ » une seule fois. Que reste-t-il de « ....// » après suppression ?"},
    {"id": "cmdi", "nom": "Porte 42", "cat": "Web — Injection de commande", "points": 150, "niveau": "Moyen",
     "desc": "L'outil de diagnostic des portes appelle « ping ». Trouvez la clé cachée du serveur.",
     "indice": "Séparateurs shell : ; | && … Et certains fichiers commencent par un point."},
    {"id": "ssti", "nom": "Nom sur la carte", "cat": "Web — SSTI", "points": 200, "niveau": "Moyen",
     "desc": "Votre nom est imprimé sur la carte d'embarquement par un moteur de templates.",
     "indice": "Essayez {{7*7}}. Puis demandez au moteur sa configuration."},
    {"id": "cookie", "nom": "Surclassement gratuit", "cat": "Crypto / Cookies", "points": 100, "niveau": "Facile",
     "desc": "Passez au statut Platine du programme de fidélité sans voler un seul kilomètre.",
     "indice": "Le cookie « fidelite » ressemble à du Base64. Est-il signé ?"},
    {"id": "jwt", "nom": "Cockpit", "cat": "Web — JWT", "points": 200, "niveau": "Difficile",
     "desc": "L'espace équipage est réservé aux pilotes. Votre jeton dit que vous êtes passager.",
     "indice": "Deux chemins : l'algorithme « none », ou un secret HS256 très faible (rockyou)."},
    {"id": "js", "nom": "Code promo", "cat": "Reverse — JavaScript", "points": 150, "niveau": "Moyen",
     "desc": "La vérification du code promo se fait entièrement dans le navigateur.",
     "indice": "Ouvrez /static/promo.js. Un XOR se défait avec… un XOR."},
    {"id": "dfir", "nom": "Boîte noire", "cat": "Forensique / DFIR", "points": 200, "niveau": "Difficile",
     "desc": "Le SOC a extrait le journal d'accès du serveur après une intrusion. Qu'est-ce qui a été exfiltré ?",
     "lien": "/static/fichiers/journal_acces.log",
     "indice": "Isolez l'IP de l'attaquant, suivez ses requêtes après la connexion réussie, et recollez les morceaux."},
]
FLAG_HASHES = {cid: hashlib.sha256(f.encode()).hexdigest() for cid, f in FLAGS.items()}


# --------------------------------------------------------------------------- #
#  Base de données
# --------------------------------------------------------------------------- #
def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(DB_PATH)
        g.db.row_factory = sqlite3.Row
    return g.db


@app.teardown_appcontext
def close_db(_):
    db = g.pop("db", None)
    if db:
        db.close()


def init_db():
    db = sqlite3.connect(DB_PATH)
    db.executescript("""
        DROP TABLE IF EXISTS users;
        DROP TABLE IF EXISTS reservations;
        CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, role TEXT, nom TEXT);
        CREATE TABLE reservations (id INTEGER PRIMARY KEY, user_id INTEGER, passager TEXT, vol TEXT,
                                   depart TEXT, arrivee TEXT, date TEXT, siege TEXT, notes TEXT);
    """)
    users = [
        (1, "admin", secrets.token_urlsafe(18), "admin", "Direction des opérations"),
        (2, "cdt.morel", secrets.token_urlsafe(18), "equipage", "Commandant A. Morel"),
        (3, "voyageur", "bonvoyage", "passager", "Camille Voyageur"),
        (4, "l.martin", secrets.token_urlsafe(12), "passager", "Léa Martin"),
    ]
    db.executemany("INSERT INTO users VALUES (?,?,?,?,?)", users)
    resas = [
        (1001, 2, "Cdt A. Morel", "NB042", "Paris CDG", "Reykjavik KEF", "2026-12-12", "COCKPIT",
         f"Siège équipage. Code d'accès cockpit : {FLAGS['idor']}"),
        (1037, 4, "Léa Martin", "NB117", "Lyon LYS", "Lisbonne LIS", "2026-12-15", "14C", "Repas végétarien"),
        (1042, 3, "Camille Voyageur", "NB042", "Paris CDG", "Reykjavik KEF", "2026-12-12", "23A", "Bagage soute 23 kg"),
        (1043, 3, "Camille Voyageur", "NB043", "Reykjavik KEF", "Paris CDG", "2026-12-19", "18F", "—"),
    ]
    db.executemany("INSERT INTO reservations VALUES (?,?,?,?,?,?,?,?,?)", resas)
    db.commit()
    db.close()


# --------------------------------------------------------------------------- #
#  Utilitaires
# --------------------------------------------------------------------------- #
def b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def b64url_dec(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def make_jwt(payload: dict) -> str:
    header = b64url(json.dumps({"alg": "HS256", "typ": "JWT"}).encode())
    body = b64url(json.dumps(payload).encode())
    sig = hmac.new(JWT_SECRET.encode(), f"{header}.{body}".encode(), hashlib.sha256).digest()
    return f"{header}.{body}.{b64url(sig)}"


def verify_jwt(token: str):
    """VULNÉRABLE : accepte alg=none, et le secret HS256 est faible."""
    try:
        h, p, s = (token.split(".") + [""])[:3]
        header = json.loads(b64url_dec(h))
        payload = json.loads(b64url_dec(p))
    except Exception:
        return None
    alg = str(header.get("alg", "")).lower()
    if alg == "none":
        return payload  # 🐞
    if alg == "hs256":
        expected = b64url(hmac.new(JWT_SECRET.encode(), f"{h}.{p}".encode(), hashlib.sha256).digest())
        if hmac.compare_digest(expected, s):
            return payload
    return None


@app.context_processor
def inject_globals():
    solved = session.get("solved", [])
    score = sum(c["points"] for c in CHALLENGES if c["id"] in solved)
    return {"me": session.get("user"), "score": score, "total": sum(c["points"] for c in CHALLENGES)}


# --------------------------------------------------------------------------- #
#  Pages publiques
# --------------------------------------------------------------------------- #
VOLS = [
    ("NB042", "Paris CDG", "Reykjavik KEF", "07:40", "À l'heure"),
    ("NB117", "Lyon LYS", "Lisbonne LIS", "09:15", "Embarquement"),
    ("NB208", "Nice NCE", "Oslo OSL", "11:05", "Retardé 25 min"),
    ("NB311", "Bordeaux BOD", "Tromsø TOS", "14:30", "À l'heure"),
    ("NB404", "Marseille MRS", "Destination inconnue", "--:--", "Introuvable"),
]


@app.route("/")
def index():
    return render_template("index.html", vols=VOLS)


@app.route("/robots.txt")
def robots():
    txt = ("User-agent: *\nDisallow: /ancien-intranet/\nDisallow: /interne/\n"
           "# Rappel DSI : le plan de vol confidentiel est rangé dans /interne/, à côté des documents publics.\n")
    return app.response_class(txt, mimetype="text/plain")


@app.route("/ancien-intranet/")
def ancien_intranet():
    return render_template("ancien_intranet.html", flag=FLAGS["recon"])


@app.route("/interne/")
@app.route("/interne/<path:_x>")
def interne(_x=None):
    abort(403)


# --------------------------------------------------------------------------- #
#  Connexion — injection SQL
# --------------------------------------------------------------------------- #
@app.route("/connexion", methods=["GET", "POST"])
def login():
    erreur = None
    if request.method == "POST":
        u = request.form.get("identifiant", "")
        p = request.form.get("motdepasse", "")
        query = f"SELECT id, username, role, nom FROM users WHERE username = '{u}' AND password = '{p}'"  # 🐞
        try:
            row = get_db().execute(query).fetchone()
        except sqlite3.Error as e:
            erreur = f"Erreur SQL : {e}"
            row = None
        if row:
            session["user"] = {"id": row["id"], "username": row["username"], "role": row["role"], "nom": row["nom"]}
            resp = make_response(redirect(url_for("espace")))
            resp.set_cookie("jeton_equipage", make_jwt({"sub": row["username"], "role": "passager"}))
            return resp
        if not erreur:
            erreur = "Identifiants incorrects."
    return render_template("login.html", erreur=erreur)


@app.route("/deconnexion")
def logout():
    session.pop("user", None)
    return redirect(url_for("index"))


@app.route("/espace")
def espace():
    me = session.get("user")
    if not me:
        return redirect(url_for("login"))
    resas = get_db().execute("SELECT * FROM reservations WHERE user_id = ?", (me["id"],)).fetchall()
    flag = FLAGS["sqli"] if me["role"] == "admin" else None
    return render_template("espace.html", resas=resas, flag=flag)


# --------------------------------------------------------------------------- #
#  Réservations — IDOR
# --------------------------------------------------------------------------- #
@app.route("/reservation/<int:rid>")
def reservation(rid):
    if not session.get("user"):
        return redirect(url_for("login"))
    r = get_db().execute("SELECT * FROM reservations WHERE id = ?", (rid,)).fetchone()  # 🐞 pas de contrôle du propriétaire
    if not r:
        abort(404)
    return render_template("reservation.html", r=r)


# --------------------------------------------------------------------------- #
#  Centre de documents — path traversal (confiné au dossier du projet)
# --------------------------------------------------------------------------- #
@app.route("/documents")
def documents():
    fichier = request.args.get("fichier")
    publics = sorted(p.name for p in DOCS_DIR.iterdir() if p.is_file())
    contenu, erreur = None, None
    if fichier:
        nettoye = fichier.replace("../", "")  # 🐞 filtre non récursif
        cible = (DOCS_DIR / nettoye).resolve()
        if not str(cible).startswith(str(BASE)) or cible.suffix != ".txt":
            erreur = "Accès refusé : hors du périmètre documentaire."
        elif not cible.is_file():
            erreur = f"Fichier introuvable : {nettoye}"
        else:
            contenu = cible.read_text(encoding="utf-8")
    return render_template("documents.html", publics=publics, fichier=fichier, contenu=contenu, erreur=erreur)


# --------------------------------------------------------------------------- #
#  Diagnostic des portes — injection de commande (shell SIMULÉ)
# --------------------------------------------------------------------------- #
FAUX_FS = {
    "gate_diag.py": "import os\nhost = request.form['hote']\nos.system('ping -c 2 ' + host)  # TODO: valider l'entrée\n",
    "porte.conf": "[porte]\nid = 42\nterminal = 2E\nstatut = ouverte\n",
    "LISEZMOI": "Outil de diagnostic des portes d'embarquement.\nLa clé de maintenance est dans un fichier caché.\n",
    ".cle_maintenance": FLAGS["cmdi"] + "\n",
}


def faux_shell(cmd: str) -> str:
    parts = cmd.split()
    if not parts:
        return ""
    c, args = parts[0], parts[1:]
    if c == "ls":
        show_all = any(a.startswith("-") and "a" in a for a in args)
        names = sorted(n for n in FAUX_FS if show_all or not n.startswith("."))
        if show_all:
            names = [".", ".."] + names
        if any(a.startswith("-") and "l" in a for a in args):
            return "\n".join(f"-rw-r--r-- 1 gate gate {len(FAUX_FS.get(n, '')):>4} déc. 12 07:40 {n}" for n in names)
        return "  ".join(names)
    if c == "cat":
        out = []
        for a in args:
            name = a.split("/")[-1]
            out.append(FAUX_FS.get(name, f"cat: {a}: Aucun fichier ou dossier de ce type").rstrip("\n"))
        return "\n".join(out)
    simple = {
        "id": "uid=1001(gate) gid=1001(gate) groupes=1001(gate)",
        "whoami": "gate",
        "pwd": "/opt/gate",
        "hostname": "porte-42.nebula.local",
        "uname": "Linux porte-42 6.8.0-nebula x86_64 GNU/Linux",
    }
    if c in simple:
        return simple[c]
    if c == "echo":
        return " ".join(args)
    return f"sh: 1: {c}: not found"


@app.route("/portes", methods=["GET", "POST"])
def portes():
    sortie = None
    hote = ""
    if request.method == "POST":
        hote = request.form.get("hote", "")
        segments = re.split(r"\s*(?:;|\|\||&&|\||\n|`|\$\(|\))\s*", hote)
        cible = segments[0].strip()
        lignes = []
        if cible:
            if re.fullmatch(r"[A-Za-z0-9.\-]+", cible):
                lignes.append(f"PING {cible} 56(84) octets de données.")
                lignes += [f"64 octets de {cible} : icmp_seq={i} ttl=64 temps=0.{40 + i} ms" for i in (1, 2)]
                lignes.append(f"--- statistiques ping {cible} ---\n2 paquets transmis, 2 reçus, 0% perte")
            else:
                lignes.append(f"ping: {cible}: Nom ou service inconnu")
        for seg in segments[1:]:
            if seg.strip():
                lignes.append(faux_shell(seg.strip()))
        sortie = "\n".join(lignes)
    return render_template("portes.html", sortie=sortie, hote=hote)


# --------------------------------------------------------------------------- #
#  Carte d'embarquement — SSTI (Jinja en bac à sable)
# --------------------------------------------------------------------------- #
SANDBOX = SandboxedEnvironment()
FAUSSE_CONFIG = {"COMPAGNIE": "Nébula Air", "DEBUG": True, "IMPRIMANTE": "ZEBRA-ZT410",
                 "SECRET_EMBARQUEMENT": FLAGS["ssti"]}


@app.route("/carte-embarquement", methods=["GET", "POST"])
def carte():
    nom, rendu, erreur = None, None, None
    if request.method == "POST":
        nom = request.form.get("nom", "")[:300]
        modele = "PASSAGER : " + nom  # 🐞 l'entrée devient partie du template
        try:
            rendu = SANDBOX.from_string(modele).render(config=FAUSSE_CONFIG, vol="NB042", siege="23A")
        except Exception as e:
            erreur = f"Erreur du moteur d'impression : {type(e).__name__}: {e}"
    return render_template("carte.html", nom=nom, rendu=rendu, erreur=erreur)


# --------------------------------------------------------------------------- #
#  Programme de fidélité — cookie non signé
# --------------------------------------------------------------------------- #
@app.route("/fidelite")
def fidelite():
    raw = request.cookies.get("fidelite")
    data, erreur = None, None
    if raw:
        try:
            data = json.loads(base64.b64decode(raw))
        except Exception:
            erreur = "Carte de fidélité illisible."
    if data is None:
        data = {"membre": "invite", "statut": "bronze", "miles": 1200}
    flag = FLAGS["cookie"] if str(data.get("statut", "")).lower() == "platine" else None
    resp = make_response(render_template("fidelite.html", data=data, flag=flag, erreur=erreur))
    if not raw:
        resp.set_cookie("fidelite", base64.b64encode(json.dumps(data).encode()).decode())
    return resp


# --------------------------------------------------------------------------- #
#  Espace équipage — JWT
# --------------------------------------------------------------------------- #
@app.route("/equipage")
def equipage():
    token = request.cookies.get("jeton_equipage")
    payload = verify_jwt(token) if token else None
    flag = FLAGS["jwt"] if payload and payload.get("role") == "pilote" else None
    return render_template("equipage.html", token=token, payload=payload, flag=flag)


# --------------------------------------------------------------------------- #
#  Code promo — reverse JS (tout est côté client)
# --------------------------------------------------------------------------- #
@app.route("/promo")
def promo():
    return render_template("promo.html")


# --------------------------------------------------------------------------- #
#  Tableau de score
# --------------------------------------------------------------------------- #
@app.route("/ctf", methods=["GET", "POST"])
def ctf():
    message = None
    solved = session.get("solved", [])
    if request.method == "POST":
        cid = request.form.get("defi")
        flag = request.form.get("flag", "").strip()
        if cid in FLAG_HASHES and hashlib.sha256(flag.encode()).hexdigest() == FLAG_HASHES[cid]:
            if cid not in solved:
                solved.append(cid)
                session["solved"] = solved
            message = ("ok", "Flag correct ! Bon vol 🛫")
        else:
            message = ("ko", "Flag incorrect pour ce défi.")
    return render_template("ctf.html", challenges=CHALLENGES, solved=solved, message=message)


@app.route("/ctf/reinitialiser", methods=["POST"])
def ctf_reset():
    session.pop("solved", None)
    return redirect(url_for("ctf"))


@app.errorhandler(403)
def e403(_):
    return render_template("erreur.html", code=403, msg="Zone réservée au personnel navigant."), 403


@app.errorhandler(404)
def e404(_):
    return render_template("erreur.html", code=404, msg="Cette porte d'embarquement n'existe pas."), 404


init_db()

if __name__ == "__main__":
    host = os.environ.get("NEBULA_HOST", "127.0.0.1")
    app.run(host=host, port=int(os.environ.get("NEBULA_PORT", 5000)), debug=False)
