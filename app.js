"use strict";
const $ = (id) => document.getElementById(id);
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const portrait = matchMedia("(orientation: portrait) and (max-width: 820px)");
const lecteur = $("lecteur");
let onglet = 0, ouvert = -1, enTransition = false, son = true;

function el(tag, props = {}, ...enfants) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...enfants);
  return e;
}

/* ---------- sons ---------- */
const sons = {};
for (const n of ["click", "entermenu", "escape", "navigate", "newmenu"]) {
  sons[n] = new Audio(`sons/${n}.mp3`);
  sons[n].preload = "auto";
}
function jouer(n) {
  if (!son) return;
  sons[n].currentTime = 0;
  sons[n].play().catch(() => {});
}
const ambiance = new Audio("sons/ambiance.flac");
ambiance.loop = true;
// en fond dans le menu, coupée pendant une vidéo ou quand l'onglet est caché
function majAmbiance() {
  if (son && document.body.dataset.ecran === "site" && !lecteur.open && !document.hidden) ambiance.play().catch(() => {});
  else ambiance.pause();
}
document.addEventListener("visibilitychange", majAmbiance);
function basculerSon() {
  son = !son;
  majAmbiance();
  $("sonEtat").textContent = `Son : ${son ? "oui" : "non"}`;
  $("son").setAttribute("aria-pressed", son);
  jouer("click");
}

/* ---------- vidéos de fond ---------- */
function lire(v) { if (!calme) v.play().catch(() => {}); }
function choisirSources() {
  const f = portrait.matches ? "tel" : "pc";
  for (const [id, base] of [["introVideo", "intro"], ["fond", "fond"]]) {
    const v = $(id);
    v.poster = `media/${base}-${f}.jpg`;
    v.autoplay = false;
    v.src = `media/${base}-${f}.mp4`;
  }
  lire(document.body.dataset.ecran === "intro" ? $("introVideo") : $("fond"));
}
portrait.addEventListener("change", choisirSources);
choisirSources();

/* ---------- fenêtres de côté ---------- */
function fenetre(nom, i) {
  const image = nom.endsWith(".jpg");
  const media = image
    ? el("img", { src: `img/${nom}`, alt: "" })
    : el("video", { src: `media/${nom}.mp4`, poster: `media/${nom}.jpg`, muted: true, loop: true, playsInline: true });
  if (!image) lire(media);
  const titre = nom.replace(/^i-/, "").replace(".jpg", "").toUpperCase() + (image ? ".IMG" : ".MOV");
  const f = el("div", { className: "fenetre" }, el("p", { textContent: titre }), media);
  f.dataset.nom = nom;
  f.style.animationDelay = `${i * 90}ms`;
  return f;
}
// Emplacement des 4 fenêtres par onglet : [x %, y %, taille] dans la colonne, puis la fenêtre
// "octane" qui mord sur le menu : [côté, y %, part posée sur le menu en %]
const PLACES = [
  [[10, 3, 1], [85, 62, .8], [75, 22, .85], [20, 100, 1], ["droite", 56, 60]],
  [[90, 10, .85], [0, 48, 1], [5, 0, 1], [95, 70, .8], ["gauche", 88, 55]],
  [[0, 0, .8], [70, 42, 1], [100, 14, .9], [10, 78, 1], ["gauche", 84, 70]],
  [[60, 18, 1], [0, 82, .85], [15, 6, .8], [90, 44, 1], ["droite", 86, 65]],
  [[95, 0, .8], [15, 55, 1], [0, 30, 1], [80, 97, .8], ["droite", 66, 60]],
];
function placer(f, x, y, t) {
  f.style.setProperty("--x", x);
  f.style.setProperty("--y", y);
  f.style.setProperty("--t", t);
}
function majFenetres() {
  const p = CONTENU[onglet];
  const noms = [...p.fenetres];
  const special = p.liste?.[ouvert]?.fenetre;
  if (special) {
    const deja = noms.indexOf(special);
    if (deja >= 0) noms[deja] = noms[2];
    noms[2] = special;
  }
  [[$("gauche"), 0], [$("droite"), 2]].forEach(([cote, d]) => {
    for (let i = 0; i < 2; i++) {
      const actuelle = cote.children[i];
      let f = actuelle;
      if (actuelle?.dataset.nom !== noms[d + i]) {
        f = fenetre(noms[d + i], d + i);
        if (actuelle) actuelle.replaceWith(f); else cote.append(f);
      }
      placer(f, ...PLACES[onglet][d + i]);
    }
  });
  const pop = document.querySelector(".popup");
  if (pop?.dataset.onglet !== String(onglet)) {
    pop?.remove();
    const [cote, y, part] = PLACES[onglet][4], f = fenetre("i-octane", 5);
    f.classList.add("popup");
    f.dataset.onglet = onglet;
    placer(f, part, y, 1);
    $(cote).append(f);
  }
}

