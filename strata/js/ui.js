// Strata page widgets: the command bar example, the job card you can click through, the depth gauge label.
(function () {
  "use strict";
  var AOS = window.AOS, REDUCE = !!window.AOS_REDUCE;

  // ── command bar: types example requests and their answers ──
  var EX = [
    ["summarize the newest PDF in my Downloads", "A one-page Word summary is next to the PDF.", ["Open", "Copy", "Details"]],
    ["find a free hour with the design team next week", "Tuesday 2:00–3:00 PM is free for all four of you.", ["Draft invite", "Details"]],
    ["remind me every weekday at 5:30 to fill in my timesheet", "Reminder set: weekdays at 5:30 PM.", ["Schedules"]],
    ["what's the latest version of PowerToys?", "Searched the web first: the newest release and its notes, with the source.", ["Copy", "Source"]],
    ["make this more formal", "Rewritten. Paste puts it back into Outlook, replacing your selection.", ["Paste", "Copy"]]
  ];
  var textEl = document.getElementById("barText"), ansEl = document.getElementById("barAnswer");
  AOS.bar = { text: EX[0][0], answer: EX[0][1], phase: 1 };
  function setAnswer(i) {
    ansEl.innerHTML = AOS.esc(EX[i][1]) + " " + EX[i][2].map(function (c) { return '<span class="chip">' + AOS.esc(c) + "</span>"; }).join("");
  }
  if (textEl && ansEl && !REDUCE) {
    var i = 0, k = 0, visible = false;
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(textEl);
    (function loop() {
      if (!visible) { setTimeout(loop, 600); return; }
      var s = EX[i][0];
      if (k === 0) { ansEl.classList.add("hide"); AOS.bar.phase = 0; }
      k += 1;
      textEl.textContent = s.slice(0, k); AOS.bar.text = textEl.textContent;
      if (k < s.length) { setTimeout(loop, 34 + Math.random() * 40); return; }
      setTimeout(function () {
        setAnswer(i); ansEl.classList.remove("hide"); AOS.bar.answer = EX[i][1]; AOS.bar.phase = 1;
        setTimeout(function () { i = (i + 1) % EX.length; k = 0; loop(); }, 3200);
      }, 450);
    })();
  }

  // ── job card: plan → approve → working → done → undo ──
  var body = document.getElementById("jcBody"), acts = document.getElementById("jcActions");
  var PLAN = [["Documents", 14], ["Pictures", 11], ["Installers", 7], ["Archives", 6], ["Other", 4]];
  AOS.card = { state: "plan", progress: 0 };
  function btn(label, primary, fn) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = label;
    if (primary) b.className = "primary";
    b.disabled = true; setTimeout(function () { b.disabled = false; }, 350); // new buttons ignore clicks for a moment
    b.addEventListener("click", fn); acts.appendChild(b); return b;
  }
  function render(state) {
    AOS.card.state = state; acts.innerHTML = "";
    if (state === "plan") {
      body.innerHTML = '<div class="plan">Sort 42 files in Downloads into 5 folders</div><ul>' +
        PLAN.map(function (p) { return "<li><span>" + p[0] + "</span><span>" + p[1] + " files</span></li>"; }).join("") + "</ul>";
      btn("Approve", true, function () { render("work"); });
      btn("Cancel", false, function () { render("cancelled"); });
    } else if (state === "work") {
      body.innerHTML = '<div class="plan">Sorting 42 files…</div><div class="jc-progress"><i id="jcBar"></i></div><div class="small" id="jcNow">Documents</div>';
      var n = 0, bar = document.getElementById("jcBar"), now = document.getElementById("jcNow");
      btn("Stop", false, function () { clearInterval(t); render("plan"); });
      var t = setInterval(function () {
        n += REDUCE ? 42 : 2; AOS.card.progress = Math.min(1, n / 42);
        bar.style.width = (AOS.card.progress * 100) + "%";
        var acc = 0, cur = PLAN[0][0]; for (var j = 0; j < PLAN.length; j++) { acc += PLAN[j][1]; if (n <= acc) { cur = PLAN[j][0]; break; } }
        now.textContent = "Moving into " + cur;
        if (n >= 42) { clearInterval(t); render("done"); }
      }, 90);
    } else if (state === "done") {
      body.innerHTML = '<div class="plan ok">Done. 42 files sorted into 5 folders.</div><ul><li><span>Skipped</span><span>2 still downloading</span></li><li><span>Replaced</span><span>none, ever</span></li></ul>';
      btn("Open folder", true, function () {});
      btn("Undo", false, function () { render("undone"); });
    } else if (state === "undone") {
      body.innerHTML = '<div class="plan">Put back 42 files where they were.</div><ul><li><span>From the undo journal</span><span>42 of 42</span></li></ul>';
      btn("Run again", true, function () { render("plan"); });
    } else if (state === "cancelled") {
      body.innerHTML = '<div class="plan">Cancelled. Nothing was moved.</div>';
      btn("Show the plan again", false, function () { render("plan"); });
    }
  }
  if (body && acts) render("plan");

  // ── depth gauge label ──
  var depth = document.getElementById("depthLabel");
  var LAB = ["L—", "L0–7", "L7", "L6", "L5", "L4", "L3", "L2", "L1", "L0", "SPEC", "SETUP"];
  addEventListener("aos:scene", function (e) { if (depth) depth.textContent = LAB[e.detail] || ""; });
  if (depth) depth.textContent = LAB[AOS.state.active] || "";
})();
