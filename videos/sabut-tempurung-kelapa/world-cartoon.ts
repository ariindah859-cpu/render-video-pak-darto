// Dunia SABUT-TEMPURUNG (tahap STILL, sebelum VO): "Kenapa Pak Darto
// Mengumpulkan Sampah Kelapa Tetangga?" Pekarangan pengolahan kelapa:
// pengupasan, jemuran sabut, drum arang tempurung tertutup, pekarangan
// Tetangga pembakar limbah di timur. Payoff Rp582.500/tahun diucapkan saja.
// ATURAN TETAP: kamera kata pemicu slide 0,35 dtk tiba tepat di kata lalu
// tahan, close-up utuh, karakter ekspresif tidak diam, Tetangga oranye
// kecokelatan beda dari Darto/Aku hijau, tidak ada yang saling menembus,
// pohon digeser bukan atap, kelapa model still 14 kerja bakti persis,
// pisang batang mulus daun lebar, TANPA THREE.Points, tanpa papan
// payoff/diagram/caption besar, dof=0.
type StCamPose = { pos: P3; tgt: P3; fov: number; roll: number };
const ST: {
  st?: ReturnType<typeof CT.stage>;
  caping?: THREE.Mesh; fire?: THREE.Group; flames?: THREE.Mesh[];
  smokeDrum?: THREE.Mesh[]; smokeBurn?: THREE.Mesh[];
  chickens?: THREE.Group[]; birds?: { g: THREE.Group; wl: THREE.Group; wr: THREE.Group }[];
  butterflies?: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh }[];
  fallLeaves?: THREE.Group[]; arangHand?: THREE.Group; sabutHand?: THREE.Group;
  karungPanggul?: THREE.Group; ember?: THREE.Group; pour?: THREE.Mesh;
  moldSack?: THREE.Group; flies?: THREE.Mesh[]; ashPile?: THREE.Group;
  burnPile?: THREE.Group; drumGlow?: THREE.Mesh;
  drumWallMat?: THREE.MeshLambertMaterial; drumInterior?: THREE.Group;
  drumSmokeIn?: THREE.Mesh[]; drumEmbers?: THREE.Mesh[];
} = {};
const ST_DARTO = { jacket: "#4a7c3f", pants: "#7a5230", boots: "#ffe2c2", hat: "hair", cap: "#8a8a8a", hair: "#8a8a8a", skin: "#ffe2c2" };
const ST_AKU = { jacket: "#15803d", pants: "#1e3a5f", boots: "#ffe2c2", hat: "cap", cap: "#15803d", hair: "#1a1a1a", skin: "#ffe2c2" };
const ST_TETANGGA = { jacket: "#a84a24", pants: "#263238", boots: "#ffe2c2", hat: "cap", cap: "#7a2e22", hair: "#1a1a1a", skin: "#ffe2c2" };
type StFront = { expr?: string; mode?: string; wave?: number; tilt?: number; headTilt?: number; look?: number; phase?: number; scale?: number };

const stClamp01 = (x: number) => Math.min(1, Math.max(0, x));
const stSmooth = (x: number) => { const u = stClamp01(x); return u * u * (3 - 2 * u); };
const stLerp = (a: number, b: number, u: number) => a + (b - a) * u;
const stLerp3 = (a: P3, b: P3, u: number): P3 => [stLerp(a[0], b[0], u), stLerp(a[1], b[1], u), stLerp(a[2], b[2], u)];
const stRand = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
const stAct = (t: number, t0: number, t1: number) =>
  t < t0 || t > t1 ? 0 : Math.min(stSmooth((t - t0) / 0.13), stSmooth((t1 - t) / 0.13), 1);
const stNod = (t: number, tc: number, amp = 9) => -amp * Math.max(0, 1 - Math.abs(t - tc) / 0.28);
const stHop = (t: number, t0: number, t1: number, h: number) => {
  const u = (t - t0) / (t1 - t0);
  return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0;
};
const stSweep = (t: number, t0: number, t1: number, freq = 7, base = 0.55, amp = 0.25) =>
  base + amp * Math.sin((t - t0) * freq) * stAct(t, t0, t1);
const stEnv = (t: number, up0: number, up1: number, dn0: number, dn1: number) =>
  stSmooth((t - up0) / (up1 - up0)) * (1 - stSmooth((t - dn0) / (dn1 - dn0)));

// ---- TERRAIN: flat village strip, gentle roll far behind the houses ----
const stH = (x: number, z: number): number => {
  const roll = 0.16 * Math.sin(x * 0.28 + 1.3) * Math.sin(z * 0.22 + 0.5);
  const flat = stSmooth((Math.max(Math.abs(x) - 16, -z - 15, z - 4)) / 5);
  return roll * flat + 0.9 * stSmooth((-z - 17) / 12) * flat;
};

// ---- RIBBON / BLADE HELPERS (smooth Bezier arcs, NO sharp zigzag) ----
const stBoxSeg = (g: THREE.Group, m: THREE.Material, p0: [number, number, number], p1: [number, number, number], w: number, t: number) => {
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
const stRibbon3D = (b: ReturnType<typeof CT.batch>, m: THREE.Material, p0: [number, number, number], p1: [number, number, number], w: number, t: number) => {
  const g = new THREE.Group();
  stBoxSeg(g, m, p0, p1, w, t);
  b.add((g.children[0] as THREE.Mesh).geometry, m);
};
const stBlade = (add: (p0: [number, number, number], p1: [number, number, number], w: number) => void,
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
const stBladeGroup = (g: THREE.Group, m: THREE.Material, base: [number, number, number], yaw: number, len: number, rise: number, droop: number, w: number, t = 0.012) =>
  stBlade((p0, p1, ww) => stBoxSeg(g, m, p0, p1, ww, t), base, yaw, len, rise, droop, w);
const stBladeBatch = (b: ReturnType<typeof CT.batch>, m: THREE.Material, base: [number, number, number], yaw: number, len: number, rise: number, droop: number, w: number, t = 0.016, n = 5) =>
  stBlade((p0, p1, ww) => stRibbon3D(b, m, p0, p1, ww, t), base, yaw, len, rise, droop, w, n);
const stMat4 = (x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw = 0) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw),
    new THREE.Vector3(sx, sy, sz));

// ---- VOLUMETRIC TREES / BUSH / BANANA / COCONUT (locked shapes from earlier videos) ----
type StTreeMats = { trunk: THREE.Material; trunkAlt?: THREE.Material; trunkDark?: THREE.Material; dark: THREE.Material; mid: THREE.Material; light: THREE.Material; fruit?: THREE.Material };
const stTree = (b: ReturnType<typeof CT.batch>, m: StTreeMats, x: number, z: number, h: number, seed: number) => {
  const gy = stH(x, z);
  const sph = new THREE.SphereGeometry(1, 10, 8);
  // Batang pohon latar: cokelat tebal meruncing + pangkal melebar + cabang
  // ke tajuk — bukan tiang tipis gelap (koreksi pengguna 17:12 WIB).
  b.add(new THREE.CylinderGeometry(0.13, 0.24, 0.42 * h, 9), m.trunk, stMat4(x, gy + 0.21 * h, z, 1, 1, 1));
  b.add(new THREE.CylinderGeometry(0.30, 0.42, 0.35, 9), m.trunkDark ?? m.trunk, stMat4(x, gy + 0.16, z, 1, 1, 1));
  for (const [dx, dz] of [[-0.16, 0.05], [0.17, -0.04], [0.02, 0.14]] as [number, number][])
    stRibbon3D(b, m.trunk, [x, gy + 0.34 * h, z], [x + dx * h, gy + 0.55 * h, z + dz * h], 0.11, 0.11);
  const lobes: [number, number, number, number, THREE.Material][] = [
    [0, 0.55, 0, 0.30, m.dark], [-0.20, 0.52, 0.08, 0.22, m.dark], [0.20, 0.54, -0.06, 0.22, m.dark],
    [0, 0.72, 0, 0.26, m.mid], [-0.16, 0.70, 0.10, 0.19, m.mid], [0.17, 0.71, -0.08, 0.19, m.mid],
    [0, 0.88, 0, 0.20, m.light], [0.10, 0.84, 0.08, 0.14, m.light],
  ];
  for (const [dx, dy, dz, r, mat] of lobes)
    b.add(sph, mat, stMat4(x + dx * h, gy + dy * h, z + dz * h, r * h, r * h * 0.85, r * h, stRand(seed + dx * 13 + dy * 7) * 6.28));
};
const stBush = (b: ReturnType<typeof CT.batch>, m: StTreeMats, x: number, z: number, s: number, seed: number) => {
  const gy = stH(x, z);
  const sph = new THREE.SphereGeometry(1, 8, 6);
  b.add(sph, m.dark, stMat4(x, gy + 0.22 * s, z, 0.42 * s, 0.30 * s, 0.42 * s, stRand(seed) * 6.28));
  b.add(sph, m.mid, stMat4(x + 0.30 * s, gy + 0.18 * s, z + 0.10 * s, 0.30 * s, 0.22 * s, 0.30 * s, stRand(seed + 1) * 6.28));
  b.add(sph, m.light, stMat4(x - 0.25 * s, gy + 0.30 * s, z - 0.08 * s, 0.26 * s, 0.20 * s, 0.26 * s, stRand(seed + 2) * 6.28));
};
// Daun pisang SATU bidang utuh (extrude tipis): tepi lebar MULUS tanpa
// gerigi segmen — beda tegas dari pelepah kelapa beranak daun (koreksi 16:31)
const stLeafSolid = (b: ReturnType<typeof CT.batch>, m: THREE.Material, base: [number, number, number], yaw: number, len: number, rise: number, droop: number, w: number) => {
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
const stLeafletShape = (len: number, wid: number) => {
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
const stBanana = (b: ReturnType<typeof CT.batch>, m: StTreeMats, x: number, z: number, h: number, seed: number) => {
  // Tall, near-straight trunk, fine smooth rings, wide flexible drooping leaves,
  // hanging bunch, no pot, suckers in the soil (locked user spec).
  const gy = stH(x, z);
  const trunkH = h * 0.76;
  // Batang pisang = pelepah semu: SATU silinder utuh MULUS hijau segar
  // pekat (koreksi pengguna 18:50 WIB: jangan hijau pucat), TANPA
  // cincin/ruas horizontal. Lapisan pelepah terbaca dari selubung parsial
  // hijau lebih gelap yang halus, bukan garis gelap putus-putus. Beda
  // tegas dari kelapa model still 14.
  const rBot = 0.22, rTop = 0.125;
  b.add(new THREE.CylinderGeometry(rTop, rBot, trunkH, 16), m.trunk,
    stMat4(x, gy + trunkH / 2, z, 1, 1, 1));
  b.add(new THREE.CylinderGeometry(rBot * 1.02, rBot * 1.38, 0.40, 16), m.trunk,
    stMat4(x, gy + 0.19, z, 1, 1, 1));
  for (let k = 0; k < 3; k++) {
    const a0 = seed + k * 2.15;
    const sheath = new THREE.CylinderGeometry(rTop + 0.018, rBot + 0.018, trunkH * 0.94, 10, 1, true, a0, 1.55);
    b.add(sheath, m.trunkDark ?? m.dark, stMat4(x, gy + trunkH * 0.49, z, 1, 1, 1));
  }
  const crownX = x, crownY = gy + trunkH;
  b.add(new THREE.SphereGeometry(0.24, 10, 8), m.mid, stMat4(crownX, crownY + 0.10, z, 1, 1.15, 1, seed));
  for (let k = 0; k < 9; k++) {
    const yaw = (k * Math.PI * 2) / 9 + stRand(seed + k) * 0.35;
    const upper = k % 2 === 0;
    stLeafSolid(b, k % 3 === 0 ? m.light : m.mid, [crownX, crownY + 0.16, z], yaw,
      2.9 + stRand(seed * 3 + k) * 0.6, upper ? 0.95 : 0.50,
      upper ? 0.95 + stRand(seed * 5 + k) * 0.4 : 1.80 + stRand(seed * 5 + k) * 0.45, 0.92);
  }
  stLeafSolid(b, m.light, [crownX, crownY + 0.22, z], seed * 1.7, 1.7, 1.45, 0.18, 0.42);
  const fruitMat = m.fruit ?? m.light;
  const bunchYaw = seed * 2.3 + 0.8;
  const bx = crownX + Math.cos(bunchYaw) * 0.95, bz = z + Math.sin(bunchYaw) * 0.95;
  const stemPts: [number, number, number][] = [
    [crownX, crownY + 0.05, z],
    [crownX + Math.cos(bunchYaw) * 0.45, crownY + 0.02, z + Math.sin(bunchYaw) * 0.45],
    [bx, crownY - 0.42, bz],
  ];
  for (let s = 0; s < 2; s++) stRibbon3D(b, m.dark, stemPts[s], stemPts[s + 1], 0.055, 0.055);
  for (let tier = 0; tier < 2; tier++) for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + tier * 0.5;
    b.add(new THREE.CylinderGeometry(0.038, 0.052, 0.34, 7), fruitMat, new THREE.Matrix4().compose(
      new THREE.Vector3(bx + Math.cos(a) * 0.15, crownY - 0.62 - tier * 0.34, bz + Math.sin(a) * 0.15),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35)),
      new THREE.Vector3(1, 1, 1)));
  }
  for (const [ox, oz, sh] of [[0.50, 0.34, 1.35], [-0.46, 0.40, 0.98]] as [number, number, number][]) {
    const sx = x + ox, sz = z + oz, sgy = stH(sx, sz);
    b.add(new THREE.CylinderGeometry(0.075, 0.115, sh, 10), m.trunk, stMat4(sx, sgy + sh / 2, sz, 1, 1, 1, 0));
    b.add(new THREE.SphereGeometry(0.13, 9, 7), m.mid, stMat4(sx, sgy + sh + 0.04, sz, 1, 1.1, 1, seed));
    for (let k = 0; k < 5; k++) {
      const yaw = (k * Math.PI * 2) / 5 + stRand(seed + 20 + k + ox * 10) * 0.5;
      stLeafSolid(b, k % 2 ? m.light : m.mid, [sx, sgy + sh + 0.06, sz], yaw, 1.40, 0.42, 0.72, 0.54);
    }
  }
};
const stCoconut = (b: ReturnType<typeof CT.batch>, m: StTreeMats & { nut: THREE.Material }, x: number, z: number, h: number, seed: number) => {
  // Spesifikasi pengguna 13 Des 2026 15:13 WIB (harfiah): pelepah rapi
  // seperti bulu — tulang pelepah terbaca, anak daun berbaris teratur dan
  // SIMETRIS berpasangan di sepanjang tulang, meruncing ke ujung; pelepah
  // tersusun teratur melingkar dalam beberapa tingkat, melengkung naik lalu
  // menjuntai dengan ujung di bawah mahkota; anak daun hijau alami, tidak
  // hitam tidak neon; buah kelapa MENGGANTUNG JELAS di bawah mahkota;
  // batang lurus tekstur cincin alami. Beda tegas dari pisang (daun lebar).
  const gy = stH(x, z);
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
    stMat4(x, gy + 0.20 * s, z, 1, 1, 1));
  for (let i = 0; i < segs; i++) {
    const u0 = i / segs, u1 = (i + 1) / segs;
    const r0 = (0.175 - u0 * 0.06) * s, r1 = (0.175 - u1 * 0.06) * s;
    b.add(new THREE.CylinderGeometry(r1, r0, (h / segs) + 0.012, 12),
      i % 2 ? (m.trunkAlt ?? m.trunk) : m.trunk,
      stMat4(x, gy + h * (u0 + u1) / 2, z, 1, 1, 1, 0));
    if (i > 0) b.add(new THREE.TorusGeometry(r0 + 0.004 * s, 0.016 * s, 6, 18), m.trunkDark ?? m.trunk,
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, gy + h * u0, z),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2),
        new THREE.Vector3(1, 1, 1)));
  }
  const crownY = gy + h;
  b.add(new THREE.SphereGeometry(0.16 * s, 10, 8), m.dark, stMat4(x, crownY + 0.04 * s, z, 1, 1.25, 1, 0));
  // BUAH menggantung JELAS di bawah mahkota: dua tandan besar bertangkai,
  // digeser ke sisi selatan (menghadap kamera jalan) dan turun cukup rendah
  // agar tidak tertutup pelepah/atap; warna hijau kekuningan beda dari daun
  const nutGeo = new THREE.SphereGeometry(0.215 * s, 11, 9);
  for (const [bdx, bdz, drop] of [[0.14, 0.95, 1.12], [-0.42, 0.68, 1.26]] as [number, number, number][]) {
    const bx = x + bdx * s, bz = z + bdz * s, by = crownY - drop * s;
    stRibbon3D(b, m.dark, [x, crownY - 0.02 * s, z], [bx, by + 0.34 * s, bz], 0.05 * s, 0.05 * s); // tangkai tandan
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.35;
      const rr = i === 5 ? 0 : 0.24 * s;
      b.add(nutGeo, m.nut, stMat4(bx + Math.cos(a) * rr, by - (i % 2) * 0.16 * s, bz + Math.sin(a) * rr, 1, 1.16, 1, a));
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
      for (let sg = 1; sg <= 8; sg++) { const cur = at(sg / 8); stRibbon3D(b, m.trunkAlt ?? m.trunk, prev, cur, 0.055 * s, 0.055 * s); prev = cur; }
      // anak daun: pasangan SIMETRIS teratur sepanjang tulang, pipih mendatar
      // (w tipis vertikal, t lebar mendatar) dengan CELAH antar anak daun,
      // terpanjang di tengah pelepah, meruncing ke ujung tulang
      const pairs = 15;
      for (let sg = 2; sg <= pairs; sg++) {
        const u = sg / (pairs + 1), base = at(u);
        const ll = (0.55 * Math.sin(Math.PI * (0.10 + 0.82 * u)) + 0.05) * s;
        for (const sgn of [-1, 1])
          stBladeBatch(b, sg % 2 ? m.mid : m.light, base, yaw + sgn * (0.96 - u * 0.34), ll, 0.03 * s, 0.20 * s, 0.020 * s, 0.105 * s, 4);
      }
    }
  });
};

