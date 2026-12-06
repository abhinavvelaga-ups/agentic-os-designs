// Field: 1,200 porcelain file tiles on the icon's violet-blue tile. Each chapter is a formation
// (a right-click job acted out); between chapters every tile flies its own staggered arc.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const AOS = window.AOS, S = AOS.state, REDUCE = !!window.AOS_REDUCE;
const { clamp, smooth, near, ease } = AOS;
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;
scene.add(new THREE.HemisphereLight(0xffffff, 0x4B3BEA, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 2.3);
sun.position.set(-5, 7, 11); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 9, bottom: -9, near: 1, far: 40 });
sun.shadow.bias = -0.0004; sun.shadow.radius = 6;
scene.add(sun);
const WALL_Z = -2.7;
const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ color: 0x1B0E78, opacity: 0.32 }));
wall.position.z = WALL_Z; wall.receiveShadow = true; scene.add(wall);

const porcelain = (c = 0xffffff) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.18, sheen: 0.3, sheenColor: new THREE.Color(0xDCD4FF) });

// ── canvas label helper ──
const FD = "'Anybody', sans-serif", FM = "'Spline Sans Mono', monospace", FB = "'Onest', sans-serif";
const LABELS = [];
function labelTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const api = { c, g: c.getContext("2d"), t, redraw(...a) { api.g.clearRect(0, 0, w, h); draw(api.g, ...a); t.needsUpdate = true; } };
  api.redraw(); LABELS.push(api); return api;
}

// ── tiles ──
const N = 1200;
const TYPES = [0xFFFFFF, 0xD9E8FF, 0xFFE3A3, 0xE4DBFF, 0xF2EEFF]; // documents, pictures, installers, archives, other
const tileGeo = new RoundedBoxGeometry(0.36, 0.46, 0.05, 2, 0.035);
const tiles = new THREE.InstancedMesh(tileGeo, porcelain(), N);
tiles.castShadow = true; tiles.receiveShadow = true;
tiles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
const type = new Uint8Array(N), delay = new Float32Array(N), rnd = new Float32Array(N * 4);
for (let i = 0; i < N; i++) {
  type[i] = i % 5; delay[i] = Math.random();
  for (let k = 0; k < 4; k++) rnd[i * 4 + k] = Math.random();
  tiles.setColorAt(i, new THREE.Color(TYPES[type[i]]));
}
scene.add(tiles);
const byType = [0, 1, 2, 3, 4].map((ty) => [...Array(N).keys()].filter((i) => type[i] === ty));

// ── props ──
// cursor: an extruded arrow
const cursor = (() => {
  const s = new THREE.Shape(); const P = [[0, 0], [0, -1.15], [0.3, -0.88], [0.52, -1.36], [0.72, -1.27], [0.5, -0.8], [0.88, -0.8]];
  s.moveTo(...P[0]); P.slice(1).forEach((p) => s.lineTo(...p)); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 5 });
  const m = new THREE.Mesh(g, porcelain()); m.castShadow = true;
  const o = new THREE.Group(); o.add(m); scene.add(o); return o;
})();
// the right-click menu and the AgenticOS submenu
const MENU = ["Open", "Open with", "Share", "Copy as path", "—", "AgenticOS", "—", "Properties"];
const SUB = ["Ask AgenticOS about this folder…", "Tidy up", "Free up space", "Summarize the documents", "Extract data to Excel", "Make a file inventory", "Watch this folder…"];
function drawMenu(items, hot, sub) {
  return (g, h = hot.v) => {
    const W = g.canvas.width, H = g.canvas.height, rowH = (H - 40) / items.length;
    items.forEach((m, i) => {
      const y = 20 + i * rowH;
      if (m === "—") { g.fillStyle = "rgba(22,15,74,.12)"; g.fillRect(28, y + rowH / 2, W - 56, 3); return; }
      const on = i === h;
      if (on) { g.fillStyle = "#5B3BF0"; g.beginPath(); g.roundRect(16, y + 6, W - 32, rowH - 12, 16); g.fill(); }
      g.font = `${m === "AgenticOS" ? 700 : 500} ${sub ? 30 : 34}px ${FB}`; g.fillStyle = on ? "#fff" : "#160F4A"; g.textBaseline = "middle";
      g.fillText(m, 44, y + rowH / 2 + 2);
      if (m === "AgenticOS") { g.font = `700 40px ${FB}`; g.fillText("›", W - 60, y + rowH / 2); }
    });
  };
}
const menuHot = { v: 5 }, subHot = { v: 1 };
const menu = new THREE.Group(); scene.add(menu);
function menuPanel(w, h, tex) {
  const grp = new THREE.Group();
  const box = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.12, 3, 0.1), porcelain()); box.castShadow = true; grp.add(box);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, h - 0.12), new THREE.MeshBasicMaterial({ map: tex.t, transparent: true, toneMapped: false }));
  face.position.z = 0.065; grp.add(face); return grp;
}
const menuTex = labelTex(560, 880, drawMenu(MENU, menuHot, false));
const subTex = labelTex(700, 820, drawMenu(SUB, subHot, true));
const mainMenu = menuPanel(2.3, 3.6, menuTex); menu.add(mainMenu);
const subMenu = menuPanel(2.9, 3.4, subTex); subMenu.position.set(2.55, -0.55, 0.18); menu.add(subMenu);

