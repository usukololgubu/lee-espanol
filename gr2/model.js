import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const W = 117, H = 62, D = 25;           // корпус без рукоятки, мм
const DIAL_ROT = -0.6 - Math.PI / 2;
const TOP = H / 2, BACK = D / 2, FRONT = -D / 2, LEFT = -W / 2, RIGHT = W / 2;
const ACCENT = new THREE.Color('#ff8a4c');

export const VIEWS = {
  back:   { pos: [60, 45, 180],  label: 'Сзади' },
  top:    { pos: [10, 200, 40],  label: 'Сверху' },
  front:  { pos: [-25, 25, -190], label: 'Спереди' },
  left:   { pos: [-190, 25, 30], label: 'Слева' },
  right:  { pos: [190, 25, 20],  label: 'Справа' },
  bottom: { pos: [10, -200, 40], label: 'Снизу' },
};

function labelTexture(lines, { w = 256, h = 256, size = 70, color = '#e8e8e8', bg = null, font = '600' } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `${font} ${size}px system-ui, sans-serif`;
  const arr = Array.isArray(lines) ? lines : [lines];
  arr.forEach((t, i) => g.fillText(t, w / 2, h / 2 + (i - (arr.length - 1) / 2) * size * 1.05));
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

function modeDialTexture() {
  const s = 512, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d');
  g.fillStyle = '#1d1d20'; g.beginPath(); g.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2); g.fill();
  const modes = ['AUTO', 'P', 'Av', 'Tv', 'TAv', 'M', '🎥', 'MY3', 'MY2', 'MY1'];
  g.textAlign = 'center'; g.textBaseline = 'middle';
  modes.forEach((m, i) => {
    const a = -Math.PI / 2 + i * (Math.PI * 2 / modes.length);
    g.save(); g.translate(s / 2 + Math.cos(a) * s * 0.36, s / 2 + Math.sin(a) * s * 0.36);
    g.rotate(a + Math.PI / 2);
    g.fillStyle = m === 'AUTO' ? '#7fd17f' : '#eaeaea';
    g.font = `700 ${m.length > 2 ? 44 : 60}px system-ui, sans-serif`;
    g.fillText(m, 0, 0); g.restore();
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function lcdTexture() {
  const c = document.createElement('canvas'); c.width = 720; c.height = 480;
  const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 300); sky.addColorStop(0, '#3a5d86'); sky.addColorStop(1, '#c7b79a');
  g.fillStyle = sky; g.fillRect(0, 0, 720, 480);
  g.fillStyle = '#2b2a2e';
  [[40, 150, 90], [140, 90, 70], [220, 180, 110], [340, 60, 60], [410, 120, 95], [520, 170, 80], [610, 100, 110]]
    .forEach(([x, top, w]) => g.fillRect(x, top, w, 480 - top));
  g.fillStyle = '#555'; g.fillRect(0, 380, 720, 100);
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, 720, 54); g.fillRect(0, 426, 720, 54);
  g.fillStyle = '#fff'; g.font = '600 30px system-ui, sans-serif'; g.textBaseline = 'middle';
  g.fillText('Av', 20, 27); g.fillText('SNAP 2.5m', 120, 27); g.fillText('28mm', 330, 27); g.fillText('🔋', 650, 27);
  g.fillText('1/250', 120, 453); g.fillText('F8.0', 270, 453); g.fillText('ISO 400', 390, 453); g.fillText('±0.0', 560, 453);
  g.strokeStyle = '#7fd17f'; g.lineWidth = 4; g.strokeRect(300, 190, 120, 100);
  g.strokeStyle = 'rgba(127,209,127,.8)'; g.beginPath(); g.moveTo(250, 240); g.lineTo(470, 240); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// процедурная фактура: «кожа» рукоятки и мелкое зерно пластика
function leatherTexture(n = 512, cells = 2600) {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d');
  g.fillStyle = '#5a5a5a'; g.fillRect(0, 0, n, n);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < cells; i++) {
    const x = rnd() * n, y = rnd() * n, r = 4 + rnd() * 5;
    for (const [dx, dy] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) {
      const gr = g.createRadialGradient(x + dx - r * 0.3, y + dy - r * 0.3, 0, x + dx, y + dy, r);
      gr.addColorStop(0, '#9a9a9a'); gr.addColorStop(0.75, '#7a7a7a'); gr.addColorStop(1, 'rgba(70,70,70,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x + dx, y + dy, r, r * (0.7 + rnd() * 0.5), rnd() * 3, 0, 7); g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function grainTexture(n = 256) {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d');
  const img = g.createImageData(n, n);
  for (let i = 0; i < img.data.length; i += 4) { const v = 110 + Math.random() * 40; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function stripesTexture(count = 48) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 8; const g = c.getContext('2d');
  for (let i = 0; i < count; i++) { g.fillStyle = i % 2 ? '#222' : '#ddd'; g.fillRect(i * 512 / count, 0, 512 / count, 8); }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return t;
}
function shadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.6, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
}
// контур со скруглёнными углами (для шва корпуса)
function roundRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}

export function createViewer(container, controls, onPick) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const cam = new THREE.PerspectiveCamera(30, 1, 1, 2000);
  cam.position.set(...VIEWS.back.pos);
  const orbit = new OrbitControls(cam, renderer.domElement);
  orbit.enableDamping = true; orbit.enablePan = false;
  orbit.minDistance = 110; orbit.maxDistance = 400;
  orbit.target.set(0, 0, -3);

  scene.environmentIntensity = 0.9;
  scene.add(new THREE.HemisphereLight(0xfff4ea, 0x202028, 0.7));
  const key = new THREE.DirectionalLight(0xfff1e0, 2.2); key.position.set(-90, 170, 140); scene.add(key);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.6); fill.position.set(160, 30, 80); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 1.6); rim.position.set(60, 90, -200); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0xcfd8ff, 1.0); rim2.position.set(-200, -40, -60); scene.add(rim2);

  const root = new THREE.Group(); scene.add(root);
  const M = (color, rough = 0.55, metal = 0.2) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  const grain = grainTexture(); grain.repeat.set(6, 6);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1d1d20, roughness: 0.62, metalness: 0.25, bumpMap: grain, bumpScale: 0.6 });
  const leather = leatherTexture();
  const leatherMat = (rx = 1, ry = 1) => { const t = leather.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new THREE.MeshStandardMaterial({ color: 0x131315, roughness: 0.85, metalness: 0.05, bumpMap: t, bumpScale: 1.4 }); };
  const gripMat = leatherMat(1, 1), btnMat = M(0x2a2a2e, 0.38, 0.45);
  const metalMat = M(0x8a8a90, 0.3, 0.9), glassMat = M(0x0a0f18, 0.05, 0.6);

  // корпус (размеры сняты с фото: 117 × 62 × 25 мм + рукоятка 5.5 мм)
  const body = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 4, 4), bodyMat); root.add(body);
  const grip = new THREE.Mesh(new RoundedBoxGeometry(39.5, H - 1, 9, 5, 3.8), bodyMat);
  grip.position.set(38.8, 0, FRONT - 1.5); root.add(grip);
  const gripLeather = new THREE.Mesh(new RoundedBoxGeometry(37, 47, 1.2, 3, 0.55), leatherMat(1.2, 1.5));
  gripLeather.position.set(38.8, -4.6, FRONT - 6.15); root.add(gripLeather);
  // шов между передней и задней половинками корпуса
  const seamShape = roundRect(W + 0.25, H + 0.25, 4.1); seamShape.holes.push(roundRect(W - 1, H - 1, 3.6));
  const seam = new THREE.Mesh(new THREE.ExtrudeGeometry(seamShape, { depth: 0.35, bevelEnabled: false, curveSegments: 6 }), M(0x08080a, 0.9, 0));
  seam.position.z = 4; root.add(seam);
  // мягкая тень под камерой
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(190, 110), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -TOP - 7, -2); root.add(shadow);

  const pickables = [];
  const byId = {};
  function reg(id, mesh) {
    mesh.userData.id = id;
    if (mesh.material) mesh.material = Array.isArray(mesh.material) ? mesh.material.map((m) => m.clone()) : mesh.material.clone();
    (byId[id] ||= []).push(mesh); pickables.push(mesh); return mesh;
  }
  const add = (id, geo, mat, pos, rot) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos); if (rot) m.rotation.set(...rot);
    root.add(m); return id ? reg(id, m) : m;
  };
  const CAP = Math.PI / 2; // разворот надписи на торце цилиндра
  const cyl = (r, h, seg = 40) => new THREE.CylinderGeometry(r, r, h, seg);
  const btnCyl = (r, h) => new THREE.CylinderGeometry(r - 0.35, r, h, 40);
  const faceTex = (tex) => [btnMat.clone(), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0.3, color: 0xffffff }), btnMat.clone()];
  const FACE = { back: [0, 0, 0], front: [0, Math.PI, 0], top: [-Math.PI / 2, 0, 0], bottom: [Math.PI / 2, 0, 0], left: [0, -Math.PI / 2, 0], right: [0, Math.PI / 2, 0] };
  // надпись на корпусе
  const decal = (text, w, h, pos, face, size = 90, id = null, color = '#d8d8d8') => {
    const lines = String(text).split('\n');
    const tex = labelTexture(lines, { w: Math.round(256 * w / h), h: 256, size: Math.min(size, 200 / lines.length), color });
    const m = add(null, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }), pos, FACE[face]);
    if (id) { m.userData.id = id; pickables.push(m); }
    return m;
  };

  // ---------- СЗАДИ ----------
  add(null, new RoundedBoxGeometry(77, 57, 1.2, 2, 0.6), M(0x1a1a1d, 0.8, 0.1), [-19.3, -2.5, BACK + 0.3]);
  const lcd = add('lcd', new THREE.PlaneGeometry(63, 46.5), new THREE.MeshStandardMaterial({ map: lcdTexture(), roughness: 0.15, emissive: 0xffffff }), [-20.6, -1, BACK + 1.0]);
  lcd.material.emissiveMap = lcd.material.map; lcd.material.emissiveIntensity = 0.35;
  add(null, new THREE.PlaneGeometry(63, 46.5), new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.05, metalness: 1, transparent: true, opacity: 0.18 }), [-20.6, -1, BACK + 1.05]);
  decal('RICOH', 14, 3, [-19.7, -27.6, BACK + 0.95], 'back', 150);
  add(null, new RoundedBoxGeometry(13.4, 18, 1.4, 2, 0.6), leatherMat(0.45, 0.6), [44.7, 14, BACK + 0.25]);
  add(null, new RoundedBoxGeometry(5.2, 33, 1.4, 2, 0.6), leatherMat(0.18, 1.1), [48.8, -9, BACK + 0.25]);

  const backBtn = (id, label, x, y, r = 3, size = 90) => {
    const tex = labelTexture(label, { size, bg: '#2e2e33' });
    add(null, new THREE.CircleGeometry(r + 0.7, 40), M(0x0b0b0c, 0.9, 0), [x, y, BACK + 0.04]);
    return add(id, btnCyl(r, 1.6), faceTex(tex), [x, y, BACK + 0.8], [Math.PI / 2, CAP, 0]);
  };
  // ADJ: рифлёный рычажок у верхнего края
  add('adj', new RoundedBoxGeometry(11.7, 4.2, 3.4, 2, 1), btnMat, [33.4, 24.4, BACK + 1.6]);
  for (let i = 0; i < 9; i++) add(null, new THREE.BoxGeometry(0.6, 4.4, 3.6), M(0x3a3a40, 0.4, 0.5), [29 + i * 1.1, 24.4, BACK + 1.6]).userData.id = 'adj';
  decal('ADJ. ISO', 13, 2.6, [33.4, 29.3, BACK + 0.05], 'back', 150, 'adj');
  // AF-кнопка и рычажок AEL/AFL ↔ C-AF
  backBtn('afbtn', '', 30.5, 13.6, 3.2);
  add('aflever', new THREE.TorusGeometry(4.4, 0.9, 12, 40), btnMat, [30.5, 13.6, BACK + 0.6]);
  add('aflever', new RoundedBoxGeometry(5, 1.8, 1.4, 2, 0.5), btnMat, [25.4, 14.2, BACK + 1.0], [0, 0, -0.25]);
  add('aflever', new RoundedBoxGeometry(1.8, 1.6, 1.5, 2, 0.5), M(0xe8e0c8, 0.5, 0.1), [23.6, 14.7, BACK + 1.1], [0, 0, -0.25]);
  decal('AEL\nAFL', 5, 5, [21.5, 21, BACK + 0.05], 'back', 110, 'aflever');
  decal('C-AF', 5, 2.2, [21.5, 7.8, BACK + 0.05], 'back', 150, 'aflever');
  // крестовина
  const padC = [33.9, -5.3];
  add(null, new THREE.CircleGeometry(10.6, 48), M(0x151517, 0.6, 0.2), [padC[0], padC[1], BACK + 0.05]);
  const padRing = new THREE.Group(); padRing.position.set(padC[0], padC[1], BACK + 0.8); root.add(padRing);
  const dirs = [['up', Math.PI / 2, '🌷'], ['left', Math.PI, 'Fn1'], ['down', -Math.PI / 2, 'WB'], ['right', 0, '⚡']];
  dirs.forEach(([id, ang, lbl]) => {
    const seg = new THREE.Mesh(new THREE.RingGeometry(4.2, 9.5, 24, 1, ang - Math.PI / 4 + 0.04, Math.PI / 2 - 0.08), btnMat);
    seg.position.z = 0.7; padRing.add(seg); reg(id, seg);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshBasicMaterial({ map: labelTexture(lbl, { size: lbl.length > 2 ? 80 : 120 }), transparent: true }));
    lab.position.set(Math.cos(ang) * 6.9, Math.sin(ang) * 6.9, 0.75); padRing.add(lab); lab.userData.id = id; pickables.push(lab);
  });
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 9.5, 1.5, 48, 1, true), btnMat); ring.rotation.x = Math.PI / 2; padRing.add(ring);
  add('ok', btnCyl(3.5, 1.8), faceTex(labelTexture(['MENU', 'OK'], { size: 66, bg: '#2e2e33' })), [padC[0], padC[1], BACK + 1.1], [Math.PI / 2, CAP, 0]);
  backBtn('fn2', '⏱', 26, -18.6, 3, 110);
  decal('Fn2 🗑', 7, 2.4, [26, -24.4, BACK + 0.05], 'back', 150, 'fn2');
  backBtn('disp', 'DISP.', 41.5, -18.6, 3, 62);
  decal('↩', 3, 2.4, [41.5, -24.4, BACK + 0.05], 'back', 170, 'disp');
  // правая колонка: +/− и просмотр
  add(null, new RoundedBoxGeometry(5.8, 42, 0.6, 2, 0.25), M(0x141416, 0.7, 0.2), [54.6, 4.5, BACK + 0.15]);
  add('zoom', new RoundedBoxGeometry(4.6, 13, 2, 2, 0.9), new THREE.MeshStandardMaterial({ map: labelTexture(['+', '🔍', '−'], { size: 70, bg: '#2e2e33', w: 96, h: 256 }), roughness: 0.5, metalness: 0.3 }), [54.6, 18, BACK + 0.9]);
  add('playback', new RoundedBoxGeometry(4.6, 4.6, 2, 2, 0.9), new THREE.MeshStandardMaterial({ map: labelTexture('▶', { size: 140, bg: '#2e2e33' }), roughness: 0.5, metalness: 0.3 }), [54.6, 5.7, BACK + 0.9]);

  // ---------- СВЕРХУ ----------
  add('flash', new RoundedBoxGeometry(25, 1.6, 17.8, 2, 0.6), M(0x262629, 0.65, 0.25), [-45, TOP + 0.2, -3.2]);
  add(null, new THREE.PlaneGeometry(24, 3.3), M(0x8c8c90, 0.15, 0.2), [-46, TOP - 3.7, FRONT - 0.05], [0, Math.PI, 0]).userData.id = 'flash';
  add('hotshoe', new RoundedBoxGeometry(21, 1.6, 19, 2, 0.4), M(0x1a1a1c, 0.5, 0.4), [-14, TOP + 0.8, 0.7]);
  [-21.2, -6.8].forEach((x) => add(null, new THREE.BoxGeometry(2.4, 0.6, 18), metalMat, [x, TOP + 1.75, 0.7]).userData.id = 'hotshoe');
  add(null, new THREE.BoxGeometry(8, 0.3, 1.2), M(0x0a0a0a, 0.8, 0), [-14, TOP + 1.65, 6]).userData.id = 'hotshoe';
  add('power', btnCyl(2.9, 1.4), [btnMat.clone(), btnMat.clone(), btnMat.clone()], [25, TOP + 0.7, 6.1]);
  add(null, new THREE.TorusGeometry(3.6, 0.5, 8, 32), M(0x151517, 0.5, 0.3), [25, TOP + 0.2, 6.1], [Math.PI / 2, 0, 0]).userData.id = 'power';
  decal('ON/OFF', 9, 2.4, [16, TOP + 0.05, 6.1], 'top', 150, 'power');
  const sh = add('shutter', cyl(1, 2, 40), btnMat, [35, TOP + 1, -3.9]); sh.scale.set(6.5, 1, 3.2);
  const shc = add(null, cyl(1, 1, 40), M(0x151517, 0.5, 0.3), [35, TOP + 0.4, -3.9]); shc.scale.set(7.6, 1, 4.3); shc.userData.id = 'shutter';
  const dialTex = modeDialTexture();
  const kt = stripesTexture(56); const knurl = new THREE.MeshStandardMaterial({ color: 0x26262a, roughness: 0.35, metalness: 0.6, bumpMap: kt, bumpScale: 4 });
  add('modedial', cyl(7.9, 5, 64), [knurl, new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.5, metalness: 0.3 }), knurl], [51, TOP + 2.5, 3.6]).rotation.y = DIAL_ROT;
  add('modelock', cyl(2.1, 1.6), btnMat, [47.5, TOP + 0.8, -6.8]);
  add(null, new RoundedBoxGeometry(2.6, 0.4, 1, 1, 0.2), M(0xdddddd, 0.4, 0.1), [40.5, TOP + 0.1, 3.6]);
  // передний диск: широкое колесо поперёк, на переднем крае рукоятки
  add('frontdial', cyl(5, 12, 36), M(0x161618, 0.5, 0.3), [36.8, TOP - 3.4, -14.2], [0, 0, Math.PI / 2]);
  for (let i = 0; i < 28; i++) {
    const a = i / 28 * Math.PI * 2;
    const r = add(null, new THREE.BoxGeometry(12.2, 0.6, 0.7), M(0x2a2a2e, 0.55, 0.3), [36.8, TOP - 3.4 + Math.cos(a) * 5.05, -14.2 + Math.sin(a) * 5.05], [-a, 0, 0]);
    r.userData.id = 'frontdial'; pickables.push(r);
  }

  // ---------- СПЕРЕДИ ----------
  const LX = -16, LY = -1, LD = 12; // объектив с кольцом-тубусом
  add('ringcap', new THREE.TorusGeometry(24.2, 1.1, 12, 64), M(0x1c1c1f, 0.4, 0.6), [LX, LY, FRONT - 0.6]);
  add('lens', cyl(23.5, LD, 64), M(0x19191c, 0.32, 0.6), [LX, LY, FRONT - LD / 2], [Math.PI / 2, 0, 0]);
  add(null, new THREE.TorusGeometry(23.2, 0.45, 10, 64), M(0x4a4a50, 0.25, 0.85), [LX, LY, FRONT - LD]).userData.id = 'lens';
  add(null, new THREE.TorusGeometry(15.2, 0.35, 8, 64), M(0x3a3a40, 0.3, 0.8), [LX, LY, FRONT - LD + 0.1]).userData.id = 'lens';
  [3.5, 6.5].forEach((d) => add(null, new THREE.TorusGeometry(23.55, 0.35, 8, 64), M(0x0d0d0f, 0.6, 0.3), [LX, LY, FRONT - d]).userData.id = 'lens');
  const glass = add(null, new THREE.CircleGeometry(15, 64), M(0x121215, 0.5, 0.3), [LX, LY, FRONT - LD - 0.02], [0, Math.PI, 0]); glass.userData.id = 'lens'; pickables.push(glass);
  const barrier = add(null, new RoundedBoxGeometry(21, 16.5, 1, 3, 3), M(0x1f1f23, 0.45, 0.3), [LX, LY, FRONT - LD + 0.2]); barrier.userData.id = 'lens'; pickables.push(barrier);
  const ringText = new THREE.Mesh(new THREE.RingGeometry(15, 21, 64), new THREE.MeshStandardMaterial({ map: ringLabel(), roughness: 0.5, metalness: 0.3, color: 0x888888 }));
  ringText.position.set(LX, LY, FRONT - LD - 0.05); ringText.rotation.y = Math.PI; root.add(ringText); ringText.userData.id = 'lens'; pickables.push(ringText);
  add('aflamp', cyl(1.5, 0.8, 20), M(0xd8a060, 0.2, 0.1), [13.4, 23, FRONT - 0.3], [Math.PI / 2, 0, 0]);
  decal('GR', 11, 6, [-46.8, -22.3, FRONT - 0.05], 'front', 200, null, '#e6e6e6');
  [[8.5, 16.5], [-40, 16.5]].forEach(([x, y]) => add(null, new THREE.CircleGeometry(0.6, 12), M(0x000000, 1, 0), [x, y, FRONT - 0.03], [0, Math.PI, 0]));

  // ---------- ЛЕВЫЙ БОК ----------
  add('effect', btnCyl(3.4, 1.4), faceTex(labelTexture('◎', { size: 150, bg: '#2e2e33' })), [LEFT - 0.6, -4.9, -4.8], [0, 0, Math.PI / 2]);
  decal('Effect', 8, 2.4, [LEFT - 0.05, -4.9, 0.6], 'left', 150, 'effect');
  add('flashopen', new RoundedBoxGeometry(1.4, 9.6, 4.5, 2, 0.5), M(0x2a2a2e, 0.5, 0.3), [LEFT - 0.5, 7.9, -4.8]);
  for (let i = 0; i < 4; i++) add(null, new THREE.BoxGeometry(1.6, 0.5, 4.2), M(0x444449, 0.4, 0.4), [LEFT - 0.6, 5.8 + i * 1.4, -4.8]).userData.id = 'flashopen';
  decal('⚡OPEN', 9, 2.4, [LEFT - 0.05, 7.9, 0.6], 'left', 150, 'flashopen');

  // ---------- ПРАВЫЙ БОК ----------
  add('ports', new RoundedBoxGeometry(1.2, 22.5, 14, 2, 0.6), leatherMat(0.4, 0.6), [RIGHT + 0.3, -16, 5.2]);
  decal('USB/AV-OUT\nHDMI', 12, 6, [RIGHT + 0.95, -16, 5.2], 'right', 60, 'ports');
  add('eyelet', new THREE.TorusGeometry(2.6, 0.9, 10, 24), M(0x2a2a2e, 0.5, 0.3), [RIGHT + 1.2, -27, -7], [0, Math.PI / 2, 0]);

  // ---------- НИЗ ----------
  add('battery', new RoundedBoxGeometry(40, 1, 16.5, 2, 0.4), M(0x1e1e21, 0.8, 0.1), [29.3, -TOP - 0.3, -3.7]);
  add(null, new RoundedBoxGeometry(6, 0.8, 4.5, 1, 0.3), M(0x2e2e33, 0.5, 0.3), [36, -TOP - 0.8, -5]).userData.id = 'battery';
  add('tripod', cyl(4, 1, 24), metalMat, [2.9, -TOP - 0.2, -1.8]);
  add(null, cyl(2.6, 1.2, 24), M(0x050505, 0.9, 0), [2.9, -TOP - 0.3, -1.8]).userData.id = 'tripod';
  add(null, new THREE.PlaneGeometry(33.5, 9.5), new THREE.MeshBasicMaterial({ map: labelTexture('RICOH  GR', { w: 900, h: 256, size: 110, bg: '#9a9aa0', color: '#222' }) }), [-31, -TOP - 0.06, -4], FACE.bottom);

  root.position.set(0, 0, 0);

  function ringLabel() {
    const s = 512, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d');
    g.fillStyle = '#d9d9d9'; g.font = '600 30px system-ui, sans-serif'; g.textAlign = 'center';
    const txt = 'LENS f=18.3mm 1:2.8';
    const R = s * 0.43, span = Math.PI * 0.62;
    g.fillStyle = '#e0e0e0';
    [...txt].forEach((ch, i) => {
      const a = Math.PI / 2 + span / 2 - (i + 0.5) * span / txt.length;
      g.save(); g.translate(s / 2 + Math.cos(a) * R, s / 2 + Math.sin(a) * R); g.rotate(a - Math.PI / 2); g.fillText(ch, 0, 0); g.restore();
    });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  // ---------- маркеры (HTML поверх canvas) ----------
  const markerLayer = document.createElement('div'); markerLayer.className = 'markers'; container.appendChild(markerLayer);
  const anchors = {};
  controls.forEach((c) => {
    const meshes = byId[c.id]; if (!meshes) return;
    const box = new THREE.Box3(); meshes.forEach((m) => box.expandByObject(m));
    const center = box.getCenter(new THREE.Vector3());
    const el = document.createElement('button'); el.className = 'marker'; el.textContent = c.short;
    el.onclick = (e) => { e.stopPropagation(); onPick(c.id); };
    markerLayer.appendChild(el);
    anchors[c.id] = { pos: center, el, side: c.side };
  });
  const normals = { back: [0, 0, 1], front: [0, 0, -1], top: [0, 1, 0], bottom: [0, -1, 0], left: [-1, 0, 0], right: [1, 0, 0] };

  let selected = null, showAll = false;
  function setSelected(id) {
    if (selected) byId[selected]?.forEach((m) => { [].concat(m.material).forEach((mt) => mt.emissive && mt.emissive.setHex(0x000000)); });
    selected = id;
    if (id) byId[id]?.forEach((m) => { [].concat(m.material).forEach((mt) => mt.emissive && mt.emissive.copy(ACCENT).multiplyScalar(0.55)); });
    // экран держит свою подсветку
    if (id !== 'lcd') lcd.material.emissive.setHex(0xffffff);
  }

  // клики по модели
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let downAt = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(pickables, false).find((h) => h.object.userData.id);
    onPick(hit ? hit.object.userData.id : null);
  });

  // плавный облёт к стороне
  let fly = null;
  function flyTo(side) {
    const v = VIEWS[side]; if (!v) return;
    const dist = cam.position.distanceTo(orbit.target);
    const to = new THREE.Vector3(...v.pos).normalize().multiplyScalar(Math.max(dist, 170));
    fly = { from: cam.position.clone(), to, t: 0 };
  }

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.zoom = Math.min(1, cam.aspect / 1.6); cam.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container); resize();

  const tmp = new THREE.Vector3(), camDir = new THREE.Vector3();
  (function loop() {
    requestAnimationFrame(loop);
    if (fly) {
      fly.t = Math.min(1, fly.t + 0.045);
      const k = fly.t < 0.5 ? 2 * fly.t * fly.t : 1 - Math.pow(-2 * fly.t + 2, 2) / 2;
      // по сфере, чтобы не проходить сквозь камеру
      const a = fly.from.clone().normalize(), b = fly.to.clone().normalize();
      const len = THREE.MathUtils.lerp(fly.from.length(), fly.to.length(), k);
      const dir = a.lerp(b, k); if (dir.lengthSq() < 1e-4) dir.set(0, 1, 0);
      cam.position.copy(dir.normalize().multiplyScalar(len));
      if (fly.t >= 1) fly = null;
    }
    orbit.update();
    shadow.visible = cam.position.y > -20;
    renderer.render(scene, cam);
    // маркеры
    const r = renderer.domElement.getBoundingClientRect();
    camDir.copy(cam.position).normalize();
    for (const [id, a] of Object.entries(anchors)) {
      const n = normals[a.side];
      const facing = n[0] * camDir.x + n[1] * camDir.y + n[2] * camDir.z;
      const visible = (showAll && facing > 0.35) || id === selected;
      tmp.copy(a.pos).project(cam);
      a.el.style.display = visible ? '' : 'none';
      if (!visible) continue;
      a.el.style.transform = `translate(${(tmp.x + 1) / 2 * r.width}px, ${(1 - tmp.y) / 2 * r.height}px)`;
      a.el.classList.toggle('sel', id === selected);
      a.el.classList.toggle('dim', facing <= 0.35);
    }
  })();

  return {
    select(id, { fly: doFly = true } = {}) {
      setSelected(id);
      const c = controls.find((x) => x.id === id);
      if (c && doFly) {
        const n = normals[c.side];
        const camDirNow = cam.position.clone().normalize();
        if (n[0] * camDirNow.x + n[1] * camDirNow.y + n[2] * camDirNow.z < 0.5) flyTo(c.side);
      }
    },
    flyTo,
    setShowAll(v) { showAll = v; },
  };
}
