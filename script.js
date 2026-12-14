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
    var page = views[r.route];
    page.classList.remove("ink-in");
    void page.offsetWidth;
    page.classList.add("ink-in");
    var name = r.route === "accueil" ? "Accueil" : h1.textContent.trim();
    topTitle.textContent = name;
    document.title = r.route === "accueil" ? TITLE + " | Développeur full stack" : name + " | " + TITLE;
    setMenu(false, true);
    document.body.classList.toggle("is-home", r.route === "accueil");
    if (window.loomResize) window.loomResize();
    if (r.route === "accueil" && !homeSeen) { homeSeen = true; if (termPlay) termPlay(); playCounts(); }
    if (r.route === "parcours") {
      if (jRoad && !jRoadLen) {
        try { jRoadLen = jRoad.getTotalLength(); } catch (err) {}
      }
      setJourney(jStep);
    }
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
    if (!q) return index.filter(function (x) { return x.type === "Page"; }).concat(index.filter(function (x) { return x.type === "Projet" && /#\/projets\/(mobile-money|lanaya|relayads)/.test(x.href); }));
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
    document.body.classList.toggle("search-open", !!show);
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
  document.addEventListener("mousedown", function (e) {
    if (!document.body.classList.contains("search-open")) return;
    if (box.contains(e.target)) return;
    openList(false);
    input.blur();
  });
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

  /* ---------- Parcours : étapes sur la carte ---------- */
  var jStops = $$(".journey-stop");
  var jPos = {
    koudougou: "247.5 197.9", bobo: "149.0 253.9", ouaga: "290.4 191.7",
    sante: "296.0 122.9", talent: "195.8 190.3", uv: "201.8 155.4"
  };
  var jMe = $("#j-me"), jUp = $("#j-up"), jDown = $("#j-down"), jCount = $("#j-count"), jRoad = $("#j-road");
  var jBf = $("#j-layer-bf"), jOuaga = $("#j-layer-ouaga"), jName = $("#j-map-name"), jTitle = $("#j-map-title");
  var jPanel = $("#j-panel");
  var jStep = 0, jLen = jStops.length, jRoadLen = 0, jLock = false;
  if (jRoad && jRoad.getTotalLength) {
    try { jRoadLen = jRoad.getTotalLength(); } catch (e) { jRoadLen = 0; }
  }
  function jMobile() {
    return window.matchMedia("(max-width: 899px)").matches;
  }
  function scrollStop(stop) {
    if (!stop || !jPanel) return;
    jLock = true;
    var behavior = reduce ? "auto" : "smooth";
    if (jMobile()) {
      var delta = stop.getBoundingClientRect().left - jPanel.getBoundingClientRect().left;
      jPanel.scrollTo({ left: jPanel.scrollLeft + delta, behavior: behavior });
    } else {
      jPanel.scrollTo({ top: stop.offsetTop, behavior: behavior });
    }
    window.setTimeout(function () { jLock = false; }, 450);
  }
  function setJourney(n, fromScroll) {
    if (!jLen) return;
    jStep = Math.max(0, Math.min(jLen - 1, n));
    var stop = jStops[jStep];
    var map = stop.getAttribute("data-map") || "bf";
    var spot = stop.getAttribute("data-spot");
    var inCity = map === "ouaga";
    jStops.forEach(function (el, i) {
      var on = i === jStep;
      el.classList.toggle("is-on", on);
      if (on) el.setAttribute("aria-current", "true");
      else el.removeAttribute("aria-current");
    });
    if (!fromScroll) scrollStop(stop);
    function showSvg(el, on) {
      if (!el) return;
      el.classList.toggle("is-off", !on);
      if (on) el.removeAttribute("hidden");
      else el.setAttribute("hidden", "");
    }
    showSvg(jBf, !inCity);
    showSvg(jOuaga, inCity);
    if (jName) jName.textContent = inCity ? "Ouagadougou" : "Burkina Faso";
    if (jTitle) jTitle.textContent = inCity ? "Carte d’Ouagadougou" : "Carte du Burkina Faso";
    $$(".j-city").forEach(function (el) {
      if (el.getAttribute("data-spot") === spot) el.classList.add("is-here");
      else el.classList.remove("is-here");
    });
    if (jMe) {
      jMe.style.transform = "";
      var scale = jMobile() ? 1.4 : 1;
      jMe.setAttribute("transform", "translate(" + (jPos[spot] || jPos.koudougou) + ") scale(" + scale + ")");
    }
    if (jCount) jCount.textContent = (jStep + 1) + " / " + jLen;
    if (jUp) jUp.disabled = jStep === 0;
    if (jDown) jDown.disabled = jStep === jLen - 1;
    if (jRoad && jRoadLen) {
      var seen = jStep >= 1 ? (jStep >= 2 ? 1 : 0.5) : 0;
      jRoad.classList.toggle("is-on", jStep >= 1 && !inCity);
      jRoad.style.strokeDasharray = String(jRoadLen);
      jRoad.style.strokeDashoffset = String(jRoadLen * (1 - seen));
    }
  }
  if (jUp) jUp.addEventListener("click", function () { setJourney(jStep - 1); });
  if (jDown) jDown.addEventListener("click", function () { setJourney(jStep + 1); });
  jStops.forEach(function (el, i) {
    el.addEventListener("click", function () { setJourney(i); });
  });
  if (jPanel && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      if (jLock) return;
      var best = null, ratio = 0;
      entries.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio > ratio) {
          ratio = e.intersectionRatio;
          best = e.target;
        }
      });
      if (!best) return;
      var i = jStops.indexOf(best);
      if (i >= 0 && i !== jStep) setJourney(i, true);
    }, { root: jPanel, threshold: [0.45, 0.7, 0.9] });
    jStops.forEach(function (el) { io.observe(el); });
  }
  if (jPanel) {
    var jScrollT;
    jPanel.addEventListener("scroll", function () {
      if (jLock || !jMobile()) return;
      window.clearTimeout(jScrollT);
      jScrollT = window.setTimeout(function () {
        var origin = jPanel.getBoundingClientRect().left;
        var best = 0, bestDist = Infinity;
        jStops.forEach(function (el, i) {
          var d = Math.abs(el.getBoundingClientRect().left - origin);
          if (d < bestDist) { bestDist = d; best = i; }
        });
        if (best !== jStep) setJourney(best, true);
      }, 90);
    }, { passive: true });
  }
  document.addEventListener("keydown", function (e) {
    if (parse().route !== "parcours") return;
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); setJourney(jStep - 1); }
    if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); setJourney(jStep + 1); }
  });
  setJourney(0);

  /* ---------- Contact : copier, mailto ---------- */
  var MAIL = "konateaskia1@gmail.com";
  function copyText(text, btn) {
    function mark(ok) {
      var prev = btn.getAttribute("data-label") || btn.textContent;
      btn.setAttribute("data-label", prev);
      btn.textContent = ok ? "Copié" : "Échec";
      btn.classList.toggle("is-copied", ok);
      window.setTimeout(function () {
        btn.textContent = prev;
        btn.classList.remove("is-copied");
      }, 1600);
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;left:-9999px;top:0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      mark(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { mark(true); }).catch(fallback);
    } else fallback();
  }
  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () { copyText(btn.getAttribute("data-copy") || "", btn); });
  });
  var cForm = $("#contact-form");
  var cStatus = $("#c-form-status");
  function showStatus(msg, ok) {
    if (!cStatus) return;
    cStatus.hidden = !msg;
    cStatus.textContent = msg || "";
    cStatus.classList.toggle("is-ok", !!ok);
    cStatus.classList.toggle("is-err", !ok && !!msg);
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
  if (cForm) {
    cForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("#c-name"), from = $("#c-from"), subject = $("#c-subject"), message = $("#c-message");
      var fields = [
        { el: name, ok: name && name.value.trim(), msg: "Indiquez votre nom." },
        { el: from, ok: from && validEmail(from.value.trim()), msg: "Indiquez un e-mail valide." },
        { el: message, ok: message && message.value.trim(), msg: "Écrivez un message." }
      ];
      var firstBad = null;
      fields.forEach(function (f) {
        if (!f.el) return;
        var wrap = f.el.closest(".c-field");
        if (wrap) wrap.classList.toggle("is-bad", !f.ok);
        f.el.setAttribute("aria-invalid", f.ok ? "false" : "true");
        if (!f.ok && !firstBad) firstBad = f;
      });
      if (firstBad) {
        showStatus(firstBad.msg, false);
        firstBad.el.focus();
        return;
      }
      var sub = (subject && subject.value.trim()) || "Message depuis le portfolio";
      var body = "Nom : " + name.value.trim() + "\nE-mail : " + from.value.trim() + "\n\n" + message.value.trim();
      showStatus("", true);
      window.location.href = "mailto:" + MAIL + "?subject=" + encodeURIComponent(sub) + "&body=" + encodeURIComponent(body);
    });
    cForm.addEventListener("input", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var wrap = t.closest(".c-field");
      if (wrap) wrap.classList.remove("is-bad");
      t.removeAttribute("aria-invalid");
      if (cStatus && !cStatus.hidden && cStatus.classList.contains("is-err")) showStatus("", true);
    });
  }

  /* ---------- Navette : tissu mis en cache, navette au pointeur ---------- */
  var loom = $("#loom");
  if (loom && loom.getContext) {
    var lctx = loom.getContext("2d", { alpha: false });
    var lcache = document.createElement("canvas");
    var lcx = lcache.getContext("2d", { alpha: false });
    var lptr = { x: 0.72, y: 0.45, on: false };
    var lrun = false, lraf = 0;
    var lwidths = [26, 74, 12, 110, 18, 46, 150, 8, 34, 88, 16, 58, 22];
    function lpalette() {
      return theme() === "dark"
        ? ["#100d0c", "#9a3418", "#c6a36a", "#f3e6d4", "#1c3834", "#e2b15a", "#3a221c", "#e7d7c3", "#6e2416"]
        : ["#f3ebdd", "#1a120e", "#8e2e1c", "#e7c98a", "#1c3834", "#f7f1e8", "#6b3a22", "#c4a574", "#efe6d8"];
    }
    function buildLoom() {
      var w = loom.clientWidth, h = loom.clientHeight;
      if (w < 2 || h < 2) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      lcache.width = Math.max(1, Math.floor(w * dpr));
      lcache.height = Math.max(1, Math.floor(h * dpr));
      loom.width = lcache.width;
      loom.height = lcache.height;
      lcx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var cols = lpalette();
      lcx.fillStyle = cols[0];
      lcx.fillRect(0, 0, w, h);
      var x = 0, i = 0;
      while (x < w + 40) {
        var bw = lwidths[i % lwidths.length];
        lcx.fillStyle = cols[(i + 1) % cols.length];
        lcx.fillRect(x, 0, bw, h);
        lcx.globalAlpha = 0.16;
        lcx.fillStyle = (i % 2) ? "#f6efe6" : "#1a120e";
        var y;
        for (y = 0; y < h; y += 5) lcx.fillRect(x, y, bw, 1);
        lcx.globalAlpha = 1;
        if (i % 5 === 0) {
          lcx.globalAlpha = 0.7;
          lcx.fillStyle = (i % 10 === 0) ? "#1a120e" : "#f3e6d4";
          for (y = 18; y < h; y += 42) lcx.fillRect(x + bw * 0.32, y, Math.max(3, bw * 0.3), 7);
          lcx.globalAlpha = 1;
        }
        x += bw;
        i++;
      }
      if (reduce) lctx.drawImage(lcache, 0, 0);
    }
    function paintShuttle(t) {
      var w = loom.clientWidth, h = loom.clientHeight;
      if (w < 2 || h < 2) return;
      lctx.drawImage(lcache, 0, 0, loom.width, loom.height, 0, 0, w, h);
      var colsX = 0, i = 0, bw = 0;
      var target = lptr.on ? lptr.x * w : ((t / 2800) % 1) * w;
      while (colsX < w) {
        bw = lwidths[i % lwidths.length];
        if (target >= colsX && target < colsX + bw) break;
        colsX += bw;
        i++;
      }
      var sy = lptr.on ? lptr.y * h : ((t / 3500) % 1) * h;
      lctx.globalAlpha = 0.85;
      lctx.fillStyle = "#f6efe6";
      lctx.fillRect(colsX, sy - 5, bw, 10);
      lctx.globalAlpha = 0.35;
      lctx.fillStyle = "#e7c98a";
      lctx.fillRect(colsX, sy - 14, bw, 4);
      lctx.globalAlpha = 1;
    }
    function lframe(t) {
      if (!lrun) return;
      var view = loom.closest(".view");
      if (view && view.hidden) { lrun = false; return; }
      paintShuttle(t || 0);
      lraf = requestAnimationFrame(lframe);
    }
    function loomResize() {
      buildLoom();
      if (reduce) return;
      if (!lrun) { lrun = true; lraf = requestAnimationFrame(lframe); }
    }
    window.loomResize = loomResize;
    var host = loom.parentElement;
    if (host) {
      host.addEventListener("pointermove", function (e) {
        var r = loom.getBoundingClientRect();
        if (!r.width || !r.height) return;
        lptr.x = (e.clientX - r.left) / r.width;
        lptr.y = (e.clientY - r.top) / r.height;
        lptr.on = true;
      });
      host.addEventListener("pointerleave", function () { lptr.on = false; });
    }
    window.addEventListener("resize", loomResize);
    if ("ResizeObserver" in window && host) new ResizeObserver(loomResize).observe(host);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { lrun = false; cancelAnimationFrame(lraf); }
      else if (!reduce) loomResize();
    });
    themeBtn.addEventListener("click", function () { setTimeout(loomResize, 0); });
    loomResize();
  }

  /* ---------- Bande horizontale : la molette avance, puis la page reprend ---------- */
  if (!reduce) {
    $$(".featured").forEach(function (rail) {
      rail.addEventListener("wheel", function (e) {
        if (window.innerWidth < 900) return;
        if (rail.scrollWidth <= rail.clientWidth + 8) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        var max = rail.scrollWidth - rail.clientWidth;
        var next = rail.scrollLeft + e.deltaY;
        if ((e.deltaY > 0 && rail.scrollLeft >= max - 1) || (e.deltaY < 0 && rail.scrollLeft <= 0)) return;
        e.preventDefault();
        rail.scrollLeft = Math.max(0, Math.min(max, next));
      }, { passive: false });
    });
  }

  /* ---------- Boutons aimantés (hors cartes, le lien y couvre déjà toute la surface) ---------- */
  if (!reduce && window.matchMedia("(pointer: fine)").matches) {
    $$(".hero-actions .pill-btn, .page-head .pill-btn").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.28;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.4;
        btn.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px)";
      });
      btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
    });
  }

  render();
})();
