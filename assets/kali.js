// Kali — mascotte qui accompagne la visite + assistante qui répond et prend les demandes (sans IA, sans serveur).
(function () {
  const K = window.KALI; if (!K) return;
  const d = document, LS = sessionStorage;
  const norm = s => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9€£@.+' -]/g, " ").replace(/\s+/g, " ").trim();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const sansEmoji = s => s.replace(/^[^\p{L}\p{N}]+/u, "").trim();

  // ---------- la mascotte (SVG original) ----------
  const SVG = `<svg viewBox="0 0 120 140" aria-hidden="true">
   <ellipse class="k-ombre" cx="60" cy="134" rx="30" ry="5"/>
   <g class="k-corps">
    <line x1="60" y1="22" x2="60" y2="8" stroke="#0d2137" stroke-width="4" stroke-linecap="round"/>
    <circle class="k-antenne" cx="60" cy="7" r="7" fill="#f6c453"/>
    <rect x="18" y="20" width="84" height="70" rx="30" fill="#0d2137"/>
    <rect x="28" y="32" width="64" height="44" rx="20" fill="#eaf2fb"/>
    <g class="k-yeux"><ellipse cx="47" cy="52" rx="6" ry="7.5" fill="#0d2137"/><ellipse cx="73" cy="52" rx="6" ry="7.5" fill="#0d2137"/>
     <circle cx="49" cy="49" r="2" fill="#fff"/><circle cx="75" cy="49" r="2" fill="#fff"/></g>
    <path d="M51 64 Q60 71 69 64" stroke="#0d2137" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <circle cx="38" cy="64" r="4" fill="#f6a3a3" opacity=".7"/><circle cx="82" cy="64" r="4" fill="#f6a3a3" opacity=".7"/>
    <rect x="34" y="88" width="52" height="30" rx="14" fill="#13304d"/>
    <path d="M48 98 l6 0 l-4 6 l6 0" stroke="#f6c453" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="k-bras-g"><rect x="12" y="92" width="22" height="10" rx="5" fill="#0d2137"/></g>
    <g class="k-bras-d"><rect x="86" y="80" width="10" height="24" rx="5" fill="#0d2137"/><circle cx="91" cy="78" r="6" fill="#f6c453"/></g>
    <g class="k-jambes"><rect class="k-j1" x="42" y="114" width="12" height="16" rx="6" fill="#0d2137"/><rect class="k-j2" x="66" y="114" width="12" height="16" rx="6" fill="#0d2137"/></g>
   </g></svg>`;

  const racine = d.createElement("div");
  racine.className = "kali";
  racine.innerHTML = `
   <div class="k-bulle" role="status" aria-live="polite"><button class="k-bulle-x" aria-label="${esc(K.fermer)}">×</button><span></span></div>
   <button class="k-mascotte" aria-label="${esc(K.ouvrir)}" aria-expanded="false">${SVG}<span class="k-point"></span></button>
   <section class="k-chat" aria-label="${esc(K.titre)}" hidden>
    <header><div class="k-av">${SVG}</div><div><b>${esc(K.titre)}</b><small><i></i>${esc(K.statut)}</small></div><button class="k-x" aria-label="${esc(K.fermer)}">×</button></header>
    <div class="k-fil" tabindex="0"></div>
    <div class="k-chips"></div>
    <form class="k-saisie"><input autocomplete="off" placeholder="${esc(K.placeholder)}" aria-label="${esc(K.placeholder)}" maxlength="500"><button aria-label="${esc(K.envoyer)}">➤</button></form>
   </section>`;
  d.body.appendChild(racine);
  const masc = racine.querySelector(".k-mascotte"), bulle = racine.querySelector(".k-bulle"), chat = racine.querySelector(".k-chat");
  const fil = racine.querySelector(".k-fil"), chips = racine.querySelector(".k-chips"), form = racine.querySelector(".k-saisie"), champ = form.querySelector("input");

  // ---------- la mascotte défile avec la page ----------
  let tempo, ouvert = false, bulleFermee = LS.getItem("k-bulle-x") === "1";
  addEventListener("scroll", () => {
    const max = d.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? scrollY / max : 0;
    racine.style.setProperty("--k-y", (p * 38).toFixed(1) + "vh");
    masc.classList.add("marche"); clearTimeout(tempo); tempo = setTimeout(() => masc.classList.remove("marche"), 220);
  }, { passive: true });
  function dire(txt, ms = 6000) {
    if (ouvert || bulleFermee) return;
    bulle.querySelector("span").textContent = txt; bulle.classList.add("vu"); masc.classList.add("saute");
    setTimeout(() => masc.classList.remove("saute"), 700);
    clearTimeout(bulle._t); bulle._t = setTimeout(() => bulle.classList.remove("vu"), ms);
  }
  bulle.querySelector("span").addEventListener("click", () => ouvrir());
  racine.querySelector(".k-bulle-x").addEventListener("click", () => { bulleFermee = true; LS.setItem("k-bulle-x", "1"); bulle.classList.remove("vu"); });
  setTimeout(() => dire(K.bulle_debut, 8000), 3500);
  if ("IntersectionObserver" in window) {
    const dejaDit = new Set();
    const io = new IntersectionObserver(es => es.forEach(e => {
      const k = e.target.dataset.kali;
      if (e.isIntersecting && !dejaDit.has(k) && K.bulles[k]) { dejaDit.add(k); dire(K.bulles[k]); }
    }), { threshold: .45 });
    d.querySelectorAll("[data-kali]").forEach(x => io.observe(x));
  }

  // ---------- le chat ----------
  let lead = null; // {etape, valeurs}
  const hist = JSON.parse(LS.getItem("k-hist") || "[]");
  function memo() { LS.setItem("k-hist", JSON.stringify(hist.slice(-40))); }
  function bulleMsg(qui, html, sauver = true) {
    const m = d.createElement("div"); m.className = "k-msg " + qui; m.innerHTML = html; fil.appendChild(m);
    fil.scrollTop = fil.scrollHeight; if (sauver) { hist.push([qui, html]); memo(); }
  }
  function kaliDit(texte, boutons = [], liens = []) {
    const t = d.createElement("div"); t.className = "k-msg k-elle k-tape"; t.innerHTML = "<i></i><i></i><i></i>"; fil.appendChild(t); fil.scrollTop = fil.scrollHeight;
    setTimeout(() => {
      t.remove();
      bulleMsg("k-elle", esc(texte).replace(/\n/g, "<br>") + liens.map(([l, u, cls]) => `<a class="k-lien ${cls || ""}" href="${u}">${esc(l)}</a>`).join(""));
      montrerChips(boutons);
    }, Math.min(1100, 350 + texte.length * 6));
  }
  function montrerChips(b) {
    chips.innerHTML = ""; b.forEach(x => { const c = d.createElement("button"); c.type = "button"; c.textContent = x; c.onclick = () => recu(x, true); chips.appendChild(c); });
  }
  function choixMetier(question) {
    kaliDit(question, K.metiers.map(m => m.nom).concat([K.autre]));
  }
  function trouverMetier(t) {
    let best = null, n = 0;
    for (const m of K.metiers) { const s = m.mots.filter(w => (" " + t + " ").includes(" " + w + " ") || (w.length > 5 && t.includes(w))).length + (t.includes(norm(m.nom)) ? 3 : 0); if (s > n) { n = s; best = m; } }
    return best;
  }
  function intention(t) {
    let best = null, n = 0;
    for (const [mots, rep, b] of K.intents) {
      const s = mots.filter(w => (" " + t + " ").includes(" " + norm(w) + " ")).reduce((a, w) => a + w.length, 0);
      if (s > n) { n = s; best = [rep, b]; }
    }
    return best;
  }
  function demarrerLead() { lead = { i: 0, v: {} }; poser(); }
  function poser() {
    const [cle, q] = K.lead[lead.i];
    const txt = q.replace("{nom}", (lead.v.nom || "").split(" ")[0]);
    if (cle === "met") kaliDit(txt, K.metiers.map(m => m.nom).concat([K.autre])); else kaliDit(txt);
    setTimeout(() => champ.focus(), 50);
  }
  function suiteLead(t) {
    const cle = K.lead[lead.i][0];
    if (cle === "contact" && !/@.+\.|\d[\d .+-]{6,}/.test(t)) { kaliDit(K.lead_invalide); return; }
    lead.v[cle] = t; lead.i++;
    if (lead.i < K.lead.length) return poser();
    const v = lead.v; lead = null;
    const sujet = K.lead_sujet.replace("{ent}", v.ent), corps = K.lead_corps.replace("{nom}", v.nom).replace("{ent}", v.ent).replace("{met}", v.met).replace("{pb}", v.pb).replace("{contact}", v.contact);
    const mailto = `mailto:david@kalibrastudio.com?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
    kaliDit(K.lead_fin.replace("{nom}", v.nom.split(" ")[0]), [], [[K.lead_btn, mailto, "k-cta"]]);
  }
  function recu(texte, viaChip) {
    texte = (texte || "").trim(); if (!texte) return;
    bulleMsg("moi", esc(texte)); chips.innerHTML = "";
    if (lead) return suiteLead(viaChip ? sansEmoji(texte) : texte);
    const t = norm(sansEmoji(texte));
    // boutons spéciaux
    if (/metier|sector|trade/.test(t) && t.split(" ").length <= 4) return choixMetier(K.chip_metier);
    if (/\b(exemples?|ejemplos?|examples?)\b/.test(t) && t.split(" ").length <= 4) return kaliDit(K.ex_txt, [K.chips_debut[3]], [[K.ex_lien, K.url_exemples]]);
    const m = trouverMetier(t), it = intention(t);
    if (it && it[0] === "__LEAD__" && !m) return demarrerLead();
    if (/\b(maquette|maqueta|mockup|c'est parti|adelante|let's go|oui|si|yes)\b/.test(t) && t.split(" ").length <= 4 && !m) return demarrerLead();
    if (m && (!it || it[0] === "__LEAD__" || t.split(" ").length <= 3)) {
      return kaliDit(K.metier_rep.replace("{m}", m.nom.toLowerCase()).replace("{s}", m.s).replace("{p}", m.p), [K.chips_debut[3], K.chips_debut[0]], [["→ " + K.metier_lien.replace("{m}", m.nom), m.url]]);
    }
    if (it && it[0] !== "__LEAD__") return kaliDit(it[0], it[1]);
    if (K.metiers.some(x => norm(x.nom) === t) || t === norm(K.autre)) return demarrerLead();
    kaliDit(K.defaut, K.chips_defaut);
  }
  form.addEventListener("submit", e => { e.preventDefault(); const v = champ.value; champ.value = ""; recu(v); });

  function ouvrir() {
    ouvert = true; chat.hidden = false; requestAnimationFrame(() => chat.classList.add("ouvert")); bulle.classList.remove("vu");
    masc.setAttribute("aria-expanded", "true"); racine.classList.add("chat-ouvert");
    if (!fil.children.length) {
      if (hist.length) { hist.forEach(([q, h]) => bulleMsg(q, h, false)); montrerChips(K.chips_debut); }
      else kaliDit(K.accueil, K.chips_debut);
    }
    setTimeout(() => champ.focus(), 250);
  }
  function fermer() { ouvert = false; chat.classList.remove("ouvert"); racine.classList.remove("chat-ouvert"); masc.setAttribute("aria-expanded", "false"); setTimeout(() => { if (!ouvert) chat.hidden = true; }, 250); masc.focus(); }
  masc.addEventListener("click", () => ouvert ? fermer() : ouvrir());
  racine.querySelector(".k-x").addEventListener("click", fermer);
  addEventListener("keydown", e => { if (e.key === "Escape" && ouvert) fermer(); });
  d.querySelectorAll("[data-kali-ouvrir]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); ouvrir(); }));
})();
