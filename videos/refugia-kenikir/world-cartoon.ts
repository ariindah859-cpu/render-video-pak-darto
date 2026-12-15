// Dunia REFUGIA-KENIKIR (tahap STILL, draf disetujui 16 Des 00:25 WIB,
// sebelum VO): sawah hijau petak Darto dikelilingi garis bunga kenikir
// oranye-kuning di pematang, petak Tetangga pematang gundul di timur,
// area payoff (gubuk/timbangan/karung) di barat.
// ATURAN TETAP: slide 0,35 close-up kata pemicu, ekspresif mulut tertutup,
// Tetangga oranye #a84a24 topi #7a2e22, Aku jaket hijau #15803d deadpan,
// Darto caping baju hijau, tidak menembus/mengambang, tanpa papan/caption
// besar/THREE.Points, dof=0 tajam. Tanpa radio (tema sawah padi).
// BENTUK KERAS: padi terkunci panen-padi (batang ramping beruas, helai daun
// ribbon melengkung halus Bezier BUKAN zigzag, malai menjuntai bulir oval);
// kenikir Cosmos sulphureus petal lebar oranye-kuning pusat kuning gelap
// daun menyirip halus, berderet di pematang tanah cokelat di atas air;
// laba-laba di jaring, kepik merah bintik hitam, tawon parasit sayap bening,
// wereng cokelat segitiga di pangkal batang dekat air — terbaca close-up.
// Cache geometri daun seperti rumpun-bambu agar init cepat di runner
// (workflow nanti PRODUCER_PLAYER_READY_TIMEOUT_MS 180000).
type RkCamPose = { pos: P3; tgt: P3; fov: number; roll: number };
type RkMats = { [k: string]: THREE.Material };
const RK: {
  st?: ReturnType<typeof CT.stage>; caping?: THREE.Mesh;
  butterflies?: THREE.Group[]; dragonfly?: THREE.Group; birds?: THREE.Group[];
  spider?: THREE.Group; ladybug?: THREE.Group; wasp?: THREE.Group;
  werengHero?: THREE.Group; werengTwist?: THREE.Group;
  tetFlowers?: THREE.Group; pulledBunch?: THREE.Group; sprayMist?: THREE.Group;
  sprayerDarto?: THREE.Group; sprayerTet?: THREE.Group; hoe?: THREE.Group;
  seedFall?: THREE.Mesh[]; sprout?: THREE.Group; palmSeeds?: THREE.Group;
  money?: THREE.Group; tears?: THREE.Mesh[]; sparkles?: THREE.Mesh[];
  tetMats?: RkMats; beam?: THREE.Group;
} = {};
const RK_DARTO = { jacket: "#4a7c3f", pants: "#7a5230", boots: "#ffe2c2", hat: "hair", cap: "#8a8a8a", hair: "#8a8a8a", skin: "#ffe2c2" };
const RK_AKU = { jacket: "#15803d", pants: "#1e3a5f", boots: "#ffe2c2", hat: "cap", cap: "#15803d", hair: "#1a1a1a", skin: "#ffe2c2" };
const RK_TETANGGA = { jacket: "#a84a24", pants: "#263238", boots: "#ffe2c2", hat: "cap", cap: "#7a2e22", hair: "#1a1a1a", skin: "#ffe2c2" };
type RkFront = { expr?: string; mode?: string; wave?: number; tilt?: number; headTilt?: number; look?: number; phase?: number; scale?: number; walk?: [number, number] };
const rkClamp01 = (x: number) => Math.min(1, Math.max(0, x));
const rkSmooth = (x: number) => { const u = rkClamp01(x); return u * u * (3 - 2 * u); };
const rkLerp = (a: number, b: number, u: number) => a + (b - a) * u;
const rkLerp3 = (a: P3, b: P3, u: number): P3 => [rkLerp(a[0], b[0], u), rkLerp(a[1], b[1], u), rkLerp(a[2], b[2], u)];
const rkRand = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
const rkSweep = (t: number, freq = 6, base = 0.62, amp = 0.26) => base + amp * Math.sin(t * freq);
const rkHop = (t: number, t0: number, t1: number, h: number) => {
  const u = (t - t0) / (t1 - t0); return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0;
};
const rkMat4 = (x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw),
    new THREE.Vector3(sx, sy, sz));
const rkEuler4 = (x: number, y: number, z: number, ex: number, ey: number, ez: number,
  sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(ex, ey, ez, "YXZ")),
    new THREE.Vector3(sx, sy, sz));
// Waktu VO terkunci 16 Des 2026: 102.78 dtk, sinkron kata pemicu.
const RK_T = { hook: 0, aturan: 5.335, eskalasi: 10.115, wereng: 16.105, reveal: 22.045, musuh: 26.845, buru: 33.815, semprotJarang: 39.225, pantau: 46.045, tabur: 53.365, aerial: 59.045, payoff: 64.825, benih: 75.775, twist: 80.705, penutup: 97.575, end: 102.78, cabut: 83.26, semprotTwist: 85.1, kuning: 91.88, menangis: 93.85 };

const rkLeafTex = () => CT.paint.ctex("rk-leaf-grad", 256, 64, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, "#2c7231"); grad.addColorStop(0.55, "#438c3c"); grad.addColorStop(1, "#6db457");
  g.fillStyle = grad; g.fillRect(0, 0, 256, 64);
  g.strokeStyle = "rgba(24,74,30,0.55)"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, 32); g.lineTo(256, 32); g.stroke();
  g.lineWidth = 1;
  for (let i = 0; i < 42; i++) {
    const x = r() * 256;
    g.strokeStyle = `rgba(20,66,26,${0.10 + r() * 0.16})`;
    g.beginPath(); g.moveTo(x, 32); g.lineTo(x + 16 + r() * 14, r() < 0.5 ? 4 : 60); g.stroke();
  }
});
const rkSoilTex = () => CT.paint.ctex("rk-soil", 256, 256, (g, r) => {
  g.fillStyle = "#7a5230"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) {
    g.fillStyle = `rgba(${70 + r() * 90},${44 + r() * 52},20,${0.14 + r() * 0.28})`;
    g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 4, 0, 7); g.fill();
  }
  for (let i = 0; i < 26; i++) { // retak tanah pematang
    g.strokeStyle = "rgba(52,32,14,0.4)"; g.lineWidth = 1.5;
    const x = r() * 256, y = r() * 256;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 70, y + 14 + r() * 36); g.stroke();
  }
});
const rkWoodTex = () => CT.paint.ctex("rk-wood-grain", 256, 256, (g, r) => {
  g.fillStyle = "#9a6f42"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 46; i++) {
    g.strokeStyle = `rgba(${70 + r() * 60},${42 + r() * 34},18,${0.35 + r() * 0.4})`; g.lineWidth = 1 + r() * 3;
    const y = r() * 256; g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(80, y + (r() - 0.5) * 14, 170, y + (r() - 0.5) * 14, 256, y); g.stroke();
  }
});
const rkSackTex = () => CT.paint.ctex("rk-sack", 128, 128, (g, r) => {
  g.fillStyle = "#d9c49a"; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i += 4) {
    g.strokeStyle = `rgba(140,110,64,${0.18 + r() * 0.2})`; g.lineWidth = 1;
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke();
  }
});
// Cache geometri daun (panjang dikuantisasi 0,02) — init cepat di runner.
const rkLeafCache = new Map<string, THREE.BufferGeometry>();
const rkLeafGeo = (len0: number, wid: number, droop: number) => {
  const len = Math.round(len0 / 0.02) * 0.02;
  const key = len.toFixed(2) + "|" + wid + "|" + droop;
  const hit = rkLeafCache.get(key);
  if (hit) return hit;
  const N = 12, top: [number, number][] = [], bot: [number, number][] = [];
  for (let k = 0; k <= N; k++) {
    const u = k / N;
    const cx = len * u, cy = 0.10 * len * Math.sin(Math.PI * u) - droop * u * u;
    const hw = (wid / 2) * Math.sin(Math.PI * (0.07 + 0.86 * u)) * (1 - u * 0.25);
    top.push([cx, cy + hw]); bot.push([cx, cy - hw]);
  }
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  for (const [px, py] of top) shape.lineTo(px, py);
  shape.lineTo(len * 1.04, -droop);
  for (const [px, py] of bot.reverse()) shape.lineTo(px, py);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: false });
  geo.translate(0, 0, -0.007);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++)
    uv.setXY(i, Math.min(1, Math.max(0, pos.getX(i) / len)), 0.5 + pos.getY(i) / Math.max(0.001, wid * 2.2));
  rkLeafCache.set(key, geo);
  return geo;
};
const rkLeafMat4 = (base: [number, number, number], dirYaw: number, pitch: number, roll: number) =>
  new THREE.Matrix4().compose(new THREE.Vector3(base[0], base[1], base[2]),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(roll, -dirYaw, -pitch, "YXZ")),
    new THREE.Vector3(1, 1, 1));
