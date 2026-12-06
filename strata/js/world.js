// Strata: AgenticOS as an exploded stack of eight glass layers over a blueprint floor.
// Scrolling down the page travels down the stack (L7 You → L0 Windows); layers above the one in focus part.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const AOS = window.AOS, S = AOS.state, REDUCE = !!window.AOS_REDUCE;
const { clamp, smooth, near } = AOS;
const canvas = document.getElementById("gl");

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
} catch (e) {
  document.documentElement.classList.add("no-webgl");
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);

// ── background + environment ──
{
  const c = document.createElement("canvas"); c.width = 4; c.height = 512;
  const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#F8F9FD"); gr.addColorStop(0.55, "#E7EBF4"); gr.addColorStop(1, "#D6DCEA");
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  scene.background = t;
}
scene.fog = new THREE.Fog(0xDEE3EE, 26, 62);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.95;
const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-6, 12, 8); scene.add(key);
scene.add(new THREE.HemisphereLight(0xffffff, 0xC9D0E6, 0.6));

// ── blueprint floor ──
const floor = (() => {
  const N = 2048, c = document.createElement("canvas"); c.width = c.height = N;
  const g = c.getContext("2d");
  g.fillStyle = "#E3E8F2"; g.fillRect(0, 0, N, N);
  const step = N / 64;
  for (let i = 0; i <= 64; i++) {
    g.strokeStyle = i % 8 === 0 ? "rgba(60,72,140,.30)" : "rgba(60,72,140,.11)";
    g.lineWidth = i % 8 === 0 ? 2.2 : 1.2;
    g.beginPath(); g.moveTo(i * step, 0); g.lineTo(i * step, N); g.stroke();
    g.beginPath(); g.moveTo(0, i * step); g.lineTo(N, i * step); g.stroke();
  }
  // registration marks and a dimension line, like a drawing sheet
  g.strokeStyle = "rgba(106,71,255,.55)"; g.lineWidth = 3;
  [[0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7]].forEach(([x, y]) => {
    const X = x * N, Y = y * N; g.beginPath(); g.arc(X, Y, 26, 0, 7); g.moveTo(X - 44, Y); g.lineTo(X + 44, Y); g.moveTo(X, Y - 44); g.lineTo(X, Y + 44); g.stroke();
  });
  g.font = "500 34px 'Martian Mono', monospace"; g.fillStyle = "rgba(60,72,140,.55)";
  g.fillText("AGENTICOS · 0.6.1 · EXPLODED VIEW · 8 LAYERS", N * 0.31, N * 0.275);
  g.fillText("SCALE 1:1 · WINDOWS 10/11", N * 0.31, N * 0.745);
  // soft shadow of the stack
  const sh = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N * 0.16);
  sh.addColorStop(0, "rgba(40,44,90,.28)"); sh.addColorStop(1, "rgba(40,44,90,0)");
  g.fillStyle = sh; g.fillRect(0, 0, N, N);
  // fade edges into the sky
  const fade = g.createRadialGradient(N / 2, N / 2, N * 0.22, N / 2, N / 2, N * 0.5);
  fade.addColorStop(0, "rgba(227,232,242,0)"); fade.addColorStop(1, "rgba(222,227,238,1)");
  g.fillStyle = fade; g.fillRect(0, 0, N, N);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, metalness: 0 }));
  m.rotation.x = -Math.PI / 2; scene.add(m);
  return m;
})();

// ── layer screens (canvas textures drawn every frame for the layer in focus) ──
const CW = 1024, CH = 648;
const INK = "#121527", INK2 = "#474C66", INK3 = "#8A8FAB", VIO = "#6A47FF", BLU = "#138EF2", AMB = "#D98A16", RED = "#C42D43", MINT = "#12A06B";
const FD = "'Bricolage Grotesque', sans-serif", FB = "'Instrument Sans', sans-serif", FM = "'Martian Mono', monospace";
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function panel(g, x, y, w, h, r = 18, fill = "rgba(255,255,255,.92)") {
  g.save(); g.shadowColor = "rgba(30,36,80,.18)"; g.shadowBlur = 24; g.shadowOffsetY = 8;
  rr(g, x, y, w, h, r); g.fillStyle = fill; g.fill(); g.restore();
}
function text(g, s, x, y, size, weight = 500, fam = FB, color = INK, align = "left") {
  g.font = `${weight} ${size}px ${fam}`; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y);
}
function border(g, label) {
  rr(g, 10, 10, CW - 20, CH - 20, 26); g.strokeStyle = "rgba(18,21,39,.16)"; g.lineWidth = 2; g.setLineDash([10, 8]); g.stroke(); g.setLineDash([]);
  text(g, label, 34, 50, 17, 600, FM, "rgba(18,21,39,.55)");
}
function sparkPath(g, cx, cy, s) {
  const P = (x, y) => [cx + (x - 50) * s, cy + (y - 50) * s];
  g.beginPath(); g.moveTo(...P(50, 28.5));
  g.bezierCurveTo(...P(55, 45), ...P(55, 45), ...P(71.5, 50)); g.bezierCurveTo(...P(55, 55), ...P(55, 55), ...P(50, 71.5));
  g.bezierCurveTo(...P(45, 55), ...P(45, 55), ...P(28.5, 50)); g.bezierCurveTo(...P(45, 45), ...P(45, 45), ...P(50, 28.5)); g.closePath();
}
function appIcon(g, x, y, s) {
  const gr = g.createLinearGradient(x, y, x + s, y + s); gr.addColorStop(0, "#7C5CFF"); gr.addColorStop(1, "#1EA0FF");
  rr(g, x, y, s, s, s * 0.24); g.fillStyle = gr; g.fill();
  sparkPath(g, x + s / 2, y + s / 2, s / 100 * 1.1); g.fillStyle = "#fff"; g.fill();
}
function wallpaper(g, alpha = 1) {
  g.save(); g.globalAlpha = alpha; rr(g, 10, 10, CW - 20, CH - 20, 26); g.clip();
  const gr = g.createLinearGradient(0, 0, CW, CH); gr.addColorStop(0, "#CFC6FF"); gr.addColorStop(0.55, "#B9D9FF"); gr.addColorStop(1, "#DDE8FF");
  g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
  [[260, 520, 300, "rgba(255,255,255,.55)"], [820, 140, 260, "rgba(124,92,255,.28)"], [600, 420, 200, "rgba(30,160,255,.22)"]].forEach(([x, y, r, c]) => {
    const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, c); rg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = rg; g.fillRect(0, 0, CW, CH);
  });
  g.restore();
}
function win(g, x, y, w, h, title) {
  panel(g, x, y, w, h, 14);
  g.save(); rr(g, x, y, w, 40, [14, 14, 0, 0]); g.fillStyle = "rgba(236,239,248,.95)"; g.fill(); g.restore();
  text(g, title, x + 18, y + 26, 15, 600, FB, INK2);
  [0, 1, 2].forEach((k) => { g.fillStyle = INK3; g.fillRect(x + w - 30 - k * 26, y + 19, 12, 2); });
}
function bars(g, x, y, w, n, gap = 20, c = "rgba(18,21,39,.12)") {
  for (let i = 0; i < n; i++) { rr(g, x, y + i * gap, w * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.7 + x))), 8, 4); g.fillStyle = c; g.fill(); }
}

