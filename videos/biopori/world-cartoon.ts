// Dunia BIOPORI (tahap STILL, sebelum VO): "Kenapa Pak Darto Melubangi
// Halaman Sekolah?" Halaman SD Negeri becek, Darto penjaga sekolah, 20 lubang
// biopori isi daun gugur, payoff kompos Rp440.000/tahun diucapkan saja.
// ATURAN TETAP: kamera kata pemicu slide 0,35 dtk tiba tepat di kata lalu
// tahan, close-up utuh, karakter ekspresif tidak diam, Tetangga oranye
// kecokelatan beda dari Darto/Aku hijau, tidak ada yang saling menembus,
// pohon digeser bukan atap, kelapa model still 14 kerja bakti persis,
// pisang batang mulus daun lebar, hujan garis mesh BUKAN THREE.Points,
// tanpa papan payoff/diagram, kartu HARI KE-30 kecil boleh, dof=0.
type BpCamPose = { pos: P3; tgt: P3; fov: number; roll: number };
const BP: {
  st?: ReturnType<typeof CT.stage>;
  caping?: THREE.Mesh; bor?: THREE.Group; soilLump?: THREE.Mesh;
  leafHand?: THREE.Group; bucket?: THREE.Group; sacks?: THREE.Group;
  plastic?: THREE.Group; cement?: THREE.Mesh; cementPour?: THREE.Mesh;
  puddles?: THREE.Mesh[]; twistPuddle?: THREE.Mesh; flowLines?: THREE.Mesh[];
  rain?: THREE.InstancedMesh; cloudsDark?: THREE.Group; cutaway?: THREE.Group;
  xrayWorms?: THREE.Group[]; xrayDrops?: { m: THREE.Mesh; x: number; y: number; dir: number; phase: number }[];
  clogHole?: THREE.Group; worm?: THREE.Group; flag?: THREE.Mesh;
  birds?: { g: THREE.Group; wl: THREE.Group; wr: THREE.Group }[];
  butterflies?: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh }[];
  fallLeaves?: THREE.Group[]; smoke?: THREE.Mesh[]; glints?: THREE.Mesh[];
} = {};
const BP_DARTO = { jacket: "#4a7c3f", pants: "#7a5230", boots: "#ffe2c2", hat: "hair", cap: "#8a8a8a", hair: "#8a8a8a", skin: "#ffe2c2" };
const BP_AKU = { jacket: "#15803d", pants: "#1e3a5f", boots: "#ffe2c2", hat: "cap", cap: "#15803d", hair: "#1a1a1a", skin: "#ffe2c2" };
const BP_TETANGGA = { jacket: "#a84a24", pants: "#263238", boots: "#ffe2c2", hat: "cap", cap: "#7a2e22", hair: "#1a1a1a", skin: "#ffe2c2" };
const BP_KID1 = { jacket: "#f2ede0", pants: "#c62828", boots: "#333a42", hat: "cap", cap: "#c62828", hair: "#1a1a1a", skin: "#f2c894" };
const BP_KID2 = { jacket: "#f2ede0", pants: "#c62828", boots: "#333a42", hat: "hair", cap: "#2b2b2b", hair: "#2b2b2b", skin: "#ffe2c2" };
const BP_KID3 = { jacket: "#f2ede0", pants: "#c62828", boots: "#333a42", hat: "cap", cap: "#c62828", hair: "#1a1a1a", skin: "#ffe2c2" };
type BpFront = { expr?: string; mode?: string; wave?: number; tilt?: number; headTilt?: number; look?: number; phase?: number; scale?: number };

const bpClamp01 = (x: number) => Math.min(1, Math.max(0, x));
const bpSmooth = (x: number) => { const u = bpClamp01(x); return u * u * (3 - 2 * u); };
const bpLerp = (a: number, b: number, u: number) => a + (b - a) * u;
const bpLerp3 = (a: P3, b: P3, u: number): P3 => [bpLerp(a[0], b[0], u), bpLerp(a[1], b[1], u), bpLerp(a[2], b[2], u)];
const bpRand = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
const bpAct = (t: number, t0: number, t1: number) =>
  t < t0 || t > t1 ? 0 : Math.min(bpSmooth((t - t0) / 0.13), bpSmooth((t1 - t) / 0.13), 1);
const bpNod = (t: number, tc: number, amp = 9) => -amp * Math.max(0, 1 - Math.abs(t - tc) / 0.28);
const bpHop = (t: number, t0: number, t1: number, h: number) => {
  const u = (t - t0) / (t1 - t0);
  return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0;
};
const bpSweep = (t: number, t0: number, t1: number, freq = 7, base = 0.55, amp = 0.25) =>
  base + amp * Math.sin((t - t0) * freq) * bpAct(t, t0, t1);
const bpEnv = (t: number, up0: number, up1: number, dn0: number, dn1: number) =>
  bpSmooth((t - up0) / (up1 - up0)) * (1 - bpSmooth((t - dn0) / (dn1 - dn0)));

// ---- TERRAIN: flat village strip, gentle roll far behind the houses ----
const bpH = (x: number, z: number): number => {
  const roll = 0.16 * Math.sin(x * 0.28 + 1.3) * Math.sin(z * 0.22 + 0.5);
  const flat = bpSmooth((Math.max(Math.abs(x) - 16, -z - 15, z - 4)) / 5);
  return roll * flat + 0.9 * bpSmooth((-z - 17) / 12) * flat;
};

// ---- RIBBON / BLADE HELPERS (smooth Bezier arcs, NO sharp zigzag) ----
const bpBoxSeg = (g: THREE.Group, m: THREE.Material, p0: [number, number, number], p1: [number, number, number], w: number, t: number) => {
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
const bpRibbon3D = (b: ReturnType<typeof CT.batch>, m: THREE.Material, p0: [number, number, number], p1: [number, number, number], w: number, t: number) => {
  const g = new THREE.Group();
  bpBoxSeg(g, m, p0, p1, w, t);
  b.add((g.children[0] as THREE.Mesh).geometry, m);
};
const bpBlade = (add: (p0: [number, number, number], p1: [number, number, number], w: number) => void,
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
const bpBladeGroup = (g: THREE.Group, m: THREE.Material, base: [number, number, number], yaw: number, len: number, rise: number, droop: number, w: number, t = 0.012) =>
  bpBlade((p0, p1, ww) => bpBoxSeg(g, m, p0, p1, ww, t), base, yaw, len, rise, droop, w);
const bpBladeBatch = (b: ReturnType<typeof CT.batch>, m: THREE.Material, base: [number, number, number], yaw: number, len: number, rise: number, droop: number, w: number, t = 0.016, n = 5) =>
  bpBlade((p0, p1, ww) => bpRibbon3D(b, m, p0, p1, ww, t), base, yaw, len, rise, droop, w, n);
const bpMat4 = (x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw = 0) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw),
    new THREE.Vector3(sx, sy, sz));