// Segmen kotak 3D antar dua titik (batang, tangkai, kaki serangga versi batch).
const rkBoxSeg = (b: ReturnType<typeof CT.batch>, m: THREE.Material,
  p0: [number, number, number], p1: [number, number, number], w: number, t: number) => {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-4) return;
  const geo = new THREE.BoxGeometry(len, w, t);
  const x = new THREE.Vector3(dx / len, dy / len, dz / len);
  const up = new THREE.Vector3(0, 1, 0);
  let z = new THREE.Vector3().crossVectors(x, up);
  if (z.lengthSq() < 1e-6) z.set(0, 0, 1); else z.normalize();
  const y = new THREE.Vector3().crossVectors(z, x).normalize();
  geo.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z));
  geo.translate((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2);
  b.add(geo, m);
};
const rkSegMesh = (m: THREE.Material, p0: [number, number, number],
  p1: [number, number, number], w: number) => {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(w, w, len, 7), m);
  mesh.position.set((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len));
  return mesh;
};
// ---- PADI terkunci (panen-padi): ribbon Bezier halus, BUKAN zigzag ----
const rkRibbon = (b: ReturnType<typeof CT.batch>, m: THREE.Material,
  x0: number, y0: number, x1: number, y1: number, z: number, w: number, t: number) => {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
  if (len < 1e-4) return;
  const g = new THREE.BoxGeometry(len, w, t);
  g.rotateZ(Math.atan2(dy, dx));
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, z);
  b.add(g, m);
};
const rkBezier = (p0: [number, number], p1: [number, number], p2: [number, number], n: number): [number, number][] => {
  const pts: [number, number][] = [];
  for (let k = 0; k <= n; k++) {
    const u = k / n, v = 1 - u;
    pts.push([v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0], v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1]]);
  }
  return pts;
};
const rkBezierAt = (p0: [number, number], p1: [number, number], p2: [number, number], u: number): [number, number, number] => {
  const v = 1 - u;
  const x = v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0];
  const y = v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1];
  const dx = 2 * v * (p1[0] - p0[0]) + 2 * u * (p2[0] - p1[0]);
  const dy = 2 * v * (p1[1] - p0[1]) + 2 * u * (p2[1] - p1[1]);
  return [x, y, Math.atan2(dy, dx)];
};
const rkBlade = (b: ReturnType<typeof CT.batch>, m: THREE.Material,
  p0: [number, number], p1: [number, number], p2: [number, number], z: number, w: number, n = 4) => {
  const pts = rkBezier(p0, p1, p2, n);
  for (let k = 0; k < pts.length - 1; k++)
    rkRibbon(b, m, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], z, w, 0.014);
};
// Bulir oval batch: ellipsoid kecil sumbu panjang mengikuti tangkai.
const rkGrainGeo = new THREE.SphereGeometry(1, 8, 6);
const rkPanicle = (b: ReturnType<typeof CT.batch>, M: RkMats, stemM: THREE.Material,
  grainM: THREE.Material, grain2M: THREE.Material, tx: number, ty: number, dir: number, z: number, s = 1) => {
  const c0: [number, number] = [tx, ty];
  const c1: [number, number] = [tx + dir * 0.11 * s, ty + 0.02 * s];
  const c2: [number, number] = [tx + dir * 0.23 * s, ty - 0.30 * s];
  const rpts = rkBezier(c0, c1, c2, 4);
  for (let k = 0; k < rpts.length - 1; k++)
    rkRibbon(b, stemM, rpts[k][0], rpts[k][1], rpts[k + 1][0], rpts[k + 1][1], z, 0.016 * s, 0.016 * s);
  for (let k = 0; k < 6; k++) {
    const u = 0.20 + k * 0.15;
    const [gx, gy, ang] = rkBezierAt(c0, c1, c2, u);
    const side = k % 2 === 0 ? 1 : -1;
    b.add(rkGrainGeo, k % 2 ? grain2M : grainM,
      rkEuler4(gx + side * 0.016 * s, gy - 0.02 * s, z + side * 0.014, 0, 0, ang - Math.PI / 2 - side * 0.18,
        0.030 * s, 0.058 * s, 0.026 * s));
  }
  for (const bu of [0.45, 0.78]) {
    const [qx, qy] = rkBezierAt(c0, c1, c2, bu);
    const b0: [number, number] = [qx, qy];
    const b1: [number, number] = [qx + dir * 0.06 * s, qy - 0.05 * s];
    const b2: [number, number] = [qx + dir * 0.13 * s, qy - 0.18 * s];
    const bpts = rkBezier(b0, b1, b2, 3);
    for (let k = 0; k < bpts.length - 1; k++)
      rkRibbon(b, stemM, bpts[k][0], bpts[k][1], bpts[k + 1][0], bpts[k + 1][1], z, 0.011 * s, 0.011 * s);
    for (const gu of [0.5, 0.9]) {
      const [gx, gy, ang] = rkBezierAt(b0, b1, b2, gu);
      b.add(rkGrainGeo, grainM, rkEuler4(gx, gy - 0.015 * s, z + 0.012, 0, 0, ang - Math.PI / 2 - 0.15,
        0.027 * s, 0.052 * s, 0.024 * s));
    }
  }
  void M;
};
// Satu rumpun padi: 3 batang ramping beruas + helai daun melengkung halus
// + malai bulir oval. baseY = permukaan air/lumpur tempat pangkal berdiri.
const rkRiceClump = (b: ReturnType<typeof CT.batch>, M: RkMats,
  px: number, pz: number, baseY: number, h: number, seed: number,
  stemM: THREE.Material, leafM: THREE.Material, grainM: THREE.Material, grain2M: THREE.Material) => {
  for (let sIdx = 0; sIdx < 3; sIdx++) {
    const ox = (sIdx - 1) * 0.09, oz = (rkRand(seed * 3 + sIdx) - 0.5) * 0.10;
    const lean = (rkRand(seed * 7 + sIdx * 3) - 0.5) * 0.14;
    const dir = rkRand(seed * 5 + sIdx) > 0.5 ? 1 : -1;
    const hh = h * (0.92 + rkRand(seed + sIdx * 11) * 0.16);
    const bx = px + ox, bz = pz + oz;
    const jx = bx + lean * 0.35, jy = baseY + hh * 0.55;
    const topX = bx + lean, topY = baseY + hh;
    rkRibbon(b, stemM, bx, baseY - 0.06, jx, jy, bz, 0.032, 0.032);
    rkRibbon(b, stemM, jx, jy, topX, topY, bz, 0.028, 0.028);
    CT.box(b, stemM, [jx - 0.027, jy - 0.017, bz - 0.027], [jx + 0.027, jy + 0.017, bz + 0.027]);
    const bl = 0.34 + rkRand(seed * 11 + sIdx) * 0.12, bh = 0.34 + rkRand(seed * 13 + sIdx) * 0.10;
    rkBlade(b, leafM, [bx, baseY + hh * 0.36], [bx + dir * bl * 0.35, baseY + hh * 0.36 + bh],
      [bx + dir * bl, baseY + hh * 0.36 + bh * 0.22], bz + 0.03, 0.078);
    rkBlade(b, leafM, [bx, baseY + hh * 0.52], [bx - dir * bl * 0.3, baseY + hh * 0.52 + bh * 0.9],
      [bx - dir * bl * 0.85, baseY + hh * 0.52 + bh * 0.32], bz - 0.03, 0.070);
    if (sIdx < 2) rkPanicle(b, M, stemM, grainM, grain2M, topX, topY, dir, bz, 0.95);
  }
};
const rkRiceField = (b: ReturnType<typeof CT.batch>, M: RkMats,
  x0: number, x1: number, z0: number, z1: number, step: number, h: number, seed0: number,
  stemM: THREE.Material, leafM: THREE.Material, grainM: THREE.Material, grain2M: THREE.Material) => {
  let seed = seed0;
  for (let x = x0; x <= x1; x += step) {
    for (let z = z0; z <= z1; z += step) {
      const jx = (rkRand(seed * 3) - 0.5) * 0.22, jz = (rkRand(seed * 5) - 0.5) * 0.22;
      rkRiceClump(b, M, x + jx, z + jz, 0.04, h * (0.92 + rkRand(seed * 7) * 0.16), seed,
        stemM, leafM, grainM, grain2M);
      seed++;
    }
  }
};
// ---- KENIKIR Cosmos sulphureus: petal lebar oranye-kuning, pusat kuning
// gelap, daun menyirip halus (rachis + anak daun sempit berpasangan) ----
const rkPetalGeo = new THREE.SphereGeometry(1, 10, 7);
const rkFlowerHead = (b: ReturnType<typeof CT.batch>, M: RkMats,
  cx: number, cy: number, cz: number, r: number, mat: THREE.Material, tiltX = -0.55, seed = 1) => {
  const petals = 8;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2 + rkRand(seed + i) * 0.15;
    const px = cx + Math.cos(a) * r * 0.78;
    const py = cy + Math.sin(a) * r * 0.78 * Math.cos(tiltX);
    const pz = cz + Math.sin(a) * r * 0.78 * Math.sin(-tiltX) * 0.6;
    b.add(rkPetalGeo, mat, rkEuler4(px, py, pz, tiltX, 0, a, r * 0.62, r * 0.34, r * 0.10));
  }
  b.add(rkPetalGeo, M.kenikirCenter, rkEuler4(cx, cy, cz + r * 0.10, tiltX, 0, 0, r * 0.42, r * 0.42, r * 0.22));
  for (let i = 0; i < 5; i++) { // bintik pusat bunga
    const a = i * 1.7 + seed;
    b.add(rkPetalGeo, M.kenikirCenterDark,
      rkMat4(cx + Math.cos(a) * r * 0.18, cy + Math.sin(a) * r * 0.15, cz + r * 0.24, r * 0.09, r * 0.09, r * 0.07));
  }
};
const rkPinnateLeaf = (b: ReturnType<typeof CT.batch>, M: RkMats,
  base: [number, number, number], yaw: number, len: number, pitch: number) => {
  const dx = Math.cos(yaw), dz = Math.sin(yaw);
  const tip: [number, number, number] = [base[0] + dx * len, base[1] + len * pitch - len * 0.18, base[2] + dz * len];
  rkBoxSeg(b, M.kenikirStem, base, tip, 0.016, 0.016);
  for (let k = 1; k <= 4; k++) {
    const u = k / 5;
    const at: [number, number, number] = [base[0] + dx * len * u,
      base[1] + (len * pitch - len * 0.18) * u, base[2] + dz * len * u];
    const ll = len * 0.34 * (1 - u * 0.35);
    for (const sgn of [-1, 1])
      b.add(rkLeafGeo(ll, 0.030, 0.05), k % 2 ? M.kenikirLeaf : M.kenikirLeafLight,
        rkLeafMat4(at, yaw + sgn * 0.85, 0.28, sgn * 0.4));
  }
  b.add(rkLeafGeo(len * 0.30, 0.028, 0.05), M.kenikirLeafLight,
    rkLeafMat4(tip, yaw, 0.15, 0));
};
const rkKenikir = (b: ReturnType<typeof CT.batch>, M: RkMats,
  px: number, pz: number, baseY: number, h: number, seed: number, heads = 3) => {
  const lean = (rkRand(seed * 3) - 0.5) * 0.16;
  const topX = px + lean, topY = baseY + h;
  rkBoxSeg(b, M.kenikirStem, [px, baseY - 0.05, pz], [px + lean * 0.4, baseY + h * 0.55, pz], 0.034, 0.034);
  rkBoxSeg(b, M.kenikirStem, [px + lean * 0.4, baseY + h * 0.55, pz], [topX, topY, pz], 0.028, 0.028);
  // cabang samping berbunga
  const branches: [number, number, number][] = [[topX, topY, pz]];
  for (let i = 0; i < heads - 1; i++) {
    const sgn = i % 2 === 0 ? 1 : -1;
    const bx = px + sgn * (0.20 + rkRand(seed + i * 7) * 0.14);
    const by = baseY + h * (0.78 + rkRand(seed + i * 11) * 0.12);
    const bz = pz + (rkRand(seed + i * 13) - 0.5) * 0.22;
    rkBoxSeg(b, M.kenikirStem, [px + lean * 0.55, baseY + h * 0.62, pz], [bx, by, bz], 0.022, 0.022);
    branches.push([bx, by, bz]);
  }
  for (let i = 0; i < 3; i++) {
    const u = 0.30 + i * 0.20;
    rkPinnateLeaf(b, M, [px + lean * u, baseY + h * u, pz],
      seed * 1.3 + i * 2.2, 0.42 + rkRand(seed + i * 5) * 0.14, 0.32);
  }
  branches.forEach(([hx, hy, hz], i) => {
    const mat = (seed + i) % 3 === 0 ? M.kenikirYellow : M.kenikirOrange;
    rkFlowerHead(b, M, hx, hy + 0.06, hz + 0.04, 0.115 + rkRand(seed + i * 3) * 0.025, mat, -0.55, seed + i);
  });
  // kuncup kecil
  b.add(rkPetalGeo, M.kenikirBud, rkMat4(px + 0.14, baseY + h * 0.72, pz + 0.08, 0.045, 0.065, 0.045));
};
// ---- SERANGGA terbaca close-up (skala kartun diperbesar) ----
const rkLadybug = (M: RkMats) => {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), M.ladyRed);
  shell.scale.set(1.15, 0.72, 0.95); shell.position.y = 0.10; shell.castShadow = true; g.add(shell);
  const split = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.02, 0.025), M.eye);
  split.position.set(-0.02, 0.205, 0); g.add(split);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 9), M.eye);
  head.scale.set(0.9, 0.75, 1); head.position.set(0.20, 0.09, 0); g.add(head);
  for (const [sx, sz] of [[-0.10, 0.08], [-0.02, -0.09], [0.06, 0.07], [-0.14, -0.05], [0.02, 0.0]] as [number, number][]) {
    const spot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 9, 7), M.eye);
    spot.scale.set(1, 0.45, 1); spot.position.set(sx, 0.20 - Math.abs(sz) * 0.35, sz); g.add(spot);
  }
  for (const sgn of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      g.add(rkSegMesh(M.eye, [(i - 1) * 0.11, 0.05, sgn * 0.12], [(i - 1) * 0.15, -0.05, sgn * 0.24], 0.014));
    g.add(rkSegMesh(M.eye, [0.26, 0.14, sgn * 0.04], [0.38, 0.24, sgn * 0.10], 0.010));
    const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), M.white);
    eyeW.position.set(0.26, 0.13, sgn * 0.055); g.add(eyeW);
  }
  return g;
};
const rkSpider = (M: RkMats) => {
  const g = new THREE.Group();
  const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 11), M.spiderBody);
  abdomen.scale.set(1.15, 0.95, 0.95); abdomen.position.set(-0.14, 0, 0); abdomen.castShadow = true; g.add(abdomen);
  const mark = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), M.spiderMark);
  mark.scale.set(1.2, 0.5, 0.8); mark.position.set(-0.16, 0.10, 0); g.add(mark);
  const ceph = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 9), M.spiderDark);
  ceph.scale.set(1.05, 0.85, 0.9); ceph.position.set(0.08, 0.01, 0); g.add(ceph);
  for (const sgn of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const hip: [number, number, number] = [0.10 - i * 0.07, 0.0, sgn * 0.08];
      const knee: [number, number, number] = [0.26 - i * 0.20, 0.20, sgn * 0.30];
      const foot: [number, number, number] = [0.34 - i * 0.24, -0.16, sgn * 0.40];
      g.add(rkSegMesh(M.spiderDark, hip, knee, 0.016));
      g.add(rkSegMesh(M.spiderDark, knee, foot, 0.012));
    }
    const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), M.white);
    eyeW.position.set(0.17, 0.06, sgn * 0.045); g.add(eyeW);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.013, 7, 6), M.eye);
    pupil.position.set(0.19, 0.06, sgn * 0.045); g.add(pupil);
  }
  return g;
};
const rkWeb = (M: RkMats, r: number) => {
  const g = new THREE.Group();
  const spokes = 9;
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    g.add(rkSegMesh(M.web, [0, 0, 0], [Math.cos(a) * r, Math.sin(a) * r, 0], 0.006));
  }
  for (const rr of [0.32, 0.55, 0.78, 0.97]) {
    for (let i = 0; i < spokes; i++) {
      const a0 = (i / spokes) * Math.PI * 2, a1 = ((i + 1) / spokes) * Math.PI * 2;
      const sag = rr * r * 0.92;
      g.add(rkSegMesh(M.web, [Math.cos(a0) * rr * r, Math.sin(a0) * rr * r, 0],
        [Math.cos((a0 + a1) / 2) * sag, Math.sin((a0 + a1) / 2) * sag, 0], 0.005));
      g.add(rkSegMesh(M.web, [Math.cos((a0 + a1) / 2) * sag, Math.sin((a0 + a1) / 2) * sag, 0],
        [Math.cos(a1) * rr * r, Math.sin(a1) * rr * r, 0], 0.005));
    }
  }
  return g;
};
const rkWasp = (M: RkMats) => {
  const g = new THREE.Group();
  const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.11, 13, 10), M.waspAmber);
  abdomen.scale.set(1.7, 0.85, 0.85); abdomen.position.set(-0.16, 0, 0); abdomen.castShadow = true; g.add(abdomen);
  for (const dx of [-0.24, -0.13, -0.03]) {
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.020, 7, 14), M.eye);
    stripe.rotation.y = Math.PI / 2; stripe.position.set(dx, 0, 0); g.add(stripe);
  }
  const sting = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 8), M.eye);
  sting.rotation.z = Math.PI / 2; sting.position.set(-0.38, 0, 0); g.add(sting);
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.10, 7), M.eye);
  waist.rotation.z = Math.PI / 2; waist.position.set(0.05, 0.01, 0); g.add(waist);
  const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 9), M.waspDark);
  thorax.scale.set(1.15, 0.95, 0.9); thorax.position.set(0.16, 0.02, 0); g.add(thorax);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 9), M.waspDark);
  head.position.set(0.32, 0.04, 0); g.add(head);
  for (const sgn of [-1, 1]) {
    const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.032, 9, 7), M.waspEye);
    eyeW.scale.set(0.7, 1.15, 0.7); eyeW.position.set(0.37, 0.07, sgn * 0.055); g.add(eyeW);
    g.add(rkSegMesh(M.eye, [0.38, 0.11, sgn * 0.03], [0.52, 0.24, sgn * 0.10], 0.009));
    const wing = new THREE.Mesh(rkLeafGeo(0.34, 0.13, 0.02), M.wingClear);
    wing.position.set(0.14, 0.10, sgn * 0.03);
    wing.rotation.set(sgn * 0.5, sgn > 0 ? 2.55 : Math.PI - 2.55 + Math.PI, 0.5);
    g.add(wing);
    for (let i = 0; i < 3; i++)
      g.add(rkSegMesh(M.eye, [0.20 - i * 0.07, -0.06, sgn * 0.06], [0.24 - i * 0.11, -0.22, sgn * 0.16], 0.010));
  }
  return g;
};
// Wereng cokelat: badan segitiga meruncing ke belakang, sayap cokelat pucat
// menutup punggung, kaki belakang panjang — di pangkal batang dekat air.
const rkWereng = (M: RkMats, s = 1) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.11 * s, 0.38 * s, 10), M.werengBody);
  body.scale.set(1, 1, 0.62); body.rotation.z = Math.PI / 2 - 0.18;
  body.position.y = 0.10 * s; body.castShadow = true; g.add(body);
  const wingL = new THREE.Mesh(rkLeafGeo(0.34 * s, 0.11 * s, 0.03), M.werengWing);
  wingL.position.set(0.10 * s, 0.16 * s, 0.02); wingL.rotation.set(0.25, Math.PI - 0.18, -0.12); g.add(wingL);
  const wingR = new THREE.Mesh(rkLeafGeo(0.34 * s, 0.11 * s, 0.03), M.werengWing);
  wingR.position.set(0.10 * s, 0.16 * s, -0.02); wingR.rotation.set(-0.25, Math.PI + 0.18, -0.12); g.add(wingR);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.065 * s, 10, 8), M.werengDark);
  head.scale.set(0.9, 0.85, 1); head.position.set(0.17 * s, 0.11 * s, 0); g.add(head);
  for (const sgn of [-1, 1]) {
    const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.028 * s, 8, 6), M.werengEye);
    eyeW.position.set(0.20 * s, 0.15 * s, sgn * 0.05 * s); g.add(eyeW);
    g.add(rkSegMesh(M.werengDark, [0.08 * s, 0.05 * s, sgn * 0.06 * s], [0.16 * s, -0.08 * s, sgn * 0.15 * s], 0.011 * s));
    g.add(rkSegMesh(M.werengDark, [-0.02 * s, 0.05 * s, sgn * 0.06 * s], [-0.06 * s, -0.08 * s, sgn * 0.16 * s], 0.011 * s));
    // kaki belakang panjang khas wereng
    g.add(rkSegMesh(M.werengDark, [-0.06 * s, 0.07 * s, sgn * 0.05 * s], [-0.22 * s, 0.14 * s, sgn * 0.13 * s], 0.013 * s));
    g.add(rkSegMesh(M.werengDark, [-0.22 * s, 0.14 * s, sgn * 0.13 * s], [-0.30 * s, -0.08 * s, sgn * 0.17 * s], 0.010 * s));
  }
  return g;
};
// Tangki semprot punggung: tangki kuning, tutup, selang, tongkat + nosel.
const rkSprayer = (M: RkMats) => {
  const g = new THREE.Group();
  const tank = new THREE.Mesh(new THREE.SphereGeometry(0.30, 14, 11), M.tankYellow);
  tank.scale.set(0.78, 1.25, 0.62); tank.castShadow = true; g.add(tank);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.10, 10), M.tankCap);
  cap.position.y = 0.40; g.add(cap);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.028, 7, 16), M.tankCap);
  band.rotation.x = Math.PI / 2; band.scale.set(1, 0.8, 1); band.position.y = -0.05; g.add(band);
  const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8), M.metal);
  pump.position.set(-0.30, 0.05, 0); pump.rotation.z = 0.5; g.add(pump);
  const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.85, 8), M.metal);
  wand.position.set(0.42, -0.28, 0.10); wand.rotation.z = 0.85; g.add(wand);
  const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 9), M.tankCap);
  nozzle.position.set(0.72, -0.55, 0.10); nozzle.rotation.z = 2.2; g.add(nozzle);
  g.add(rkSegMesh(M.eye, [0.12, 0.30, 0.08], [0.30, 0.02, 0.10], 0.020));
  g.add(rkSegMesh(M.eye, [0.30, 0.02, 0.10], [0.16, -0.02, 0.10], 0.020));
  return g;
};
// Cangkul: gagang kayu panjang + mata besi lebar. Origin di genggaman.
const rkHoe = (M: RkMats) => {
  const g = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.036, 1.45, 9), M.wood);
  handle.position.y = -0.55; handle.castShadow = true; g.add(handle);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.035), M.metal);
  blade.position.set(0.05, -1.32, 0); blade.rotation.z = 0.35; g.add(blade);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.22, 8), M.metalDark);
  neck.position.set(0, -1.24, 0); neck.rotation.z = 0.5; g.add(neck);
  return g;
};
// Telapak tangan menengadah + benih kenikir ramping gelap di atasnya.
const rkPalmSeeds = (M: RkMats) => {
  const g = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), M.skin);
  palm.scale.set(1.15, 0.38, 0.95); palm.castShadow = true; g.add(palm);
  for (let i = 0; i < 4; i++) { // jari melengkung menengadah
    const fx = -0.24 + i * 0.16;
    const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.060, 0.42, 9), M.skin);
    finger.position.set(fx, 0.10, 0.42); finger.rotation.x = 1.15; g.add(finger);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 9, 7), M.skin);
    tip.position.set(fx, 0.20, 0.58); g.add(tip);
  }
  const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.066, 0.36, 9), M.skin);
  thumb.position.set(0.42, 0.08, 0.10); thumb.rotation.set(0.7, 0, -0.8); g.add(thumb);
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.55, 11), M.skin);
  wrist.position.set(0, -0.10, -0.48); wrist.rotation.x = 1.25; g.add(wrist);
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.34, 11), M.sleeveGreen);
  sleeve.position.set(0, -0.20, -0.78); sleeve.rotation.x = 1.25; g.add(sleeve);
  for (let i = 0; i < 26; i++) { // benih kenikir: ramping gelap berujung runcing
    const a = rkRand(i * 3 + 40) * Math.PI * 2, rr = Math.sqrt(rkRand(i * 7 + 40)) * 0.24;
    const seed = new THREE.Mesh(new THREE.ConeGeometry(0.030, 0.19, 7), i % 3 ? M.seedDark : M.seedBrown);
    seed.position.set(Math.cos(a) * rr, 0.15 + (1 - rr * rr * 8) * 0.03 + rkRand(i) * 0.02, Math.sin(a) * rr * 0.8);
    seed.rotation.set(Math.PI / 2 + (rkRand(i * 11) - 0.5) * 0.7, rkRand(i * 13) * 3, 0);
    g.add(seed);
  }
  return g;
};
// Kenikir versi mesh (grup yang bisa disembunyikan/ditumbuhkan: bunga
// Tetangga yang dicabut, tunas tabur-benih).
const rkKenikirMesh = (M: RkMats, h: number, seed: number) => {
  const g = new THREE.Group();
  g.add(rkSegMesh(M.kenikirStem, [0, -0.05, 0], [0.03, h * 0.6, 0], 0.020));
  g.add(rkSegMesh(M.kenikirStem, [0.03, h * 0.6, 0], [0.06, h, 0], 0.016));
  const heads: [number, number, number][] = [[0.06, h + 0.05, 0.03]];
  for (const sgn of [-1, 1]) {
    const bx = sgn * 0.22, by = h * 0.82;
    g.add(rkSegMesh(M.kenikirStem, [0.03, h * 0.62, 0], [bx, by, 0.04], 0.013));
    heads.push([bx, by + 0.05, 0.07]);
  }
  for (let i = 0; i < 4; i++) {
    const leaf = new THREE.Mesh(rkLeafGeo(0.36, 0.10, 0.08), i % 2 ? M.kenikirLeaf : M.kenikirLeafLight);
    leaf.position.set(0.02, h * (0.3 + i * 0.14), 0);
    leaf.rotation.set(0.3, -i * 1.7 - seed, -0.35);
    g.add(leaf);
  }
  heads.forEach(([hx, hy, hz], hi) => {
    const mat = (seed + hi) % 3 === 0 ? M.kenikirYellow : M.kenikirOrange;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const petal = new THREE.Mesh(rkPetalGeo, mat);
      petal.scale.set(0.078, 0.044, 0.016);
      petal.position.set(hx + Math.cos(a) * 0.098, hy + Math.sin(a) * 0.085, hz);
      petal.rotation.set(-0.5, 0, a);
      g.add(petal);
    }
    const center = new THREE.Mesh(rkPetalGeo, M.kenikirCenter);
    center.scale.set(0.052, 0.052, 0.034); center.position.set(hx, hy, hz + 0.02); g.add(center);
  });
  return g;
};

