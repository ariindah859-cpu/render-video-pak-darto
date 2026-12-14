// Dunia MANCING-LAUT (tahap STILL, sebelum VO): rumpon hanyut daun kelapa.
// ATURAN TETAP: slide 0,35 close-up, ekspresif, Tetangga oranye, tidak
// menembus/mengambang, kelapa pantai still 14, tanpa Points/papan, dof=0.
type MlCamPose = { pos: P3; tgt: P3; fov: number; roll: number };
const ML: {
  st?: ReturnType<typeof CT.stage>; caping?: THREE.Mesh; vest?: THREE.Group;
  boatD?: THREE.Group; boatT?: THREE.Group; rumpon?: THREE.Group;
  fishSmall?: THREE.Group[]; fishBig?: THREE.Group;
  gulls?: { g: THREE.Group; wl: THREE.Group; wr: THREE.Group }[];
  wavesBig?: THREE.Group; cloud?: THREE.Group; rodFish?: THREE.Group;
  twistLeaf?: THREE.Group; bubbles?: THREE.Mesh[]; jumpFish?: THREE.Group;
  leafPile?: THREE.Group;
  waves?: { g: THREE.Group; x: number; z: number; phase: number; amp: number }[];
  foamRings?: { m: THREE.Group; x: number; z: number; phase: number }[];
} = {};
const ML_DARTO = { jacket: "#4a7c3f", pants: "#7a5230", boots: "#ffe2c2", hat: "hair", cap: "#8a8a8a", hair: "#8a8a8a", skin: "#ffe2c2" };
const ML_AKU = { jacket: "#15803d", pants: "#1e3a5f", boots: "#ffe2c2", hat: "cap", cap: "#15803d", hair: "#1a1a1a", skin: "#ffe2c2" };
const ML_TETANGGA = { jacket: "#a84a24", pants: "#263238", boots: "#ffe2c2", hat: "cap", cap: "#7a2e22", hair: "#1a1a1a", skin: "#ffe2c2" };
type MlFront = { expr?: string; mode?: string; wave?: number; tilt?: number; headTilt?: number; look?: number; phase?: number; scale?: number; boatRoll?: number };
// Koreksi pengguna 14 Des 23:38 WIB: SEMUA benda di perahu (kotak, ember/
// keranjang, daun, joran) + karakter ikut bergoyang naik-turun mengikuti
// badan perahu. Prop di-parent ke grup perahu (koordinat lokal dek);
// karakter kartu diposisikan lewat transform perahu yang sama persis
// (posisi + rotasi x/z + yaw + skala) tiap frame.
const mlBoatPoint = (boat: THREE.Group, local: P3): P3 => {
  const v = new THREE.Vector3(local[0], local[1], local[2])
    .multiplyScalar(boat.scale.x).applyEuler(boat.rotation).add(boat.position);
  return [v.x, v.y, v.z];
};
const mlClamp01 = (x: number) => Math.min(1, Math.max(0, x));
const mlSmooth = (x: number) => { const u = mlClamp01(x); return u * u * (3 - 2 * u); };
const mlLerp = (a: number, b: number, u: number) => a + (b - a) * u;
const mlLerp3 = (a: P3, b: P3, u: number): P3 => [mlLerp(a[0], b[0], u), mlLerp(a[1], b[1], u), mlLerp(a[2], b[2], u)];
const mlRand = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
const mlAct = (t: number, t0: number, t1: number) =>
  t < t0 || t > t1 ? 0 : Math.min(mlSmooth((t - t0) / 0.13), mlSmooth((t1 - t) / 0.13), 1);
const mlNod = (t: number, tc: number, amp = 9) => -amp * Math.max(0, 1 - Math.abs(t - tc) / 0.28);
const mlHop = (t: number, t0: number, t1: number, h: number) => {
  const u = (t - t0) / (t1 - t0);
  return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0;
};
const mlSweep = (t: number, t0: number, t1: number, freq = 7, base = 0.55, amp = 0.25) =>
  base + amp * Math.sin((t - t0) * freq) * mlAct(t, t0, t1);
const mlEnv = (t: number, up0: number, up1: number, dn0: number, dn1: number) =>
  mlSmooth((t - up0) / (up1 - up0)) * (1 - mlSmooth((t - dn0) / (dn1 - dn0)));

// ---- TERRAIN: flat village strip, gentle roll far behind the houses ----
const mlH = (x: number, z: number): number => z < -8.6 ? 0.28 + 0.10 * mlSmooth((-z - 8.6) / 4) : -0.55;

// ---- RIBBON / BLADE HELPERS (smooth Bezier arcs, NO sharp zigzag) ----
const mlBoxSeg = (g: THREE.Group, m: THREE.Material, p0: [number, number, number], p1: [number, number, number], w: number, t: number) => {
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
  g.add(new THREE.Mesh(geo, m));
};
const mlRibbon3D = (b: ReturnType<typeof CT.batch>, m: THREE.Material, p0: [number, number, number], p1: [number, number, number], w: number, t: number) => {
  const g = new THREE.Group();
  mlBoxSeg(g, m, p0, p1, w, t);
  b.add((g.children[0] as THREE.Mesh).geometry, m);
};
const mlBlade = (add: (p0: [number, number, number], p1: [number, number, number], w: number) => void,
  base: [number, number, number], yaw: number, len: number, rise: number, droop: number, w: number, n = 7) => {
  const dx = Math.cos(yaw), dz = Math.sin(yaw);
  const p1: [number, number, number] = [base[0] + dx * len * 0.4, base[1] + rise, base[2] + dz * len * 0.4];
  const p2: [number, number, number] = [base[0] + dx * len, base[1] + rise * 0.15 - droop, base[2] + dz * len];
  let prev = base;
  for (let k = 1; k <= n; k++) {
    const u = k / n, v = 1 - u;
    const cur: [number, number, number] = [
      v * v * base[0] + 2 * v * u * p1[0] + u * u * p2[0],
      v * v * base[1] + 2 * v * u * p1[1] + u * u * p2[1],
      v * v * base[2] + 2 * v * u * p1[2] + u * u * p2[2],
    ];
    add(prev, cur, w * Math.sin(Math.PI * (0.08 + 0.80 * ((k - 0.5) / n))));
    prev = cur;
  }
};
const mlBladeGroup = (g: THREE.Group, m: THREE.Material, base: [number, number, number], yaw: number, len: number, rise: number, droop: number, w: number, t = 0.012) =>
  mlBlade((p0, p1, ww) => mlBoxSeg(g, m, p0, p1, ww, t), base, yaw, len, rise, droop, w);
const mlBladeBatch = (b: ReturnType<typeof CT.batch>, m: THREE.Material, base: [number, number, number], yaw: number, len: number, rise: number, droop: number, w: number, t = 0.016, n = 5) =>
  mlBlade((p0, p1, ww) => mlRibbon3D(b, m, p0, p1, ww, t), base, yaw, len, rise, droop, w, n);
// Anak daun kelapa SATU helai utuh (bukan segmen kotak): bentuk pipih
// meruncing ke ujung, pangkal sempit, melengkung menjuntai, UV dinormalkan
// untuk gradasi pangkal gelap -> ujung terang + urat tengah (tekstur daun).
// Regresi 14 Des 20:16 WIB: segmen kotak pipih mendatar terbaca pita neon.
const mlLeafTex = () => CT.paint.ctex("ml-leaf-grad", 256, 64, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, "#2c7231"); grad.addColorStop(0.55, "#438c3c"); grad.addColorStop(1, "#6db457");
  g.fillStyle = grad; g.fillRect(0, 0, 256, 64);
  g.strokeStyle = "rgba(24,74,30,0.55)"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, 32); g.lineTo(256, 32); g.stroke(); // urat tengah
  g.lineWidth = 1;
  for (let i = 0; i < 42; i++) { // serat halus miring ke ujung
    const x = r() * 256;
    g.strokeStyle = `rgba(20,66,26,${0.10 + r() * 0.16})`;
    g.beginPath(); g.moveTo(x, 32); g.lineTo(x + 16 + r() * 14, r() < 0.5 ? 4 : 60); g.stroke();
  }
});
const mlLeafletGeo = (len: number, wid: number, droop: number) => {
  const N = 14, top: [number, number][] = [], bot: [number, number][] = [];
  for (let k = 0; k <= N; k++) {
    const u = k / N;
    const cx = len * u, cy = 0.10 * len * Math.sin(Math.PI * u) - droop * u * u;
    const hw = (wid / 2) * Math.sin(Math.PI * (0.07 + 0.86 * u)) * (1 - u * 0.25);
    top.push([cx, cy + hw]); bot.push([cx, cy - hw]);
  }
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  for (const [px, py] of top) shape.lineTo(px, py);
  shape.lineTo(len * 1.04, -droop); // ujung runcing
  for (const [px, py] of bot.reverse()) shape.lineTo(px, py);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: false });
  geo.translate(0, 0, -0.007);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++)
    uv.setXY(i, Math.min(1, Math.max(0, pos.getX(i) / len)), 0.5 + pos.getY(i) / Math.max(0.001, wid * 2.2));
  return geo;
};
// Tempatkan helai: dirYaw = arah mendatar helai, pitch = juntai ke bawah,
// roll = miring bidang helai (lipatan V pelepah), bukan pipih mendatar.
const mlLeafletMat4 = (base: [number, number, number], dirYaw: number, pitch: number, roll: number) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(base[0], base[1], base[2]),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(roll, -dirYaw, -pitch, "YXZ")),
    new THREE.Vector3(1, 1, 1));
const mlMat4 = (x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw = 0) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw),
    new THREE.Vector3(sx, sy, sz));