const LAYERS = [
  { name: "Windows", note: "unchanged underneath" },
  { name: "Eyes", note: "UI Automation, OCR, screenshots" },
  { name: "Hands", note: "mouse and keyboard, carefully" },
  { name: "Safety", note: "every step is risk-rated" },
  { name: "Agent", note: "45 tools, one loop" },
  { name: "Jobs", note: "right-click, pick a job" },
  { name: "Cards", note: "plan, approve, undo" },
  { name: "You", note: "right-click, type or talk" }
];
const SECTION_FOR = ["#windows", "#eyes", "#hands", "#safety", "#agent", "#jobs", "#cards", "#you"];

const DRAW = [
  // L0 · Windows desktop
  (g, t) => {
    wallpaper(g);
    win(g, 70, 70, 430, 300, "Q4 report.docx — Word"); bars(g, 100, 140, 360, 9, 22);
    win(g, 360, 200, 460, 300, "Invoices.xlsx — Excel");
    g.strokeStyle = "rgba(18,21,39,.12)"; g.lineWidth = 1.5;
    for (let r = 0; r < 9; r++) { g.beginPath(); g.moveTo(375, 268 + r * 24); g.lineTo(805, 268 + r * 24); g.stroke(); }
    for (let c = 0; c < 6; c++) { g.beginPath(); g.moveTo(375 + c * 72, 255); g.lineTo(375 + c * 72, 485); g.stroke(); }
    win(g, 640, 60, 320, 210, "Edge"); bars(g, 664, 126, 260, 5, 24, "rgba(19,142,242,.18)");
    panel(g, 26, CH - 82, CW - 52, 58, 16, "rgba(255,255,255,.82)");
    for (let i = 0; i < 6; i++) { rr(g, CW / 2 - 150 + i * 52, CH - 70, 34, 34, 9); g.fillStyle = ["#2B6FDB", "#1E8E4F", "#E0A11B", "#3B7BD9", "#C2185B", "#5E5CE6"][i]; g.fill(); }
    appIcon(g, CW - 214, CH - 68, 30);
    const now = new Date(); const hh = now.getHours() % 12 || 12, mm = String(now.getMinutes()).padStart(2, "0");
    text(g, `${hh}:${mm} ${now.getHours() < 12 ? "AM" : "PM"}`, CW - 52, CH - 54, 15, 600, FB, INK, "right");
    text(g, now.toLocaleDateString("en-US"), CW - 52, CH - 34, 13, 400, FB, INK2, "right");
    border(g, "L0 · WINDOWS");
  },
  // L1 · Eyes: numbered controls + UI Automation tree
  (g, t) => {
    border(g, "L1 · EYES");
    win(g, 60, 76, 560, 520, "Invoice 2291 — Edge");
    const F = [["Vendor", 140], ["Amount", 210], ["Due date", 280], ["Notes", 350]];
    F.forEach(([l, y]) => { text(g, l, 92, y + 4, 15, 600, FB, INK2); rr(g, 200, y - 20, 380, 36, 8); g.strokeStyle = "rgba(18,21,39,.2)"; g.lineWidth = 2; g.stroke(); });
    rr(g, 200, 420, 120, 42, 10); g.fillStyle = INK; g.fill(); text(g, "Save", 260, 447, 16, 600, FB, "#fff", "center");
    rr(g, 336, 420, 120, 42, 10); g.strokeStyle = INK; g.stroke(); text(g, "Send", 396, 447, 16, 600, FB, INK, "center");
    rr(g, 92, 500, 22, 22, 5); g.stroke(); text(g, "Attach PDF", 126, 517, 15, 500, FB, INK2);
    const boxes = [[196, 118, 388, 44], [196, 188, 388, 44], [196, 258, 388, 44], [196, 328, 388, 44], [196, 416, 128, 50], [332, 416, 128, 50], [88, 496, 120, 30], [70, 84, 540, 32]];
    const shown = REDUCE ? boxes.length : Math.floor((t * 3.2) % (boxes.length + 4));
    boxes.forEach((b, i) => {
      if (i >= shown) return;
      g.strokeStyle = VIO; g.lineWidth = 2.5; rr(g, ...b, 8); g.stroke();
      g.beginPath(); g.arc(b[0] + b[2] - 2, b[1] + 2, 15, 0, 7); g.fillStyle = VIO; g.fill();
      text(g, String(i + 1), b[0] + b[2] - 2, b[1] + 8, 15, 700, FM, "#fff", "center");
    });
    if (!REDUCE) { const sy = 120 + ((t * 140) % 460); const lg = g.createLinearGradient(0, sy - 30, 0, sy); lg.addColorStop(0, "rgba(19,142,242,0)"); lg.addColorStop(1, "rgba(19,142,242,.35)"); g.fillStyle = lg; g.fillRect(64, sy - 30, 552, 30); g.fillStyle = BLU; g.fillRect(64, sy, 552, 2); }
    // UIA tree
    panel(g, 660, 76, 320, 520, 16, "rgba(18,21,39,.9)");
    text(g, "UI AUTOMATION", 684, 112, 14, 600, FM, "#B9A8FF");
    const T = [[0, "Window  'Invoice 2291'"], [1, "Pane  document"], [2, "Edit  'Vendor'"], [2, "Edit  'Amount'"], [2, "Edit  'Due date'"], [2, "Edit  'Notes'"], [2, "Button  'Save'"], [2, "Button  'Send'"], [2, "CheckBox  'Attach PDF'"], [1, "TitleBar"]];
    const hot = Math.floor(t * 1.4) % T.length;
    T.forEach(([d, s], i) => {
      const y = 150 + i * 42, x = 690 + d * 22;
      if (d) { g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 12, y - 30); g.lineTo(x - 12, y - 6); g.lineTo(x - 2, y - 6); g.stroke(); }
      if (i === hot && !REDUCE) { rr(g, x - 6, y - 24, 280 - d * 22, 30, 6); g.fillStyle = "rgba(124,92,255,.45)"; g.fill(); }
      text(g, s, x, y - 3, 13.5, 400, FM, "#E8EAF6");
    });
  },
  // L2 · Hands: cursor path, clicks, typing, keys
  (g, t) => {
    border(g, "L2 · HANDS");
    win(g, 60, 76, 560, 470, "New message — Outlook");
    [["To", 140], ["Subject", 200]].forEach(([l, y]) => { text(g, l, 90, y + 4, 15, 600, FB, INK2); rr(g, 180, y - 20, 410, 36, 8); g.strokeStyle = "rgba(18,21,39,.18)"; g.lineWidth = 2; g.stroke(); });
    text(g, "finance-team", 194, 145, 15, 500, FB, INK);
    const msg = "Quarterly summary for Q4, draft attached";
    const n = REDUCE ? msg.length : Math.floor((t * 9) % (msg.length + 18));
    text(g, msg.slice(0, Math.min(n, msg.length)), 194, 205, 15, 500, FB, INK);
    if (!REDUCE && n < msg.length && (t * 2) % 1 < 0.6) { g.fillStyle = VIO; g.fillRect(196 + g.measureText(msg.slice(0, n)).width, 188, 2, 22); }
    bars(g, 90, 260, 500, 8, 26);
    rr(g, 90, 486, 110, 40, 10); g.fillStyle = "rgba(18,21,39,.08)"; g.fill(); text(g, "Draft", 145, 512, 15, 600, FB, INK2, "center");
    // cursor tour
    const P = [[400, 145], [420, 205], [150, 506], [560, 380]];
    const ph = REDUCE ? 1.2 : (t * 0.55) % P.length, a = Math.floor(ph), f = smooth((ph - a) * 1.6);
    const p0 = P[a], p1 = P[(a + 1) % P.length];
    const cx = p0[0] + (p1[0] - p0[0]) * f, cy = p0[1] + (p1[1] - p0[1]) * f - Math.sin(f * Math.PI) * 60;
    g.strokeStyle = "rgba(106,71,255,.35)"; g.setLineDash([3, 7]); g.lineWidth = 2.5; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.stroke(); g.setLineDash([]);
    if (f >= 0.999) { const r = ((ph - a) * 1.6 - 1) * 90; g.strokeStyle = `rgba(106,71,255,${Math.max(0, 0.7 - r / 90)})`; g.lineWidth = 3; g.beginPath(); g.arc(p1[0], p1[1], 8 + r * 0.6, 0, 7); g.stroke(); }
    g.save(); g.translate(cx, cy); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 30); g.lineTo(8, 23); g.lineTo(14, 36); g.lineTo(19, 34); g.lineTo(13, 21); g.lineTo(23, 21); g.closePath();
    g.fillStyle = "#fff"; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.restore();
    // keyboard
    const rows = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"], ch = msg[Math.max(0, Math.min(n, msg.length) - 1)]?.toUpperCase();
    text(g, "CHECKS THE ACTIVE WINDOW", 660, 120, 13, 600, FM, MINT); text(g, "BEFORE EVERY KEY  ✓", 660, 142, 13, 600, FM, MINT);
    rows.forEach((r, ri) => [...r].forEach((k, ki) => {
      const x = 660 + ki * 32 + ri * 14, y = 330 + ri * 40;
      rr(g, x, y, 28, 32, 6); g.fillStyle = k === ch ? VIO : "rgba(255,255,255,.9)"; g.fill(); g.strokeStyle = "rgba(18,21,39,.15)"; g.lineWidth = 1.5; g.stroke();
      text(g, k, x + 14, y + 21, 13, 600, FM, k === ch ? "#fff" : INK2, "center");
    }));
    rr(g, 690, 452, 230, 30, 6); g.fillStyle = ch === " " ? VIO : "rgba(255,255,255,.9)"; g.fill(); g.stroke();
    text(g, "Ctrl+Alt+Backspace = stop", 660, 540, 13, 500, FM, RED);
  },
  // L3 · Safety
  (g, t) => {
    border(g, "L3 · SAFETY");
    panel(g, 70, 76, 560, 62, 31);
    ["Watch only", "Ask first", "Automatic"].forEach((m, i) => {
      if (i === 1) { rr(g, 76 + i * 184, 82, 180, 50, 25); g.fillStyle = AMB; g.fill(); }
      text(g, m, 166 + i * 184, 114, 17, 600, FB, i === 1 ? "#fff" : INK2, "center");
    });
    panel(g, 70, 170, 560, 300, 18);
    g.fillStyle = AMB; rr(g, 70, 170, 8, 300, [18, 0, 0, 18]); g.fill();
    text(g, "APPROVAL NEEDED", 104, 212, 13, 600, FM, AMB);
    text(g, "Move 12 files to the Recycle Bin?", 104, 250, 26, 700, FD, INK);
    text(g, "Duplicates and old installers in Downloads · 1.8 GB", 104, 284, 15, 400, FB, INK2);
    ["setup-v2 (1).exe", "photo_0231 copy.jpg", "report-final-final.docx"].forEach((f, i) => text(g, "· " + f, 104, 322 + i * 24, 14, 400, FM, INK2));
    const pulse = REDUCE ? 0 : (Math.sin(t * 4) + 1) / 2;
    rr(g, 104, 404, 140, 44, 10); g.fillStyle = VIO; g.fill(); g.strokeStyle = `rgba(106,71,255,${0.35 * pulse})`; g.lineWidth = 8; rr(g, 100, 400, 148, 52, 13); g.stroke();
    text(g, "Approve", 174, 432, 16, 600, FB, "#fff", "center");
    rr(g, 258, 404, 120, 44, 10); g.strokeStyle = "rgba(18,21,39,.25)"; g.lineWidth = 2; g.stroke(); text(g, "Deny", 318, 432, 16, 600, FB, INK, "center");
    // risk gauge
    const cx = 820, cy = 270, R = 120;
    [[Math.PI, Math.PI * 1.33, MINT], [Math.PI * 1.33, Math.PI * 1.66, AMB], [Math.PI * 1.66, Math.PI * 2, RED]].forEach(([a0, a1, c]) => { g.strokeStyle = c; g.lineWidth = 22; g.beginPath(); g.arc(cx, cy, R, a0 + 0.03, a1 - 0.03); g.stroke(); });
    const na = Math.PI + (REDUCE ? 0.55 : 0.5 + 0.12 * Math.sin(t * 1.3)) * Math.PI;
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(na) * (R - 22), cy + Math.sin(na) * (R - 22)); g.stroke();
    g.beginPath(); g.arc(cx, cy, 10, 0, 7); g.fillStyle = INK; g.fill();
    text(g, "RISK", cx, cy + 44, 14, 600, FM, INK2, "center");
    text(g, "delete · 12 files", cx, cy + 70, 15, 500, FB, INK, "center");
    ["format disk", "disable antivirus", "credential dump"].forEach((b, i) => {
      const y = 430 + i * 46; rr(g, 690, y, 260, 36, 8); g.strokeStyle = RED; g.lineWidth = 2; g.stroke(); g.fillStyle = "rgba(196,45,67,.07)"; g.fill();
      text(g, "⊘ " + b, 708, y + 24, 14, 600, FM, RED); g.fillStyle = RED; g.fillRect(708, y + 18, 220, 2);
    });
  },
  // L4 · Agent loop + tool log
  (g, t) => {
    border(g, "L4 · AGENT");
    const cx = 300, cy = 340, R = 190, N = ["Look", "Plan", "Act", "Check"];
    g.strokeStyle = "rgba(18,21,39,.14)"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
    const ph = REDUCE ? 0.5 : (t * 0.45) % 4, act = Math.floor(ph);
    const gr = g.createLinearGradient(cx - R, cy - R, cx + R, cy + R); gr.addColorStop(0, "#7C5CFF"); gr.addColorStop(1, "#1EA0FF");
    g.strokeStyle = gr; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + (ph / 4) * Math.PI * 2); g.stroke(); g.lineCap = "butt";
    N.forEach((s, i) => {
      const a = -Math.PI / 2 + i * Math.PI / 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, on = i === act;
      g.beginPath(); g.arc(x, y, 46, 0, 7); g.fillStyle = on ? VIO : "#fff"; g.fill(); g.strokeStyle = on ? VIO : "rgba(18,21,39,.2)"; g.lineWidth = 3; g.stroke();
      text(g, s, x, y + 6, 17, 700, FD, on ? "#fff" : INK, "center");
    });
    text(g, "45", cx, cy + 14, 64, 800, FD, INK, "center"); text(g, "TOOLS", cx, cy + 44, 14, 600, FM, INK2, "center");
    panel(g, 560, 70, 420, 520, 16, "rgba(18,21,39,.92)");
    const L = ["observe() → 14 controls", "update_plan(4 steps)", "search_files('invoice')", "read_file(invoice-2291.pdf)", "create_document(xlsx)", "web_search('vendor tax id')", "web_fetch(result 1)", "run_parallel(2 sub-tasks)", "mail.draft(reply)", "ask_user('Send it?')", "finish(summary)"];
    const off = REDUCE ? 0 : Math.floor(t * 1.5);
    for (let i = 0; i < 11; i++) {
      const s = L[(i + off) % L.length], y = 116 + i * 42, last = i === 10;
      text(g, last ? "▸" : "·", 584, y, 15, 600, FM, last ? "#7CF0B8" : "#6E7396");
      text(g, s, 606, y, 15, 400, FM, last ? "#fff" : "rgba(232,234,246,.72)");
    }
  },
  // L5 · Jobs: the right-click menu
  (g, t) => {
    border(g, "L5 · JOBS");
    [[70, 120], [170, 150], [90, 260]].forEach(([x, y], i) => {
      rr(g, x - 8, y - 8, 116, 136, 12); g.fillStyle = "rgba(19,142,242,.14)"; g.fill(); g.strokeStyle = "rgba(19,142,242,.6)"; g.lineWidth = 2; g.stroke();
      panel(g, x + 14, y + 4, 72, 90, 8); g.fillStyle = ["#2B6FDB", "#1E8E4F", "#C2185B"][i]; g.fillRect(x + 14, y + 4, 72, 14);
      text(g, ["invoice-2291.pdf", "receipts.xlsx", "scan_004.png"][i], x + 50, y + 116, 11, 500, FB, INK2, "center");
    });
    panel(g, 330, 70, 290, 500, 14);
    const M = ["Open", "Open with", "Share", "Copy as path", "—", "AgenticOS", "—", "Properties"];
    M.forEach((m, i) => {
      const y = 104 + i * 54;
      if (m === "—") { g.fillStyle = "rgba(18,21,39,.1)"; g.fillRect(346, y - 14, 258, 2); return; }
      if (m === "AgenticOS") { rr(g, 342, y - 34, 266, 48, 8); g.fillStyle = "rgba(106,71,255,.12)"; g.fill(); appIcon(g, 354, y - 26, 30); text(g, m, 398, y - 4, 17, 700, FB, INK); text(g, "›", 590, y - 4, 22, 600, FB, INK, "right"); return; }
      text(g, m, 360, y - 4, 16, 500, FB, INK2);
    });
    panel(g, 636, 96, 340, 500, 14);
    const J = AOS.data.jobs.files.map((j) => j[0]);
    const hot = REDUCE ? 2 : Math.floor(t * 1.1) % J.length;
    J.forEach((j, i) => {
      const y = 140 + i * 56;
      if (i === hot) { rr(g, 646, y - 32, 320, 48, 8); g.fillStyle = VIO; g.fill(); }
      text(g, j, 664, y - 2, 17, 600, FB, i === hot ? "#fff" : INK);
    });
  },
  // L6 · Cards near the clock
  (g, t) => {
    wallpaper(g, 0.45); border(g, "L6 · CARDS");
    panel(g, 26, CH - 82, CW - 52, 58, 16, "rgba(255,255,255,.82)");
    appIcon(g, CW - 214, CH - 68, 30); text(g, "4:12 PM", CW - 52, CH - 46, 16, 600, FB, INK, "right");
    const card = (x, y, w, h, title, where) => { panel(g, x, y, w, h, 12, "rgba(251,251,254,.97)"); appIcon(g, x + 18, y + 16, 24); text(g, title, x + 52, y + 35, 16, 700, FB, INK); text(g, where, x + w - 18, y + 35, 13, 400, FB, INK3, "right"); };
    card(560, 54, 420, 150, "Research a topic", "6 sources");
    text(g, "Writing the cited report…", 578, 100, 15, 500, FB, INK2); bars(g, 578, 120, 330, 3, 20, "rgba(19,142,242,.25)");
    card(560, 220, 420, 210, "Tidy up", "Downloads");
    const pr = REDUCE ? 0.62 : (AOS.card && AOS.card.state === "work") ? AOS.card.progress : ((t * 0.18) % 1.25);
    const done = pr >= 1;
    text(g, done ? "Done. 42 files sorted into 5 folders." : "Sort 42 files into 5 folders", 578, 270, 16, 600, FB, done ? MINT : INK);
    rr(g, 578, 290, 384, 8, 4); g.fillStyle = "rgba(18,21,39,.08)"; g.fill();
    const gr = g.createLinearGradient(578, 0, 962, 0); gr.addColorStop(0, "#7C5CFF"); gr.addColorStop(1, "#1EA0FF");
    rr(g, 578, 290, 384 * Math.min(1, pr), 8, 4); g.fillStyle = gr; g.fill();
    [[done ? "Open folder" : "Approve", true], [done ? "Undo" : "Cancel", false]].forEach(([l, p], i) => { rr(g, 578 + i * 150, 330, 136, 44, 8); g.fillStyle = p ? VIO : "#fff"; g.fill(); g.strokeStyle = "rgba(18,21,39,.15)"; g.lineWidth = 1.5; g.stroke(); text(g, l, 646 + i * 150, 358, 15, 600, FB, p ? "#fff" : INK, "center"); });
    card(560, 446, 420, 104, "Reminder", "now");
    text(g, "Call the bank", 578, 500, 17, 600, FB, INK);
    ["Done", "Snooze 10 min"].forEach((l, i) => { rr(g, 760 + i * 92 - (i ? 0 : 0), 482, i ? 118 : 80, 34, 8); g.strokeStyle = "rgba(18,21,39,.2)"; g.stroke(); text(g, l, 800 + i * 99, 504, 13, 600, FB, INK, "center"); });
    panel(g, 60, 90, 440, 400, 14); text(g, "AgenticOS", 84, 128, 17, 700, FB, INK); text(g, "Details", 476, 128, 13, 500, FM, VIO, "right");
    ["Tidy up · Downloads", "Research · e-bikes vs scooters", "Meeting prep · 2:00 PM", "Extract to Excel · 18 receipts", "Health check · this PC"].forEach((s, i) => {
      const y = 170 + i * 60; rr(g, 84, y, 392, 46, 8); g.fillStyle = "rgba(18,21,39,.04)"; g.fill();
      g.beginPath(); g.arc(106, y + 23, 6, 0, 7); g.fillStyle = i === 0 ? AMB : MINT; g.fill(); text(g, s, 124, y + 28, 14, 500, FB, INK);
    });
  },
  // L7 · You: command bar + voice
  (g, t) => {
    border(g, "L7 · YOU");
    const s = (AOS.bar && AOS.bar.text) || "summarize the newest PDF in my Downloads";
    panel(g, 112, 170, 800, 100, 22);
    g.strokeStyle = "rgba(106,71,255,.25)"; g.lineWidth = 6; rr(g, 108, 166, 808, 108, 25); g.stroke();
    appIcon(g, 140, 198, 44);
    g.font = `500 26px ${FB}`; let shown = s; while (g.measureText(shown).width > 640 && shown.length > 4) shown = "…" + shown.slice(2);
    text(g, shown, 204, 230, 26, 500, FB, INK);
    if (REDUCE || (t * 1.8) % 1 < 0.55) { g.fillStyle = VIO; g.fillRect(208 + g.measureText(shown).width, 204, 3, 34); }
    if (AOS.bar && AOS.bar.phase) text(g, AOS.bar.answer || "", 140, 318, 18, 500, FB, INK2);
    const W0 = 112, Y0 = 430;
    for (let i = 0; i < 64; i++) {
      const a = REDUCE ? 0.4 : Math.abs(Math.sin(t * 3 + i * 0.35) * Math.sin(t * 1.3 + i * 0.11));
      const h = 10 + a * 90, x = W0 + i * 12.5;
      rr(g, x, Y0 - h / 2, 7, h, 3.5); g.fillStyle = i % 2 ? "rgba(106,71,255,.75)" : "rgba(19,142,242,.75)"; g.fill();
    }
    ["Ctrl+Alt+Space  type", "Ctrl+Alt+Shift+Space  talk", "Ctrl+Alt+Backspace  stop"].forEach((k, i) => { rr(g, 112 + i * 272, 540, 256, 44, 10); g.fillStyle = "rgba(255,255,255,.9)"; g.fill(); text(g, k, 128 + i * 272, 568, 13, 600, FM, i === 2 ? RED : INK); });
  }
];