const rkInit = (w: World) => {
  const st = RK.st = CT.stage(w, { light: "day" });
  const M: RkMats = {
    grass: CT.mat("rk-grass", { color: "#3d9142", emissive: "#143d14" }),
    grassDark: CT.mat("rk-grass-dark", { color: "#2f7d38", emissive: "#102e12" }),
    soil: CT.mat("rk-soil-mat", { color: "#a87c52", emissive: "#3a2612", map: rkSoilTex() }),
    soilDark: CT.mat("rk-soil-dark", { color: "#7a5636", emissive: "#2e1f10", map: rkSoilTex() }),
    mud: CT.mat("rk-mud", { color: "#6a4a2c", emissive: "#261806" }),
    water: CT.mat("rk-water", { color: "#8fd4d8", emissive: "#2a5a5e" }),
    waterDeep: CT.mat("rk-water-deep", { color: "#4aa8b8", emissive: "#16383e" }),
    path: CT.mat("rk-path", { color: "#d9bd8a", emissive: "#5e4a26" }),
    riceStem: CT.mat("rk-rice-stem", { color: "#6ab04c", emissive: "#2a521e" }),
    riceLeaf: CT.mat("rk-rice-leaf", { color: "#58c24e", emissive: "#2e7d32" }),
    riceLeafLight: CT.mat("rk-rice-leaf-light", { color: "#66c44a", emissive: "#2a662e" }),
    riceGrain: CT.mat("rk-rice-grain", { color: "#d9c95e", emissive: "#5e5214" }),
    riceGrain2: CT.mat("rk-rice-grain2", { color: "#c4d46a", emissive: "#4a5418" }),
    // material petak Tetangga terpisah: warnanya dimutasi hijau -> kuning terbakar saat twist
    tetStem: CT.mat("rk-tet-stem", { color: "#6ab04c", emissive: "#2a521e" }),
    tetLeaf: CT.mat("rk-tet-leaf", { color: "#58c24e", emissive: "#2e7d32" }),
    tetGrain: CT.mat("rk-tet-grain", { color: "#d9c95e", emissive: "#5e5214" }),
    tetGrain2: CT.mat("rk-tet-grain2", { color: "#c4d46a", emissive: "#4a5418" }),
    kenikirOrange: CT.mat("rk-kenikir-orange", { color: "#f28c1e", emissive: "#7a3c04" }),
    kenikirYellow: CT.mat("rk-kenikir-yellow", { color: "#f8c83a", emissive: "#8a6a10" }),
    kenikirCenter: CT.mat("rk-kenikir-center", { color: "#c47a12", emissive: "#5e3404" }),
    kenikirCenterDark: CT.mat("rk-kenikir-center-dark", { color: "#8a5410", emissive: "#3a2204" }),
    kenikirStem: CT.mat("rk-kenikir-stem", { color: "#3f7d36", emissive: "#16300f" }),
    kenikirLeaf: CT.mat("rk-kenikir-leaf", { color: "#2f7d38", emissive: "#102e12" }),
    kenikirLeafLight: CT.mat("rk-kenikir-leaf-light", { color: "#4a9c44", emissive: "#183d16" }),
    kenikirBud: CT.mat("rk-kenikir-bud", { color: "#7ab648", emissive: "#2c4a14" }),
    ladyRed: CT.mat("rk-lady-red", { color: "#d92e22", emissive: "#5e0c06" }),
    eye: CT.mat("rk-eye", "#101418"), white: CT.mat("rk-white", "#ffffff"),
    spiderBody: CT.mat("rk-spider-body", { color: "#6a4a2c", emissive: "#261806" }),
    spiderDark: CT.mat("rk-spider-dark", { color: "#3a2a1c", emissive: "#120a06" }),
    spiderMark: CT.mat("rk-spider-mark", { color: "#d9a84a", emissive: "#5e4210" }),
    web: new THREE.MeshLambertMaterial({ color: "#f2f6f8", emissive: "#6a7a82", transparent: true, opacity: 0.85 }),
    waspAmber: CT.mat("rk-wasp-amber", { color: "#e8a81e", emissive: "#6a4404" }),
    waspDark: CT.mat("rk-wasp-dark", { color: "#2e2418", emissive: "#0c0804" }),
    waspEye: CT.mat("rk-wasp-eye", { color: "#7a2e4a", emissive: "#2e0c1c" }),
    wingClear: new THREE.MeshLambertMaterial({ color: "#eaf4f8", emissive: "#7a8a92", transparent: true, opacity: 0.45, side: THREE.DoubleSide }),
    werengBody: CT.mat("rk-wereng-body", { color: "#8a5a30", emissive: "#38200c" }),
    werengWing: CT.mat("rk-wereng-wing", { color: "#c49a68", emissive: "#4a3414" }),
    werengDark: CT.mat("rk-wereng-dark", { color: "#4a3018", emissive: "#1a0e04" }),
    werengEye: CT.mat("rk-wereng-eye", { color: "#d92e22", emissive: "#5e0c06" }),
    tankYellow: CT.mat("rk-tank", { color: "#f2b81e", emissive: "#6a4c04" }),
    tankCap: CT.mat("rk-tank-cap", { color: "#c23a22", emissive: "#4a1206" }),
    metal: CT.mat("rk-metal", { color: "#c8d2da", emissive: "#4a565e" }),
    metalDark: CT.mat("rk-metal-dark", { color: "#5a646e", emissive: "#20262c" }),
    wood: CT.mat("rk-wood", { color: "#c49a68", emissive: "#4a3016", map: rkWoodTex() }),
    woodDark: CT.mat("rk-wood-dark", { color: "#7d5a36", emissive: "#33200e", map: rkWoodTex() }),
    thatch: CT.mat("rk-thatch", { color: "#b08a4a", emissive: "#4a3410", map: rkWoodTex() }),
    sack: CT.mat("rk-sack-mat", { color: "#e8d9b8", emissive: "#6a5a38", map: rkSackTex() }),
    grainHeap: CT.mat("rk-grain-heap", { color: "#e0c05e", emissive: "#6a5214" }),
    bottle: CT.mat("rk-bottle", { color: "#2e7d5e", emissive: "#0e2e20" }),
    bottleLabel: CT.mat("rk-bottle-label", { color: "#f7efdc", emissive: "#7a6e52" }),
    seal: CT.mat("rk-seal", { color: "#d92e22", emissive: "#5e0c06" }),
    money: CT.mat("rk-money", "#7ab648"), moneyAlt: CT.mat("rk-money-alt", "#d9a84a"),
    skin: CT.mat("rk-skin", { color: "#ffe2c2", emissive: "#7a5e42" }),
    sleeveGreen: CT.mat("rk-sleeve", { color: "#4a7c3f", emissive: "#1c3016" }),
    seedDark: CT.mat("rk-seed-dark", { color: "#3a2a1c", emissive: "#120a06" }),
    seedBrown: CT.mat("rk-seed-brown", { color: "#6a4a2c", emissive: "#261806" }),
    caping: CT.mat("rk-caping", "#cbb37e"),
    cloud: CT.mat("rk-cloud", { color: "#ffffff", emissive: "#8a9aa8" }),
    sun: CT.mat("rk-sun", "#ffd94a"),
    hill: CT.mat("rk-hill", { color: "#4a9c5e", emissive: "#183d22" }),
    hillFar: CT.mat("rk-hill-far", { color: "#6ab87e", emissive: "#224a2e" }),
    treeLeaf: CT.mat("rk-tree-leaf", { color: "#2f7d38", emissive: "#102e12" }),
    treeLeafLight: CT.mat("rk-tree-leaf-light", { color: "#4a9c44", emissive: "#183d16" }),
    trunk: CT.mat("rk-trunk", { color: "#7d5a36", emissive: "#33200e", map: rkWoodTex() }),
    tear: new THREE.MeshLambertMaterial({ color: "#6fc7e8", emissive: "#2a5a72", transparent: true, opacity: 0.9 }),
    mist: new THREE.MeshLambertMaterial({ color: "#eef6f2", emissive: "#7a8a82", transparent: true, opacity: 0.30 }),
  };
  RK.tetMats = { stem: M.tetStem, leaf: M.tetLeaf, grain: M.tetGrain, grain2: M.tetGrain2 };
  const b = CT.batch();
  // ---- TANAH + latar bukit/pohon ----
  const ground = new THREE.Mesh(new THREE.BoxGeometry(110, 0.5, 52), M.grass);
  ground.position.set(4, -0.27, -6); ground.receiveShadow = true; st.add(ground);
  for (let i = 0; i < 26; i++) {
    const x = -20 + rkRand(i * 3) * 48, z = 3.4 + rkRand(i * 7) * 4.5;
    b.add(new THREE.SphereGeometry(1, 10, 7), M.grassDark,
      rkMat4(x, -0.18, z, 1.6 + rkRand(i) * 1.9, 0.34, 1.2 + rkRand(i * 5)));
  }
  for (const [hx, hz, hs, hm] of [[-14, -19, 13, M.hillFar], [4, -21, 16, M.hill], [22, -19, 12, M.hillFar]] as [number, number, number, THREE.Material][])
    b.add(new THREE.SphereGeometry(1, 18, 12), hm, rkMat4(hx, -1.2, hz, hs, hs * 0.34, hs * 0.5));
  for (const [tx, tz, th] of [[-13.5, -10.5, 3.6], [-6, -11.5, 4.2], [7.5, -11, 3.8], [16, -11.5, 4.4], [23, -10, 3.4], [-18, -6, 3.2]] as [number, number, number][]) {
    b.add(new THREE.CylinderGeometry(0.16, 0.24, th * 0.55, 9), M.trunk, rkMat4(tx, th * 0.27, tz, 1, 1, 1));
    for (let i = 0; i < 5; i++) {
      const a = i * 1.35 + tx;
      b.add(new THREE.SphereGeometry(1, 12, 9), i % 2 ? M.treeLeafLight : M.treeLeaf,
        rkMat4(tx + Math.cos(a) * th * 0.22, th * (0.72 + (i % 2) * 0.16), tz + Math.sin(a) * th * 0.18,
          th * 0.34, th * 0.28, th * 0.30));
    }
  }
  // jalan tanah depan sawah
  const path = new THREE.Mesh(new THREE.BoxGeometry(52, 0.07, 1.7), M.path);
  path.position.set(4, 0.015, 4.6); path.receiveShadow = true; st.add(path);
  // ---- PETAK: air + lumpur tepi ----
  const mkPlot = (cx: number) => {
    const mud = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.10, 9.4), M.mud);
    mud.position.set(cx, -0.02, -3); mud.receiveShadow = true; st.add(mud);
    const water = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.07, 8.6), M.water);
    water.position.set(cx, 0.015, -3); water.receiveShadow = true; st.add(water);
    for (let i = 0; i < 7; i++) // petak air lebih dalam, variasi permukaan
      b.add(new THREE.SphereGeometry(1, 12, 8), M.waterDeep,
        rkMat4(cx - 4 + rkRand(i * 3 + cx) * 8, -0.06, -6.4 + rkRand(i * 7 + cx) * 6.8, 1.5, 0.16, 1.0));
  };
  mkPlot(0); mkPlot(14.5);
  // kilau air (bumbu, bukan Points)
  RK.sparkles = [];
  for (let i = 0; i < 12; i++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.015, 0.07), M.white);
    sp.position.set(-4.4 + rkRand(i * 3) * 8.8, 0.065, -6.2 + rkRand(i * 7) * 6.6);
    sp.rotation.y = rkRand(i) * 1.2; sp.layers.set(CT.NOINK); st.add(sp); RK.sparkles.push(sp);
  }
  // ---- PEMATANG tanah cokelat membulat, lebih tinggi dari air ----
  const ridgeX = (x0: number, x1: number, z: number) => {
    const len = x1 - x0, cx = (x0 + x1) / 2;
    b.add(new THREE.BoxGeometry(len, 0.38, 0.95), M.soilDark, rkMat4(cx, 0.17, z, 1, 1, 1));
    b.add(new THREE.CylinderGeometry(0.47, 0.47, len, 12), M.soil,
      rkEuler4(cx, 0.30, z, 0, 0, Math.PI / 2, 0.52, 1, 1));
  };
  const ridgeZ = (x: number, z0: number, z1: number) => {
    const len = z1 - z0, cz = (z0 + z1) / 2;
    b.add(new THREE.BoxGeometry(0.95, 0.38, len), M.soilDark, rkMat4(x, 0.17, cz, 1, 1, 1));
    b.add(new THREE.CylinderGeometry(0.47, 0.47, len, 12), M.soil,
      rkEuler4(x, 0.30, cz, Math.PI / 2, 0, 0, 1, 1, 0.52));
  };
  // petak Darto: pematang keliling
  ridgeX(-5.7, 5.7, 1.7); ridgeX(-5.7, 5.7, -7.7);
  ridgeZ(-5.7, -7.7, 1.7); ridgeZ(5.7, -7.7, 1.7);
  // petak Tetangga: pematang GUNDUL (tanpa bunga sampai twist)
  ridgeX(8.8, 20.2, 1.7); ridgeX(8.8, 20.2, -7.7);
  ridgeZ(8.8, -7.7, 1.7); ridgeZ(20.2, -7.7, 1.7);
  // rumput tipis di pematang gundul Tetangga (tetap terbaca gundul)
  for (let i = 0; i < 22; i++) {
    const x = 9.4 + rkRand(i * 3) * 10.2;
    b.add(rkLeafGeo(0.30, 0.05, 0.10), M.kenikirLeaf,
      rkLeafMat4([x, 0.48, 1.7 + (rkRand(i * 7) - 0.5) * 0.5], i * 1.9, 0.9, 0.3));
  }
  // ---- PADI kedua petak ----
  rkRiceField(b, M, -4.5, 4.5, -6.5, 0.5, 1.0, 1.08, 10,
    M.riceStem, M.riceLeaf, M.riceGrain, M.riceGrain2);
  rkRiceField(b, M, 10.0, 19.0, -6.5, 0.5, 1.0, 1.08, 500,
    M.tetStem, M.tetLeaf, M.tetGrain, M.tetGrain2);
  // rumpun hero dekat pematang depan Darto (panel wereng/buru/pantau)
  rkRiceClump(b, M, -1.7, 0.92, 0.04, 1.28, 900, M.riceStem, M.riceLeafLight, M.riceGrain, M.riceGrain2);
  rkRiceClump(b, M, -2.35, 0.95, 0.04, 1.18, 910, M.riceStem, M.riceLeaf, M.riceGrain, M.riceGrain2);
  rkRiceClump(b, M, -1.05, 0.95, 0.04, 1.20, 920, M.riceStem, M.riceLeaf, M.riceGrain2, M.riceGrain);
  rkRiceClump(b, M, 14.3, 0.55, 0.04, 1.22, 930, M.tetStem, M.tetLeaf, M.tetGrain, M.tetGrain2);
  // ---- GARIS KENIKIR keliling pematang Darto ----
  let kSeed = 100;
  for (let x = -5.3; x <= 5.35; x += 0.72) { // depan (celah di tempat Darto berdiri)
    if ((x > -2.35 && x < 1.9) || (x > 3.0 && x < 4.0)) continue;
    rkKenikir(b, M, x + (rkRand(kSeed) - 0.5) * 0.14, 1.80, 0.44, 0.80 + rkRand(kSeed * 3) * 0.18, kSeed, 3);
    kSeed += 7;
  }
  for (let x = -5.3; x <= 5.35; x += 0.72) { // belakang
    rkKenikir(b, M, x + (rkRand(kSeed) - 0.5) * 0.14, -7.7, 0.44, 0.95 + rkRand(kSeed * 3) * 0.22, kSeed, 3);
    kSeed += 7;
  }
  for (let z = -6.9; z <= 1.0; z += 0.72) { // kiri + kanan
    rkKenikir(b, M, -5.7, z + (rkRand(kSeed) - 0.5) * 0.14, 0.44, 0.95 + rkRand(kSeed * 3) * 0.22, kSeed, 3);
    kSeed += 7;
    rkKenikir(b, M, 5.7, z + (rkRand(kSeed) - 0.5) * 0.14, 0.44, 0.95 + rkRand(kSeed * 3) * 0.22, kSeed, 3);
    kSeed += 7;
  }
  // kenikir hero panel musuh-alami (lebih besar, di pematang depan kiri)
  rkKenikir(b, M, -3.55, 1.80, 0.44, 1.05, 777, 4);
  rkKenikir(b, M, -3.05, 1.86, 0.42, 0.90, 778, 3);
  // ---- AREA PAYOFF barat: gubuk + meja timbang + karung + botol tersegel ----
  const gubuk = new THREE.Group(); st.add(gubuk);
  const gFloor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 3.2), M.soilDark);
  gFloor.position.set(-9.6, 0.07, 0.1); gFloor.receiveShadow = true; gubuk.add(gFloor);
  for (const [px, pz] of [[-11.9, -1.3], [-7.3, -1.3], [-11.9, 1.5], [-7.3, 1.5]] as [number, number][]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 3.0, 9), M.woodDark);
    post.position.set(px, 1.5, pz); post.castShadow = true; gubuk.add(post);
  }
  for (let i = 0; i < 13; i++) { // dinding bilah belakang
    const slat = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.4, 7), M.woodDark);
    slat.position.set(-11.85 + i * 0.375, 1.28, -1.3); gubuk.add(slat);
  }
  for (const sgn of [-1, 1]) { // atap rumbia dua slab
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.12, 3.8), M.thatch);
    roof.position.set(-9.6 + sgn * 1.55, 3.35, 0.1); roof.rotation.z = -sgn * 0.30;
    roof.castShadow = true; gubuk.add(roof);
    for (let i = 0; i < 6; i++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.045, 0.07), M.woodDark);
      rib.position.set(-9.6 + sgn * 1.55, 3.43, -1.55 + i * 0.66); rib.rotation.z = -sgn * 0.30;
      gubuk.add(rib);
    }
  }
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.85, 9), M.thatch);
  ridge.rotation.x = Math.PI / 2; ridge.position.set(-9.6, 3.78, 0.1); gubuk.add(ridge);
  // rak botol insektisida TETAP TERSEGEL (beat payoff: hemat semprot)
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.07, 0.42), M.wood);
  shelf.position.set(-10.85, 1.42, 0.55); gubuk.add(shelf);
  for (let i = 0; i < 2; i++) {
    const bx = -11.12 + i * 0.55;
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.58, 13), M.bottle);
    bottle.position.set(bx, 1.75, 0.55); bottle.castShadow = true; gubuk.add(bottle);
    const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.15, 0.14, 13), M.bottle);
    shoulder.position.set(bx, 2.10, 0.55); gubuk.add(shoulder);
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.162, 0.162, 0.26, 13, 1, true), M.bottleLabel);
    label.position.set(bx, 1.72, 0.55); gubuk.add(label);
    const sealRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.028, 7, 14), M.seal);
    sealRing.rotation.x = Math.PI / 2; sealRing.position.set(bx, 2.16, 0.55); gubuk.add(sealRing);
    const capB = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.11, 12), M.seal);
    capB.position.set(bx, 2.24, 0.55); gubuk.add(capB);
  }
  // meja timbang + timbangan gantung piring (tanpa papan angka)
  const table = new THREE.Group(); table.position.set(-9.2, 0, 2.75); st.add(table);
  const tTop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.09, 1.0), M.wood);
  tTop.position.y = 0.95; tTop.castShadow = true; table.add(tTop);
  for (const [lx, lz] of [[-0.92, -0.38], [0.92, -0.38], [-0.92, 0.38], [0.92, 0.38]] as [number, number][]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.95, 0.09), M.woodDark);
    leg.position.set(lx, 0.48, lz); table.add(leg);
  }
  const scaleBase = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.10, 0.36), M.woodDark);
  scaleBase.position.set(-9.2, 1.05, 2.75); st.add(scaleBase);
  const scaleCol = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.82, 9), M.metal);
  scaleCol.position.set(-9.2, 1.50, 2.75); st.add(scaleCol);
  const beam = new THREE.Group(); beam.position.set(-9.2, 1.93, 2.75); st.add(beam); RK.beam = beam;
  const beamBar = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.045, 0.045), M.metal);
  beam.add(beamBar);
  const needle = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 8), M.seal);
  needle.rotation.x = Math.PI; needle.position.y = -0.10; beam.add(needle);
  for (const sgn of [-1, 1]) {
    const panX = sgn * 0.66;
    for (const dz of [-0.17, 0.17])
      beam.add(rkSegMesh(M.metal, [panX, 0, 0], [panX, -0.44, dz], 0.010));
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.20, 0.07, 16), M.metal);
    pan.position.set(panX, -0.48, 0); beam.add(pan);
  }
  // gabah di piring kiri timbangan (bulir oval terbaca) + anak timbangan kanan
  for (let i = 0; i < 46; i++) {
    const a = rkRand(i * 3 + 60) * Math.PI * 2, rr = Math.sqrt(rkRand(i * 7 + 60)) * 0.20;
    b.add(rkGrainGeo, i % 2 ? M.grainHeap : M.riceGrain,
      rkEuler4(-9.86 + Math.cos(a) * rr, 1.52 + (1 - rr * rr * 16) * 0.05, 2.75 + Math.sin(a) * rr,
        0, rkRand(i) * 3, 0.9, 0.026, 0.052, 0.024));
  }
  for (let i = 0; i < 3; i++) {
    const wt = new THREE.Mesh(new THREE.CylinderGeometry(0.055 - i * 0.010, 0.07 - i * 0.010, 0.11, 10), M.metalDark);
    wt.position.set(-8.54 + (i % 2) * 0.13, 1.56 + Math.floor(i / 2) * 0.11, 2.75); st.add(wt);
  }
  // karung gabah PENUH (satu terbuka berbutir, satu terikat) di tanah
  const mkSack = (sx: number, sz: number, open: boolean) => {
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.52, 15, 12), M.sack);
    sack.scale.set(1, 1.18, 0.88); sack.position.set(sx, 0.55, sz); sack.castShadow = true; st.add(sack);
    if (open) {
      const rimS = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.07, 8, 16), M.sack);
      rimS.rotation.x = Math.PI / 2; rimS.position.set(sx, 1.12, sz); st.add(rimS);
      const heap = new THREE.Mesh(new THREE.SphereGeometry(0.30, 13, 9), M.grainHeap);
      heap.scale.set(1, 0.42, 1); heap.position.set(sx, 1.13, sz); st.add(heap);
      for (let i = 0; i < 30; i++) {
        const a = rkRand(i * 3 + 80) * Math.PI * 2, rr = Math.sqrt(rkRand(i * 7 + 80)) * 0.24;
        b.add(rkGrainGeo, i % 2 ? M.grainHeap : M.riceGrain2,
          rkEuler4(sx + Math.cos(a) * rr, 1.24 - rr * rr * 0.5, sz + Math.sin(a) * rr,
            0, rkRand(i + 5) * 3, 0.9, 0.024, 0.048, 0.022));
      }
    } else {
      const tie = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.34, 11), M.sack);
      tie.position.set(sx, 1.28, sz); st.add(tie);
      const rope = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 7, 14), M.woodDark);
      rope.rotation.x = Math.PI / 2; rope.position.set(sx, 1.14, sz); st.add(rope);
    }
  };
  mkSack(-10.85, 3.55, true); mkSack(-7.70, 3.55, false); mkSack(-11.45, 2.05, false);
  // uang di tangan Darto (prop kecil, tanpa papan)
  const money = new THREE.Group(); st.add(money); RK.money = money;
  for (let i = 0; i < 5; i++) {
    const bill = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.02, 0.26), i % 2 ? M.money : M.moneyAlt);
    bill.position.set((rkRand(i) - 0.5) * 0.05, i * 0.022, (rkRand(i * 3) - 0.5) * 0.04);
    bill.rotation.y = (rkRand(i * 7) - 0.5) * 0.35; money.add(bill);
  }
  // ---- SERANGGA HERO + jaring di antara batang padi hero ----
  const web = rkWeb(M, 0.60);
  web.position.set(-2.0, 1.42, 1.80); web.rotation.y = 0.18; st.add(web);
  st.add(rkSegMesh(M.web, [-2.95, 1.48, 0.95], [-2.38, 1.62, 1.02], 0.007));
  st.add(rkSegMesh(M.web, [-1.85, 1.42, 0.90], [-2.38, 1.62, 1.02], 0.007));
  const spider = rkSpider(M); st.add(spider); RK.spider = spider;
  const ladybug = rkLadybug(M); st.add(ladybug); RK.ladybug = ladybug;
  // daun tempat kepik bertengger (kontak, tidak mengambang)
  const ladyLeaf = new THREE.Mesh(rkLeafGeo(0.62, 0.22, 0.12), M.kenikirLeafLight);
  ladyLeaf.position.set(-3.28, 1.14, 2.02); ladyLeaf.rotation.set(0.15, -0.5, -0.18);
  st.add(ladyLeaf);
  const wasp = rkWasp(M); st.add(wasp); RK.wasp = wasp;
  const werengHero = new THREE.Group(); st.add(werengHero); RK.werengHero = werengHero;
  const wh1 = rkWereng(M, 1.45); wh1.rotation.y = -0.5; werengHero.add(wh1);
  const wh2 = rkWereng(M, 1.05); wh2.position.set(0.34, -0.02, 0.16); wh2.rotation.y = 0.7; werengHero.add(wh2);
  const wh3 = rkWereng(M, 0.9); wh3.position.set(-0.30, -0.03, 0.20); wh3.rotation.y = -1.4; werengHero.add(wh3);
  const werengTwist = new THREE.Group(); st.add(werengTwist); RK.werengTwist = werengTwist;
  for (let i = 0; i < 6; i++) {
    const wgt = rkWereng(M, 0.95 + rkRand(i) * 0.35);
    wgt.position.set((rkRand(i * 3) - 0.5) * 0.85, rkRand(i * 7) * 0.10, (rkRand(i * 11) - 0.5) * 0.4);
    wgt.rotation.y = rkRand(i * 13) * 6.28;
    werengTwist.add(wgt);
  }
  // bunga kenikir Tetangga (hanya muncul awal twist, lalu dicabut)
  const tetFlowers = new THREE.Group(); st.add(tetFlowers); RK.tetFlowers = tetFlowers;
  for (let i = 0; i < 7; i++) {
    const plant = rkKenikirMesh(M, 0.92 + rkRand(i * 3) * 0.18, i + 3);
    plant.position.set(12.1 + i * 0.78, 0.44, 1.82);
    tetFlowers.add(plant);
  }
  const pulledBunch = new THREE.Group(); st.add(pulledBunch); RK.pulledBunch = pulledBunch;
  for (let i = 0; i < 3; i++) {
    const plant = rkKenikirMesh(M, 0.85, i + 20);
    plant.position.set(i * 0.35, 0, i * 0.12);
    plant.rotation.z = 1.35 + i * 0.18; plant.rotation.y = i * 0.7;
    pulledBunch.add(plant);
  }
  // kabut semprot twist (bola tembus pandang, bukan Points)
  const sprayMist = new THREE.Group(); st.add(sprayMist); RK.sprayMist = sprayMist;
  for (let i = 0; i < 16; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.16 + rkRand(i) * 0.20, 10, 8), M.mist);
    const u = i / 15;
    puff.position.set(u * 2.6, -u * 0.7 + (rkRand(i * 3) - 0.5) * 0.5, (rkRand(i * 7) - 0.5) * (0.3 + u * 1.3));
    puff.layers.set(CT.NOINK); sprayMist.add(puff);
  }
  const sprayerDarto = rkSprayer(M); st.add(sprayerDarto); RK.sprayerDarto = sprayerDarto;
  const sprayerTet = rkSprayer(M); st.add(sprayerTet); RK.sprayerTet = sprayerTet;
  const hoe = rkHoe(M); st.add(hoe); RK.hoe = hoe;
  // benih jatuh tabur + tunas tumbuh
  RK.seedFall = [];
  for (let i = 0; i < 14; i++) {
    const seed = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.21, 7), i % 3 ? M.seedDark : M.seedBrown);
    st.add(seed); RK.seedFall.push(seed);
  }
  const sprout = rkKenikirMesh(M, 0.95, 31);
  sprout.position.set(3.38, 0.42, 2.28); st.add(sprout); RK.sprout = sprout;
  const palmSeeds = rkPalmSeeds(M); st.add(palmSeeds); RK.palmSeeds = palmSeeds;
  const caping = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.22, 16), M.caping);
  st.add(caping); RK.caping = caping;
  RK.tears = [];
  for (let i = 0; i < 6; i++) {
    const tear = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 7), M.tear);
    tear.scale.set(0.8, 1.4, 0.8); tear.layers.set(CT.NOINK); st.add(tear); RK.tears.push(tear);
  }
  // matahari + awan
  const sun = new THREE.Group(); sun.position.set(-14, 8.6, -15); st.add(sun);
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 12), M.sun));
  for (let i = 0; i < 8; i++) {
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.9, 6), M.sun);
    const a = i * Math.PI / 4;
    ray.position.set(Math.cos(a) * 1.32, Math.sin(a) * 1.32, 0);
    ray.rotation.z = a - Math.PI / 2; sun.add(ray);
  }
  for (const [cx, cy, cz] of [[-7, 9.6, -14], [5, 10.2, -15], [16, 9.2, -13]] as [number, number, number][]) {
    const cloud = new THREE.Group(); cloud.position.set(cx, cy, cz); st.add(cloud);
    for (const [dx, dy, r] of [[0, 0, 1.35], [-1.15, -0.2, 0.95], [1.2, -0.15, 1.05]] as [number, number, number][]) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), M.cloud);
      puff.scale.set(r, r * 0.5, r * 0.75); puff.position.set(dx, dy, 0); cloud.add(puff);
    }
  }
  // bumbu: kupu-kupu di bunga, capung di atas air, burung lewat
  RK.butterflies = [];
  for (let i = 0; i < 3; i++) {
    const bf = new THREE.Group(); st.add(bf); RK.butterflies.push(bf);
    const bfBody = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.028, 0.30, 7), M.eye);
    bfBody.rotation.z = Math.PI / 2; bf.add(bfBody);
    for (const sgn of [-1, 1]) {
      const wing = new THREE.Mesh(rkLeafGeo(0.30, 0.20, 0.02),
        CT.mat(`rk-bfly-${i}`, i % 2 ? "#f2a03a" : "#e8548a"));
      wing.position.set(0, 0.02, 0);
      wing.rotation.y = sgn > 0 ? -0.9 : Math.PI + 0.9;
      bf.add(wing);
    }
  }
  const dragonfly = new THREE.Group(); st.add(dragonfly); RK.dragonfly = dragonfly;
  const dfBody = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.014, 0.55, 8),
    CT.mat("rk-dragonfly", "#2e8a9c"));
  dfBody.rotation.z = Math.PI / 2; dragonfly.add(dfBody);
  const dfHead = new THREE.Mesh(new THREE.SphereGeometry(0.05, 9, 7), M.eye);
  dfHead.position.set(0.30, 0.01, 0); dragonfly.add(dfHead);
  for (const sgn of [-1, 1]) for (const dx of [0.10, -0.02]) {
    const wing = new THREE.Mesh(rkLeafGeo(0.42, 0.10, 0.01), M.wingClear);
    wing.position.set(dx, 0.03, 0);
    wing.rotation.y = sgn > 0 ? -1.25 : Math.PI + 1.25;
    dragonfly.add(wing);
  }
  RK.birds = [];
  for (let i = 0; i < 5; i++) {
    const bird = new THREE.Group();
    const bb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 9, 7), M.eye);
    bb.scale.set(1.5, 0.8, 0.8); bird.add(bb);
    for (const sgn of [-1, 1]) {
      const wing = new THREE.Mesh(rkLeafGeo(0.42, 0.13, 0.04), M.eye);
      wing.rotation.y = sgn > 0 ? -0.4 : Math.PI + 0.4; wing.rotation.z = sgn * 0.35;
      bird.add(wing);
    }
    st.add(bird); RK.birds.push(bird);
  }
  CT.build(b, st);
  return st;
};