const stSignTex = (key: string, text: string, bg: string) =>
  CT.paint.ctex(key, 640, 160, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 640, 160);
    g.strokeStyle = "#1a1a1a"; g.lineWidth = 8; g.strokeRect(6, 6, 628, 148);
    g.fillStyle = "#fff7e0"; g.font = "bold 72px 'DejaVu Sans', sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(text, 320, 84);
  });
// small time-jump card only (JAM 3 PAGI) — NO payoff board
type StDraw = Parameters<ReturnType<typeof CT.stage>["card"]>[0]["draw"];
const stDrawTime = (text: string): StDraw => (p) => {
  const g = p.g;
  g.fillStyle = "#f7efdc"; g.fillRect(0, 0, 520, 200);
  g.strokeStyle = "#1a1a1a"; g.lineWidth = 8; g.strokeRect(4, 4, 512, 192);
  g.font = "bold 64px 'DejaVu Sans', sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#1a1a1a";
  g.fillText(text, 260, 104);
};
const stBox = (st: { add: (o: THREE.Object3D) => void }, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z); mesh.rotation.y = ry; mesh.castShadow = true; mesh.receiveShadow = true;
  st.add(mesh); return mesh;
};
// kantung sampah plastik HITAM terikat tali di puncak (seperti video kerja
// bakti, arahan pengguna 18:31 WIB): badan gembung lemas berlipatan,
// leher terpuntir, ikatan tali terang + simpul + dua ujung tali menjuntai
// — terbaca satu-satu kantung sampah terikat, bukan vas/guci.
const stSack = (mats: { sack: THREE.Material; fold: THREE.Material; tie: THREE.Material }, s = 1) => {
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



// ---- PROP INTI: sabut berserat, tempurung mangkuk, arang, karung ----
type StMats = {
  sabut: THREE.Material; sabutDark: THREE.Material; sabutLight: THREE.Material;
  shell: THREE.Material; shellIn: THREE.Material; arang: THREE.Material; arangEdge: THREE.Material;
  ash: THREE.Material; karung: THREE.Material; karungDark: THREE.Material; tie: THREE.Material;
  nutGreen: THREE.Material; nutBrown: THREE.Material; mold: THREE.Material;
};
// Tekstur serat sabut: ratusan garis serat cokelat rapat searah melengkung
// di atas dasar cokelat — permukaan terbaca massa serat menyatu, bukan
// bola polos dan bukan lidi mencuat.
const stSabutTex = () => CT.paint.ctex("st-sabut-fiber", 512, 512, (g, r) => {
  g.fillStyle = "#8a5f30"; g.fillRect(0, 0, 512, 512);
  const cols = ["#6e4a24", "#7d5529", "#9a6f3c", "#b0824c", "#c49a5e", "#5d3e1e"];
  for (let i = 0; i < 900; i++) {
    g.strokeStyle = cols[Math.floor(r() * cols.length) % cols.length];
    g.lineWidth = 1 + r() * 2.2;
    g.globalAlpha = 0.55 + r() * 0.45;
    const x = r() * 512, y = r() * 512, len = 40 + r() * 90, bend = (r() - 0.5) * 26;
    g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + bend, y + len * 0.5, x + bend * 1.6, y + len);
    g.stroke();
  }
  g.globalAlpha = 1;
});
// Sabut kelapa: belahan sabut melengkung seperti mangkuk tebal berserat —
// massa cokelat kasar MENYATU (beberapa lobus tumpang tindih bertekstur
// serat) + serat-serat PENDEK rapat yang menempel mengikuti permukaan,
// searah melengkung turun. Bukan tumpukan lidi/ranting mencuat laba-laba.
const stSabut = (m: StMats, s = 1, seed = 1) => {
  const g = new THREE.Group();
  const lobes: [number, number, number, number, number, number, number][] = [
    // x, y, z, r, sx, sy, sz
    [0, 0.17, 0, 0.30, 1.35, 0.62, 1.05],
    [-0.26, 0.12, 0.10, 0.22, 1.20, 0.55, 0.95],
    [0.27, 0.13, -0.07, 0.23, 1.20, 0.57, 0.95],
    [0.04, 0.30, 0.02, 0.21, 1.30, 0.52, 0.95],
    [-0.10, 0.24, -0.16, 0.19, 1.15, 0.50, 0.90],
  ];
  for (const [lx, ly, lz, lr, sx, sy, sz] of lobes) {
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(lr, 13, 10), m.sabutDark);
    lobe.scale.set(sx, sy, sz); lobe.position.set(lx, ly, lz);
    lobe.rotation.y = stRand(seed + lx * 31 + lz * 17) * 6.28;
    lobe.castShadow = true; g.add(lobe);
  }
  // belahan sabut melengkung di permukaan: cangkang mangkuk tebal berserat
  for (let i = 0; i < 3; i++) {
    const a = stRand(seed * 7 + i * 13) * Math.PI * 2;
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(0.30, 14, 8, stRand(seed + i * 3) * 3, 2.0, Math.PI * 0.30, Math.PI * 0.42), m.sabut);
    shell.scale.set(1.25, 0.72, 1.0);
    shell.position.set(Math.cos(a) * 0.10, 0.20 + i * 0.05, Math.sin(a) * 0.08);
    shell.rotation.set((stRand(seed * 3 + i) - 0.5) * 0.7, a, (stRand(seed * 5 + i) - 0.5) * 0.7);
    shell.castShadow = true; g.add(shell);
  }
  // serat pendek rapat menempel permukaan, melengkung turun mengikuti massa
  for (let i = 0; i < 64; i++) {
    const a = stRand(seed * 13 + i * 7) * Math.PI * 2;
    const rr = 0.04 + stRand(seed * 7 + i * 3) * 0.30;
    const x0 = Math.cos(a) * rr * 1.25, z0 = Math.sin(a) * rr * 0.95;
    const y0 = 0.40 - rr * 0.62 + stRand(seed * 5 + i * 11) * 0.05;
    const len = 0.13 + stRand(seed * 3 + i * 17) * 0.11;
    const yaw = a + (stRand(seed + i * 19) - 0.5) * 0.9;
    stBladeGroup(g, i % 3 === 0 ? m.sabutLight : m.sabut, [x0, y0, z0], yaw, len, 0.012, 0.085, 0.020, 0.010);
  }
  g.scale.setScalar(s);
  return g;
};
// Tekstur batok tempurung: cokelat gelap berurat serat halus memanjang
// dengan variasi terang-gelap (gradasi kedalaman, acuan foto realistis).
const stShellTex = () => CT.paint.ctex("st-shell-grain", 512, 512, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, "#7a4e2c"); grad.addColorStop(0.5, "#5d3a22"); grad.addColorStop(1, "#452a18");
  g.fillStyle = grad; g.fillRect(0, 0, 512, 512);
  const cols = ["#3a2412", "#6b4526", "#8a5f38", "#2e1c0e", "#9a6f42"];
  for (let i = 0; i < 700; i++) {
    g.strokeStyle = cols[Math.floor(r() * cols.length) % cols.length];
    g.lineWidth = 0.8 + r() * 1.8; g.globalAlpha = 0.4 + r() * 0.5;
    const x = r() * 512, y = r() * 512, len = 30 + r() * 80, bend = (r() - 0.5) * 20;
    g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + bend, y + len * 0.5, x + bend * 1.5, y + len); g.stroke();
  }
  g.globalAlpha = 1;
});
// Tekstur arang: hitam berretak dengan faset abu gelap dan kilau tepi.
const stArangTex = () => CT.paint.ctex("st-arang-crack", 512, 512, (g, r) => {
  g.fillStyle = "#14161a"; g.fillRect(0, 0, 512, 512);
  const cols = ["#23262c", "#2e323a", "#0c0e11", "#3a3f47", "#1c1f24"];
  for (let i = 0; i < 260; i++) { // faset patahan
    g.fillStyle = cols[Math.floor(r() * cols.length) % cols.length];
    g.globalAlpha = 0.5 + r() * 0.5;
    const x = r() * 512, y = r() * 512, w = 18 + r() * 60, h = 10 + r() * 36;
    g.beginPath();
    g.moveTo(x, y); g.lineTo(x + w, y + (r() - 0.5) * 14); g.lineTo(x + w * 0.8, y + h); g.lineTo(x + w * 0.15, y + h * 0.9);
    g.closePath(); g.fill();
  }
  for (let i = 0; i < 240; i++) { // retakan terang tipis
    g.strokeStyle = r() > 0.5 ? "#4a5058" : "#08090b";
    g.lineWidth = 0.8 + r() * 1.4; g.globalAlpha = 0.5 + r() * 0.5;
    const x = r() * 512, y = r() * 512, len = 16 + r() * 54, a = r() * Math.PI;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
  }
  g.globalAlpha = 1;
});
// Tekstur kelapa muda: hijau bergradasi dengan garis memanjang samar dan
// bercak cokelat tipis (acuan foto: terang di sisi cahaya, dalam di bayangan).
const stNutGreenTex = () => CT.paint.ctex("st-nut-green-grad", 512, 512, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, "#4e8a38"); grad.addColorStop(0.35, "#79b854");
  grad.addColorStop(0.62, "#5f9e46"); grad.addColorStop(1, "#3f7029");
  g.fillStyle = grad; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 320; i++) {
    g.strokeStyle = r() > 0.5 ? "#8fca68" : "#477d30";
    g.lineWidth = 0.8 + r() * 1.6; g.globalAlpha = 0.25 + r() * 0.35;
    const x = r() * 512, y = r() * 512, len = 40 + r() * 110;
    g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + (r() - 0.5) * 14, y + len * 0.5, x + (r() - 0.5) * 20, y + len); g.stroke();
  }
  for (let i = 0; i < 46; i++) { // bercak cokelat tipis alami
    g.fillStyle = "#7a6a34"; g.globalAlpha = 0.10 + r() * 0.16;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 4 + r() * 16, 3 + r() * 9, r() * 3, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
});
// Tempurung kelapa asli: belahan batok keras setengah bola TIDAK sempurna,
// diameter proporsional terhadap kelapa utuh, bibir belahan tidak rata
// dengan ketebalan batok terbaca, luar cokelat gelap kasar bertekstur,
// dalam sedikit lebih terang berurat, sisa serat sabut menempel di luar.
// Bukan deretan mangkuk tanah liat sempurna.
const stTempurung = (m: StMats, s = 1, seed = 1) => {
  const g = new THREE.Group();
  const R = 0.19;
  const outer = new THREE.Mesh(new THREE.SphereGeometry(R, 18, 12, 0, Math.PI * 2, Math.PI * 0.46, Math.PI * 0.54), m.shell);
  outer.scale.set(1.02, 0.90, 0.95); outer.position.y = R * 0.92; outer.castShadow = true; g.add(outer);
  const inner = new THREE.Mesh(new THREE.SphereGeometry(R * 0.90, 18, 12, 0, Math.PI * 2, Math.PI * 0.46, Math.PI * 0.54),
    new THREE.MeshBasicMaterial({ map: stShellTex(), color: "#c8a878", side: THREE.BackSide }));
  inner.scale.set(1.02, 0.90, 0.95); inner.position.y = R * 0.94; g.add(inner);
  // bibir belahan tidak rata: segmen-segmen kecil naik-turun mengelilingi
  // mulut, ketebalan batok terbaca sebagai pita gelap di tepi
  const rimY = R * 0.92 + Math.cos(Math.PI * 0.46) * R * 0.90;
  const rimR = Math.sin(Math.PI * 0.46) * R;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.020 + stRand(seed * 7 + i * 13) * 0.020, 0.034), m.shellIn);
    seg.position.set(Math.cos(a) * rimR * 1.01, rimY + (stRand(seed * 3 + i * 11) - 0.5) * 0.022, Math.sin(a) * rimR * 0.94);
    seg.rotation.y = -a; seg.rotation.z = (stRand(seed + i * 17) - 0.5) * 0.35;
    g.add(seg);
  }
  // sisa serat sabut pendek menempel di permukaan luar batok
  for (let i = 0; i < 16; i++) {
    const a = stRand(seed * 11 + i * 7) * Math.PI * 2;
    const v = 0.25 + stRand(seed * 5 + i * 13) * 0.65;
    const rr = R * Math.sin(Math.PI * (0.10 + v * 0.42));
    stBladeGroup(g, i % 3 === 0 ? m.sabutLight : m.sabut,
      [Math.cos(a) * rr, 0.03 + v * R * 0.95, Math.sin(a) * rr * 0.95],
      a + Math.PI / 2 + (stRand(seed + i * 19) - 0.5) * 0.8, 0.07 + stRand(seed * 3 + i) * 0.05, 0.006, 0.035, 0.014, 0.007);
  }
  // tiga mata tunas di dasar luar batok
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.020, 7, 6), m.shellIn);
    dot.scale.set(1, 0.5, 1);
    dot.position.set(Math.cos(a) * 0.055, 0.018, Math.sin(a) * 0.055); g.add(dot);
  }
  g.scale.setScalar(s);
  return g;
};
// Arang tempurung: campuran pecahan belahan batok hitam berongga dan
// bongkahan sudut bertekstur retak (acuan foto), tepi patahan abu terang
// — bukan batu hitam generik, bukan mangkuk hitam sempurna.
const stArang = (m: StMats, s = 1, seed = 1) => {
  const g = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const a = stRand(seed * 11 + i * 7) * Math.PI * 2;
    const piece = new THREE.Mesh(new THREE.SphereGeometry(0.11 + stRand(seed + i * 3) * 0.05, 12, 8, 0, Math.PI * (0.9 + stRand(seed * 3 + i) * 0.7), Math.PI * 0.55, Math.PI * 0.45), m.arang);
    piece.scale.set(1, 0.85, 1);
    piece.position.set(Math.cos(a) * 0.10, 0.06 + (i % 3) * 0.055, Math.sin(a) * 0.09);
    piece.rotation.set((stRand(seed * 5 + i) - 0.5) * 1.1, a, (stRand(seed * 7 + i) - 0.5) * 1.1);
    piece.castShadow = true; g.add(piece);
  }
  for (let i = 0; i < 6; i++) { // bongkahan arang bersudut retak-retak
    const a = stRand(seed * 13 + i * 9) * Math.PI * 2;
    const chunk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075 + stRand(seed * 3 + i * 7) * 0.045, 0), m.arang);
    chunk.scale.set(1.25, 0.8, 0.95);
    chunk.position.set(Math.cos(a) * 0.13, 0.05 + (i % 2) * 0.07, Math.sin(a) * 0.11);
    chunk.rotation.set(stRand(seed + i * 11) * 3, stRand(seed * 7 + i) * 3, stRand(seed * 5 + i * 3) * 3);
    chunk.castShadow = true; g.add(chunk);
  }
  g.scale.setScalar(s);
  return g;
};
// Karung goni berisi: badan gembung, mulut terbuka memperlihatkan isi
// (sabut berserat / arang hitam / sabut berjamur), ikatan tali di leher.
const stKarung = (m: StMats, isi: "sabut" | "arang" | "jamur", s = 1, seed = 1) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 11), m.karung);
  body.scale.set(1.02, 1.12, 0.94); body.position.y = 0.44; body.castShadow = true; g.add(body);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.40, 0.10, 14), m.karungDark);
  base.position.y = 0.05; g.add(base);
  for (let k = 0; k < 5; k++) { // jahitan/lipatan karung vertikal
    const a = (k / 5) * Math.PI * 2 + 0.4;
    const fold = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.62, 0.022), m.karungDark);
    fold.position.set(Math.cos(a) * 0.415, 0.46, Math.sin(a) * 0.385);
    fold.rotation.z = Math.cos(a) * 0.16; fold.rotation.x = -Math.sin(a) * 0.16;
    g.add(fold);
  }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.36, 0.22, 14, 1, true),
    new THREE.MeshBasicMaterial({ color: "#b89a68", side: THREE.DoubleSide }));
  neck.position.y = 0.92; g.add(neck);
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.315, 0.030, 7, 18), m.tie);
  tie.rotation.x = Math.PI / 2; tie.position.y = 0.84; g.add(tie);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 7), m.tie);
  knot.position.set(0.32, 0.84, 0.08); g.add(knot);
  if (isi === "sabut") { const top = stSabut(m, 1.05, seed); top.position.y = 0.86; g.add(top); }
  else if (isi === "arang") { const top = stArang(m, 1.05, seed); top.position.y = 0.88; g.add(top); }
  else {
    const top = stSabut(m, 1.0, seed); top.position.y = 0.84; g.add(top);
    for (let i = 0; i < 9; i++) { // bercak jamur hijau-abu di sabut basah
      const spot = new THREE.Mesh(new THREE.SphereGeometry(0.07 + stRand(seed + i * 7) * 0.06, 8, 6), m.mold);
      spot.scale.set(1.3, 0.45, 1);
      spot.position.set((stRand(seed * 3 + i * 11) - 0.5) * 0.55, 1.08 + stRand(seed + i * 5) * 0.14, (stRand(seed * 7 + i * 13) - 0.5) * 0.45);
      g.add(spot);
    }
  }
  g.scale.setScalar(s);
  return g;
};
// Kelapa utuh: bulat agak oval ujung TUMPUL khas kelapa (bukan lonjong
// runcing seperti mangga). Hijau muda: kulit halus, bekas tangkai kecil
// tumpul di puncak, tiga garis faset samar memanjang. Tua cokelat: sabut
// berserat masih menempel di permukaan + tiga mata tunas di ujung.
const stKelapa = (m: StMats, hijau: boolean, s = 1) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 13), hijau ? m.nutGreen : m.nutBrown);
  body.scale.set(0.96, 1.07, 0.96); body.position.y = 0.27; body.castShadow = true; g.add(body);
  if (hijau) {
    // mahkota tangkai (calyx) bergerigi seperti acuan foto: cakram pipih
    // hijau tua + kelopak-kelopak kecil melingkar + puntung tangkai tumpul
    const calyx = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.085, 0.035, 14), m.sabutDark);
    calyx.position.y = 0.535; g.add(calyx);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), m.nutGreen);
      petal.scale.set(1.25, 0.38, 0.85);
      petal.position.set(Math.cos(a) * 0.105, 0.535, Math.sin(a) * 0.105);
      petal.rotation.y = -a; g.add(petal);
    }
    const scar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.035, 12), m.sabutLight);
    scar.position.y = 0.565; g.add(scar);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.040, 0.12, 8), m.sabutDark);
    stem.position.set(0.025, 0.62, 0); stem.rotation.z = -0.35; g.add(stem);
    // tiga faset samar memanjang dari puncak ke bawah (ciri kelapa muda)
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.6;
      stBladeGroup(g, m.sabutLight,
        [Math.cos(a) * 0.07, 0.52, Math.sin(a) * 0.07], a, 0.30, -0.02, 0.34, 0.016, 0.008);
    }
  } else {
    // serat sabut pendek menempel mengikuti permukaan kelapa tua
    for (let i = 0; i < 40; i++) {
      const a = stRand(i * 7 + 3) * Math.PI * 2;
      const v = 0.15 + stRand(i * 11 + 5) * 0.75; // ketinggian relatif
      const rr = 0.245 * Math.sin(Math.PI * (0.12 + v * 0.76));
      const x0 = Math.cos(a) * rr, z0 = Math.sin(a) * rr;
      const y0 = 0.06 + v * 0.44;
      stBladeGroup(g, i % 3 === 0 ? m.sabutLight : m.sabut, [x0, y0, z0], a + Math.PI / 2 + (stRand(i * 13) - 0.5) * 0.8,
        0.10 + stRand(i * 17) * 0.07, 0.008, 0.05, 0.016, 0.008);
    }
    // tiga mata tunas gelap di ujung atas
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.030, 8, 7), m.shell);
      eye.scale.set(1, 0.55, 1);
      eye.position.set(Math.cos(a) * 0.075, 0.535, Math.sin(a) * 0.075);
      g.add(eye);
    }
    const scar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.03, 10), m.sabutDark);
    scar.position.y = 0.55; g.add(scar);
  }
  g.scale.setScalar(s);
  return g;
};