// ── the slabs ──
const W = 5.2, H = 0.14, D = 3.4;
const slabGeo = new RoundedBoxGeometry(W, H, D, 4, 0.07);
const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(W - 0.02, H, D - 0.02));
const TINT = ["#E8ECFF", "#E6F1FF", "#ECE8FF", "#FFF1DE", "#EDE8FF", "#E6F2FF", "#EEEBFF", "#E8F0FF"];
const slabs = [];
const stack = new THREE.Group(); scene.add(stack);
for (let i = 0; i < 8; i++) {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, transmission: 1, thickness: 0.55, roughness: 0.1, ior: 1.46, dispersion: 3.5,
    iridescence: 0.4, iridescenceIOR: 1.3, iridescenceThicknessRange: [180, 520],
    clearcoat: 1, clearcoatRoughness: 0.06, attenuationColor: new THREE.Color(TINT[i]), attenuationDistance: 1.6, specularIntensity: 1
  });
  const slab = new THREE.Mesh(slabGeo, mat); g.add(slab);
  const edges = new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: 0x8890B8, transparent: true, opacity: 0.38 })); g.add(edges);
  const cv = document.createElement("canvas"); cv.width = CW; cv.height = CH;
  const ctx = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const screenMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.22, D - 0.22), screenMat);
  screen.rotation.x = -Math.PI / 2; screen.position.y = H / 2 + 0.006; screen.renderOrder = 2 + i; g.add(screen);
  stack.add(g);
  slabs.push({ g, mat, screen, screenMat, ctx, tex, y: 0, last: -1, op: 1 });
}
function paint(i, t) { const s = slabs[i]; s.ctx.clearRect(0, 0, CW, CH); DRAW[i](s.ctx, t); s.tex.needsUpdate = true; s.last = t; }

