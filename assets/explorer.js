const { tx: TX, labels: LABELS } = window.CHAIN;
const res = document.getElementById("res");
const fmt = v => v.toFixed(4) + " BTC";
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const lien = (a, type) => `<span class="link" data-${type}="${esc(a)}">${esc(a)}</span>`;
const etiq = a => LABELS[a] ? `<span class="tag">${esc(LABELS[a])}</span>` : "";

function afficherAdresse(a) {
  const liees = TX.filter(t => t.in.some(i => i[0] === a) || t.out.some(o => o[0] === a));
  if (!liees.length) return rien(a);
  let recu = 0, envoye = 0;
  for (const t of liees) {
    t.out.forEach(o => { if (o[0] === a) recu += o[1]; });
    t.in.forEach(i => { if (i[0] === a) envoye += i[1]; });
  }
  res.innerHTML = `<div class="box"><h3 style="margin-top:0">Adresse</h3>
    <div class="mono" style="word-break:break-all">${esc(a)} ${etiq(a)}</div>
    <table style="margin-top:12px"><tr><th>Reçu</th><th>Envoyé</th><th>Solde</th><th>Transactions</th></tr>
    <tr><td>${fmt(recu)}</td><td>${fmt(envoye)}</td><td>${fmt(Math.max(0, recu - envoye))}</td><td>${liees.length}</td></tr></table></div>
    <div class="box"><h3 style="margin-top:0">Historique</h3><table>
    <tr><th>Date</th><th>Transaction</th><th>Sens</th><th>Montant</th></tr>
    ${liees.map(t => {
      const entree = t.out.filter(o => o[0] === a).reduce((s, o) => s + o[1], 0);
      const sortie = t.in.filter(i => i[0] === a).reduce((s, i) => s + i[1], 0);
      return `<tr><td>${t.date}</td><td>${lien(t.txid, "tx")}</td><td>${sortie ? "↗ sortie" : "↘ entrée"}</td><td>${fmt(sortie || entree)}</td></tr>`;
    }).join("")}</table></div>`;
}

function afficherTx(id) {
  const t = TX.find(x => x.txid === id);
  if (!t) return rien(id);
  res.innerHTML = `<div class="box"><h3 style="margin-top:0">Transaction</h3>
    <div class="mono" style="word-break:break-all">${t.txid}</div>
    <p style="color:var(--dim)">Date : ${t.date} · Frais : ${fmt(t.in.reduce((s, i) => s + i[1], 0) - t.out.reduce((s, o) => s + o[1], 0))}</p>
    <div class="io">
      <div>${t.in.map(i => `<div>${lien(i[0], "addr")} ${etiq(i[0])}<br><small>${fmt(i[1])}</small></div>`).join("<br>")}</div>
      <div class="arrow">→</div>
      <div>${t.out.map(o => `<div>${lien(o[0], "addr")} ${etiq(o[0])}<br><small>${fmt(o[1])}</small></div>`).join("<br>")}</div>
    </div>
    ${t.op_return ? `<h4>Sortie OP_RETURN (données brutes)</h4><div class="op">${t.op_return}</div>` : ""}
  </div>`;
}

function rien(q) { res.innerHTML = `<div class="box">Aucun résultat pour <code>${esc(q)}</code>.</div>`; }

function chercher(q) {
  q = q.trim();
  if (!q) return;
  location.hash = q;
  if (/^[0-9a-f]{64}$/i.test(q)) afficherTx(q.toLowerCase()); else afficherAdresse(q);
}

document.getElementById("go").onclick = () => chercher(document.getElementById("q").value);
document.getElementById("q").addEventListener("keydown", e => { if (e.key === "Enter") chercher(e.target.value); });
res.addEventListener("click", e => {
  const el = e.target.closest(".link"); if (!el) return;
  const v = el.dataset.addr || el.dataset.tx;
  document.getElementById("q").value = v; chercher(v);
});
if (location.hash.length > 1) { document.getElementById("q").value = decodeURIComponent(location.hash.slice(1)); chercher(document.getElementById("q").value); }