// ---- VOLUMETRIC TREES / BUSH / BANANA / COCONUT (locked shapes from earlier videos) ----
type BpTreeMats = { trunk: THREE.Material; trunkAlt?: THREE.Material; trunkDark?: THREE.Material; dark: THREE.Material; mid: THREE.Material; light: THREE.Material; fruit?: THREE.Material };
const bpTree = (b: ReturnType<typeof CT.batch>, m: BpTreeMats, x: number, z: number, h: number, seed: number) => {
  const gy = bpH(x, z);
  const sph = new THREE.SphereGeometry(1, 10, 8);
  // Batang pohon latar: cokelat tebal meruncing + pangkal melebar + cabang
  // ke tajuk — bukan tiang tipis gelap (koreksi pengguna 17:12 WIB).
  b.add(new THREE.CylinderGeometry(0.13, 0.24, 0.42 * h, 9), m.trunk, bpMat4(x, gy + 0.21 * h, z, 1, 1, 1));
  b.add(new THREE.CylinderGeometry(0.30, 0.42, 0.35, 9), m.trunkDark ?? m.trunk, bpMat4(x, gy + 0.16, z, 1, 1, 1));
  for (const [dx, dz] of [[-0.16, 0.05], [0.17, -0.04], [0.02, 0.14]] as [number, number][])
    bpRibbon3D(b, m.trunk, [x, gy + 0.34 * h, z], [x + dx * h, gy + 0.55 * h, z + dz * h], 0.11, 0.11);
  const lobes: [number, number, number, number, THREE.Material][] = [
    [0, 0.55, 0, 0.30, m.dark], [-0.20, 0.52, 0.08, 0.22, m.dark], [0.20, 0.54, -0.06, 0.22, m.dark],
    [0, 0.72, 0, 0.26, m.mid], [-0.16, 0.70, 0.10, 0.19, m.mid], [0.17, 0.71, -0.08, 0.19, m.mid],
    [0, 0.88, 0, 0.20, m.light], [0.10, 0.84, 0.08, 0.14, m.light],
  ];
  for (const [dx, dy, dz, r, mat] of lobes)
    b.add(sph, mat, bpMat4(x + dx * h, gy + dy * h, z + dz * h, r * h, r * h * 0.85, r * h, bpRand(seed + dx * 13 + dy * 7) * 6.28));
};
const bpBush = (b: ReturnType<typeof CT.batch>, m: BpTreeMats, x: number, z: number, s: number, seed: number) => {
  const gy = bpH(x, z);
  const sph = new THREE.SphereGeometry(1, 8, 6);
  b.add(sph, m.dark, bpMat4(x, gy + 0.22 * s, z, 0.42 * s, 0.30 * s, 0.42 * s, bpRand(seed) * 6.28));
  b.add(sph, m.mid, bpMat4(x + 0.30 * s, gy + 0.18 * s, z + 0.10 * s, 0.30 * s, 0.22 * s, 0.30 * s, bpRand(seed + 1) * 6.28));
  b.add(sph, m.light, bpMat4(x - 0.25 * s, gy + 0.30 * s, z - 0.08 * s, 0.26 * s, 0.20 * s, 0.26 * s, bpRand(seed + 2) * 6.28));
};
// Daun pisang SATU bidang utuh (extrude tipis): tepi lebar MULUS tanpa
// gerigi segmen — beda tegas dari pelepah kelapa beranak daun (koreksi 16:31)
const bpLeafSolid = (b: ReturnType<typeof CT.batch>, m: THREE.Material, base: [number, number, number], yaw: number, len: number, rise: number, droop: number, w: number) => {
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
const bpLeafletShape = (len: number, wid: number) => {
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
const bpBanana = (b: ReturnType<typeof CT.batch>, m: BpTreeMats, x: number, z: number, h: number, seed: number) => {
  // Tall, near-straight trunk, fine smooth rings, wide flexible drooping leaves,
  // hanging bunch, no pot, suckers in the soil (locked user spec).
  const gy = bpH(x, z);
  const trunkH = h * 0.76;
  // Batang pisang = pelepah semu: SATU silinder utuh MULUS hijau segar
  // pekat (koreksi pengguna 18:50 WIB: jangan hijau pucat), TANPA
  // cincin/ruas horizontal. Lapisan pelepah terbaca dari selubung parsial
  // hijau lebih gelap yang halus, bukan garis gelap putus-putus. Beda
  // tegas dari kelapa model still 14.
  const rBot = 0.22, rTop = 0.125;
  b.add(new THREE.CylinderGeometry(rTop, rBot, trunkH, 16), m.trunk,
    bpMat4(x, gy + trunkH / 2, z, 1, 1, 1));
  b.add(new THREE.CylinderGeometry(rBot * 1.02, rBot * 1.38, 0.40, 16), m.trunk,
    bpMat4(x, gy + 0.19, z, 1, 1, 1));
  for (let k = 0; k < 3; k++) {
    const a0 = seed + k * 2.15;
    const sheath = new THREE.CylinderGeometry(rTop + 0.018, rBot + 0.018, trunkH * 0.94, 10, 1, true, a0, 1.55);
    b.add(sheath, m.trunkDark ?? m.dark, bpMat4(x, gy + trunkH * 0.49, z, 1, 1, 1));
  }
  const crownX = x, crownY = gy + trunkH;
  b.add(new THREE.SphereGeometry(0.24, 10, 8), m.mid, bpMat4(crownX, crownY + 0.10, z, 1, 1.15, 1, seed));
  for (let k = 0; k < 9; k++) {
    const yaw = (k * Math.PI * 2) / 9 + bpRand(seed + k) * 0.35;
    const upper = k % 2 === 0;
    bpLeafSolid(b, k % 3 === 0 ? m.light : m.mid, [crownX, crownY + 0.16, z], yaw,
      2.9 + bpRand(seed * 3 + k) * 0.6, upper ? 0.95 : 0.50,
      upper ? 0.95 + bpRand(seed * 5 + k) * 0.4 : 1.80 + bpRand(seed * 5 + k) * 0.45, 0.92);
  }
  bpLeafSolid(b, m.light, [crownX, crownY + 0.22, z], seed * 1.7, 1.7, 1.45, 0.18, 0.42);
  const fruitMat = m.fruit ?? m.light;
  const bunchYaw = seed * 2.3 + 0.8;
  const bx = crownX + Math.cos(bunchYaw) * 0.95, bz = z + Math.sin(bunchYaw) * 0.95;
  const stemPts: [number, number, number][] = [
    [crownX, crownY + 0.05, z],
    [crownX + Math.cos(bunchYaw) * 0.45, crownY + 0.02, z + Math.sin(bunchYaw) * 0.45],
    [bx, crownY - 0.42, bz],
  ];
  for (let s = 0; s < 2; s++) bpRibbon3D(b, m.dark, stemPts[s], stemPts[s + 1], 0.055, 0.055);
  for (let tier = 0; tier < 2; tier++) for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + tier * 0.5;
    b.add(new THREE.CylinderGeometry(0.038, 0.052, 0.34, 7), fruitMat, new THREE.Matrix4().compose(
      new THREE.Vector3(bx + Math.cos(a) * 0.15, crownY - 0.62 - tier * 0.34, bz + Math.sin(a) * 0.15),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35)),
      new THREE.Vector3(1, 1, 1)));
  }
  for (const [ox, oz, sh] of [[0.50, 0.34, 1.35], [-0.46, 0.40, 0.98]] as [number, number, number][]) {
    const sx = x + ox, sz = z + oz, sgy = bpH(sx, sz);
    b.add(new THREE.CylinderGeometry(0.075, 0.115, sh, 10), m.trunk, bpMat4(sx, sgy + sh / 2, sz, 1, 1, 1, 0));
    b.add(new THREE.SphereGeometry(0.13, 9, 7), m.mid, bpMat4(sx, sgy + sh + 0.04, sz, 1, 1.1, 1, seed));
    for (let k = 0; k < 5; k++) {
      const yaw = (k * Math.PI * 2) / 5 + bpRand(seed + 20 + k + ox * 10) * 0.5;
      bpLeafSolid(b, k % 2 ? m.light : m.mid, [sx, sgy + sh + 0.06, sz], yaw, 1.40, 0.42, 0.72, 0.54);
    }
  }
};
const bpCoconut = (b: ReturnType<typeof CT.batch>, m: BpTreeMats & { nut: THREE.Material }, x: number, z: number, h: number, seed: number) => {
  // Spesifikasi pengguna 13 Des 2026 15:13 WIB (harfiah): pelepah rapi
  // seperti bulu — tulang pelepah terbaca, anak daun berbaris teratur dan
  // SIMETRIS berpasangan di sepanjang tulang, meruncing ke ujung; pelepah
  // tersusun teratur melingkar dalam beberapa tingkat, melengkung naik lalu
  // menjuntai dengan ujung di bawah mahkota; anak daun hijau alami, tidak
  // hitam tidak neon; buah kelapa MENGGANTUNG JELAS di bawah mahkota;
  // batang lurus tekstur cincin alami. Beda tegas dari pisang (daun lebar).
  const gy = bpH(x, z);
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
    bpMat4(x, gy + 0.20 * s, z, 1, 1, 1));
  for (let i = 0; i < segs; i++) {
    const u0 = i / segs, u1 = (i + 1) / segs;
    const r0 = (0.175 - u0 * 0.06) * s, r1 = (0.175 - u1 * 0.06) * s;
    b.add(new THREE.CylinderGeometry(r1, r0, (h / segs) + 0.012, 12),
      i % 2 ? (m.trunkAlt ?? m.trunk) : m.trunk,
      bpMat4(x, gy + h * (u0 + u1) / 2, z, 1, 1, 1, 0));
    if (i > 0) b.add(new THREE.TorusGeometry(r0 + 0.004 * s, 0.016 * s, 6, 18), m.trunkDark ?? m.trunk,
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, gy + h * u0, z),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2),
        new THREE.Vector3(1, 1, 1)));
  }
  const crownY = gy + h;
  b.add(new THREE.SphereGeometry(0.16 * s, 10, 8), m.dark, bpMat4(x, crownY + 0.04 * s, z, 1, 1.25, 1, 0));
  // BUAH menggantung JELAS di bawah mahkota: dua tandan besar bertangkai,
  // digeser ke sisi selatan (menghadap kamera jalan) dan turun cukup rendah
  // agar tidak tertutup pelepah/atap; warna hijau kekuningan beda dari daun
  const nutGeo = new THREE.SphereGeometry(0.215 * s, 11, 9);
  for (const [bdx, bdz, drop] of [[0.14, 0.95, 1.12], [-0.42, 0.68, 1.26]] as [number, number, number][]) {
    const bx = x + bdx * s, bz = z + bdz * s, by = crownY - drop * s;
    bpRibbon3D(b, m.dark, [x, crownY - 0.02 * s, z], [bx, by + 0.34 * s, bz], 0.05 * s, 0.05 * s); // tangkai tandan
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.35;
      const rr = i === 5 ? 0 : 0.24 * s;
      b.add(nutGeo, m.nut, bpMat4(bx + Math.cos(a) * rr, by - (i % 2) * 0.16 * s, bz + Math.sin(a) * rr, 1, 1.16, 1, a));
    }
  }
  // pelepah melingkar TERATUR 4 tingkat (tanpa acak): atas melengkung naik,
  // makin ke bawah makin menjuntai, ujung tingkat bawah di bawah mahkota
  const tiers: [number, number, number, number][] = [
    // count, rise, droop, len
    [5, 1.05, 0.45, 2.05], [6, 0.72, 0.80, 2.45], [6, 0.38, 1.02, 2.45], [5, 0.05, 1.22, 2.05],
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
      // TULANG pelepah terbaca: rusuk tengah lebih tebal, cokelat kehijauan
      let prev = at(0);
      for (let sg = 1; sg <= 8; sg++) { const cur = at(sg / 8); bpRibbon3D(b, m.trunkAlt ?? m.trunk, prev, cur, 0.055 * s, 0.055 * s); prev = cur; }
      // anak daun: pasangan SIMETRIS teratur sepanjang tulang, pipih mendatar
      // (w tipis vertikal, t lebar mendatar) dengan CELAH antar anak daun,
      // terpanjang di tengah pelepah, meruncing ke ujung tulang
      const pairs = 15;
      for (let sg = 2; sg <= pairs; sg++) {
        const u = sg / (pairs + 1), base = at(u);
        const ll = (0.55 * Math.sin(Math.PI * (0.10 + 0.82 * u)) + 0.05) * s;
        for (const sgn of [-1, 1])
          bpBladeBatch(b, sg % 2 ? m.mid : m.light, base, yaw + sgn * (0.96 - u * 0.34), ll, 0.03 * s, 0.20 * s, 0.020 * s, 0.105 * s, 4);
      }
    }
  });
};

// ---- painted page textures: buku absen (Darto row EMPTY) + buku bon (Darto rows repeat) ----

const bpPageTex = (key: string, title: string, rows: [string, string][], emptyRow: number) =>
  CT.paint.ctex(key, 640, 800, (g) => {
    g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 640, 800);
    g.strokeStyle = "#8a6d3b"; g.lineWidth = 10; g.strokeRect(8, 8, 624, 784);
    g.fillStyle = "#7a2e22"; g.fillRect(8, 8, 624, 92);
    g.fillStyle = "#fff7e0"; g.font = "bold 44px 'DejaVu Sans', sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(title, 320, 56);
    g.textAlign = "left";
    rows.forEach(([name, mark], i) => {
      const y = 160 + i * 78;
      if (i === emptyRow) { g.fillStyle = "#f6d9d4"; g.fillRect(28, y - 34, 584, 68); }
      g.strokeStyle = "#b8a888"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(28, y + 36); g.lineTo(612, y + 36); g.stroke();
      g.fillStyle = "#26221c"; g.font = "bold 40px 'DejaVu Sans', sans-serif";
      g.fillText(name, 44, y);
      g.font = "bold 42px 'DejaVu Sans', sans-serif";
      g.fillStyle = mark ? "#2e7d32" : "#c62828";
      g.textAlign = "right"; g.fillText(mark || "— kosong —", 596, y); g.textAlign = "left";
      if (i === emptyRow) {
        g.strokeStyle = "#c62828"; g.lineWidth = 6;
        g.beginPath(); g.ellipse(320, y, 292, 38, 0, 0, Math.PI * 2); g.stroke();
      }
    });
  });
const bpSignTex = (key: string, text: string, bg: string) =>
  CT.paint.ctex(key, 640, 160, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 640, 160);
    g.strokeStyle = "#1a1a1a"; g.lineWidth = 8; g.strokeRect(6, 6, 628, 148);
    g.fillStyle = "#fff7e0"; g.font = "bold 72px 'DejaVu Sans', sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(text, 320, 84);
  });
// small time-jump card only (JAM 3 PAGI) — NO payoff board
type BpDraw = Parameters<ReturnType<typeof CT.stage>["card"]>[0]["draw"];
const bpDrawTime = (text: string): BpDraw => (p) => {
  const g = p.g;
  g.fillStyle = "#f7efdc"; g.fillRect(0, 0, 520, 200);
  g.strokeStyle = "#1a1a1a"; g.lineWidth = 8; g.strokeRect(4, 4, 512, 192);
  g.font = "bold 64px 'DejaVu Sans', sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#1a1a1a";
  g.fillText(text, 260, 104);
};
const bpBox = (st: { add: (o: THREE.Object3D) => void }, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z); mesh.rotation.y = ry; mesh.castShadow = true; mesh.receiveShadow = true;
  st.add(mesh); return mesh;
};
// kantung sampah plastik HITAM terikat tali di puncak (seperti video kerja
// bakti, arahan pengguna 18:31 WIB): badan gembung lemas berlipatan,
// leher terpuntir, ikatan tali terang + simpul + dua ujung tali menjuntai
// — terbaca satu-satu kantung sampah terikat, bukan vas/guci.
const bpSack = (mats: { sack: THREE.Material; fold: THREE.Material; tie: THREE.Material }, s = 1) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 11), mats.sack);
  body.scale.set(1.08, 0.96, 0.94); body.position.y = 0.29; body.castShadow = true; g.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.27, 11, 9), mats.sack);
  belly.scale.set(1.05, 0.72, 0.92); belly.position.set(0.06, 0.15, 0.05); g.add(belly);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.30, 0.09, 14), mats.sack);
  base.position.y = 0.045; g.add(base);
  // lipatan plastik vertikal halus di badan gembung
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.4;
    const fold = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.42, 0.018), mats.fold);
    fold.position.set(Math.cos(a) * 0.315, 0.34, Math.sin(a) * 0.28);
    fold.rotation.z = Math.cos(a) * 0.22; fold.rotation.x = -Math.sin(a) * 0.22;
    g.add(fold);
  }
  // leher terpuntir: tumpukan cincin menyempit berputar
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.13 - i * 0.028, 0.16 - i * 0.028, 0.09, 10), mats.sack);
    ring.position.set(0.01 * i, 0.60 + i * 0.075, 0);
    ring.rotation.y = i * 0.7; ring.rotation.z = 0.08;
    g.add(ring);
  }
  // ikatan tali terang melilit leher + simpul plastik di puncak
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.032, 7, 16), mats.tie);
  tie.rotation.x = Math.PI / 2; tie.position.set(0.02, 0.76, 0); g.add(tie);
  const tie2 = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.024, 7, 16), mats.tie);
  tie2.rotation.x = Math.PI / 2; tie2.position.set(0.02, 0.715, 0); g.add(tie2);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), mats.sack);
  knot.scale.set(1, 1.3, 0.85); knot.position.set(0.04, 0.90, 0); knot.rotation.z = -0.30; g.add(knot);
  for (const sgn of [-1, 1]) { // telinga plastik simpul + ujung tali menjuntai
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.17, 8), mats.sack);
    ear.scale.set(1, 1, 0.55);
    ear.position.set(0.04 + sgn * 0.085, 0.94, 0); ear.rotation.z = sgn * -0.85; g.add(ear);
    const end = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.24, 0.014), mats.tie);
    end.position.set(0.03 + sgn * 0.11, 0.72, 0.05); end.rotation.z = sgn * 0.50; g.add(end);
  }
  g.scale.setScalar(s);
  return g;
};