const stInit = (w: World) => {
  const st = ST.st = CT.stage(w, { light: "day" });
  // ---- TERRAIN: pekarangan tanah padat Darto + Tetangga, rumput terang ----
  const tg = new THREE.PlaneGeometry(90, 90, 150, 150);
  tg.rotateX(-Math.PI / 2);
  const pos = tg.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const cDip = new THREE.Color("#57a83e"), cCrest = new THREE.Color("#8fd95e"), cc = new THREE.Color();
  const cYard = new THREE.Color("#c8ad7c"), cc2 = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i) - 10;
    const h = stH(x, z);
    pos.setY(i, h);
    cc.copy(cDip).lerp(cCrest, stClamp01((h + 0.3) / 1.3));
    const yard = (1 - stSmooth((Math.abs(x - 1.5) - 11.5) / 3)) * (1 - stSmooth((Math.abs(z + 3.6) - 4.8) / 1.8));
    if (yard > 0) { cc2.copy(cYard); cc.lerp(cc2, yard * 0.70); }
    col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
  }
  tg.setAttribute("color", new THREE.BufferAttribute(col, 3));
  tg.computeVertexNormals();
  const terrain = new THREE.Mesh(tg, CT.mat("st-terrain", { vertexColors: true, color: "#ffffff" }));
  terrain.position.set(0, 0, -10); terrain.receiveShadow = true;
  st.add(terrain);

  const b = CT.batch();
  const treeMats: StTreeMats = {
    trunk: CT.mat("st-trunk", { color: "#b0814f", emissive: "#4a3016" }), trunkDark: CT.mat("st-trunk-dark", { color: "#8a6538", emissive: "#38240f" }),
    dark: CT.mat("st-leaf-dark", "#2f7d2e"), mid: CT.mat("st-leaf-mid", "#3f9e35"), light: CT.mat("st-leaf-light", "#63c74a"),
  };
  const bananaMats: StTreeMats = {
    trunk: CT.mat("st-banana-trunk", { color: "#6db33f", emissive: "#2e521c" }),
    trunkDark: CT.mat("st-banana-sheath", { color: "#4f9430", emissive: "#224414", side: THREE.DoubleSide }),
    dark: CT.mat("st-banana-dark", { color: "#357f27", emissive: "#183d10" }),
    mid: CT.mat("st-banana-mid", { color: "#4da332", emissive: "#214a14" }),
    light: CT.mat("st-banana-light", { color: "#6fbf3e", emissive: "#2c5a18" }),
    fruit: CT.mat("st-banana-fruit", "#d9c84a"),
  };
  const coconutMats: StTreeMats & { nut: THREE.Material } = {
    trunk: CT.mat("st-coconut-trunk", { color: "#c49a68", emissive: "#5a3c1c" }),
    trunkAlt: CT.mat("st-coconut-trunk-alt", { color: "#a87f52", emissive: "#4a3016" }),
    trunkDark: CT.mat("st-coconut-ring", { color: "#7d5a36", emissive: "#33200e" }),
    dark: CT.mat("st-coconut-dark", "#45963f"), mid: CT.mat("st-coconut-mid", "#57b84a"), light: CT.mat("st-coconut-light", "#84cc5e"),
    nut: CT.mat("st-coconut-nut", "#c2cf52"),
  };
  const woodMat = CT.mat("st-wood", "#8a6d3b"), woodDark = CT.mat("st-wood-dark", "#6b4a2e");
  const M: StMats = {
    sabut: CT.mat("st-sabut", { color: "#9a6a38", emissive: "#3d2812", map: stSabutTex() }),
    sabutDark: CT.mat("st-sabut-dark", { color: "#a87c4a", emissive: "#2c1c0c", map: stSabutTex() }),
    sabutLight: CT.mat("st-sabut-light", { color: "#c49a5e", emissive: "#4a3016" }),
    shell: CT.mat("st-shell", { color: "#8a6a4a", emissive: "#241408", map: stShellTex() }),
    shellIn: CT.mat("st-shell-in", { color: "#a4743f", emissive: "#3d2812" }),
    arang: CT.mat("st-arang", { color: "#9aa0a8", emissive: "#05070a", map: stArangTex() }),
    arangEdge: CT.mat("st-arang-edge", { color: "#8f97a3", emissive: "#3a3f47" }),
    ash: CT.mat("st-ash", { color: "#b9b4a8", emissive: "#5a564c" }),
    karung: CT.mat("st-karung", { color: "#c2a878", emissive: "#4a3a20" }),
    karungDark: CT.mat("st-karung-dark", { color: "#9a7f52", emissive: "#382a14" }),
    tie: CT.mat("st-tie", { color: "#8a6d3b", emissive: "#33250e" }),
    nutGreen: CT.mat("st-nut-green", { color: "#b8d89a", emissive: "#24400f", map: stNutGreenTex() }),
    nutBrown: CT.mat("st-nut-brown", { color: "#9a6f3c", emissive: "#33200e", map: stSabutTex() }),
    mold: CT.mat("st-mold", { color: "#7a8a6a", emissive: "#2e3826" }),
  };

  // ---- RUMAH DARTO (barat laut) + RUMAH TETANGGA (timur laut) ----
  const roofMat = CT.mat("st-roof", "#b03a2a");
  const winMat = new THREE.MeshBasicMaterial({ color: "#bfe3f2" });
  const house = (hx: number, hz: number, wdt: number, wall: string, door: string) => {
    const g = new THREE.Group();
    const walls = new THREE.Mesh(new THREE.BoxGeometry(wdt, 2.9, 4.0), CT.mat(`st-house-${hx}`, wall));
    walls.position.y = 1.45; walls.castShadow = true; g.add(walls);
    for (const sgn of [-1, 1]) {
      const roof = new THREE.Mesh(new THREE.BoxGeometry(wdt + 1.0, 0.15, 3.1), roofMat);
      roof.position.set(0, 3.65, sgn * 1.22); roof.rotation.x = sgn * 0.60; roof.castShadow = true; g.add(roof);
      for (let i = -8; i <= 8; i++) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 3.1), CT.mat("st-roof-rib", "#8e2f22"));
        rib.position.set(i * (wdt / 16), 3.72, sgn * 1.22); rib.rotation.x = sgn * 0.60; g.add(rib);
      }
    }
    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, wdt + 1.0, 8), CT.mat("st-ridge", "#8e2f22"));
    ridge.rotation.z = Math.PI / 2; ridge.position.y = 4.48; g.add(ridge);
    stBox(g, CT.mat("st-terrace", "#b9b4a8"), wdt, 0.15, 1.5, 0, 0.075, 2.65);
    for (const px of [-wdt / 2 + 0.4, 0, wdt / 2 - 0.4]) stBox(g, woodMat, 0.15, 2.5, 0.15, px, 1.35, 3.25);
    const porch = stBox(g, roofMat, wdt + 0.4, 0.11, 1.9, 0, 2.66, 2.75); porch.rotation.x = 0.20;
    const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.05, 0.09), CT.mat(`st-door-${hx}`, door));
    doorMesh.position.set(-wdt / 4, 1.06, 2.04); g.add(doorMesh);
    for (const wx of [wdt / 4, wdt / 2 - 0.85]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.08), winMat);
      win.position.set(wx, 1.75, 2.04); g.add(win);
      stBox(g, woodDark, 1.1, 0.09, 0.10, wx, 2.30, 2.06);
      stBox(g, woodDark, 0.09, 1.1, 0.10, wx, 1.75, 2.06);
    }
    g.position.set(hx, 0, hz);
    st.add(g);
    return g;
  };
  house(-4.5, -10.6, 7.2, "#f6e8c8", "#2e6b34");
  house(10.8, -10.2, 5.6, "#f6d9b8", "#7a4a2a");

  // ---- POHON KELAPA model still 14 (semua sama persis) + pisang + rindang ----
  // batang di tanah bebas, jauh dari tapak atap kedua rumah
  stCoconut(b, coconutMats, -9.6, -6.4, 5.2, 61);
  stCoconut(b, coconutMats, -0.6, -7.6, 5.6, 62);
  stCoconut(b, coconutMats, 2.6, -8.2, 4.9, 63);
  stCoconut(b, coconutMats, 5.4, -6.8, 5.4, 64);
  stCoconut(b, coconutMats, 8.0, -6.2, 5.0, 65);
  stCoconut(b, coconutMats, 13.6, -5.6, 5.7, 66);
  stCoconut(b, coconutMats, -11.8, -2.8, 4.7, 67);
  stCoconut(b, coconutMats, 15.8, -9.4, 6.1, 68);
  stCoconut(b, coconutMats, -7.4, -12.6, 5.9, 69);
  stCoconut(b, coconutMats, 6.8, -11.8, 5.5, 70);
  stBanana(b, bananaMats, -8.8, -3.6, 5.0, 41);
  stTree(b, treeMats, 14.6, -1.8, 6.6, 31);
  stTree(b, treeMats, -13.5, -9.5, 7.4, 33);
  stBush(b, treeMats, -7.6, -7.8, 1.1, 51);
  stBush(b, treeMats, 7.0, -6.9, 0.95, 53);
  stBush(b, treeMats, 12.6, -7.6, 1.15, 55);

  // ---- PAGAR BAMBU pembatas dua pekarangan (x = 6.4) ----
  const fenceMat = CT.mat("st-fence", "#a8895a");
  for (let z = -7.6; z <= 0.6; z += 0.55) {
    if (z > -2.6 && z < -1.2) continue; // celah jalan antar pekarangan
    b.add(new THREE.CylinderGeometry(0.04, 0.045, 1.15, 6), fenceMat, stMat4(6.4, 0.57, z, 1, 1, 1, 0));
  }
  for (const [z0, z1] of [[-7.6, -2.6], [-1.2, 0.6]] as [number, number][]) {
    CT.box(b, fenceMat, [6.36, 0.48, z0], [6.44, 0.55, z1]);
    CT.box(b, fenceMat, [6.36, 0.94, z0], [6.44, 1.01, z1]);
  }

  // ---- JEMURAN SABUT: dua rak tiang + palang, sabut terhampar di atasnya ----
  const jemuran = (cx: number, cz: number, seed: number) => {
    const g = new THREE.Group();
    for (const px of [-2.1, 0, 2.1]) for (const pz of [-0.55, 0.55])
      stBox(g, woodDark, 0.11, 1.05, 0.11, px, 0.52, pz);
    for (const pz of [-0.55, 0, 0.55]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 4.7, 8), woodMat);
      pole.rotation.z = Math.PI / 2; pole.position.set(0, 1.05, pz); pole.castShadow = true; g.add(pole);
    }
    for (let i = 0; i < 9; i++) {
      const clump = stSabut(M, 1.15, seed + i * 3);
      clump.position.set(-1.95 + (i % 5) * 0.98, 0.92, i < 5 ? -0.28 : 0.30);
      clump.rotation.y = stRand(seed + i * 7) * 6.28;
      g.add(clump);
    }
    g.position.set(cx, 0, cz);
    st.add(g);
    return g;
  };
  jemuran(-2.4, -5.1, 101);
  jemuran(-2.4, -6.7, 131);

  // ---- AREA PENGUPASAN: tikar, tumpukan kelapa utuh, sabut, tempurung ----
  stBox(st, CT.mat("st-tikar", "#cbb37e"), 3.4, 0.05, 2.2, 0.4, 0.025, -2.3);
  // Semua kelapa utuh MENYENTUH tikar (y=0,02 = dasar buah di permukaan
  // tikar): tidak ada baris atas yang melayang tanpa penopang (koreksi
  // pengguna 14 Des 14:36 "Still 2 kelapanya kok mengambang").
  for (let i = 0; i < 9; i++) {
    const nut = stKelapa(M, i % 3 !== 2, 0.82);
    nut.position.set(-1.15 + (i % 3) * 0.62, 0.02, -3.05 + Math.floor(i / 3) * 0.55);
    nut.rotation.z = (stRand(i * 7) - 0.5) * 0.5;
    st.add(nut);
  }
  const sabutPile = stSabut(M, 1.7, 201); sabutPile.position.set(1.55, 0.02, -2.0); st.add(sabutPile);
  const sabutPile2 = stSabut(M, 1.35, 207); sabutPile2.position.set(1.15, 0.02, -2.95); st.add(sabutPile2);
  // tempurung hasil belah: sedikit, berserak wajar di tikar (bukan deretan mangkuk)
  for (const [sx, sy, sz, srz] of [[2.45, 0.02, -3.0, 0.15], [2.85, 0.02, -2.75, 2.9], [2.6, 0.16, -3.25, 0.4], [3.05, 0.02, -3.3, -0.2]] as [number, number, number, number][]) {
    const shell = stTempurung(M, 1.05, 211 + sx * 10);
    shell.position.set(sx, sy, sz);
    shell.rotation.y = stRand(sx * 11) * 6.28;
    shell.rotation.z = srz;
    st.add(shell);
  }
  // tunggak pengupasan + parang tertancap di samping (tidak dipegang)
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.36, 0.55, 12), woodDark);
  stump.position.set(0.35, 0.28, -1.75); stump.castShadow = true; st.add(stump);
  const stumpTop = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.04, 12), CT.mat("st-stump-top", "#d9bc8a"));
  stumpTop.position.set(0.35, 0.57, -1.75); st.add(stumpTop);

  // ---- DRUM ARANG bekas 200 L: badan berkarat, tutup rapat, cerobong ----
  const drum = new THREE.Group();
  // Dinding drum: material sendiri agar bisa jadi TRANSPARAN gaya X-ray
  // saat beat penjelasan (arahan pengguna 14 Des 14:37) — siluet drum
  // tetap terbaca dari rusuk, tutup, cerobong, dan alas yang tetap pekat.
  const drumMat = new THREE.MeshLambertMaterial({
    color: "#4a6a8a", emissive: "#1a2c3d", transparent: true, opacity: 1,
  });
  ST.drumWallMat = drumMat;
  const drumRust = CT.mat("st-drum-rust", { color: "#8a5a34", emissive: "#33200e" });
  const drumBody = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.18, 20, 1, true), drumMat);
  drumBody.position.y = 0.66; drumBody.castShadow = true; drum.add(drumBody);
  for (const ry of [0.30, 0.66, 1.02]) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.465, 0.028, 7, 24), drumRust);
    rib.rotation.x = Math.PI / 2; rib.position.y = ry; drum.add(rib);
  }
  for (let i = 0; i < 5; i++) { // bercak karat di badan drum
    const patch = new THREE.Mesh(new THREE.CircleGeometry(0.10 + stRand(i * 7) * 0.09, 9), drumRust);
    const a = 0.6 + i * 1.15;
    patch.position.set(Math.cos(a) * 0.465, 0.35 + (i % 3) * 0.3, Math.sin(a) * 0.465);
    patch.rotation.y = -a + Math.PI / 2;
    drum.add(patch);
  }
  const drumLid = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.48, 0.10, 20), drumRust);
  drumLid.position.y = 1.30; drumLid.castShadow = true; drum.add(drumLid);
  const lidHandle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.028, 6, 14, Math.PI), woodDark);
  lidHandle.position.y = 1.36; drum.add(lidHandle);
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.10, 0.62, 12), drumRust);
  chimney.position.set(0.30, 1.58, -0.12); chimney.castShadow = true; drum.add(chimney);
  const drumBase = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.66, 0.16, 18), CT.mat("st-drum-base", "#8a7a5e"));
  drumBase.position.y = 0.08; drum.add(drumBase);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.075, 12),
    new THREE.MeshBasicMaterial({ color: "#ff9a3a", transparent: true, opacity: 0.9 }));
  glow.rotation.x = -Math.PI / 2; glow.position.set(0.30, 1.90, -0.12); drum.add(glow);
  ST.drumGlow = glow;
  drum.position.set(3.7, 0, -5.0);
  st.add(drum);
  // ---- INTERIOR DRUM (X-ray beat penjelasan, arahan pengguna 14:37) ----
  // Terlihat hanya saat dinding drum transparan: lapisan bawah tempurung
  // cokelat, tengah membara oranye-merah, atas arang hitam jadi — proses
  // tempurung berubah arang karena udara terbatas, tanpa label diagram.
  const interior = new THREE.Group();
  const emberMatA = new THREE.MeshBasicMaterial({ color: "#f2701e" });
  const emberMatB = new THREE.MeshBasicMaterial({ color: "#d93a1e" });
  const emberMatC = new THREE.MeshBasicMaterial({ color: "#ffb03a" });
  ST.drumEmbers = [];
  // lapisan tempurung cokelat (bawah, belum berubah) bertumpuk menyentuh;
  // belahan batok sederhana tanpa segmen bibir agar tidak bergerigi di
  // close-up X-ray: luar cokelat gelap bertekstur, dalam lebih terang.
  const innerShell = (sc: number) => {
    const g = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 11, 0, Math.PI * 2, Math.PI * 0.44, Math.PI * 0.56), M.shell);
    outer.scale.set(1.02, 0.92, 0.95); outer.position.y = 0.175; outer.castShadow = true; g.add(outer);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.172, 16, 11, 0, Math.PI * 2, Math.PI * 0.44, Math.PI * 0.56),
      new THREE.MeshBasicMaterial({ map: stShellTex(), color: "#c8a878", side: THREE.BackSide }));
    inner.scale.set(1.02, 0.92, 0.95); inner.position.y = 0.178; g.add(inner);
    g.scale.setScalar(sc);
    return g;
  };
  for (const [ly, n, sc] of [[0.08, 3, 0.88], [0.30, 3, 0.85]] as [number, number, number][]) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ly * 4;
      const shell = innerShell(sc);
      shell.position.set(Math.cos(a) * 0.16, ly, Math.sin(a) * 0.16);
      shell.rotation.y = a + 0.6;
      shell.rotation.z = (i % 2 ? 0.3 : -0.25);
      interior.add(shell);
    }
    const mid = innerShell(sc);
    mid.position.set(0, ly + 0.06, 0); mid.rotation.z = 0.55;
    interior.add(mid);
  }
  // lapisan membara: bongkahan tempurung gosong + bara menyala di antaranya
  for (let i = 0; i < 9; i++) {
    const a = stRand(i * 13 + 2) * Math.PI * 2;
    const rr = stRand(i * 7 + 1) * 0.26;
    const ember = new THREE.Mesh(new THREE.DodecahedronGeometry(0.052 + stRand(i * 3) * 0.038, 0),
      [emberMatA, emberMatB, emberMatC][i % 3]);
    ember.scale.set(1.3, 0.75, 1);
    ember.position.set(Math.cos(a) * rr, 0.56 + (i % 3) * 0.08, Math.sin(a) * rr);
    ember.rotation.set(stRand(i * 5) * 3, stRand(i * 11) * 3, 0);
    interior.add(ember); ST.drumEmbers.push(ember);
  }
  const glowCore = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 9),
    new THREE.MeshBasicMaterial({ color: "#e86a2a", transparent: true, opacity: 0.32, depthWrite: false }));
  glowCore.scale.set(1.15, 0.55, 1.15); glowCore.position.y = 0.60;
  interior.add(glowCore);
  // lapisan atas: arang hitam jadi (pecahan batok berongga)
  for (const [ax, ay, az, asc] of [[-0.15, 0.80, 0.07, 0.85], [0.16, 0.82, -0.05, 0.82], [0.0, 0.95, 0.04, 0.78]] as [number, number, number, number][]) {
    const ar = stArang(M, asc, 1301 + ax * 100);
    ar.position.set(ax, ay, az);
    interior.add(ar);
  }
  interior.position.set(3.7, 0, -5.0);
  interior.visible = false;
  st.add(interior); ST.drumInterior = interior;
  // tumpukan tempurung siap arang di samping drum: bertumpuk tidak beraturan
  for (const [sx, sy, sz, srz] of [[2.5, 0.02, -4.7, 0.1], [2.9, 0.02, -4.45, 3.0], [2.65, 0.15, -4.85, 0.35], [3.05, 0.02, -4.9, -0.25], [2.8, 0.26, -4.65, 0.2]] as [number, number, number, number][]) {
    const shell = stTempurung(M, 1.1, 311 + sx * 10);
    shell.position.set(sx, sy, sz);
    shell.rotation.y = stRand(sx * 13 + 4) * 6.28;
    shell.rotation.z = srz;
    st.add(shell);
  }
  // arang jadi di tampah bambu dekat drum
  const tampah = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.48, 0.10, 18), CT.mat("st-tampah", "#cbb37e"));
  tampah.position.set(4.85, 0.30, -4.1); tampah.castShadow = true; st.add(tampah);
  stBox(st, woodDark, 0.09, 0.26, 0.09, 4.55, 0.13, -4.35);
  stBox(st, woodDark, 0.09, 0.26, 0.09, 5.15, 0.13, -3.85);
  const arangTampah = stArang(M, 1.15, 301); arangTampah.position.set(4.85, 0.36, -4.1); st.add(arangTampah);

  // ---- KARUNG hasil: sabut kering (barat) + arang (timur dekat drum) ----
  const karungSabutPos: [number, number][] = [[-4.6, -2.7], [-3.7, -2.85], [-4.15, -1.85], [-4.15, -2.7]];
  karungSabutPos.forEach(([kx, kz], i) => {
    const sk = stKarung(M, "sabut", 1.05, 401 + i * 7);
    sk.position.set(kx, i === 3 ? 0.92 : 0, kz);
    sk.rotation.y = stRand(i * 11) * 1.4;
    st.add(sk);
  });
  const karungArangPos: [number, number][] = [[5.15, -2.6], [4.35, -2.35], [4.8, -1.6]];
  karungArangPos.forEach(([kx, kz], i) => {
    const sk = stKarung(M, "arang", 1.0, 501 + i * 7);
    sk.position.set(kx, 0, kz);
    sk.rotation.y = stRand(i * 13 + 2) * 1.4;
    st.add(sk);
  });
  // kantung sampah hitam terikat di sudut pekarangan (bentuk terkunci)
  const sackMats = {
    sack: CT.mat("st-sack-black", { color: "#23262b", emissive: "#0c0d10" }),
    fold: CT.mat("st-sack-fold", { color: "#3a3f47", emissive: "#14161a" }),
    tie: CT.mat("st-sack-tie", { color: "#f2d06b", emissive: "#6b5416" }),
  };
  const blackSack = stSack(sackMats, 0.95);
  blackSack.position.set(-6.3, 0, -1.9); blackSack.rotation.y = 0.7;
  st.add(blackSack);

  // ---- PEKARANGAN TETANGGA: tumpukan bakaran + api + abu + karung jamur ----
  const burn = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const clump = stSabut(M, 1.25, 601 + i * 5);
    clump.position.set((stRand(i * 7) - 0.5) * 1.1, 0.02 + (i > 2 ? 0.34 : 0), (stRand(i * 11) - 0.5) * 0.9);
    burn.add(clump);
  }
  for (let i = 0; i < 4; i++) {
    const shell = stTempurung(M, 1.1, 611 + i * 7);
    shell.position.set((stRand(i * 13 + 2) - 0.5) * 1.3, 0.26 + (i % 3) * 0.18, (stRand(i * 17) - 0.5) * 1.0);
    shell.rotation.set((stRand(i * 3) - 0.5) * 1.6, stRand(i * 5) * 6.28, (stRand(i * 7) - 0.5) * 1.6);
    burn.add(shell);
  }
  const emberBara = new THREE.Mesh(new THREE.SphereGeometry(0.42, 11, 8),
    new THREE.MeshBasicMaterial({ color: "#e86a2a" }));
  emberBara.scale.set(1.3, 0.4, 1); emberBara.position.y = 0.16; burn.add(emberBara);
  burn.position.set(9.6, 0, -4.1);
  st.add(burn); ST.burnPile = burn;
  const fire = new THREE.Group();
  ST.flames = [];
  // Api hidup: lidah api berlapis merah-oranye-kuning menjilat tidak
  // beraturan dari bara tumpukan — bukan kerucut oranye kaku seperti tenda.
  // Tiap lidah = bentuk tetes melengkung (Shape) 3 lapis, miring bervariasi,
  // dua bidang bersilang agar terbaca dari sudut kamera mana pun.
  const flameShape = (w: number, h: number, lean: number) => {
    const sh = new THREE.Shape();
    sh.moveTo(-w, 0);
    sh.bezierCurveTo(-w * 1.05, h * 0.35, -w * 0.35 + lean * 0.4, h * 0.62, lean, h);
    sh.bezierCurveTo(w * 0.55 + lean * 0.5, h * 0.60, w * 1.0, h * 0.32, w, 0);
    sh.quadraticCurveTo(0, -h * 0.10, -w, 0);
    return new THREE.ShapeGeometry(sh, 10);
  };
  const flameMats = ["#d93a1e", "#f2701e", "#f7b733", "#ffe08a"].map((c) =>
    new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.94, side: THREE.DoubleSide, depthWrite: false }));
  for (let i = 0; i < 11; i++) {
    const hgt = 0.75 + stRand(i * 7 + 1) * 0.85;
    const wid = 0.20 + stRand(i * 11 + 2) * 0.13;
    const lean = (stRand(i * 13 + 3) - 0.5) * 0.42;
    const tongue = new THREE.Group();
    const layers: [number, number, number][] = [[1, 1, 0], [0.68, 0.74, 1], [0.40, 0.48, 2]];
    for (const [ws, hs, mi] of layers) {
      for (const ry of [0, Math.PI / 2]) {
        const fl = new THREE.Mesh(flameShape(wid * ws, hgt * hs, lean * hs), flameMats[mi]);
        fl.rotation.y = ry + stRand(i * 17 + mi) * 0.5;
        fl.position.y = 0.02 * mi;
        fl.renderOrder = 4 + mi;
        tongue.add(fl);
      }
    }
    const core = new THREE.Mesh(flameShape(wid * 0.22, hgt * 0.30, lean * 0.3), flameMats[3]);
    core.renderOrder = 7; tongue.add(core);
    tongue.position.set((stRand(i * 7 + 1) - 0.5) * 1.25, 0.30, (stRand(i * 11 + 2) - 0.5) * 0.95);
    tongue.rotation.z = (stRand(i * 19) - 0.5) * 0.22;
    fire.add(tongue);
    ST.flames.push(tongue as unknown as THREE.Mesh);
  }
  // bara menyala di dasar tumpukan: bongkahan oranye-merah berdenyut warna
  for (let i = 0; i < 8; i++) {
    const ember = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09 + stRand(i * 7) * 0.06, 0),
      new THREE.MeshBasicMaterial({ color: i % 2 ? "#f2701e" : "#d93a1e" }));
    ember.scale.set(1.3, 0.6, 1);
    ember.position.set((stRand(i * 13 + 1) - 0.5) * 1.3, 0.34 + (i % 3) * 0.10, (stRand(i * 17 + 2) - 0.5) * 1.0);
    ember.rotation.set(stRand(i * 3) * 3, stRand(i * 5) * 3, 0);
    fire.add(ember);
  }
  fire.position.set(9.6, 0, -4.1);
  st.add(fire); ST.fire = fire;
  // abu sisa bakaran: gundukan abu-abu lembut + tempurung gosong
  const ash = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const mound = new THREE.Mesh(new THREE.SphereGeometry(0.42 - i * 0.06, 11, 8), M.ash);
    mound.scale.set(1.35, 0.38, 1);
    mound.position.set((i % 2 ? 0.4 : -0.35), 0.05 + i * 0.05, (i > 1 ? 0.3 : -0.25));
    ash.add(mound);
  }
  const gosong = stArang(M, 0.9, 701); gosong.position.set(0.15, 0.14, 0.1); ash.add(gosong);
  ash.position.set(12.1, 0, -4.7);
  st.add(ash); ST.ashPile = ash;
  // karung sabut basah berjamur (twist) + lalat kecil
  const moldSack = stKarung(M, "jamur", 1.05, 801);
  moldSack.position.set(7.85, 0, -2.65); moldSack.rotation.y = 0.5;
  moldSack.visible = false; st.add(moldSack); ST.moldSack = moldSack;
  ST.flies = [];
  for (let i = 0; i < 5; i++) {
    const fly = new THREE.Mesh(new THREE.SphereGeometry(0.032, 7, 6), CT.mat("st-fly", "#2b2b2b"));
    fly.visible = false; st.add(fly); ST.flies.push(fly);
  }
  // ember air (peringatan + twist siram)
  const ember = new THREE.Group();
  const emberBody = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.23, 0.46, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: "#2a6db0", side: THREE.DoubleSide }));
  emberBody.position.y = 0.23; emberBody.castShadow = true; ember.add(emberBody);
  const emberBase = new THREE.Mesh(new THREE.CircleGeometry(0.23, 16), CT.mat("st-ember-base", "#1e4a78"));
  emberBase.rotation.x = -Math.PI / 2; emberBase.position.y = 0.02; ember.add(emberBase);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.28, 16),
    new THREE.MeshBasicMaterial({ color: "#8fd4f2", transparent: true, opacity: 0.9 }));
  water.rotation.x = -Math.PI / 2; water.position.y = 0.42; ember.add(water);
  const emberHandle = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.025, 6, 18, Math.PI), CT.mat("st-ember-handle", "#5a646e"));
  emberHandle.position.y = 0.46; ember.add(emberHandle);
  ember.position.set(2.75, 0, -3.15); ember.scale.setScalar(0.85);
  st.add(ember); ST.ember = ember;
  const pour = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, 0.85, 10),
    new THREE.MeshBasicMaterial({ color: "#8fd4f2", transparent: true, opacity: 0.75 }));
  pour.visible = false; st.add(pour); ST.pour = pour;

  // prop di tangan / panggul (posisi diatur per frame)
  const arangHand = stArang(M, 0.72, 901); arangHand.visible = false; st.add(arangHand); ST.arangHand = arangHand;
  const sabutHand = stSabut(M, 1.0, 911); sabutHand.visible = false; st.add(sabutHand); ST.sabutHand = sabutHand;
  const karungPanggul = stKarung(M, "sabut", 0.78, 921); karungPanggul.visible = false; st.add(karungPanggul); ST.karungPanggul = karungPanggul;

  // caping Pak Darto
  const caping = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.22, 16), CT.mat("st-caping", "#cbb37e"));
  caping.castShadow = true; caping.visible = false; st.add(caping); ST.caping = caping;

  CT.build(b, st);

  // ---- ASAP drum + bakaran: kepulan bentuk awan berlekuk (bukan lingkaran
  // abu bergaris, bukan Points), tembus pandang lembut naik wajar ----
  const smokeMat = new THREE.MeshBasicMaterial({ color: "#e8e4da", transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide });
  const smokeDark = new THREE.MeshBasicMaterial({ color: "#8f97a3", transparent: true, opacity: 0.36, depthWrite: false, side: THREE.DoubleSide });
  const puffShape = (seed: number) => {
    const sh = new THREE.Shape();
    const bumps = 7;
    for (let i = 0; i <= bumps; i++) {
      const a = (i / bumps) * Math.PI * 2;
      const rr = 0.30 * (0.78 + stRand(seed * 7 + i * 13) * 0.45);
      const x = Math.cos(a) * rr * 1.25, y = Math.sin(a) * rr * 0.78;
      if (i === 0) sh.moveTo(x, y);
      else {
        const pa = ((i - 0.5) / bumps) * Math.PI * 2;
        sh.quadraticCurveTo(Math.cos(pa) * rr * 1.45, Math.sin(pa) * rr * 0.95, x, y);
      }
    }
    return new THREE.ShapeGeometry(sh, 6);
  };
  ST.smokeDrum = []; ST.smokeBurn = []; ST.drumSmokeIn = [];
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(puffShape(31 + i), smokeMat);
    puff.renderOrder = 3; st.add(puff); ST.smokeDrum.push(puff);
    const puff2 = new THREE.Mesh(puffShape(47 + i), smokeDark);
    puff2.renderOrder = 3; st.add(puff2); ST.smokeBurn.push(puff2);
  }
  // asap tipis di DALAM drum X-ray: naik dari bara ke cerobong
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(puffShape(71 + i), smokeMat);
    puff.renderOrder = 3; puff.visible = false; st.add(puff); ST.drumSmokeIn.push(puff);
  }
  // ---- BUMBU: ayam kampung, burung pipit, kupu-kupu, daun jatuh ----
  ST.chickens = [];
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    const bodyMat = CT.mat(`st-ayam-${i}`, ["#e8e0d0", "#b5772e", "#8a5a34"][i]);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), bodyMat);
    body.scale.set(1.25, 0.95, 0.9); body.position.y = 0.30; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 9, 7), bodyMat);
    head.position.set(0.26, 0.48, 0); g.add(head);
    const comb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 7, 6), CT.mat("st-ayam-comb", "#c62828"));
    comb.scale.set(1.2, 0.8, 0.5); comb.position.set(0.26, 0.60, 0); g.add(comb);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 7), CT.mat("st-ayam-beak", "#f2c14e"));
    beak.rotation.z = -Math.PI / 2; beak.position.set(0.39, 0.47, 0); g.add(beak);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 8), bodyMat);
    tail.position.set(-0.28, 0.44, 0); tail.rotation.z = 0.9; g.add(tail);
    for (const sgn of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.20, 6), CT.mat("st-ayam-leg", "#f2c14e"));
      leg.position.set(0.02, 0.10, sgn * 0.08); g.add(leg);
    }
    st.add(g); ST.chickens.push(g);
  }
  ST.birds = [];
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    const bm = CT.mat("st-bird", "#7a5a3a"), bd = CT.mat("st-bird-dark", "#5d4037");
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 9, 7), bm);
    body.scale.set(1.5, 0.9, 0.9); g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 7), bd);
    head.position.set(0.16, 0.05, 0); g.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 6), CT.mat("st-bird-beak", "#2b2b2b"));
    beak.rotation.z = -Math.PI / 2; beak.position.set(0.26, 0.05, 0); g.add(beak);
    const wl = new THREE.Group(), wr = new THREE.Group();
    for (const [wing, sgn] of [[wl, 1], [wr, -1]] as [THREE.Group, number][]) {
      const wmesh = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.02, 0.42), bd);
      wmesh.position.z = sgn * 0.24; wing.add(wmesh); g.add(wing);
    }
    g.visible = false; st.add(g); ST.birds.push({ g, wl, wr });
  }
  ST.butterflies = [];
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    const wm = new THREE.MeshBasicMaterial({ color: ["#e88ac0", "#f2c14e", "#7ab8e8"][i], side: THREE.DoubleSide });
    const wl = new THREE.Mesh(new THREE.CircleGeometry(0.09, 8), wm);
    wl.scale.set(1, 1.35, 1); wl.position.x = -0.085;
    const wr = wl.clone(); wr.position.x = 0.085;
    const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.17, 6), CT.mat("st-bfly-body", "#3a2e22"));
    bd.rotation.x = Math.PI / 2;
    g.add(wl, wr, bd); g.visible = false; st.add(g);
    ST.butterflies.push({ g, wl, wr });
  }
  ST.fallLeaves = [];
  const fallMats = [CT.mat("st-fall-a", "#c98a3a"), CT.mat("st-fall-b", "#a86a2a"), CT.mat("st-fall-c", "#d9a84a")];
  for (let i = 0; i < 5; i++) {
    const fl = new THREE.Group();
    stBladeGroup(fl, fallMats[i % 3], [0, 0, 0], 0, 0.3, 0.05, 0.08, 0.13);
    fl.visible = false; st.add(fl); ST.fallLeaves.push(fl);
  }
  return st;
};

