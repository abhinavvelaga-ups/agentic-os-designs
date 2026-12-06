// Movement: AgenticOS as a hand-finished automatic calibre.
// Scrolling turns the watch over and takes it apart: dial, hands, gear train, escapement, jewels,
// mainspring, rotor, complications, the exploded calibre, then back to the front to wind it.
// Every part is modelled here from curves: no model files, no images.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const AOS = window.AOS, S = AOS.state, REDUCE = !!window.AOS_REDUCE;
const { clamp, smooth, near } = AOS;
const TAU = Math.PI * 2;
const canvas = document.getElementById("gl");
const SMALL = Math.min(innerWidth, innerHeight) < 700;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
} catch (e) {
  document.documentElement.classList.add("no-webgl");
  throw e;
}
const DPR = Math.min(devicePixelRatio, SMALL ? 1.5 : 1.75);
renderer.setPixelRatio(DPR);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200);

// ── canvas helper ──
function paintTex(w, h, draw, srgb = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  t.userData.redraw = () => { draw(g, w, h); t.needsUpdate = true; };
  return t;
}

// ── background: an enamel-blue vignette, fixed to the screen ──
scene.background = paintTex(512, 512, (g, w, h) => {
  const gr = g.createRadialGradient(w * 0.6, h * 0.42, 0, w * 0.55, h * 0.5, w * 0.78);
  gr.addColorStop(0, "#1A2E68"); gr.addColorStop(0.42, "#0D1A40"); gr.addColorStop(1, "#040918");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});

// ── a dark photo studio of emissive softboxes, baked into the reflections ──
const pmrem = new THREE.PMREMGenerator(renderer);
{
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: 0x070b18, side: THREE.BackSide })));
  const box = (w, h, x, y, z, c, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  box(18, 4, 0, 12, 5, 0xfff2dc, 4.4);    // warm overhead softbox
  box(2.4, 16, -12, 1, 7, 0xe3ebff, 3.0); // cool strip, front left
  box(2.4, 16, 12, 2, 5, 0xffffff, 3.4);  // strip, front right
  box(2.4, 16, 11, 0, -10, 0xffe7c2, 3.6); // strip, back right
  box(2.4, 16, -11, 2, -10, 0xdfe6ff, 3.2); // strip, back left
  box(14, 2, 0, -11, 3, 0xffd9a0, 1.0);   // warm floor bounce
  box(12, 12, 0, 4, -17, 0x5a74c8, 0.45); // blue back wall
  box(22, 12, 0, -1, -19, 0xfff6ea, 0.9);  // broad dim panel behind the case-back views
  box(22, 12, 0, -1, 19, 0xf2f4ff, 0.55);  // and behind the dial views
  box(14, 5, 0, 9, -12, 0xfff0d8, 3.6);   // warm softbox over the case back
  box(8, 8, 0, 2, 17, 0x8ea2e0, 0.7);     // front fill
  scene.environment = pmrem.fromScene(env, 0.035).texture;
}
const key = new THREE.DirectionalLight(0xfff1dc, 1.3); key.position.set(-4, 6, 8); scene.add(key);
const back = new THREE.DirectionalLight(0xffe6c0, 1.1); back.position.set(3, 5, -8); scene.add(back);
scene.add(new THREE.AmbientLight(0x8090c0, 0.25));

// ── finishes ──
const cotes = paintTex(1024, 1024, (g, w, h) => {       // Côtes de Genève: broad polished stripes
  const n = 14, sw = w / n;
  for (let i = 0; i < n; i++) {
    const lg = g.createLinearGradient(i * sw, 0, (i + 1) * sw, 0);
    lg.addColorStop(0, "#9aa1ae"); lg.addColorStop(0.42, "#f2f4f8"); lg.addColorStop(0.58, "#e6e9ef"); lg.addColorStop(1, "#9aa1ae");
    g.fillStyle = lg; g.fillRect(i * sw, 0, sw + 1, h);
    g.fillStyle = "rgba(60,66,80,.35)"; g.fillRect(i * sw, 0, 1.5, h);
  }
});
cotes.wrapS = cotes.wrapT = THREE.RepeatWrapping; cotes.repeat.set(0.9, 0.9); cotes.rotation = 0.55;
const perlage = paintTex(1024, 1024, (g, w) => {        // perlage: overlapping circular graining
  g.fillStyle = "#b9bfcb"; g.fillRect(0, 0, w, w);
  const r = 34, step = 38, rowH = step * 0.86;
  let row = 0, seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let y = -r; y < w + r; y += rowH, row++) {
    for (let x = -r + (row % 2) * step / 2; x < w + r; x += step) {
      const cg = g.createConicGradient(rnd() * TAU, x, y);
      for (let k = 0; k <= 10; k++) cg.addColorStop(k / 10, k % 2 ? "#eef1f6" : "#9097a6");
      g.fillStyle = cg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      g.strokeStyle = "rgba(50,56,70,.35)"; g.lineWidth = 1.2; g.stroke();
    }
  }
});
perlage.wrapS = perlage.wrapT = THREE.RepeatWrapping; perlage.repeat.set(2.2, 2.2);
const soleil = paintTex(512, 512, (g, w) => {          // sunburst for the winding wheels
  g.fillStyle = "#c4c9d3"; g.fillRect(0, 0, w, w);
  let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 900; i++) {
    const a = (i / 900) * TAU; g.strokeStyle = rnd() > 0.5 ? `rgba(255,255,255,${0.15 + rnd() * 0.35})` : `rgba(70,76,90,${0.1 + rnd() * 0.25})`;
    g.lineWidth = 1; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 + Math.cos(a) * w, w / 2 + Math.sin(a) * w); g.stroke();
  }
});

const M = {
  gold: new THREE.MeshPhysicalMaterial({ color: 0xF2CA7C, metalness: 1, roughness: 0.22, clearcoat: 0.35, clearcoatRoughness: 0.22 }),
  goldPol: new THREE.MeshPhysicalMaterial({ color: 0xF1CF8A, metalness: 1, roughness: 0.1 }),
  rhod: new THREE.MeshPhysicalMaterial({ color: 0xE2E6EE, metalness: 1, roughness: 0.3, map: cotes }),
  rhodPol: new THREE.MeshPhysicalMaterial({ color: 0xE8EBF1, metalness: 1, roughness: 0.14 }),
  plate: new THREE.MeshPhysicalMaterial({ color: 0xDADFE8, metalness: 1, roughness: 0.34, map: perlage }),
  steel: new THREE.MeshPhysicalMaterial({ color: 0xCDD2DC, metalness: 1, roughness: 0.16 }),
  soleil: new THREE.MeshPhysicalMaterial({ color: 0xE1E5EC, metalness: 1, roughness: 0.22, map: soleil }),
  blued: new THREE.MeshPhysicalMaterial({ color: 0x2C55D6, metalness: 1, roughness: 0.2, iridescence: 0.5, iridescenceIOR: 1.7 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x10131c, metalness: 0.6, roughness: 0.5 }),
  ruby: new THREE.MeshPhysicalMaterial({ color: 0xE4103F, roughness: 0.04, transmission: 0.82, thickness: 0.08, ior: 1.76, attenuationColor: new THREE.Color(0x7a0018), attenuationDistance: 0.08, specularIntensity: 1, emissive: 0x7a0016, emissiveIntensity: 0.28 }),
  lume: new THREE.MeshStandardMaterial({ color: 0xE6FAF1, emissive: 0xC6F4DF, emissiveIntensity: 0.28, roughness: 0.55 }),
  case: new THREE.MeshPhysicalMaterial({ color: 0xE4E7EE, metalness: 1, roughness: 0.15, clearcoat: 0.6, clearcoatRoughness: 0.06, side: THREE.DoubleSide }),
  gong: new THREE.MeshPhysicalMaterial({ color: 0xCDD2DC, metalness: 1, roughness: 0.2, emissive: 0xC6F4DF, emissiveIntensity: 0 }),
};