const bpInit = (w: World) => {
  const st = BP.st = CT.stage(w, { light: "day" });
  // ---- TERRAIN: halaman sekolah tanah padat + rumput hijau terang ----
  const tg = new THREE.PlaneGeometry(84, 84, 160, 160);
  tg.rotateX(-Math.PI / 2);
  const pos = tg.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const cDip = new THREE.Color("#57a83e"), cCrest = new THREE.Color("#8fd95e"), cc = new THREE.Color();
  const cYard = new THREE.Color("#c2a878"), cc2 = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i) - 10;
    const h = bpH(x, z);
    pos.setY(i, h);
    cc.copy(cDip).lerp(cCrest, bpClamp01((h + 0.3) / 1.3));
    const yard = (1 - bpSmooth((Math.abs(x + 0.5) - 8.5) / 2.5)) * (1 - bpSmooth((Math.abs(z + 3.4) - 4.6) / 1.6));
    if (yard > 0) { cc2.copy(cYard); cc.lerp(cc2, yard * 0.72); }
    col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
  }
  tg.setAttribute("color", new THREE.BufferAttribute(col, 3));
  tg.computeVertexNormals();
  const terrain = new THREE.Mesh(tg, CT.mat("bp-terrain", { vertexColors: true, color: "#ffffff" }));
  terrain.position.set(0, 0, -10); terrain.receiveShadow = true;
  st.add(terrain);

  const b = CT.batch();
  const treeMats: BpTreeMats = {
    trunk: CT.mat("bp-trunk", { color: "#b0814f", emissive: "#4a3016" }), trunkDark: CT.mat("bp-trunk-dark", { color: "#8a6538", emissive: "#38240f" }),
    dark: CT.mat("bp-leaf-dark", "#2f7d2e"), mid: CT.mat("bp-leaf-mid", "#3f9e35"), light: CT.mat("bp-leaf-light", "#63c74a"),
  };
  // Pisang hijau alami segar, tidak pucat tidak neon tidak hitam
  // (koreksi pengguna 18:50 WIB; hijau rumput agak gelap hanya tomat).
  const bananaMats: BpTreeMats = {
    trunk: CT.mat("bp-banana-trunk", { color: "#6db33f", emissive: "#2e521c" }),
    trunkDark: CT.mat("bp-banana-sheath", { color: "#4f9430", emissive: "#224414", side: THREE.DoubleSide }),
    dark: CT.mat("bp-banana-dark", { color: "#357f27", emissive: "#183d10" }),
    mid: CT.mat("bp-banana-mid", { color: "#4da332", emissive: "#214a14" }),
    light: CT.mat("bp-banana-light", { color: "#6fbf3e", emissive: "#2c5a18" }),
    fruit: CT.mat("bp-banana-fruit", "#d9c84a"),
  };
  const coconutMats: BpTreeMats & { nut: THREE.Material } = {
    trunk: CT.mat("bp-coconut-trunk", { color: "#c49a68", emissive: "#5a3c1c" }),
    trunkAlt: CT.mat("bp-coconut-trunk-alt", { color: "#a87f52", emissive: "#4a3016" }),
    trunkDark: CT.mat("bp-coconut-ring", { color: "#7d5a36", emissive: "#33200e" }),
    dark: CT.mat("bp-coconut-dark", "#45963f"), mid: CT.mat("bp-coconut-mid", "#57b84a"), light: CT.mat("bp-coconut-light", "#84cc5e"),
    nut: CT.mat("bp-coconut-nut", "#c2cf52"),
  };
  const woodMat = CT.mat("bp-wood", "#8a6d3b"), woodDark = CT.mat("bp-wood-dark", "#6b4a2e");

  // ---- GEDUNG KELAS SD: dinding krem, genteng merah, teras, papan nama ----
  const school = new THREE.Group();
  const walls = new THREE.Mesh(new THREE.BoxGeometry(11.5, 3.4, 4.6), CT.mat("bp-school-wall", "#f6e8c8"));
  walls.position.y = 1.7; walls.castShadow = true; school.add(walls);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.42, 4.7), CT.mat("bp-school-trim", "#2e6b34"));
  trim.position.y = 0.24; school.add(trim);
  const roofMat = CT.mat("bp-roof", "#b03a2a");
  for (const sgn of [-1, 1]) {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.16, 3.6), roofMat);
    roof.position.set(0, 4.28, sgn * 1.45); roof.rotation.x = sgn * 0.60; roof.castShadow = true; school.add(roof);
    for (let i = -10; i <= 10; i++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 3.6), CT.mat("bp-roof-rib", "#8e2f22"));
      rib.position.set(i * 0.58, 4.35, sgn * 1.45); rib.rotation.x = sgn * 0.60; school.add(rib);
    }
  }
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 12.6, 8), CT.mat("bp-ridge", "#8e2f22"));
  ridge.rotation.z = Math.PI / 2; ridge.position.y = 5.18; school.add(ridge);
  // teras kelas (anak berteduh saat hujan) + tiang teras
  bpBox(school, CT.mat("bp-terrace", "#b9b4a8"), 11.5, 0.16, 1.7, 0, 0.08, 3.05);
  for (const px of [-5.2, -2.6, 0, 2.6, 5.2]) bpBox(school, woodMat, 0.16, 2.9, 0.16, px, 1.55, 3.75);
  const porchRoof = bpBox(school, roofMat, 12.0, 0.12, 2.1, 0, 3.08, 3.15); porchRoof.rotation.x = 0.20;
  const winMat = new THREE.MeshBasicMaterial({ color: "#bfe3f2" });
  for (const wx of [-4.4, -2.2, 2.2, 4.4]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.25, 0.08), winMat);
    win.position.set(wx, 2.05, 2.34); school.add(win);
    bpBox(school, woodDark, 1.35, 0.09, 0.10, wx, 2.72, 2.36);
    bpBox(school, woodDark, 0.09, 1.35, 0.10, wx, 2.05, 2.36);
  }
  for (const dx of [-3.3, 0, 3.3]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.25, 0.09), CT.mat("bp-door", "#2e6b34"));
    door.position.set(dx, 1.16, 2.34); school.add(door);
  }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.95),
    new THREE.MeshBasicMaterial({ map: bpSignTex("bp-sign-sd", "SD NEGERI 1", "#2e6b34") }));
  sign.position.set(0, 2.98, 4.28); school.add(sign);
  bpBox(school, woodDark, 4.8, 1.1, 0.07, 0, 2.98, 4.22);
  school.position.set(-1.5, 0, -11.2);
  st.add(school);

  // ---- TIANG BENDERA + bendera merah putih ----
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 6.4, 10), CT.mat("bp-pole", "#d7dde3"));
  pole.position.set(-7.2, 3.2, -5.2); pole.castShadow = true; st.add(pole);
  bpBox(st, CT.mat("bp-flagbase", "#b9b4a8"), 0.9, 0.35, 0.9, -7.2, 0.17, -5.2);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.85, 8, 4),
    new THREE.MeshBasicMaterial({ map: bpSignTex("bp-flag", "", "#e5484d"), side: THREE.DoubleSide }));
  // bendera dua warna: gambar ulang lewat kartu tekstur sederhana
  flag.material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: CT.paint.ctex("bp-flag-tex", 256, 160, (g) => {
    g.fillStyle = "#e5484d"; g.fillRect(0, 0, 256, 80);
    g.fillStyle = "#ffffff"; g.fillRect(0, 80, 256, 80);
  }) });
  flag.position.set(-6.5, 5.85, -5.2); st.add(flag); BP.flag = flag;

  // ---- POHON: rindang peneduh (daun gugur), kelapa model still 14, pisang ----
  // semua batang di tanah bebas, jauh dari tapak atap sekolah (x -7.25..4.25, z -13.5..-8.9)
  bpTree(b, treeMats, 5.9, -6.9, 7.2, 31);          // pohon rindang timur halaman
  bpTree(b, treeMats, -11.5, -5.5, 6.4, 33);
  bpTree(b, treeMats, 11.8, -11.5, 7.6, 35);
  bpTree(b, treeMats, -14.5, -12.5, 8.2, 37);
  bpCoconut(b, coconutMats, -8.2, -6.2, 5.2, 61);   // kelapa model still 14, barat sekolah
  bpBanana(b, bananaMats, 9.2, -8.6, 5.0, 41);      // pisang timur, luar tapak atap
  bpBush(b, treeMats, -8.6, -3.2, 1.1, 51);
  bpBush(b, treeMats, 7.0, -8.9, 1.2, 53);
  // daun gugur berserakan di bawah pohon rindang + halaman
  const leafMats = [CT.mat("bp-fall-a", "#c98a3a"), CT.mat("bp-fall-b", "#a86a2a"), CT.mat("bp-fall-c", "#d9a84a")];
  for (let i = 0; i < 90; i++) {
    const lx = 5.9 + (bpRand(i * 13 + 1) - 0.5) * 6.5, lz = -6.9 + (bpRand(i * 7 + 2) - 0.5) * 5.0;
    const lf = new THREE.Mesh(new THREE.CircleGeometry(0.11 + bpRand(i * 3) * 0.07, 7), leafMats[i % 3]);
    lf.rotation.x = -Math.PI / 2; lf.rotation.z = bpRand(i * 5) * 6.28;
    lf.scale.set(1.5, 0.8, 1); lf.position.set(lx, 0.025 + (i % 5) * 0.004, lz);
    lf.receiveShadow = true; st.add(lf);
  }

  // ---- PAGAR + GERBANG sekolah (selatan) ----
  const fenceMat = CT.mat("bp-fence", "#2e6b34");
  const postGeo = new THREE.CylinderGeometry(0.035, 0.04, 1.25, 6);
  const fenceRun = (x0: number, x1: number, z: number, gateAt: number) => {
    for (let x = x0; x <= x1; x += 0.6) {
      if (Math.abs(x - gateAt) < 0.95) continue;
      b.add(postGeo, fenceMat, bpMat4(x, 0.62, z, 1, 1, 1, 0));
    }
    for (const [a, c] of [[x0, gateAt - 1.0], [gateAt + 1.0, x1]] as [number, number][]) {
      if (c - a < 0.3) continue;
      CT.box(b, fenceMat, [a, 0.55, z - 0.03], [c, 0.62, z + 0.03]);
      CT.box(b, fenceMat, [a, 1.08, z - 0.03], [c, 1.15, z + 0.03]);
    }
    for (const sgn of [-1, 1]) b.add(new THREE.CylinderGeometry(0.09, 0.09, 1.7, 8), CT.mat("bp-gatepost", "#b9b4a8"),
      bpMat4(gateAt + sgn * 1.05, 0.85, z, 1, 1, 1, 0));
  };
  fenceRun(-9.5, 9.5, 0.9, -1.5);

  // ---- KEBUN SEKOLAH (timur): bedengan TANAMAN TOMAT berajir (arahan
  // pengguna 18:32 WIB, acuan referensi/tomat.txt + tomat.webp 18:36 WIB:
  // kartun 2.5D garis luar hitam, batang hijau rumput agak gelap merambat tiang
  // kayu, daun lebar bergerigi hijau rumput agak gelap (koreksi pengguna
  // 18:50 WIB: jangan hijau pucat) shading sederhana, 5 tomat
  // merah mengilap + 2 tomat hijau muda per tanaman, bunga kuning kecil,
  // bedengan tanah cokelat, warna cerah tidak neon, tidak menembus.
  const soilMat = CT.mat("bp-soil", "#5d4030"), soilDark = CT.mat("bp-soil-dark", "#453023");
  const tomatoStem = CT.mat("bp-tomato-stem", { color: "#3d7f28", emissive: "#17330e" });
  const tomatoLeaf = new THREE.MeshBasicMaterial({ color: "#357f2a", side: THREE.DoubleSide });
  const tomatoLeaf2 = new THREE.MeshBasicMaterial({ color: "#2a6b24", side: THREE.DoubleSide });
  const tomatoRed = CT.mat("bp-tomato-red", { color: "#e8483a", emissive: "#6e1a12" });
  const tomatoGreen = CT.mat("bp-tomato-green", { color: "#b5d99a", emissive: "#4e6b34" });
  const tomatoFlower = new THREE.MeshBasicMaterial({ color: "#f2c93a", side: THREE.DoubleSide });
  const tomatoShine = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.65 });
  const leafletGeo = bpLeafletShape(0.21, 0.12);
  const leafletGeoSm = bpLeafletShape(0.16, 0.09);
  const bpTomato = (px: number, pz: number, seed: number) => {
    const g = new THREE.Group();
    const baseY = 0.28;
    // ajir bambu tegak + palang kecil
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.048, 1.60, 9), woodMat);
    stake.position.set(0.07, baseY + 0.72, -0.05); stake.castShadow = true; g.add(stake);
    for (const ry of [0.55, 1.05, 1.42]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.010, 5, 10), woodDark);
      ring.rotation.x = Math.PI / 2; ring.position.set(0.07, baseY + ry, -0.05); g.add(ring);
    }
    // batang utama beruas agak zigzag merambat ajir
    const stemPts: [number, number, number][] = [
      [0, baseY, 0], [0.05, baseY + 0.38, 0.02], [-0.02, baseY + 0.72, -0.01],
      [0.05, baseY + 1.05, 0.01], [0.02, baseY + 1.34, 0],
    ];
    for (let s = 0; s < 4; s++) bpBoxSeg(g, tomatoStem, stemPts[s], stemPts[s + 1], 0.058, 0.058);
    // tali ikat batang ke ajir
    for (const ty of [0.68, 1.02]) {
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.013, 5, 12), CT.mat("bp-tomato-tie", "#c2a878"));
      tie.rotation.x = Math.PI / 2; tie.position.set(0.035, baseY + ty, -0.02); g.add(tie);
    }
    // cabang berdaun majemuk: tulang daun + anak daun bergerigi berpasangan
    for (let br = 0; br < 5; br++) {
      const by = baseY + 0.42 + br * 0.22;
      const yaw = seed + br * 2.35;
      const dirx = Math.cos(yaw), dirz = Math.sin(yaw);
      const tip: [number, number, number] = [dirx * 0.54, by + 0.14, dirz * 0.54];
      bpBoxSeg(g, tomatoStem, [0.02, by, 0], tip, 0.034, 0.034);
      for (let lf = 0; lf < 6; lf++) {
        const u = 0.25 + lf * 0.15;
        const cx = dirx * 0.54 * u, cy = by + 0.14 * u, cz = dirz * 0.54 * u;
        for (const sgn of [-1, 1]) {
          if (lf === 5 && sgn < 0) continue;
          const leaf = new THREE.Mesh(lf % 2 ? leafletGeoSm : leafletGeo, lf % 2 ? tomatoLeaf2 : tomatoLeaf);
          leaf.position.set(cx, cy + 0.02, cz);
          leaf.rotation.set(-0.55, -yaw + sgn * 0.85, sgn * 0.35);
          g.add(leaf);
        }
      }
      // bunga kuning kecil di ujung cabang tertentu
      if (br === 1 || br === 3) for (let p = 0; p < 5; p++) {
        const petal = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.07, 5), tomatoFlower);
        const pa = (p / 5) * Math.PI * 2;
        petal.position.set(tip[0] + Math.cos(pa) * 0.035, tip[1] + 0.03, tip[2] + Math.sin(pa) * 0.035);
        petal.rotation.set(Math.sin(pa) * 1.1, 0, -Math.cos(pa) * 1.1);
        g.add(petal);
      }
    }
    // buah sesuai acuan: 5 tomat merah mengilap + 2 tomat hijau muda per
    // tanaman, bulat besar menggantung tangkai melengkung, kelopak bintang
    // hijau di puncak, highlight putih halus — terbaca satu-satu
    const fruits: [number, number, number, number, THREE.Material][] = [
      [-0.34, baseY + 0.62, 0.20, 0.125, tomatoRed],
      [0.30, baseY + 0.98, 0.16, 0.115, tomatoRed],
      [0.42, baseY + 0.74, -0.10, 0.095, tomatoRed],
      [0.24, baseY + 0.40, 0.24, 0.105, tomatoRed],
      [-0.26, baseY + 1.08, -0.14, 0.090, tomatoRed],
      [-0.38, baseY + 0.96, 0.08, 0.075, tomatoGreen],
      [0.38, baseY + 1.22, 0.10, 0.070, tomatoGreen],
    ];
    for (const [fx0, fy, fz0, fr, fmat] of fruits) {
      const rot = seed * 0.9;
      const fx = fx0 * Math.cos(rot) - fz0 * Math.sin(rot);
      const fz = fx0 * Math.sin(rot) + fz0 * Math.cos(rot);
      // tangkai melengkung dari batang utama ke puncak buah
      const mid: [number, number, number] = [fx * 0.55, fy + fr + 0.20, fz * 0.55];
      bpBoxSeg(g, tomatoStem, [0.02, fy + fr + 0.24, 0], mid, 0.028, 0.028);
      bpBoxSeg(g, tomatoStem, mid, [fx, fy + fr * 0.92, fz], 0.026, 0.026);
      const fruit = new THREE.Mesh(new THREE.SphereGeometry(fr, 16, 13), fmat);
      fruit.scale.set(1, 0.94, 1); fruit.position.set(fx, fy, fz); fruit.castShadow = true; g.add(fruit);
      // highlight mengilap
      const shine = new THREE.Mesh(new THREE.SphereGeometry(fr * 0.20, 9, 7), tomatoShine);
      shine.scale.set(1, 0.72, 0.35);
      shine.position.set(fx + fr * 0.42, fy + fr * 0.48, fz + fr * 0.78);
      g.add(shine);
      // kelopak bintang hijau di puncak buah
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2 + seed;
        const sepal = new THREE.Mesh(bpLeafletShape(fr * 1.15, fr * 0.5), tomatoLeaf2);
        sepal.position.set(fx + Math.cos(pa) * fr * 0.42, fy + fr * 0.90, fz + Math.sin(pa) * fr * 0.42);
        sepal.rotation.set(-Math.PI / 2 + Math.sin(pa) * 0.5, 0, -pa);
        g.add(sepal);
      }
    }
    g.scale.setScalar(0.68);
    g.position.set(px, 0.09, pz);
    st.add(g);
  };
  for (let r = 0; r < 3; r++) {
    bpBox(st, soilMat, 2.6, 0.28, 0.85, 8.1, 0.14, -2.0 - r * 1.25);
    for (let i = 0; i < 5; i++)
      bpTomato(7.15 + i * 0.48, -2.0 - r * 1.25, r * 1.9 + i * 0.83);
  }

  // ---- 20 LUBANG BIOPORI: mulut lubang + bibir tanah + daun di dalam + tutup ----
  const holeDark = CT.mat("bp-hole-dark", "#241a12"), rimMat = CT.mat("bp-hole-rim", "#8a6a44");
  const holeAt = (hx: number, hz: number, filled: boolean, lid: boolean) => {
    const g = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.05, 8, 20), rimMat);
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.04; rim.castShadow = true; g.add(rim);
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.26, 20), holeDark);
    mouth.rotation.x = -Math.PI / 2; mouth.position.y = 0.035; g.add(mouth);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.34, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: "#3a2a1c", side: THREE.BackSide }));
    wall.position.y = -0.13; g.add(wall);
    if (filled) for (let i = 0; i < 7; i++) {
      const lf = new THREE.Mesh(new THREE.CircleGeometry(0.10 + bpRand(i * 7 + hx) * 0.05, 7), leafMats[i % 3]);
      lf.rotation.x = -Math.PI / 2 + (bpRand(i * 3 + hz) - 0.5) * 0.7;
      lf.rotation.z = bpRand(i * 11) * 6.28; lf.scale.set(1.5, 0.8, 1);
      lf.position.set((bpRand(i * 13 + 1) - 0.5) * 0.34, 0.06 + i * 0.012, (bpRand(i * 17 + 2) - 0.5) * 0.34);
      g.add(lf);
    }
    if (lid) { // tutup lubang di samping mulut, tidak menutupi lubang
      const cover = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.07, 18), CT.mat("bp-lid", "#b9b4a8"));
      cover.position.set(0.62, 0.035, 0.30); cover.castShadow = true; g.add(cover);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 9, 7), woodDark);
      knob.position.set(0.62, 0.11, 0.30); g.add(knob);
    }
    g.position.set(hx, 0, hz);
    st.add(g);
    return g;
  };
  let holeIdx = 0;
  for (const hz of [-5.6, -4.3, -3.0, -1.7])
    for (const hx of [-3.6, -1.8, 0, 1.8, 3.6]) {
      holeAt(hx, hz, holeIdx % 3 !== 2, holeIdx % 4 === 1);
      holeIdx++;
    }
  // lubang mampet pembanding (beat 7): kosong, air keruh di mulutnya
  const clog = new THREE.Group();
  const clogRim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.05, 8, 20), rimMat);
  clogRim.rotation.x = Math.PI / 2; clogRim.position.y = 0.04; clog.add(clogRim);
  const clogWater = new THREE.Mesh(new THREE.CircleGeometry(0.25, 20),
    new THREE.MeshBasicMaterial({ color: "#7a5a34", transparent: true, opacity: 0.95 }));
  clogWater.rotation.x = -Math.PI / 2; clogWater.position.y = 0.055; clog.add(clogWater);
  clog.position.set(2.7, 0, -1.05); clog.visible = false; st.add(clog); BP.clogHole = clog;

  // ---- X-RAY BAWAH PERMUKAAN TANAH (panel 7, arahan pengguna 18:29 WIB):
  // kamera di bawah permukaan tanah melihat potongan lubang biopori hero —
  // dinding tanah terpotong bersih berlapis terang, lubang vertikal berisi
  // daun gugur berlapis, akar bercabang menjalar, cacing tanah, air
  // meresap menyebar ke tanah sekitar, kompos di dasar. Permukaan tanah +
  // mulut lubang + kaki karakter di atas tetap terbaca konteks. Mengganti
  // potongan tanah gelap lama. Tanpa label diagram (aturan tetap).
  const cut = new THREE.Group();
  const strata: [number, number, string, string][] = [
    [0.00, -0.38, "#8a5f36", "#3d2812"], [-0.38, -0.88, "#a4743f", "#4a3016"],
    [-0.88, -1.38, "#8f6538", "#3d2812"], [-1.38, -2.36, "#75502e", "#33200e"],
  ];
  for (const [y0, y1, c, e] of strata) {
    const layer = new THREE.Mesh(new THREE.BoxGeometry(1.9, y0 - y1, 0.55),
      new THREE.MeshBasicMaterial({ color: c })); void e;
    layer.position.set(0, (y0 + y1) / 2, 0); cut.add(layer);
  }
  // bintik tanah + kerikil kecil di muka potongan agar tanah terbaca hidup
  const pebbleMats = [CT.mat("bp-xray-peb-a", "#c9b18a"), CT.mat("bp-xray-peb-b", "#6b4a2e"), CT.mat("bp-xray-peb-c", "#e0cda3")];
  for (let i = 0; i < 46; i++) {
    const px = (bpRand(i * 13 + 4) - 0.5) * 1.78;
    if (Math.abs(px) < 0.30) continue;
    const peb = new THREE.Mesh(new THREE.SphereGeometry(0.018 + bpRand(i * 7) * 0.026, 7, 6), pebbleMats[i % 3]);
    peb.scale.set(1.4, 0.8, 0.5);
    peb.position.set(px, -0.12 - bpRand(i * 17 + 2) * 1.72, 0.285);
    cut.add(peb);
  }
  // tepi potongan bersih (bingkai pucat tipis di muka X-ray)
  const edgeMat = CT.mat("bp-xray-edge", { color: "#e8dcc0", emissive: "#6b5a38" });
  for (const sgn of [-1, 1]) bpBox(cut, edgeMat, 0.045, 2.36, 0.04, sgn * 0.93, -1.18, 0.29);
  bpBox(cut, edgeMat, 1.9, 0.045, 0.04, 0, -2.345, 0.29);
  // lubang vertikal: dinding dalam gelap hangat, mulut sejajar lubang hero
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 1.90, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: "#2a1c10", side: THREE.BackSide }));
  shaft.position.set(0, -0.93, 0.14); cut.add(shaft);
  const shaftBack = new THREE.Mesh(new THREE.PlaneGeometry(0.43, 1.90),
    new THREE.MeshBasicMaterial({ color: "#33241a" }));
  shaftBack.position.set(0, -0.93, -0.06); cut.add(shaftBack);
  // daun gugur BERLAPIS di dalam lubang: bentuk daun runcing bertangkai
  const bpLeafShape = (len: number, wid: number) => {
    const s = new THREE.Shape();
    s.moveTo(-len / 2, 0);
    s.quadraticCurveTo(-len * 0.1, wid / 2, len / 2, 0);
    s.quadraticCurveTo(-len * 0.1, -wid / 2, -len / 2, 0);
    return new THREE.ShapeGeometry(s, 10);
  };
  const xrayLeafMats = ["#e8bc5a", "#d9a84a", "#c98a3a", "#b5772e"].map((c) =>
    new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
  for (let i = 0; i < 12; i++) {
    const ly = -0.20 - i * 0.105;
    const lf = new THREE.Mesh(bpLeafShape(0.34 - (i % 3) * 0.04, 0.15), xrayLeafMats[i % 4]);
    lf.position.set((i % 2 ? 1 : -1) * (0.03 + (i % 3) * 0.035), ly, 0.34 + (i % 2) * 0.015);
    lf.rotation.z = (i % 2 ? -1 : 1) * (0.18 + (i % 4) * 0.14);
    cut.add(lf);
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.014, 0.014), xrayLeafMats[(i + 2) % 4]);
    stem.position.set(lf.position.x - Math.cos(lf.rotation.z) * 0.19, ly - Math.sin(lf.rotation.z) * 0.19, 0.34);
    stem.rotation.z = lf.rotation.z; cut.add(stem);
  }
  // kompos matang di dasar lubang + bintik remah
  const compostBase = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.19, 0.52, 16),
    new THREE.MeshBasicMaterial({ color: "#4a3220" }));
  compostBase.position.set(0, -1.63, 0.14); cut.add(compostBase);
  for (let i = 0; i < 16; i++) {
    const crumb = new THREE.Mesh(new THREE.SphereGeometry(0.016 + bpRand(i * 5) * 0.014, 6, 5), pebbleMats[i % 3]);
    crumb.position.set((bpRand(i * 11) - 0.5) * 0.30, -1.42 - bpRand(i * 7) * 0.42, 0.33);
    cut.add(crumb);
  }
  // akar bercabang menjalar dari tanah sekitar menuju lubang
  const rootMat = CT.mat("bp-xray-root", { color: "#e8d5a8", emissive: "#6b5a38" });
  const rootMat2 = CT.mat("bp-xray-root2", { color: "#cbb27f", emissive: "#54452a" });
  for (const sgn of [-1, 1]) for (let r = 0; r < 3; r++) {
    const yTop = -0.18 - r * 0.42, yEnd = yTop - 0.52;
    const pts: [number, number, number][] = [
      [sgn * 0.88, yTop, 0.30], [sgn * 0.62, yTop - 0.20, 0.31],
      [sgn * 0.42, yTop - 0.38, 0.32], [sgn * 0.24, yEnd, 0.33],
    ];
    for (let s = 0; s < 3; s++) bpBoxSeg(cut, r % 2 ? rootMat2 : rootMat, pts[s], pts[s + 1], 0.026 - s * 0.006, 0.022);
    bpBoxSeg(cut, rootMat2, pts[1], [sgn * 0.55, yTop - 0.48, 0.31], 0.020, 0.018);
    bpBoxSeg(cut, rootMat2, pts[2], [sgn * 0.36, yTop - 0.66, 0.32], 0.016, 0.016);
  }
  // cacing tanah beruas di dalam tanah kiri + kanan lubang
  BP.xrayWorms = [];
  const wormMats = [CT.mat("bp-xray-worm-a", { color: "#d98a7a", emissive: "#5e2f26" }),
    CT.mat("bp-xray-worm-b", { color: "#c97a68", emissive: "#4e261e" })];
  for (const [wx, wy, wdir] of [[-0.60, -0.98, 1], [0.58, -1.48, -1]] as [number, number, number][]) {
    const worm = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const seg = new THREE.Mesh(new THREE.SphereGeometry(0.042 - Math.abs(i - 4) * 0.004, 8, 7), wormMats[i % 2]);
      seg.scale.set(1.25, 0.9, 0.7);
      seg.position.set(wdir * (i - 4) * 0.062, Math.sin(i * 1.15) * 0.045, 0);
      worm.add(seg);
    }
    worm.position.set(wx, wy, 0.33);
    cut.add(worm); BP.xrayWorms.push(worm);
  }
  // air meresap: garis aliran melengkung + tetes menyebar dari lubang
  const waterMat = new THREE.MeshBasicMaterial({ color: "#6fc3e8", transparent: true, opacity: 0.85 });
  for (const sgn of [-1, 1]) for (let r = 0; r < 3; r++) {
    const y0 = -0.55 - r * 0.42;
    const pts: [number, number, number][] = [
      [sgn * 0.23, y0, 0.32], [sgn * 0.45, y0 - 0.10, 0.32],
      [sgn * 0.66, y0 - 0.26, 0.32], [sgn * 0.82, y0 - 0.48, 0.32],
    ];
    for (let s = 0; s < 3; s++) bpBoxSeg(cut, waterMat, pts[s], pts[s + 1], 0.020, 0.016);
  }
  BP.xrayDrops = [];
  const dropMat = new THREE.MeshBasicMaterial({ color: "#8fd4f2", transparent: true, opacity: 0.9 });
  for (let i = 0; i < 18; i++) {
    const dir = i % 2 ? 1 : -1;
    const dx = dir * (0.34 + bpRand(i * 13) * 0.44), dy = -0.45 - bpRand(i * 17) * 1.30;
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.030 + bpRand(i * 7) * 0.018, 8, 7), dropMat);
    drop.scale.set(0.8, 1.35, 0.55);
    drop.position.set(dx, dy, 0.34);
    cut.add(drop);
    BP.xrayDrops.push({ m: drop, x: dx, y: dy, dir, phase: bpRand(i * 19) });
  }
  // permukaan tanah di atas potongan: strip rumput + mulut lubang + daun
  const grassStrip = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.09, 0.62),
    CT.mat("bp-xray-grass", { color: "#57a83a", emissive: "#2c521c" }));
  grassStrip.position.set(0, 0.045, 0.14); cut.add(grassStrip);
  const cutRim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.055, 8, 20), rimMat);
  cutRim.rotation.x = Math.PI / 2; cutRim.position.set(0, 0.10, 0.14); cut.add(cutRim);
  const cutMouth = new THREE.Mesh(new THREE.CircleGeometry(0.25, 20), holeDark);
  cutMouth.rotation.x = -Math.PI / 2; cutMouth.position.set(0, 0.095, 0.14); cut.add(cutMouth);
  for (const gx of [-0.78, -0.52, 0.52, 0.78]) {
    const tuft = new THREE.Group(); cut.add(tuft);
    for (let k = 0; k < 5; k++)
      bpBladeGroup(tuft, treeMats.light, [gx, 0.09, 0.14], k * 1.26 + gx, 0.20, 0.16, 0.10, 0.045);
  }
  for (let i = 0; i < 5; i++) {
    const lf = new THREE.Mesh(bpLeafShape(0.24, 0.11), xrayLeafMats[i % 4]);
    lf.rotation.x = -Math.PI / 2; lf.rotation.z = bpRand(i * 9) * 6.28;
    lf.position.set((i % 2 ? 1 : -1) * (0.45 + i * 0.09), 0.10, 0.14 + (bpRand(i * 5) - 0.5) * 0.3);
    cut.add(lf);
  }
  cut.position.set(0, 0, -2.72); cut.visible = false;
  st.add(cut); BP.cutaway = cut;

  // ---- GENANGAN BECEK + garis aliran masuk lubang ----
  BP.puddles = [];
  const puddleMat = new THREE.MeshBasicMaterial({ color: "#8a6a3e", transparent: true, opacity: 0.88, depthWrite: false });
  for (const [px, pz, pr] of [[-2.3, -2.2, 1.25], [2.6, -4.9, 1.05], [-4.3, -4.2, 0.95], [0.9, -6.3, 0.85]] as [number, number, number][]) {
    const pd = new THREE.Mesh(new THREE.CircleGeometry(pr, 22), puddleMat);
    pd.rotation.x = -Math.PI / 2; pd.scale.set(1.35, 0.8, 1);
    pd.position.set(px, 0.03, pz); pd.renderOrder = 2; st.add(pd); BP.puddles.push(pd);
  }
  BP.glints = [];
  const glintMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.8, depthWrite: false });
  for (let i = 0; i < 10; i++) {
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.05), glintMat);
    gl.rotation.x = -Math.PI / 2;
    gl.position.set(-3.4 + i * 0.75, 0.045, -2.2 + (bpRand(i * 7) - 0.5) * 2.6);
    gl.renderOrder = 3; st.add(gl); BP.glints.push(gl);
  }
  BP.flowLines = [];
  const flowMat = new THREE.MeshBasicMaterial({ color: "#dff8ff", transparent: true, opacity: 0.85, depthWrite: false });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.035), flowMat);
    fl.rotation.x = -Math.PI / 2; fl.rotation.z = -a;
    fl.position.set(Math.cos(a) * 1.1, 0.05, -3.0 + Math.sin(a) * 1.1);
    fl.renderOrder = 3; fl.visible = false; st.add(fl); BP.flowLines.push(fl);
  }

  // ---- BOR TANAH (auger): gagang T + batang + mata spiral ----
  const bor = new THREE.Group();
  const borShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.55, 9), CT.mat("bp-bor-steel", "#5a646e"));
  borShaft.position.y = -0.55; borShaft.castShadow = true; bor.add(borShaft);
  const borHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 9), woodMat);
  borHandle.rotation.z = Math.PI / 2; borHandle.position.y = 0.26; bor.add(borHandle);
  for (const sgn of [-1, 1]) {
    const grip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 9, 7), woodDark);
    grip.position.set(sgn * 0.48, 0.26, 0); bor.add(grip);
  }
  for (let i = 0; i < 5; i++) {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.20 - i * 0.018, 0.20 - i * 0.018, 0.035, 14),
      CT.mat("bp-bor-blade", "#7d8894"));
    disc.position.y = -0.95 - i * 0.16; disc.rotation.z = 0.30; disc.castShadow = true; bor.add(disc);
  }
  const borTip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.26, 9), CT.mat("bp-bor-steel", "#5a646e"));
  borTip.rotation.x = Math.PI; borTip.position.y = -1.85; bor.add(borTip);
  bor.visible = false; st.add(bor); BP.bor = bor;
  const lump = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), soilDark);
  lump.scale.set(1.15, 0.8, 1); lump.castShadow = true; lump.visible = false; st.add(lump); BP.soilLump = lump;

  // ---- GEROBAK DORONG DAUN (arahan pengguna 18:31 WIB): bak terbuka
  // berisi daun gugur, SATU roda depan berjeruji + garpu, dua kaki
  // penyangga, dua pegangan dorong kayu — terbaca gerobak dorong
  // sungguhan. Lokal: +x depan (roda), -x pegangan. Diputar agar
  // pegangan menghadap Pak Darto saat reveal mengambil daun.
  const barrow = new THREE.Group();
  const trayMat = CT.mat("bp-barrow", { color: "#3a7a4e", emissive: "#17301e" });
  const trayInMat = CT.mat("bp-barrow-in", { color: "#2e6340", emissive: "#122a1a" });
  const frameMat = CT.mat("bp-barrow-frame", "#5a646e");
  // bak terbuka: lantai + dinding miring keluar + bibir atas
  bpBox(barrow, trayInMat, 1.28, 0.07, 0.80, 0, 0.52, 0);
  for (const sgn of [-1, 1]) {
    const side = bpBox(barrow, trayMat, 1.34, 0.40, 0.05, 0, 0.72, sgn * 0.43);
    side.rotation.x = sgn * -0.22;
    bpBox(barrow, frameMat, 1.44, 0.05, 0.07, 0, 0.93, sgn * 0.475);
  }
  const frontWall = bpBox(barrow, trayMat, 0.05, 0.42, 0.86, 0.66, 0.72, 0);
  frontWall.rotation.z = -0.28;
  const backWall = bpBox(barrow, trayMat, 0.05, 0.42, 0.86, -0.66, 0.72, 0);
  backWall.rotation.z = 0.20;
  bpBox(barrow, frameMat, 0.07, 0.05, 0.98, 0.72, 0.93, 0);
  bpBox(barrow, frameMat, 0.07, 0.05, 0.98, -0.70, 0.93, 0);
  // daun gugur menggunduk di dalam bak, tidak menembus dinding
  const moundMats = [CT.mat("bp-barrow-leaf-a", "#c98a3a"), CT.mat("bp-barrow-leaf-b", "#d9a84a"), CT.mat("bp-barrow-leaf-c", "#a86a2a")];
  for (let i = 0; i < 7; i++) {
    const mound = new THREE.Mesh(new THREE.SphereGeometry(0.24, 9, 7), moundMats[i % 3]);
    mound.scale.set(1.25, 0.5, 1);
    mound.position.set(-0.45 + (i % 4) * 0.30, 0.86 + Math.floor(i / 4) * 0.07, (i % 2 ? 0.16 : -0.16));
    mound.castShadow = true; barrow.add(mound);
  }
  for (let i = 0; i < 16; i++) {
    const lf = new THREE.Mesh(new THREE.CircleGeometry(0.11 + bpRand(i * 3) * 0.05, 7), leafMats[i % 3]);
    lf.rotation.x = -Math.PI / 2 + (bpRand(i * 7) - 0.5) * 0.8; lf.scale.set(1.5, 0.8, 1);
    lf.position.set((bpRand(i * 13) - 0.5) * 1.05, 0.97 + (i % 4) * 0.03, (bpRand(i * 17) - 0.5) * 0.58);
    barrow.add(lf);
  }
  // rangka bawah + garpu roda depan
  for (const sgn of [-1, 1]) {
    bpBox(barrow, frameMat, 1.55, 0.06, 0.06, -0.05, 0.46, sgn * 0.30);
    bpBoxSeg(barrow, frameMat, [0.55, 0.48, sgn * 0.30], [0.86, 0.28, sgn * 0.10], 0.05, 0.05);
    // kaki penyangga belakang + telapak
    bpBoxSeg(barrow, frameMat, [-0.48, 0.48, sgn * 0.30], [-0.56, 0.03, sgn * 0.34], 0.055, 0.055);
    bpBox(barrow, frameMat, 0.20, 0.04, 0.12, -0.56, 0.02, sgn * 0.34);
    // pegangan dorong: rel rangka memanjang ke belakang naik + gagang kayu
    bpBoxSeg(barrow, frameMat, [-0.55, 0.48, sgn * 0.30], [-1.02, 0.66, sgn * 0.30], 0.05, 0.05);
    bpBoxSeg(barrow, woodMat, [-1.02, 0.66, sgn * 0.30], [-1.30, 0.75, sgn * 0.30], 0.075, 0.075);
  }
  // satu roda depan: ban + hub + jeruji, menyentuh tanah
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.06, 9, 22), CT.mat("bp-wheel", "#333a42"));
  wheel.position.set(0.86, 0.27, 0); wheel.castShadow = true; barrow.add(wheel);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.20, 10), frameMat);
  hub.rotation.x = Math.PI / 2; hub.position.set(0.86, 0.27, 0); barrow.add(hub);
  for (let i = 0; i < 3; i++) {
    const spoke = bpBox(barrow, frameMat, 0.50, 0.035, 0.035, 0.86, 0.27, 0);
    spoke.rotation.z = i * Math.PI / 3;
  }
  barrow.position.set(-2.35, 0, -3.55); barrow.rotation.y = 3.0;
  st.add(barrow);
  const leafHand = new THREE.Group();
  const handMats = ["#d9a84a", "#c98a3a", "#e8bc5a"].map((c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
  for (let i = 0; i < 9; i++) {
    const lf = new THREE.Mesh(new THREE.CircleGeometry(0.13, 7), handMats[i % 3]);
    lf.scale.set(1.5, 0.8, 1); lf.rotation.set(bpRand(i * 3) * 3, bpRand(i * 5) * 3, bpRand(i * 7) * 3);
    lf.position.set((bpRand(i * 11) - 0.5) * 0.34, (bpRand(i * 13) - 0.5) * 0.26, (bpRand(i * 17) - 0.5) * 0.3);
    leafHand.add(lf);
  }
  leafHand.visible = false; st.add(leafHand); BP.leafHand = leafHand;

  // ---- EMBER KOMPOS + karung kompos berjejer (payoff) ----
  const bucket = new THREE.Group();
  const bucketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.52, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: "#2a6db0", side: THREE.DoubleSide }));
  bucketBody.position.y = 0.26; bucketBody.castShadow = true; bucket.add(bucketBody);
  const bucketBase = new THREE.Mesh(new THREE.CircleGeometry(0.26, 16), CT.mat("bp-bucket-base", "#1e4a78"));
  bucketBase.rotation.x = -Math.PI / 2; bucketBase.position.y = 0.02; bucket.add(bucketBase);
  const compostTop = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), CT.mat("bp-compost", "#2e2118"));
  compostTop.scale.set(1, 0.42, 1); compostTop.position.y = 0.54; bucket.add(compostTop);
  const bucketHandle = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.028, 6, 20, Math.PI), CT.mat("bp-bucket-handle", "#5a646e"));
  bucketHandle.position.y = 0.52; bucket.add(bucketHandle);
  bucket.position.set(6.55, 0, -3.1); bucket.visible = false; st.add(bucket); BP.bucket = bucket;
  const sackMats = {
    sack: CT.mat("bp-sack-black", { color: "#23262b", emissive: "#0c0d10" }),
    fold: CT.mat("bp-sack-fold", { color: "#3a3f47", emissive: "#14161a" }),
    tie: CT.mat("bp-sack-tie", { color: "#f2d06b", emissive: "#6b5416" }),
  };
  const sacks = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const sk = bpSack(sackMats, 1.05);
    sk.position.set(6.15 + (i % 3) * 0.78, 0, -4.55 + Math.floor(i / 3) * 0.85);
    sk.rotation.y = bpRand(i * 7) * 1.2;
    sacks.add(sk);
  }
  sacks.visible = false; st.add(sacks); BP.sacks = sacks;

  // ---- HALAMAN TETANGGA (twist, timur): rumah kecil + lubang plastik dicor ----
  const tHouse = new THREE.Group();
  const tWalls = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.6, 3.6), CT.mat("bp-thouse-wall", "#f6d9b8"));
  tWalls.position.y = 1.3; tWalls.castShadow = true; tHouse.add(tWalls);
  for (const sgn of [-1, 1]) {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.14, 2.6), roofMat);
    roof.position.set(0, 3.35, sgn * 1.05); roof.rotation.x = sgn * 0.60; roof.castShadow = true; tHouse.add(roof);
  }
  const tRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 5.0, 8), CT.mat("bp-ridge", "#8e2f22"));
  tRidge.rotation.z = Math.PI / 2; tRidge.position.y = 4.05; tHouse.add(tRidge);
  const tDoor = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.85, 0.08), woodDark);
  tDoor.position.set(-0.9, 0.95, 1.84); tHouse.add(tDoor);
  const tWin = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.07), winMat);
  tWin.position.set(1.0, 1.6, 1.84); tHouse.add(tWin);
  tHouse.position.set(13.6, 0, -8.2); tHouse.rotation.y = -0.08;
  st.add(tHouse);
  holeAt(11.9, -3.2, false, false); // lubang Tetangga (diisi plastik lalu dicor)
  const plastic = new THREE.Group();
  const bagBody = new THREE.Mesh(new THREE.SphereGeometry(0.30, 12, 10),
    new THREE.MeshBasicMaterial({ color: "#e8e4da", transparent: true, opacity: 0.92 }));
  bagBody.scale.set(1.05, 0.95, 0.92); bagBody.position.y = 0.30; plastic.add(bagBody);
  const bagNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.16, 0.24, 10),
    new THREE.MeshBasicMaterial({ color: "#e8e4da", transparent: true, opacity: 0.92 }));
  bagNeck.position.y = 0.66; plastic.add(bagNeck);
  const bagTie = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.03, 6, 14), CT.mat("bp-bag-tie", "#c62828"));
  bagTie.rotation.x = Math.PI / 2; bagTie.position.y = 0.74; plastic.add(bagTie);
  plastic.position.set(11.9, 0.55, -3.2); plastic.visible = false; st.add(plastic); BP.plastic = plastic;
  const cement = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.58, 0.16, 20), CT.mat("bp-cement", "#9a9a94"));
  cement.position.set(11.9, 0.08, -3.2); cement.castShadow = true; cement.visible = false; st.add(cement); BP.cement = cement;
  const pour = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.09, 0.45, 10),
    new THREE.MeshBasicMaterial({ color: "#8f8f88", transparent: true, opacity: 0.95 }));
  pour.position.set(11.9, 0.34, -3.2); pour.visible = false; st.add(pour); BP.cementPour = pour;
  const twistPuddle = new THREE.Mesh(new THREE.CircleGeometry(1.15, 22), puddleMat);
  twistPuddle.rotation.x = -Math.PI / 2; twistPuddle.scale.set(1.4, 0.85, 1);
  twistPuddle.position.set(11.9, 0.03, -2.1); twistPuddle.renderOrder = 2;
  twistPuddle.visible = false; st.add(twistPuddle); BP.twistPuddle = twistPuddle;

  // caping Pak Darto
  const caping = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.22, 16), CT.mat("bp-caping", "#cbb37e"));
  caping.castShadow = true; caping.visible = false; st.add(caping); BP.caping = caping;

  // ---- CACING TANAH kecil (penutup) ----
  const worm = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const seg = new THREE.Mesh(new THREE.SphereGeometry(0.055 - i * 0.006, 9, 7), CT.mat("bp-worm", "#c96a7a"));
    seg.scale.set(1.25, 0.85, 0.85);
    seg.position.set(i * 0.085, Math.sin(i * 1.4) * 0.035, 0);
    worm.add(seg);
  }
  worm.position.set(-0.18, 0.10, -2.62); worm.visible = false; st.add(worm); BP.worm = worm;

  CT.build(b, st);

  // ---- HUJAN garis mesh (InstancedMesh), BUKAN THREE.Points ----
  const rainGeo = new THREE.BoxGeometry(0.032, 0.58, 0.032);
  const rainMat = new THREE.MeshBasicMaterial({ color: "#eaf6ff", transparent: true, opacity: 0.95 });
  const rain = new THREE.InstancedMesh(rainGeo, rainMat, 340);
  rain.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  rain.frustumCulled = false; rain.visible = false; rain.renderOrder = 5;
  st.add(rain); BP.rain = rain;
  const cloudMat = CT.mat("bp-cloud-dark", "#5a6472");
  const darkClouds = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(1.6 + bpRand(i * 7) * 1.3, 10, 8), cloudMat);
    c.scale.set(1.5, 0.45, 1);
    c.position.set(-5 + i * 2.6, 7.8 + bpRand(i * 3) * 0.8, -6.5 + (bpRand(i * 5) - 0.5) * 3);
    darkClouds.add(c);
  }
  darkClouds.visible = false; st.add(darkClouds); BP.cloudsDark = darkClouds;

  // ---- BUMBU: burung pagi, daun jatuh, kupu-kupu kebun, asap kantin ----
  BP.birds = [];
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    const bm = CT.mat("bp-bird", "#7a5a3a"), bd = CT.mat("bp-bird-dark", "#5d4037");
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 9, 7), bm);
    body.scale.set(1.5, 0.9, 0.9); g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 7), bd);
    head.position.set(0.16, 0.05, 0); g.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 6), CT.mat("bp-bird-beak", "#2b2b2b"));
    beak.rotation.z = -Math.PI / 2; beak.position.set(0.26, 0.05, 0); g.add(beak);
    const wl = new THREE.Group(), wr = new THREE.Group();
    for (const [wing, sgn] of [[wl, 1], [wr, -1]] as [THREE.Group, number][]) {
      const wmesh = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.02, 0.42), bd);
      wmesh.position.z = sgn * 0.24; wing.add(wmesh); g.add(wing);
    }
    g.visible = false; st.add(g); BP.birds.push({ g, wl, wr });
  }
  BP.fallLeaves = [];
  for (let i = 0; i < 5; i++) {
    const fl = new THREE.Group();
    bpBladeGroup(fl, leafMats[i % 3], [0, 0, 0], 0, 0.3, 0.05, 0.08, 0.13);
    fl.visible = false; st.add(fl); BP.fallLeaves.push(fl);
  }
  BP.butterflies = [];
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    const wm = new THREE.MeshBasicMaterial({ color: ["#e88ac0", "#f2c14e", "#7ab8e8"][i], side: THREE.DoubleSide });
    const wl = new THREE.Mesh(new THREE.CircleGeometry(0.09, 8), wm);
    wl.scale.set(1, 1.35, 1); wl.position.x = -0.085;
    const wr = wl.clone(); wr.position.x = 0.085;
    const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.17, 6), CT.mat("bp-bfly-body", "#3a2e22"));
    bd.rotation.x = Math.PI / 2;
    g.add(wl, wr, bd); g.visible = false; st.add(g);
    BP.butterflies.push({ g, wl, wr });
  }
  BP.smoke = [];
  const smokeMat = new THREE.MeshBasicMaterial({ color: "#e8e4da", transparent: true, opacity: 0.5, depthWrite: false });
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22, 9, 7), smokeMat);
    puff.renderOrder = 3; st.add(puff); BP.smoke.push(puff);
  }
  return st;
};