// ---- VOLUMETRIC TREES / BUSH / BANANA / COCONUT (locked shapes from earlier videos) ----
type MlTreeMats = { trunk: THREE.Material; trunkAlt?: THREE.Material; trunkDark?: THREE.Material; dark: THREE.Material; mid: THREE.Material; light: THREE.Material; fruit?: THREE.Material };
const mlTree = (b: ReturnType<typeof CT.batch>, m: MlTreeMats, x: number, z: number, h: number, seed: number) => {
  const gy = mlH(x, z);
  const sph = new THREE.SphereGeometry(1, 10, 8);
  // Batang pohon latar: cokelat tebal meruncing + pangkal melebar + cabang
  // ke tajuk — bukan tiang tipis gelap (koreksi pengguna 17:12 WIB).
  b.add(new THREE.CylinderGeometry(0.13, 0.24, 0.42 * h, 9), m.trunk, mlMat4(x, gy + 0.21 * h, z, 1, 1, 1));
  b.add(new THREE.CylinderGeometry(0.30, 0.42, 0.35, 9), m.trunkDark ?? m.trunk, mlMat4(x, gy + 0.16, z, 1, 1, 1));
  for (const [dx, dz] of [[-0.16, 0.05], [0.17, -0.04], [0.02, 0.14]] as [number, number][])
    mlRibbon3D(b, m.trunk, [x, gy + 0.34 * h, z], [x + dx * h, gy + 0.55 * h, z + dz * h], 0.11, 0.11);
  const lobes: [number, number, number, number, THREE.Material][] = [
    [0, 0.55, 0, 0.30, m.dark], [-0.20, 0.52, 0.08, 0.22, m.dark], [0.20, 0.54, -0.06, 0.22, m.dark],
    [0, 0.72, 0, 0.26, m.mid], [-0.16, 0.70, 0.10, 0.19, m.mid], [0.17, 0.71, -0.08, 0.19, m.mid],
    [0, 0.88, 0, 0.20, m.light], [0.10, 0.84, 0.08, 0.14, m.light],
  ];
  for (const [dx, dy, dz, r, mat] of lobes)
    b.add(sph, mat, mlMat4(x + dx * h, gy + dy * h, z + dz * h, r * h, r * h * 0.85, r * h, mlRand(seed + dx * 13 + dy * 7) * 6.28));
};
const mlBush = (b: ReturnType<typeof CT.batch>, m: MlTreeMats, x: number, z: number, s: number, seed: number) => {
  const gy = mlH(x, z);
  const sph = new THREE.SphereGeometry(1, 8, 6);
  b.add(sph, m.dark, mlMat4(x, gy + 0.22 * s, z, 0.42 * s, 0.30 * s, 0.42 * s, mlRand(seed) * 6.28));
  b.add(sph, m.mid, mlMat4(x + 0.30 * s, gy + 0.18 * s, z + 0.10 * s, 0.30 * s, 0.22 * s, 0.30 * s, mlRand(seed + 1) * 6.28));
  b.add(sph, m.light, mlMat4(x - 0.25 * s, gy + 0.30 * s, z - 0.08 * s, 0.26 * s, 0.20 * s, 0.26 * s, mlRand(seed + 2) * 6.28));
};
// Daun pisang SATU bidang utuh (extrude tipis): tepi lebar MULUS tanpa
// gerigi segmen — beda tegas dari pelepah kelapa beranak daun (koreksi 16:31)
const mlLeafSolid = (b: ReturnType<typeof CT.batch>, m: THREE.Material, base: [number, number, number], yaw: number, len: number, rise: number, droop: number, w: number) => {
  const pt = (u: number): [number, number] => {
    const v = 1 - u;
    return [v * v * 0 + 2 * v * u * len * 0.4 + u * u * len,
      2 * v * u * rise + u * u * (rise * 0.15 - droop)];
  };
  const shape = new THREE.Shape();
  const N = 20, top: [number, number][] = [], bot: [number, number][] = [];
  for (let k = 0; k <= N; k++) {
    const u = k / N, [cx, cy] = pt(u);
    const hw = (w / 2) * Math.sin(Math.PI * (0.06 + 0.88 * u));
    top.push([cx, cy + hw]); bot.push([cx, cy - hw]);
  }
  shape.moveTo(top[0][0], top[0][1]);
  for (const [px, py] of top.slice(1)) shape.lineTo(px, py);
  for (const [px, py] of bot.reverse()) shape.lineTo(px, py);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: false });
  geo.translate(0, 0, -0.0125);
  geo.applyMatrix4(new THREE.Matrix4().compose(
    new THREE.Vector3(base[0], base[1], base[2]),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -yaw),
    new THREE.Vector3(1, 1, 1)));
  b.add(geo, m);
};
// Anak daun majemuk bergerigi khas tomat: bentuk runcing tepi bergerigi
const mlLeafletShape = (len: number, wid: number) => {
  const s = new THREE.Shape();
  const teeth = 6;
  s.moveTo(-len / 2, 0);
  for (let i = 1; i <= teeth; i++) {
    const u = i / teeth, x = -len / 2 + u * len;
    const w = (wid / 2) * Math.sin(Math.PI * Math.min(1, u * 1.08));
    s.lineTo(x - len / teeth / 2, w); s.lineTo(x, w * 0.78);
  }
  for (let i = teeth; i >= 1; i--) {
    const u = i / teeth, x = -len / 2 + u * len;
    const w = (wid / 2) * Math.sin(Math.PI * Math.min(1, u * 1.08));
    s.lineTo(x, -w * 0.78); s.lineTo(x - len / teeth / 2, -w);
  }
  s.closePath();
  return new THREE.ShapeGeometry(s, 4);
};
const mlBanana = (b: ReturnType<typeof CT.batch>, m: MlTreeMats, x: number, z: number, h: number, seed: number) => {
  // Tall, near-straight trunk, fine smooth rings, wide flexible drooping leaves,
  // hanging bunch, no pot, suckers in the soil (locked user spec).
  const gy = mlH(x, z);
  const trunkH = h * 0.76;
  // Batang pisang = pelepah semu: SATU silinder utuh MULUS hijau segar
  // pekat (koreksi pengguna 18:50 WIB: jangan hijau pucat), TANPA
  // cincin/ruas horizontal. Lapisan pelepah terbaca dari selubung parsial
  // hijau lebih gelap yang halus, bukan garis gelap putus-putus. Beda
  // tegas dari kelapa model still 14.
  const rBot = 0.22, rTop = 0.125;
  b.add(new THREE.CylinderGeometry(rTop, rBot, trunkH, 16), m.trunk,
    mlMat4(x, gy + trunkH / 2, z, 1, 1, 1));
  b.add(new THREE.CylinderGeometry(rBot * 1.02, rBot * 1.38, 0.40, 16), m.trunk,
    mlMat4(x, gy + 0.19, z, 1, 1, 1));
  for (let k = 0; k < 3; k++) {
    const a0 = seed + k * 2.15;
    const sheath = new THREE.CylinderGeometry(rTop + 0.018, rBot + 0.018, trunkH * 0.94, 10, 1, true, a0, 1.55);
    b.add(sheath, m.trunkDark ?? m.dark, mlMat4(x, gy + trunkH * 0.49, z, 1, 1, 1));
  }
  const crownX = x, crownY = gy + trunkH;
  b.add(new THREE.SphereGeometry(0.24, 10, 8), m.mid, mlMat4(crownX, crownY + 0.10, z, 1, 1.15, 1, seed));
  for (let k = 0; k < 9; k++) {
    const yaw = (k * Math.PI * 2) / 9 + mlRand(seed + k) * 0.35;
    const upper = k % 2 === 0;
    mlLeafSolid(b, k % 3 === 0 ? m.light : m.mid, [crownX, crownY + 0.16, z], yaw,
      2.9 + mlRand(seed * 3 + k) * 0.6, upper ? 0.95 : 0.50,
      upper ? 0.95 + mlRand(seed * 5 + k) * 0.4 : 1.80 + mlRand(seed * 5 + k) * 0.45, 0.92);
  }
  mlLeafSolid(b, m.light, [crownX, crownY + 0.22, z], seed * 1.7, 1.7, 1.45, 0.18, 0.42);
  const fruitMat = m.fruit ?? m.light;
  const bunchYaw = seed * 2.3 + 0.8;
  const bx = crownX + Math.cos(bunchYaw) * 0.95, bz = z + Math.sin(bunchYaw) * 0.95;
  const stemPts: [number, number, number][] = [
    [crownX, crownY + 0.05, z],
    [crownX + Math.cos(bunchYaw) * 0.45, crownY + 0.02, z + Math.sin(bunchYaw) * 0.45],
    [bx, crownY - 0.42, bz],
  ];
  for (let s = 0; s < 2; s++) mlRibbon3D(b, m.dark, stemPts[s], stemPts[s + 1], 0.055, 0.055);
  for (let tier = 0; tier < 2; tier++) for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + tier * 0.5;
    b.add(new THREE.CylinderGeometry(0.038, 0.052, 0.34, 7), fruitMat, new THREE.Matrix4().compose(
      new THREE.Vector3(bx + Math.cos(a) * 0.15, crownY - 0.62 - tier * 0.34, bz + Math.sin(a) * 0.15),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35)),
      new THREE.Vector3(1, 1, 1)));
  }
  for (const [ox, oz, sh] of [[0.50, 0.34, 1.35], [-0.46, 0.40, 0.98]] as [number, number, number][]) {
    const sx = x + ox, sz = z + oz, sgy = mlH(sx, sz);
    b.add(new THREE.CylinderGeometry(0.075, 0.115, sh, 10), m.trunk, mlMat4(sx, sgy + sh / 2, sz, 1, 1, 1, 0));
    b.add(new THREE.SphereGeometry(0.13, 9, 7), m.mid, mlMat4(sx, sgy + sh + 0.04, sz, 1, 1.1, 1, seed));
    for (let k = 0; k < 5; k++) {
      const yaw = (k * Math.PI * 2) / 5 + mlRand(seed + 20 + k + ox * 10) * 0.5;
      mlLeafSolid(b, k % 2 ? m.light : m.mid, [sx, sgy + sh + 0.06, sz], yaw, 1.40, 0.42, 0.72, 0.54);
    }
  }
};
const mlCoconut = (b: ReturnType<typeof CT.batch>, m: MlTreeMats & { nut: THREE.Material }, x: number, z: number, h: number, seed: number) => {
  // Spesifikasi pengguna 13 Des 2026 15:13 WIB (harfiah): pelepah rapi
  // seperti bulu — tulang pelepah terbaca, anak daun berbaris teratur dan
  // SIMETRIS berpasangan di sepanjang tulang, meruncing ke ujung; pelepah
  // tersusun teratur melingkar dalam beberapa tingkat, melengkung naik lalu
  // menjuntai dengan ujung di bawah mahkota; anak daun hijau alami, tidak
  // hitam tidak neon; buah kelapa MENGGANTUNG JELAS di bawah mahkota;
  // batang lurus tekstur cincin alami. Beda tegas dari pisang (daun lebar).
  const gy = mlH(x, z);
  // SATU pohon kelapa baru yang sama untuk SEMUA kelapa di video (perintah
  // pengguna 17:04 WIB): seluruh proporsi diskalakan seragam dari tinggi,
  // jadi mahkota/pelepah/buah/batang identik bentuknya di tiap pohon —
  // hanya posisi + tinggi total yang beda, tidak ada bentuk lama tersisa.
  void seed; // seed tidak dipakai: semua kelapa identik, tanpa variasi acak
  const s = h / 5.2;
  // batang LURUS cokelat hangat: ruas berselang-seling dua nada cokelat +
  // garis cincin tipis gelap tiap ruas — terbaca cincin alami, bukan
  // tumpukan ban abu-ungu (koreksi pengguna 17:12 WIB, panel 14).
  const segs = 14;
  b.add(new THREE.CylinderGeometry(0.20 * s, 0.30 * s, 0.45 * s, 12), m.trunkDark ?? m.trunk,
    mlMat4(x, gy + 0.20 * s, z, 1, 1, 1));
  for (let i = 0; i < segs; i++) {
    const u0 = i / segs, u1 = (i + 1) / segs;
    const r0 = (0.175 - u0 * 0.06) * s, r1 = (0.175 - u1 * 0.06) * s;
    b.add(new THREE.CylinderGeometry(r1, r0, (h / segs) + 0.012, 12),
      i % 2 ? (m.trunkAlt ?? m.trunk) : m.trunk,
      mlMat4(x, gy + h * (u0 + u1) / 2, z, 1, 1, 1, 0));
    if (i > 0) b.add(new THREE.TorusGeometry(r0 + 0.004 * s, 0.016 * s, 6, 18), m.trunkDark ?? m.trunk,
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, gy + h * u0, z),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2),
        new THREE.Vector3(1, 1, 1)));
  }
  const crownY = gy + h;
  b.add(new THREE.SphereGeometry(0.16 * s, 10, 8), m.dark, mlMat4(x, crownY + 0.04 * s, z, 1, 1.25, 1, 0));
  // BUAH menggantung JELAS di bawah mahkota: dua tandan besar bertangkai,
  // digeser ke sisi selatan (menghadap kamera jalan) dan turun cukup rendah
  // agar tidak tertutup pelepah/atap; warna hijau kekuningan beda dari daun
  const nutGeo = new THREE.SphereGeometry(0.215 * s, 11, 9);
  for (const [bdx, bdz, drop] of [[0.14, 0.95, 1.12], [-0.42, 0.68, 1.26]] as [number, number, number][]) {
    const bx = x + bdx * s, bz = z + bdz * s, by = crownY - drop * s;
    mlRibbon3D(b, m.dark, [x, crownY - 0.02 * s, z], [bx, by + 0.34 * s, bz], 0.05 * s, 0.05 * s); // tangkai tandan
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.35;
      const rr = i === 5 ? 0 : 0.24 * s;
      b.add(nutGeo, m.nut, mlMat4(bx + Math.cos(a) * rr, by - (i % 2) * 0.16 * s, bz + Math.sin(a) * rr, 1, 1.16, 1, a));
    }
  }
  // pelepah melingkar TERATUR 4 tingkat (tanpa acak): atas melengkung naik,
  // makin ke bawah makin menjuntai, ujung tingkat bawah di bawah mahkota
  const tiers: [number, number, number, number][] = [
    // count, rise, droop, len
    [5, 1.28, 0.34, 2.30], [6, 0.92, 0.68, 2.70], [6, 0.52, 0.94, 2.70], [5, 0.12, 1.20, 2.30],
  ];
  tiers.forEach(([count, rise0, droop0, len0], tier) => {
    const rise = rise0 * s, droop = droop0 * s, len = len0 * s;
    for (let k = 0; k < count; k++) {
      const yaw = (k / count) * Math.PI * 2 + tier * 0.45; // pola sama persis semua kelapa (koreksi 16:31)
      const dx = Math.cos(yaw), dz = Math.sin(yaw);
      const p0: [number, number, number] = [x, crownY + (0.10 - tier * 0.07) * s, z];
      const p1: [number, number, number] = [x + dx * len * 0.42, crownY + rise, z + dz * len * 0.42];
      const p2: [number, number, number] = [x + dx * len, crownY + rise * 0.12 - droop, z + dz * len];
      const at = (u: number): [number, number, number] => {
        const v = 1 - u;
        return [v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0],
          v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1],
          v * v * p0[2] + 2 * v * u * p1[2] + u * u * p2[2]];
      };
      // TULANG pelepah terbaca: rusuk tengah meruncing, cokelat kehijauan
      let prev = at(0);
      for (let sg = 1; sg <= 10; sg++) {
        const cur = at(sg / 10), tw = (0.058 - 0.034 * (sg / 10)) * s;
        mlRibbon3D(b, m.trunkAlt ?? m.trunk, prev, cur, tw, tw); prev = cur;
      }
      // anak daun: pasangan SIMETRIS teratur sepanjang tulang, SATU helai
      // utuh meruncing bercelah antar helai, terpanjang di tengah pelepah,
      // menjuntai dengan lipatan V — pelepah rapi seperti bulu (still 14)
      const pairs = 17;
      for (let sg = 2; sg <= pairs; sg++) {
        const u = sg / (pairs + 1), base = at(u);
        const ll = (0.98 * Math.sin(Math.PI * (0.10 + 0.82 * u)) + 0.08) * s;
        for (const sgn of [-1, 1])
          b.add(mlLeafletGeo(ll, 0.090 * s, 0.24 * s), sg % 3 === 0 ? m.light : m.mid,
            mlLeafletMat4(base, yaw + sgn * (1.04 - u * 0.40), 0.16 + u * 0.34, sgn * 0.65));
      }
    }
  });
};