// ── shapes ──
// A wheel: teeth around the rim (or a plain disc), spokes cut out of the web, a bore in the middle.
function gearShape({ n = 0, R, h = 0.04, spokes = 0, rim = 0.06, hub = 0.06, spokeW = 0.05, bore = 0.02, prof = "std" }) {
  const s = new THREE.Shape(), rr = R - h;
  if (n === 0) s.absarc(0, 0, R, 0, TAU, false);
  else {
    const st = TAU / n;
    const P = prof === "esc" ? [[rr, 0], [R, 0.14], [R - h * 0.14, 0.3], [rr + h * 0.22, 0.72], [rr, 0.97]]
      : prof === "saw" ? [[rr, 0], [R, 0.88], [rr, 0.9]]
      : [[rr, 0], [rr, 0.16], [R - h * 0.18, 0.3], [R, 0.4], [R, 0.5], [R - h * 0.18, 0.6], [rr, 0.74]];
    for (let i = 0; i < n; i++) {
      const a = i * st;
      P.forEach(([r, f], k) => { const x = Math.cos(a + f * st) * r, y = Math.sin(a + f * st) * r; if (i === 0 && k === 0) s.moveTo(x, y); else s.lineTo(x, y); });
    }
    s.closePath();
  }
  const inner = (n ? rr : R) - rim;
  if (spokes > 0 && inner > hub + 0.03) {
    const seg = TAU / spokes;
    for (let k = 0; k < spokes; k++) {
      const so = spokeW / 2 / inner, si = spokeW / 2 / hub;
      const a0o = k * seg + so, a1o = (k + 1) * seg - so, a0i = k * seg + si, a1i = (k + 1) * seg - si;
      if (a1i <= a0i) continue;
      const p = new THREE.Path();
      p.moveTo(Math.cos(a0o) * inner, Math.sin(a0o) * inner);
      p.absarc(0, 0, inner, a0o, a1o, false);
      p.lineTo(Math.cos(a1i) * hub, Math.sin(a1i) * hub);
      p.absarc(0, 0, hub, a1i, a0i, true);
      p.closePath();
      s.holes.push(p);
    }
  }
  if (bore > 0) { const p = new THREE.Path(); p.absarc(0, 0, bore, 0, TAU, true); s.holes.push(p); }
  return s;
}
// A bridge: a polished arm following a line of pivots, with round ends.
function armShape(pts, w) {
  const n = pts.length, L = [], Rr = [], nrm = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const a = i > 0 ? new THREE.Vector2().subVectors(p, pts[i - 1]).normalize() : null;
    const b = i < n - 1 ? new THREE.Vector2().subVectors(pts[i + 1], p).normalize() : null;
    const d = a && b ? a.clone().add(b).normalize() : (a || b);
    const nn = new THREE.Vector2(-d.y, d.x);
    let m = 1; if (a && b) m = 1 / Math.max(0.55, nn.dot(new THREE.Vector2(-a.y, a.x)));
    L.push(p.clone().addScaledVector(nn, w * m)); Rr.push(p.clone().addScaledVector(nn, -w * m)); nrm.push(nn);
  }
  const s = new THREE.Shape();
  s.moveTo(L[0].x, L[0].y);
  for (let i = 1; i < n; i++) s.lineTo(L[i].x, L[i].y);
  const ae = Math.atan2(nrm[n - 1].y, nrm[n - 1].x);
  s.absarc(pts[n - 1].x, pts[n - 1].y, w, ae, ae - Math.PI, true);
  for (let i = n - 2; i >= 0; i--) s.lineTo(Rr[i].x, Rr[i].y);
  const as = Math.atan2(nrm[0].y, nrm[0].x);
  s.absarc(pts[0].x, pts[0].y, w, as + Math.PI, as, true);
  return s;
}
function sparkShape(r) {
  const s = new THREE.Shape(), k = r / 21.5, P = (x, y) => [(x - 50) * k, -(y - 50) * k];
  s.moveTo(...P(50, 28.5));
  s.bezierCurveTo(...P(55, 45), ...P(55, 45), ...P(71.5, 50));
  s.bezierCurveTo(...P(55, 55), ...P(55, 55), ...P(50, 71.5));
  s.bezierCurveTo(...P(45, 55), ...P(45, 55), ...P(28.5, 50));
  s.bezierCurveTo(...P(45, 45), ...P(45, 45), ...P(50, 28.5));
  return s;
}
function extrude(shape, depth, bevel = 0.004, curveSegments = 10) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: bevel > 0.006 ? 2 : 1, curveSegments });
  g.translate(0, 0, -depth / 2);
  return g;
}
const zCyl = (r, h, seg = 24) => new THREE.CylinderGeometry(r, r, h, seg).rotateX(Math.PI / 2);
// world-unit UVs on extruded caps → a texture spanning [-R, R]
function spanTex(t, R) { t.repeat.set(1 / (2 * R), 1 / (2 * R)); t.offset.set(0.5, 0.5); return t; }

// ── the watch ──
const watch = new THREE.Group(); scene.add(watch);
const G = {};
["caseG", "crystal", "hands", "dial", "plate", "wheels", "bridges", "barrelTop", "rotor"].forEach((k) => { G[k] = new THREE.Group(); watch.add(G[k]); });

// pivots of the going train, in movement coordinates (x, y)
const V = (x, y) => new THREE.Vector2(x, y);
const P = { ctr: V(0, 0), barrel: V(-0.516, 0.516), third: V(0.524, -0.3025), fourth: V(0.48, -0.801), esc: V(0.943, -0.719), pal: V(1.16, -0.459), bal: V(1.314, -0.036), crownW: V(-0.159, 0.974) };

// case: a lathe-turned middle and bezel, four lugs, a fluted crown, a repeater slide
{
  const prof = [[1.6, -0.7], [1.8, -0.7], [1.88, -0.66], [1.93, -0.56], [1.95, -0.4], [1.95, 0.02], [1.93, 0.12], [1.86, 0.2], [1.74, 0.27], [1.66, 0.29], [1.6, 0.27], [1.6, -0.7]].map(([r, z]) => V(r, z));
  const lathe = new THREE.LatheGeometry(prof, 160).rotateX(Math.PI / 2);
  G.caseG.add(new THREE.Mesh(lathe, M.case));
  const lug = new THREE.Shape(); lug.moveTo(0, -0.15); lug.lineTo(0.72, -0.12); lug.quadraticCurveTo(0.86, -0.12, 0.86, 0); lug.quadraticCurveTo(0.86, 0.12, 0.72, 0.12); lug.lineTo(0, 0.15); lug.closePath();
  const lugG = extrude(lug, 0.26, 0.03, 12);
  [[0.82, 1], [-0.82, 1], [0.82, -1], [-0.82, -1]].forEach(([x, s]) => {
    const m = new THREE.Mesh(lugG, M.case); m.rotation.z = s * Math.PI / 2; m.position.set(x, s * 1.5, -0.22); G.caseG.add(m);
  });
  const cg = new THREE.CylinderGeometry(0.2, 0.2, 0.26, 72, 1);
  const pos = cg.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), r = Math.hypot(x, z);
    if (r > 0.19) { const a = Math.atan2(z, x), k = 1 - 0.07 * Math.pow(0.5 + 0.5 * Math.cos(a * 24), 2); pos.setX(i, x * k); pos.setZ(i, z * k); }
  }
  cg.computeVertexNormals(); cg.rotateZ(-Math.PI / 2);
  const crown = new THREE.Group();
  crown.add(new THREE.Mesh(cg, M.case));
  const cs = new THREE.Mesh(extrude(sparkShape(0.12), 0.02, 0.006), M.goldPol); cs.rotation.y = Math.PI / 2; cs.position.x = 0.14; crown.add(cs);
  crown.position.set(2.1, 0, -0.2); G.caseG.add(crown);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 24).rotateZ(Math.PI / 2), M.case); tube.position.set(1.96, 0, -0.2); G.caseG.add(tube);
  const slide = new THREE.Mesh(extrude(armShape([V(0, -0.2), V(0, 0.2)], 0.045), 0.1, 0.015), M.goldPol);
  slide.rotation.y = Math.PI / 2; slide.position.set(-1.96, 0.42, -0.2); G.caseG.add(slide);
  G.crown = crown; G.slide = slide;
}