/* ---------- pages ---------- */
function lienExterne(nom, href) {
  return el("a", { href, target: "_blank", rel: "noopener noreferrer", textContent: nom, onclick: () => jouer("click") });
}
function tableau(lignes) {
  const dl = el("dl");
  for (const l of lignes) {
    if (l) dl.append(el("dt", { textContent: l[0] }), el("dd", {}, l[2] ? lienExterne(l[1], l[2]) : l[1]));
    else dl.append(el("div", { className: "vide" }));
  }
  return dl;
}
function detail(item) {
  const d = el("div", { className: "detail" }, el("h3", { textContent: item.nom, className: item.fort ? "fort" : "" }), tableau(item.lignes));
  if (item.texte) d.append(el("p", { className: "texte", textContent: item.texte }));
  if (item.actions) {
    d.append(el("div", { className: "actions" }, ...item.actions.map((a) => a.lien
      ? lienExterne(a.nom, a.lien)
      : el("button", { type: "button", textContent: a.nom, onclick: () => ouvrirLecteur(a) }))));
  }
  return d;
}
function afficher() {
  const p = CONTENU[onglet];
  $("titrePage").textContent = p.titre;
  [...$("menu").children].forEach((b, i) => {
    if (i === onglet) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  });
  const page = $("page");
  page.replaceChildren();
  page.scrollTop = 0;
  if (p.lignes) page.append(tableau(p.lignes));
  if (p.texte) page.append(el("p", { className: "texte", textContent: p.texte }));
  if (p.liste) {
    const liste = el("div", { className: "liste" }, ...p.liste.map((it, i) => {
      const b = el("button", { type: "button", onclick: () => ouvrir(i) }, it.fort ? el("b", { className: "fort", textContent: it.nom, title: "Expérience forte" }) : it.nom, el("span", { textContent: it.date }));
      if (it.fort) b.classList.add("phare");
      b.setAttribute("aria-expanded", "false");
      return b;
    }));
    const arbre = el("div", { className: "arbre" }, liste);
    page.append(arbre);
    if (p.liste.length === 1) { // un seul élément : ouvert directement
      ouvert = 0;
      liste.children[0].setAttribute("aria-expanded", "true");
      arbre.append(detail(p.liste[0]));
    }
  }
  majFenetres();
}
function ouvrir(i) {
  ouvert = i === ouvert ? -1 : i;
  const arbre = $("page").querySelector(".arbre");
  arbre.querySelector(".detail")?.remove();
  arbre.querySelectorAll(".liste > button").forEach((b, k) => b.setAttribute("aria-expanded", k === ouvert));
  if (ouvert >= 0) {
    const d = detail(CONTENU[onglet].liste[ouvert]);
    arbre.append(d);
    if (innerWidth <= 760) d.scrollIntoView({ block: "nearest", behavior: calme ? "auto" : "smooth" });
  }
  jouer(ouvert >= 0 ? "newmenu" : "escape");
  majFenetres();
}
function allerA(i) {
  if (i !== onglet) jouer("newmenu");
  onglet = i;
  ouvert = -1;
  afficher();
}

$("menu").append(
  ...CONTENU.map((p, i) => el("button", { type: "button", textContent: p.menu, onclick: () => allerA(i) })),
  el("button", { type: "button", textContent: "Quitter", onclick: quitter }),
);

/* ---------- lecteur vidéo ---------- */
function ouvrirLecteur(a) {
  jouer("click");
  $("lecteurTitre").textContent = a.nom;
  if (a.youtube && !location.protocol.startsWith("http")) {
    // YouTube refuse la lecture intégrée depuis un fichier local
    window.open(`https://www.youtube.com/watch?v=${a.youtube}`, "_blank", "noopener");
    return;
  }
  $("lecteurCorps").replaceChildren(a.youtube
    ? el("iframe", { src: `https://www.youtube-nocookie.com/embed/${a.youtube}?autoplay=1&rel=0`, title: a.nom, allow: "autoplay; encrypted-media; fullscreen; picture-in-picture", allowFullscreen: true, referrerPolicy: "strict-origin-when-cross-origin" })
    : el("video", { src: `media/${a.video}.mp4`, poster: `media/${a.video}.jpg`, controls: true, autoplay: true, playsInline: true }));
  lecteur.showModal();
  majAmbiance();
}
lecteur.addEventListener("close", () => { $("lecteurCorps").replaceChildren(); jouer("escape"); majAmbiance(); });
lecteur.addEventListener("click", (e) => { if (e.target === lecteur) lecteur.close(); });
$("fermer").onclick = () => lecteur.close();

