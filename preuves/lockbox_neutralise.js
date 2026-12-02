/*
 * ============================================================
 *  ÉCHANTILLON « LYNX 2.3 » — récupéré sur SRV-FICHIERS
 *  [CERT-Seine] NEUTRALISÉ : parcours des disques, suppression
 *  et communication réseau RETIRÉS. Seules les routines de
 *  chiffrement et de configuration sont conservées pour analyse.
 * ============================================================
 */
'use strict';

const _c = "15570f15031c05180b5753544c39303a365745544c030c061d1c061a4c4f49565c5b5a5642554b175c5753544c1d1d001e06535b41160d1a431308171a001b111d5b0c0c0f1819180b5a0e151a10470406054b584e570812081c051d0b5753544c1b100c31445e5642554b040f1b0c184c4f495641190c15055a0812081c051d0b5b010003194b584e5719150010052b1e141a074c4f49562907581208461a52200000004c594956191405180b014b4e4e570b175f045e121d00130d0f405a47590d5d0d041318105b18031c5918500102430a0200060f070d415c414c594956001a1d114c4f4956223c3a313458243b272a252d202d470016014b584e570c0c1a5753544c5b050d000d4b584e570a1d0c190c074c4f492f4c365328322935240f071d1509104b584e572d4e322935282d1a04041a144b2942554b161b1c05104c4f49563c342737213b12175e1b0f1d092a111b1c2a0d470d1d001208070c11135714";

function _k() {
  // clé de config : « nuit » écrit à l'envers, puis retourné
  return "tiun".split("").reverse().join("");
}

function _cfg() {
  const k = _k(); let o = [];
  for (let i = 0; i < _c.length; i += 2)
    o.push(parseInt(_c.substr(i, 2), 16) ^ k.charCodeAt((i / 2) % k.length));
  return JSON.parse(Buffer.from(o).toString("utf8"));
}

// ------------------------------------------------------------
//  Flux de clé « rapide » : généré UNE fois au lancement
// ------------------------------------------------------------
const crypto = require("crypto");
const FLUX = crypto.randomBytes(65536);

function chiffrerRapide(donnees) {
  const out = Buffer.alloc(donnees.length);
  for (let i = 0; i < donnees.length; i++) out[i] = donnees[i] ^ FLUX[i];
  return out;
}

// ------------------------------------------------------------
//  Mode « renforcé » pour les fichiers sensibles
// ------------------------------------------------------------
function lcg(graine) {
  let s = graine >>> 0;
  return function () {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
    return (s >>> 16) & 0xff;
  };
}

function chiffrerRenforce(donnees) {
  const graine = Math.floor(Date.now() / 1000) + donnees.length;
  const g = lcg(graine);
  const out = Buffer.alloc(donnees.length);
  for (let i = 0; i < donnees.length; i++) out[i] = donnees[i] ^ g();
  return out;
}

const SENSIBLE = /(coffre|secret|confidentiel|direction)/i;

// Format d'un fichier .lynx :
//   "LYNX" (4 octets) | mode (1 octet : 0x01 rapide, 0x02 renforcé) | données chiffrées
function chiffrerFichier(nom, donnees) {
  const mode = SENSIBLE.test(nom) ? 2 : 1;
  const corps = mode === 2 ? chiffrerRenforce(donnees) : chiffrerRapide(donnees);
  return Buffer.concat([Buffer.from("LYNX"), Buffer.from([mode]), corps]);
}

// [CERT-Seine] parcourirDisques(), supprimerOriginaux(), envoyerC2() : RETIRÉS
module.exports = { _cfg, chiffrerFichier };