// ---- KAMERA KATA PEMICU: slide 0,35 dtk -> close-up utuh, tahan ----
// t0 = waktu kata pemicu placeholder - 0,35 (VO belum direkam, total 105 dtk).
type StStage = { t0: number; pos: P3; tgt: P3; fov: number; roll?: number; orbit?: [number, number, number, number, number, number, number] };
const ST_SLIDE = 0.35;
const stStages: StStage[] = [
  { t0: 0, pos: [5.6, 3.0, 3.4], tgt: [1.2, 0.8, -4.4], fov: 47 },              // hook wide dua pekarangan
  { t0: 1.65, pos: [12.7, 2.4, 0.3], tgt: [9.7, 0.8, -4.0], fov: 42 },          // "membakar" tumpukan bakaran
  { t0: 5.15, pos: [0.9, 2.5, 2.1], tgt: [-3.0, 1.0, -3.5], fov: 43 },          // "mengumpulkannya" Darto panggul karung
  { t0: 8.65, pos: [9.4, 2.2, 0.9], tgt: [7.2, 1.0, -3.6], fov: 43 },            // aturan Tetangga menunjuk
  { t0: 15.65, pos: [1.6, 13.5, 6.8], tgt: [1.4, 0.2, -5.6], fov: 47 },          // "sepuluh pohon" aerial
  { t0: 20.65, pos: [1.8, 2.6, 1.2], tgt: [-2.6, 0.8, -3.6], fov: 45 },          // "seribu butir" karung+jemuran
  { t0: 25.65, pos: [0.9, 2.0, -1.7], tgt: [-2.4, 1.05, -5.1], fov: 41 },        // "jemur" sabut jemuran
  { t0: 29.15, pos: [6.1, 2.0, -2.2], tgt: [3.7, 0.95, -5.0], fov: 40, orbit: [3.7, -5.0, 3.1, 1.9, 0.75, 0.35, 3.4] }, // "drum ini"
  // X-RAY DRUM (arahan pengguna 14 Des 14:37): Bodi menjelaskan "drum
  // tertutup membatasi udara, jadi tempurung berubah menjadi arang" ->
  // kamera slide cepat close-up drum, dinding transparan, isi terlihat.
  { t0: 32.65, pos: [6.1, 1.85, -1.9], tgt: [3.7, 0.92, -5.0], fov: 40, orbit: [3.7, -5.0, 3.9, 1.85, 0.66, 0.42, 4.6] }, // "membatasi udara" X-ray isi drum
  { t0: 37.65, pos: [6.7, 2.0, -1.1], tgt: [3.25, 1.0, -3.8], fov: 42 },       // "arang hitam" di tangan Darto
  { t0: 40.65, pos: [-0.9, 1.9, -0.4], tgt: [-4.0, 0.85, -2.6], fov: 41 },       // "media tanam" karung sabut
  { t0: 45.65, pos: [5.9, 2.1, -0.8], tgt: [2.85, 0.9, -3.4], fov: 42 },          // "disiram air" ember dijauhkan
  { t0: 50.65, pos: [0.7, 1.95, -2.0], tgt: [-2.2, 1.1, -5.0], fov: 40 },        // "kering" sabut diremas
  { t0: 55.65, pos: [3.9, 2.3, 1.3], tgt: [0.1, 0.75, -2.7], fov: 42 },       // "empat ratus gram" sabut bukti
  { t0: 58.65, pos: [4.1, 2.1, -0.2], tgt: [1.7, 0.65, -2.8], fov: 40 },        // "seratus lima puluh gram" tempurung
  { t0: 61.65, pos: [2.2, 4.6, 3.6], tgt: [-0.8, 0.5, -3.8], fov: 46 },          // "seribu butir" zoom out karung
  { t0: 67.65, pos: [-0.7, 2.1, 0.1], tgt: [-4.1, 0.9, -2.6], fov: 42 },         // payoff "sabut kering" karung
  { t0: 72.65, pos: [7.3, 2.1, -0.2], tgt: [4.8, 0.85, -2.4], fov: 42 },         // payoff "arang" karung arang
  { t0: 76.65, pos: [5.4, 2.3, 1.9], tgt: [1.3, 0.95, -3.1], fov: 44 },          // total angka Darto+Aku+Tetangga
  { t0: 84.65, pos: [12.4, 2.1, -0.7], tgt: [9.6, 0.7, -4.1], fov: 42 },         // twist "dibakar terbuka"
  { t0: 87.65, pos: [12.0, 2.0, -1.1], tgt: [9.7, 0.8, -3.9], fov: 41 },         // twist "disiram air" asap mengepul
  { t0: 90.65, pos: [11.4, 2.0, 0.7], tgt: [8.6, 0.9, -2.5], fov: 41 },         // "berjamur" karung jamur Tetangga panik
  { t0: 95.65, pos: [14.6, 2.0, -1.6], tgt: [12.0, 0.4, -4.6], fov: 40 },       // "abu" sisa bakaran
  { t0: 98.65, pos: [3.4, 2.4, 1.2], tgt: [-1.2, 0.9, -3.4], fov: 44 },          // "jadi uang" karung Darto
  { t0: 101.65, pos: [6.6, 3.9, 5.8], tgt: [0.2, 0.7, -4.9], fov: 47 },          // penutup wide bookend
];
const stStagePos = (s: StStage, t: number): P3 => {
  if (!s.orbit) return s.pos;
  const [cx, cz, r, y, a0, a1, dur] = s.orbit;
  const u = stSmooth((t - (s.t0 + ST_SLIDE)) / dur);
  const a = stLerp(a0, a1, u);
  return [cx + r * Math.sin(a), y, cz + r * Math.cos(a)];
};
const stCam = (t: number): StCamPose => {
  let i = 0;
  for (let k = 0; k < stStages.length; k++) if (t >= stStages[k].t0) i = k;
  const cur = stStages[i];
  let pos = stStagePos(cur, t), tgt = cur.tgt, fov = cur.fov;
  if (i > 0 && t < cur.t0 + ST_SLIDE) {
    const u = stSmooth((t - cur.t0) / ST_SLIDE);
    const prev = stStages[i - 1];
    pos = stLerp3(stStagePos(prev, cur.t0), pos, u);
    tgt = stLerp3(prev.tgt, cur.tgt, u);
    fov = stLerp(prev.fov, cur.fov, u);
  }
  return { pos, tgt, fov, roll: cur.roll ?? 0 };
};

