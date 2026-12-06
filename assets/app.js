// Kalibra Studio — petits comportements du site (menu, apparitions, maquettes à l'échelle, formulaire)
(function () {
  const d = document;
  // ombre de l'en-tête au défilement
  const tete = d.querySelector("header.tete");
  const ombre = () => tete && tete.classList.toggle("ombre", scrollY > 8);
  addEventListener("scroll", ombre, { passive: true }); ombre();

  // menu mobile
  const burger = d.querySelector(".burger");
  if (burger) burger.addEventListener("click", () => {
    const o = d.body.classList.toggle("menu-ouvert");
    burger.setAttribute("aria-expanded", o);
  });
  d.querySelectorAll(".deroul>button").forEach(b => b.addEventListener("click", () => {
    const p = b.parentElement; const o = p.classList.toggle("ouvert"); b.setAttribute("aria-expanded", o);
  }));
  addEventListener("keydown", e => { if (e.key === "Escape") { d.body.classList.remove("menu-ouvert"); d.querySelectorAll(".deroul.ouvert").forEach(x => x.classList.remove("ouvert")); } });

  // maquettes réduites à la taille de leur cadre
  const echelle = () => d.querySelectorAll(".vue iframe,.ap iframe").forEach(f => { f.style.transform = `scale(${f.parentElement.clientWidth / 1400})`; });
  addEventListener("resize", echelle); echelle();
  if ("ResizeObserver" in window) { const ro = new ResizeObserver(echelle); d.querySelectorAll(".vue,.ap").forEach(x => ro.observe(x)); }

  // apparition au défilement
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("vu"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    d.querySelectorAll(".rev").forEach(x => io.observe(x));
  } else d.querySelectorAll(".rev").forEach(x => x.classList.add("vu"));

  // formulaire de contact -> messagerie prête à envoyer
  const f = d.getElementById("formulaire");
  if (f) f.addEventListener("submit", e => {
    e.preventDefault();
    const v = n => (f.elements[n].value || "").trim();
    const corps = f.dataset.corps.replace("{nom}", v("nom")).replace("{ent}", v("ent")).replace("{met}", v("met")).replace("{msg}", v("msg"));
    location.href = `mailto:${f.dataset.email}?subject=${encodeURIComponent(f.dataset.sujet + (v("ent") ? " — " + v("ent") : ""))}&body=${encodeURIComponent(corps)}`;
  });
})();