// ---- KAMERA kata pemicu: pose tiba tepat di kata, slide 0,35 ----
const RK_POSES: [number, RkCamPose][] = [
  [0.00, { pos: [0, 3.1, 10.6], tgt: [0, 1.15, -1.4], fov: 46, roll: 0 }],               // 1 hook wide
  [1.34, { pos: [-2.7, 1.85, 5.6], tgt: [-3.35, 1.25, 1.85], fov: 43, roll: 0 }],      // slide CU kenikir "bunga"
  [5.33, { pos: [12.3, 2.35, 7.6], tgt: [14.35, 1.2, 1.5], fov: 45, roll: 0 }],          // 2 aturan cangkul gundul
  [10.12, { pos: [12.4, 2.3, 7.4], tgt: [14.5, 1.05, 0.9], fov: 45, roll: 0 }],          // 3a pematang gundul dulu
  [14.12, { pos: [7.25, 3.7, 12.6], tgt: [7.25, 1.0, -1.2], fov: 47, roll: 0 }],       // 3b perbandingan dua petak
  [16.11, { pos: [-1.65, 1.5, 4.0], tgt: [-1.7, 0.55, 0.9], fov: 42, roll: 0 }],         // 4a wereng CU pangkal
  [21.02, { pos: [-1.65, 1.65, 4.2], tgt: [-1.7, 0.68, 0.85], fov: 42, roll: 0 }],        // 4b naik padi hijau segar
  [22.05, { pos: [0.6, 2.25, 7.8], tgt: [0.4, 1.35, 1.5], fov: 45, roll: 0 }],           // 5 reveal tunjuk kenikir
  [26.84, { pos: [-3.65, 1.9, 5.5], tgt: [-2.72, 1.15, 1.6], fov: 43, roll: 0 }],        // 6 orbit kenikir+musuh alami
  [31.24, { pos: [-2.72, 1.78, 5.8], tgt: [-2.72, 1.12, 1.55], fov: 43, roll: 0 }],
  [32.12, { pos: [-1.8, 1.9, 5.5], tgt: [-2.72, 1.15, 1.6], fov: 43, roll: 0 }],
  [33.81, { pos: [-1.65, 1.55, 4.3], tgt: [-1.7, 0.62, 0.95], fov: 42, roll: 0 }],         // 7 kepik/laba-laba dekati wereng
  [39.23, { pos: [0, 2.35, 8.4], tgt: [0, 1.3, 1.7], fov: 45, roll: 0 }],                // 8 jalan pematang tangki tak dipakai
  [46.05, { pos: [-0.65, 1.95, 6.1], tgt: [-0.85, 0.95, 1.3], fov: 43, roll: 0 }],       // 9 jongkok periksa pangkal
  [53.37, { pos: [3.05, 1.95, 5.9], tgt: [3.15, 1.0, 1.95], fov: 43, roll: 0 }],         // 10 tabur benih CU + tumbuh
  [59.05, { pos: [0, 11.8, 9.8], tgt: [0, 0, -2.7], fov: 46, roll: 0 }],                 // 11 aerial garis bunga
  [64.83, { pos: [-9.2, 2.65, 10.4], tgt: [-9.2, 1.25, 2.5], fov: 45, roll: 0 }],        // 12 payoff karung+timbang+uang
  [75.78, { pos: [0.9, 2.65, 6.3], tgt: [0.9, 1.35, 2.25], fov: 43, roll: 0 }],         // 13 benih di telapak
  [80.70, { pos: [12.7, 2.4, 8.0], tgt: [13.9, 1.1, 1.6], fov: 45, roll: 0 }],           // 14a twist cabut bunga
  [85.10, { pos: [13.6, 2.8, 8.8], tgt: [14.5, 1.05, 0.9], fov: 45, roll: 0 }],        // 14b semprot semua
  [93.85, { pos: [14.5, 3.05, 7.7], tgt: [14.5, 1.1, 1.15], fov: 45, roll: 0 }],       // 14c menangis padi kuning
  [97.58, { pos: [0, 10.8, 10.2], tgt: [0, 0.2, -2.3], fov: 46, roll: 0 }],              // 15 aerial penutup melambai
];
const rkCamAt = (t: number): RkCamPose => {
  let cur = RK_POSES[0][1];
  for (let i = 1; i < RK_POSES.length; i++) {
    const [pt, pose] = RK_POSES[i];
    if (t >= pt) { cur = pose; continue; }
    if (t >= pt - 0.35) {
      const u = rkSmooth((t - (pt - 0.35)) / 0.35);
      return { pos: rkLerp3(cur.pos, pose.pos, u), tgt: rkLerp3(cur.tgt, pose.tgt, u),
        fov: rkLerp(cur.fov, pose.fov, u), roll: rkLerp(cur.roll, pose.roll, u) };
    }
    break;
  }
  return cur;
};

