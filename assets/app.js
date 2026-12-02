// Rançon — logique de l'enquête (les flags ne sont stockés que sous forme de hachés SHA-256)
const CHAPITRES = [
  {
    titre: "Chapitre 1", nom: "Le triage",
    defis: [
      { id: "f1", pts: 50, titre: "La note de rançon",
        desc: "Lis attentivement la note laissée par LYNX. Le groupe demande à la victime de leur renvoyer une « clé de support ». Elle n'est pas vraiment chiffrée…",
        indices: ["Les caractères = à la fin d'une chaîne sont typiques d'un encodage très courant."] },
      { id: "f2", pts: 100, titre: "Effacer les traces",
        desc: "Juste avant de chiffrer, l'attaquant a lancé une commande PowerShell pour empêcher toute restauration. Retrouve-la dans le journal et décode-la.",
        indices: ["Repère l'option -enc dans le journal.", "PowerShell encode ses commandes en Base64… mais pas en UTF-8 (pense UTF-16LE)."] },
    ],
  },
  {
    titre: "Chapitre 2", nom: "Le reverse",
    defis: [
      { id: "f3", pts: 100, titre: "La fausse facture",
        desc: "Tout a commencé par un e-mail. Extrais la pièce jointe de <code>mail_facture.eml</code> et désobfusque le script : l'auteur y a laissé sa signature.",
        indices: ["La pièce jointe est en Base64 dans le fichier .eml.", "Chaque chaîne est en hexadécimal et XORée avec une clé d'un octet : regarde bien la valeur de (0x15<<1)."] },
      { id: "f4", pts: 150, titre: "La configuration du malware",
        desc: "Le CERT a récupéré <code>lockbox_neutralise.js</code>. Sa configuration est chiffrée. Déchiffre-la : elle contient le numéro de build, mais aussi des informations précieuses pour la suite.",
        indices: ["La fonction _k() te donne la clé. Tu peux la recalculer à la main.", "XOR répété avec une clé de 4 caractères, sur des octets écrits en hexadécimal. CyberChef ou 5 lignes de Python suffisent."] },
    ],
  },
  {
    titre: "Chapitre 3", nom: "Récupérer les fichiers",
    defis: [
      { id: "f5", pts: 200, titre: "Le flux réutilisé",
        desc: "Les fichiers « normaux » sont chiffrés en mode rapide. Lis bien comment le flux de clé est généré… puis fouille ce qui a survécu dans les sauvegardes. Déchiffre la comptabilité de novembre.",
        indices: ["Le même flux de clé sert pour tous les fichiers : c'est l'erreur classique du « two-time pad ».", "chiffré XOR clair = flux. Avec un couple clair/chiffré, tu obtiens le flux et tu déchiffres les autres (n'oublie pas l'en-tête de 5 octets)."] },
      { id: "f6", pts: 250, titre: "Le mode « renforcé »",
        desc: "Le coffre de la direction utilise le mode renforcé, que le gang dit incassable. Sa graine dépend pourtant de deux choses que tu peux retrouver.",
        indices: ["Graine = horodatage Unix en secondes + taille des données. Le journal te donne la fenêtre de chiffrement.", "Attention au fuseau : le journal est en heure de Paris (UTC+1), Date.now() est en UTC. Le clair commence par « CONFIDENTIEL »."] },
      { id: "f7", pts: 300, titre: "La clé maître",
        desc: "Le gang se vante de sa clé RSA-1024. Mais les clés « faites maison » ont souvent un défaut. Lis le message caché dans <code>cle_maitre.txt</code>.",
        indices: ["Calcule la racine carrée de n et regarde à quel point p et q en sont proches.", "Factorisation de Fermat : cherche a tel que a² − n soit un carré parfait. Ensuite d = e⁻¹ mod φ(n)."] },
    ],
  },
  {
    titre: "Chapitre 4", nom: "La traque",
    defis: [
      { id: "f9", pts: 200, titre: "Le panneau de l'affilié",
        desc: "Le gang tient un site de fuite. Un affilié y a laissé son propre panneau d'administration. Trouve-le et entre.",
        indices: ["Regarde le code source du site du gang.", "Le mot de passe se trouvait dans la configuration du malware (chapitre 2)."] },
      { id: "f8", pts: 200, titre: "Suivre l'argent",
        desc: "À partir du portefeuille de rançon, suis les fonds dans l'explorateur blockchain jusqu'à la plateforme où l'affilié a encaissé sa part. Une transaction porte un message (OP_RETURN). Attention aux leurres.",
        indices: ["La messagerie de l'affilié dit combien il a pris et par où il est passé.", "Le mixeur est une impasse. Les données OP_RETURN sont en hexadécimal."] },
    ],
  },
];