// Tidy up: five folders with labels
const FOLDERS = [["Documents", 14], ["Pictures", 11], ["Installers", 7], ["Archives", 6], ["Other", 4]];
const folders = new THREE.Group(); scene.add(folders);
const folderShape = (() => { const s = new THREE.Shape(); s.moveTo(-0.75, -1.05); s.lineTo(0.75, -1.05); s.lineTo(0.75, 0.95); s.lineTo(-0.05, 0.95); s.lineTo(-0.2, 1.12); s.lineTo(-0.75, 1.12); s.closePath(); return s; })();
const folderGeo = new THREE.ExtrudeGeometry(folderShape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 });
FOLDERS.forEach(([name, n], k) => {
  const f = new THREE.Group();
  const back = new THREE.Mesh(folderGeo, porcelain(TYPES[k] === 0xFFFFFF ? 0xF4F1FF : TYPES[k])); back.castShadow = true; back.receiveShadow = true; f.add(back);
  const lab = labelTex(512, 128, (g) => { g.font = `800 52px ${FD}`; g.fillStyle = "#fff"; g.textAlign = "center"; g.fillText(name, 256, 62); g.font = `500 30px ${FM}`; g.fillStyle = "rgba(255,255,255,.8)"; g.fillText(n + " files", 256, 108); });
  const lm = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.42), new THREE.MeshBasicMaterial({ map: lab.t, transparent: true, toneMapped: false }));
  lm.position.set(0, -1.38, 0.1); f.add(lm);
  folders.add(f);
});
// Free up space: the Recycle Bin
const bin = (() => {
  const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector2(0.62 + u * 0.22, -0.9 + u * 1.8)); }
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), porcelain()); body.material.side = THREE.DoubleSide; body.castShadow = true; g.add(body);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.05, 12, 48), porcelain()); rim.rotation.x = Math.PI / 2; rim.position.y = 0.9; g.add(rim);
  const lab = labelTex(512, 96, (gg) => { gg.font = `700 44px ${FD}`; gg.fillStyle = "#fff"; gg.textAlign = "center"; gg.fillText("Recycle Bin", 256, 64); });
  const lm = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.34), new THREE.MeshBasicMaterial({ map: lab.t, transparent: true, toneMapped: false })); lm.position.set(0, -1.25, 0.9); g.add(lm);
  scene.add(g); return g;
})();