// ---- KAMERA KATA PEMICU: slide 0,35 dtk -> close-up utuh, tahan ----
// t0 = waktu kata pemicu placeholder - 0,35 (VO belum direkam).
type BpStage = { t0: number; pos: P3; tgt: P3; fov: number; roll?: number; orbit?: [number, number, number, number, number, number, number] };
const BP_SLIDE = 0.35;
const bpStages: BpStage[] = [
  { t0: 0, pos: [2.7, 2.8, 3.8], tgt: [-1.5, 0.8, -4.2], fov: 46 },              // hook: halaman becek + Darto bor
  { t0: 3.65, pos: [2.2, 2.25, 0.1], tgt: [-0.2, 1.0, -3.1], fov: 42 },          // "melubangi" bor utuh
  { t0: 7.65, pos: [0.4, 10.5, 4.6], tgt: [0, 0.2, -3.8], fov: 46 },             // "dua puluh lubang" aerial
  { t0: 10.65, pos: [4.6, 2.4, 1.8], tgt: [0.35, 1.0, -3.7], fov: 44 },          // aturan: Tetangga menunjuk
  { t0: 15.65, pos: [1.1, 1.15, -1.55], tgt: [0, 0.12, -3.0], fov: 38, orbit: [0, -3.0, 2.4, 1.5, -0.4, 0.4, 3.2] }, // "lubang" mulut
  { t0: 19.65, pos: [0.9, 2.1, -1.0], tgt: [-1.9, 0.9, -4.35], fov: 40 },         // eskalasi montase bor titik lain
  { t0: 25.65, pos: [3.1, 1.95, -0.7], tgt: [1.55, 1.15, -3.7], fov: 40 },        // "harta karun" Tetangga melotot
  { t0: 29.65, pos: [-2.9, 2.0, -0.6], tgt: [-0.9, 1.0, -3.3], fov: 42 },         // reveal Darto tenang
  { t0: 34.65, pos: [2.0, 1.8, -0.5], tgt: [-0.3, 0.5, -3.1], fov: 40 },        // "daun gugur" masuk lubang
  { t0: 39.65, pos: [1.05, 1.0, -1.7], tgt: [0, 0.15, -3.0], fov: 38, orbit: [0, -3.0, 2.3, 1.4, 0.4, -0.4, 3.4] }, // diameter lubang
  { t0: 45.65, pos: [0, -0.30, 1.55], tgt: [0, -0.70, -2.6], fov: 46 },       // X-ray bawah permukaan tanah: lubang+daun+akar+cacing+air+kompos
  { t0: 50.65, pos: [3.0, 2.1, 0.3], tgt: [-0.2, 0.35, -3.1], fov: 42 },           // hujan, air mengalir masuk
  { t0: 55.65, pos: [4.6, 2.7, 3.2], tgt: [-1.2, 1.0, -6.2], fov: 46 },          // hujan pembuktian, anak berteduh
  { t0: 61.65, pos: [4.2, 2.3, 2.4], tgt: [-0.8, 0.8, -4.2], fov: 44 },          // "kering" anak bermain
  { t0: 67.65, pos: [2.1, 1.9, -0.4], tgt: [-0.3, 0.55, -3.1], fov: 40 },            // peringatan: daun dipadatkan
  { t0: 73.65, pos: [4.4, 1.8, 1.2], tgt: [2.55, 0.25, -1.15], fov: 40 },       // "mampet" lubang kosong keruh
  { t0: 78.65, pos: [9.3, 2.4, 0.2], tgt: [6.3, 0.7, -3.3], fov: 42 },        // payoff ember kompos + kartu
  { t0: 84.65, pos: [8.9, 2.2, -1.2], tgt: [6.9, 0.6, -4.1], fov: 42 },          // karung berjejer kebun
  { t0: 88.65, pos: [4.6, 2.3, 0.2], tgt: [2.2, 1.05, -3.2], fov: 42 },        // angka: Tetangga terkejut
  { t0: 91.65, pos: [13.9, 1.9, -0.9], tgt: [11.9, 0.55, -3.2], fov: 40 },       // twist plastik masuk lubang
  { t0: 96.65, pos: [15.0, 2.5, 0.9], tgt: [12.3, 0.6, -3.2], fov: 42 },        // "dicor semen" menutup mulut
  { t0: 100.65, pos: [14.3, 2.4, 0.6], tgt: [11.9, 0.7, -2.9], fov: 44 },        // "becek" Tetangga panik melompat
  { t0: 102.65, pos: [4.8, 2.8, 3.6], tgt: [-1.0, 0.9, -5.2], fov: 46 },         // penutup halaman kering bermain
  { t0: 106.65, pos: [1.5, 1.35, -0.85], tgt: [-0.1, 0.2, -3.0], fov: 40 },       // "tanah bekerja" cacing di mulut lubang
  { t0: 108.2, pos: [2.5, 9.5, 6.5], tgt: [-1.5, 0.6, -6.0], fov: 46 },         // zoom out sekolah + kelapa
];
const bpStagePos = (s: BpStage, t: number): P3 => {
  if (!s.orbit) return s.pos;
  const [cx, cz, r, y, a0, a1, dur] = s.orbit;
  const u = bpSmooth((t - (s.t0 + BP_SLIDE)) / dur);
  const a = bpLerp(a0, a1, u);
  return [cx + r * Math.sin(a), y, cz + r * Math.cos(a)];
};
const bpCam = (t: number): BpCamPose => {
  let i = 0;
  for (let k = 0; k < bpStages.length; k++) if (t >= bpStages[k].t0) i = k;
  const cur = bpStages[i];
  let pos = bpStagePos(cur, t), tgt = cur.tgt, fov = cur.fov;
  if (i > 0 && t < cur.t0 + BP_SLIDE) {
    const u = bpSmooth((t - cur.t0) / BP_SLIDE);
    const prev = bpStages[i - 1];
    pos = bpLerp3(bpStagePos(prev, cur.t0), pos, u);
    tgt = bpLerp3(prev.tgt, cur.tgt, u);
    fov = bpLerp(prev.fov, cur.fov, u);
  }
  return { pos, tgt, fov, roll: cur.roll ?? 0 };
};
const bpRainOn = (t: number) => (t >= 50 && t < 62) || (t >= 100 && t < 103);

