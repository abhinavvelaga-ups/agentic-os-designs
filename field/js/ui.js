// Field page widgets: chapter titles that stretch as they arrive, the job card, the command bar.
(function () {
  "use strict";
  var AOS = window.AOS, S = AOS.state, REDUCE = !!window.AOS_REDUCE;

  // ── titles: Anybody's width axis follows the scroll; full stretch (150) when the chapter is home ──
  // Each title gets the widest stretch that still fits the screen (and a smaller size if even 62 is too wide).
  var titles = [].slice.call(document.querySelectorAll("[data-stretch]"));
  function fit() {
    titles.forEach(function (el) {
      el.style.setProperty("--fs", "1");
      var avail = innerWidth - el.getBoundingClientRect().left - 28, max = 150;
      if (el.hasAttribute("data-fit-col") && innerWidth > 1099) avail = Math.min(avail, el.parentElement.getBoundingClientRect().width);
      el.style.whiteSpace = "nowrap";
      for (; max >= 62; max -= 4) { el.style.setProperty("--w", max); if (el.scrollWidth <= avail) break; }
      if (max < 62) { max = 62; el.style.setProperty("--w", 62); el.style.setProperty("--fs", Math.max(0.5, avail / el.scrollWidth).toFixed(3)); }
      el.style.whiteSpace = "";
      el._max = max;
    });
    stretch();
  }
  function stretch() {
    titles.forEach(function (el) {
      var i = +el.getAttribute("data-stretch"), max = el._max || 130;
      var w = REDUCE ? max : 62 + (max - 62) * AOS.near(S.p, i);
      el.style.setProperty("--w", w.toFixed(1));
    });
  }
  addEventListener("aos:scroll", stretch); addEventListener("resize", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  fit();

  // ── command bar ──
  var EX = ["reply politely saying yes", "make this more formal", "open Notepad and write a packing list", "summarize this", "remind me in 20 minutes to stretch", "search the web for flights to Denver"];
  var bt = document.getElementById("barText");
  AOS.bar = { text: EX[0], typing: 0 };
  if (bt && !REDUCE) {
    var i = 0, k = 0, vis = false;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(bt);
    (function loop() {
      if (!vis) { setTimeout(loop, 500); return; }
      var s = EX[i]; k++;
      bt.textContent = s.slice(0, k); AOS.bar.text = bt.textContent; AOS.bar.typing = performance.now();
      if (k < s.length) setTimeout(loop, 40 + Math.random() * 45);
      else setTimeout(function () { i = (i + 1) % EX.length; k = 0; loop(); }, 2600);
    })();
  }

  // ── job card: plan → approve → working → done → undo ──
  var body = document.getElementById("jcBody"), acts = document.getElementById("jcActions");
  var PLAN = [["Documents", 14], ["Pictures", 11], ["Installers", 7], ["Archives", 6], ["Other", 4]];
  AOS.card = { state: "plan", progress: 0 };
  function btn(label, primary, fn) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = label;
    if (primary) b.className = "primary";
    b.disabled = true; setTimeout(function () { b.disabled = false; }, 350);
    b.addEventListener("click", fn); acts.appendChild(b);
  }
  function render(state) {
    AOS.card.state = state; acts.innerHTML = "";
    dispatchEvent(new CustomEvent("aos:card", { detail: state }));
    if (state === "plan") {
      AOS.card.progress = 0;
      body.innerHTML = '<div class="plan">Sort 42 files in Downloads into 5 folders</div><ul>' + PLAN.map(function (p) { return "<li><span>" + p[0] + "</span><span>" + p[1] + " files</span></li>"; }).join("") + "</ul>";
      btn("Approve", true, function () { render("work"); });
      btn("Cancel", false, function () { render("cancelled"); });
    } else if (state === "work") {
      body.innerHTML = '<div class="plan">Sorting 42 files…</div><div class="jc-progress"><i id="jcBar"></i></div><div class="small" id="jcNow">Documents</div>';
      var n = 0, bar = document.getElementById("jcBar"), now = document.getElementById("jcNow"), t;
      btn("Stop", false, function () { clearInterval(t); render("plan"); });
      t = setInterval(function () {
        n += REDUCE ? 42 : 2; AOS.card.progress = Math.min(1, n / 42); bar.style.width = AOS.card.progress * 100 + "%";
        var acc = 0, cur = PLAN[0][0]; for (var j = 0; j < PLAN.length; j++) { acc += PLAN[j][1]; if (n <= acc) { cur = PLAN[j][0]; break; } }
        now.textContent = "Moving into " + cur;
        if (n >= 42) { clearInterval(t); render("done"); }
      }, 90);
    } else if (state === "done") {
      AOS.card.progress = 1;
      body.innerHTML = '<div class="plan ok">Done. 42 files sorted into 5 folders.</div><ul><li><span>Skipped</span><span>2 still downloading</span></li><li><span>Replaced</span><span>none, ever</span></li></ul>';
      btn("Open folder", true, function () {});
      btn("Undo", false, function () { render("undone"); });
    } else if (state === "undone") {
      AOS.card.progress = 0;
      body.innerHTML = '<div class="plan">Put back 42 files where they were.</div><ul><li><span>From the undo journal</span><span>42 of 42</span></li></ul>';
      btn("Run again", true, function () { render("plan"); });
    } else {
      body.innerHTML = '<div class="plan">Cancelled. Nothing was moved.</div>';
      btn("Show the plan again", false, function () { render("plan"); });
    }
  }
  if (body && acts) render("plan");
})();