// ── layout: scene formations in world space, rebuilt on resize ──
const SCN = 12;
const L = Array.from({ length: SCN }, () => new Float32Array(N * 9)); // pos xyz, rot xyz, scale xyz
let C = new THREE.Vector3(3.4, -0.1, 0), SC = 1, mobile = false, LS = 1, LX = 0, LY = 0;
const parkPos = new Float32Array(N * 3);
function put(s, i, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, local = true) {
  const o = L[s], k = i * 9;
  if (local) { const s2 = SC * LS; o[k] = C.x + (x * LS + LX) * SC; o[k + 1] = C.y + (y * LS + LY) * SC; o[k + 2] = C.z + z * s2; sx *= s2; sy *= s2; sz *= s2; }
  else { o[k] = x; o[k + 1] = y; o[k + 2] = z; }
  o[k + 3] = rx; o[k + 4] = ry; o[k + 5] = rz; o[k + 6] = sx; o[k + 7] = sy; o[k + 8] = sz;
}
function park(s, i) { put(s, i, parkPos[i * 3], parkPos[i * 3 + 1], parkPos[i * 3 + 2], 0, 0, 0, 0.0001, 0.0001, 0.0001, false); }
const used = (s) => { const u = new Uint8Array(N); return { u, take(i) { u[i] = 1; return i; } }; };
const e3 = new THREE.Euler(), m3 = new THREE.Matrix4(), q3 = new THREE.Quaternion(), v = new THREE.Vector3(), dummy = new THREE.Object3D();

// icon geometry (100-unit icon space → local units)
function inStar(x, y) { // 4-point star made of concave curves; test with a superellipse-ish bound
  const ax = Math.abs(x), ay = Math.abs(y);
  return Math.pow(ax, 0.62) + Math.pow(ay, 0.62) <= 1;
}