// ---- keadaan dunia per frame (deterministik dari t) ----
const bpPoseWorld = (t: number) => {
  const rainOn = bpRainOn(t);
  if (BP.rain) {
    BP.rain.visible = rainOn;
    if (rainOn) {
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.10, 0, 0.06));
      for (let i = 0; i < 340; i++) {
        const rx = -10 + bpRand(i * 13 + 1) * 26, rz = -9 + bpRand(i * 7 + 2) * 11;
        const ry = 7.5 - ((t * 6.5 + bpRand(i * 11 + 3) * 7.5) % 7.5);
        m4.compose(new THREE.Vector3(rx, ry, rz), q, new THREE.Vector3(1, 1, 1));
        BP.rain.setMatrixAt(i, m4);
      }
      BP.rain.instanceMatrix.needsUpdate = true;
    }
  }
  if (BP.cloudsDark) BP.cloudsDark.visible = rainOn || (t >= 48 && t < 64);
  // genangan: besar sebelum biopori bekerja, menyusut saat hujan penjelasan,
  // hampir hilang halaman kering/penutup
  const puddleScale = t < 50 ? 1 : t < 62 ? bpLerp(1, 0.35, bpSmooth((t - 50) / 12))
    : t < 92 ? 0.22 : t < 103 ? 0.30 : 0.16;
  BP.puddles?.forEach((pd, i) => {
    const base = [1.25, 1.05, 0.95, 0.85][i];
    const s = puddleScale * (1 + 0.05 * Math.sin(t * 2.2 + i * 1.7));
    pd.scale.set(1.35 * s, 0.8 * s, 1);
    pd.visible = puddleScale > 0.05;
    void base;
  });
  BP.glints?.forEach((gl, i) => { gl.visible = puddleScale > 0.3; gl.position.x += Math.sin(t * 1.3 + i) * 0.0006; });
  // garis aliran menuju mulut lubang hero saat hujan penjelasan
  BP.flowLines?.forEach((fl, i) => {
    fl.visible = t >= 50 && t < 62;
    if (fl.visible) {
      const a = (i / 12) * Math.PI * 2;
      const r = 1.45 - ((t * 0.55 + i * 0.13) % 1.05);
      fl.position.set(Math.cos(a) * r, 0.05, -3.0 + Math.sin(a) * r);
    }
  });
  if (BP.cutaway) {
    BP.cutaway.visible = (t >= 45 && t < 50) || (t >= 79 && t < 85);
    if (BP.cutaway.visible) {
      // cacing menggeliat halus + tetes air meresap menyebar dari lubang
      BP.xrayWorms?.forEach((worm, i) => {
        worm.rotation.z = 0.10 * Math.sin(t * 3.2 + i * 2.1);
        worm.position.x += Math.sin(t * 2.1 + i * 1.7) * 0.0009;
      });
      BP.xrayDrops?.forEach((d) => {
        const u = (t * 0.22 + d.phase) % 1;
        d.m.position.set(d.x + d.dir * u * 0.16, d.y - u * 0.20, 0.34);
        const s = 0.75 + 0.45 * Math.sin(u * Math.PI);
        d.m.scale.set(0.8 * s, 1.35 * s, 0.55);
      });
    }
  }
  if (BP.clogHole) BP.clogHole.visible = t >= 68 && t < 79;
  if (BP.bucket) BP.bucket.visible = t >= 79 && t < 92;
  if (BP.sacks) BP.sacks.visible = t >= 79 && t < 92;
  if (BP.worm) {
    BP.worm.visible = t >= 103;
    if (BP.worm.visible) BP.worm.position.y = 0.10 + 0.035 * Math.sin(t * 5.2);
  }
  // bor: hook + eskalasi di lubang hero/titik lain, berputar menembus tanah,
  // tanah terangkat keluar lalu jatuh di samping lubang (utuh terlihat)
  const drilling = (t >= 0 && t < 11) || (t >= 20 && t < 30);
  if (BP.bor) {
    BP.bor.visible = drilling;
    if (drilling) {
      const atHero = t < 20;
      const bx = atHero ? 0 : -1.8, bz = atHero ? -3.0 : -4.3;
      const cyc = (t % 2.6) / 2.6;
      const depth = cyc < 0.55 ? bpSmooth(cyc / 0.55) : 1 - bpSmooth((cyc - 0.55) / 0.45);
      BP.bor.position.set(bx, 1.95 - depth * 0.62, bz);
      BP.bor.rotation.y = t * 7.5;
      BP.bor.rotation.z = 0.05 * Math.sin(t * 7.5);
      if (BP.soilLump) {
        const lift = cyc >= 0.55 && cyc < 0.92;
        BP.soilLump.visible = lift;
        if (lift) {
          const u = (cyc - 0.55) / 0.37;
          BP.soilLump.position.set(bx + u * 0.75, 0.25 + Math.sin(u * Math.PI) * 0.85, bz + 0.35);
          BP.soilLump.rotation.y = u * 5;
        }
      }
    } else if (BP.soilLump) BP.soilLump.visible = false;
  }
  // segenggam daun: reveal + peringatan, dari gerobak ke mulut lubang
  const leafing = (t >= 30 && t < 40) || (t >= 68 && t < 74);
  if (BP.leafHand) {
    BP.leafHand.visible = leafing;
    if (leafing) {
      const cyc = (((t + 1.2) % 3.2) / 3.2);
      const u = bpSmooth(Math.min(1, cyc * 1.6));
      BP.leafHand.position.set(bpLerp(-1.9, 0, u), bpLerp(1.05, 0.28, u) + Math.sin(u * Math.PI) * 0.35, bpLerp(-3.5, -3.0, u));
      BP.leafHand.rotation.y = t * 2.2;
      const s = cyc > 0.82 ? Math.max(0.15, 1 - (cyc - 0.82) / 0.18) : 1;
      BP.leafHand.scale.setScalar(s);
    }
  }
  // twist: plastik turun masuk lubang, lalu cor semen menutup
  if (BP.plastic) {
    BP.plastic.visible = t >= 92 && t < 97;
    if (BP.plastic.visible) BP.plastic.position.y = bpLerp(0.85, -0.18, bpSmooth((t - 92.5) / 3.5));
  }
  if (BP.cementPour) BP.cementPour.visible = false; // cor terbaca dari cakram semen membesar
  if (BP.cement) {
    BP.cement.visible = t >= 96.5;
    if (BP.cement.visible) {
      const s = 0.25 + 0.75 * bpSmooth((t - 96.5) / 2.6);
      BP.cement.scale.set(s, 1, s);
    }
  }
  if (BP.twistPuddle) {
    BP.twistPuddle.visible = t >= 99;
    if (BP.twistPuddle.visible) {
      const s = 0.4 + 0.6 * bpSmooth((t - 99) / 2.5);
      BP.twistPuddle.scale.set(1.4 * s, 0.85 * s, 1);
    }
  }
  if (BP.flag) BP.flag.rotation.y = 0.16 * Math.sin(t * 2.6);
  // bumbu
  BP.birds?.forEach((bd, i) => {
    const on = !rainOn && ((t + i * 17) % 34) < 9;
    bd.g.visible = on;
    if (on) {
      const u = ((t + i * 17) % 34) / 9;
      bd.g.position.set(bpLerp(-13, 14, u), 5.6 + i * 0.55 + Math.sin(t * 3 + i) * 0.18, -8.5 + i * 1.3);
      const flap = Math.sin(t * 16 + i * 2) * 0.75;
      bd.wl.rotation.x = flap; bd.wr.rotation.x = -flap;
    }
  });
  BP.fallLeaves?.forEach((fl, i) => {
    const cyc = ((t * 0.14 + i * 0.23) % 1);
    fl.visible = !rainOn;
    fl.position.set(5.9 + Math.sin(cyc * 9 + i * 2) * 1.1, bpLerp(4.6, 0.12, cyc), -6.9 + Math.cos(cyc * 7 + i) * 0.9);
    fl.rotation.set(cyc * 7 + i, cyc * 5, cyc * 9);
  });
  BP.butterflies?.forEach((bf, i) => {
    bf.g.visible = !rainOn && t > 56;
    if (bf.g.visible) {
      bf.g.position.set(8.1 + Math.sin(t * 0.9 + i * 2.1) * 1.15, 1.05 + Math.sin(t * 2.3 + i) * 0.28, -3.1 + Math.cos(t * 0.7 + i * 1.7) * 1.25);
      const flap = Math.sin(t * 18 + i * 3) * 0.95;
      bf.wl.rotation.y = flap; bf.wr.rotation.y = -flap;
    }
  });
  BP.smoke?.forEach((puff, i) => {
    const cyc = ((t * 0.12 + i / 6) % 1);
    puff.position.set(4.6 + cyc * 1.1, 4.9 + cyc * 1.9, -11.6);
    const s = 0.55 + cyc * 1.5;
    puff.scale.set(s, s * 0.72, s);
    puff.visible = !rainOn;
  });
};


