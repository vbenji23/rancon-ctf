site est en ligne sur https://vbenji23.github.io/rancon-ctf/


# 🔒 Rançon — CTF d'analyse de ransomware

> Vendredi, 7 h 52. Les fichiers de l'Imprimerie Duval sont chiffrés par le gang **LYNX**, qui réclame 0,85 BTC.
> Tu es l'analyste d'astreinte du CERT-Seine. **On ne paie jamais.**

CTF jouable dans le navigateur qui mélange **forensic**, **reverse**, **cryptographie** et **traçage de cryptomonnaie** autour d'une même attaque par rançongiciel.

## 🎯 Déroulé

| Chapitre | Thème | Compétences |
|---|---|---|
| 1. Le triage | Note de rançon, journal d'événements | Encodages, lecture de logs Windows/Sysmon, PowerShell `-enc` |
| 2. Le reverse | Pièce jointe piégée, configuration du malware | Analyse d'e-mail (.eml), désobfuscation JS, XOR |
| 3. Récupérer les fichiers | Failles de la crypto du gang | Réutilisation de flux de clé, graine prévisible, RSA mal généré |
| 4. La traque | Site de fuite, blockchain | Recon web, suivi de transactions, OP_RETURN |
| 5. Le rapport | Conclusions de l'incident | Synthèse de l'enquête |

**10 flags · 1 850 points** · format `RANCON{...}` · indices disponibles (−20 % par indice)

## ▶️ Jouer

- En ligne : activer **GitHub Pages** (Settings → Pages → branche `main`, dossier `/`) puis ouvrir `index.html`
- En local : ouvrir `index.html` dans un navigateur (aucun serveur nécessaire)

Outils conseillés : CyberChef, Python 3, un éditeur de texte.

## 🛡️ Sécurité

- L'entreprise, le gang, les personnes et les adresses sont **fictifs**.
- Les échantillons sont **neutralisés** : aucun parcours de disque, aucune suppression, aucune communication réseau. Ils ne peuvent rien chiffrer sur ta machine.
- Les flags sont vérifiés par empreinte SHA-256 : ils ne sont pas en clair dans le code.

## 🧰 Technique

HTML / CSS / JavaScript pur, sans dépendance. Progression sauvegardée dans le navigateur (localStorage).

---
Projet réalisé par **Benjamin Vincenti** — étudiant en cybersécurité à Guardia Cyber School.