// crystal: a domed sapphire
{
  const base = 1.66, hgt = 0.12, Rs = (base * base + hgt * hgt) / (2 * hgt), th = Math.asin(base / Rs);
  const geo = new THREE.SphereGeometry(Rs, 96, 8, 0, TAU, 0, th).rotateX(Math.PI / 2);
  geo.translate(0, 0, -Rs * Math.cos(th));
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.02, transmission: 1, thickness: 0.06, ior: 1.5, specularIntensity: 1 });
  const m = new THREE.Mesh(geo, mat); m.position.z = 0.27; G.crystal.add(m);
}

// dial: guilloché enamel with apertures for the moon phase and the date
const RD = 1.6;
const DIAL = { moon: V(0, -1.02), moonR: 0.3, date: V(1.0, 0), chrono: V(-0.78, 0), pr: V(0.62, -0.58) };
function drawDial(g, n) {
  const k = n / (2 * RD), X = (x) => n / 2 + x * k, Y = (y) => n / 2 - y * k, L = (u) => u * k;
  const bg = g.createRadialGradient(X(-0.2), Y(0.3), 0, X(0), Y(0), L(RD));
  bg.addColorStop(0, "#2445A3"); bg.addColorStop(0.55, "#152B70"); bg.addColorStop(1, "#091640");
  g.fillStyle = bg; g.fillRect(0, 0, n, n);
  // a rose-engine weave: 150 waved rings, each a little out of phase
  g.lineWidth = Math.max(1, n / 1500);
  for (let i = 0; i < 150; i++) {
    const r0 = 0.2 + i * (1.24 / 150);
    g.beginPath();
    for (let s = 0; s <= 720; s++) {
      const a = (s / 720) * TAU, r = r0 + 0.018 * Math.sin(a * 20 + i * 0.38);
      const x = X(Math.cos(a) * r), y = Y(Math.sin(a) * r);
      if (s) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.strokeStyle = `rgba(150,180,255,${(0.1 + 0.07 * Math.sin(i * 0.38)).toFixed(3)})`;
    g.stroke();
  }
  // chronograph counter at 9: snailed
  const c = DIAL.chrono;
  g.fillStyle = "#0F2259"; g.beginPath(); g.arc(X(c.x), Y(c.y), L(0.33), 0, TAU); g.fill();
  g.strokeStyle = "rgba(170,195,255,.16)"; g.lineWidth = Math.max(1, n / 1800);
  for (let r = 0.02; r < 0.33; r += 0.008) { g.beginPath(); g.arc(X(c.x), Y(c.y), L(r), 0, TAU); g.stroke(); }
  g.strokeStyle = "#E9E2D2";
  for (let i = 0; i < 30; i++) {
    const a = Math.PI / 2 - (i / 30) * TAU, r1 = i % 5 ? 0.29 : 0.27;
    g.lineWidth = L(i % 5 ? 0.004 : 0.008);
    g.beginPath(); g.moveTo(X(c.x + Math.cos(a) * r1), Y(c.y + Math.sin(a) * r1)); g.lineTo(X(c.x + Math.cos(a) * 0.32), Y(c.y + Math.sin(a) * 0.32)); g.stroke();
  }
  g.fillStyle = "#E9E2D2"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `700 ${L(0.04)}px Syncopate, sans-serif`;
  [[10, 1 / 3], [20, 2 / 3], [30, 0]].forEach(([v, f]) => { const a = Math.PI / 2 - f * TAU; g.fillText(String(v), X(c.x + Math.cos(a) * 0.2), Y(c.y + Math.sin(a) * 0.2)); });
  // minute track
  g.strokeStyle = "#ECE5D4";
  for (let i = 0; i < 60; i++) {
    const a = Math.PI / 2 - (i / 60) * TAU, r1 = i % 5 ? 1.47 : 1.43;
    g.lineWidth = L(i % 5 ? 0.006 : 0.014);
    g.beginPath(); g.moveTo(X(Math.cos(a) * r1), Y(Math.sin(a) * r1)); g.lineTo(X(Math.cos(a) * 1.53), Y(Math.sin(a) * 1.53)); g.stroke();
  }
  g.lineWidth = L(0.004); g.beginPath(); g.arc(X(0), Y(0), L(1.535), 0, TAU); g.stroke();
  // power reserve arc
  const p = DIAL.pr;
  for (let i = 0; i <= 12; i++) {
    const a = (150 - i * 10) * Math.PI / 180, r1 = i % 6 ? 0.21 : 0.19;
    g.lineWidth = L(i % 6 ? 0.005 : 0.01);
    g.beginPath(); g.moveTo(X(p.x + Math.cos(a) * r1), Y(p.y + Math.sin(a) * r1)); g.lineTo(X(p.x + Math.cos(a) * 0.25), Y(p.y + Math.sin(a) * 0.25)); g.stroke();
  }
  // moon window rim
  const m = DIAL.moon, mr = DIAL.moonR;
  g.strokeStyle = "#D4AF6A"; g.lineWidth = L(0.012);
  g.beginPath(); g.arc(X(m.x), Y(m.y), L(mr + 0.012), Math.PI, TAU); g.stroke();
  // printing
  g.fillStyle = "#F3ECDD"; g.font = `400 ${L(0.2)}px Italiana, serif`; g.fillText("AgenticOS", X(0), Y(0.78));
  g.fillStyle = "#D4AF6A"; g.font = `700 ${L(0.04)}px Syncopate, sans-serif`;
  if ("letterSpacing" in g) g.letterSpacing = `${L(0.018)}px`;
  g.fillText("AUTOMATIC", X(0), Y(0.6));
  g.fillStyle = "#A9B3CB"; g.font = `700 ${L(0.032)}px Syncopate, sans-serif`;
  g.fillText("CALIBRE 0.6.1", X(0), Y(-0.52));
  g.fillText("RESERVE", X(p.x), Y(p.y - 0.1));
  g.fillText("CHRONO", X(c.x), Y(c.y - 0.12));
  if ("letterSpacing" in g) g.letterSpacing = "0px";
}
const dialTex = spanTex(paintTex(SMALL ? 1024 : 2048, SMALL ? 1024 : 2048, drawDial), RD);
{
  const s = new THREE.Shape(); s.absarc(0, 0, RD, 0, TAU, false);
  const m = DIAL.moon, r = DIAL.moonR, hole = new THREE.Path();
  hole.moveTo(m.x + r, m.y); hole.absarc(m.x, m.y, r, 0, Math.PI, false);
  hole.absarc(m.x - r / 2, m.y, r / 2, Math.PI, 0, true); hole.absarc(m.x + r / 2, m.y, r / 2, Math.PI, 0, true);
  s.holes.push(hole);
  const d = DIAL.date, dh = new THREE.Path(); dh.moveTo(d.x - 0.11, d.y - 0.065); dh.lineTo(d.x + 0.11, d.y - 0.065); dh.lineTo(d.x + 0.11, d.y + 0.065); dh.lineTo(d.x - 0.11, d.y + 0.065); dh.closePath(); s.holes.push(dh);
  const mat = new THREE.MeshPhysicalMaterial({ map: dialTex, metalness: 0.45, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 });
  const dial = new THREE.Mesh(extrude(s, 0.03, 0, 64), mat); dial.position.z = 0.045; G.dial.add(dial);
  // applied indices: polished batons with lume
  const bat = new THREE.BoxGeometry(0.06, 0.24, 0.04), lum = new THREE.BoxGeometry(0.022, 0.17, 0.012);
  [1, 2, 4, 5, 7, 8, 10, 11].forEach((hr) => {
    const a = Math.PI / 2 - (hr / 12) * TAU, gI = new THREE.Group();
    gI.add(new THREE.Mesh(bat, M.goldPol)); const l = new THREE.Mesh(lum, M.lume); l.position.z = 0.022; gI.add(l);
    gI.position.set(Math.cos(a) * 1.27, Math.sin(a) * 1.27, 0.08); gI.rotation.z = a - Math.PI / 2; G.dial.add(gI);
  });
  const sp = new THREE.Mesh(extrude(sparkShape(0.16), 0.03, 0.01), M.goldPol); sp.position.set(0, 1.15, 0.085); G.dial.add(sp);
  // date: a frame over a printed strip that can roll from 05 to 07
  const df = new THREE.Shape(); df.moveTo(-0.135, -0.09); df.lineTo(0.135, -0.09); df.lineTo(0.135, 0.09); df.lineTo(-0.135, 0.09); df.closePath();
  const dfh = new THREE.Path(); dfh.moveTo(-0.11, -0.065); dfh.lineTo(-0.11, 0.065); dfh.lineTo(0.11, 0.065); dfh.lineTo(0.11, -0.065); dfh.closePath(); df.holes.push(dfh);
  const frame = new THREE.Mesh(extrude(df, 0.02, 0.006), M.goldPol); frame.position.set(d.x, d.y, 0.07); G.dial.add(frame);
  const dateTex = paintTex(256, 480, (g, w, h) => {
    g.fillStyle = "#F4EFE4"; g.fillRect(0, 0, w, h); g.fillStyle = "#101a3a"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "400 112px Italiana, serif"; ["05", "06", "07"].forEach((s, i) => g.fillText(s, w / 2, h / 6 + (i * h) / 3 + 6));
  });
  dateTex.repeat.set(1, 1 / 3); dateTex.offset.set(0, 1 / 3);
  const dateM = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.15), new THREE.MeshStandardMaterial({ map: dateTex, roughness: 0.6 }));
  dateM.position.set(d.x, d.y, 0.02); G.dial.add(dateM); G.dateTex = dateTex;
  // moon disc: lapis sky, two gold moons, turning behind the window
  const moonTex = paintTex(512, 512, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "#1B2F86"); gr.addColorStop(1, "#0B164A");
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,240,210,${0.4 + rnd() * 0.6})`; g.beginPath(); g.arc(rnd() * w, rnd() * w, 0.8 + rnd() * 2.2, 0, TAU); g.fill(); }
    [[w / 2, w / 2 - w * 0.208], [w / 2, w / 2 + w * 0.208]].forEach(([x, y]) => {
      const mg = g.createRadialGradient(x - 14, y - 14, 4, x, y, w * 0.14); mg.addColorStop(0, "#FFF1C4"); mg.addColorStop(0.6, "#E2BC72"); mg.addColorStop(1, "#9C7638");
      g.fillStyle = mg; g.beginPath(); g.arc(x, y, w * 0.139, 0, TAU); g.fill();
      g.fillStyle = "rgba(120,86,30,.35)"; [[-18, 10, 9], [14, -12, 6], [8, 20, 5]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); });
    });
  });
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.36, 64), new THREE.MeshPhysicalMaterial({ map: moonTex, metalness: 0.25, roughness: 0.35, clearcoat: 1 }));
  moon.position.set(m.x, m.y, 0.018); G.dial.add(moon); G.moon = moon;
  // chronograph counter hand and power-reserve hand
  const chB = new THREE.BoxGeometry(0.014, 0.29, 0.008).translate(0, 0.13, 0);
  const ch = new THREE.Group(); ch.add(new THREE.Mesh(chB, M.blued)); ch.add(new THREE.Mesh(zCyl(0.025, 0.02), M.goldPol));
  ch.position.set(DIAL.chrono.x, DIAL.chrono.y, 0.075); G.dial.add(ch); G.chrono = ch;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.008, 8, 96), M.goldPol); ring.position.set(DIAL.chrono.x, DIAL.chrono.y, 0.065); G.dial.add(ring);
  const prH = new THREE.Group(); prH.add(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.22, 0.008).translate(0, 0.1, 0), M.blued)); prH.add(new THREE.Mesh(zCyl(0.022, 0.02), M.goldPol));
  prH.position.set(DIAL.pr.x, DIAL.pr.y, 0.075); G.dial.add(prH); G.prHand = prH;
}

// hands: faceted dauphine hour and minute, a fine seconds hand, all with lume
const lumeHands = M.lume.clone();
{
  const dauph = (L, w, tail) => { const s = new THREE.Shape(); s.moveTo(0, -tail); s.lineTo(w, 0.06); s.lineTo(0, L); s.lineTo(-w, 0.06); s.closePath(); return s; };
  const hand = (L, w, z) => {
    const gH = new THREE.Group();
    gH.add(new THREE.Mesh(extrude(dauph(L, w, 0.16), 0.012, 0.006, 4), M.goldPol));
    const l = new THREE.Mesh(extrude(dauph(L * 0.72, w * 0.42, -0.14), 0.006, 0, 4), lumeHands); l.position.set(0, 0.06, 0.012); gH.add(l);
    gH.add(new THREE.Mesh(zCyl(0.055, 0.02), M.goldPol));
    gH.position.z = z; G.hands.add(gH); return gH;
  };
  G.hour = hand(0.86, 0.072, 0.1); G.minute = hand(1.3, 0.058, 0.125);
  const sec = new THREE.Group();
  sec.add(new THREE.Mesh(new THREE.BoxGeometry(0.012, 1.72, 0.008).translate(0, 0.57, 0), M.goldPol));
  sec.add(new THREE.Mesh(zCyl(0.05, 0.012).translate(0, -0.22, 0), M.goldPol));
  const tip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.1, 0.01), lumeHands); tip.position.set(0, 1.28, 0.006); sec.add(tip);
  sec.add(new THREE.Mesh(zCyl(0.032, 0.03), M.goldPol));
  sec.position.z = 0.15; G.hands.add(sec); G.sec = sec;
}

// main plate, perlage on the movement side
{
  const geo = new THREE.CylinderGeometry(1.59, 1.59, 0.1, 128).rotateX(Math.PI / 2);
  const m = new THREE.Mesh(geo, [M.steel, M.steel, M.plate]); m.position.z = -0.1; G.plate.add(m);
}

// the going train
const W = {};
function wheel(name, at, z, { n, R, h, spokes = 4, rim = 0.055, hub = 0.065, spokeW = 0.045, prof = "std", pin = null, mat = M.gold, thick = 0.026, bevel = 0.004, arbor = 0.3 }) {
  const gW = new THREE.Group();
  const geo = extrude(gearShape({ n, R, h, spokes, rim, hub, spokeW, prof, bore: 0.018 }), thick, bevel, 8);
  gW.add(new THREE.Mesh(geo, Array.isArray(mat) ? mat : [mat, M.goldPol]));
  if (pin) { const pg = extrude(gearShape({ n: pin[0], R: pin[1], h: pin[1] * 0.32, bore: 0 }), 0.09, 0, 4); const pm = new THREE.Mesh(pg, M.steel); pm.position.z = 0.055; gW.add(pm); }
  if (arbor) gW.add(new THREE.Mesh(zCyl(0.013, arbor, 12), M.steel));
  gW.position.set(at.x, at.y, z); G.wheels.add(gW); W[name] = gW; return gW;
}
wheel("ctr", P.ctr, -0.21, { n: 80, R: 0.52, h: 0.032, spokes: 5, hub: 0.08, pin: [10, 0.11] });
wheel("third", P.third, -0.245, { n: 72, R: 0.42, h: 0.03, pin: [10, 0.085] });
wheel("fourth", P.fourth, -0.28, { n: 70, R: 0.4, h: 0.028, pin: [8, 0.08] });
wheel("esc", P.esc, -0.315, { n: 20, R: 0.21, h: 0.05, prof: "esc", hub: 0.045, rim: 0.04, spokeW: 0.03, pin: [7, 0.07], mat: [M.steel, M.rhodPol] });
// barrel: a toothed drum holding the mainspring
{
  const drum = new THREE.Mesh(extrude(gearShape({ n: 96, R: 0.62, h: 0.035, bore: 0.53 }), 0.12, 0.004, 6), [M.gold, M.goldPol]);
  const gB = new THREE.Group(); gB.add(drum); gB.position.set(P.barrel.x, P.barrel.y, -0.25); G.wheels.add(gB); W.barrel = gB;
  // the mainspring: a blued spiral; light pulses run along it toward the arbor
  const pts = []; const turns = 9;
  for (let i = 0; i <= 900; i++) { const u = i / 900, a = u * turns * TAU, r = 0.09 + (0.5 - 0.09) * u; pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0)); }
  const flow = paintTex(512, 8, (g, w, h) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { const x = (i + 0.5) * w / 4, gr = g.createLinearGradient(x - 60, 0, x + 60, 0); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.5, "#fff"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - 60, 0, 120, h); }
  }, false);
  flow.wrapS = THREE.RepeatWrapping; flow.repeat.set(5, 1);
  const springMat = new THREE.MeshPhysicalMaterial({ color: 0x2C55D6, metalness: 1, roughness: 0.22, emissive: 0xEBD29A, emissiveMap: flow, emissiveIntensity: 0.3 });
  const spring = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 1400, 0.011, 5, false), springMat);
  spring.position.set(P.barrel.x, P.barrel.y, -0.25); G.wheels.add(spring); G.spring = spring; G.flow = flow; G.springMat = springMat;
  const arb = new THREE.Mesh(zCyl(0.07, 0.16, 24), M.steel); arb.position.set(P.barrel.x, P.barrel.y, -0.25); G.wheels.add(arb);
}
// balance wheel with timing screws and a blued hairspring
{
  const gB = new THREE.Group();
  gB.add(new THREE.Mesh(extrude(gearShape({ n: 0, R: 0.4, spokes: 3, rim: 0.045, hub: 0.05, spokeW: 0.04, bore: 0.015 }), 0.03, 0.005, 64), [M.gold, M.goldPol]));
  const screw = new THREE.CylinderGeometry(0.02, 0.02, 0.05, 12);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, s = new THREE.Mesh(screw, M.goldPol); s.position.set(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0); s.rotation.z = a - Math.PI / 2; gB.add(s); }
  gB.add(new THREE.Mesh(zCyl(0.012, 0.32, 12), M.steel));
  gB.position.set(P.bal.x, P.bal.y, -0.36); G.wheels.add(gB); W.bal = gB;
  const pts = []; const turns = 13;
  for (let i = 0; i <= 1200; i++) { const u = i / 1200, a = u * turns * TAU, r = 0.045 + (0.27 - 0.045) * u; pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0)); }
  const hs = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 1800, 0.0045, 4, false), M.blued);
  hs.position.set(P.bal.x, P.bal.y, -0.4); G.wheels.add(hs); W.hair = hs;
}
// pallet fork with two ruby pallet stones
const stoneMat = M.ruby.clone();
{
  const gP = new THREE.Group(), toB = Math.atan2(P.bal.y - P.pal.y, P.bal.x - P.pal.x);
  const lever = new THREE.Mesh(extrude(armShape([V(-0.02, 0), V(0.36, 0)], 0.022), 0.022, 0.004), M.steel); gP.add(lever);
  const horn = new THREE.Mesh(extrude(armShape([V(0.38, -0.05), V(0.38, 0.05)], 0.016), 0.022, 0.004), M.steel); gP.add(horn);
  const anchor = new THREE.Mesh(extrude(armShape([V(-0.12, -0.13), V(-0.04, 0), V(-0.12, 0.13)], 0.022), 0.022, 0.004), M.steel); gP.add(anchor);
  [[-0.15, -0.15], [-0.15, 0.15]].forEach(([x, y]) => { const s = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.03), stoneMat); s.position.set(x, y, 0); s.rotation.z = Math.atan2(y, x); gP.add(s); });
  gP.add(new THREE.Mesh(zCyl(0.012, 0.2, 12), M.steel));
  gP.position.set(P.pal.x, P.pal.y, -0.32); gP.userData.base = toB; G.wheels.add(gP); W.pal = gP;
}
// gongs for the minute repeater
const gong = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.01, 6, 220, TAU * 0.9), M.gong); gong.position.z = -0.3; gong.rotation.z = -0.9; G.wheels.add(gong);
const gong2 = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.01, 6, 220, TAU * 0.86), M.gong); gong2.position.z = -0.32; gong2.rotation.z = -0.85; G.wheels.add(gong2);

// bridges: Côtes de Genève arms, polished chamfers, blued screws, jewels in gold chatons
const jewels = [];
const rubyDome = new THREE.SphereGeometry(0.034, 24, 10, 0, TAU, 0, Math.PI / 2).rotateX(-Math.PI / 2);
const chaton = new THREE.TorusGeometry(0.046, 0.012, 8, 28);
function jewel(parent, x, y, z, key) {
  const gJ = new THREE.Group(), mat = key != null ? M.ruby.clone() : M.ruby;
  gJ.add(new THREE.Mesh(chaton, M.goldPol)); gJ.add(new THREE.Mesh(rubyDome, mat));
  gJ.position.set(x, y, z); parent.add(gJ);
  if (key != null) jewels[key] = { g: gJ, mat };
  return gJ;
}
const screwHead = zCyl(0.05, 0.026, 20), slot = new THREE.BoxGeometry(0.1, 0.014, 0.012);
function screw(parent, x, y, z, rot = 0) {
  const gS = new THREE.Group(); gS.add(new THREE.Mesh(screwHead, M.blued));
  const s = new THREE.Mesh(slot, M.dark); s.position.z = -0.012; s.rotation.z = rot; gS.add(s);
  gS.position.set(x, y, z); parent.add(gS);
}
function bridge(parent, pts, w, z, depth = 0.05) {
  const m = new THREE.Mesh(extrude(armShape(pts, w), depth, 0.012, 16), [M.rhod, M.rhodPol]); m.position.z = z; parent.add(m);
  return z - depth / 2 - 0.012; // the top face, toward the case back
}
{
  const top = bridge(G.bridges, [V(-1.32, -0.92), P.ctr, P.third, P.fourth, V(0.36, -1.5)], 0.1, -0.42);
  jewel(G.bridges, P.ctr.x, P.ctr.y, top, 0); jewel(G.bridges, P.third.x, P.third.y, top, 1); jewel(G.bridges, P.fourth.x, P.fourth.y, top, 2);
  screw(G.bridges, -1.32, -0.92, top - 0.01, 0.4); screw(G.bridges, 0.36, -1.5, top - 0.01, 1.2);
  const t2 = bridge(G.bridges, [V(1.3, -1.0), P.esc, P.pal], 0.078, -0.42);
  jewel(G.bridges, P.esc.x, P.esc.y, t2, 3); jewel(G.bridges, P.pal.x, P.pal.y, t2, 4); screw(G.bridges, 1.3, -1.0, t2 - 0.01, -0.3);
  const t3 = bridge(G.bridges, [V(0.56, 1.42), V(1.0, 0.62), P.bal], 0.125, -0.47, 0.04);
  jewel(G.bridges, P.bal.x, P.bal.y, t3, 5); screw(G.bridges, 0.56, 1.42, t3 - 0.01, 0.9);
  const lyre = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.007, 6, 40, Math.PI * 1.4), M.goldPol); lyre.position.set(P.bal.x, P.bal.y, t3 - 0.012); lyre.rotation.z = 0.8; G.bridges.add(lyre);
  const reg = new THREE.Mesh(extrude(armShape([V(0, 0), V(-0.42, 0.18)], 0.016), 0.012, 0.003), M.goldPol); reg.position.set(P.bal.x, P.bal.y, t3 - 0.01); G.bridges.add(reg);
  // barrel bridge with the ratchet and crown wheels on top
  const t4 = bridge(G.barrelTop, [V(-1.5, 0.6), P.barrel, P.crownW, V(0.22, 1.48)], 0.17, -0.38);
  screw(G.barrelTop, -1.5, 0.6, t4 - 0.01, 0.2); screw(G.barrelTop, 0.22, 1.48, t4 - 0.01, 1.4);
  const rat = new THREE.Group();
  rat.add(new THREE.Mesh(extrude(gearShape({ n: 60, R: 0.38, h: 0.03, prof: "saw", bore: 0.03 }), 0.028, 0.004, 8), [spanTexMat(M.soleil, 0.38), M.rhodPol]));
  screw(rat, 0, 0, -0.02, 0); rat.children[rat.children.length - 1].scale.setScalar(1.5);
  rat.position.set(P.barrel.x, P.barrel.y, t4 - 0.016); G.barrelTop.add(rat); W.ratchet = rat;
  const cw = new THREE.Group();
  cw.add(new THREE.Mesh(extrude(gearShape({ n: 30, R: 0.2, h: 0.024, bore: 0.03 }), 0.024, 0.004, 8), [spanTexMat(M.soleil, 0.2), M.rhodPol]));
  cw.position.set(P.crownW.x, P.crownW.y, t4 - 0.016); G.barrelTop.add(cw); W.crownW = cw;
  jewel(G.barrelTop, P.crownW.x, P.crownW.y, t4 - 0.032, 6);
  const cover = new THREE.Mesh(zCyl(0.54, 0.014, 96), M.gold); cover.position.set(P.barrel.x, P.barrel.y, -0.318); G.barrelTop.add(cover);
}
function spanTexMat(base, R) { const m = base.clone(); m.map = base.map.clone(); spanTex(m.map, R); m.map.needsUpdate = true; return m; }

// rotor: a skeletonised plate with circular graining and engraving, on a heavy gold rim
function drawRotor(g, n) {
  const RR = 1.6, k = n / (2 * RR), X = (x) => n / 2 + x * k, Y = (y) => n / 2 - y * k, L = (u) => u * k;
  const rg = g.createRadialGradient(X(0), Y(0), 0, X(0), Y(0), L(RR));
  for (let j = 0; j < 36; j++) { rg.addColorStop(j / 36, "#A3AAB8"); rg.addColorStop((j + 0.5) / 36, "#F0F3F8"); }
  rg.addColorStop(1, "#A3AAB8");
  g.fillStyle = rg; g.fillRect(0, 0, n, n);
  const arc = (text, r, size, color, spacing) => {
    g.font = `700 ${L(size)}px Syncopate, sans-serif`; g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle";
    const chars = [...text], ws = chars.map((c) => g.measureText(c).width + L(spacing)), total = ws.reduce((a, b) => a + b, 0);
    let a = Math.PI / 2 + total / L(r) / 2;
    chars.forEach((c, i) => {
      const da = ws[i] / L(r), mid = a - da / 2;
      g.save(); g.translate(X(Math.cos(mid) * r), Y(Math.sin(mid) * r)); g.rotate(Math.PI / 2 - mid); g.fillText(c, 0, 0); g.restore();
      a -= da;
    });
  };
  arc("AGENTICOS · CALIBRE 0.6.1 · AUTOMATIC", 1.07, 0.075, "#A57E3C", 0.02);
  arc("SELF-WINDING · CHECKSUM VERIFIED · ROLLS BACK", 1.2, 0.042, "#5E6574", 0.014);
}
const rotorTex = spanTex(paintTex(1024, 1024, drawRotor), 1.6);
rotorTex.repeat.x *= -1; // the rotor is read from the case back, so its engraving is mirrored into place
{
  const Ro = 1.56, s = new THREE.Shape();
  s.moveTo(Ro, 0); s.absarc(0, 0, Ro, 0, Math.PI, false); s.lineTo(-0.2, 0); s.absarc(0, 0, 0.2, Math.PI, TAU, false); s.closePath();
  [[0.38, 1.36], [1.78, 2.76]].forEach(([a0, a1]) => {
    const h = new THREE.Path(), r0 = 0.42, r1 = 0.86;
    h.moveTo(Math.cos(a0) * r1, Math.sin(a0) * r1); h.absarc(0, 0, r1, a0, a1, false); h.lineTo(Math.cos(a1) * r0, Math.sin(a1) * r0); h.absarc(0, 0, r0, a1, a0, true); h.closePath(); s.holes.push(h);
  });
  const plateMat = new THREE.MeshPhysicalMaterial({ color: 0xE9ECF2, metalness: 1, roughness: 0.25, map: rotorTex });
  G.rotor.add(new THREE.Mesh(extrude(s, 0.03, 0.008, 48), [plateMat, M.rhodPol]));
  const rim = new THREE.Shape(); rim.moveTo(1.6, 0); rim.absarc(0, 0, 1.6, 0, Math.PI, false); rim.lineTo(-1.3, 0); rim.absarc(0, 0, 1.3, Math.PI, 0, true); rim.closePath();
  const rm = new THREE.Mesh(extrude(rim, 0.07, 0.012, 48), [M.gold, M.goldPol]); G.rotor.add(rm);
  const hub = new THREE.Mesh(zCyl(0.2, 0.05, 48), M.goldPol); hub.position.z = -0.01; G.rotor.add(hub);
  screw(G.rotor, 0, 0, -0.045, 0.6);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; screw(G.rotor, Math.cos(a) * 0.13, Math.sin(a) * 0.13, -0.04, a); G.rotor.children[G.rotor.children.length - 1].scale.setScalar(0.45); }
  G.rotor.position.z = -0.58;
}

// light motes drifting through the studio
const motes = (() => {
  const n = SMALL ? 140 : 260, pos = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 12; pos[i * 3 + 1] = (Math.random() - 0.5) * 8; pos[i * 3 + 2] = (Math.random() - 0.5) * 10; seed[i] = Math.random(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const sprite = paintTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,240,210,1)"); gr.addColorStop(0.35, "rgba(235,210,154,.5)"); gr.addColorStop(1, "rgba(235,210,154,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.05, map: sprite, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xF3DDB0 }));
  p.userData.seed = seed; scene.add(p); return p;
})();

// sound rings for the minute repeater (voice)
const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.012, 6, 160), new THREE.MeshBasicMaterial({ color: 0xC6F4DF, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.z = -0.2; scene.add(m); return m; });

// labels for the seven jewels that never move
const tagBox = document.createElement("div"); tagBox.id = "tags"; tagBox.setAttribute("aria-hidden", "true"); document.body.appendChild(tagBox);
const blockedLis = document.querySelectorAll("#jewels .aos-blocked li");
const tags = (AOS.data && AOS.data.blocked || []).slice(0, 7).map((txt) => { const d = document.createElement("div"); d.className = "tag"; d.innerHTML = "<i></i><span></span>"; d.lastChild.textContent = txt; tagBox.appendChild(d); return d; });

// ── post: bloom catches the polished edges, rubies and lume ──
const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.3, 0.5, 1.05);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ── scenes: where the camera is and how far apart the watch is ──
// yaw 0 looks at the dial; yaw π looks at the movement through the case back.
const K = (o) => Object.assign({ yaw: 0, pitch: 0.1, dist: 10, tx: 0, ty: 0, tz: 0, shift: 0, sy: 0, e: 0, hl: 0, rl: 0, bl: 0, bo: 0, cf: 0 }, o);
const PI = Math.PI;
const KF = [
  K({ yaw: -0.5, pitch: 0.16, dist: 11.8, shift: 0.22 }),                                              // 0 hero
  K({ yaw: -0.2, pitch: 0.07, dist: 8.8, shift: 0.2 }),                                               // 1 dial
  K({ yaw: 0.62, pitch: 0.42, dist: 8.4, shift: -0.22, hl: 1 }),                                        // 2 hands
  K({ yaw: PI + 0.42, pitch: 0.34, dist: 9.8, shift: 0.25, rl: 1, bl: 0.7 }),                          // 3 gear train
  K({ yaw: PI - 0.38, pitch: 0.26, dist: 3.4, tx: 1.14, ty: -0.38, tz: -0.35, shift: -0.18, rl: 1, bl: 0.3 }), // 4 escapement
  K({ yaw: PI + 0.22, pitch: 0.16, dist: 9.6, shift: 0.25, rl: 1 }),                                    // 5 jewels
  K({ yaw: PI + 0.5, pitch: 0.36, dist: 4.8, tx: -0.5, ty: 0.5, tz: -0.3, shift: -0.2, rl: 1, bo: 1 }), // 6 mainspring
  K({ yaw: PI - 0.3, pitch: -0.06, dist: 9.6, shift: 0.22 }),                                           // 7 rotor
  K({ yaw: 0.34, pitch: 0.1, dist: 7.2, shift: -0.2 }),                                                // 8 complications
  K({ yaw: 1.22, pitch: 0.3, dist: 16.5, shift: 0, sy: -0.21, e: 1, cf: 1 }),                                     // 9 calibre, exploded
  K({ yaw: -0.55, pitch: 0.18, dist: 11.8, shift: 0.22 }),                                             // 10 install
];
const KEYS = Object.keys(KF[0]);
function kf(p) {
  const a = clamp(Math.floor(p), 0, KF.length - 1), b = Math.min(KF.length - 1, a + 1), f = smooth(p - a), o = {};
  KEYS.forEach((k) => { o[k] = KF[a][k] + (KF[b][k] - KF[a][k]) * f; });
  return o;
}
// complications: where each one is, and how to look at it
const FOCUS = [
  { p: [0, -0.8, 0.1], yaw: 0.22, d: 4.8 },    // moon phase
  { p: [0.9, 0, 0.1], yaw: 0.5, d: 4.6 },      // calendar
  { p: [-0.7, 0, 0.1], yaw: -0.15, d: 4.8 },   // chronograph
  { p: [0.55, -0.45, 0.1], yaw: 0.32, d: 4.6 }, // power reserve
  { p: [-1.4, 0.2, -0.15], yaw: -0.95, d: 6.6 }, // minute repeater
];
let comp = 0;
addEventListener("aos:tab", (e) => { if (e.detail && e.detail.list === "comp") comp = +e.detail.tab || 0; });

// ── frame ──
let sp = S.p, t = 0, last = performance.now(), mx = 0, my = 0, lastY = S.y || 0;
let phase = 0, boost = 0, rotA = Math.PI, rotV = 0, power = 0.32, ratchet = 0, askT = 0, askSteps = 0, flash = 0, lastTick = 0, dateRoll = 0, chronoA = 0, moonA = 0;
const focusV = new THREE.Vector3(), focusYaw = { v: 0, d: 0 }, target = new THREE.Vector3(), v3 = new THREE.Vector3();
const reserveFill = document.getElementById("reserveFill");
let mobile = false, W0 = 1, H0 = 1;
function resize() {
  W0 = innerWidth; H0 = innerHeight; mobile = W0 < 1100; // phones and tablets: the watch sits above the copy
  renderer.setSize(W0, H0, false); composer.setPixelRatio(DPR); composer.setSize(W0, H0);
  camera.aspect = W0 / H0; camera.updateProjectionMatrix();
}
addEventListener("resize", resize); resize();

const R_EP = 0.07, R4 = 0.4, R4P = 0.08, R3 = 0.42, R3P = 0.085, RC = 0.52, RCP = 0.11, RB = 0.62;
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (!REDUCE) t += dt;
  sp = REDUCE ? S.p : sp + (S.p - sp) * Math.min(1, dt * 3.4);
  const k = kf(sp);
  const w = (i) => near(sp, i);
  mx += ((S.mx || 0) - mx) * Math.min(1, dt * 3); my += ((S.my || 0) - my) * Math.min(1, dt * 3);
  const dy = (S.y || 0) - lastY; lastY = S.y || 0;

  // the movement: the balance swings, the escapement lets it through one tick at a time
  boost += (Math.min(3, Math.abs(dy) * 0.02) - boost) * Math.min(1, dt * 2);
  const amp = 0.5 + 2.2 * smooth(power * 4);
  if (!REDUCE) phase += dt * 1.25 * (1 + boost);
  const balA = amp * Math.sin(phase * TAU);
  const ticks = Math.floor(phase * 2), frac = phase * 2 - ticks;
  if (ticks !== lastTick) { lastTick = ticks; flash = 1; }
  flash = Math.max(0, flash - dt * 4);
  const PHI = (TAU / 20 / 2) * (ticks + smooth(frac * 7));
  const th4 = -PHI * R_EP / R4, th3 = -th4 * R4P / R3, thc = -th3 * R3P / RC, thb = -thc * RCP / RB;
  W.esc.rotation.z = -PHI; W.fourth.rotation.z = th4; W.third.rotation.z = th3; W.ctr.rotation.z = thc; W.barrel.rotation.z = thb; G.spring.rotation.z = thb;
  W.bal.rotation.z = balA; W.hair.rotation.z = balA * 0.28; W.hair.scale.setScalar(1 + 0.025 * Math.sin(balA));
  W.pal.rotation.z = W.pal.userData.base + 0.13 * Math.tanh(balA * 4);

  // the rotor hangs from its pivot; scrolling swings it and winds the mainspring
  if (!REDUCE) {
    rotV += -6 * Math.sin(rotA - Math.PI) * dt - rotV * 0.7 * dt + dy * 0.0035;
    rotV = clamp(rotV, -14, 14); rotA += rotV * dt;
    const wind = Math.abs(rotV) * dt * 0.018 + w(10) * dt * 0.12 + (comp === 3 ? w(8) * dt * 0.08 : 0);
    power = clamp(power + wind - dt * 0.0035, 0, 1); ratchet += wind * 9;
  }
  G.rotor.rotation.z = rotA; W.ratchet.rotation.z = ratchet; W.crownW.rotation.z = -ratchet * 0.38 / 0.2;
  if (reserveFill) reserveFill.style.height = (power * 100).toFixed(1) + "%";
  G.prHand.rotation.z = (150 - power * 120) * Math.PI / 180 - Math.PI / 2;

  // hands: 10:10 to start, then driven by the centre wheel; in "Hands" each step waits for a check
  const w2 = w(2);
  if (!REDUCE && w2 > 0.4) { askT += dt; if (askT > 2.6) { askT -= 2.6; askSteps++; } }
  const u = askT / 2.6, glow = smooth(u / 0.35) * (1 - smooth((u - 0.55) / 0.2));
  const askMove = (askSteps + (w2 > 0.4 ? smooth((u - 0.45) / 0.25) : 0)) * (TAU / 60);
  const minA = TAU * 10 / 60 - thc + askMove, hrA = TAU * (10 + 10 / 60) / 12 + (-thc + askMove) / 12;
  G.minute.rotation.z = -minA; G.hour.rotation.z = -hrA; G.sec.rotation.z = th4 * 1.36;
  lumeHands.emissiveIntensity = 0.3 + glow * w2 * 2.6;

  // complications
  const w8 = w(8);
  moonA += dt * (comp === 0 ? 0.5 * w8 : 0.01); G.moon.rotation.z = moonA;
  dateRoll += ((comp === 1 && w8 > 0.3 ? (Math.sin(t * 1.4) > 0 ? 1 : 0) : 0) - dateRoll) * Math.min(1, dt * 5);
  G.dateTex.offset.y = (1 - dateRoll) / 3;
  if (!REDUCE) chronoA += dt * (comp === 2 && w8 > 0.3 ? TAU / 6 : 0);
  G.chrono.rotation.z = -chronoA;
  const rep = comp === 4 ? w8 : 0;
  G.slide.position.y = 0.42 - 0.5 * smooth(rep * 1.4);
  M.gong.emissiveIntensity = rep * (0.6 + 0.6 * Math.sin(t * 9));
  rings.forEach((r, i) => { const q = (t * 0.45 + i / 3) % 1; r.scale.setScalar(1 + q * 0.8); r.material.opacity = rep * (1 - q) * 0.55; r.visible = rep > 0.01; });

  // escapement: the pallet stones flash on every tick
  stoneMat.emissiveIntensity = 0.3 + flash * 10 * w(4);
  // mainspring: power flows along the spring toward the arbor
  G.flow.offset.x -= dt * 0.35; G.springMat.emissiveIntensity = 0.25 + 1.6 * w(6);
  // the seven jewels that never move glow in turn
  const w5 = w(5);
  jewels.forEach((j, i) => {
    const pulse = Math.pow(Math.max(0, Math.sin(t * 1.5 - i * 0.9)), 6);
    j.mat.emissiveIntensity = 0.28 + w5 * (0.8 + 9 * pulse);
    if (blockedLis[i]) blockedLis[i].classList.toggle("lit", w5 > 0.3 && pulse > 0.35);
  });

  // layers apart
  const e = k.e;
  G.crystal.position.z = e * 1.9 + k.hl * 1.0;
  G.hands.position.z = e * 1.25; G.hour.position.z = 0.1 + k.hl * 0.32; G.minute.position.z = 0.125 + k.hl * 0.58; G.sec.position.z = 0.15 + k.hl * 0.84;
  G.dial.position.z = e * 0.8;
  G.wheels.position.z = -e * 0.6;
  G.bridges.position.z = -e * 1.2 - k.bl * 0.9;
  const bo = k.bo, away = new THREE.Vector2(P.barrel.x, P.barrel.y).normalize();
  G.barrelTop.position.set(away.x * bo * 1.1, away.y * bo * 1.1, -e * 1.2 - Math.max(k.bl * 0.9, bo * 0.45));
  G.rotor.position.set(0, k.rl * 4.4, -0.58 - e * 1.9 - k.rl * 0.6);
  G.rotor.visible = k.rl < 0.98;
  const cOp = 1 - k.cf;
  G.caseG.visible = cOp > 0.01; M.case.opacity = cOp; const tr = cOp < 0.999; if (M.case.transparent !== tr) { M.case.transparent = tr; M.case.needsUpdate = true; }
  G.slide.visible = cOp > 0.5;

  // camera
  const fw = comp >= 0 ? w8 : 0, F = FOCUS[comp] || FOCUS[0];
  focusV.lerp(v3.set(...F.p), Math.min(1, dt * 3)); focusYaw.v += (F.yaw - focusYaw.v) * Math.min(1, dt * 3); focusYaw.d += (F.d - focusYaw.d) * Math.min(1, dt * 3);
  const idle = Math.max(w(0), w(10), w(9));
  let yaw = k.yaw + (REDUCE ? 0 : Math.sin(t * 0.18) * 0.1 * idle) + mx * 0.06 + (focusYaw.v - 0.34) * fw;
  let pitch = k.pitch + my * 0.04;
  let dist = k.dist + (focusYaw.d - k.dist) * fw * 0.85;
  target.set(k.tx, k.ty, k.tz).addScaledVector(focusV, fw);
  let shiftX = k.shift, shiftY = k.sy;
  if (mobile) {
    dist *= Math.max(1.9, 1.0 / camera.aspect);
    shiftX = 0; shiftY = -0.27;
  }
  camera.position.set(target.x + Math.sin(yaw) * Math.cos(pitch) * dist, target.y + Math.sin(pitch) * dist, target.z + Math.cos(yaw) * Math.cos(pitch) * dist);
  camera.lookAt(target);
  camera.setViewOffset(W0, H0, -shiftX * W0, -shiftY * H0, W0, H0);

  // crown turns while you wind it
  G.crown.rotation.x += dt * (0.4 + 5 * w(10));

  // motes
  if (!REDUCE) { const pa = motes.geometry.attributes.position, sd = motes.userData.seed; for (let i = 0; i < pa.count; i++) { let y = pa.getY(i) + dt * (0.05 + sd[i] * 0.08); if (y > 4) y = -4; pa.setY(i, y); pa.setX(i, pa.getX(i) + Math.sin(t * 0.3 + sd[i] * 20) * dt * 0.03); } pa.needsUpdate = true; }

  watch.updateMatrixWorld();
  composer.render(dt);
  updateTags(w5);
}

function updateTags(w5) {
  const show = w5 > 0.04 && !mobile;
  tags.forEach((el, i) => {
    if (!show || !jewels[i]) { el.style.opacity = "0"; return; }
    jewels[i].g.getWorldPosition(v3); v3.project(camera);
    const x = (v3.x * 0.5 + 0.5) * W0, y = (-v3.y * 0.5 + 0.5) * H0;
    const flip = x + el.offsetWidth > W0 - 70;
    el.classList.toggle("flip", flip);
    el.style.transform = `translate(${flip ? x - el.offsetWidth : x}px, ${y - 8}px)`;
    el.style.opacity = (smooth((w5 - 0.04) * 2.2) * smooth((Math.sin(t * 1.5 - i * 0.9) - 0.55) * 4)).toFixed(3);
  });
}

let running = true;
function loop(now) { if (running) frame(now); if (!REDUCE) requestAnimationFrame(loop); }
document.addEventListener("visibilitychange", () => { running = !document.hidden; last = performance.now(); });
if (REDUCE) {
  const draw = () => frame(performance.now());
  addEventListener("aos:scroll", draw); addEventListener("resize", draw); addEventListener("aos:tab", draw);
  draw();
} else requestAnimationFrame(loop);
if (document.fonts) Promise.all([document.fonts.load("400 40px Italiana"), document.fonts.load("700 20px Syncopate")]).then(() => {
  dialTex.userData.redraw(); rotorTex.userData.redraw(); G.dateTex.userData.redraw(); if (REDUCE) frame(performance.now());
}).catch(() => {});
document.documentElement.classList.add("webgl");