// ---- keadaan dunia per frame (deterministik dari t placeholder) ----
const stPoseWorld = (t: number) => {
  // api bakaran: hook + aturan + twist bakar terbuka; padam setelah disiram
  const fireOn = t < 15 || (t >= 82 && t < 89.5);
  if (ST.fire) {
    ST.fire.visible = fireOn;
    ST.flames?.forEach((fl, i) => {
      const flick = 0.86 + 0.24 * Math.sin(t * 13 + i * 2.4) + 0.10 * Math.sin(t * 23 + i);
      fl.scale.set(2 - flick > 1.06 ? 1.06 : 2 - flick, flick, 1);
      fl.rotation.y = Math.sin(t * 3.1 + i * 1.7) * 0.35;
      fl.rotation.z = Math.sin(t * 5.3 + i * 2.1) * 0.07;
    });
  }
  if (ST.drumGlow) ST.drumGlow.visible = t >= 24;
  // X-ray drum beat penjelasan: dinding memudar transparan saat kamera
  // tiba (slide 0,35 dari 32,65), isi drum terlihat, lalu pekat lagi
  // sebelum slide ke arang di tangan. Siluet dari rusuk/tutup/cerobong.
  const xray = stEnv(t, 32.9, 33.6, 37.1, 37.7);
  if (ST.drumWallMat) {
    ST.drumWallMat.opacity = 1 - xray * 0.86;
    ST.drumWallMat.depthWrite = xray < 0.05;
  }
  if (ST.drumInterior) ST.drumInterior.visible = xray > 0.02;
  ST.drumEmbers?.forEach((ember, i) => {
    const pulse = 0.92 + 0.14 * Math.sin(t * 6 + i * 2.3);
    ember.scale.set(1.3 * pulse, 0.75 * pulse, pulse);
  });
  ST.drumSmokeIn?.forEach((puff, i) => {
    const cyc = ((t * 0.16 + i / 4) % 1);
    puff.visible = xray > 0.3;
    puff.position.set(3.80 + cyc * 0.20, 0.98 + cyc * 0.82, -5.06);
    const s = 0.20 + cyc * 0.26;
    puff.scale.set(s, s * 0.72, s);
  });
  // asap drum tipis selalu saat pengolahan berjalan; asap bakaran saat api
  ST.smokeDrum?.forEach((puff, i) => {
    const cyc = ((t * 0.10 + i / 6) % 1);
    puff.position.set(4.0 + cyc * 0.9, 2.05 + cyc * 1.8, -5.12);
    const s = 0.35 + cyc * 0.95;
    puff.scale.set(s, s * 0.72, s);
    puff.visible = t >= 15;
  });
  ST.smokeBurn?.forEach((puff, i) => {
    const cyc = ((t * 0.13 + i / 6) % 1);
    const steam = t >= 88 && t < 95; // uap setelah disiram twist
    puff.position.set(9.6 + cyc * 1.3, 1.7 + cyc * 2.2, -4.1);
    const s = (steam ? 0.65 : 0.45) + cyc * 1.1;
    puff.scale.set(s, s * 0.72, s);
    puff.visible = fireOn || steam;
  });
  // karung jamur + lalat hanya twist; abu menonjol di penutup
  if (ST.moldSack) ST.moldSack.visible = t >= 82;
  ST.flies?.forEach((fly, i) => {
    fly.visible = t >= 88;
    if (fly.visible) {
      const a = t * 6.5 + i * 1.26;
      fly.position.set(7.85 + Math.cos(a) * 0.42, 1.35 + Math.sin(t * 9 + i * 2) * 0.13, -2.65 + Math.sin(a) * 0.42);
    }
  });
  // ember: dekat drum saat peringatan (dijauhkan Darto), di tangan Tetangga twist
  if (ST.ember) {
    ST.ember.visible = (t >= 44 && t < 54) || (t >= 82 && t < 95);
    // ember selalu bertumpu: tegak di tanah, saat menyiram miring
    // bersandar di tepi tumpukan bakaran (tidak melayang di udara)
    if (t >= 87.5 && t < 90.5) ST.ember.position.set(10.15, 0.14, -3.45);
    else if (t >= 82 && t < 95) ST.ember.position.set(10.35, 0, -3.15);
    else ST.ember.position.set(1.95, 0, -2.35);
    ST.ember.rotation.z = t >= 87.5 && t < 90.5 ? -0.85 : 0;
  }
  if (ST.pour) {
    ST.pour.visible = t >= 88 && t < 90.5;
    if (ST.pour.visible) {
      ST.pour.position.set(9.85, 0.68, -3.7);
      ST.pour.rotation.z = 0.42;
    }
  }
  // prop tangan/panggul
  if (ST.karungPanggul) {
    ST.karungPanggul.visible = t >= 5 && t < 8;
    if (ST.karungPanggul.visible) {
      const bob = 0.05 * Math.abs(Math.sin(t * 7));
      ST.karungPanggul.position.set(-3.5, 0.85 + bob, -3.8);
      ST.karungPanggul.rotation.z = 0.16;
    }
  }
  if (ST.arangHand) {
    ST.arangHand.visible = (t >= 32 && t < 44) || (t >= 88 && t < 95);
    if (ST.arangHand.visible)
      ST.arangHand.position.set(t >= 88 ? 9.14 : 3.30, 0.94, t >= 88 ? -1.90 : -3.42);
  }
  if (ST.sabutHand) {
    ST.sabutHand.visible = (t >= 50 && t < 54) || (t >= 54 && t < 58.5);
    if (ST.sabutHand.visible)
      ST.sabutHand.position.set(t >= 54 ? 0.28 : -1.78, 1.02, t >= 54 ? -2.42 : -4.22);
  }
  // bumbu
  ST.chickens?.forEach((g, i) => {
    const cx = -6.2 + i * 1.7 + Math.sin(t * 0.55 + i * 2.2) * 1.15;
    const cz = -0.9 + Math.cos(t * 0.42 + i * 1.9) * 0.55;
    g.position.set(cx, 0, cz);
    g.rotation.y = -Math.atan2(Math.cos(t * 0.42 + i * 1.9), Math.cos(t * 0.55 + i * 2.2)) + Math.PI / 2;
    g.rotation.z = 0.10 * Math.sin(t * 7 + i * 2); // mematuk tanah
  });
  ST.birds?.forEach((bd, i) => {
    const on = ((t + i * 17) % 34) < 9;
    bd.g.visible = on;
    if (on) {
      const u = ((t + i * 17) % 34) / 9;
      bd.g.position.set(stLerp(-13, 15, u), 5.8 + i * 0.55 + Math.sin(t * 3 + i) * 0.18, -8.5 + i * 1.3);
      const flap = Math.sin(t * 16 + i * 2) * 0.75;
      bd.wl.rotation.x = flap; bd.wr.rotation.x = -flap;
    }
  });
  ST.butterflies?.forEach((bf, i) => {
    bf.g.visible = t > 20;
    if (bf.g.visible) {
      bf.g.position.set(-2.4 + Math.sin(t * 0.9 + i * 2.1) * 2.0, 1.45 + Math.sin(t * 2.3 + i) * 0.28, -4.6 + Math.cos(t * 0.7 + i * 1.7) * 1.1);
      const flap = Math.sin(t * 18 + i * 3) * 0.95;
      bf.wl.rotation.y = flap; bf.wr.rotation.y = -flap;
    }
  });
  ST.fallLeaves?.forEach((fl, i) => {
    const cyc = ((t * 0.14 + i * 0.23) % 1);
    fl.visible = true;
    fl.position.set(13.6 + Math.sin(cyc * 9 + i * 2) * 1.1, stLerp(4.4, 0.12, cyc), -5.6 + Math.cos(cyc * 7 + i) * 0.9);
    fl.rotation.set(cyc * 7 + i, cyc * 5, cyc * 9);
  });
};