// ── the spark in its orbit (the app icon, in glass and enamel) ──
const spark = new THREE.Group(); scene.add(spark);
{
  const k = 1 / 21.5, P = (x, y) => new THREE.Vector2((x - 50) * k, -(y - 50) * k);
  const sh = new THREE.Shape(); sh.moveTo(...P(50, 28.5).toArray());
  const bz = (a, b, c) => sh.bezierCurveTo(...P(...a).toArray(), ...P(...b).toArray(), ...P(...c).toArray());
  bz([55, 45], [55, 45], [71.5, 50]); bz([55, 55], [55, 55], [50, 71.5]); bz([45, 55], [45, 55], [28.5, 50]); bz([45, 45], [45, 45], [50, 28.5]);
  const starGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.05, bevelSegments: 6, curveSegments: 24 });
  starGeo.center();
  const white = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04, iridescence: 0.5, iridescenceIOR: 1.4, emissive: 0xffffff, emissiveIntensity: 0.12 });
  spark.add(new THREE.Mesh(starGeo, white));
  // the orbit: a 290° arc from 22° clockwise, leaving a gap at the upper right where the moon sits
  const R = 31.5 * k, a0 = THREE.MathUtils.degToRad(22), a1 = THREE.MathUtils.degToRad(22 - 290);
  class Arc extends THREE.Curve { getPoint(u, v = new THREE.Vector3()) { const a = a0 + (a1 - a0) * u; return v.set(Math.cos(a) * R, Math.sin(a) * R, 0); } }
  const tube = new THREE.TubeGeometry(new Arc(), 160, 3.3 * k, 20, false);
  const cols = [], uv = tube.attributes.uv, c0 = new THREE.Color("#7C5CFF"), c1 = new THREE.Color("#1EA0FF"), cc = new THREE.Color();
  for (let i = 0; i < uv.count; i++) { cc.copy(c0).lerp(c1, uv.getX(i)); cols.push(cc.r, cc.g, cc.b); }
  tube.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  const enamel = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.18, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 });
  spark.add(new THREE.Mesh(tube, enamel));
  const cap = (a, col) => { const m = new THREE.Mesh(new THREE.SphereGeometry(3.3 * k, 20, 12), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.18, clearcoat: 1 })); m.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); return m; };
  spark.add(cap(a0, "#7C5CFF"), cap(a1, "#1EA0FF"));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(6.6 * k, 32, 20), white);
  moon.position.set(17.62 * k, 26.12 * k, 0);
  spark.add(moon);
  spark.scale.setScalar(0.56);
}