function build() {
  mobile = innerWidth < 1100; // phones and tablets: formations sit above the copy
  C.set(mobile ? 0 : 3.85, mobile ? 2.35 : -0.5, 0); SC = mobile ? 0.5 : 0.74;
  // park slots: a fine chip grid across the whole wall
  const cols = 48, rows = 25;
  for (let i = 0; i < N; i++) { const cx = i % cols, cy = Math.floor(i / cols); parkPos[i * 3] = -10.3 + cx * 0.44 + (cy % 2) * 0.22; parkPos[i * 3 + 1] = -5.9 + cy * 0.49; parkPos[i * 3 + 2] = WALL_Z + 0.04; }

  // 0 · hero: a desktop that exploded
  for (let i = 0; i < N; i++) {
    const r = (k) => rnd[i * 4 + k];
    const back = mobile || r(3) < 0.16;
    const x = mobile ? -4.5 + r(0) * 9 : back ? -8 + r(0) * 9 : 0.2 + Math.pow(r(0), 0.85) * 8.6, y = (mobile ? -5.5 : -5.2) + r(1) * (mobile ? 11 : 10.4), z = back ? -2.4 + r(2) * 0.4 : -2.3 + r(2) * 3.1;
    // on a phone the headline fills the screen, so only a sparse, small drift of tiles stays behind it
    if (mobile && r(3) > 0.3) { park(0, i); continue; }
    put(0, i, x, y, z, (r(3) - 0.5) * 0.9, (r(0) - 0.5) * 1.1, (r(1) - 0.5) * 1.4, mobile ? 0.36 : back ? 0.45 : 0.7 + r(2) * 0.45, undefined, undefined, false);
  }
  // 1 · tidy up: 48 of each type, filed into its folder
  { const U = used(); for (let ty = 0; ty < 5; ty++) for (let j = 0; j < 48; j++) { const i = U.take(byType[ty][j]); const col = j % 6, row = Math.floor(j / 6); put(1, i, -3.3 + ty * 1.65 - 0.53 + col * 0.21, 0.72 - row * 0.235, 0.16, 0, 0, 0, 0.5); }
    for (let i = 0; i < N; i++) if (!U.u[i]) park(1, i); }
  // 2 · free up space: keep a grid; duplicates and installers go in the bin
  { const U = used(); let k = 0;
    for (let j = 0; j < 96; j++) { const i = U.take(byType[j % 2 ? 0 : 1][Math.floor(j / 2)]); const col = j % 12, row = Math.floor(j / 12); put(2, i, -3.6 + col * 0.42, 1.9 - row * 0.5, 0.1, 0, 0, 0, 0.82); }
    const binIdx = [...byType[2].slice(0, 26), ...byType[3].slice(60, 86)];
    binIdx.forEach((i) => { U.take(i); const a = rnd[i * 4] * Math.PI * 2, rr = Math.sqrt(rnd[i * 4 + 1]) * 0.55, h = rnd[i * 4 + 2]; put(2, i, 2.85 + Math.cos(a) * rr, -2.3 + h * 1.9 * (1 - rr * 0.9), Math.sin(a) * rr + 0.5, (rnd[i * 4 + 3] - 0.5) * 2, a, (rnd[i * 4] - 0.5) * 2, 0.7); k++; });
    for (let i = 0; i < N; i++) if (!U.u[i]) park(2, i); }
  // 3 · extract to excel: a fanned stack of invoices becomes a tilted spreadsheet
  { const U = used();
    for (let j = 0; j < 28; j++) { const i = U.take(byType[0][100 + j]); const a = (j / 27 - 0.5) * 0.9; put(3, i, -3.3 + Math.sin(a) * 1.2, -0.4 + Math.cos(a) * 1.2 - 1.2, 0.2 + j * 0.03, 0, 0, -a, 1.25); }
    const rot = new THREE.Euler(-0.42, -0.32, 0.02), M = new THREE.Matrix4().makeRotationFromEuler(rot), p = new THREE.Vector3();
    let h = 0, b = 0;
    for (let row = 0; row < 18; row++) for (let col = 0; col < 6; col++) {
      const i = U.take(row === 0 ? byType[2][40 + h++] : byType[(col + row) % 2 ? 4 : 0][130 + b++]);
      p.set(-1.35 + col * 0.56, 1.75 - row * 0.2, 0).applyMatrix4(M);
      put(3, i, p.x + 0.9, p.y - 0.15, p.z + 0.4, rot.x, rot.y, rot.z, 1.45, 0.36, 0.5);
    }
    for (let i = 0; i < N; i++) if (!U.u[i]) park(3, i); }
  // 4 · smart rename: photos sorted along a date ribbon
  { const U = used(); const n = 150;
    for (let j = 0; j < n; j++) { const i = U.take(byType[1][j + 40] ?? byType[0][j]); const u = j / (n - 1), x = -4.4 + u * 8.6; put(4, i, x, Math.sin(u * Math.PI * 2.2) * 0.9 + (j % 3 - 1) * 0.5, Math.cos(u * Math.PI * 1.6) * 1.3, 0, -Math.sin(u * Math.PI * 1.6) * 0.5, 0, 0.9, 0.72, 0.9); }
    for (let i = 0; i < N; i++) if (!U.u[i]) park(4, i); }
  // 5 · documents: two versions to compare, and many pages becoming one PDF
  { const U = used();
    // a deck: each sheet a little higher and to the right, tilted so its face shows
    const stack = (x, y, n, src, off, sc, ry, fan) => { for (let j = 0; j < n; j++) { const i = U.take(src[off + j]); put(5, i, x + j * fan * 0.6 + (rnd[i * 4] - 0.5) * 0.03, y + j * fan, -0.8 + j * 0.05, -0.35, ry, (rnd[i * 4 + 2] - 0.5) * 0.05 - j * 0.002, sc); } };
    stack(-3.5, -1.0, 24, byType[0], 0, 1.7, 0.28, 0.06); stack(-1.3, -1.0, 24, byType[4], 0, 1.7, 0.18, 0.06);
    for (let j = 0; j < 6; j++) { const i = U.take(byType[2][j]); put(5, i, -1.3 + 24 * 0.06 * 0.6, -1.0 + 24 * 0.06 + 0.45 - j * 0.14, -0.8 + 24 * 0.05 + 0.04, -0.35, 0.18, 0, 1.3, 0.12, 0.4); }
    stack(1.9, -0.6, 64, byType[3], 0, 3.0, -0.22, 0.012);
    for (let i = 0; i < N; i++) if (!U.u[i]) park(5, i); }
  // 6 · research: pages on a sphere around a cited report
  { const U = used(); const n = 260, R = 2.35, ga = Math.PI * (3 - Math.sqrt(5));
    for (let j = 0; j < n; j++) { const i = U.take(byType[j % 5][150 + Math.floor(j / 5)] ?? j); const y = 1 - (j / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * j;
      const x = Math.cos(th) * r, z = Math.sin(th) * r; dummy.position.set(0, 0, 0); dummy.lookAt(x, y, z); put(6, i, 0.6 + x * R, 0.05 + y * R, z * R, dummy.rotation.x, dummy.rotation.y, dummy.rotation.z, 0.7); }
    for (let j = 0; j < 22; j++) { const i = U.take(byType[0][200 + j] ?? byType[1][200 + j]); put(6, i, 0.6, 0.05, -0.3 + j * 0.03, 0, 0, 0, 2.1); }
    for (let i = 0; i < N; i++) if (!U.u[i]) park(6, i); }
  // 7 · health check: a gauge ring, 82 % full
  { const U = used(); const n = 168;
    for (let j = 0; j < n; j++) { const i = U.take(byType[j % 5][80 + Math.floor(j / 5)]); const ring = j % 2, k = Math.floor(j / 2), u = k / (n / 2), a = Math.PI * 1.25 - u * Math.PI * 1.5, R = ring ? 2.05 : 2.45;
      const on = u <= 0.82; put(7, i, 0.5 + Math.cos(a) * R, -0.1 + Math.sin(a) * R, 0.1, 0, 0, a - Math.PI / 2, on ? 0.8 : 0.42); }
    for (let j = 0; j < 24; j++) { const i = U.take(byType[0][200 + j]); const col = j % 6, row = Math.floor(j / 6); put(7, i, -0.15 + col * 0.26, 0.45 - row * 0.32, 0.1, 0, 0, 0, 0.55); }
    for (let i = 0; i < N; i++) if (!U.u[i]) park(7, i); }
  // 8 · the card: a taskbar, a clock, and a card made of tiles
  { const U = used(); let k = 0; const src = (j) => byType[j % 5][20 + Math.floor(j / 5)];
    for (let j = 0; j < 30; j++) { const i = U.take(src(k++)); put(8, i, -3.9 + j * 0.27, -2.75, 0.05, 0, 0, Math.PI / 2, 0.55, 0.62, 0.5); }
    for (let j = 0; j < 4; j++) { const i = U.take(src(k++)); put(8, i, 3.0 + (j % 2) * 0.22, -2.62 - Math.floor(j / 2) * 0.25, 0.1, 0, 0, 0, 0.45); }
    for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) { const i = U.take(src(k++)); put(8, i, -0.2 + c * 0.38, 0.95 - r * 0.48, 0.2, 0, 0, 0, 1); }
    for (let c = 0; c < 9; c++) { const i = U.take(byType[2][120 + c]); put(8, i, -0.2 + c * 0.38, -1.5, 0.3, 0, 0, Math.PI / 2, 0.3, 0.8, 0.5); }
    for (let r = 0; r < 2; r++) for (let c = 0; c < 9; c++) { const i = U.take(src(k++)); put(8, i, 0.2 + c * 0.35, 1.95 + r * 0.42, -0.25, 0, 0, 0, 0.85); }
    for (let i = 0; i < N; i++) if (!U.u[i]) park(8, i); }
  // 9 · ask: the command bar outline and a voice wave under it
  { const U = used(); let k = 0; const src = (j) => byType[j % 5][40 + Math.floor(j / 5)];
    const W = 6.4, H = 1.1, R = 0.55, per = 2 * (W - 2 * R) + 2 * Math.PI * R, n = 96;
    for (let j = 0; j < n; j++) { const i = U.take(src(k++)); let d = (j / n) * per, x, y, a;
      const seg = W - 2 * R;
      if (d < seg) { x = -seg / 2 + d; y = H / 2; a = 0; } else if ((d -= seg) < Math.PI * R) { a = d / R; x = seg / 2 + Math.sin(a) * R; y = Math.cos(a) * R * (H / 2 / R); a = -a; }
      else if ((d -= Math.PI * R) < seg) { x = seg / 2 - d; y = -H / 2; a = Math.PI; } else { d -= seg; a = d / R; x = -seg / 2 - Math.sin(a) * R; y = -Math.cos(a) * R * (H / 2 / R); a = Math.PI - a; }
      put(9, i, 0.4 + x, 1.1 + y, 0.1, 0, 0, a, 0.45, 0.32, 0.5); }
    for (let j = 0; j < 7; j++) { const i = U.take(src(k++)); const a = j / 7 * Math.PI * 2; put(9, i, -2.25 + Math.cos(a) * 0.22, 1.1 + Math.sin(a) * 0.22, 0.2, 0, 0, a, 0.32); }
    for (let j = 0; j < 44; j++) { const i = U.take(src(k++)); put(9, i, -3.05 + j * 0.16, -1.1, 0.15, 0, 0, 0, 0.26, 0.5, 0.5); }
    for (let i = 0; i < N; i++) if (!U.u[i]) park(9, i); }
  // 10 · the finale: the AgenticOS icon, built from files
  { LS = mobile ? 1 : 0.72; LX = mobile ? 0 : 1.0; LY = mobile ? 0 : 0.7;
    const U = used(); let k = 0; const src = () => k++;
    const kk = 1.66 / 21.5 * 1.15, cx = 0.6, cy = 0.05;
    const R = 31.5 * kk, a0 = THREE.MathUtils.degToRad(22), span = THREE.MathUtils.degToRad(290);
    for (let ring = 0; ring < 3; ring++) for (let j = 0; j < 104; j++) { const i = U.take(src()); const a = a0 - (j / 103) * span, r = R + (ring - 1) * 0.17; put(10, i, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.1 + ring * 0.02, 0, 0, a, 0.42, 0.38, 0.6); }
    const st = 0.16; for (let yy = -1.6; yy <= 1.6; yy += st) for (let xx = -1.6; xx <= 1.6; xx += st * 0.86) { const x = xx + ((Math.round(yy / st)) % 2 ? st * 0.43 : 0); if (inStar(x / 1.62, yy / 1.62)) { const i = U.take(src()); put(10, i, cx + x, cy + yy, 0.3, 0, 0, 0, 0.36, 0.3, 0.6); } }
    const mx = cx + 17.62 * kk, my = cy + 26.12 * kk, mr = 6.6 * kk; for (let yy = -mr; yy <= mr; yy += 0.15) for (let xx = -mr; xx <= mr; xx += 0.14) if (xx * xx + yy * yy <= mr * mr) { const i = U.take(src()); put(10, i, mx + xx, my + yy, 0.3, 0, 0, 0, 0.32, 0.28, 0.6); }
    for (let i = 0; i < N; i++) if (!U.u[i]) park(10, i); LS = 1; LX = 0; LY = 0; }
  // 11 · install: everything sorted, a calm grid
  { const U = used(); for (let j = 0; j < 288; j++) { const i = U.take(j * 4 % N); const col = j % 24, row = Math.floor(j / 24); put(11, i, -4.3 + col * 0.4, 2.45 - row * 0.46, -0.2, 0, 0, 0, 0.72); }
    for (let i = 0; i < N; i++) if (!U.u[i]) park(11, i); }

  // props, placed with the formations
  folders.children.forEach((f, k) => { f.position.set(C.x + (-3.3 + k * 1.65) * SC, C.y + (0.0) * SC, C.z + 0.0); f.scale.setScalar(SC); });
  bin.position.set(C.x + 2.85 * SC, C.y - 1.95 * SC, 0.5 * SC); bin.scale.setScalar(SC);
}

