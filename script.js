(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var TITLE = "Askia Rachid KONATE";

  /* ---------- Année ---------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Thème ---------- */
  var themeBtn = $("#theme-btn"), themeLabel = $("#theme-label");
  function theme() { return root.getAttribute("data-theme") === "dark" ? "dark" : "light"; }
  function syncTheme() {
    var dark = theme() === "dark";
    themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
    themeLabel.textContent = dark ? "Thème clair" : "Thème sombre";
  }
  syncTheme();
  themeBtn.addEventListener("click", function () {
    var next = theme() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme-v3", next); } catch (e) {}
    syncTheme();
  });

  /* ---------- Terminal (préparé ici, joué à la 1re visite de l'accueil) ---------- */
  var term = $("#term"), termPlay = null;
  if (term && !reduce) {
    var lines = [[]];
    Array.prototype.forEach.call(term.childNodes, function (n) {
      var cls = n.nodeType === 1 ? n.className : "";
      if (cls === "cursor") return;
      (n.textContent || "").split("\n").forEach(function (txt, k) {
        if (k > 0) lines.push([]);
        if (txt !== "") lines[lines.length - 1].push({ cls: cls, text: txt });
      });
    });
    if (!lines[lines.length - 1].length) lines.pop();
    term.textContent = "";
    var cursor = document.createElement("span");
    cursor.className = "cursor";
    term.appendChild(cursor);
    termPlay = function () {
      var li = 0, si = 0, ci = 0, cur = null;
      function put(text, cls) {
        var s = document.createElement("span");
        if (cls) s.className = cls;
        s.textContent = text;
        term.insertBefore(s, cursor);
        return s;
      }
      function step() {
        var line = lines[li];
        if (!line || si >= line.length) {
          if (li >= lines.length - 1) return;
          term.insertBefore(document.createTextNode("\n"), cursor);
          li++; si = 0; ci = 0; cur = null;
          var isCmd = lines[li].some(function (s) { return s.cls === "t-cmd"; });
          return setTimeout(step, isCmd ? 380 : 120);
        }
        var seg = line[si];
        if (seg.cls === "t-cmd") {
          if (!cur) { cur = put("", "t-cmd"); ci = 0; }
          ci++;
          cur.textContent = seg.text.slice(0, ci);
          if (ci >= seg.text.length) { si++; cur = null; setTimeout(step, 240); }
          else setTimeout(step, 50 + Math.random() * 30);
        } else { put(seg.text, seg.cls); si++; setTimeout(step, 0); }
      }
      setTimeout(step, 350);
    };
  }

  /* ---------- Chiffres ---------- */
  var nums = $$(".fig-num");
  function target(el) {
    var sel = el.getAttribute("data-count-of");
    var n = sel ? document.querySelectorAll(sel).length : parseInt(el.getAttribute("data-count"), 10);
    return isNaN(n) ? 0 : n;
  }
  nums.forEach(function (el) {
    var t = target(el);
    if (!t) { var f = el.closest(".fig"); if (f) f.hidden = true; } else el.textContent = String(t);   // chiffre vide : masqué
  });
  function playCounts() {
    if (reduce) return;
    nums.forEach(function (el) {
      var t = target(el), k = 0, n = 22;
      if (!t) return;
      el.textContent = "0";
      var iv = setInterval(function () {
        k++; el.textContent = String(Math.round(t * (1 - Math.pow(1 - k / n, 3))));
        if (k >= n) { clearInterval(iv); el.textContent = String(t); }
      }, 45);
    });
  }

  /* ---------- Routeur par hash ---------- */
  var views = {};
  $$(".view").forEach(function (v) { views[v.getAttribute("data-route")] = v; });
  var navLinks = $$("[data-nav]");
  var topTitle = $("#topbar-title");
  var main = $("#contenu");
  main.setAttribute("tabindex", "-1");
  var homeSeen = false, firstRender = true;

  function parse() {
    var h = location.hash.replace(/^#\/?/, ""), q = "", i = h.indexOf("?");
    if (i > -1) { q = h.slice(i + 1); h = h.slice(0, i); }
    h = h.replace(/\/+$/, "");
    if (!views[h]) h = "accueil";
    return { route: h, focus: (new URLSearchParams(q)).get("focus") };
  }
  function render() {
    var r = parse();
    Object.keys(views).forEach(function (k) { views[k].hidden = (k !== r.route); });
    navLinks.forEach(function (a) {
      if (a.getAttribute("data-nav") === r.route) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    var h1 = $("h1", views[r.route]);
    var name = r.route === "accueil" ? "Accueil" : h1.textContent.trim();
    topTitle.textContent = name;
    document.title = r.route === "accueil" ? TITLE + " | Développeur full stack" : name + " | " + TITLE;
    setMenu(false, true);
    if (r.route === "accueil" && !homeSeen) { homeSeen = true; if (termPlay) termPlay(); playCounts(); }
    window.scrollTo(0, 0);
    if (!firstRender) { try { h1.focus({ preventScroll: true }); } catch (e) {} }
    firstRender = false;
    if (r.focus) {
      var el = document.getElementById(r.focus);
      if (el) {
        el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
        el.classList.add("flash");
        setTimeout(function () { el.classList.remove("flash"); }, 1800);
      }
    }
  }
  window.addEventListener("hashchange", render);
  var skip = $(".skip-link");
  if (skip) skip.addEventListener("click", function (e) { e.preventDefault(); main.focus(); });

  /* ---------- Menu mobile : focus piégé, Échap, aria-expanded ---------- */
  var menuBtn = $("#menu-btn"), sidebar = $("#sidebar"), scrim = $("#scrim"), mainWrap = $(".main");
  function setMenu(open, keepFocus) {
    var was = document.body.classList.contains("menu-open");
    document.body.classList.toggle("menu-open", open);
    scrim.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    if (open) mainWrap.setAttribute("inert", ""); else mainWrap.removeAttribute("inert");
    if (open && !was) { var first = $("a[href]", sidebar); if (first) first.focus(); }
    if (!open && was && !keepFocus) menuBtn.focus();
  }
  menuBtn.addEventListener("click", function () { setMenu(!document.body.classList.contains("menu-open")); });
  scrim.addEventListener("click", function () { setMenu(false); });
  window.addEventListener("resize", function () { if (window.innerWidth >= 900) setMenu(false, true); });
  function menuItems() {
    var list = [menuBtn].concat($$("a[href], button, input", sidebar));
    return list.filter(function (el) { return el.getClientRects().length > 0 && !el.hasAttribute("disabled") && el.tabIndex >= 0; });
  }

  /* ---------- Recherche : pages, projets, technos ---------- */
  var input = $("#search-input"), box = $("#search"), list = $("#search-results");
  var index = [], seen = {};
  function norm(s) { return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function add(item) { if (seen[item.href + item.label]) return; seen[item.href + item.label] = 1; item.n = norm(item.label); item.s = norm(item.stack || ""); index.push(item); }
  $$(".sb-nav a").forEach(function (a) { add({ type: "Page", label: $("span", a).textContent, href: a.getAttribute("href") }); });
  $$("[data-search-project]").forEach(function (el) {
    add({ type: "Projet", label: el.getAttribute("data-search-project"), stack: el.getAttribute("data-search-stack"), href: el.getAttribute("data-search-href") });
  });
  $$("[data-search-tech]").forEach(function (el, i) {
    el.id = el.id || "tech-" + i;
    add({ type: "Techno", label: el.getAttribute("data-search-tech"), href: "#/stack?focus=" + el.id });
  });
  var active = -1, current = [];
  function find(q) {
    q = norm(q.trim());
    if (!q) return index.filter(function (x) { return x.type === "Page"; }).concat(index.filter(function (x) { return x.type === "Projet" && /#\/projets\/(lanaya|relayads)/.test(x.href); }));
    var out = [];
    index.forEach(function (x) {
      var sc = 0;
      if (x.n.indexOf(q) === 0) sc = 3; else if (x.n.indexOf(q) > -1) sc = 2; else if (x.s.indexOf(q) > -1) sc = 1;
      if (sc) out.push({ x: x, sc: sc });
    });
    out.sort(function (a, b) { return b.sc - a.sc; });
    return out.map(function (o) { return o.x; });
  }
  function openList(show) {
    list.hidden = !show;
    input.setAttribute("aria-expanded", show ? "true" : "false");
    if (!show) { active = -1; input.removeAttribute("aria-activedescendant"); }
  }
  function renderList() {
    current = find(input.value).slice(0, 8);
    list.textContent = "";
    if (!current.length) {
      var li = document.createElement("li");
      li.className = "r-empty"; li.setAttribute("role", "presentation");
      li.textContent = "Aucun résultat";
      list.appendChild(li);
    }
    current.forEach(function (x, i) {
      var li = document.createElement("li"), a = document.createElement("a"), t = document.createElement("span");
      li.setAttribute("role", "presentation");
      a.href = x.href; a.id = "res-" + i; a.setAttribute("role", "option"); a.setAttribute("aria-selected", "false"); a.tabIndex = -1;
      t.className = "r-tag"; t.textContent = x.type;
      a.appendChild(t); a.appendChild(document.createTextNode(x.label));
      a.addEventListener("click", function () { input.value = ""; openList(false); input.blur(); });
      li.appendChild(a); list.appendChild(li);
    });
    active = -1;
    openList(true);
  }
  function mark(i) {
    var opts = $$("[role=option]", list);
    opts.forEach(function (o, k) { o.setAttribute("aria-selected", k === i ? "true" : "false"); });
    active = i;
    if (i >= 0 && opts[i]) { input.setAttribute("aria-activedescendant", opts[i].id); opts[i].scrollIntoView({ block: "nearest" }); }
  }
  input.addEventListener("focus", renderList);
  input.addEventListener("input", renderList);
  input.addEventListener("keydown", function (e) {
    var n = current.length;
    if (e.key === "ArrowDown") { e.preventDefault(); if (list.hidden) renderList(); else mark(active + 1 >= n ? 0 : active + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); mark(active <= 0 ? n - 1 : active - 1); }
    else if (e.key === "Enter") {
      var pick = current[active >= 0 ? active : 0];
      if (pick) { e.preventDefault(); input.value = ""; openList(false); input.blur(); location.hash = pick.href; }
    }
  });
  box.addEventListener("focusout", function (e) { if (!box.contains(e.relatedTarget)) openList(false); });
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
      e.preventDefault();
      if (window.innerWidth < 900 && !document.body.classList.contains("menu-open")) setMenu(true);
      input.focus();
      return;
    }
    if (e.key === "Escape") {
      if (!list.hidden) { e.preventDefault(); input.value = ""; openList(false); return; }
      if (document.body.classList.contains("menu-open")) { e.preventDefault(); setMenu(false); }
      return;
    }
    if (e.key === "Tab" && document.body.classList.contains("menu-open")) {
      var items = menuItems(); if (!items.length) return;
      e.preventDefault();
      var i = items.indexOf(document.activeElement);
      i = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i === -1 || i === items.length - 1 ? 0 : i + 1);
      items[i].focus();
    }
  });

  render();
})();