// ── tool beads: 45 tools, orbiting the agent layer in their 8 groups ──
const GROUP_COL = ["#6A47FF", "#138EF2", "#12A06B", "#D98A16", "#E0457B", "#00A3C4", "#8A6CFF", "#121527"];
const beads = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.085, 2), new THREE.MeshPhysicalMaterial({ roughness: 0.15, clearcoat: 1, metalness: 0.1 }), 45);
const beadAng = [];
{
  let k = 0; const total = 45 + 8 * 1.6; let acc = 0;
  AOS.data.tools.forEach((grp, gi) => {
    grp[1].forEach(() => { beadAng.push((acc / total) * Math.PI * 2); beads.setColorAt(k, new THREE.Color(GROUP_COL[gi])); acc += 1; k++; });
    acc += 1.6;
  });
}
beads.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
scene.add(beads);

// ── actions falling through the safety layer ──
const NA = 40;
const acts = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 16, 10), new THREE.MeshBasicMaterial({ toneMapped: false }), NA);
acts.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
const actSeed = Array.from({ length: NA }, (_, i) => ({ x: (Math.random() - 0.5) * (W - 0.8), z: (Math.random() - 0.5) * (D - 0.8), ph: Math.random(), bad: i % 5 === 0 }));
scene.add(acts);
const C_OK = new THREE.Color("#138EF2"), C_BAD = new THREE.Color("#C42D43"), C_NEW = new THREE.Color("#6A47FF");