/* ---------- entrée, sortie ---------- */
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
async function entrer() {
  if (enTransition) return;
  enTransition = true;
  jouer("entermenu");
  $("noir").classList.add("actif");
  document.body.dataset.ecran = "site";
  majAmbiance();
  $("introVideo").pause();
  $("site").hidden = false;
  lire($("fond"));
  await attendre(calme ? 100 : 650);
  onglet = 0;
  ouvert = -1;
  $("gauche").replaceChildren();
  $("droite").replaceChildren();
  afficher();
  $("site").classList.add("allume");
  $("noir").classList.remove("actif");
  $("menu").children[0].focus({ focusVisible: false });
  animerParticules();
  enTransition = false;
}
async function quitter() {
  if (enTransition) return;
  enTransition = true;
  jouer("escape");
  $("noir").classList.add("actif");
  await attendre(calme ? 50 : 350);
  $("site").hidden = true;
  $("site").classList.remove("allume");
  $("gauche").replaceChildren();
  $("droite").replaceChildren();
  $("fond").pause();
  document.body.dataset.ecran = "intro";
  majAmbiance();
  lire($("introVideo"));
  $("noir").classList.remove("actif");
  enTransition = false;
}
function retour() {
  if (ouvert >= 0 && CONTENU[onglet].liste.length > 1) {
    const i = ouvert;
    ouvrir(i);
    $("page").querySelectorAll(".liste > button")[i].focus();
  } else if (onglet > 0) {
    allerA(0);
    $("menu").children[0].focus();
  } else quitter();
}
$("entrer").onclick = entrer;
$("retour").onclick = retour;
$("son").onclick = basculerSon;
$("cv").addEventListener("click", () => jouer("click"));

/* ---------- clavier ---------- */
addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (document.body.dataset.ecran === "intro") {
    if (e.key === "Enter" && !e.repeat) { e.preventDefault(); entrer(); }
    return;
  }
  if (lecteur.open || enTransition) return;
  const menu = [...$("menu").children];
  if (e.key === "F2") { e.preventDefault(); if (!e.repeat) $("cv").click(); }
  else if (e.key === "Escape") { e.preventDefault(); if (!e.repeat) retour(); }
  else if (e.key.toLowerCase() === "s") basculerSon();
  else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    const ici = menu.indexOf(document.activeElement);
    const i = ((ici < 0 ? onglet : ici) + (e.key === "ArrowRight" ? 1 : -1) + menu.length) % menu.length;
    menu[i].focus();
    if (i < CONTENU.length) allerA(i); else jouer("navigate"); // Quitter demande Entrée
  } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
    e.preventDefault();
    const sens = e.key === "ArrowDown" ? 1 : -1;
    const cibles = [...$("page").querySelectorAll("button, a")];
    if (!cibles.length) { $("page").scrollBy(0, sens * 60); return; }
    const i = cibles.indexOf(document.activeElement) + sens;
    if (i < 0) menu[onglet].focus();
    else cibles[Math.min(i, cibles.length - 1)].focus();
    jouer("navigate");
  }
});
if (matchMedia("(hover: hover)").matches) {
  document.addEventListener("mouseover", (e) => {
    const b = e.target.closest?.(".menu button, .liste > button, .actions > *, .page a");
    if (b && !b.contains(e.relatedTarget)) jouer(b.matches(".page a") ? "click" : "navigate");
  });
}

/* ---------- grain et particules ---------- */
(function grain() {
  const c = el("canvas", { width: 256, height: 256 });
  const x = c.getContext("2d"), d = x.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) {
    d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255;
    d.data[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  $("grain").style.backgroundImage = `url(${c.toDataURL()})`;
})();

let boucle = 0;
function animerParticules() {
  cancelAnimationFrame(boucle);
  if (calme) return;
  const c = $("particules"), x = c.getContext("2d");
  const pts = Array.from({ length: 70 }, () => ({
    x: Math.random(), y: Math.random(), v: .01 + Math.random() * .03, t: Math.random() < .2 ? 3 : 2, p: Math.random() * 6,
  }));
  let avant = performance.now();
  (function image(t) {
    if ($("site").hidden) return;
    boucle = requestAnimationFrame(image);
    const dt = Math.min(.1, Math.max(0, (t - avant) / 1000));
    avant = t;
    if (c.width !== innerWidth || c.height !== innerHeight) { c.width = innerWidth; c.height = innerHeight; }
    x.clearRect(0, 0, c.width, c.height);
    x.fillStyle = "#b4ffe0";
    for (const p of pts) {
      p.y -= p.v * dt;
      if (p.y < 0) { p.y = 1; p.x = Math.random(); }
      const a = .35 + .35 * Math.sin(t / 700 + p.p), px = Math.round(p.x * c.width), py = Math.round(p.y * c.height);
      x.globalAlpha = a * .25;
      x.fillRect(px - p.t, py - p.t, p.t * 3, p.t * 3);
      x.globalAlpha = a;
      x.fillRect(px, py, p.t, p.t);
    }
  })(avant);
}