const mlSignTex = (key: string, text: string, bg: string) =>
  CT.paint.ctex(key, 640, 160, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 640, 160);
    g.strokeStyle = "#1a1a1a"; g.lineWidth = 8; g.strokeRect(6, 6, 628, 148);
    g.fillStyle = "#fff7e0"; g.font = "bold 72px 'DejaVu Sans', sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(text, 320, 84);
  });
// small time-jump card only (JAM 3 PAGI) — NO payoff board
type MlDraw = Parameters<ReturnType<typeof CT.stage>["card"]>[0]["draw"];
const mlDrawTime = (text: string): MlDraw => (p) => {
  const g = p.g;
  g.fillStyle = "#f7efdc"; g.fillRect(0, 0, 520, 200);
  g.strokeStyle = "#1a1a1a"; g.lineWidth = 8; g.strokeRect(4, 4, 512, 192);
  g.font = "bold 64px 'DejaVu Sans', sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#1a1a1a";
  g.fillText(text, 260, 104);
};

// ---- PROP LAUT: tekstur gradasi, ikan, pelepah rumpon, perahu, keranjang ----
const mlSeaTex = () => CT.paint.ctex("ml-sea-grad", 512, 512, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#39b6d9"); grad.addColorStop(0.55, "#1e8fc4"); grad.addColorStop(1, "#1473a8");
  g.fillStyle = grad; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 130; i++) {
    g.strokeStyle = `rgba(255,255,255,${0.10 + r() * 0.22})`; g.lineWidth = 2 + r() * 3;
    const y = r() * 512, x = r() * 512, w = 24 + r() * 70;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 6 - r() * 7, x + w, y); g.stroke();
  }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(10,70,110,${r() * 0.16})`; g.fillRect(r() * 512, r() * 512, 3, 2); }
});
const mlFishTex = () => CT.paint.ctex("ml-fish-grad", 256, 256, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#3f7f9e"); grad.addColorStop(0.45, "#b9d6de"); grad.addColorStop(1, "#eef6f2");
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(35,85,110,0.35)"; g.lineWidth = 2;
  for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(r() * 256, r() * 256, 7 + r() * 8, 0.2, 2.6); g.stroke(); }
});
const mlWoodTex = () => CT.paint.ctex("ml-wood-grain", 256, 256, (g, r) => {
  g.fillStyle = "#9a6f42"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 46; i++) {
    g.strokeStyle = `rgba(${70 + r() * 60},${42 + r() * 34},18,${0.35 + r() * 0.4})`; g.lineWidth = 1 + r() * 3;
    const y = r() * 256; g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(80, y + (r() - 0.5) * 14, 170, y + (r() - 0.5) * 14, 256, y); g.stroke();
  }
});
type MlMats = { [k: string]: THREE.Material };
const mlFish = (M: MlMats, s = 1, big = false) => {
  const g = new THREE.Group();
  const len = big ? 1.55 : 0.62, hgt = big ? 0.20 : 0.20;
  const shape = new THREE.Shape();
  shape.moveTo(-len / 2, 0);
  shape.quadraticCurveTo(-len * 0.18, hgt, len * 0.28, hgt * 0.72);
  shape.quadraticCurveTo(len / 2, hgt * 0.28, len / 2, 0);
  shape.quadraticCurveTo(len / 2, -hgt * 0.28, len * 0.28, -hgt * 0.72);
  shape.quadraticCurveTo(-len * 0.18, -hgt, -len / 2, 0);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: big ? 0.07 : 0.055, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.018, bevelSegments: 1 }), M.fish);
  body.position.z = -0.035; body.castShadow = true; g.add(body);
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0); tailShape.lineTo(-(big ? 0.34 : 0.20), hgt * 1.05); tailShape.lineTo(-(big ? 0.26 : 0.15), 0);
  tailShape.lineTo(-(big ? 0.34 : 0.20), -hgt * 1.05); tailShape.closePath();
  const tail = new THREE.Mesh(new THREE.ExtrudeGeometry(tailShape, { depth: 0.035, bevelEnabled: false }), M.fin);
  tail.position.set(-len / 2 + 0.02, 0, -0.018); g.add(tail);
  const finShape = new THREE.Shape();
  finShape.moveTo(-0.08, 0); finShape.lineTo(0.10, big ? 0.13 : 0.11); finShape.lineTo(0.20, 0); finShape.closePath();
  const dorsal = new THREE.Mesh(new THREE.ExtrudeGeometry(finShape, { depth: 0.03, bevelEnabled: false }), M.fin);
  dorsal.position.set(-len * 0.05, hgt * 0.72, -0.015); g.add(dorsal);
  for (const zz of [0.055, -0.055]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(big ? 0.035 : 0.032, 8, 7), M.eye);
    eye.position.set(len * 0.34, hgt * 0.22, zz); g.add(eye);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(len * 0.72, 0.028, 0.012), M.stripe);
    stripe.position.set(-len * 0.02, hgt * 0.05, zz * 1.02); g.add(stripe);
  }
  g.scale.setScalar(s);
  return g;
};
// Pelepah kelapa rumpon: bentuk SAMA dengan pelepah mahkota still 14 —
// tulang jelas meruncing melengkung menjuntai, anak daun pasangan simetris
// teratur SATU helai utuh meruncing bercelah, hijau alami bergradasi urat,
// lipatan V. Bukan segmen kotak neon, bukan daun pisang, bukan massa hijau.
const mlFrond = (M: MlMats, len = 1.55, droop = 1.35) => {
  const g = new THREE.Group();
  const k = len / 1.55;
  const at = (u: number): [number, number, number] =>
    [len * u, 0.30 * k * Math.sin(u * Math.PI * 0.72) - droop * u * u, 0];
  let prev = at(0);
  for (let i = 1; i <= 10; i++) {
    const cur = at(i / 10), tw = (0.060 - 0.036 * (i / 10)) * k;
    mlBoxSeg(g, M.frondStem, prev, cur, tw, tw); prev = cur;
  }
  for (let i = 2; i <= 18; i++) {
    const u = i / 19, base = at(u);
    const ll = (0.78 * Math.sin(Math.PI * (0.10 + 0.82 * u)) + 0.07) * k;
    for (const sgn of [-1, 1]) {
      const leaf = new THREE.Mesh(mlLeafletGeo(ll, 0.068 * k, 0.26 * k),
        i % 3 === 0 ? M.leafLight : M.leafMid);
      leaf.applyMatrix4(mlLeafletMat4(base, sgn * (1.04 - u * 0.40), 0.22 + u * 0.36, sgn * 0.70));
      leaf.castShadow = true;
      g.add(leaf);
    }
  }
  return g;
};
const mlFrondBundle = (M: MlMats, n = 7, len = 1.55, droop = 1.35) => {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const f = mlFrond(M, len * (0.92 + mlRand(i * 3) * 0.16), droop * (0.94 + mlRand(i * 5) * 0.12));
    f.rotation.y = -(i / n) * Math.PI * 2;
    g.add(f);
  }
  // pangkal pelepah terikat tali sabut di tengah bundel
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.13 * (len / 1.55), 0.045 * (len / 1.55), 7, 16), M.rope);
  tie.rotation.x = Math.PI / 2; tie.position.y = 0.02; g.add(tie);
  return g;
};
const mlBoat = (M: MlMats, hullMat: THREE.Material, s = 1) => {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-2.15, 0.52); shape.lineTo(1.55, 0.52);
  shape.quadraticCurveTo(2.25, 0.50, 2.42, 0.78);
  shape.quadraticCurveTo(1.95, 0.10, 1.15, -0.16);
  shape.lineTo(-1.55, -0.16); shape.quadraticCurveTo(-2.15, 0.02, -2.15, 0.52);
  const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 1.05, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 1 }), hullMat);
  hull.position.z = -0.525; hull.castShadow = true; hull.receiveShadow = true; g.add(hull);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.09, 0.92), M.wood);
  deck.position.set(-0.15, 0.50, 0); deck.castShadow = true; g.add(deck);
  for (const zz of [-0.52, 0.52]) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.10, 0.10), M.woodDark);
    rim.position.set(-0.05, 0.60, zz); g.add(rim);
  }
  for (const bx of [-1.25, -0.15, 0.95]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.95), M.woodDark);
    bench.position.set(bx, 0.62, 0); g.add(bench);
  }
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.13, 1.20), M.stripeBoat);
  stripe.position.set(-0.08, 0.34, 0); g.add(stripe);
  const motor = new THREE.Group();
  const mBody = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.52, 0.34), M.motor); mBody.position.y = 0.72; motor.add(mBody);
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.72, 0.10), M.motor); shaft.position.y = 0.18; motor.add(shaft);
  motor.position.set(-2.32, 0.25, 0); g.add(motor);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.7, 8), M.woodDark);
  mast.position.set(1.35, 1.30, 0); g.add(mast);
  g.scale.setScalar(s);
  return g;
};
const mlBasket = (M: MlMats, fishCount: number, s = 1) => {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.40, 0.58, 14, 1, true),
    new THREE.MeshLambertMaterial({ color: "#b98d54", emissive: "#4a3012", side: THREE.DoubleSide, map: mlWoodTex() }));
  wall.position.y = 0.29; wall.castShadow = true; g.add(wall);
  for (const [ry, rr] of [[0.06, 0.42], [0.30, 0.47], [0.56, 0.52]] as [number, number][]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.028, 6, 22), M.woodDark);
    ring.rotation.x = Math.PI / 2; ring.position.y = ry; g.add(ring);
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.58, 5), M.woodDark);
    rib.position.set(Math.cos(a) * 0.47, 0.29, Math.sin(a) * 0.47); rib.rotation.z = Math.cos(a) * 0.16; rib.rotation.x = -Math.sin(a) * 0.16; g.add(rib);
  }
  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.05, 14), M.woodDark);
  bottom.position.y = 0.03; g.add(bottom);
  for (let i = 0; i < fishCount; i++) {
    const f = mlFish(M, 0.52, false);
    const a = mlRand(i * 7 + fishCount) * 6.28, rr = mlRand(i * 11) * 0.22;
    f.position.set(Math.cos(a) * rr, 0.52 + (i % 3) * 0.09, Math.sin(a) * rr);
    f.rotation.set(0, a, (mlRand(i * 13) - 0.5) * 0.28);
    g.add(f);
  }
  g.scale.setScalar(s);
  return g;
};
const mlBaitBag = (M: MlMats, s = 1) => {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 9), M.bait);
  core.scale.set(1, 1.18, 1); core.castShadow = true; g.add(core);
  for (let i = 0; i < 5; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.345 - Math.abs(i - 2) * 0.045, 0.012, 5, 20), M.net);
    ring.rotation.x = Math.PI / 2; ring.position.y = (i - 2) * 0.17; g.add(ring);
  }
  for (let i = 0; i < 6; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.010, 5, 20), M.net);
    ring.rotation.y = (i / 6) * Math.PI; ring.scale.set(1, 1.18, 1); g.add(ring);
  }
  for (let i = 0; i < 9; i++) {
    const chunk = new THREE.Mesh(new THREE.SphereGeometry(0.07 + mlRand(i * 3) * 0.04, 7, 6), i % 2 ? M.baitLight : M.baitDark);
    const a = mlRand(i * 7) * 6.28;
    chunk.position.set(Math.cos(a) * 0.27, (mlRand(i * 11) - 0.5) * 0.55, Math.sin(a) * 0.27);
    g.add(chunk);
  }
  const tie = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.22, 7), M.net);
  tie.position.y = 0.50; g.add(tie);
  g.scale.setScalar(s);
  return g;
};

// Ombak laut bergulung: badan gelombang pipih + buih putih di puncak depan,
// bergerak naik-turun/drift halus (dianimasikan di mlPoseWorld).
const mlWaveCrest = (M: MlMats, len: number, h: number) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), M.waveBody);
  body.scale.set(len / 2, h, 0.46); body.position.y = -h * 0.35; g.add(body);
  const foam = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), M.foam);
  foam.scale.set(len * 0.42, h * 0.20, 0.13); foam.position.set(0, h * 0.50, 0.30); g.add(foam);
  for (let i = 0; i < 6; i++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), M.foam);
    dot.scale.set(0.16 + mlRand(i * 3 + len) * 0.10, 0.022, 0.055);
    dot.position.set(-len * 0.40 + i * len * 0.16, h * 0.16, 0.46);
    g.add(dot);
  }
  return g;
};
const mlInit = (w: World) => {
  const st = ML.st = CT.stage(w, { light: "day" });
  const M: MlMats = {
    sea: new THREE.MeshLambertMaterial({ map: mlSeaTex(), color: "#bfeaf7", emissive: "#0d4a66", transparent: true, opacity: 0.96, side: THREE.FrontSide }),
    sand: CT.mat("ml-sand", { color: "#eed9a4", emissive: "#6a5326" }),
    wood: CT.mat("ml-wood", { color: "#c49a68", emissive: "#4a3016", map: mlWoodTex() }),
    woodDark: CT.mat("ml-wood-dark", { color: "#7d5a36", emissive: "#33200e", map: mlWoodTex() }),
    hullD: CT.mat("ml-hull-darto", { color: "#2e8f86", emissive: "#123f3a", map: mlWoodTex() }),
    hullT: CT.mat("ml-hull-tetangga", { color: "#c96a3a", emissive: "#55260f", map: mlWoodTex() }),
    stripeBoat: CT.mat("ml-boat-stripe", "#f2e3b8"),
    motor: CT.mat("ml-motor", { color: "#37474f", emissive: "#10181c" }),
    leafMid: CT.mat("ml-leaf-mid", { color: "#cfe3c2", emissive: "#1e4423", map: mlLeafTex() }),
    leafLight: CT.mat("ml-leaf-light", { color: "#ffffff", emissive: "#2a552c", map: mlLeafTex() }),
    frondStem: CT.mat("ml-frond-stem", { color: "#7d8a42", emissive: "#2c3412" }),
    fish: new THREE.MeshLambertMaterial({ map: mlFishTex(), color: "#ffffff", emissive: "#33505e" }),
    fin: CT.mat("ml-fin", { color: "#4a90a8", emissive: "#1c3d4a" }),
    stripe: CT.mat("ml-fish-stripe", "#2e6b8a"), eye: CT.mat("ml-eye", "#101418"),
    bait: CT.mat("ml-bait", { color: "#a87c5a", emissive: "#3d2812" }),
    baitLight: CT.mat("ml-bait-light", "#d9c8b0"), baitDark: CT.mat("ml-bait-dark", "#6b4a3a"),
    net: CT.mat("ml-net", { color: "#3a4a42", emissive: "#121a16" }),
    float: CT.mat("ml-float", { color: "#e8542e", emissive: "#5e1c0a" }),
    floatWhite: CT.mat("ml-float-white", "#fff4e0"),
    rope: CT.mat("ml-rope", "#8a7a52"),
    vest: CT.mat("ml-vest", { color: "#f2761e", emissive: "#662c08" }),
    vestStripe: CT.mat("ml-vest-stripe", "#ffe9a8"),
    cloud: CT.mat("ml-cloud", { color: "#ffffff", emissive: "#8a9aa8" }),
    cloudGrey: CT.mat("ml-cloud-grey", { color: "#9fb2c2", emissive: "#46586a" }),
    wave: CT.mat("ml-wave", { color: "#7fd4ea", emissive: "#2a6a86" }),
    waveBody: CT.mat("ml-wave-body", { color: "#2f9ec7", emissive: "#0f4a66", map: mlSeaTex() }),
    foam: CT.mat("ml-foam", "#ffffff"),
    rock: CT.mat("ml-rock", { color: "#8a929c", emissive: "#363c44" }),
    roof: CT.mat("ml-roof", "#b03a2a"), wall: CT.mat("ml-wall", "#f6e8c8"),
  };
  // ---- LAUT: permukaan gradasi + riak; pantai pasir + dermaga di utara ----
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(90, 60, 60, 40), M.sea);
  sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0, 4); sea.receiveShadow = true; st.add(sea);
  const sand = new THREE.Mesh(new THREE.BoxGeometry(70, 0.55, 9), M.sand);
  sand.position.set(0, 0.02, -13.2); sand.receiveShadow = true; st.add(sand);
  const foamEdge = new THREE.Mesh(new THREE.BoxGeometry(70, 0.07, 0.85), M.foam);
  foamEdge.position.set(0, 0.10, -8.85); st.add(foamEdge);
  // riak permukaan: lengkung tipis menyebar (bukan Points)
  const b = CT.batch();
  for (let i = 0; i < 90; i++) {
    const x = -22 + mlRand(i * 3) * 44, z = -8 + mlRand(i * 7) * 20;
    if (Math.abs(x + 2.2) < 3 && Math.abs(z + 2.5) < 1.4) continue;
    const wdt = 0.5 + mlRand(i * 11) * 0.9;
    mlRibbon3D(b, i % 3 ? M.wave : M.foam, [x - wdt / 2, 0.035, z], [x, 0.075, z - 0.08], 0.045, 0.045);
    mlRibbon3D(b, i % 3 ? M.wave : M.foam, [x, 0.075, z - 0.08], [x + wdt / 2, 0.035, z], 0.045, 0.045);
  }
  // OMBAK LAUT (arahan pengguna 14 Des 20:17 WIB): baris gelombang
  // bergulung berbuih di semua area permukaan, rendah agar tidak menutupi
  // subjek close-up; ombak memecah kecil di pantai; cincin buih lambung.
  ML.waves = [];
  const waveRows: [number, number, number, number][] = [
    // x, z, len, h
    [-8.5, 4.6, 4.6, 0.30], [-2.5, 5.2, 5.2, 0.34], [3.8, 4.7, 4.8, 0.30], [9.5, 5.3, 5.0, 0.32],
    [-7.2, 2.4, 3.8, 0.26], [6.9, 2.2, 4.2, 0.27], [11.5, 1.4, 4.0, 0.26],
    [-9.8, 0.2, 4.4, 0.27], [8.6, -0.6, 4.0, 0.25], [-6.4, -1.5, 3.4, 0.23],
    [0.6, -4.9, 4.6, 0.25], [-8.8, -5.4, 4.2, 0.25], [9.2, -5.6, 4.6, 0.26],
    [-3.4, 7.6, 6.0, 0.38], [5.2, 8.0, 6.4, 0.40],
    [-4.2, 1.7, 3.6, 0.27], [5.1, 2.0, 3.9, 0.28], [1.9, 4.3, 3.7, 0.29],
    [-5.6, -3.1, 3.6, 0.24], [7.9, -2.7, 3.9, 0.25], [-1.4, -6.1, 4.4, 0.24],
  ];
  waveRows.forEach(([wx, wz, wlen, wh], i) => {
    const crest = mlWaveCrest(M, wlen, wh * 1.5);
    crest.position.set(wx, -0.04, wz);
    crest.rotation.y = (mlRand(i * 7) - 0.5) * 0.22;
    st.add(crest);
    ML.waves!.push({ g: crest, x: wx, z: wz, phase: i * 1.37, amp: 1 });
  });
  for (let i = 0; i < 13; i++) { // ombak kecil memecah di tepi pantai
    const scallop = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), M.foam);
    scallop.scale.set(0.85, 0.10, 0.34);
    const sx = -11 + i * 1.85;
    const holder = new THREE.Group(); holder.add(scallop);
    holder.position.set(sx, 0.10, -8.45);
    st.add(holder);
    ML.waves!.push({ g: holder, x: sx, z: -8.45, phase: i * 0.9, amp: 0.35 });
  }
  ML.foamRings = [];
  for (const [fx, fz, fr, fsx, fsz] of [
    [-2.3, -2.6, 1.45, 1.45, 0.62], [4.1, -3.6, 1.32, 1.45, 0.62], [0.9, 0.9, 1.12, 1.15, 1.0],
  ] as [number, number, number, number, number][]) {
    const ring = new THREE.Group();
    for (let arcI = 0; arcI < 11; arcI++) {
      const a = (arcI / 11) * Math.PI * 2 + mlRand(arcI * 3 + fx) * 0.3;
      const patch = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 7),
        new THREE.MeshLambertMaterial({ color: "#ffffff", emissive: "#7a9aa8", transparent: true, opacity: 0.48 }));
      patch.scale.set(0.15 + mlRand(arcI * 7) * 0.09, 0.012, 0.048);
      patch.position.set(Math.cos(a) * fr * 0.94, 0, Math.sin(a) * fr * 0.94);
      patch.rotation.y = -a;
      ring.add(patch);
    }
    ring.scale.set(fsx, 1, fsz);
    ring.position.set(fx, 0.045, fz);
    st.add(ring);
    ML.foamRings.push({ m: ring, x: fx, z: fz, phase: fx * 1.3 + fz });
  }
  // dermaga kayu: papan + tiang masuk air
  for (let i = 0; i < 15; i++)
    b.add(new THREE.BoxGeometry(0.82, 0.10, 2.6), i % 2 ? M.wood : M.woodDark, mlMat4(-6.3 + i * 0.9, 0.62, -7.4, 1, 1, 1));
  for (const px of [-6.5, -3.5, -0.5, 2.5, 5.5]) for (const pz of [-8.45, -6.35])
    b.add(new THREE.CylinderGeometry(0.09, 0.11, 1.25, 8), M.woodDark, mlMat4(px, 0.05, pz, 1, 1, 1));
  // gubuk nelayan pantai + kelapa still-14 (batang di pasir bebas)
  for (const [hx, hz] of [[-7.5, -12.6], [6.8, -12.9]] as [number, number][]) {
    b.add(new THREE.BoxGeometry(3.4, 1.9, 2.6), M.wall, mlMat4(hx, 1.22, hz, 1, 1, 1));
    for (const sgn of [-1, 1]) {
      const roof = new THREE.BoxGeometry(4.0, 0.13, 1.95);
      roof.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(hx, 2.62, hz + sgn * 0.78),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(sgn * 0.58, 0, 0)), new THREE.Vector3(1, 1, 1)));
      b.add(roof, M.roof);
    }
  }
  const coconutMats: MlTreeMats & { nut: THREE.Material } = {
    trunk: CT.mat("ml-coconut-trunk", { color: "#c49a68", emissive: "#5a3c1c" }),
    trunkAlt: CT.mat("ml-coconut-trunk-alt", { color: "#a87f52", emissive: "#4a3016" }),
    trunkDark: CT.mat("ml-coconut-ring", { color: "#7d5a36", emissive: "#33200e" }),
    dark: CT.mat("ml-coconut-dark", { color: "#9db98e", emissive: "#1c3d20", map: mlLeafTex() }),
    mid: CT.mat("ml-coconut-mid", { color: "#cfe3c2", emissive: "#1e4423", map: mlLeafTex() }),
    light: CT.mat("ml-coconut-light", { color: "#ffffff", emissive: "#2a552c", map: mlLeafTex() }),
    nut: CT.mat("ml-coconut-nut", "#a9b84a"),
  };
  mlCoconut(b, coconutMats, -10.5, -11.2, 5.4, 61);
  mlCoconut(b, coconutMats, -3.2, -12.2, 5.0, 62);
  mlCoconut(b, coconutMats, 2.8, -11.6, 5.7, 63);
  mlCoconut(b, coconutMats, 10.2, -11.0, 5.2, 64);
  mlCoconut(b, coconutMats, -14.5, -12.8, 6.0, 65);
  mlCoconut(b, coconutMats, 14.8, -12.6, 5.6, 66);
  CT.build(b, st);
  // ---- PERAHU Darto + Tetangga mengapung kontak air ----
  const boatD = mlBoat(M, M.hullD, 1); boatD.position.set(-2.3, 0.02, -2.6); boatD.rotation.y = 0.10; st.add(boatD); ML.boatD = boatD;
  const boatT = mlBoat(M, M.hullT, 0.88); boatT.position.set(4.1, 0.02, -3.6); boatT.rotation.y = -0.16; st.add(boatT); ML.boatT = boatT;
  // daun kelapa tumpukan di perahu Darto + kotak umpan Tetangga:
  // anak grup perahu (lokal dek) agar ikut goyangan badan perahu persis
  const leafPile = mlFrondBundle(M, 6, 1.25, 0.48); leafPile.position.set(-1.132, 0.90, -0.234); leafPile.rotation.z = 0.10; ML.leafPile = leafPile; boatD.add(leafPile);
  const baitBox = new THREE.Group();
  const bb = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.42, 0.60), CT.mat("ml-baitbox", "#3a7ca8"));
  bb.position.y = 0.21; bb.castShadow = true; baitBox.add(bb);
  const bbLid = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.09, 0.66), CT.mat("ml-baitbox-lid", "#f2e3b8"));
  bbLid.position.y = 0.46; baitBox.add(bbLid);
  for (let i = 0; i < 4; i++) { const f = mlFish(M, 0.55); f.position.set(-0.22 + i * 0.15, 0.52, 0); f.rotation.z = 0.25; baitBox.add(f); }
  baitBox.position.set(-0.796, 0.636, 0.416); baitBox.scale.setScalar(1 / 0.88); boatT.add(baitBox);
  // ---- RUMPON HANYUT permukaan: pelampung, rangka, daun menjuntai, kantong ----
  const rumpon = new THREE.Group();
  const floatBall = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), M.float);
  floatBall.scale.set(1.05, 0.74, 0.90); floatBall.position.y = 0.16; floatBall.castShadow = true; rumpon.add(floatBall);
  const floatBand = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.07, 7, 20), M.floatWhite);
  floatBand.rotation.x = Math.PI / 2; floatBand.scale.set(1.10, 0.95, 1); floatBand.position.y = 0.24; rumpon.add(floatBand);
  // rangka bambu wajar: 4 bilah sejajar + 2 palang + ikatan tali,
  // bukan papan meja; pelampung oranye tetap terbaca di tengah
  const bamboo = CT.mat("ml-bamboo", { color: "#c8b06a", emissive: "#55431a", map: mlWoodTex() });
  for (const off of [-0.36, -0.12, 0.12, 0.36]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.15, 9), bamboo);
    pole.rotation.z = Math.PI / 2; pole.position.set(0, 0.40, off); pole.castShadow = true; rumpon.add(pole);
    for (const rx of [-0.38, 0.38]) {
      const node = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.014, 6, 12), M.woodDark);
      node.rotation.y = Math.PI / 2; node.position.set(rx, 0.40, off); rumpon.add(node);
    }
  }
  for (const off of [-0.34, 0.34]) {
    const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.040, 0.95, 9), bamboo);
    cross.rotation.x = Math.PI / 2; cross.position.set(off, 0.47, 0); rumpon.add(cross);
    const lash = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 6, 12), M.rope);
    lash.rotation.y = Math.PI / 2; lash.position.set(off, 0.44, 0); rumpon.add(lash);
  }
  const fronds = mlFrondBundle(M, 7, 1.55, 1.38); fronds.position.y = 0.30; rumpon.add(fronds);
  const bag1 = mlBaitBag(M, 1.0); bag1.position.set(0.55, -0.78, 0.25); rumpon.add(bag1);
  const bag2 = mlBaitBag(M, 0.9); bag2.position.set(-0.50, -0.95, -0.30); rumpon.add(bag2);
  for (const [bx, bz] of [[0.55, 0.25], [-0.50, -0.30]] as [number, number][]) {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.85, 6), M.rope);
    rope.position.set(bx * 0.8, -0.02, bz * 0.8); rope.rotation.z = bx * 0.28; rumpon.add(rope);
  }
  const stone = new THREE.Mesh(new THREE.SphereGeometry(0.30, 9, 7), M.rock);
  stone.scale.set(1.15, 0.8, 1); stone.position.set(0, -1.85, 0); rumpon.add(stone);
  const stoneRope = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.55, 6), M.rope);
  stoneRope.position.y = -0.95; rumpon.add(stoneRope);
  rumpon.position.set(0.9, 0.02, 0.9); st.add(rumpon); ML.rumpon = rumpon;
  // daun twist tanpa pelampung/kantong, dekat perahu Tetangga
  const twistLeaf = mlFrondBundle(M, 5, 1.45, 0.88);
  twistLeaf.position.set(6.3, 0.10, -1.4); twistLeaf.rotation.z = 0.18; st.add(twistLeaf); ML.twistLeaf = twistLeaf;
  // ---- SET BAWAH AIR (x=20): dinding biru, dasar pasir, rumpon, ikan ----
  const uw = new THREE.Group();
  const uwBack = new THREE.Mesh(new THREE.PlaneGeometry(26, 12),
    new THREE.MeshBasicMaterial({ color: "#1779ad" }));
  uwBack.position.set(20, 0.4, -7.5); uw.add(uwBack);
  const uwFloor = new THREE.Mesh(new THREE.BoxGeometry(26, 0.4, 14), CT.mat("ml-uw-sand", { color: "#d9c491", emissive: "#5e4c26" }));
  uwFloor.position.set(20, -3.35, -1); uw.add(uwFloor);
  const uwSurface = new THREE.Mesh(new THREE.PlaneGeometry(26, 14),
    new THREE.MeshBasicMaterial({ color: "#9fe2f2", transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
  uwSurface.rotation.x = -Math.PI / 2; uwSurface.position.set(20, 2.15, -1); uw.add(uwSurface);
  // tanpa berkas cahaya bidang: outline ink membuatnya kotak kaku;
  // cahaya bawah air cukup dari permukaan terang di atas
  for (let i = 0; i < 10; i++) { // karang/batu dasar
    const rock = new THREE.Mesh(new THREE.SphereGeometry(0.28 + mlRand(i * 3) * 0.4, 8, 6), i % 3 ? M.rock : CT.mat("ml-coral", "#e88a6a"));
    rock.scale.set(1.25, 0.62, 1); rock.position.set(13.5 + mlRand(i * 7) * 13, -3.05, -4.5 + mlRand(i * 11) * 5);
    uw.add(rock);
  }
  const uwFronds = mlFrondBundle(M, 9, 2.15, 2.30); uwFronds.position.set(20, 2.05, -1.2); uw.add(uwFronds);
  const uwBag = mlBaitBag(M, 1.25); uwBag.position.set(20.85, 0.55, -0.75); uw.add(uwBag);
  const uwBag2 = mlBaitBag(M, 1.05); uwBag2.position.set(19.15, 0.30, -1.75); uw.add(uwBag2);
  const uwFloat = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 10), M.float);
  uwFloat.scale.set(1.25, 0.8, 1); uwFloat.position.set(20, 2.18, -1.2); uw.add(uwFloat);
  st.add(uw);
  ML.fishSmall = [];
  for (let i = 0; i < 16; i++) {
    const f = mlFish(M, 0.85 + mlRand(i * 3) * 0.35);
    st.add(f); ML.fishSmall.push(f);
  }
  const big = mlFish(M, 1.25, true); st.add(big); ML.fishBig = big;
  ML.bubbles = [];
  for (let i = 0; i < 14; i++) {
    const bub = new THREE.Mesh(new THREE.SphereGeometry(0.045 + mlRand(i * 3) * 0.05, 8, 6),
      new THREE.MeshBasicMaterial({ color: "#e8fbff", transparent: true, opacity: 0.65 }));
    st.add(bub); ML.bubbles.push(bub);
  }
  // ---- DERMAGA payoff: keranjang penuh/sedikit, timbangan, uang ----
  const basketFull = mlBasket(M, 11, 1.15); basketFull.position.set(-1.7, 0.67, -7.15); st.add(basketFull);
  const basketFull2 = mlBasket(M, 8, 1.0); basketFull2.position.set(-0.55, 0.67, -7.55); st.add(basketFull2);
  const basketFew = mlBasket(M, 2, 1.05); basketFew.position.set(2.35, 0.67, -7.25); st.add(basketFew);
  const basketEmpty = mlBasket(M, 0, 1.0); basketEmpty.position.set(1.278, 0.636, 0.427); basketEmpty.scale.setScalar(1 / 0.88); boatT.add(basketEmpty);
  const scaleG = new THREE.Group();
  const sBase = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 0.55), CT.mat("ml-scale", "#c23b2e")); sBase.position.y = 0.08; scaleG.add(sBase);
  const sPost = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.85, 8), M.motor); sPost.position.set(-0.24, 0.55, 0); scaleG.add(sPost);
  const sDial = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.09, 20), M.floatWhite);
  sDial.rotation.x = Math.PI / 2; sDial.position.set(-0.24, 1.05, 0.05); scaleG.add(sDial);
  const sNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.42, 0.02), CT.mat("ml-needle", "#c23b2e"));
  sNeedle.position.set(-0.18, 1.08, 0.11); sNeedle.rotation.z = -0.65; scaleG.add(sNeedle);
  const sPan = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.30, 0.10, 16), M.motor); sPan.position.set(0.28, 0.62, 0); scaleG.add(sPan);
  const sFish = mlFish(M, 0.78, true); sFish.position.set(0.28, 0.82, 0); sFish.rotation.z = 0.10; scaleG.add(sFish);
  scaleG.position.set(0.75, 0.67, -7.05); st.add(scaleG);
  for (let i = 0; i < 4; i++) {
    const bill = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.02, 0.26), CT.mat("ml-money", i % 2 ? "#7ab648" : "#d9a84a"));
    bill.position.set(1.55 + i * 0.07, 0.70 + i * 0.025, -6.75); bill.rotation.y = i * 0.22; st.add(bill);
  }
  // ---- pancing ulur Darto + ikan di ujung (penutup) ----
  const rodFish = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.038, 2.5, 7), M.woodDark);
  rod.position.set(0, 1.05, 0); rod.rotation.z = -0.72; rodFish.add(rod);
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.9, 5), M.floatWhite);
  line.position.set(1.55, 0.55, 0); line.rotation.z = 0.16; rodFish.add(line);
  const caught = mlFish(M, 1.05, true); caught.position.set(1.72, -0.42, 0); caught.rotation.z = -1.15; rodFish.add(caught);
  rodFish.position.set(1.119, 1.13, 0.364); ML.boatD!.add(rodFish); ML.rodFish = rodFish;
  // rompi pelampung oranye (beat keselamatan, mengikuti Darto)
  const vest = new THREE.Group();
  for (const sgn of [-1, 1]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.50, 0.10), M.vest);
    panel.position.set(sgn * 0.135, -0.02, 0.10); panel.rotation.y = sgn * 0.22; panel.castShadow = true; vest.add(panel);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.08, 0.02), M.vestStripe);
    strip.position.set(sgn * 0.135, -0.12, 0.165); strip.rotation.y = sgn * 0.22; vest.add(strip);
  }
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.07, 7, 14), M.vest);
  collar.rotation.x = Math.PI / 2.4; collar.position.y = 0.36; vest.add(collar);
  vest.scale.setScalar(0.66); vest.visible = false; st.add(vest); ML.vest = vest;
  // gelombang besar + awan mendung (beat keselamatan)
  const wavesBig = new THREE.Group();
  for (const [wx, wz, wlen] of [[-5.5, -4.7, 4.6], [-0.5, -5.1, 5.0], [4.8, -4.7, 4.6], [-6.8, 0.6, 4.2], [7.0, 0.4, 4.2], [0.8, 3.9, 5.4]] as [number, number, number][]) {
    const crest = mlWaveCrest(M, wlen, 0.62);
    crest.position.set(wx, -0.02, wz);
    wavesBig.add(crest);
  }
  wavesBig.visible = false; st.add(wavesBig); ML.wavesBig = wavesBig;
  const cloud = new THREE.Group();
  for (const [cx, cy, s] of [[0, 0, 1.25], [-1.15, -0.18, 0.9], [1.15, -0.15, 0.95], [0.35, 0.42, 0.85]] as [number, number, number][]) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(s, 12, 9), M.cloudGrey);
    puff.scale.set(1.35, 0.62, 1); puff.position.set(cx, cy, 0); cloud.add(puff);
  }
  cloud.position.set(-1.5, 6.4, -6.5); cloud.visible = false; st.add(cloud); ML.cloud = cloud;
  const sunCloud = new THREE.Group();
  for (const [cx, cy, s] of [[0, 0, 0.95], [-0.95, -0.14, 0.7], [0.95, -0.10, 0.72]] as [number, number, number][]) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(s, 12, 9), M.cloud);
    puff.scale.set(1.4, 0.6, 1); puff.position.set(cx, cy, 0); sunCloud.add(puff);
  }
  sunCloud.position.set(7.5, 7.0, -10); st.add(sunCloud);
  // camar + ikan melompat (bumbu)
  ML.gulls = [];
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), M.cloud);
    body.scale.set(1.55, 0.85, 0.9); g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 9, 7), M.cloud); head.position.set(0.27, 0.09, 0); g.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 7), CT.mat("ml-beak", "#f2a03a"));
    beak.rotation.z = -Math.PI / 2; beak.position.set(0.44, 0.07, 0); g.add(beak);
    const wl = new THREE.Group(), wr = new THREE.Group();
    for (const [wing, sgn] of [[wl, 1], [wr, -1]] as [THREE.Group, number][]) {
      const wmesh = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.035, 0.78), M.cloud);
      wmesh.position.z = sgn * 0.42; wing.add(wmesh); g.add(wing);
    }
    st.add(g); ML.gulls.push({ g, wl, wr });
  }
  const jumpFish = mlFish(M, 0.9); st.add(jumpFish); ML.jumpFish = jumpFish;
  const caping = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.22, 16), CT.mat("ml-caping", "#cbb37e"));
  caping.castShadow = true; caping.visible = false; st.add(caping); ML.caping = caping;
  return st;
};

// ---- KAMERA KATA PEMICU sinkron VO asli 100,31 dtk (slide mulai 0,35 sebelum kata): slide 0,35 close-up, tahan ----
type MlStage = { t0: number; pos: P3; tgt: P3; fov: number; roll?: number; orbit?: [number, number, number, number, number, number, number] };
const ML_SLIDE = 0.35;
const mlStages: MlStage[] = [
  { t0: 0, pos: [4.8, 3.1, 5.2], tgt: [-0.6, 0.8, -3.0], fov: 47 },              // hook wide laut+perahu
  { t0: 0.874, pos: [-0.4, 2.1, 1.4], tgt: [-2.5, 1.05, -2.7], fov: 42 },         // "daun kelapa" di perahu Darto
  { t0: 3.452, pos: [7.0, 2.7, 0.0], tgt: [4.0, 0.95, -3.5], fov: 44 },            // "sesaji" Tetangga menunjuk
  { t0: 8.119, pos: [6.15, 2.05, 0.35], tgt: [3.75, 0.95, -3.45], fov: 43 },         // "umpan" kotak Tetangga
  { t0: 13.615, pos: [-0.2, 2.2, 1.2], tgt: [-2.9, 0.9, -2.8], fov: 43 },         // "daun kelapa" tumpukan perahu
  { t0: 16.233, pos: [3.4, 1.8, 3.6], tgt: [0.9, 0.35, 0.9], fov: 41, orbit: [0.9, 0.9, 3.6, 1.8, 0.75, 0.40, 3.2] }, // "pelampung" rumpon
  { t0: 17.356, pos: [2.9, 1.15, 3.1], tgt: [1.15, -0.25, 0.95], fov: 40 },       // "kantong umpan" permukaan
  { t0: 19.95, pos: [1.2, 11.5, 6.5], tgt: [-0.4, 0, -1.2], fov: 47 },           // "perahu" aerial jarak rumpon
  { t0: 24.075, pos: [-0.1, 2.0, 1.0], tgt: [-2.3, 1.1, -2.6], fov: 42 },         // "rumpon hanyut" Darto reveal
  { t0: 25.601, pos: [20, -0.35, 4.3], tgt: [20, -0.25, -1.2], fov: 44 },         // bawah air "rumah ikan kecil"
  { t0: 29.2, pos: [17.8, -0.2, 3.4], tgt: [20, 0.35, -1.2], fov: 42 },         // "daun kelapa" bawah air
  { t0: 33.884, pos: [22.6, 0.1, 2.6], tgt: [20.8, 0.55, -0.8], fov: 40 },       // "cacahan tembang" kantong bawah air
  { t0: 36.612, pos: [20, -0.45, 4.9], tgt: [20, -0.35, -1.2], fov: 45 },        // "ikan kecil berkumpul"
  { t0: 38.035, pos: [16.9, -0.55, 3.2], tgt: [19.6, -0.65, -1.2], fov: 42 },    // "ikan besar" layur datang
  { t0: 39.873, pos: [0.6, 2.0, 1.5], tgt: [-1.5, 1.15, -2.5], fov: 42 },        // "pancing" ulur Darto
  { t0: 43.342, pos: [5.2, 2.6, 5.4], tgt: [-1.2, 0.9, -2.8], fov: 46 },          // "gelombang" laut berombak
  { t0: 49.15, pos: [-0.3, 2.0, 0.9], tgt: [-2.25, 1.25, -2.6], fov: 41 },       // "pelampung" rompi oranye
  { t0: 55.547, pos: [0.9, 2.1, -3.2], tgt: [-1.55, 0.95, -7.2], fov: 42 },       // bukti keranjang penuh
  { t0: 58.781, pos: [4.6, 2.0, -3.4], tgt: [2.4, 0.9, -7.25], fov: 42 },         // keranjang sedikit
  { t0: 65.523, pos: [2.7, 2.0, -3.7], tgt: [0.8, 1.0, -7.05], fov: 41 },         // payoff "harga" timbangan
  { t0: 71.65, pos: [3.2, 1.5, 3.3], tgt: [1.1, -0.1, 0.95], fov: 41 },          // payoff "umpan" kantong
  { t0: 75.01, pos: [2.2, 2.3, -3.0], tgt: [-0.7, 1.0, -6.9], fov: 44 },         // angka bersih dermaga
  { t0: 86.427, pos: [8.7, 1.9, 1.6], tgt: [6.2, 0.25, -1.5], fov: 42 },          // twist "daun" tanpa kantong
  { t0: 89.021, pos: [7.4, 2.0, 0.2], tgt: [4.9, 0.8, -3.1], fov: 43 },           // daun hanyut balik perahu Tetangga
  { t0: 92.27, pos: [6.5, 2.0, 0.1], tgt: [4.15, 1.05, -3.55], fov: 42 },        // Tetangga "daunku pulang"
  { t0: 95.32, pos: [5.8, 7.5, 8.5], tgt: [-0.5, 0.4, -2.2], fov: 47 },          // penutup aerial laut pagi
];
const mlStagePos = (s: MlStage, t: number): P3 => {
  if (!s.orbit) return s.pos;
  const [cx, cz, r, y, a0, a1, dur] = s.orbit;
  const u = mlSmooth((t - (s.t0 + ML_SLIDE)) / dur);
  const a = mlLerp(a0, a1, u);
  return [cx + r * Math.sin(a), y, cz + r * Math.cos(a)];
};
const mlCam = (t: number): MlCamPose => {
  let i = 0;
  for (let k = 0; k < mlStages.length; k++) if (t >= mlStages[k].t0) i = k;
  const cur = mlStages[i];
  let pos = mlStagePos(cur, t), tgt = cur.tgt, fov = cur.fov;
  if (i > 0 && t < cur.t0 + ML_SLIDE) {
    const u = mlSmooth((t - cur.t0) / ML_SLIDE);
    const prev = mlStages[i - 1];
    pos = mlLerp3(mlStagePos(prev, cur.t0), pos, u);
    tgt = mlLerp3(prev.tgt, cur.tgt, u);
    fov = mlLerp(prev.fov, cur.fov, u);
  }
  return { pos, tgt, fov, roll: cur.roll ?? 0 };
};
const mlPoseWorld = (t: number) => {
  // perahu/rumpon naik-turun MENGIKUTI ombak, kontak air tetap
  const bobD = 0.075 * Math.sin(t * 1.7), bobT = 0.075 * Math.sin(t * 1.7 + 1.4);
  if (ML.boatD) { ML.boatD.position.y = 0.02 + bobD; ML.boatD.rotation.z = 0.030 * Math.sin(t * 1.7 + 0.5); ML.boatD.rotation.x = 0.020 * Math.sin(t * 1.35); }
  if (ML.boatT) { ML.boatT.position.y = 0.02 + bobT; ML.boatT.rotation.z = 0.032 * Math.sin(t * 1.7 + 1.9); ML.boatT.rotation.x = 0.020 * Math.sin(t * 1.35 + 1.2); }
  // leafPile/baitBox/basketEmpty/rodFish anak grup perahu: ikut goyangan otomatis
  if (ML.rumpon) {
    ML.rumpon.position.y = 0.02 + 0.085 * Math.sin(t * 1.9 + 0.6);
    ML.rumpon.rotation.z = 0.045 * Math.sin(t * 1.6);
    ML.rumpon.rotation.x = 0.038 * Math.sin(t * 1.3 + 1);
  }
  ML.waves?.forEach((wv) => {
    wv.g.position.y = (wv.amp < 1 ? 0.10 : -0.04) + 0.085 * wv.amp * Math.sin(t * 1.7 + wv.phase);
    wv.g.position.z = wv.z + 0.34 * wv.amp * Math.sin(t * 0.55 + wv.phase);
    wv.g.rotation.x = 0.07 * wv.amp * Math.sin(t * 1.7 + wv.phase + 0.7);
  });
  ML.foamRings?.forEach((fr) => {
    const pulse = 1 + 0.045 * Math.sin(t * 2.2 + fr.phase);
    fr.m.scale.x = pulse * (fr.x === 0.9 ? 1.15 : 1.45);
    fr.m.position.y = 0.045 + 0.03 * Math.sin(t * 1.9 + fr.phase);
  });
  // ikan kecil bergerombol mengitari daun bawah air, terbaca satu-satu
  ML.fishSmall?.forEach((f, i) => {
    const a = t * (0.55 + (i % 4) * 0.07) + i * 0.72;
    const rr = 1.15 + (i % 5) * 0.34;
    f.position.set(20 + Math.cos(a) * rr, -0.55 + (i % 4) * 0.34 + 0.10 * Math.sin(t * 2.4 + i), -1.2 + Math.sin(a) * rr * 0.62);
    f.rotation.y = -a - Math.PI / 2 + (Math.cos(a) < 0 ? Math.PI : 0);
    f.rotation.z = 0.10 * Math.sin(t * 7 + i * 2);
    f.visible = t >= 25.6 && t < 42.8;
  });
  if (ML.fishBig) {
    const u = mlClamp01((t - 36.6) / 4);
    ML.fishBig.position.set(mlLerp(15.2, 18.7, u), -0.95 + 0.12 * Math.sin(t * 2.2), -0.55);
    ML.fishBig.rotation.z = 0.06 * Math.sin(t * 6);
    ML.fishBig.visible = t >= 37.5 && t < 42.8;
  }
  ML.bubbles?.forEach((bub, i) => {
    const cyc = (t * 0.14 + i / 14) % 1;
    bub.position.set(20.75 + Math.sin(cyc * 9 + i) * 0.35, mlLerp(-0.1, 1.95, cyc), -0.8 + Math.cos(i * 2.4) * 0.3);
    bub.visible = t >= 29.5 && t < 42.8;
  });
  const safety = t >= 42.82 && t < 50.33;
  if (ML.wavesBig) {
    ML.wavesBig.visible = safety;
    ML.wavesBig.position.y = 0.14 * Math.sin(t * 3.2);
    ML.wavesBig.scale.setScalar(1.12 + 0.08 * Math.sin(t * 2.6));
  }
  if (ML.cloud) { ML.cloud.visible = safety; ML.cloud.position.x = -1.5 + 0.35 * Math.sin(t * 0.7); }
  if (ML.rodFish) {
    ML.rodFish.visible = (t >= 39.87 && t < 42.82) || t >= 95.32;
    ML.rodFish.position.y = 1.13 + (t >= 95.32 ? 0.10 * Math.abs(Math.sin(t * 3)) : 0);
    ML.rodFish.rotation.z = 0.05 * Math.sin(t * 3.4);
  }
  if (ML.twistLeaf) {
    const u = mlClamp01((t - 87.5) / 5);
    ML.twistLeaf.position.set(mlLerp(6.6, 5.55, u), 0.10 + 0.04 * Math.sin(t * 2.1), mlLerp(-0.9, -2.55, u));
    ML.twistLeaf.rotation.y = t * 0.12;
    ML.twistLeaf.visible = t >= 83.98;
  }
  ML.gulls?.forEach((gl, i) => {
    const u = ((t * 0.045 + i * 0.37) % 1);
    gl.g.position.set(mlLerp(-13, 14, u), 5.4 + i * 0.7 + 0.25 * Math.sin(t * 2.4 + i * 2), -6.5 + i * 1.6);
    gl.g.rotation.y = -0.12;
    const flap = Math.sin(t * 9 + i * 2.2) * 0.62;
    gl.wl.rotation.x = flap; gl.wr.rotation.x = -flap;
  });
  if (ML.jumpFish) {
    const cyc = (t % 11) / 11;
    const on = cyc < 0.16 && t < 83.98;
    ML.jumpFish.visible = on;
    if (on) {
      const u = cyc / 0.16;
      ML.jumpFish.position.set(mlLerp(2.6, 4.1, u), 0.05 + 0.75 * 4 * u * (1 - u), 2.7);
      ML.jumpFish.rotation.z = mlLerp(0.8, -0.8, u);
    }
  }
};
const mlFrame = (t: number) => {
  const st = ML.st!;
  mlPoseWorld(t);
  st.light("day", { view: [0.2, -1], az: 55, el: 44 });
  const c = mlCam(t);
  st.look(c.pos, c.tgt, c.fov, c.roll);
  st.dof(0);
  const place = (id: number, who: typeof ML_DARTO, at: P3, o: MlFront = {}, hopY = 0) => {
    st.person({
      id, who, at: [at[0], at[1] + hopY, at[2]], scale: o.scale ?? 1,
      front: {
        mode: (o.mode ?? "stand") as never, expr: (o.expr ?? "neutral") as never,
        wave: o.wave, tilt: o.tilt ?? 0, headTilt: o.headTilt ?? 0, look: o.look ?? 0, phase: o.phase ?? 0,
      },
    });
    if (id === 2 && ML.caping) {
      ML.caping.visible = at[0] < 10;
      ML.caping.position.set(at[0], 1.78 + at[1] + hopY, at[2]);
      ML.caping.rotation.z = 0.06 + 0.04 * Math.sin(t * 2.1) + (o.tilt ?? 0) * 0.012 + (o.boatRoll ?? 0);
    }
    if (id === 2 && ML.vest) {
      ML.vest.visible = t >= 42.82 && t < 50.33;
      ML.vest.position.set(at[0], at[1] + 0.92 + hopY, at[2]);
      ML.vest.rotation.z = (o.tilt ?? 0) * 0.012 + (o.boatRoll ?? 0);
    }
  };
  const hide: P3 = [20, -8, -20];
  // Darto: perahu -> dermaga payoff -> perahu penutup; bawah air disembunyikan
  if (t >= 25.6 && t < 39.87) place(2, ML_DARTO, hide, { scale: 0.01 });
  else if (t >= 50.78 && t < 83.98) place(2, ML_DARTO, [-2.35, 0.67, -6.95], { expr: t >= 75.36 ? "grin" : "smile", wave: mlSweep(t, 50.78, 83.98, 7, 0.66, 0.24), tilt: 4 * Math.sin(t * 3), headTilt: mlNod(t, 76, 6), look: 1 }, 0.03 * Math.abs(Math.sin(t * 7)));
  else place(2, ML_DARTO, mlBoatPoint(ML.boatD!, [-0.05, 0.60, -0.005]), {
    expr: t < 15.51 ? "smile_closed" : t >= 42.82 && t < 50.33 ? "stern" : "grin",
    wave: t >= 42.82 && t < 50.33 ? 0.90 : mlSweep(t, 0, 100.31, 6, 0.66, 0.24),
    tilt: -4 + 3 * Math.sin(t * 3.2) + ML.boatD!.rotation.z * 57.3, headTilt: 6, look: 1,
    boatRoll: ML.boatD!.rotation.z,
  });
  // Aku: dermaga / samping Darto; bawah air disembunyikan
  if (t >= 25.6 && t < 39.87) place(1, ML_AKU, hide, { scale: 0.01 });
  else if (t >= 50.78 && t < 83.98) place(1, ML_AKU, [-0.95, 0.67, -6.65], { expr: "grin", wave: mlSweep(t, 50.78, 83.98, 7, 0.64, 0.24), headTilt: mlNod(t, 75.8, 6), look: -1 });
  else place(1, ML_AKU, [-4.9, 0.67, -6.9], { expr: t < 24.12 ? "neutral" : "smile", wave: 0.62 + 0.16 * Math.sin(t * 3.4), headTilt: -5, look: 1 });
  // Tetangga: perahu oranye; dermaga bukti; twist panik
  if (t >= 25.6 && t < 39.87) place(3, ML_TETANGGA, hide, { scale: 0.01 });
  else if (t >= 50.78 && t < 83.98) place(3, ML_TETANGGA, [3.35, 0.67, -6.85], {
    expr: t >= 75.36 ? "shock" : "dazed", wave: t >= 75.36 ? 0.48 + 0.06 * Math.sin(t * 9) : 0.5 + 0.14 * Math.sin(t * 4),
    tilt: -5, headTilt: -9, look: -1,
  }, t >= 75.36 ? mlHop(t, 75.9, 76.55, 0.13) : 0);
  else place(3, ML_TETANGGA, mlBoatPoint(ML.boatT!, [0.065, 0.614, 0.047]), {
    expr: t < 6.9 ? "stern" : t >= 92.62 ? "shock" : t >= 83.98 ? "grin" : "nervous",
    wave: t >= 92.62 ? 0.5 + 0.42 * Math.sin(t * 13) : mlSweep(t, 0, 92.62, 7, 0.68, 0.24),
    tilt: (t >= 92.62 ? 6 * Math.sin(t * 10) : -5) + ML.boatT!.rotation.z * 57.3,
    headTilt: t >= 92.62 ? 7 : -7, look: -1, boatRoll: ML.boatT!.rotation.z,
  }, t >= 92.62 ? mlHop(t, 93.2, 93.85, 0.14) + mlHop(t, 94.6, 95.25, 0.14) : 0);
};
CT.shots([
  { id: "hook" }, { id: "aturan" }, { id: "eskalasi" }, { id: "reveal" },
  { id: "penjelasan" }, { id: "peringatan" }, { id: "bukti" }, { id: "payoff" },
  { id: "twist" }, { id: "penutup" },
], mlInit, (t) => { mlFrame(t); });
CT.shots([
  { id: "ml-hook", fn(t: number) { void t; mlFrame(1.6); } },
  { id: "ml-reveal", fn(t: number) { void t; mlFrame(24.8); } },
  { id: "ml-bawah-air", fn(t: number) { void t; mlFrame(37.4); } },
  { id: "ml-payoff", fn(t: number) { void t; mlFrame(66.4); } },
  { id: "ml-twist", fn(t: number) { void t; mlFrame(93.4); } },
], mlInit, (t, u, shot) => shot.fn(t));