const rkFrame = (t: number) => {
  const st = RK.st!;
  const c = rkCamAt(t);
  st.look(c.pos, c.tgt, c.fov, c.roll);
  st.dof(0);
  st.light("day");
  // padi Tetangga: hijau segar -> menguning seperti terbakar (twist)
  if (RK.tetMats) {
    const u = rkSmooth((t - RK_T.kuning) / 0.8);
    const set = (m: THREE.Material, a: [number, number, number], bcol: [number, number, number]) =>
      (m as THREE.MeshLambertMaterial).color.setRGB(
        rkLerp(a[0], bcol[0], u), rkLerp(a[1], bcol[1], u), rkLerp(a[2], bcol[2], u));
    set(RK.tetMats.stem, [0.42, 0.69, 0.30], [0.78, 0.62, 0.22]);
    set(RK.tetMats.leaf, [0.35, 0.76, 0.31], [0.98, 0.80, 0.28]);
    (RK.tetMats.leaf as THREE.MeshLambertMaterial).emissive.setRGB(rkLerp(0.18,0.45,u), rkLerp(0.49,0.34,u), rkLerp(0.20,0.06,u));
    set(RK.tetMats.grain, [0.85, 0.79, 0.37], [0.66, 0.49, 0.17]);
    set(RK.tetMats.grain2, [0.77, 0.83, 0.42], [0.78, 0.62, 0.20]);
  }
  RK.sparkles?.forEach((sp, i) => {
    const s = 0.7 + 0.5 * Math.abs(Math.sin(t * 2.2 + i * 1.7));
    sp.scale.set(s, 1, 1);
  });
  if (RK.beam) RK.beam.rotation.z = t >= RK_T.payoff && t < RK_T.benih
    ? 0.035 * Math.sin(t * 2.4) : 0.02;
  // ---- serangga hero: diam di rumahnya, mendekati wereng saat buru ----
  const buruU = rkSmooth((t - (RK_T.buru + 0.5)) / 3.0) * (1 - rkSmooth((t - RK_T.semprotJarang) / 2));
  if (RK.spider) {
    RK.spider.position.set(rkLerp(-2.0, -1.24, buruU),
      rkLerp(1.42, 0.82, buruU) + 0.02 * Math.sin(t * 3.1), rkLerp(1.88, 1.42, buruU));
    RK.spider.scale.setScalar(0.95);
    RK.spider.rotation.y = rkLerp(0.2, -2.6, buruU);
    RK.spider.rotation.z = 0.06 * Math.sin(t * 4.2);
  }
  if (RK.ladybug) {
    RK.ladybug.position.set(rkLerp(-2.98, -2.22, buruU),
      rkLerp(1.34, 0.52, buruU) + 0.015 * Math.abs(Math.sin(t * 6)), rkLerp(2.10, 1.30, buruU));
    RK.ladybug.rotation.y = rkLerp(-0.5, 0.35, buruU); RK.ladybug.scale.setScalar(0.92);
  }
  if (RK.wasp) {
    const hx = rkLerp(-1.82, -1.52, buruU) + 0.12 * Math.sin(t * 2.6);
    const hy = rkLerp(1.46, 1.22, buruU) + 0.07 * Math.sin(t * 5.3);
    RK.wasp.visible = t < RK_T.aturan || (t >= RK_T.reveal && t < RK_T.semprotJarang);
    RK.wasp.scale.setScalar(0.72);
    RK.wasp.position.set(hx, hy, rkLerp(2.02, 1.32, buruU) + 0.07 * Math.cos(t * 2.1));
    RK.wasp.rotation.y = -0.6 + 0.5 * Math.sin(t * 1.9);
    RK.wasp.rotation.z = 0.12 * Math.sin(t * 7);
  }
  if (RK.werengHero) {
    const flee = rkSmooth((t - (RK_T.buru + 5.2)) / 0.7) * (1 - rkSmooth((t - RK_T.semprotJarang) / 2));
    RK.werengHero.position.set(-1.7 + flee * 0.62,
      0.42 + rkHop(t, RK_T.buru + 5.2, RK_T.buru + 5.9, 0.22), 1.38);
    RK.werengHero.scale.setScalar(1.18);
    RK.werengHero.rotation.y = 0.08 * Math.sin(t * 2.4);
  }
  if (RK.werengTwist) {
    RK.werengTwist.visible = t >= RK_T.semprotTwist - 0.7;
    RK.werengTwist.position.set(14.3, 0.20 + 0.02 * Math.abs(Math.sin(t * 5)), 1.14);
  }
  // ---- twist props ----
  if (RK.tetFlowers) {
    RK.tetFlowers.visible = t >= RK_T.twist && t < RK_T.cabut;
    const shake = t >= RK_T.twist + 0.6 ? 0.05 * Math.sin(t * 16) : 0;
    RK.tetFlowers.rotation.z = shake;
    RK.tetFlowers.position.y = -0.35 * rkSmooth((t - (RK_T.cabut - 0.4)) / 0.4);
  }
  if (RK.pulledBunch) {
    RK.pulledBunch.visible = t >= RK_T.cabut && t < RK_T.penutup;
    RK.pulledBunch.position.set(13.75, 0.54, 2.30); RK.pulledBunch.scale.setScalar(0.8);
  }
  if (RK.sprayMist) {
    RK.sprayMist.visible = t >= RK_T.cabut && t < RK_T.menangis;
    RK.sprayMist.position.set(14.75, 1.05, 1.35);
    RK.sprayMist.rotation.y = 2.55; // kabut menyapu ke petak padi (-z)
    const s = 0.9 + 0.18 * Math.sin(t * 9);
    RK.sprayMist.scale.set(s, 1, 1);
  }
  if (RK.hoe) {
    RK.hoe.visible = t >= RK_T.aturan && t < RK_T.eskalasi;
    RK.hoe.position.set(14.70, 1.56, 2.30);
    RK.hoe.rotation.x = -0.55 + 0.42 * Math.sin(t * 4.6);
    RK.hoe.rotation.z = 0.30;
  }
  // tabur benih: benih jatuh dari tangan, tunas tumbuh timelapse
  RK.seedFall?.forEach((seed, i) => {
    seed.visible = t >= RK_T.tabur && t < RK_T.tabur + 3.6;
    const u = ((t * 0.9 + i / 14) % 1);
    seed.position.set(3.24 + Math.sin(i * 7) * 0.16 * u, 1.55 - u * u * 1.0, 2.28 + Math.cos(i * 5) * 0.10 * u);
    seed.rotation.set(t * 3 + i, i, 0);
  });
  if (RK.sprout) {
    RK.sprout.visible = t >= RK_T.tabur;
    const u = 0.14 + 0.86 * rkSmooth((t - (RK_T.tabur + 1.2)) / 4.6);
    RK.sprout.scale.setScalar(Math.min(1, u));
  }
  if (RK.palmSeeds) {
    RK.palmSeeds.visible = t >= RK_T.benih && t < RK_T.twist;
    RK.palmSeeds.position.set(0.9, 1.38 + 0.03 * Math.sin(t * 2.6), 2.48);
    RK.palmSeeds.rotation.set(0.38, 0.12 * Math.sin(t * 1.8), 0);
    RK.palmSeeds.scale.setScalar(1.02);
  }
  if (RK.money) {
    RK.money.visible = t >= RK_T.payoff && t < RK_T.benih;
    RK.money.position.set(-7.98, 1.16 + 0.03 * Math.sin(t * 6), 4.28);
    RK.money.scale.setScalar(1.45);
    RK.money.rotation.set(-0.55, 0.25 * Math.sin(t * 2.2), 0);
  }
  RK.tears?.forEach((tear, i) => {
    tear.visible = t >= RK_T.menangis && t < RK_T.penutup;
    const u = ((t * 1.4 + i / 6) % 1);
    tear.position.set(14.55 + (i % 2 ? 0.17 : -0.17), 2.24 - u * 0.55, 2.42);
  });
  // bumbu kehidupan
  RK.butterflies?.forEach((bf, i) => {
    const a = t * (0.42 + i * 0.13) + i * 2.2;
    bf.position.set(Math.cos(a) * (3.2 + i * 1.1), 1.62 + 0.35 * Math.sin(t * 2.6 + i), 2.35 + Math.sin(a) * 0.8);
    bf.rotation.y = -a;
    bf.children.forEach((wing, k) => { if (k > 0) wing.rotation.z = 0.55 * Math.sin(t * 14 + i); });
  });
  if (RK.dragonfly) {
    const a = t * 0.55;
    RK.dragonfly.position.set(Math.cos(a) * 3.4, 1.35 + 0.25 * Math.sin(t * 3.2), -2.6 + Math.sin(a) * 2.6);
    RK.dragonfly.rotation.y = -a - Math.PI / 2;
  }
  RK.birds?.forEach((bird, i) => {
    const bx = -16 + ((t * 0.55 + i * 2.8) % 38);
    bird.position.set(bx, 7.8 + (i % 2) * 0.6 + 0.2 * Math.sin(t * 2 + i), -11.5 - i * 0.5);
    bird.rotation.y = Math.PI / 2;
  });
  const place = (id: number, who: typeof RK_DARTO, at: P3, o: RkFront = {}, hopY = 0) => {
    st.person({
      id, who, at: [at[0], at[1] + hopY, at[2]], scale: o.scale ?? 1,
      walk: o.walk,
      side: { mode: "march", phase: t * 2.3, expr: (o.expr ?? "neutral") as never, stride: 1 },
      front: {
        mode: (o.mode ?? "stand") as never, expr: (o.expr ?? "neutral") as never,
        wave: o.wave, tilt: o.tilt ?? 0, headTilt: o.headTilt ?? 0, look: o.look ?? 0, phase: o.phase ?? 0,
      },
    });
    if (id === 2 && RK.caping) {
      const sc = o.scale ?? 1;
      RK.caping.visible = at[0] < 20 && sc > 0.5;
      RK.caping.position.set(at[0], at[1] + hopY + 1.84 * sc, at[2]);
      RK.caping.rotation.z = 0.06 + 0.04 * Math.sin(t * 2.1) + (o.tilt ?? 0) * 0.012;
      RK.caping.scale.setScalar(sc);
    }
  };
  const hide: P3 = [30, -8, -20];
  const ridgeY = 0.46;
  // ---- DARTO ----
  let dartoAt: P3 = hide;
  if (t < RK_T.aturan) { // hook di pematang berbunga
    dartoAt = [0.9, ridgeY, 2.08];
    place(2, RK_DARTO, dartoAt, { expr: "grin", wave: 0.92 + 0.05 * Math.sin(t * 5), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: -1 });
  } else if (t < RK_T.eskalasi) place(2, RK_DARTO, hide, { scale: 0.01 });
  else if (t < RK_T.wereng) { // eskalasi: menunjuk balik dari pematang berbunga
    dartoAt = [5.15, ridgeY, 2.08];
    place(2, RK_DARTO, dartoAt, { expr: "smile", wave: 0.88 + 0.06 * Math.sin(t * 5), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: 1 });
  } else if (t < RK_T.reveal) place(2, RK_DARTO, hide, { scale: 0.01 });
  else if (t < RK_T.musuh) { // reveal bangga menunjuk deretan kenikir
    dartoAt = [0.9, ridgeY, 2.08];
    place(2, RK_DARTO, dartoAt, { expr: "grin", wave: 0.95 + 0.04 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 3), headTilt: 6, look: -1 },
      rkHop(t, RK_T.reveal + 2.4, RK_T.reveal + 3.1, 0.09));
  } else if (t < RK_T.semprotJarang) place(2, RK_DARTO, hide, { scale: 0.01 });
  else if (t < RK_T.pantau) { // jalan santai pematang, tangki tidak dipakai
    const u = (t - RK_T.semprotJarang) / 7;
    dartoAt = [rkLerp(-3.6, 2.8, u), ridgeY, 2.08];
    place(2, RK_DARTO, dartoAt, { expr: "smile", walk: [1, 0], headTilt: 4, look: 1 });
  } else if (t < RK_T.tabur) { // jongkok periksa pangkal batang
    dartoAt = [-0.45, ridgeY, 2.10];
    place(2, RK_DARTO, dartoAt, { expr: "smile", scale: 0.72, wave: 0.86 + 0.05 * Math.sin(t * 7), tilt: 9 + 2 * Math.sin(t * 3), headTilt: 11, look: -1 });
  } else if (t < RK_T.aerial) { // tabur benih di pematang
    dartoAt = [2.82, ridgeY, 2.10];
    place(2, RK_DARTO, dartoAt, { expr: "smile", scale: 0.86, wave: rkSweep(t, 7, 0.78, 0.20), tilt: 7 + 2 * Math.sin(t * 3.4), headTilt: 9, look: 1 });
  } else if (t < RK_T.payoff) { // aerial riset: melambai kecil di pematang
    dartoAt = [0.9, ridgeY, 2.08];
    place(2, RK_DARTO, dartoAt, { expr: "grin", wave: 0.94 + 0.05 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: 0 });
  } else if (t < RK_T.benih) { // payoff: uang di tangan
    dartoAt = [-8.30, 0, 4.05];
    place(2, RK_DARTO, dartoAt, { expr: "grin", wave: rkSweep(t, 7, 0.72, 0.24), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: -1 },
      rkHop(t, RK_T.payoff + 2.6, RK_T.payoff + 3.3, 0.10));
  } else if (t < RK_T.twist) { // benih di telapak
    dartoAt = [0.9, ridgeY, 2.08];
    place(2, RK_DARTO, dartoAt, { expr: "smile", wave: 0.82 + 0.05 * Math.sin(t * 5), tilt: 3 * Math.sin(t * 3), headTilt: 6, look: 0 });
  } else if (t < RK_T.penutup) place(2, RK_DARTO, hide, { scale: 0.01 });
  else { // penutup aerial melambai
    dartoAt = [0.9, ridgeY, 2.08];
    place(2, RK_DARTO, dartoAt, { expr: "grin", wave: 0.95 + 0.05 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: 0 });
  }
  // tangki Darto: di punggung saat jalan, diletakkan di pematang saat pantau
  if (RK.sprayerDarto) {
    if (t >= RK_T.semprotJarang && t < RK_T.pantau) {
      RK.sprayerDarto.visible = true;
      RK.sprayerDarto.position.set(dartoAt[0] - 0.44, ridgeY + 1.28, 2.08);
      RK.sprayerDarto.rotation.set(0, 0, 0.06 * Math.sin(t * 6));
    } else if (t >= RK_T.pantau && t < RK_T.tabur) {
      RK.sprayerDarto.visible = true;
      RK.sprayerDarto.position.set(-1.22, ridgeY + 0.40, 2.24); RK.sprayerDarto.scale.setScalar(0.88);
      RK.sprayerDarto.rotation.set(0, 0.4, 0);
    } else RK.sprayerDarto.visible = false;
  }
  // ---- AKU deadpan jaket hijau ----
  if (t < RK_T.aturan)
    place(1, RK_AKU, [-1.12, 0, 4.3], { expr: "neutral", wave: 0.58 + 0.14 * Math.sin(t * 3.4), headTilt: -5, look: 1 });
  else if (t >= RK_T.eskalasi && t < RK_T.wereng)
    place(1, RK_AKU, [7.25, 0, 4.3], { expr: "neutral", wave: 0.58 + 0.14 * Math.sin(t * 3.4), headTilt: -5, look: 1 });
  else if (t >= RK_T.reveal && t < RK_T.musuh)
    place(1, RK_AKU, [1.60, ridgeY, 2.08], { expr: "neutral", wave: 0.60 + 0.14 * Math.sin(t * 3.4), headTilt: -5, look: -1 });
  else if (t >= RK_T.payoff && t < RK_T.benih)
    place(1, RK_AKU, [-10.15, 0, 4.05], { expr: "smile_closed", wave: rkSweep(t, 7, 0.64, 0.24), headTilt: -4, look: 1 });
  else if (t >= RK_T.benih && t < RK_T.twist)
    place(1, RK_AKU, [2.02, ridgeY, 2.08], { expr: "neutral", wave: 0.58 + 0.14 * Math.sin(t * 3.4), headTilt: -5, look: -1 });
  else if (t >= RK_T.penutup)
    place(1, RK_AKU, [-1.7, ridgeY, 2.08], { expr: "smile_closed", wave: 0.88 + 0.06 * Math.sin(t * 6), headTilt: -4, look: 1 });
  else place(1, RK_AKU, hide, { scale: 0.01 });
  // ---- TETANGGA oranye ----
  if (t >= RK_T.aturan && t < RK_T.eskalasi) { // mencangkul pematang gundul, bangga
    place(3, RK_TETANGGA, [14.3, ridgeY, 2.10], { expr: "grin", wave: rkSweep(t, 4.6, 0.78, 0.22), tilt: -5 + 3 * Math.sin(t * 4.6), headTilt: -6, look: 1 });
  } else if (t >= RK_T.eskalasi && t < RK_T.wereng) { // mengejek bunga Darto
    place(3, RK_TETANGGA, [9.35, ridgeY, 2.08], { expr: "stern", wave: 0.90 + 0.06 * Math.sin(t * 5), tilt: -4 + 3 * Math.sin(t * 4), headTilt: -6, look: -1 });
  } else if (t >= RK_T.twist && t < RK_T.cabut) { // mencabut kenikirnya
    place(3, RK_TETANGGA, [13.55, ridgeY, 2.10], { expr: "stern", scale: 0.86, wave: 0.88 + 0.08 * Math.sin(t * 9), tilt: 8 + 3 * Math.sin(t * 9), headTilt: 9, look: 1 });
  } else if (t >= RK_T.cabut && t < RK_T.menangis) { // menyemprot semua serangga
    place(3, RK_TETANGGA, [14.05, ridgeY, 2.10], { expr: "stern", wave: 0.92 + 0.05 * Math.sin(t * 7), tilt: -4 + 3 * Math.sin(t * 5), headTilt: -5, look: 1 });
  } else if (t >= RK_T.menangis && t < RK_T.penutup) { // menangis tangan ke mata
    place(3, RK_TETANGGA, [14.55, ridgeY, 2.12], {
      expr: "shock", wave: 0.94 + 0.04 * Math.sin(t * 13),
      tilt: 5 * Math.sin(t * 9), headTilt: 8, look: 0 },
      rkHop(t, RK_T.menangis + 0.5, RK_T.menangis + 1.2, 0.09));
  } else place(3, RK_TETANGGA, hide, { scale: 0.01 });
  if (RK.sprayerTet) {
    RK.sprayerTet.visible = t >= RK_T.cabut && t < RK_T.penutup;
    const tx = t < RK_T.menangis ? 14.05 : 14.55;
    RK.sprayerTet.position.set(tx - 0.46, ridgeY + 1.28, 2.12);
    RK.sprayerTet.rotation.set(0, 0, 0.05 * Math.sin(t * 6));
  }
};
CT.shots([
  { id: "hook" }, { id: "aturan" }, { id: "eskalasi" }, { id: "wereng" },
  { id: "reveal" }, { id: "musuh-alami" }, { id: "buru-wereng" }, { id: "semprot-jarang" },
  { id: "pantau" }, { id: "tabur-benih" }, { id: "riset-aerial" }, { id: "payoff" },
  { id: "benih-telapak" }, { id: "twist" }, { id: "penutup" },
], rkInit, (t) => { rkFrame(t); });
CT.shots([
  { id: "rk-hook", fn(t: number) { void t; rkFrame(4.34); } },
  { id: "rk-musuh", fn(t: number) { void t; rkFrame(39.34); } },
  { id: "rk-wereng", fn(t: number) { void t; rkFrame(25.34); } },
  { id: "rk-payoff", fn(t: number) { void t; rkFrame(81.34); } },
  { id: "rk-twist", fn(t: number) { void t; rkFrame(95.34); } },
], rkInit, (t, u, shot) => shot.fn(t));