// ── camera keyframes per scene: explode, focus layer, dim, yaw, pitch, distance, horizontal shift ──
const KF_DESK = [
  [0.32, 8, 0, 0.78, 0.36, 18.5, 0.19, 1.1],
  [1.00, 8, 0, 0.62, 0.30, 22.5, 0.05, 0.7],
  [1.00, 7, 0.8, 0.55, 0.64, 8.8, 0.2],
  [1.00, 6, 0.8, -0.60, 0.60, 8.4, -0.2],
  [1.00, 5, 0.8, 0.60, 0.64, 8.6, 0.21],
  [1.00, 4, 0.8, -0.70, 0.42, 10.8, -0.21],
  [1.00, 3, 0.8, 0.55, 0.36, 9.8, 0.21],
  [1.00, 2, 0.8, -0.55, 0.62, 8.4, -0.2],
  [1.00, 1, 0.8, 0.60, 0.64, 8.4, 0.2],
  [1.00, 0, 0.8, -0.50, 0.78, 9.0, -0.2],
  [0.14, 8, 0, 2.30, 1.08, 17.0, 0, 0],
  [0.32, 8, 0, 3.95, 0.36, 18.5, 0.19, 1.1]
];
let mobile = false;
function kf(i) {
  const k = KF_DESK[clamp(i, 0, KF_DESK.length - 1)];
  if (!mobile) return k;
  // phones and tablets: no side shift. The model is lifted into the band above the copy in
  // screen space (setViewOffset in frame), so the distance only decides its size:
  // whole-stack views fit the band's height, single-layer close-ups fit the screen's width.
  if (k[1] >= 8) return [k[0], k[1], k[2], k[3], k[4] + 0.08, k[5] * 2.5 * (1 + (k[0] - 0.32) * 0.25), 0, k[7] || 0];
  return [k[0], k[1], k[2], k[3], k[4] + 0.08, k[5] * 1.7 * Math.max(1, 0.75 / camera.aspect), 0, 0];
}
function lerpKF(p) {
  const i = Math.floor(p), f = AOS.ease(p - i), a = kf(i), b = kf(i + 1);
  return Array.from({ length: 8 }, (_, j) => (a[j] || 0) + ((b[j] || 0) - (a[j] || 0)) * f);
}
function layerY(i, e, fz) {
  const sp = 0.22 + 1.08 * e;
  const lift = fz < 8 ? 4.8 * smooth((i - fz) * 1.4) : 0;
  return (i - 3.5) * sp + lift;
}

