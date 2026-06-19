/* ============================================================
   Garage des Pagannes — refonte (maquette de démonstration)
   site.js — sélecteur de styles persistant, menu mobile,
   badges « À MODIFIER », révélations au scroll, onglet Tarifs.
   ============================================================ */
(function () {
  "use strict";

  var STYLES = ["essentiel", "signature", "prestige"];
  var STORE_KEY = "gp-style-v2";

  function persist(s) {
    if (STYLES.indexOf(s) === -1) return;
    try { localStorage.setItem(STORE_KEY, s); } catch (e) {}
  }

  /* ---------- 1. Style actif (persistant entre les pages) ---------- */
  function getStyle() {
    // 1) paramètre d'URL (?style=signature) — permet un lien direct vers un style
    try {
      var q = new URLSearchParams(location.search).get("style");
      if (STYLES.indexOf(q) !== -1) return q;
    } catch (e) {}
    // 2) choix mémorisé
    var s;
    try { s = localStorage.getItem(STORE_KEY); } catch (e) {}
    if (STYLES.indexOf(s) !== -1) return s;
    // 3) valeur par défaut posée sur le <body>
    var d = document.body.getAttribute("data-style");
    return STYLES.indexOf(d) !== -1 ? d : "essentiel";
  }
  function setStyle(s) {
    if (STYLES.indexOf(s) === -1) return;
    document.body.setAttribute("data-style", s);
    try { localStorage.setItem(STORE_KEY, s); } catch (e) {}
    syncSwitcher(s);
    // remet le scroll en haut quand on change de proposition sur l'accueil
    var sw = document.querySelector(".style-switch");
    if (sw && document.body.classList.contains("is-home")) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }
  function syncSwitcher(s) {
    document.querySelectorAll("[data-style-btn]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-style-btn") === s);
      b.setAttribute("aria-pressed", b.getAttribute("data-style-btn") === s ? "true" : "false");
    });
  }

  /* ---------- 2. Menu mobile (burger) ---------- */
  function initMobileMenu() {
    var burger = document.querySelector(".nav-burger");
    var nav = document.querySelector(".main-nav");
    if (!burger || !nav) return;
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("nav-locked", open);
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("is-open");
        burger.classList.remove("is-open");
        document.body.classList.remove("nav-locked");
      });
    });
  }

  /* ---------- 3. Badges « À MODIFIER » sur les visuels placeholder ----------
     Tout élément .needs-photo reçoit un rond rouge animé.
     Dès qu'une vraie photo remplace le placeholder (classe retirée), il disparaît. */
  function initPlaceholderBadges() {
    document.querySelectorAll(".needs-photo").forEach(function (el) {
      if (el.querySelector(".photo-badge")) return;
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      var b = document.createElement("span");
      b.className = "photo-badge";
      b.innerHTML = '<span class="photo-badge__dot"></span>À MODIFIER';
      el.appendChild(b);
    });
  }

  /* ---------- 4. Révélation au défilement ---------- */
  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || !els.length) {
      els.forEach(function (e) { e.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- 5. État du header au scroll ---------- */
  function initHeaderScroll() {
    var h = document.querySelector(".site-header");
    if (!h) return;
    function on() { h.classList.toggle("is-scrolled", window.scrollY > 24); }
    on();
    window.addEventListener("scroll", on, { passive: true });
  }

  /* ---------- 6. Onglet Tarifs (accueil) ---------- */
  function initTarifs() {
    var open = document.querySelectorAll("[data-open-tarifs]");
    var close = document.querySelectorAll("[data-close-tarifs]");
    var panel = document.getElementById("tarifs");
    if (!panel) return;
    function show() {
      panel.classList.add("is-open");
      document.body.classList.add("nav-locked");
      panel.scrollTop = 0;
    }
    function hide() {
      panel.classList.remove("is-open");
      document.body.classList.remove("nav-locked");
    }
    open.forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); show(); }); });
    close.forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); hide(); }); });
    if (location.hash === "#tarifs") show();
  }

  /* ---------- 7. Année dynamique dans le footer ---------- */
  function initYear() {
    document.querySelectorAll("[data-year]").forEach(function (e) {
      e.textContent = new Date().getFullYear();
    });
  }

  /* ---------- init ---------- */
  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }
  ready(function () {
    var s = getStyle();
    document.body.setAttribute("data-style", s);
    persist(s); // garantit que le style affiché = le style mémorisé → il suit d'une page à l'autre
    document.querySelectorAll("[data-style-btn]").forEach(function (b) {
      b.addEventListener("click", function () { setStyle(b.getAttribute("data-style-btn")); });
    });
    syncSwitcher(s);
    initMobileMenu();
    initPlaceholderBadges();
    initReveal();
    initHeaderScroll();
    initTarifs();
    initYear();
  });
})();