// BP_WARP: real VO time -> placeholder timeline (VO 102,68 dtk, penutup rekam ulang model utama 14 Des 2026).
// Anchored at each trigger word and word-0.35 so the 0.35s camera slide lands exactly on the word.
const BP_WARP: [number, number][] = [[0, 0], [6.45, 3.65], [6.8, 4], [7.59, 7.65], [7.94, 8], [11.27, 10.65], [11.62, 11], [21.15, 15.65], [21.5, 16], [23.85, 19.65], [24.2, 20], [27.91, 25.65], [28.26, 26], [31.65, 29.65], [32.0, 30], [33.35, 34.65], [33.7, 35], [36.91, 39.65], [37.26, 40], [40.39, 45.65], [40.74, 46], [46.27, 50.65], [46.62, 51], [50.95, 55.65], [51.3, 56], [57.49, 61.65], [57.84, 62], [63.13, 67.65], [63.48, 68], [66.07, 73.65], [66.42, 74], [72.55, 78.65], [72.9, 79], [76.45, 84.65], [76.8, 85], [79.29, 88.65], [79.64, 89], [87.21, 91.65], [87.56, 92], [89.21, 96.65], [89.56, 97], [92.29, 100.65], [92.64, 101], [95.71, 102.65], [96.06, 103], [100.97, 106.65], [101.32, 107], [102.68, 110]];
const bpWarp = (t: number): number => {
  if (t <= BP_WARP[0][0]) return BP_WARP[0][1];
  for (let i = 1; i < BP_WARP.length; i++) {
    if (t <= BP_WARP[i][0]) {
      const [n0, o0] = BP_WARP[i - 1], [n1, o1] = BP_WARP[i];
      return o0 + (o1 - o0) * (t - n0) / Math.max(0.001, n1 - n0);
    }
  }
  return BP_WARP[BP_WARP.length - 1][1];
};