// ── callouts: leader lines from each layer to a label column ──
const coWrap = document.getElementById("callouts"), svg = document.getElementById("leaders");
const cos = LAYERS.map((L, i) => {
  const el = document.createElement("div"); el.className = "co";
  el.innerHTML = `<b>L${i}</b>${L.name}<span>${L.note}</span>`;
  el.addEventListener("pointerenter", () => { AOS.hot = i; el.classList.add("hot"); });
  el.addEventListener("pointerleave", () => { AOS.hot = -1; el.classList.remove("hot"); });
  el.addEventListener("click", () => { const s = document.querySelector(SECTION_FOR[i]); if (s) s.scrollIntoView({ behavior: REDUCE ? "auto" : "smooth" }); });
  coWrap.appendChild(el);
  const line = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
  const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle"); dot.setAttribute("r", "3.5");
  svg.appendChild(line); svg.appendChild(dot);
  return { el, line, dot };
});
AOS.hot = -1;
const v3 = new THREE.Vector3();
function project(x, y, z) { v3.set(x, y, z).applyMatrix4(stack.matrixWorld).project(camera); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight, v3.z]; }
function updateCallouts(p) {
  if (mobile) return;
  const w = near(p, 1);
  cos.forEach((c, i) => {
    if (w < 0.04) { c.el.style.transform = "translate(-9999px,0)"; c.line.setAttribute("points", ""); c.dot.setAttribute("cx", -99); return; }
    const y = slabs[i].y;
    const corners = [[W / 2, y, -D / 2], [W / 2, y, D / 2], [-W / 2, y, D / 2], [-W / 2, y, -D / 2]].map((q) => project(...q));
    const a = corners.reduce((m, q) => (q[0] > m[0] ? q : m));
    const lx = Math.max(a[0] + 60, innerWidth * 0.7), ly = a[1];
    c.el.style.opacity = w.toFixed(3);
    c.el.style.transform = `translate(${lx.toFixed(1)}px, ${(ly - 14).toFixed(1)}px)`;
    c.line.setAttribute("points", `${a[0].toFixed(1)},${a[1].toFixed(1)} ${(lx - 8).toFixed(1)},${ly.toFixed(1)}`);
    c.line.style.opacity = (w * 0.55).toFixed(3);
    c.dot.setAttribute("cx", a[0].toFixed(1)); c.dot.setAttribute("cy", a[1].toFixed(1)); c.dot.style.opacity = w.toFixed(3);
  });
}