// ── frame ──
let sp = S.p, t = 0, last = performance.now(), mx = 0, my = 0;
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); build(); }
addEventListener("resize", resize); resize();
const pos = new THREE.Vector3(), scl = new THREE.Vector3();

function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (!REDUCE) t += dt;
  sp = REDUCE ? S.p : sp + (S.p - sp) * Math.min(1, dt * 3.6);
  mx += ((S.mx || 0) - mx) * Math.min(1, dt * 2.5); my += ((S.my || 0) - my) * Math.min(1, dt * 2.5);
  const a = clamp(Math.floor(sp), 0, SCN - 1), b = clamp(a + 1, 0, SCN - 1), f = sp - Math.floor(sp);
  const A = L[a], B = L[b];
  const cardP = AOS.card && (AOS.card.state === "work" || AOS.card.state === "done") ? AOS.card.progress : (REDUCE ? 0.6 : (t * 0.2) % 1.2);
  for (let i = 0; i < N; i++) {
    const k = i * 9;
    const fi = REDUCE ? (f > 0.5 ? 1 : 0) : ease(clamp((f - delay[i] * 0.4) / 0.6, 0, 1));
    let x = A[k] + (B[k] - A[k]) * fi, y = A[k + 1] + (B[k + 1] - A[k + 1]) * fi, z = A[k + 2] + (B[k + 2] - A[k + 2]) * fi;
    const travel = Math.abs(B[k] - A[k]) + Math.abs(B[k + 1] - A[k + 1]);
    z += Math.sin(fi * Math.PI) * Math.min(2.2, travel * 0.35);
    let rx = A[k + 3] + (B[k + 3] - A[k + 3]) * fi, ry = A[k + 4] + (B[k + 4] - A[k + 4]) * fi, rz = A[k + 5] + (B[k + 5] - A[k + 5]) * fi;
    rx += Math.sin(fi * Math.PI) * (rnd[i * 4] - 0.5) * 2.4; ry += Math.sin(fi * Math.PI) * (rnd[i * 4 + 1] - 0.5) * 2.4;
    let sx = A[k + 6] + (B[k + 6] - A[k + 6]) * fi, sy = A[k + 7] + (B[k + 7] - A[k + 7]) * fi, sz = A[k + 8] + (B[k + 8] - A[k + 8]) * fi;
    // live motion inside a formation (only for tiles that are part of it, i.e. not parked)
    if (!REDUCE) {
      const w0 = near(sp, 0); if (w0 > 0) { y += Math.sin(t * 0.7 + i) * 0.09 * w0; rz += Math.sin(t * 0.4 + i * 1.3) * 0.12 * w0; }
      const w4 = near(sp, 4); if (w4 > 0 && L[4][k + 6] > 0.01) { const wave = Math.max(0, Math.sin(t * 1.6 - (x - C.x) * 0.9)); ry += Math.pow(wave, 6) * Math.PI * w4; }
      const w6 = near(sp, 6); if (w6 > 0 && L[6][k + 6] > 0.01 && L[6][k + 6] < 1.2 * SC) { const cx = C.x + 0.6 * SC, cz = 0, ang = t * 0.22 * w6, dx = x - cx, dz = z - cz; x = cx + dx * Math.cos(ang) - dz * Math.sin(ang); z = cz + dx * Math.sin(ang) + dz * Math.cos(ang); ry += ang; }
      const w7 = near(sp, 7); if (w7 > 0 && L[7][k + 6] > 0.01) { const ang = Math.atan2(y - (C.y - 0.1 * SC), x - (C.x + 0.5 * SC)); const sweep = Math.PI * 1.25 - ((t * 0.35) % 1) * Math.PI * 1.5; const d = Math.abs(((ang - sweep + Math.PI * 3) % (Math.PI * 2)) - Math.PI); z += Math.max(0, 1 - d * 4) * 0.5 * w7; }
      const w9 = near(sp, 9); if (w9 > 0 && Math.abs(L[9][k + 1] - (C.y - 1.1 * SC)) < 0.01) { const typing = performance.now() - ((AOS.bar && AOS.bar.typing) || 0) < 300 ? 1 : 0.35; sy *= 1 + w9 * typing * 5 * Math.abs(Math.sin(t * 6 + x * 2.3) * Math.sin(t * 2.1 + x)); }
      const w10 = near(sp, 10); if (w10 > 0 && L[10][k + 6] > 0.01) { const cx = C.x + (0.6 * 0.72 + 1.0) * SC; ry += Math.sin(t * 0.5) * 0.35 * w10; z += Math.sin(t * 0.5) * (x - cx) * -0.25 * w10; }
      const w11 = near(sp, 11); if (w11 > 0 && L[11][k + 6] > 0.01) { z += Math.sin(t * 1.2 + x * 0.8 + y * 0.6) * 0.12 * w11; }
    }
    const w8 = near(sp, 8); if (w8 > 0 && Math.abs(L[8][k + 1] - (C.y - 1.5 * SC)) < 0.01) { const c = (x - (C.x - 0.2 * SC)) / (0.38 * 8 * SC); sy *= c <= cardP ? 1 : 0.25; }
    pos.set(x, y, z); e3.set(rx, ry, rz); q3.setFromEuler(e3); scl.set(sx, sy, sz);
    m3.compose(pos, q3, scl); tiles.setMatrixAt(i, m3);
  }
  tiles.instanceMatrix.needsUpdate = true;

  // props
  const w0 = near(sp, 0), w1 = near(sp, 1), w2 = near(sp, 2);
  folders.visible = w1 > 0.01; folders.children.forEach((fo, k) => { const s = ease(clamp(w1 * 1.6 - k * 0.12, 0, 1)) * SC; fo.scale.setScalar(Math.max(0.001, s)); });
  bin.visible = w2 > 0.01; bin.scale.setScalar(Math.max(0.001, ease(w2) * SC));
  // hero: the cursor arrives, right-clicks, the menu opens and walks down to a job
  const cyc = REDUCE ? 3.4 : (t % 7.5);
  const mv = smooth(cyc / 1.3), click = cyc > 1.35 && cyc < 1.6 ? 0.85 : 1, open = REDUCE ? 1 : smooth((cyc - 1.45) * 3) * (1 - smooth((cyc - 6.9) * 3));
  const mAnchor = mobile ? new THREE.Vector3(-1.2, 1.4, 1.4) : new THREE.Vector3(2.1, 1.2, 1.6);
  menu.visible = w0 > 0.01 && !mobile; cursor.visible = w0 > 0.01 && !mobile;
  menu.position.copy(mAnchor).add(new THREE.Vector3(1.15, -1.8, 0).multiplyScalar(mobile ? 0.55 : 1));
  menu.scale.setScalar(Math.max(0.001, open * w0 * (mobile ? 0.55 : 1)));
  menu.rotation.set(-0.08 + my * 0.05, -0.28 + mx * 0.08, 0);
  subMenu.scale.setScalar(Math.max(0.001, smooth((cyc - 2.3) * 2.5) || (REDUCE ? 1 : 0)));
  const hot = REDUCE ? 1 : clamp(Math.floor((cyc - 2.8) / 0.55), 0, SUB.length - 1);
  if (hot !== subHot.v) { subHot.v = hot; subTex.redraw(); }
  const from = mobile ? new THREE.Vector3(2.5, -1.5, 2.5) : new THREE.Vector3(7, -4, 2.5);
  cursor.position.lerpVectors(from, mAnchor, mv).add(new THREE.Vector3(0.15, 0.1, 0.4));
  cursor.scale.setScalar(click * w0 * (mobile ? 0.6 : 0.9));
  cursor.rotation.set(0.15, -0.35, 0.1);

  // camera: a slow breathing dolly with pointer parallax
  camera.position.set(mx * 0.5, my * 0.35, 14 - near(sp, 10) * 0.8 + Math.sin(t * 0.2) * 0.15);
  camera.lookAt(mx * 0.15, my * 0.1, 0);
  renderer.render(scene, camera);
}
let running = true;
function loop(now) { if (running) frame(now); if (!REDUCE) requestAnimationFrame(loop); }
document.addEventListener("visibilitychange", () => { running = !document.hidden; last = performance.now(); });
if (REDUCE) { const draw = () => frame(performance.now()); addEventListener("aos:scroll", draw); addEventListener("resize", draw); addEventListener("aos:card", draw); draw(); }
else requestAnimationFrame(loop);
if (document.fonts) document.fonts.ready.then(() => { LABELS.forEach((l) => l.redraw()); if (REDUCE) frame(performance.now()); });
document.documentElement.classList.add("webgl");