// ST_WARP: real VO time -> placeholder timeline (VO 98.97 dtk rekam ulang model utama, 14 Des 2026).
// Anchored at each trigger word and word-0.35 so the 0.35s camera slide lands exactly on the word.
// X-ray drum: "membatasi udara" 30,32 -> placeholder 33 (stage t0 32,65). Payoff 70,32 -> 77.
const ST_WARP: [number, number][] = [[0,0],[0.55,1.65],[0.9,2.0],[4.39,5.15],[4.74,5.5],[9.01,8.65],[9.36,9.0],[16.09,15.65],[16.44,16.0],[20.61,20.65],[20.96,21.0],[23.17,25.65],[23.52,26.0],[28.07,29.15],[28.42,29.5],[29.97,32.65],[30.32,33.0],[33.63,37.65],[33.98,38.0],[38.69,40.65],[39.04,41.0],[41.85,45.65],[42.2,46.0],[47.19,50.65],[47.54,51.0],[50.77,55.65],[51.12,56.0],[53.23,58.65],[53.58,59.0],[56.31,61.65],[56.66,62.0],[59.89,67.65],[60.24,68.0],[64.81,72.65],[65.16,73.0],[69.97,76.65],[70.32,77.0],[78.27,84.65],[78.62,85.0],[79.93,87.65],[80.28,88.0],[86.79,90.65],[87.14,91.0],[92.23,95.65],[92.58,96.0],[94.29,98.65],[94.64,99.0],[98.97,105]];
const stWarp = (t: number): number => {
  if (t <= ST_WARP[0][0]) return ST_WARP[0][1];
  for (let i = 1; i < ST_WARP.length; i++) {
    if (t <= ST_WARP[i][0]) {
      const [n0, o0] = ST_WARP[i - 1], [n1, o1] = ST_WARP[i];
      return o0 + (o1 - o0) * (t - n0) / Math.max(0.001, n1 - n0);
    }
  }
  return ST_WARP[ST_WARP.length - 1][1];
};