const bpFrame = (tRaw: number, raw = false) => {
  const t = raw ? tRaw : bpWarp(tRaw);
  const st = BP.st!;
  bpPoseWorld(t);
  st.light("day", { view: [0.2, -1], az: 55, el: 44 });
  const c = bpCam(t);
  st.look(c.pos, c.tgt, c.fov, c.roll);
  st.dof(0); // tidak blur
  if (t >= 79 && t < 86) // kartu lompatan waktu kecil saja
    st.card({ key: "bp-time-30", cw: 520, ch: 200, draw: bpDrawTime("HARI KE-30"), at: [6.55, 2.05, -3.4], w: 0.95, h: 0.42, rot: 0 });
  if (t >= 50.4 && t < 51.1) st.effect("splash", [0, 0.08, -3.0], 0.85, (t - 50.4) / 0.7);

  const place = (id: number, who: typeof BP_DARTO, at: P3, o: BpFront = {}, hopY = 0) => {
    st.person({
      id, who, at: [at[0], at[1] + hopY, at[2]], scale: o.scale ?? 1,
      front: {
        mode: (o.mode ?? "stand") as never, expr: (o.expr ?? "neutral") as never,
        wave: o.wave, tilt: o.tilt ?? 0, headTilt: o.headTilt ?? 0, look: o.look ?? 0, phase: o.phase ?? 0,
      },
    });
    if (id === 2 && BP.caping) {
      BP.caping.visible = true;
      BP.caping.position.set(at[0], 1.78 + at[1] + hopY, at[2]);
      BP.caping.rotation.z = 0.06 + 0.045 * Math.sin(t * 2.1) + (o.tilt ?? 0) * 0.012;
      BP.caping.rotation.x = (o.headTilt ?? 0) * 0.014;
    }
  };
  const hideCaping = () => { if (BP.caping) BP.caping.visible = false; };

  // ---- Pak Darto (id 2): mengebor, mengisi daun, payoff, penutup ----
  if (t < 30) {
    const drilling = true;
    place(2, BP_DARTO, [t < 20 ? -0.85 : -2.65, 0, t < 20 ? -3.15 : -4.45], {
      expr: "neutral", wave: bpSweep(t, 0, 30, 3.7, 0.62, 0.24),
      tilt: -7 + 5 * Math.sin(t * 3.7), headTilt: 9 + 4 * Math.sin(t * 3.7), look: 1,
    });
    void drilling;
  } else if (t < 56) {
    // saat X-ray (45-50) Darto berdiri di samping mulut lubang: kaki +
    // badan bawah terbaca konteks di atas permukaan tanah
    const xray = t >= 45 && t < 50;
    place(2, BP_DARTO, xray ? [-0.80, 0, -3.48] : [-1.05, 0, -3.25], {
      expr: t >= 45 ? "smile" : "smile_closed",
      wave: 0.55 + 0.22 * Math.sin(t * 3.1), tilt: -4 + 3 * Math.sin(t * 2.2), headTilt: 7, look: 1,
    });
  } else if (t < 68) {
    place(2, BP_DARTO, [-3.9, 0, -7.3], { // berteduh di teras saat hujan, lalu tersenyum
      expr: t >= 62 ? "grin" : "neutral",
      wave: t >= 62 ? bpSweep(t, 62, 68, 7, 0.62, 0.24) : 0.3 + 0.08 * Math.sin(t * 2.4),
      headTilt: bpNod(t, 64.5, 6), look: 0,
    });
  } else if (t < 79) {
    place(2, BP_DARTO, [-1.05, 0, -3.25], {
      expr: "stern", wave: 0.6 + 0.2 * Math.sin(t * 4.2), tilt: -6, headTilt: 9, look: 1,
    });
  } else if (t < 92) {
    place(2, BP_DARTO, [5.55, 0, -3.35], {
      expr: "grin", wave: bpSweep(t, 79, 92, 7, 0.66, 0.24),
      tilt: 4 * Math.sin(t * 3), headTilt: bpNod(t, 86.5, 6), look: -1,
    }, 0.03 * Math.abs(Math.sin(t * 7)));
  } else if (t < 103) {
    hideCaping();
  } else {
    place(2, BP_DARTO, [-2.4, 0, -4.6], {
      expr: "smile_closed", wave: 0.35 + 0.12 * Math.sin(t * 2.4), headTilt: bpNod(t, 106, 5), look: 0,
    });
  }

  // ---- Aku (id 1, deadpan ekspresif) ----
  if (t < 20) {
    place(1, BP_AKU, [-2.4, 0, -1.55], {
      expr: "neutral", wave: 0.72 + 0.14 * Math.sin(t * 3), tilt: 2 * Math.sin(t * 1.8), headTilt: -5, look: 1,
    });
  } else if (t < 40) {
    place(1, BP_AKU, [1.65, 0, -2.15], {
      expr: t >= 30 ? "smile" : "nervous", wave: 0.5 + 0.18 * Math.sin(t * 4.5), headTilt: -4, look: -1,
    });
  } else if (t < 56) {
    place(1, BP_AKU, [-2.3, 0, -2.5], {
      expr: "neutral", wave: 0.55 + 0.16 * Math.sin(t * 3.2), headTilt: bpNod(t, 48, 6), look: 1,
    });
  } else if (t < 68) {
    place(1, BP_AKU, [-2.6, 0, -7.3], {
      expr: t >= 62 ? "grin" : "shock", wave: 0.7 + 0.15 * Math.sin(t * 8), headTilt: 4, look: 0,
    }, t >= 63 ? bpHop(t, 63.2, 63.85, 0.10) : 0);
  } else if (t < 92) {
    place(1, BP_AKU, [4.55, 0, -2.6], {
      expr: t >= 79 ? "grin" : "neutral", wave: 0.6 + 0.18 * Math.sin(t * 3.6), headTilt: bpNod(t, 84, 6), look: 1,
    });
  } else if (t < 103) {
    place(1, BP_AKU, [10.35, 0, -2.35], {
      expr: t >= 100 ? "smile_closed" : "neutral", wave: 0.35 + 0.1 * Math.sin(t * 2.6), headTilt: -5, look: 1,
    });
  } else {
    place(1, BP_AKU, [2.05, 0, -1.75], {
      expr: "smile_closed", wave: bpSweep(t, 103, 110, 7, 0.62, 0.24), headTilt: bpNod(t, 107.5, 5), look: -1,
    });
  }

  // ---- Tetangga (id 3: menuduh -> panik -> terkejut -> meniru salah) ----
  if (t < 11) {
    place(3, BP_TETANGGA, [2.35, 0, -3.85], {
      expr: "shock", wave: 0.85 + 0.13 * Math.sin(t * 11), tilt: 6 * Math.sin(t * 9), headTilt: 6, look: -1,
    }, bpHop(t, 4.2, 4.85, 0.11));
  } else if (t < 30) {
    place(3, BP_TETANGGA, [1.75, 0, -3.85], {
      expr: t >= 26 ? "shock" : "stern",
      wave: 0.92 + 0.08 * Math.sin(t * 8), tilt: -6, headTilt: -7 + 5 * Math.sin(t * 7), look: -1,
    }, bpHop(t, 26.2, 26.85, 0.12));
  } else if (t < 56) {
    place(3, BP_TETANGGA, [2.5, 0, -4.15], {
      expr: t >= 45 ? "dazed" : "nervous", wave: 0.5 + 0.16 * Math.sin(t * 4.5), tilt: -4, headTilt: -9, look: -1,
    });
  } else if (t < 79) {
    place(3, BP_TETANGGA, [-1.3, 0, -7.3], {
      expr: t >= 68 ? "nervous" : t >= 62 ? "relief" : "shock",
      wave: 0.55 + 0.18 * Math.sin(t * 6), headTilt: 5, look: 0,
    });
  } else if (t < 92) {
    place(3, BP_TETANGGA, [3.35, 0, -1.85], {
      expr: t >= 89 ? "shock" : "grin",
      wave: t >= 89 ? 0.48 + 0.06 * Math.sin(t * 9) : bpSweep(t, 79, 89, 7, 0.62, 0.24),
      tilt: t >= 89 ? -5 : 4 * Math.sin(t * 3), headTilt: t >= 89 ? -8 : bpNod(t, 85, 6), look: 1,
    }, t >= 89 ? bpHop(t, 89.2, 89.85, 0.14) : 0);
  } else {
    const panic = t >= 100;
    place(3, BP_TETANGGA, [13.15, 0, -3.5], {
      expr: panic ? "shock" : "grin",
      wave: panic ? 0.5 + 0.45 * Math.sin(t * 14) : 0.65 + 0.18 * Math.sin(t * 5),
      tilt: panic ? 7 * Math.sin(t * 11) : -4, headTilt: panic ? 7 : -5, look: -1,
    }, panic ? bpHop(t, 100.8, 101.45, 0.15) + bpHop(t, 102, 102.65, 0.15) : 0);
  }

  // ---- Anak-anak sekolah (latar: berteduh, lalu bermain; tidak menembus) ----
  const kids: [number, typeof BP_KID1, number][] = [[11, BP_KID1, -4.9], [12, BP_KID2, -3.7], [13, BP_KID3, -2.5]];
  if (t >= 56 && t < 62) {
    for (const [id, who, kx] of kids)
      place(id, who, [kx, 0.16, -7.55], {
        expr: "nervous", scale: 0.56, wave: 0.45 + 0.15 * Math.sin(t * 6 + id), headTilt: 5, look: 0,
      });
  } else if ((t >= 62 && t < 68) || t >= 103) {
    const runT = t >= 103 ? t - 103 : t - 62;
    for (const [id, who, kx] of kids) {
      const rx = kx + Math.sin(runT * 0.85 + id * 2.1) * 1.7;
      const rz = -4.9 + Math.cos(runT * 0.7 + id * 1.7) * 0.85;
      place(id, who, [rx, 0, rz], {
        expr: "laugh", mode: "stroll", scale: 0.56, phase: t * 1.6 + id,
        wave: bpSweep(t, 0, 200, 9, 0.82, 0.16),
        tilt: 6 * Math.sin(t * 11 + id), headTilt: 7 * Math.sin(t * 9 + id),
      }, 0.05 * Math.abs(Math.sin(t * 9 + id)));
    }
  } else if (t < 11) {
    // anak melompati genangan di hook
    place(11, BP_KID1, [-3.15, 0, -1.55], {
      expr: "shock", scale: 0.56, wave: 0.85, tilt: -6, headTilt: 6, look: 1,
    }, bpHop(t, 1.6, 2.45, 0.34));
    place(12, BP_KID2, [-3.55, 0, -1.75], {
      expr: "nervous", scale: 0.56, wave: 0.5 + 0.15 * Math.sin(t * 6), headTilt: 5, look: 1,
    });
  }
};

CT.shots([
  { id: "hook" }, { id: "aturan" }, { id: "eskalasi" }, { id: "reveal" },
  { id: "penjelasan" }, { id: "hujan" }, { id: "peringatan" }, { id: "payoff" },
  { id: "twist" }, { id: "penutup" },
], bpInit, (t) => { bpFrame(t); });

// still kunci (world.json): hook, reveal lubang, hujan pembuktian, payoff, twist
CT.shots([
  { id: "bp-hook", fn(t: number) { void t; bpFrame(5.0, true); } },
  { id: "bp-reveal", fn(t: number) { void t; bpFrame(36.5, true); } },
  { id: "bp-hujan", fn(t: number) { void t; bpFrame(64.5, true); } },
  { id: "bp-payoff", fn(t: number) { void t; bpFrame(82.5, true); } },
  { id: "bp-twist", fn(t: number) { void t; bpFrame(98.5, true); } },
], bpInit, (t, u, shot) => shot.fn(t));
