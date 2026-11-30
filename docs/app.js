/* Nébula Air — version web (GitHub Pages)
 * Le « serveur » est simulé dans le navigateur. Tout est volontairement vulnérable.
 * Spoiler : les flags sont dans ce fichier, mais obfusqués. Les trouver ici, c'est aussi du reverse ;) */
(function () {
  "use strict";
  const _b = {"sqli": "AHYgICB1VgRDLX9sURJYWHIFbhZ9UFIZAABKB0w=", "idor": "AHYgICB1VkcAQSkAPREZa04EXB96XQZBAkBQ", "traversal": "AHYgICB1VlABByxfUQYzRB0FXwY9bAZFGVZBB0ItPV9WBgRJ", "cmdi": "AHYgICB1VkQBADoAPREzB0BWBQA/RlEYX1pZawEHOAAQAV9J", "ssti": "AHYgICB1Vl4AHCQHPUEzVh1GVQ8=", "cookie": "AHYgICB1VkdFRjpGFiocWBlAABx9bAUHWEBYBUUP", "jwt": "AHYgICB1VgBdFRFdUhtfa05rAgE6bAxFAkk="};
  const _h = {"recon": "edc3ef4b072c4f70c8ef6a6478f080b1b7d729ee17ceec1088a84297291cc4b8", "sqli": "7cfb0aa7089e303af8afbb8ad1b666fb52f304c6a2ea0f607e2c9fd61ccad2d9", "idor": "c1f096807219a4d1cd064a48cf0f19e6303a0c6a839a146d1d59fdc21467f0a2", "traversal": "2a3e429740da2c5111ecaf6a721996c1e50ce5eb25c227e6c04aa72fee0792e5", "cmdi": "9c2d8fa6ecee00b15619546ac6e69bacefb39b8fac6fef6e3243aa49d95744c2", "ssti": "74f6b8d67ef32361583d87aaa79a2083940801ed238aa0421398e1beb2c4df56", "cookie": "c5d5e329d3c478aabce1ba54fb8541597c3995938d7e3c792c8ed10ad7a3d043", "jwt": "cce21c364bc12be3fa6fea9222434fe402ee837cf8b58b58195b536ef1036856", "js": "ddb733ee813b46b172897dbeee1d5cb160ae4c8266e2c983b92788b967e251e7", "dfir": "1f9c850a43cfb6dfa85b96fbfaeda5f550a3d7097a2a2d9605e1553c5911157a"};
  const _k = "N3bul4-41r";
  const _s = String.fromCharCode(115, 117, 110, 115, 104, 105, 110, 101);
  const F = (id) => [...atob(_b[id])].map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ _k.charCodeAt(i % _k.length))).join("");

  const CHALLENGES = [
    { id: "recon", nom: "Plan de vol oublié", cat: "Reconnaissance", points: 50, niveau: "Facile",
      desc: "Les robots d'indexation savent des choses que les passagers ignorent.",
      indice: "Quel fichier texte, à la racine d'un site, indique aux robots ce qu'ils ne doivent pas visiter ? (ici : robots.txt à la racine du CTF)" },
    { id: "sqli", nom: "Embarquement prioritaire", cat: "Web — Injection SQL", points: 100, niveau: "Facile",
      desc: "Connectez-vous en tant qu'administrateur sans connaître son mot de passe.",
      indice: "La requête est construite par concaténation. Que se passe-t-il si votre identifiant contient une apostrophe ?" },
    { id: "idor", nom: "Le siège du commandant", cat: "Web — IDOR", points: 100, niveau: "Facile",
      desc: "Avec le compte démo, consultez une réservation qui n'est pas la vôtre.",
      indice: "Regardez l'URL d'une de vos réservations. Les numéros sont-ils vraiment imprévisibles ?" },
    { id: "traversal", nom: "Bagage égaré", cat: "Web — Path traversal", points: 150, niveau: "Moyen",
      desc: "Le centre de documents ne sert que des fichiers publics… en théorie. Lisez le plan de vol confidentiel.",
      indice: "Le filtre supprime « ../ » une seule fois. Que reste-t-il de « ....// » après suppression ?" },
    { id: "cmdi", nom: "Porte 42", cat: "Web — Injection de commande", points: 150, niveau: "Moyen",
      desc: "L'outil de diagnostic des portes appelle « ping ». Trouvez la clé cachée du serveur.",
      indice: "Séparateurs shell : ; | && … Et certains fichiers commencent par un point." },
    { id: "ssti", nom: "Nom sur la carte", cat: "Web — SSTI", points: 200, niveau: "Moyen",
      desc: "Votre nom est imprimé sur la carte d'embarquement par un moteur de templates.",
      indice: "Essayez {{7*7}}. Puis demandez au moteur sa configuration." },
    { id: "cookie", nom: "Surclassement gratuit", cat: "Crypto / Cookies", points: 100, niveau: "Facile",
      desc: "Passez au statut Platine du programme de fidélité sans voler un seul kilomètre.",
      indice: "Le cookie « fidelite » ressemble à du Base64. Est-il signé ? (DevTools > Application > Cookies)" },
    { id: "jwt", nom: "Cockpit", cat: "Web — JWT", points: 200, niveau: "Difficile",
      desc: "L'espace équipage est réservé aux pilotes. Votre jeton dit que vous êtes passager.",
      indice: "Deux chemins : l'algorithme « none », ou un secret HS256 très faible (rockyou)." },
    { id: "js", nom: "Code promo", cat: "Reverse — JavaScript", points: 150, niveau: "Moyen",
      desc: "La vérification du code promo se fait entièrement dans le navigateur.",
      indice: "Ouvrez promo.js. Un XOR se défait avec… un XOR." },
    { id: "dfir", nom: "Boîte noire", cat: "Forensique / DFIR", points: 200, niveau: "Difficile",
      desc: "Le SOC a extrait le journal d'accès du serveur après une intrusion. Qu'est-ce qui a été exfiltré ?",
      lien: "fichiers/journal_acces.log",
      indice: "Isolez l'IP de l'attaquant, suivez ses requêtes après la connexion réussie, et recollez les morceaux." },
  ];

  // ------------------------------------------------------------------ utilitaires
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem("nebula_" + k)) ?? d; } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem("nebula_" + k, JSON.stringify(v)); } catch (e) {} },
    del: (k) => { try { localStorage.removeItem("nebula_" + k); } catch (e) {} },
  };
  const getCookie = (n) => { const m = document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)")); return m ? decodeURIComponent(m[1]) : null; };
  const setCookie = (n, v) => { document.cookie = `${n}=${encodeURIComponent(v)}; path=/; SameSite=Lax`; };
  const b64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const b64urlStr = (s) => b64url(new TextEncoder().encode(s));
  const b64urlDec = (s) => { s = s.replace(/-/g, "+").replace(/_/g, "/"); s += "=".repeat((4 - (s.length % 4)) % 4); return new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0))); };
  const toB64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
  const fromB64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
  async function sha256(s) { const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join(""); }
  async function hmac(msg) {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(_s), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(msg))));
  }
  const me = () => store.get("session", null);

  // ------------------------------------------------------------------ mise en page
  function layout() {
    const solved = store.get("solved", []);
    const score = CHALLENGES.filter((c) => solved.includes(c.id)).reduce((a, c) => a + c.points, 0);
    const total = CHALLENGES.reduce((a, c) => a + c.points, 0);
    const root = document.body.dataset.root || "";
    const u = me();
    const header = document.createElement("header");
    header.className = "top";
    header.innerHTML = `
      <a class="logo" href="${root}index.html"><span class="logo-mark">✦</span> NÉBULA<b>AIR</b></a>
      <nav>
        <a href="${root}index.html">Vols</a><a href="${root}documents.html">Documents</a>
        <a href="${root}carte.html">Carte d'embarquement</a><a href="${root}fidelite.html">Fidélité</a>
        <a href="${root}promo.html">Promo</a><a href="${root}portes.html">Portes</a><a href="${root}equipage.html">Équipage</a>
        ${u ? `<a href="${root}espace.html">Mon espace</a><a href="#" id="logout">Déconnexion</a>` : `<a href="${root}connexion.html">Connexion</a>`}
      </nav>
      <a class="score" href="${root}ctf.html">CTF · <b>${score}</b>/${total} pts</a>`;
    document.body.prepend(header);
    const footer = document.createElement("footer");
    footer.innerHTML = "Nébula Air est une compagnie <b>fictive</b>. Site volontairement vulnérable, à usage pédagogique uniquement. Version web : le serveur est simulé dans votre navigateur.";
    document.body.append(footer);
    const lo = $("#logout");
    if (lo) lo.onclick = (e) => { e.preventDefault(); store.del("session"); location.href = root + "index.html"; };
  }

  // ------------------------------------------------------------------ données
  const RESAS = {
    1001: { user: 2, passager: "Cdt A. Morel", vol: "NB042", depart: "Paris CDG", arrivee: "Reykjavik KEF", date: "2026-12-12", siege: "COCKPIT", notes: () => "Siège équipage. Code d'accès cockpit : " + F("idor") },
    1037: { user: 4, passager: "Léa Martin", vol: "NB117", depart: "Lyon LYS", arrivee: "Lisbonne LIS", date: "2026-12-15", siege: "14C", notes: () => "Repas végétarien" },
    1042: { user: 3, passager: "Camille Voyageur", vol: "NB042", depart: "Paris CDG", arrivee: "Reykjavik KEF", date: "2026-12-12", siege: "23A", notes: () => "Bagage soute 23 kg" },
    1043: { user: 3, passager: "Camille Voyageur", vol: "NB043", depart: "Reykjavik KEF", arrivee: "Paris CDG", date: "2026-12-19", siege: "18F", notes: () => "—" },
  };

  // ------------------------------------------------------------------ pages
  const pages = {};

  pages.connexion = async function () {
    const form = $("#login"), out = $("#erreur");
    out.textContent = "Chargement de la base de données…";
    const SQL = await initSqlJs({ locateFile: (f) => "vendor/" + f });
    const db = new SQL.Database();
    const rnd = () => Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
    db.run("CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, role TEXT, nom TEXT)");
    db.run("INSERT INTO users VALUES (1,'admin',?,'admin','Direction des opérations'),(2,'cdt.morel',?,'equipage','Commandant A. Morel'),(3,'voyageur','bonvoyage','passager','Camille Voyageur'),(4,'l.martin',?,'passager','Léa Martin')", [rnd(), rnd(), rnd()]);
    out.textContent = "";
    form.onsubmit = async (e) => {
      e.preventDefault();
      const u = form.identifiant.value, p = form.motdepasse.value;
      const query = `SELECT id, username, role, nom FROM users WHERE username = '${u}' AND password = '${p}'`; // 🐞
      let row = null;
      try {
        const r = db.exec(query);
        if (r.length && r[0].values.length) { const [id, username, role, nom] = r[0].values[0]; row = { id, username, role, nom }; }
        else { out.className = "alert ko mono"; out.textContent = "Identifiants incorrects."; }
      } catch (err) { out.className = "alert ko mono"; out.textContent = "Erreur SQL : " + err.message; }
      if (row) {
        store.set("session", row);
        const h = b64urlStr(JSON.stringify({ alg: "HS256", typ: "JWT" }));
        const pl = b64urlStr(JSON.stringify({ sub: row.username, role: "passager" }));
        setCookie("jeton_equipage", `${h}.${pl}.${await hmac(h + "." + pl)}`);
        location.href = "espace.html";
      }
    };
  };

  pages.espace = function () {
    const u = me();
    if (!u) { location.href = "connexion.html"; return; }
    const resas = Object.entries(RESAS).filter(([, r]) => r.user === u.id);
    $("#contenu").innerHTML = `
      <h1>Bonjour, ${esc(u.nom)}</h1><p>Rôle : <span class="tag">${esc(u.role)}</span></p>
      ${u.role === "admin" && u.username === "admin" ? `<p class="alert ok">Console d'administration débloquée : <code>${F("sqli")}</code></p>` : ""}
      <h2>Mes réservations</h2>
      ${resas.length ? `<table class="board"><tr><th>N°</th><th>Vol</th><th>Trajet</th><th>Date</th><th></th></tr>
        ${resas.map(([id, r]) => `<tr><td class="mono">${id}</td><td class="mono">${r.vol}</td><td>${r.depart} → ${r.arrivee}</td><td>${r.date}</td><td><a href="reservation.html?id=${id}">Voir</a></td></tr>`).join("")}</table>` : "<p>Aucune réservation.</p>"}`;
  };

  pages.reservation = function () {
    if (!me()) { location.href = "connexion.html"; return; }
    const id = new URLSearchParams(location.search).get("id");
    const r = RESAS[id]; // 🐞 pas de contrôle du propriétaire
    if (!r) { $("#contenu").outerHTML = `<section class="card narrow"><h1 class="mono">404</h1><p>Réservation introuvable.</p></section>`; return; }
    $("#contenu").innerHTML = `<div class="pass-main"><p class="kicker">Réservation n° ${esc(id)}</p>
      <h1>${r.depart} <span>→</span> ${r.arrivee}</h1>
      <dl><dt>Passager</dt><dd>${r.passager}</dd><dt>Vol</dt><dd class="mono">${r.vol}</dd><dt>Date</dt><dd>${r.date}</dd><dt>Siège</dt><dd class="mono">${r.siege}</dd></dl>
      <p class="notes">Notes : ${esc(r.notes())}</p></div><div class="pass-stub mono">${r.vol}<br>${r.siege}</div>`;
  };

  // Faux système de fichiers du « serveur » web
  const VFS = {
    "/srv/nebula/documents/conditions_generales.txt": "CONDITIONS GÉNÉRALES DE TRANSPORT — NÉBULA AIR\n1. Le passager doit se présenter à la porte 30 minutes avant le départ.\n2. Toute réservation est nominative et non cessible.\n3. Nébula Air se réserve le droit de refuser l'embarquement à tout passager\n   tentant de lire des fichiers hors du centre de documents.",
    "/srv/nebula/documents/franchise_bagages.txt": "FRANCHISE BAGAGES\n- Bagage cabine : 1 pièce, 10 kg, 55 x 35 x 25 cm\n- Bagage soute : 23 kg inclus à partir du tarif Aurore Flex\n- Skis et équipement polaire : gratuits sur les vols vers Tromsø",
    "/srv/nebula/interne/plan_de_vol_confidentiel.txt": () => "=== PLAN DE VOL CONFIDENTIEL — DIFFUSION RESTREINTE ===\nVol NB404 — Marseille MRS → Destination inconnue\nAltitude de croisière : FL390\nCode de validation : " + F("traversal"),
  };
  function resolve(p) {
    const out = [];
    for (const seg of p.split("/")) { if (!seg || seg === ".") continue; if (seg === "..") out.pop(); else out.push(seg); }
    return "/" + out.join("/");
  }
  pages.documents = function () {
    const fichier = new URLSearchParams(location.search).get("fichier");
    const zone = $("#doc");
    if (!fichier) return;
    const nettoye = fichier.split("../").join(""); // 🐞 filtre non récursif
    const cible = resolve("/srv/nebula/documents/" + nettoye);
    if (!cible.startsWith("/srv/nebula/") || !cible.endsWith(".txt")) { zone.innerHTML = `<p class="alert ko">Accès refusé : hors du périmètre documentaire.</p>`; return; }
    const c = VFS[cible];
    if (c === undefined) { zone.innerHTML = `<p class="alert ko">Fichier introuvable : ${esc(nettoye)}</p>`; return; }
    zone.innerHTML = `<h2 class="mono">${esc(fichier)}</h2><pre>${esc(typeof c === "function" ? c() : c)}</pre>`;
  };

  const FAUX_FS = {
    "gate_diag.py": "import os\nhost = request.form['hote']\nos.system('ping -c 2 ' + host)  # TODO: valider l'entrée",
    "porte.conf": "[porte]\nid = 42\nterminal = 2E\nstatut = ouverte",
    "LISEZMOI": "Outil de diagnostic des portes d'embarquement.\nLa clé de maintenance est dans un fichier caché.",
    ".cle_maintenance": () => F("cmdi"),
  };
  const val = (v) => (typeof v === "function" ? v() : v);
  function fauxShell(cmd) {
    const parts = cmd.split(/\s+/).filter(Boolean);
    if (!parts.length) return "";
    const [c, ...args] = parts;
    if (c === "ls") {
      const all = args.some((a) => a.startsWith("-") && a.includes("a"));
      let names = Object.keys(FAUX_FS).filter((n) => all || !n.startsWith(".")).sort();
      if (all) names = [".", ".."].concat(names);
      if (args.some((a) => a.startsWith("-") && a.includes("l")))
        return names.map((n) => `-rw-r--r-- 1 gate gate ${String((val(FAUX_FS[n]) || "").length).padStart(4)} déc. 12 07:40 ${n}`).join("\n");
      return names.join("  ");
    }
    if (c === "cat") return args.map((a) => { const n = a.split("/").pop(); return n in FAUX_FS ? val(FAUX_FS[n]) : `cat: ${a}: Aucun fichier ou dossier de ce type`; }).join("\n");
    const simple = { id: "uid=1001(gate) gid=1001(gate) groupes=1001(gate)", whoami: "gate", pwd: "/opt/gate", hostname: "porte-42.nebula.local", uname: "Linux porte-42 6.8.0-nebula x86_64 GNU/Linux" };
    if (c in simple) return simple[c];
    if (c === "echo") return args.join(" ");
    return `sh: 1: ${c}: not found`;
  }
  pages.portes = function () {
    $("#ping").onsubmit = (e) => {
      e.preventDefault();
      const hote = e.target.hote.value;
      const segs = hote.split(/\s*(?:;|\|\||&&|\||\n|`|\$\(|\))\s*/);
      const cible = segs[0].trim(), lignes = [];
      if (cible) {
        if (/^[A-Za-z0-9.\-]+$/.test(cible)) {
          lignes.push(`PING ${cible} 56(84) octets de données.`);
          [1, 2].forEach((i) => lignes.push(`64 octets de ${cible} : icmp_seq=${i} ttl=64 temps=0.${40 + i} ms`));
          lignes.push(`--- statistiques ping ${cible} ---\n2 paquets transmis, 2 reçus, 0% perte`);
        } else lignes.push(`ping: ${cible}: Nom ou service inconnu`);
      }
      segs.slice(1).forEach((s) => { if (s.trim()) lignes.push(fauxShell(s.trim())); });
      $("#sortie").hidden = false;
      $("#sortie").textContent = `$ ping -c 2 ${hote}\n${lignes.join("\n")}`;
    };
  };

  // Mini moteur « Jinja » en bac à sable
  const CONFIG = () => ({ COMPAGNIE: "Nébula Air", DEBUG: true, IMPRIMANTE: "ZEBRA-ZT410", SECRET_EMBARQUEMENT: F("ssti") });
  const pyRepr = (v) => (typeof v === "string" ? `'${v}'` : v === true ? "True" : v === false ? "False" : String(v));
  function evalExpr(e) {
    e = e.trim();
    const bad = e.match(/__\w+__/);
    if (bad) throw new Error(`SecurityError: access to attribute '${bad[0]}' is unsafe.`);
    if (/^[\d\s+\-*/%().]+$/.test(e)) { try { return String(Function(`"use strict";return (${e.replace(/\*\*/g, "**")})`)()); } catch (x) { throw new Error("TemplateSyntaxError: expression invalide"); } }
    const cfg = CONFIG();
    if (e === "config") return "<Config {" + Object.entries(cfg).map(([k, v]) => `'${k}': ${pyRepr(v)}`).join(", ") + "}>";
    if (e === "config.items()") return "dict_items([" + Object.entries(cfg).map(([k, v]) => `('${k}', ${pyRepr(v)})`).join(", ") + "])";
    if (e === "config.keys()") return "dict_keys([" + Object.keys(cfg).map((k) => `'${k}'`).join(", ") + "])";
    let m = e.match(/^config(?:\.(\w+)|\[\s*['"](\w+)['"]\s*\])$/);
    if (m) { const k = m[1] || m[2]; return k in cfg ? String(pyRepr(cfg[k])).replace(/^'|'$/g, "") : ""; }
    m = e.match(/^(['"])(.*)\1$/); if (m) return m[2];
    if (e === "vol") return "NB042";
    if (e === "siege") return "23A";
    if (e === "self" || e === "request") return `<TemplateReference None>`;
    if (/^[A-Za-z_]\w*$/.test(e)) return "";
    throw new Error("UndefinedError: expression non prise en charge par l'imprimante");
  }
  function renderTemplate(tpl) {
    if (/\{%/.test(tpl)) throw new Error("TemplateSyntaxError: les blocs {% %} sont désactivés sur l'imprimante");
    if ((tpl.match(/\{\{/g) || []).length !== (tpl.match(/\}\}/g) || []).length) throw new Error("TemplateSyntaxError: unexpected end of template");
    return tpl.replace(/\{\{(.*?)\}\}/g, (_, x) => evalExpr(x));
  }
  pages.carte = function () {
    $("#carte").onsubmit = (e) => {
      e.preventDefault();
      const nom = e.target.nom.value.slice(0, 300);
      try {
        const rendu = renderTemplate("PASSAGER : " + nom); // 🐞
        $("#erreur").hidden = true; $("#pass").hidden = false; $("#rendu").textContent = rendu;
      } catch (err) { $("#pass").hidden = true; $("#erreur").hidden = false; $("#erreur").textContent = "Erreur du moteur d'impression : " + err.message; }
    };
  };

  pages.fidelite = function () {
    let raw = getCookie("fidelite"), data = null, erreur = null;
    if (raw) { try { data = JSON.parse(fromB64(raw)); } catch (e) { erreur = "Carte de fidélité illisible."; } }
    if (!data) { data = { membre: "invite", statut: "bronze", miles: 1200 }; if (!raw) setCookie("fidelite", toB64(JSON.stringify(data))); }
    const statut = String(data.statut || "").toLowerCase();
    $("#contenu").innerHTML = `
      ${erreur ? `<p class="alert ko">${erreur}</p>` : ""}
      <div class="loyalty ${esc(statut)}"><p class="kicker">Carte membre</p><h2>${esc(data.membre)}</h2>
      <p>Statut <b>${esc(String(data.statut).toUpperCase())}</b> · ${esc(data.miles)} miles</p></div>
      <p>Paliers : Bronze → Argent (25 000 miles) → Or (60 000) → <b>Platine</b> (150 000).</p>
      ${statut === "platine" ? `<p class="alert ok">Bienvenue au salon Platine ! <code>${F("cookie")}</code></p>` : ""}`;
  };

  async function verifyJwt(token) {
    try {
      const [h, p, s = ""] = token.split(".");
      const header = JSON.parse(b64urlDec(h)), payload = JSON.parse(b64urlDec(p));
      const alg = String(header.alg || "").toLowerCase();
      if (alg === "none") return payload; // 🐞
      if (alg === "hs256" && (await hmac(h + "." + p)) === s) return payload;
    } catch (e) {}
    return null;
  }
  pages.equipage = async function () {
    const token = getCookie("jeton_equipage"), z = $("#contenu");
    if (!token) { z.innerHTML = `<p class="alert ko">Aucun jeton. Connectez-vous d'abord (compte démo accepté).</p>`; return; }
    const payload = await verifyJwt(token);
    if (!payload) { z.innerHTML = `<p class="alert ko">Jeton invalide.</p>`; return; }
    z.innerHTML = `<p>Jeton décodé :</p><pre>${esc(JSON.stringify(payload, null, 2))}</pre>` +
      (payload.role === "pilote" ? `<p class="alert ok">Bienvenue dans le cockpit, commandant. <code>${F("jwt")}</code></p>` : `<p class="alert ko">Rôle « ${esc(payload.role)} » : accès refusé.</p>`);
  };

  pages.ctf = function () {
    const render = (msg) => {
      const solved = store.get("solved", []);
      const score = CHALLENGES.filter((c) => solved.includes(c.id)).reduce((a, c) => a + c.points, 0);
      document.querySelectorAll(".score b, #total").forEach((el) => (el.textContent = el.id === "total" ? `${score} / 1400 pts` : score));
      $("#message").innerHTML = msg ? `<p class="alert ${msg[0]}">${msg[1]}</p>` : "";
      $("#chals").innerHTML = CHALLENGES.map((c) => `
        <article class="card chal ${solved.includes(c.id) ? "done" : ""}">
          <header><span class="cat">${c.cat}</span><span class="pts">${c.points} pts · ${c.niveau}</span></header>
          <h3>${solved.includes(c.id) ? "✔ " : ""}${c.nom}</h3>
          <p>${c.desc}${c.lien ? ` <a href="${c.lien}" download>Télécharger le fichier</a>` : ""}</p>
          <details><summary>Indice</summary><p>${esc(c.indice)}</p></details>
          ${solved.includes(c.id) ? "" : `<form class="inline" data-id="${c.id}"><input name="flag" placeholder="NEBULA{...}" autocomplete="off"><button>Valider</button></form>`}
        </article>`).join("");
      document.querySelectorAll("#chals form").forEach((f) => (f.onsubmit = async (e) => {
        e.preventDefault();
        const id = f.dataset.id, ok = (await sha256(f.flag.value.trim())) === _h[id];
        if (ok) { const s = store.get("solved", []); if (!s.includes(id)) s.push(id); store.set("solved", s); }
        render(ok ? ["ok", "Flag correct ! Bon vol 🛫"] : ["ko", "Flag incorrect pour ce défi."]);
      }));
    };
    $("#reset").onclick = () => { if (confirm("Effacer votre progression ?")) { store.del("solved"); render(); } };
    render();
  };

  document.addEventListener("DOMContentLoaded", () => {
    layout();
    const p = document.body.dataset.page;
    if (pages[p]) pages[p]();
  });
})();
