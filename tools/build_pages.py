"""Génère les pages HTML statiques de docs/ (version GitHub Pages)."""
import sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from flags import FLAGS
D = ROOT / "docs"

def page(fichier, data_page, titre, corps, scripts="", root=""):
    html = f"""<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titre} — Nébula Air</title><link rel="stylesheet" href="{root}style.css"></head>
<body data-page="{data_page}" data-root="{root}">
<main>
{corps}
</main>
{scripts}<script src="{root}app.js"></script>
</body></html>
"""
    p = D / fichier
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(html, encoding="utf-8")

page("index.html", "index", "Accueil", """<section class="hero">
  <p class="kicker">Vols vers le Grand Nord · depuis 2019</p>
  <h1>Volez au-delà<br>des aurores.</h1>
  <p class="lead">Nébula Air relie la France à l'Islande, la Norvège et au cercle polaire. Pas de surbooking, pas de surprise.*</p>
  <p class="fine">* Sauf pour la sécurité de notre site. Dix flags vous attendent : ouvrez le <a href="ctf.html">tableau de score</a>.</p>
</section>
<section class="card"><h2>Départs du jour</h2>
  <table class="board"><tr><th>Vol</th><th>Départ</th><th>Arrivée</th><th>Heure</th><th>Statut</th></tr>
  <tr><td class="mono">NB042</td><td>Paris CDG</td><td>Reykjavik KEF</td><td class="mono">07:40</td><td>À l'heure</td></tr>
  <tr><td class="mono">NB117</td><td>Lyon LYS</td><td>Lisbonne LIS</td><td class="mono">09:15</td><td>Embarquement</td></tr>
  <tr><td class="mono">NB208</td><td>Nice NCE</td><td>Oslo OSL</td><td class="mono">11:05</td><td>Retardé 25 min</td></tr>
  <tr><td class="mono">NB311</td><td>Bordeaux BOD</td><td>Tromsø TOS</td><td class="mono">14:30</td><td>À l'heure</td></tr>
  <tr><td class="mono">NB404</td><td>Marseille MRS</td><td>Destination inconnue</td><td class="mono">--:--</td><td>Introuvable</td></tr></table>
</section>
<section class="grid3">
  <div class="card"><h3>Compte démo</h3><p>Identifiant <code>voyageur</code><br>Mot de passe <code>bonvoyage</code></p></div>
  <div class="card"><h3>Bagages</h3><p>Conditions et franchises dans le <a href="documents.html">centre de documents</a>.</p></div>
  <div class="card"><h3>Programme Aurore</h3><p>Cumulez des miles et visez le statut Platine. <a href="fidelite.html">Ma carte</a></p></div>
</section>""")

page("connexion.html", "connexion", "Connexion", """<section class="card narrow"><h1>Connexion</h1>
  <p id="erreur"></p>
  <form id="login"><label>Identifiant<input name="identifiant" autocomplete="off"></label>
  <label>Mot de passe<input name="motdepasse" type="password"></label><button>Se connecter</button></form>
  <p class="fine">Compte démo : <code>voyageur</code> / <code>bonvoyage</code></p></section>""",
     scripts='<script src="vendor/sql-wasm.js"></script>\n')

page("espace.html", "espace", "Mon espace", '<section class="card" id="contenu"></section>')
page("reservation.html", "reservation", "Réservation", '<section class="pass" id="contenu"></section>')

page("documents.html", "documents", "Documents", """<section class="card"><h1>Centre de documents</h1><p>Documents publics disponibles :</p>
  <ul><li><a href="documents.html?fichier=conditions_generales.txt">conditions_generales.txt</a></li>
  <li><a href="documents.html?fichier=franchise_bagages.txt">franchise_bagages.txt</a></li></ul>
  <div id="doc"></div></section>""")

page("portes.html", "portes", "Diagnostic des portes", """<section class="card"><h1>Diagnostic des portes d'embarquement</h1>
  <p>Outil interne : vérifie qu'un terminal de porte répond au ping.</p>
  <form id="ping" class="inline"><input name="hote" placeholder="porte-42.nebula.local" autocomplete="off"><button>Pinger</button></form>
  <pre class="term" id="sortie" hidden></pre></section>""")

page("carte.html", "carte", "Carte d'embarquement", """<section class="card"><h1>Imprimer ma carte d'embarquement</h1>
  <form id="carte" class="inline"><input name="nom" placeholder="Nom tel qu'il figure sur le passeport" autocomplete="off"><button>Générer</button></form>
  <p class="alert ko mono" id="erreur" hidden></p></section>
<section class="pass" id="pass" hidden><div class="pass-main"><p class="kicker">Carte d'embarquement · NB042</p>
  <h1 class="mono small" id="rendu"></h1>
  <dl><dt>Vol</dt><dd>NB042</dd><dt>Porte</dt><dd>42</dd><dt>Siège</dt><dd>23A</dd><dt>Embarquement</dt><dd>07:05</dd></dl></div>
  <div class="pass-stub mono">NB042<br>23A</div></section>""")

page("fidelite.html", "fidelite", "Programme Aurore", '<section class="card"><h1>Programme de fidélité Aurore</h1><div id="contenu"></div></section>')

page("equipage.html", "equipage", "Espace équipage", """<section class="card"><h1>Espace équipage</h1>
  <p>Accès réservé aux <b>pilotes</b>. L'authentification utilise le cookie <code>jeton_equipage</code>.</p><div id="contenu"></div></section>""")

page("promo.html", "promo", "Code promo", """<section class="card narrow"><h1>Code promo</h1><p>Saisissez votre code pour une réduction sur votre prochain vol.</p>
  <form id="promo" class="inline"><input id="code" autocomplete="off" placeholder="XXXX-XXXX"><button>Valider</button></form>
  <p id="resultat"></p></section>""", scripts='<script src="promo.js"></script>\n')

page("ctf.html", "ctf", "Tableau de score", """<section class="card"><h1>Tableau de score <span class="tag" id="total"></span></h1>
  <p>Format des flags : <code>NEBULA{...}</code>. La progression est enregistrée dans votre navigateur.</p><div id="message"></div></section>
<section class="chals" id="chals"></section>
<div class="reset"><button class="ghost" id="reset">Réinitialiser ma progression</button></div>""")

page("ancien-intranet/index.html", "ancien", "Ancien intranet", f"""<section class="card"><h1>Intranet Nébula Air v1 <span class="tag">archivé</span></h1>
  <p>Cet intranet a été remplacé en 2024. Merci d'utiliser le nouveau portail.</p>
  <!-- TODO (stagiaire DSI) : supprimer cette page avant la mise en prod. Flag de recette : {FLAGS['recon']} -->
</section>""", root="../")

(D / "robots.txt").write_text("User-agent: *\nDisallow: /ancien-intranet/\nDisallow: /interne/\n"
    "# Rappel DSI : le plan de vol confidentiel est rangé dans /interne/, à côté des documents publics.\n", encoding="utf-8")
(D / "404.html").write_text("""<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>404 — Nébula Air</title>
<link rel="stylesheet" href="/nebula-air-ctf/style.css"></head><body><main><section class="card narrow"><h1 class="mono">404</h1>
<p>Cette porte d'embarquement n'existe pas.</p><p><a href="/nebula-air-ctf/">Retour à l'accueil</a></p></section></main></body></html>
""", encoding="utf-8")
print("pages générées")