const SAVE = "rancon_progress_v1";
let etat = { ok: {}, indices: {} };
try { etat = JSON.parse(localStorage.getItem(SAVE)) || etat; } catch (e) {}
const sauver = () => { try { localStorage.setItem(SAVE, JSON.stringify(etat)); } catch (e) {} };

const tousDefis = CHAPITRES.flatMap(c => c.defis).concat([{ id: "f10", pts: 300, indices: [] }]);

function score() {
  let s = 0;
  for (const d of tousDefis) {
    if (!etat.ok[d.id]) continue;
    const pris = etat.indices[d.id] || 0;
    s += Math.round(d.pts * (1 - 0.2 * pris));
  }
  return s;
}

function majEntete() {
  const n = Object.keys(etat.ok).length;
  document.getElementById("score").textContent = score() + " pts";
  document.getElementById("count").textContent = n + " / 10 flags";
  document.getElementById("bar").style.width = (n * 10) + "%";
  document.getElementById("card-f10").classList.toggle("ok", !!etat.ok.f10);
}

function rendu() {
  const root = document.getElementById("chapitres");
  for (const ch of CHAPITRES) {
    const sec = document.createElement("section");
    sec.className = "chap";
    sec.innerHTML = `<h2>${ch.titre} <b>${ch.nom}</b></h2>`;
    for (const d of ch.defis) {
      const card = document.createElement("div");
      card.className = "card" + (etat.ok[d.id] ? " ok" : "");
      card.innerHTML = `
        <div class="head"><h3>${d.titre}</h3><span class="pts">${d.pts} pts</span></div>
        <p>${d.desc}</p>
        <div class="row"><input type="text" placeholder="RANCON{...}" spellcheck="false"><button class="main">Soumettre</button></div>
        <div class="msg"></div>
        ${d.indices.map((t, i) => `<details class="hint" data-i="${i}"><summary>Indice ${i + 1} (−20 % des points)</summary><p>${t}</p></details>`).join("")}`;
      const input = card.querySelector("input"), msg = card.querySelector(".msg");
      const go = () => verifier(d, input.value.trim(), card, msg);
      card.querySelector("button").onclick = go;
      input.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
      card.querySelectorAll("details").forEach(det => {
        const i = +det.dataset.i;
        if ((etat.indices[d.id] || 0) > i) det.open = true;
        det.addEventListener("toggle", () => {
          if (det.open && (etat.indices[d.id] || 0) <= i && !etat.ok[d.id]) {
            etat.indices[d.id] = i + 1; sauver(); majEntete();
          }
        });
      });
      sec.appendChild(card);
    }
    root.appendChild(sec);
  }
}

function verifier(d, valeur, card, msg) {
  if (!valeur) return;
  const h = sha256hex(valeur);
  if (h === CTF_DATA.hashes[d.id]) {
    etat.ok[d.id] = true; sauver(); card.classList.add("ok");
    msg.className = "msg good"; msg.textContent = "✔ Flag validé. Bien joué, analyste.";
  } else if (CTF_DATA.decoys.includes(h)) {
    msg.className = "msg warn"; msg.textContent = "⚠ C'est un leurre laissé par le gang. Continue à chercher.";
  } else if (Object.values(CTF_DATA.hashes).includes(h)) {
    msg.className = "msg warn"; msg.textContent = "Flag valide… mais pas pour ce défi.";
  } else {
    msg.className = "msg bad"; msg.textContent = "✘ Flag incorrect.";
  }
  majEntete();
}

document.getElementById("valider-rapport").onclick = () => {
  const rep = ["q1", "q2", "q3", "q4", "q5"].map(id => document.getElementById(id).value.trim().toLowerCase());
  const joint = rep.join("|");
  const msg = document.getElementById("msg-f10");
  if (sha256hex("check:" + joint) !== CTF_DATA.final.check) {
    msg.className = "msg bad"; msg.textContent = "✘ Rapport refusé : au moins une conclusion est fausse.";
    return;
  }
  const flag = dechiffrer(joint, CTF_DATA.final.data);
  etat.ok.f10 = true; sauver();
  msg.className = "msg good";
  msg.innerHTML = "✔ Rapport validé. L'Imprimerie Duval n'a pas payé un centime.<br>Flag final : <b>" + flag + "</b>";
  majEntete();
};

document.getElementById("reset").onclick = () => {
  if (confirm("Effacer toute ta progression ?")) { etat = { ok: {}, indices: {} }; sauver(); location.reload(); }
};

rendu();
majEntete();
