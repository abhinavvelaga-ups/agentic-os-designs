// AgenticOS page core, shared by the Strata, Field and Movement designs:
// content fill, motion switch, scroll progress for the 3D scene, nav state, reveals, tabs, copy buttons.
// The 3D world reads window.AOS.state = { p, vel, mx, my, active }.
(function () {
  "use strict";
  var AOS = window.AOS || (window.AOS = {});
  var REDUCE = !!window.AOS_REDUCE;
  var S = AOS.state = { p: 0, vel: 0, mx: 0, my: 0, active: 0, y: 0 };
  var root = document.documentElement;

  if (AOS.fill) AOS.fill(document);

  // ── motion switch ──
  var motionBtn = document.getElementById("motion");
  if (motionBtn) {
    motionBtn.setAttribute("aria-pressed", REDUCE ? "false" : "true");
    var lbl = motionBtn.querySelector(".motion-label");
    if (lbl) lbl.textContent = REDUCE ? "Motion off" : "Motion on";
    motionBtn.addEventListener("click", function () {
      try { localStorage.setItem("aos-motion", REDUCE ? "on" : "off"); } catch (e) {}
      location.reload();
    });
  }

  // ── in-page links ──
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length < 2) return;
      var el = id === "#top" ? document.body : document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      if (id === "#top") scrollTo({ top: 0, behavior: REDUCE ? "auto" : "smooth" });
      else el.scrollIntoView({ behavior: REDUCE ? "auto" : "smooth" });
      if (el.tabIndex < 0 && id !== "#top") { el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); }
    });
  });

  // ── scroll progress: p = i while section i fills the screen ──
  // A tall section "arrives" when its top reaches the top of the screen and holds until its bottom
  // reaches the bottom, so the scene behind it stays put while you read; the move to the next scene
  // happens in the scroll between the two.
  var scenes = [].slice.call(document.querySelectorAll("[data-scene]"));
  var A = [], B = [];
  function measure() {
    var y0 = scrollY, vh = innerHeight;
    A = []; B = [];
    scenes.forEach(function (s) {
      var r = s.getBoundingClientRect(), top = r.top + y0, d = (r.height - vh) / 2;
      A.push(top + Math.min(d, 0)); B.push(top + Math.max(d, r.height - vh));
    });
    if (!A.length) return;
    A[0] = 0; B[0] = Math.max(0, B[0]);
    var n = A.length, maxY = document.documentElement.scrollHeight - vh;
    for (var i = 0; i < n; i++) {
      var cap = maxY - (n - 1 - i) * 2;
      A[i] = Math.min(A[i], cap); B[i] = Math.max(A[i], Math.min(B[i], cap));
      if (i && A[i] < B[i - 1]) A[i] = B[i - 1];
    }
  }
  function progress(y) {
    for (var i = 0; i < A.length; i++) {
      if (y <= B[i]) return (i === 0 || y >= A[i]) ? i : i - 1 + (y - B[i - 1]) / Math.max(1, A[i] - B[i - 1]);
    }
    return Math.max(0, A.length - 1);
  }
  AOS.sceneCount = scenes.length;
  var navLinks = [].slice.call(document.querySelectorAll("[data-nav]"));
  var lastP = -1, lastY = scrollY, lastT = performance.now();
  function onScroll() {
    var y = scrollY, t = performance.now();
    S.vel = (y - lastY) / Math.max(8, t - lastT) * 16; lastY = y; lastT = t; S.y = y;
    var p = progress(y);
    S.p = p;
    if (Math.abs(p - lastP) > 0.0004) {
      lastP = p;
      var a = Math.round(p);
      if (a !== S.active) {
        S.active = a;
        navLinks.forEach(function (l) {
          var ids = l.getAttribute("data-nav").split(",").map(Number);
          l.classList.toggle("on", ids.indexOf(a) >= 0);
        });
        scenes.forEach(function (s, i) { s.classList.toggle("is-active", i === a); });
        dispatchEvent(new CustomEvent("aos:scene", { detail: a }));
      }
      root.style.setProperty("--p", p.toFixed(4));
      var max = document.documentElement.scrollHeight - innerHeight;
      root.style.setProperty("--progress", max > 0 ? (y / max).toFixed(4) : "0");
      dispatchEvent(new Event("aos:scroll"));
    }
  }
  addEventListener("scroll", onScroll, { passive: true });
  measure(); onScroll();
  function remeasure() { measure(); lastP = -1; onScroll(); }
  AOS.remeasure = remeasure;
  addEventListener("resize", remeasure);
  addEventListener("load", remeasure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
  if ("ResizeObserver" in window) new ResizeObserver(function () { remeasure(); }).observe(document.body);

  // ── pointer, normalised -1..1 ──
  addEventListener("pointermove", function (e) {
    S.mx = e.clientX / innerWidth * 2 - 1; S.my = -(e.clientY / innerHeight * 2 - 1);
    S.px = e.clientX; S.py = e.clientY;
  }, { passive: true });

  // ── reveals ──
  var rv = [].slice.call(document.querySelectorAll(".rv"));
  if (REDUCE || !("IntersectionObserver" in window)) rv.forEach(function (el) { el.classList.add("in"); });
  else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  }

  // ── tabs ──
  document.querySelectorAll('[role="tablist"][data-tabs]').forEach(function (list) {
    var tabs = [].slice.call(list.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
      dispatchEvent(new CustomEvent("aos:tab", { detail: { list: list.getAttribute("data-tabs"), tab: tab.getAttribute("data-tab") } }));
      remeasure();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
        if (!d) return;
        select(tabs[(i + d + tabs.length) % tabs.length], true); e.preventDefault();
      });
    });
  });

  // ── copy buttons ──
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-copy]");
    if (!b) return;
    var code = b.parentElement.querySelector("code");
    if (!code) return;
    var done = function () { b.textContent = "Copied"; b.classList.add("done"); setTimeout(function () { b.textContent = "Copy"; b.classList.remove("done"); }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(code.textContent).then(done, function () {}); else done();
  });

  // ── tiny helpers for the worlds ──
  AOS.clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  AOS.smooth = function (t) { t = AOS.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  AOS.ease = function (t) { t = AOS.clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  // weight of scene i at progress p: 1 when p == i, falling to 0 one scene away
  AOS.near = function (p, i) { return AOS.smooth(1 - Math.abs(p - i)); };
})();