// ── frame ──
let sp = S.p, t = 0, last = performance.now(), yawDrift = 0;
const target = new THREE.Vector3(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3();
let mx = 0, my = 0;
function resize() {
  const w = innerWidth, h = innerHeight;
  mobile = w < 1100; // phones and tablets: the model sits above the copy, never beside it
  if (!mobile) camera.clearViewOffset();
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener("resize", resize); resize();

function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (!REDUCE) t += dt;
  sp = REDUCE ? S.p : sp + (S.p - sp) * Math.min(1, dt * 4.2);
  const [e, fz, dim, yaw0, pit, dist, shift, tyOff] = lerpKF(sp);
  const heroW = Math.max(near(sp, 0), near(sp, 11));
  if (!REDUCE) yawDrift += dt * 0.06 * heroW;
  mx += ((S.mx || 0) - mx) * Math.min(1, dt * 3); my += ((S.my || 0) - my) * Math.min(1, dt * 3);

  // layers
  let ty = 0;
  for (let i = 0; i < 8; i++) {
    const s = slabs[i];
    s.y = layerY(i, e, fz) + (AOS.hot === i ? 0.18 : 0);
    s.g.position.y = s.y;
    const focus = fz < 8 ? near(fz, i) : 1;
    const op = 1 - dim * (1 - focus) * 0.78;
    s.op += (op - s.op) * Math.min(1, dt * 6);
    s.screenMat.opacity = AOS.hot >= 0 && sp > 0.6 && sp < 1.4 ? (AOS.hot === i ? 1 : 0.35) : s.op;
  }
  if (fz < 8) { const a = Math.floor(fz), b = Math.min(7, a + 1), f = fz - a; ty = (layerY(a, e, fz) * (1 - f) + layerY(b, e, fz) * f) * clamp(8 - fz, 0, 1); }
  stack.rotation.y = yawDrift * 0.4;
  floor.position.y = layerY(0, e, 8) - 1.7 - (fz < 8 ? 0 : 0);

  // camera
  const yaw = yaw0 + yawDrift * 0.6 + mx * 0.05, pitch = clamp(pit + my * 0.03, 0.05, 1.35);
  target.set(0, ty + (tyOff || 0), 0);
  camera.position.set(target.x + Math.sin(yaw) * Math.cos(pitch) * dist, target.y + Math.sin(pitch) * dist, target.z + Math.cos(yaw) * Math.cos(pitch) * dist);
  camera.lookAt(target);
  // filmOffset moves the view window; this puts the subject `shift` of the screen width to the right
  camera.filmOffset = -shift * 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect * camera.getFilmWidth();
  // phones and tablets: centre the model in the band between the nav (58px) and the copy (nav + 36vh)
  if (mobile) camera.setViewOffset(innerWidth, innerHeight, 0, 0.32 * innerHeight - 58, innerWidth, innerHeight);
  // the small-screen camera stands further back, so the fog starts from the camera, not from fixed depths
  scene.fog.near = mobile ? dist + 8 : 26; scene.fog.far = mobile ? dist + 44 : 62;
  camera.updateProjectionMatrix();

  // spark floats above the top layer
  const topY = slabs[7].y;
  spark.position.set(0, topY + 2.25 + Math.sin(t * 1.1) * 0.08, -0.4);
  spark.rotation.set(0.0 + Math.sin(t * 0.5) * 0.08, (REDUCE ? 0.5 : t * 0.5) + yawDrift, 0);
  spark.visible = topY + 2.25 < 30;

  // tool beads around L4
  const wB = near(sp, 5);
  beads.visible = wB > 0.01;
  if (beads.visible) {
    const y4 = slabs[4].y;
    for (let k = 0; k < 45; k++) {
      const ww = clamp(wB * 1.6 - (k / 45) * 0.6, 0, 1);
      const a = beadAng[k] + t * 0.25, r = 3.55 + Math.sin(k * 2.3 + t) * 0.06;
      pos.set(Math.cos(a) * r, y4 + 0.32 + Math.sin(a * 3 + t) * 0.08, Math.sin(a) * r * 0.82);
      sc.setScalar(ww); m4.compose(pos, q.identity(), sc); beads.setMatrixAt(k, m4);
    }
    beads.instanceMatrix.needsUpdate = true;
  }
  // actions through L3
  const wA = near(sp, 6);
  acts.visible = wA > 0.01;
  if (acts.visible) {
    const y4 = slabs[4].y, y3 = slabs[3].y, y2 = slabs[2].y;
    actSeed.forEach((a, k) => {
      const u = (a.ph + t * 0.32) % 1;
      let y, col, s = wA;
      if (u < 0.5) { y = y4 - 0.12 - (y4 - y3 - 0.2) * (u / 0.5); col = C_NEW; }
      else if (a.bad) { y = y3 + 0.12 + Math.sin((u - 0.5) * 8) * 0.04; col = C_BAD; s *= 1 - smooth((u - 0.8) * 5); }
      else { y = y3 - 0.1 - (y3 - y2 - 0.2) * ((u - 0.5) / 0.5); col = C_OK; s *= 1 - smooth((u - 0.9) * 10); }
      pos.set(a.x, y, a.z); sc.setScalar(Math.max(0.0001, s)); m4.compose(pos, q.identity(), sc); acts.setMatrixAt(k, m4); acts.setColorAt(k, col);
    });
    acts.instanceMatrix.needsUpdate = true; if (acts.instanceColor) acts.instanceColor.needsUpdate = true;
  }

  // screens: the layer in focus redraws at ~24 fps, the rest about once a second
  const focusI = fz < 8 ? Math.round(fz) : -1;
  for (let i = 0; i < 8; i++) {
    const rate = i === focusI || i === AOS.hot || (i === 7 && sp < 2.6) ? 1 / 24 : 1.0;
    if (slabs[i].last < 0 || (!REDUCE && t - slabs[i].last >= rate)) paint(i, t);
  }

  stack.updateMatrixWorld();
  renderer.render(scene, camera);
  updateCallouts(sp);
}

let running = true;
function loop(now) { if (running) frame(now); if (!REDUCE) requestAnimationFrame(loop); }
document.addEventListener("visibilitychange", () => { running = !document.hidden; last = performance.now(); });
if (REDUCE) {
  const draw = () => frame(performance.now());
  addEventListener("aos:scroll", draw); addEventListener("resize", draw); addEventListener("pointermove", () => { if (AOS.hot >= 0) draw(); });
  draw();
} else requestAnimationFrame(loop);
if (document.fonts) document.fonts.ready.then(() => { slabs.forEach((s) => (s.last = -1)); if (REDUCE) frame(performance.now()); });
document.documentElement.classList.add("webgl");