const stFrame = (tRaw: number, raw = false) => {
  const t = raw ? tRaw : stWarp(tRaw);
  const st = ST.st!;
  stPoseWorld(t);
  st.light("day", { view: [0.2, -1], az: 55, el: 44 });
  const c = stCam(t);
  st.look(c.pos, c.tgt, c.fov, c.roll);
  st.dof(0); // tidak blur

  const place = (id: number, who: typeof ST_DARTO, at: P3, o: StFront = {}, hopY = 0) => {
    st.person({
      id, who, at: [at[0], at[1] + hopY, at[2]], scale: o.scale ?? 1,
      front: {
        mode: (o.mode ?? "stand") as never, expr: (o.expr ?? "neutral") as never,
        wave: o.wave, tilt: o.tilt ?? 0, headTilt: o.headTilt ?? 0, look: o.look ?? 0, phase: o.phase ?? 0,
      },
    });
    if (id === 2 && ST.caping) {
      ST.caping.visible = true;
      ST.caping.position.set(at[0], 1.78 + at[1] + hopY, at[2]);
      ST.caping.rotation.z = 0.06 + 0.045 * Math.sin(t * 2.1) + (o.tilt ?? 0) * 0.012;
      ST.caping.rotation.x = (o.headTilt ?? 0) * 0.014;
    }
  };

  // ---- Pak Darto (id 2) ----
  if (t < 5) {
    place(2, ST_DARTO, [-1.6, 0, -3.3], { expr: "neutral", wave: 0.55 + 0.18 * Math.sin(t * 3.4), tilt: -4, headTilt: 7, look: 1 });
  } else if (t < 8) {
    place(2, ST_DARTO, [-3.15, 0, -3.35], { expr: "smile_closed", mode: "stroll", phase: t * 1.7, wave: 0.85, tilt: -6, headTilt: 5, look: -1 },
      0.04 * Math.abs(Math.sin(t * 7)));
  } else if (t < 15) {
    place(2, ST_DARTO, [5.15, 0, -3.55], { expr: "smile_closed", wave: 0.35 + 0.10 * Math.sin(t * 2.6), headTilt: stNod(t, 12, 5), look: 1 });
  } else if (t < 24) {
    place(2, ST_DARTO, [0.9, 0, -3.1], { expr: "smile", wave: stSweep(t, 15, 24, 7, 0.66, 0.24), tilt: 4 * Math.sin(t * 3), headTilt: 4, look: -1 });
  } else if (t < 32) {
    place(2, ST_DARTO, [-0.9, 0, -3.95], { expr: "smile", wave: stSweep(t, 24, 32, 5.5, 0.62, 0.26), tilt: -5 + 4 * Math.sin(t * 4), headTilt: 8, look: -1 });
  } else if (t < 44) {
    place(2, ST_DARTO, [2.9, 0, -3.3], { expr: "grin", wave: 0.72 + 0.16 * Math.sin(t * 3.8), tilt: -4, headTilt: 6, look: 1 });
  } else if (t < 54) {
    place(2, ST_DARTO, t >= 50 ? [-2.35, 0, -3.95] : [2.65, 0, -2.85], {
      expr: "stern", wave: t >= 50 ? 0.62 + 0.20 * Math.sin(t * 6) : 0.88 + 0.08 * Math.sin(t * 8),
      tilt: -6, headTilt: 8, look: t >= 50 ? -1 : 1,
    });
  } else if (t < 65) {
    place(2, ST_DARTO, [-0.35, 0, -2.5], { expr: "smile", wave: 0.66 + 0.18 * Math.sin(t * 4), tilt: -4, headTilt: 8, look: 1 });
  } else if (t < 82) {
    place(2, ST_DARTO, [0.4, 0, -3.15], { expr: "grin", wave: stSweep(t, 65, 82, 7, 0.68, 0.24), tilt: 4 * Math.sin(t * 3), headTilt: stNod(t, 78, 6), look: 0 },
      0.03 * Math.abs(Math.sin(t * 7)));
  } else if (t < 95) {
    place(2, ST_DARTO, [5.3, 0, -3.2], { expr: "neutral", wave: 0.38 + 0.10 * Math.sin(t * 2.6), headTilt: -5, look: 1 });
  } else {
    place(2, ST_DARTO, [-1.5, 0, -3.6], { expr: "smile_closed", wave: 0.40 + 0.12 * Math.sin(t * 2.4), headTilt: stNod(t, 101, 5), look: 0 });
  }

  // ---- Aku (id 1, deadpan ekspresif) ----
  if (t < 8) {
    place(1, ST_AKU, [3.1, 0, -1.7], { expr: "neutral", wave: 0.72 + 0.14 * Math.sin(t * 3), tilt: 2 * Math.sin(t * 1.8), headTilt: -5, look: 1 });
  } else if (t < 24) {
    place(1, ST_AKU, [2.6, 0, -1.9], { expr: "nervous", wave: 0.5 + 0.18 * Math.sin(t * 4.5), headTilt: -4, look: 1 });
  } else if (t < 44) {
    place(1, ST_AKU, [1.7, 0, -2.2], { expr: "smile", wave: 0.55 + 0.16 * Math.sin(t * 3.2), headTilt: stNod(t, 38, 6), look: -1 });
  } else if (t < 65) {
    place(1, ST_AKU, [-1.85, 0, -1.65], { expr: "neutral", wave: 0.6 + 0.16 * Math.sin(t * 3.4), headTilt: 5, look: 1 });
  } else if (t < 82) {
    place(1, ST_AKU, [1.9, 0, -2.15], { expr: "grin", wave: stSweep(t, 65, 82, 7, 0.66, 0.24), headTilt: stNod(t, 77, 6), look: -1 });
  } else if (t < 95) {
    place(1, ST_AKU, [7.15, 0, -1.85], { expr: "neutral", wave: 0.38 + 0.10 * Math.sin(t * 2.6), headTilt: -5, look: 1 });
  } else {
    place(1, ST_AKU, [1.15, 0, -2.0], { expr: "smile_closed", wave: stSweep(t, 95, 105, 7, 0.62, 0.24), headTilt: stNod(t, 102, 5), look: -1 });
  }

  // ---- Tetangga (id 3: membakar -> menuduh -> terkejut -> meniru salah) ----
  if (t < 8) {
    place(3, ST_TETANGGA, [10.8, 0, -3.55], { expr: "grin", wave: stSweep(t, 0, 8, 7, 0.68, 0.24), tilt: 5 * Math.sin(t * 3.4), headTilt: 6, look: -1 });
  } else if (t < 15) {
    place(3, ST_TETANGGA, [7.55, 0, -3.6], { expr: "stern", wave: 0.94 + 0.06 * Math.sin(t * 8), tilt: -7, headTilt: -7 + 5 * Math.sin(t * 7), look: -1 },
      stHop(t, 10.2, 10.85, 0.11));
  } else if (t < 65) {
    place(3, ST_TETANGGA, [8.3, 0, -3.3], { expr: t >= 32 ? "dazed" : "nervous", wave: 0.5 + 0.16 * Math.sin(t * 4.5), tilt: -4, headTilt: -9, look: -1 });
  } else if (t < 82) {
    place(3, ST_TETANGGA, [3.05, 0, -2.15], {
      expr: t >= 77 ? "shock" : "grin",
      wave: t >= 77 ? 0.48 + 0.06 * Math.sin(t * 9) : stSweep(t, 65, 77, 7, 0.62, 0.24),
      tilt: t >= 77 ? -5 : 4 * Math.sin(t * 3), headTilt: t >= 77 ? -8 : stNod(t, 72, 6), look: -1,
    }, t >= 77 ? stHop(t, 77.2, 77.85, 0.14) : 0);
  } else if (t < 95) {
    const panic = t >= 91;
    place(3, ST_TETANGGA, [8.95, 0, -1.75], {
      expr: panic ? "shock" : "grin",
      wave: panic ? 0.5 + 0.45 * Math.sin(t * 14) : stSweep(t, 82, 91, 8, 0.72, 0.24),
      tilt: panic ? 7 * Math.sin(t * 11) : -5, headTilt: panic ? 7 : 6, look: panic ? -1 : 1,
    }, panic ? stHop(t, 91.4, 92.05, 0.15) + stHop(t, 93, 93.65, 0.15) : 0);
  } else {
    place(3, ST_TETANGGA, [10.9, 0, -3.4], { expr: "dazed", wave: 0.42 + 0.10 * Math.sin(t * 3), tilt: -4, headTilt: -10 + 4 * Math.sin(t * 2.2), look: -1 });
  }
};

CT.shots([
  { id: "hook" }, { id: "aturan" }, { id: "eskalasi" }, { id: "reveal" },
  { id: "penjelasan" }, { id: "peringatan" }, { id: "bukti" }, { id: "payoff" },
  { id: "twist" }, { id: "penutup" },
], stInit, (t) => { stFrame(t); });

// still kunci (world.json): hook bakaran, reveal drum, payoff karung, twist jamur
CT.shots([
  { id: "st-hook", fn(t: number) { void t; stFrame(3.2, true); } },
  { id: "st-reveal", fn(t: number) { void t; stFrame(30.6, true); } },
  { id: "st-xray", fn(t: number) { void t; stFrame(34.8, true); } },
  { id: "st-payoff", fn(t: number) { void t; stFrame(79.5, true); } },
  { id: "st-twist", fn(t: number) { void t; stFrame(92.8, true); } },
], stInit, (t, u, shot) => shot.fn(t));
