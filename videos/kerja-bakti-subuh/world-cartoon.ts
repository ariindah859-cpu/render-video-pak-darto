// The world of the KERJA BAKTI SUBUH video (STILL stage, before VO):
// "Kenapa Pak Darto Tidak Pernah Datang Kerja Bakti?" — a village road with a
// concrete drainage channel (clear flowing water vs clogged brown overflow),
// pos ronda with the RT attendance book, a small warung with the credit book,
// red-tile-roof houses (Pak Darto's + Tetangga's with yards), banana + coconut.
// Characters stay the SAME 2D stickman cards (Aku deadpan green jacket #15803d,
// Pak Darto caping + green shirt, Tetangga rust-orange shirt + red-brown cap) plus a few warga. Prefix kb-.
// Adapted from videos/akuaponik-nila-kangkung/world-cartoon.ts (newest approved style).
// ATURAN TETAP (12 Des 2026, arahan final video bebek):
// - KAMERA KATA PEMICU: object named -> fast 0.35 s slide landing DIRECTLY in
//   close-up exactly on that word, then HOLD; small props orbited (buku absen,
//   buku bon, senter); landscape words zoom out from above; comparisons clean
//   first then clogged; night named -> visual night at once; NO slow zoom-ins.
// - KARAKTER EKSPRESIF: never standing still; laugh = arms up + belly shake +
//   open mouth + head wobble; sad = hand to the eye; mouth closed, no lip-sync;
//   nothing interpenetrates.
// - TANPA papan payoff/diagram, tanpa caption kata kunci besar: Rp2.700.000 is
//   SPOKEN by Bodi + subtitle only. Small time card allowed (JAM 3 PAGI).
// - BUMBU: fireflies, morning birds, falling leaf, kitchen smoke, small chicken,
//   water glints. Rain = thin mesh streaks, NEVER THREE.Points (proven to render
//   as flickering black squares in the chili video). dof = 0 (never blurry).
// - Banana: tall, near-straight trunk with fine smooth rings, wide flexible
//   drooping leaves, no pot, suckers at the base. Coconut: feather fronds,
//   symmetric tapering leaflets, tiered whorl, arching up then drooping, green
//   not black not neon, nuts under the crown, straight trunk.
type KbCamPose = { pos: P3; tgt: P3; fov: number; roll: number };
const KB: {
  st?: ReturnType<typeof CT.stage>;
  caping?: THREE.Mesh; cangkul?: THREE.Group; lump?: THREE.Mesh;
  senter?: THREE.Group; senterCone?: THREE.Mesh; senterPool?: THREE.Mesh; kompres?: THREE.Group;
  pen?: THREE.Group; berkat?: THREE.Group;
  dirtyWater?: THREE.Group; overflow?: THREE.Group; yardFlood?: THREE.Group;
  selokanDirty?: THREE.Group; rain?: THREE.InstancedMesh; cloudsDark?: THREE.Group;
  sacksFew?: THREE.Group; sacksMany?: THREE.Group; glints?: THREE.Mesh[];
  birds?: { g: THREE.Group; wl: THREE.Group; wr: THREE.Group }[];
  fireflies?: { m: THREE.Mesh; anchor: [number, number, number]; ph: number }[];
  smoke?: THREE.Mesh[]; smokeBase?: [number, number, number];
  fallLeaf?: THREE.Group; chicken?: THREE.Group; lampGlow?: THREE.Mesh;
  flowLines?: THREE.Mesh[]; flowLeaves?: THREE.Mesh[]; overflowLines?: THREE.Mesh[];
  digRipples?: THREE.Mesh[]; butterflies?: { g: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh }[];
  dragonfly?: THREE.Group; clothes?: THREE.Mesh[];
  windowGlow?: THREE.Mesh[]; trashFloat?: THREE.Group;
  roomDarto?: THREE.Group; roomTetangga?: THREE.Group;
  dartoHouse?: THREE.Group; tetanggaHouse?: THREE.Group;
} = {};

const KB_DARTO = { jacket: "#4a7c3f", pants: "#7a5230", boots: "#ffe2c2", hat: "hair", hair: "#8a8a8a", skin: "#ffe2c2" };
const KB_AKU = { jacket: "#15803d", pants: "#1e3a5f", boots: "#ffe2c2", hat: "cap", cap: "#15803d", hair: "#1a1a1a", skin: "#ffe2c2" };
// Tetangga: rust-orange shirt + dark red-brown cap — clearly NOT green, so he
// never reads as Pak Darto (green shirt + caping) or Aku (green jacket #15803d)
const KB_TETANGGA = { jacket: "#a84a24", pants: "#263238", boots: "#ffe2c2", hat: "cap", cap: "#7a2e22", hair: "#1a1a1a", skin: "#ffe2c2" };
const KB_WARGA1 = { jacket: "#d9a821", pants: "#37474f", boots: "#ffe2c2", hat: "cap", cap: "#37474f", hair: "#1a1a1a", skin: "#f2c894" };
const KB_WARGA2 = { jacket: "#2a6db0", pants: "#4e342e", boots: "#ffe2c2", hat: "hair", hair: "#2b2b2b", skin: "#ffe2c2" };
const KB_WARGA3 = { jacket: "#c94f6d", pants: "#5d4037", boots: "#ffe2c2", hat: "hair", hair: "#1a1a1a", skin: "#f2c894" };

const kbClamp01 = (x: number) => Math.min(1, Math.max(0, x));
const kbSmooth = (x: number) => { const u = kbClamp01(x); return u * u * (3 - 2 * u); };
const kbLerp = (a: number, b: number, u: number) => a + (b - a) * u;
const kbLerp3 = (a: P3, b: P3, u: number): P3 => [kbLerp(a[0], b[0], u), kbLerp(a[1], b[1], u), kbLerp(a[2], b[2], u)];
const kbRand = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
const kbAct = (t: number, t0: number, t1: number) =>
  t < t0 || t > t1 ? 0 : Math.min(kbSmooth((t - t0) / 0.13), kbSmooth((t1 - t) / 0.13), 1);
const kbNod = (t: number, tc: number, amp = 9) => -amp * Math.max(0, 1 - Math.abs(t - tc) / 0.28);
const kbHop = (t: number, t0: number, t1: number, h: number) => {
  const u = (t - t0) / (t1 - t0);
  return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0;
};
const kbSweep = (t: number, t0: number, t1: number, freq = 7, base = 0.55, amp = 0.25) =>
  base + amp * Math.sin((t - t0) * freq) * kbAct(t, t0, t1);
const kbEnv = (t: number, up0: number, up1: number, dn0: number, dn1: number) =>
  kbSmooth((t - up0) / (up1 - up0)) * (1 - kbSmooth((t - dn0) / (dn1 - dn0)));

// ---- TERRAIN: flat village strip, gentle roll far behind the houses ----
const kbH = (x: number, z: number): number => {
  const roll = 0.18 * Math.sin(x * 0.28 + 1.3) * Math.sin(z * 0.22 + 0.5)
    + 0.10 * Math.sin(x * 0.5 - 0.8) * Math.cos(z * 0.4);
  const north = 1.1 * kbSmooth((-z - 17) / 12);
  const flank = 0.4 * kbSmooth((Math.abs(x) - 17) / 8);
  const flat = kbSmooth((Math.max(Math.abs(x) - 15, -z - 15, z - 3)) / 5);
  // sunken drainage channel: terrain dips along the parit strip (z -3.34..-2.18)
  // so the concrete lip (y=-0.06) sits clearly BELOW the road surface (y=0.07)
  const ditch = -0.72 * kbSmooth((z + 3.62) / 0.28) * (1 - kbSmooth((z + 2.18) / 0.28))
    * (1 - kbSmooth((Math.abs(x) - 19.5) / 2));
  return (roll + north + flank) * flat + ditch;
};

// ---- RIBBON / BLADE HELPERS (smooth Bezier arcs, NO sharp zigzag) ----
const kbBoxSeg = (g: THREE.Group, m: THREE.Material, p0: [number, number, number], p1: [number, number, number], w: number, t: number) => {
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
const kbRibbon3D = (b: ReturnType<typeof CT.batch>, m: THREE.Material, p0: [number, number, number], p1: [number, number, number], w: number, t: number) => {
  const g = new THREE.Group();
  kbBoxSeg(g, m, p0, p1, w, t);
  b.add((g.children[0] as THREE.Mesh).geometry, m);
};
const kbBlade = (add: (p0: [number, number, number], p1: [number, number, number], w: number) => void,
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
const kbBladeGroup = (g: THREE.Group, m: THREE.Material, base: [number, number, number], yaw: number, len: number, rise: number, droop: number, w: number, t = 0.012) =>
  kbBlade((p0, p1, ww) => kbBoxSeg(g, m, p0, p1, ww, t), base, yaw, len, rise, droop, w);
const kbBladeBatch = (b: ReturnType<typeof CT.batch>, m: THREE.Material, base: [number, number, number], yaw: number, len: number, rise: number, droop: number, w: number, t = 0.016, n = 5) =>
  kbBlade((p0, p1, ww) => kbRibbon3D(b, m, p0, p1, ww, t), base, yaw, len, rise, droop, w, n);
const kbMat4 = (x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw = 0) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw),
    new THREE.Vector3(sx, sy, sz));

// ---- VOLUMETRIC TREES / BUSH / BANANA / COCONUT (locked shapes from earlier videos) ----
type KbTreeMats = { trunk: THREE.Material; trunkAlt?: THREE.Material; trunkDark?: THREE.Material; dark: THREE.Material; mid: THREE.Material; light: THREE.Material; fruit?: THREE.Material };
const kbTree = (b: ReturnType<typeof CT.batch>, m: KbTreeMats, x: number, z: number, h: number, seed: number) => {
  const gy = kbH(x, z);
  const sph = new THREE.SphereGeometry(1, 10, 8);
  // Batang pohon latar: cokelat tebal meruncing + pangkal melebar + cabang
  // ke tajuk — bukan tiang tipis gelap (koreksi pengguna 17:12 WIB).
  b.add(new THREE.CylinderGeometry(0.13, 0.24, 0.42 * h, 9), m.trunk, kbMat4(x, gy + 0.21 * h, z, 1, 1, 1));
  b.add(new THREE.CylinderGeometry(0.30, 0.42, 0.35, 9), m.trunkDark ?? m.trunk, kbMat4(x, gy + 0.16, z, 1, 1, 1));
  for (const [dx, dz] of [[-0.16, 0.05], [0.17, -0.04], [0.02, 0.14]] as [number, number][])
    kbRibbon3D(b, m.trunk, [x, gy + 0.34 * h, z], [x + dx * h, gy + 0.55 * h, z + dz * h], 0.11, 0.11);
  const lobes: [number, number, number, number, THREE.Material][] = [
    [0, 0.55, 0, 0.30, m.dark], [-0.20, 0.52, 0.08, 0.22, m.dark], [0.20, 0.54, -0.06, 0.22, m.dark],
    [0, 0.72, 0, 0.26, m.mid], [-0.16, 0.70, 0.10, 0.19, m.mid], [0.17, 0.71, -0.08, 0.19, m.mid],
    [0, 0.88, 0, 0.20, m.light], [0.10, 0.84, 0.08, 0.14, m.light],
  ];
  for (const [dx, dy, dz, r, mat] of lobes)
    b.add(sph, mat, kbMat4(x + dx * h, gy + dy * h, z + dz * h, r * h, r * h * 0.85, r * h, kbRand(seed + dx * 13 + dy * 7) * 6.28));
};
const kbBush = (b: ReturnType<typeof CT.batch>, m: KbTreeMats, x: number, z: number, s: number, seed: number) => {
  const gy = kbH(x, z);
  const sph = new THREE.SphereGeometry(1, 8, 6);
  b.add(sph, m.dark, kbMat4(x, gy + 0.22 * s, z, 0.42 * s, 0.30 * s, 0.42 * s, kbRand(seed) * 6.28));
  b.add(sph, m.mid, kbMat4(x + 0.30 * s, gy + 0.18 * s, z + 0.10 * s, 0.30 * s, 0.22 * s, 0.30 * s, kbRand(seed + 1) * 6.28));
  b.add(sph, m.light, kbMat4(x - 0.25 * s, gy + 0.30 * s, z - 0.08 * s, 0.26 * s, 0.20 * s, 0.26 * s, kbRand(seed + 2) * 6.28));
};
// Daun pisang SATU bidang utuh (extrude tipis): tepi lebar MULUS tanpa
// gerigi segmen — beda tegas dari pelepah kelapa beranak daun (koreksi 16:31)
const kbLeafSolid = (b: ReturnType<typeof CT.batch>, m: THREE.Material, base: [number, number, number], yaw: number, len: number, rise: number, droop: number, w: number) => {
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
const kbBanana = (b: ReturnType<typeof CT.batch>, m: KbTreeMats, x: number, z: number, h: number, seed: number) => {
  // Tall, near-straight trunk, fine smooth rings, wide flexible drooping leaves,
  // hanging bunch, no pot, suckers in the soil (locked user spec).
  const gy = kbH(x, z);
  const trunkH = h * 0.76;
  // Batang pisang = pelepah semu: SATU silinder utuh MULUS hijau pucat,
  // TANPA cincin/ruas horizontal (koreksi pengguna 17:12 WIB — ruas gelap
  // lama terbaca bambu/kelapa lama di panel 1,2,3,4,11,13). Identitas
  // pisang dari garis pelepah VERTIKAL tipis + pangkal melebar.
  const rBot = 0.27, rTop = 0.15;
  b.add(new THREE.CylinderGeometry(rTop, rBot, trunkH, 14), m.trunk,
    kbMat4(x, gy + trunkH / 2, z, 1, 1, 1));
  b.add(new THREE.CylinderGeometry(rBot * 1.02, rBot * 1.35, 0.42, 14), m.trunk,
    kbMat4(x, gy + 0.20, z, 1, 1, 1));
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2 + seed;
    const ca = Math.cos(a), sa = Math.sin(a);
    kbRibbon3D(b, m.trunkDark ?? m.dark,
      [x + ca * (rBot - 0.012), gy + 0.06, z + sa * (rBot - 0.012)],
      [x + ca * (rTop - 0.008), gy + trunkH - 0.05, z + sa * (rTop - 0.008)], 0.022, 0.022);
  }
  const crownX = x, crownY = gy + trunkH;
  b.add(new THREE.SphereGeometry(0.30, 10, 8), m.mid, kbMat4(crownX, crownY + 0.10, z, 1, 1.15, 1, seed));
  for (let k = 0; k < 9; k++) {
    const yaw = (k * Math.PI * 2) / 9 + kbRand(seed + k) * 0.35;
    const upper = k % 2 === 0;
    kbLeafSolid(b, k % 3 === 0 ? m.light : m.mid, [crownX, crownY + 0.16, z], yaw,
      2.7 + kbRand(seed * 3 + k) * 0.7, upper ? 0.95 : 0.55,
      upper ? 0.85 + kbRand(seed * 5 + k) * 0.4 : 1.45 + kbRand(seed * 5 + k) * 0.5, 0.78);
  }
  kbLeafSolid(b, m.light, [crownX, crownY + 0.22, z], seed * 1.7, 1.7, 1.45, 0.18, 0.42);
  const fruitMat = m.fruit ?? m.light;
  const bunchYaw = seed * 2.3 + 0.8;
  const bx = crownX + Math.cos(bunchYaw) * 0.95, bz = z + Math.sin(bunchYaw) * 0.95;
  const stemPts: [number, number, number][] = [
    [crownX, crownY + 0.05, z],
    [crownX + Math.cos(bunchYaw) * 0.45, crownY + 0.02, z + Math.sin(bunchYaw) * 0.45],
    [bx, crownY - 0.42, bz],
  ];
  for (let s = 0; s < 2; s++) kbRibbon3D(b, m.dark, stemPts[s], stemPts[s + 1], 0.055, 0.055);
  for (let tier = 0; tier < 2; tier++) for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + tier * 0.5;
    b.add(new THREE.CylinderGeometry(0.038, 0.052, 0.34, 7), fruitMat, new THREE.Matrix4().compose(
      new THREE.Vector3(bx + Math.cos(a) * 0.15, crownY - 0.62 - tier * 0.34, bz + Math.sin(a) * 0.15),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35)),
      new THREE.Vector3(1, 1, 1)));
  }
  for (const [ox, oz, sh] of [[0.52, 0.30, 1.15], [-0.46, 0.38, 0.8]] as [number, number, number][]) {
    const sx = x + ox, sz = z + oz, sgy = kbH(sx, sz);
    b.add(new THREE.CylinderGeometry(0.055, 0.09, sh, 8), m.trunk, kbMat4(sx, sgy + sh / 2, sz, 1, 1, 1, 0));
    for (let k = 0; k < 4; k++) {
      const yaw = (k * Math.PI * 2) / 4 + kbRand(seed + 20 + k + ox * 10) * 0.5;
      kbLeafSolid(b, k % 2 ? m.mid : m.light, [sx, sgy + sh, sz], yaw, 1.05, 0.38, 0.55, 0.38);
    }
  }
};
const kbCoconut = (b: ReturnType<typeof CT.batch>, m: KbTreeMats & { nut: THREE.Material }, x: number, z: number, h: number, seed: number) => {
  // Spesifikasi pengguna 13 Des 2026 15:13 WIB (harfiah): pelepah rapi
  // seperti bulu — tulang pelepah terbaca, anak daun berbaris teratur dan
  // SIMETRIS berpasangan di sepanjang tulang, meruncing ke ujung; pelepah
  // tersusun teratur melingkar dalam beberapa tingkat, melengkung naik lalu
  // menjuntai dengan ujung di bawah mahkota; anak daun hijau alami, tidak
  // hitam tidak neon; buah kelapa MENGGANTUNG JELAS di bawah mahkota;
  // batang lurus tekstur cincin alami. Beda tegas dari pisang (daun lebar).
  const gy = kbH(x, z);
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
    kbMat4(x, gy + 0.20 * s, z, 1, 1, 1));
  for (let i = 0; i < segs; i++) {
    const u0 = i / segs, u1 = (i + 1) / segs;
    const r0 = (0.175 - u0 * 0.06) * s, r1 = (0.175 - u1 * 0.06) * s;
    b.add(new THREE.CylinderGeometry(r1, r0, (h / segs) + 0.012, 12),
      i % 2 ? (m.trunkAlt ?? m.trunk) : m.trunk,
      kbMat4(x, gy + h * (u0 + u1) / 2, z, 1, 1, 1, 0));
    if (i > 0) b.add(new THREE.TorusGeometry(r0 + 0.004 * s, 0.016 * s, 6, 18), m.trunkDark ?? m.trunk,
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, gy + h * u0, z),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2),
        new THREE.Vector3(1, 1, 1)));
  }
  const crownY = gy + h;
  b.add(new THREE.SphereGeometry(0.16 * s, 10, 8), m.dark, kbMat4(x, crownY + 0.04 * s, z, 1, 1.25, 1, 0));
  // BUAH menggantung JELAS di bawah mahkota: dua tandan besar bertangkai,
  // digeser ke sisi selatan (menghadap kamera jalan) dan turun cukup rendah
  // agar tidak tertutup pelepah/atap; warna hijau kekuningan beda dari daun
  const nutGeo = new THREE.SphereGeometry(0.215 * s, 11, 9);
  for (const [bdx, bdz, drop] of [[0.14, 0.95, 1.12], [-0.42, 0.68, 1.26]] as [number, number, number][]) {
    const bx = x + bdx * s, bz = z + bdz * s, by = crownY - drop * s;
    kbRibbon3D(b, m.dark, [x, crownY - 0.02 * s, z], [bx, by + 0.34 * s, bz], 0.05 * s, 0.05 * s); // tangkai tandan
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.35;
      const rr = i === 5 ? 0 : 0.24 * s;
      b.add(nutGeo, m.nut, kbMat4(bx + Math.cos(a) * rr, by - (i % 2) * 0.16 * s, bz + Math.sin(a) * rr, 1, 1.16, 1, a));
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
      for (let sg = 1; sg <= 8; sg++) { const cur = at(sg / 8); kbRibbon3D(b, m.trunkAlt ?? m.trunk, prev, cur, 0.055 * s, 0.055 * s); prev = cur; }
      // anak daun: pasangan SIMETRIS teratur sepanjang tulang, pipih mendatar
      // (w tipis vertikal, t lebar mendatar) dengan CELAH antar anak daun,
      // terpanjang di tengah pelepah, meruncing ke ujung tulang
      const pairs = 15;
      for (let sg = 2; sg <= pairs; sg++) {
        const u = sg / (pairs + 1), base = at(u);
        const ll = (0.55 * Math.sin(Math.PI * (0.10 + 0.82 * u)) + 0.05) * s;
        for (const sgn of [-1, 1])
          kbBladeBatch(b, sg % 2 ? m.mid : m.light, base, yaw + sgn * (0.96 - u * 0.34), ll, 0.03 * s, 0.20 * s, 0.020 * s, 0.105 * s, 4);
      }
    }
  });
};

// ---- painted page textures: buku absen (Darto row EMPTY) + buku bon (Darto rows repeat) ----
const kbPageTex = (key: string, title: string, rows: [string, string][], emptyRow: number) =>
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
const kbSignTex = (key: string, text: string, bg: string) =>
  CT.paint.ctex(key, 640, 160, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 640, 160);
    g.strokeStyle = "#1a1a1a"; g.lineWidth = 8; g.strokeRect(6, 6, 628, 148);
    g.fillStyle = "#fff7e0"; g.font = "bold 72px 'DejaVu Sans', sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(text, 320, 84);
  });
// small time-jump card only (JAM 3 PAGI) — NO payoff board
type KbDraw = Parameters<ReturnType<typeof CT.stage>["card"]>[0]["draw"];
const kbDrawTime = (text: string): KbDraw => (p) => {
  const g = p.g;
  g.fillStyle = "#f7efdc"; g.fillRect(0, 0, 520, 200);
  g.strokeStyle = "#1a1a1a"; g.lineWidth = 8; g.strokeRect(4, 4, 512, 192);
  g.font = "bold 64px 'DejaVu Sans', sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#1a1a1a";
  g.fillText(text, 260, 104);
};
const kbBox = (st: { add: (o: THREE.Object3D) => void }, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z); mesh.rotation.y = ry; mesh.castShadow = true; mesh.receiveShadow = true;
  st.add(mesh); return mesh;
};
// kantung sampah plastik HITAM terikat tali di puncak (bukan vas/guci):
// badan gembung lemas, leher terpuntir, simpul + dua ujung tali terang di atas
const kbSack = (mats: { sack: THREE.Material; mud: THREE.Material; tie: THREE.Material }, s = 1) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.31, 12, 10), mats.sack);
  body.scale.set(1.06, 0.98, 0.92); body.position.y = 0.30; body.castShadow = true; g.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), mats.sack);
  belly.scale.set(1, 0.8, 0.9); belly.position.set(0.05, 0.16, 0.04); g.add(belly);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.16, 0.24, 10), mats.sack);
  neck.position.y = 0.66; neck.rotation.z = 0.10; g.add(neck);
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.030, 6, 14), mats.tie);
  tie.rotation.x = Math.PI / 2; tie.position.set(0.012, 0.74, 0); g.add(tie);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 9, 7), mats.sack);
  knot.scale.set(1, 1.25, 0.85); knot.position.set(0.03, 0.86, 0); knot.rotation.z = -0.25; g.add(knot);
  for (const sgn of [-1, 1]) { // ujung tali menjuntai dari simpul
    const end = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.20, 0.012), mats.tie);
    end.position.set(0.03 + sgn * 0.09, 0.78, 0.03); end.rotation.z = sgn * 0.55; g.add(end);
  }
  g.scale.setScalar(s);
  return g;
};

const kbInit = (w: World) => {
  const st = KB.st = CT.stage(w, { light: "day" });
  // ---- TERRAIN ----
  const tg = new THREE.PlaneGeometry(84, 84, 252, 252);
  tg.rotateX(-Math.PI / 2);
  const pos = tg.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const cDip = new THREE.Color("#57a83e"), cCrest = new THREE.Color("#8fd95e"), cc = new THREE.Color();
  const cDirt = new THREE.Color("#b39a68"), cc2 = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i) - 10;
    const h = kbH(x, z);
    pos.setY(i, h);
    cc.copy(cDip).lerp(cCrest, kbClamp01((h + 0.3) / 1.3));
    const dirt = (1 - kbSmooth((Math.abs(z + 5.2) - 1.9) / 1.2)) * (1 - kbSmooth((Math.abs(x) - 14) / 3));
    if (dirt > 0) { cc2.copy(cDirt); cc.lerp(cc2, dirt * 0.5); }
    col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
  }
  tg.setAttribute("color", new THREE.BufferAttribute(col, 3));
  tg.computeVertexNormals();
  const terrain = new THREE.Mesh(tg, CT.mat("kb-terrain", { vertexColors: true, color: "#ffffff" }));
  terrain.position.set(0, 0, -10); terrain.receiveShadow = true;
  st.add(terrain);

  const b = CT.batch();
  const treeMats: KbTreeMats = {
    trunk: CT.mat("kb-trunk", { color: "#b0814f", emissive: "#4a3016" }), trunkDark: CT.mat("kb-trunk-dark", { color: "#8a6538", emissive: "#38240f" }),
    dark: CT.mat("kb-leaf-dark", "#2f7d2e"),
    mid: CT.mat("kb-leaf-mid", "#3f9e35"), light: CT.mat("kb-leaf-light", "#63c74a"),
  };
  const bananaMats: KbTreeMats = {
    trunk: CT.mat("kb-banana-trunk", "#b5d97a"), trunkDark: CT.mat("kb-banana-seam", "#7fae4e"),
    dark: CT.mat("kb-banana-dark", "#4e9e34"),
    mid: CT.mat("kb-banana-mid", "#5cab3c"), light: CT.mat("kb-banana-light", "#7fc653"),
    fruit: CT.mat("kb-banana-fruit", "#d9c84a"),
  };
  // ---- ROAD (south) + concrete SALURAN (between road and yards) ----
  const roadMat = CT.mat("kb-road", "#7d838d");
  kbBox(st, roadMat, 40, 0.07, 2.1, 0, 0.035, -1.05);
  const dashMat = CT.mat("kb-dash", "#f2ede0");
  for (let x = -18; x <= 18; x += 2.2) kbBox(st, dashMat, 1.0, 0.02, 0.13, x, 0.08, -1.05);
  const concMat = CT.mat("kb-concrete", "#b9b4a8"), concDark = CT.mat("kb-concrete-dark", "#8f8a7e");
  // SUNKEN parit: lip top y=-0.06, clearly below road surface y=0.07;
  // shoulder strip (top y=0.02) steps down road -> shoulder -> lip
  kbBox(st, concDark, 40, 0.10, 0.20, 0, -0.03, -2.13); // south shoulder
  kbBox(st, concDark, 40, 0.10, 0.20, 0, -0.05, -3.42); // north shoulder (yard side)
  kbBox(st, concMat, 40, 0.44, 0.20, 0, -0.28, -2.28);  // south wall, lip -0.06
  kbBox(st, concMat, 40, 0.44, 0.20, 0, -0.28, -3.24);  // north wall, lip -0.06
  kbBox(st, concDark, 40, 0.08, 0.78, 0, -0.46, -2.76); // floor, top -0.42
  for (let x = -19; x <= 19; x += 2.0) {                  // slab joints
    kbBox(st, concDark, 0.07, 0.44, 0.22, x, -0.28, -2.28);
    kbBox(st, concDark, 0.07, 0.44, 0.22, x, -0.28, -3.24);
  }
  const cleanWater = new THREE.Mesh(new THREE.BoxGeometry(40, 0.05, 0.72),
    new THREE.MeshBasicMaterial({ color: "#35b6c9", transparent: true, opacity: 0.88 }));
  cleanWater.position.set(0, -0.23, -2.76); cleanWater.renderOrder = 2; st.add(cleanWater);
  KB.glints = [];
  const glintMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85, depthWrite: false });
  for (let i = 0; i < 14; i++) {
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.045), glintMat);
    gl.rotation.x = -Math.PI / 2;
    gl.position.set(-9 + i * 1.35, -0.195, -2.76 + (kbRand(i * 7) - 0.5) * 0.4);
    gl.renderOrder = 3; st.add(gl); KB.glints.push(gl);
  }
  // ---- EFEK AIR MENGALIR (koreksi pengguna 15:45 WIB): garis aliran +
  // riak bergerak searah aliran (+x) di permukaan air jernih, daun kecil
  // hanyut mengikuti aliran; berhenti/keruh di segmen mampet, lebih kuat
  // saat hujan, riak pengerukan saat cangkul bekerja. Mesh biasa, bukan Points.
  KB.flowLines = [];
  const flowMat = new THREE.MeshBasicMaterial({ color: "#dff8ff", transparent: true, opacity: 0.75, depthWrite: false });
  for (let i = 0; i < 26; i++) {
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.55 + kbRand(i * 3) * 0.5, 0.035), flowMat);
    fl.rotation.x = -Math.PI / 2;
    fl.position.set(-10 + i * 0.8, -0.19, -2.76 + (kbRand(i * 7 + 1) - 0.5) * 0.48);
    fl.renderOrder = 3; st.add(fl); KB.flowLines.push(fl);
  }
  KB.flowLeaves = [];
  for (let i = 0; i < 6; i++) {
    const lf = new THREE.Mesh(new THREE.CircleGeometry(0.085, 7),
      new THREE.MeshBasicMaterial({ color: i % 2 ? "#7ac74f" : "#c98a3a", transparent: true, opacity: 0.95, depthWrite: false }));
    lf.rotation.x = -Math.PI / 2; lf.scale.set(1.5, 0.8, 1);
    lf.position.set(-8 + i * 3.1, -0.185, -2.76 + (kbRand(i * 11) - 0.5) * 0.4);
    lf.renderOrder = 3; st.add(lf); KB.flowLeaves.push(lf);
  }
  KB.digRipples = [];
  for (let i = 0; i < 3; i++) {
    const rp = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.018, 6, 24),
      new THREE.MeshBasicMaterial({ color: "#e8fbff", transparent: true, opacity: 0.8, depthWrite: false }));
    rp.rotation.x = Math.PI / 2; rp.position.set(0.75, -0.185, -2.82);
    rp.renderOrder = 3; rp.visible = false; st.add(rp); KB.digRipples.push(rp);
  }
  // ---- clogged segment: brown water + floating trash + overflow onto the road ----
  const mudMat = CT.mat("kb-mud", "#5d4030"), brownMat = new THREE.MeshBasicMaterial({ color: "#7a5a34", transparent: true, opacity: 0.94 });
  const dirty = new THREE.Group();
  const dw = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.10, 0.74), brownMat);
  dw.position.set(4.0, -0.14, -2.76); dw.renderOrder = 2; dirty.add(dw);
  const trashMats = [CT.mat("kb-trash-a", "#e5484d"), CT.mat("kb-trash-b", "#f2ede0"), CT.mat("kb-trash-c", "#3a6ea8"), CT.mat("kb-trash-d", "#e8a33a")];
  const trash = new THREE.Group();
  for (let i = 0; i < 16; i++) {
    const tx = 1.6 + kbRand(i * 13 + 1) * 4.8, tz = -2.76 + (kbRand(i * 7 + 2) - 0.5) * 0.45;
    const kind = i % 3;
    const m = kind === 0
      ? new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.26, 8), trashMats[i % 4])
      : kind === 1
        ? new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 6), trashMats[i % 4])
        : new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.16), trashMats[i % 4]);
    if (kind === 0) m.rotation.z = Math.PI / 2;
    if (kind === 1) m.scale.set(1.2, 0.55, 1);
    m.position.set(tx, -0.05, tz); m.rotation.y = kbRand(i * 3) * 3;
    trash.add(m);
  }
  dirty.add(trash); KB.trashFloat = trash;
  const mudPile = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), mudMat);
  mudPile.scale.set(1.15, 0.34, 0.62); mudPile.position.set(4.0, -0.10, -2.76); dirty.add(mudPile);
  dirty.visible = false; st.add(dirty); KB.dirtyWater = dirty;
  const overflow = new THREE.Group();
  const ov = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.045, 2.0),
    new THREE.MeshBasicMaterial({ color: "#8a6a3e", transparent: true, opacity: 0.82, depthWrite: false }));
  ov.position.set(4.0, 0.10, -1.25); ov.renderOrder = 2; overflow.add(ov);
  const spill = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.30, 0.16),
    new THREE.MeshBasicMaterial({ color: "#7a5a34", transparent: true, opacity: 0.9 }));
  spill.position.set(4.0, 0.0, -2.18); spill.rotation.x = 0.5; overflow.add(spill);
  for (let i = 0; i < 8; i++) {
    const foam = new THREE.Mesh(new THREE.TorusGeometry(0.16 + kbRand(i * 5) * 0.14, 0.022, 6, 20),
      new THREE.MeshBasicMaterial({ color: "#e8dcc0", transparent: true, opacity: 0.8, depthWrite: false }));
    foam.rotation.x = Math.PI / 2;
    foam.position.set(1.6 + kbRand(i * 11 + 3) * 4.8, 0.13, -0.7 - kbRand(i * 7 + 4) * 1.2);
    foam.renderOrder = 3; overflow.add(foam);
  }
  KB.overflowLines = [];
  for (let i = 0; i < 10; i++) {
    const ol = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.55),
      new THREE.MeshBasicMaterial({ color: "#f2e3c2", transparent: true, opacity: 0.7, depthWrite: false }));
    ol.rotation.x = -Math.PI / 2;
    ol.position.set(1.6 + kbRand(i * 9 + 2) * 4.8, 0.135, -2.0 + (i % 5) * 0.38);
    ol.renderOrder = 3; overflow.add(ol); KB.overflowLines.push(ol);
  }
  overflow.visible = false; st.add(overflow); KB.overflow = overflow;
  // Tetangga's clogged selokan (twist) + flooded yard
  const selokan = new THREE.Group();
  const sw = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.10, 0.74), brownMat);
  sw.position.set(8.8, -0.14, -2.76); sw.renderOrder = 2; selokan.add(sw);
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), trashMats[i % 4]);
    m.scale.set(1.25, 0.55, 1);
    m.position.set(7.5 + kbRand(i * 17 + 5) * 2.6, -0.05, -2.76 + (kbRand(i * 9) - 0.5) * 0.4);
    selokan.add(m);
  }
  const sm = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), mudMat);
  sm.scale.set(1.6, 0.45, 0.7); sm.position.set(8.8, -0.10, -2.76); selokan.add(sm);
  selokan.visible = false; st.add(selokan); KB.selokanDirty = selokan;
  const flood = new THREE.Group();
  const fw = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.05, 2.9),
    new THREE.MeshBasicMaterial({ color: "#4e7a96", transparent: true, opacity: 0.88, depthWrite: false }));
  fw.position.set(8.8, 0.06, -5.3); fw.renderOrder = 2; flood.add(fw);
  for (let i = 0; i < 6; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.018, 6, 22),
      new THREE.MeshBasicMaterial({ color: "#e8fbff", transparent: true, opacity: 0.7, depthWrite: false }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(7.2 + kbRand(i * 13 + 6) * 3.2, 0.095, -4.3 - kbRand(i * 7 + 8) * 1.9);
    ring.renderOrder = 3; flood.add(ring);
  }
  flood.visible = false; st.add(flood); KB.yardFlood = flood;

  // ---- HOUSES with red genteng roofs (custom so the roof reads in close-up) ----
  KB.windowGlow = [];
  const houseAt = (hx: number, hz: number, yaw: number, wallCol: string) => {
    const g = new THREE.Group();
    const walls = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.7, 4.2), CT.mat("kb-wall-" + wallCol, wallCol));
    walls.position.y = 1.35; walls.castShadow = true; g.add(walls);
    const roofMat = CT.mat("kb-roof", "#b03a2a");
    for (const sgn of [-1, 1]) {
      // Kemiringan atap: sisi bubungan (tengah) TINGGI, sisi lisplang
      // (luar) RENDAH menaungi dinding. Tanda rotasi sebelumnya terbalik
      // sehingga atap terbaca bergeser ke belakang dari dinding (panel 14);
      // dikembalikan ke posisi semula di atas dinding — yang digeser
      // untuk menghindari atap adalah pohonnya, bukan atapnya
      // (penegasan pengguna 13 Des 2026 16:51 WIB).
      const roof = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.14, 3.0), roofMat);
      roof.position.set(0, 3.5, sgn * 1.22); roof.rotation.x = sgn * 0.62; roof.castShadow = true; g.add(roof);
      for (let i = -5; i <= 5; i++) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 3.0), CT.mat("kb-roof-rib", "#8e2f22"));
        rib.position.set(i * 0.55, 3.56, sgn * 1.22); rib.rotation.x = sgn * 0.62; g.add(rib);
      }
    }
    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 6.1, 8), CT.mat("kb-ridge", "#8e2f22"));
    ridge.rotation.z = Math.PI / 2; ridge.position.y = 4.24; g.add(ridge);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.85, 0.08), CT.mat("kb-door", "#6b4a2e"));
    door.position.set(-1.15, 0.95, 2.14); g.add(door);
    const winMat = new THREE.MeshBasicMaterial({ color: "#bfe3f2" });
    for (const wx of [0.55, 1.95]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.07), winMat);
      win.position.set(wx, 1.65, 2.14); g.add(win);
      const glow = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.88, 0.05),
        new THREE.MeshBasicMaterial({ color: "#ffd98a", transparent: true, opacity: 0.95 }));
      glow.position.set(wx, 1.65, 2.19); glow.visible = false; g.add(glow);
      KB.windowGlow!.push(glow);
    }
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.1, 0.42), CT.mat("kb-chimney", "#9a6a52"));
    chimney.position.set(2.1, 4.25, -0.7); g.add(chimney);
    g.position.set(hx, kbH(hx, hz), hz); g.rotation.y = yaw;
    st.add(g);
    return { x: hx + Math.cos(yaw) * 2.1 + Math.sin(yaw) * -0.7, y: 4.85, z: hz - Math.sin(yaw) * 2.1 + Math.cos(yaw) * -0.7, g };
  };
  const dartoHouse = houseAt(-0.6, -10.6, 0.06, "#f2e3c2");         // rumah Pak Darto
  const chimneyTop = dartoHouse;
  KB.dartoHouse = dartoHouse.g;
  KB.tetanggaHouse = houseAt(9.2, -10.6, -0.05, "#f6d9b8").g;       // rumah Tetangga
  houseAt(-11.5, -11.5, 0.3, "#e8e0cc");
  houseAt(15.5, -12, -0.35, "#f2e3c2");
  CT.house(b, -17, -16, { yaw: Math.PI / 2.6, w: 8, d: 7, h: 7, style: 1, y: kbH(-17, -16) });
  CT.house(b, 18, -17, { yaw: -Math.PI / 2.6, w: 8, d: 7, h: 8.4, style: 2, y: kbH(18, -17) });
  // bamboo fences + gates (Darto yard, Tetangga yard)
  const fenceMat = CT.mat("kb-fence", "#b89a5a");
  const postGeo = new THREE.CylinderGeometry(0.03, 0.035, 1.15, 6);
  const fenceRun = (x0: number, x1: number, z: number, gateAt: number) => {
    for (let x = x0; x <= x1; x += 0.55) {
      if (Math.abs(x - gateAt) < 0.62) continue;
      b.add(postGeo, fenceMat, kbMat4(x, 0.57, z, 1, 1, 1, 0));
    }
    for (const [a, c] of [[x0, gateAt - 0.65], [gateAt + 0.65, x1]] as [number, number][]) {
      if (c - a < 0.3) continue;
      CT.box(b, fenceMat, [a, 0.52, z - 0.03], [c, 0.58, z + 0.03]);
      CT.box(b, fenceMat, [a, 0.98, z - 0.03], [c, 1.04, z + 0.03]);
    }
    for (const sgn of [-1, 1]) b.add(new THREE.CylinderGeometry(0.05, 0.05, 1.35, 7), CT.mat("kb-gatepost", "#8a6d3b"),
      kbMat4(gateAt + sgn * 0.68, 0.67, z, 1, 1, 1, 0));
  };
  fenceRun(-3.6, 2.4, -6.9, -0.6);
  fenceRun(6.2, 12.2, -6.9, 9.2);

  // ---- POS RONDA: platform, posts, pyramid roof, bench, table + buku absen ----
  const woodMat = CT.mat("kb-wood", "#8a6d3b"), woodDark = CT.mat("kb-wood-dark", "#6b4a2e");
  kbBox(st, woodDark, 3.4, 0.22, 3.0, -5.4, 0.11, -6.4);
  for (const [px, pz] of [[-6.9, -7.7], [-3.9, -7.7], [-6.9, -5.1], [-3.9, -5.1]] as [number, number][])
    kbBox(st, woodMat, 0.16, 2.5, 0.16, px, 1.35, pz);
  const posRoof = new THREE.Mesh(new THREE.ConeGeometry(2.85, 1.25, 4), CT.mat("kb-pos-roof", "#a83a2a"));
  posRoof.position.set(-5.4, 3.2, -6.4); posRoof.rotation.y = Math.PI / 4; posRoof.castShadow = true; st.add(posRoof);
  kbBox(st, woodMat, 2.6, 0.10, 0.5, -5.4, 0.55, -7.35);          // bench
  kbBox(st, woodDark, 1.7, 0.09, 0.95, -5.4, 0.92, -5.55);        // table top
  for (const [px, pz] of [[-6.15, -5.9], [-4.65, -5.9], [-6.15, -5.2], [-4.65, -5.2]] as [number, number][])
    kbBox(st, woodDark, 0.09, 0.9, 0.09, px, 0.45, pz);
  const signPos = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.5),
    new THREE.MeshBasicMaterial({ map: kbSignTex("kb-sign-pos", "POS RONDA", "#2e6b34") }));
  signPos.position.set(-5.4, 2.35, -5.02); st.add(signPos);
  kbBox(st, woodDark, 2.1, 0.58, 0.06, -5.4, 2.35, -5.07);
  // buku absen open on the table, page tilted toward the road
  const bookGroup = (tex: THREE.Texture, coverCol: string, pw: number, ph: number) => {
    const g = new THREE.Group();
    const cover = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.10, 0.045, ph + 0.10), CT.mat("kb-cover-" + coverCol, coverCol));
    cover.castShadow = true; g.add(cover);
    const page = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph),
      new THREE.MeshBasicMaterial({ map: tex }));
    page.rotation.x = -Math.PI / 2; page.position.y = 0.028; g.add(page);
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, ph + 0.08), CT.mat("kb-cover-" + coverCol, coverCol));
    spine.position.set(-pw / 2 - 0.02, 0.01, 0); g.add(spine);
    return g;
  };
  const absen = bookGroup(kbPageTex("kb-absen", "BUKU ABSEN RT", [
    ["Bu Sari", "✓ hadir"], ["Pak RT", "✓ hadir"], ["Pak Darto", ""], ["Bu Tini", "✓ hadir"],
    ["Mas Budi", "✓ hadir"], ["Pak Haji", "✓ hadir"], ["Bu Rina", "✓ hadir"],
  ], 2), "#7a2e22", 0.82, 1.02);
  absen.position.set(-5.4, 1.10, -5.55); absen.rotation.x = 0.52; absen.rotation.y = 0.06;
  st.add(absen);
  // pen (animated writing in beat 2)
  const pen = new THREE.Group();
  const penBody = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.42, 8), CT.mat("kb-pen", "#1e3a5f"));
  penBody.position.y = 0.21; pen.add(penBody);
  const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.09, 8), CT.mat("kb-pen-tip", "#d7dde3"));
  penTip.rotation.x = Math.PI; penTip.position.y = -0.03; pen.add(penTip);
  pen.visible = false; st.add(pen); KB.pen = pen;

  // ---- WARUNG: counter, shelves of jars, striped awning, sign, warm lamp, buku bon ----
  const warungWall = CT.mat("kb-warung-wall", "#f6e8c8");
  kbBox(st, warungWall, 3.6, 2.6, 0.18, 4.8, 1.3, -8.3);
  kbBox(st, warungWall, 0.18, 2.6, 2.4, 3.05, 1.3, -7.15);
  kbBox(st, warungWall, 0.18, 2.6, 2.4, 6.55, 1.3, -7.15);
  const wRoof = kbBox(st, CT.mat("kb-warung-roof", "#b03a2a"), 4.2, 0.13, 3.3, 4.8, 3.05, -7.2);
  wRoof.rotation.x = 0.18;
  for (let i = 0; i < 7; i++) { // striped awning over the counter
    const stripe = kbBox(st, CT.mat(i % 2 ? "kb-awn-a" : "kb-awn-b", i % 2 ? "#e8e4da" : "#2e8a6e"),
      0.58, 0.05, 1.5, 3.05 + i * 0.58, 2.52, -5.75);
    stripe.rotation.x = 0.42;
  }
  kbBox(st, woodDark, 3.4, 0.10, 0.85, 4.8, 1.02, -6.05);          // counter top
  kbBox(st, woodMat, 3.4, 0.95, 0.75, 4.8, 0.5, -6.05);
  for (let s = 0; s < 2; s++) {                                     // shelves + jars
    kbBox(st, woodMat, 3.2, 0.07, 0.4, 4.8, 1.55 + s * 0.62, -8.05);
    for (let i = 0; i < 7; i++) {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 10),
        CT.mat("kb-jar-" + (i % 4), ["#e8a33a", "#c94f6d", "#3a9e6e", "#e8e4da"][i % 4]));
      jar.position.set(3.55 + i * 0.42, 1.76 + s * 0.62, -8.05); st.add(jar);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 10), CT.mat("kb-jar-lid", "#b03a2a"));
      lid.position.set(3.55 + i * 0.42, 1.95 + s * 0.62, -8.05); st.add(lid);
    }
  }
  const signWarung = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.55),
    new THREE.MeshBasicMaterial({ map: kbSignTex("kb-sign-warung", "WARUNG", "#7a2e22") }));
  signWarung.position.set(4.8, 2.78, -5.95); st.add(signWarung);
  kbBox(st, woodDark, 2.3, 0.63, 0.06, 4.8, 2.78, -6.0);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10),
    new THREE.MeshBasicMaterial({ color: "#ffd98a" }));
  lamp.position.set(4.8, 2.25, -6.3); lamp.visible = false; st.add(lamp); KB.lampGlow = lamp;
  kbBox(st, woodDark, 0.04, 0.4, 0.04, 4.8, 2.5, -6.3);
  const bon = bookGroup(kbPageTex("kb-bon", "BUKU BON WARUNG", [
    ["Pak Darto", "karung"], ["Pak Darto", "sarung tgn"], ["Pak Darto", "baterai"],
    ["Pak Darto", "karung"], ["Pak Darto", "sarung tgn"], ["Pak Darto", "baterai"],
    ["Pak Darto", "karung"],
  ], -1), "#2e4a6e", 0.82, 1.02);
  bon.position.set(4.55, 1.20, -6.05); bon.rotation.x = 0.52; bon.rotation.y = -0.05;
  st.add(bon);
  // gloves + batteries on the counter (the bon items, readable)
  for (const sgn of [-1, 1]) {
    const glove = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.30), CT.mat("kb-glove", "#e07b2a"));
    glove.position.set(5.55 + sgn * 0.13, 1.10, -6.15); glove.rotation.y = sgn * 0.3; st.add(glove);
    for (let f = 0; f < 4; f++) {
      const finger = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.04, 0.13), CT.mat("kb-glove", "#e07b2a"));
      finger.position.set(5.55 + sgn * 0.13 + (f - 1.5) * 0.04, 1.10, -5.95); st.add(finger);
    }
  }
  for (let i = 0; i < 3; i++) {
    const batt = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 10), CT.mat("kb-batt", "#e8a33a"));
    batt.position.set(3.75 + i * 0.13, 1.15, -5.85); st.add(batt);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.04, 8), CT.mat("kb-batt-cap", "#333a42"));
    cap.position.set(3.75 + i * 0.13, 1.25, -5.85); st.add(cap);
  }

  // ---- KAMAR INTERIOR di dalam rumah: tempat tidur HANYA tampil di adegan
  // demam (Darto) / tidur siang (Tetangga), kamera dari dalam ruangan;
  // di panel lain kamar + tempat tidur disembunyikan total (kbPoseWorld) ----
  const bedAt = (blanketCol: string) => {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.32, 2.3), woodDark);
    frame.position.y = 0.28; frame.castShadow = true; g.add(frame);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 2.2), CT.mat("kb-mattress", "#f2ede0"));
    mattress.position.y = 0.53; g.add(mattress);
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, 0.5), CT.mat("kb-pillow", "#ffffff"));
    pillow.position.set(0, 0.68, -0.82); g.add(pillow);
    // selimut terlipat di ujung kaki saja (koreksi 17:49: tidak memotong
    // torso, karakter duduk di atas kasur, selimut di kaki/pangkuan bawah)
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 0.78), CT.mat("kb-blanket-" + blanketCol, blanketCol));
    blanket.position.set(0, 0.65, 0.68); g.add(blanket);
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 0.10), woodMat);
    head.position.set(0, 0.75, -1.18); g.add(head);
    return g;
  };
  const roomAt = (cx: number, blanketCol: string, wallCol: string) => {
    const g = new THREE.Group();
    const wall = CT.mat("kb-room-wall-" + wallCol, wallCol);
    kbBox(g, CT.mat("kb-room-floor", "#b08954"), 4.8, 0.08, 3.9, 0, 0.04, 0.05);       // lantai kayu
    kbBox(g, wall, 4.8, 2.9, 0.15, 0, 1.45, -1.72);                                   // dinding belakang
    kbBox(g, wall, 0.15, 2.9, 3.9, -2.42, 1.45, 0.05);                                // dinding kiri
    kbBox(g, wall, 0.15, 2.9, 3.9, 2.42, 1.45, 0.05);                                 // dinding kanan
    kbBox(g, woodDark, 4.95, 0.20, 0.18, 0, 2.86, 1.95);                              // balok depan atas
    kbBox(g, wall, 0.75, 2.9, 0.15, -2.05, 1.45, 1.95);                               // sisa dinding depan kiri
    kbBox(g, wall, 0.75, 2.9, 0.15, 2.05, 1.45, 1.95);                                // sisa dinding depan kanan
    // jendela interior + gorden di dinding belakang
    kbBox(g, woodDark, 1.24, 1.34, 0.07, 1.38, 1.88, -1.62);
    kbBox(g, new THREE.MeshBasicMaterial({ color: "#cfeaf7" }), 1.08, 1.18, 0.05, 1.38, 1.88, -1.60);
    kbBox(g, woodDark, 0.06, 1.18, 0.06, 1.38, 1.88, -1.57);
    kbBox(g, woodDark, 1.08, 0.06, 0.06, 1.38, 1.88, -1.57);
    for (const sgn of [-1, 1])
      kbBox(g, CT.mat("kb-curtain", "#c94f6d"), 0.30, 1.45, 0.06, 1.38 + sgn * 0.68, 1.82, -1.56);
    // lukisan kecil + karpet
    kbBox(g, woodDark, 0.78, 0.58, 0.05, -1.55, 2.02, -1.62);
    kbBox(g, CT.mat("kb-picture", "#7fb069"), 0.66, 0.46, 0.04, -1.55, 2.02, -1.60);
    kbBox(g, CT.mat("kb-rug", "#a83a2a"), 2.3, 0.03, 1.5, 0, 0.10, 0.95);
    const bed = bedAt(blanketCol); bed.position.set(0, 0.08, -0.32); g.add(bed);
    g.position.set(cx, 0, -9.9); g.visible = false; st.add(g);
    return g;
  };
  KB.roomDarto = roomAt(-0.6, "#3a6ea8", "#f7ead2");
  KB.roomTetangga = roomAt(8.8, "#c94f6d", "#f3e2cf");
  // kompres bowl on bedside table inside Darto room
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.13, 0.13, 14), CT.mat("kb-bowl", "#e8e4da"));
  bowl.position.set(1.05, 0.63, -0.75); KB.roomDarto.add(bowl);
  kbBox(KB.roomDarto, woodDark, 0.55, 0.5, 0.55, 1.05, 0.33, -0.75);
  // wall clock showing midday inside Tetangga room (twist tidur siang)
  const clock = new THREE.Group();
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 24), CT.mat("kb-clock", "#f7efdc"));
  face.rotation.x = Math.PI / 2; clock.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 28), CT.mat("kb-clock-rim", "#7a2e22"));
  clock.add(rim);
  const hourH = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.20, 0.02), CT.mat("kb-clock-hand", "#1a1a1a"));
  hourH.position.set(0.05, 0.07, 0.045); hourH.rotation.z = -0.5; clock.add(hourH);
  const minH = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.28, 0.02), CT.mat("kb-clock-hand", "#1a1a1a"));
  minH.position.set(0, 0.12, 0.045); clock.add(minH);
  clock.position.set(-1.55, 2.15, -1.60); KB.roomTetangga.add(clock);

  // ---- cangkul (animated digging), lump of mud, sacks, caping, headlamp ----
  const cangkul = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 1.25, 8), CT.mat("kb-cangkul-handle", "#a97c50"));
  handle.position.y = -0.55; handle.castShadow = true; cangkul.add(handle);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.045), CT.mat("kb-cangkul-blade", "#5a646e"));
  blade.position.set(0, -1.28, 0.13); blade.rotation.x = 0.55; blade.castShadow = true; cangkul.add(blade);
  const bladeEdge = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.05), CT.mat("kb-cangkul-edge", "#d7dde3"));
  bladeEdge.position.set(0, -1.46, 0.24); bladeEdge.rotation.x = 0.55; cangkul.add(bladeEdge);
  cangkul.visible = false; st.add(cangkul); KB.cangkul = cangkul;
  const lump = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), mudMat);
  lump.scale.set(1.15, 0.8, 1); lump.castShadow = true; lump.visible = false; st.add(lump); KB.lump = lump;
  const sackMats = { sack: CT.mat("kb-sack", "#1c1e22"), mud: mudMat, tie: CT.mat("kb-sack-tie", "#e8e4da") };
  const sacksFew = new THREE.Group();
  [[2.05, -3.85, 0.2], [2.55, -3.95, -0.3], [1.6, -4.15, 0.5]].forEach(([sx, sz, ry]) => {
    const s = kbSack(sackMats, 0.78); s.position.set(sx, 0, sz); s.rotation.y = ry; sacksFew.add(s);
  });
  sacksFew.visible = false; st.add(sacksFew); KB.sacksFew = sacksFew;
  const sacksMany = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const s = kbSack(sackMats, 0.70 + kbRand(i * 7) * 0.12);
    s.position.set(-2.4 + i * 0.78, 0, -5.05 + (i % 2) * 0.18); s.rotation.y = kbRand(i * 3) * 1.2;
    sacksMany.add(s);
  }
  for (let i = 0; i < 6; i++) {
    const s = kbSack(sackMats, 0.68);
    s.position.set(-1.9 + i * 0.8, 0.50, -5.22); s.rotation.y = kbRand(i * 11) * 1.2;
    sacksMany.add(s);
  }
  sacksMany.visible = false; st.add(sacksMany); KB.sacksMany = sacksMany;
  const caping = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.22, 16), CT.mat("kb-caping", "#cbb37e"));
  caping.castShadow = true; caping.visible = false; st.add(caping); KB.caping = caping;
  const senter = new THREE.Group();
  // head strap: flat band around the forehead (not a ring on top of the head)
  // two short side straps from the lamp back to the sides of the head
  for (const sgn of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.03), CT.mat("kb-senter-strap", "#333a42"));
    strap.position.set(sgn * 0.17, 0.06, 0.08); strap.rotation.y = -sgn * 0.65; senter.add(strap);
  }
  const lampBox = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 0.11), CT.mat("kb-senter", "#e8a33a"));
  lampBox.position.set(0, 0.06, 0.19); senter.add(lampBox);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12),
    new THREE.MeshBasicMaterial({ color: "#fff3b0" }));
  lens.rotation.x = Math.PI / 2; lens.position.set(0, 0.06, 0.265); senter.add(lens);
  senter.visible = false; st.add(senter); KB.senter = senter;
  // narrow soft beam from the forehead lamp down to the parit, offset beside
  // the torso so it never covers body/face/cangkul/karung
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 2.0, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: "#ffe9a0", transparent: true, opacity: 0.04, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  cone.visible = false; cone.renderOrder = 4; st.add(cone); KB.senterCone = cone;
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.36, 20),
    new THREE.MeshBasicMaterial({ color: "#ffedb5", transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending }));
  pool.rotation.x = -Math.PI / 2; pool.scale.set(1, 0.62, 1);
  pool.visible = false; pool.renderOrder = 3; st.add(pool); KB.senterPool = pool;
  // kompres: folded wet cloth flat against the forehead (rounded pad following
  // the forehead curve, fold line + hem) — soft cloth, NOT a stiff slab
  const kompres = new THREE.Group();
  const clothMat = CT.mat("kb-kompres", "#eef4f8"), clothStripe = CT.mat("kb-kompres-stripe", "#b9d4e4");
  const pad = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), clothMat);
  pad.scale.set(0.40, 0.155, 0.065); kompres.add(pad);
  const fold = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), clothStripe);
  fold.scale.set(0.36, 0.075, 0.045); fold.position.set(0, 0.045, 0.022); kompres.add(fold);
  kompres.visible = false; st.add(kompres); KB.kompres = kompres;
  // berkat parcel carried past Darto gate (eskalasi)
  const berkat = new THREE.Group();
  const parcel = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.52), CT.mat("kb-berkat", "#e8dcc0"));
  parcel.castShadow = true; berkat.add(parcel);
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.56), CT.mat("kb-berkat-cloth", "#c94f6d"));
  cloth.position.y = 0.20; berkat.add(cloth);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 7), CT.mat("kb-berkat-cloth", "#c94f6d"));
  knot.position.y = 0.30; berkat.add(knot);
  berkat.visible = false; st.add(berkat); KB.berkat = berkat;
  // brooms for warga kerja bakti (static leaning + one animated by placement time)
  const broomAt = (bx: number, bz: number, ry: number) => {
    const g = new THREE.Group();
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.35, 7), CT.mat("kb-broom-stick", "#a97c50"));
    stick.position.y = 0.75; g.add(stick);
    for (let i = 0; i < 7; i++) {
      const bristle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.42, 5), CT.mat("kb-broom", "#c9a84c"));
      bristle.position.set((i - 3) * 0.045, 0.16, 0); bristle.rotation.z = (i - 3) * 0.16; g.add(bristle);
    }
    g.position.set(bx, 0, bz); g.rotation.set(0.35, ry, 0.15); st.add(g);
  };
  broomAt(-3.55, -3.75, 0.4); broomAt(-6.6, -3.9, -0.5); broomAt(7.7, -4.0, 0.9);
  // wheelbarrow with mud near pos ronda
  const barrow = new THREE.Group();
  const tray = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.38, 0.72), CT.mat("kb-barrow", "#3a7a4e"));
  tray.position.y = 0.52; tray.castShadow = true; barrow.add(tray);
  const barrowMud = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), mudMat);
  barrowMud.scale.set(1.25, 0.45, 0.75); barrowMud.position.y = 0.74; barrow.add(barrowMud);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.055, 8, 18), CT.mat("kb-wheel", "#333a42"));
  wheel.position.set(0.62, 0.21, 0); barrow.add(wheel);
  for (const sgn of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.06), CT.mat("kb-barrow-leg", "#5a646e"));
    leg.position.set(-0.42, 0.21, sgn * 0.26); barrow.add(leg);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.55, 7), CT.mat("kb-barrow-leg", "#5a646e"));
    grip.rotation.z = Math.PI / 2; grip.position.set(-0.78, 0.55, sgn * 0.26); barrow.add(grip);
  }
  barrow.position.set(-2.9, 0, -4.75); barrow.rotation.y = 0.5; st.add(barrow);

  // ---- trees: back wall, banana by Darto/Tetangga yards, coconut palms ----
  // Koreksi pengguna 15:35 WIB: SEMUA kelapa memakai kbCoconut bentuk
  // terkunci yang sama (bukan hanya panel hook/penutup), dan TIDAK ADA
  // batang pohon (kelapa/pisang/latar) yang menembus atap — semua batang
  // berdiri di tanah bebas di samping bangunan, di luar tapak atap.
  for (let x = -22; x <= 22; x += 4.4) {
    if (Math.abs(Math.abs(x) - 17) < 5.5) continue; // jangan tembus atap rumah jauh
    kbTree(b, treeMats, x + (kbRand(x * 7) - 0.5) * 1.6, -20 + (kbRand(x * 3) - 0.5) * 2, 6.5 + kbRand(x * 11) * 2.5, Math.floor(Math.abs(x)) + 2);
  }
  for (let x = -19; x <= 19; x += 5.6) {
    if (Math.abs(x) < 21) continue; // baris ini seluruhnya di tapak atap rumah samping
    kbTree(b, treeMats, x + (kbRand(x * 5) - 0.5) * 1.5, -14.5 + (kbRand(x * 13) - 0.5) * 2, 5 + kbRand(x * 17) * 2, Math.floor(Math.abs(x)) + 5);
  }
  // pisang: di pekarangan, selatan/barat/timur tapak atap (bukan di bawah atap).
  // Penegasan pengguna 16:51 WIB: POHON yang digeser menjauhi bangunan,
  // atap/bangunan tetap di posisi aslinya.
  kbBanana(b, bananaMats, 7.6, -6.4, 6.6, 41);   // pekarangan Tetangga, timur warung; mahkota TIDAK menyatu dgn kelapa penutup (koreksi 16:31), batang jelas di timur tapak atap warung
  kbBanana(b, bananaMats, -5.6, -10.4, 6.2, 43); // barat rumah Darto, digeser menjauhi atap rumah + atap pos ronda
  kbBanana(b, bananaMats, 13.6, -8.2, 6.4, 45);  // timur rumah Tetangga, luar tapak atap
  const coconutMats: KbTreeMats & { nut: THREE.Material } = {
    // hijau ALAMI terang (tidak hitam di bayangan, tidak neon); buah hijau kekuningan
    trunk: CT.mat("kb-coconut-trunk", { color: "#c49a68", emissive: "#5a3c1c" }), trunkAlt: CT.mat("kb-coconut-trunk-alt", { color: "#a87f52", emissive: "#4a3016" }),
    trunkDark: CT.mat("kb-coconut-ring", { color: "#7d5a36", emissive: "#33200e" }),
    dark: CT.mat("kb-coconut-dark", "#45963f"),
    mid: CT.mat("kb-coconut-mid", "#57b84a"), light: CT.mat("kb-coconut-light", "#84cc5e"),
    nut: CT.mat("kb-coconut-nut", "#c2cf52"),
  };
  // AUDIT 17:04 WIB — SEMUA kelapa di video diganti pohon kelapa baru yang
  // sama persis: total 3 pohon, semuanya kbCoconut spesifikasi terkunci
  // dengan seed sama + proporsi diskalakan seragam. Tidak ada kelapa/palma
  // bentuk lain di dunia ini: 3 pisang berdaun lebar mulus, pohon latar
  // kbTree bulat berumpun jelas non-palma, semak kbBush bulat.
  // Posisi di tanah bebas di samping bangunan: barat pos ronda (hook),
  // tenggara sudut rumah Darto di pekarangan depan (penutup aerial,
  // batang jelas selatan tapak atap rumah dan barat tapak atap warung),
  // dan barat rumah samping. Pohon yang digeser, atap tetap (16:51 WIB).
  kbCoconut(b, coconutMats, -8.5, -7.8, 5.0, 61);
  kbCoconut(b, coconutMats, 2.55, -6.85, 4.6, 61);
  kbCoconut(b, coconutMats, -16.3, -7.7, 6.6, 61);
  for (const [bx, bz, bs, bseed] of [[-7.6, -4.4, 0.9, 21], [7.0, -4.5, 0.85, 23], [-4.3, -8.2, 1.0, 25], [3.1, -4.6, 0.8, 27], [12.8, -5.2, 0.95, 29]] as [number, number, number, number][])
    kbBush(b, treeMats, bx, bz, bs, bseed);
  // sawah glimpse east (beat 7 "sawah"): bright green patch + rice tufts
  CT.box(b, CT.mat("kb-sawah", "#7ac74f"), [13.5, 0.0, -9.5], [21, 0.10, -3.6]);
  for (let i = 0; i < 60; i++) {
    const px = 14 + kbRand(i * 13 + 2) * 6.4, pz = -9 + kbRand(i * 7 + 3) * 5;
    for (let k = 0; k < 4; k++)
      kbBladeBatch(b, k % 2 ? treeMats.light : treeMats.mid, [px, 0.10, pz], k * 1.7 + kbRand(i + k), 0.42, 0.34, 0.16, 0.05, 0.01, 5);
  }
  CT.build(b, st);
  KB.smokeBase = [chimneyTop.x, chimneyTop.y, chimneyTop.z];

  // ---- rain: thin mesh streaks (InstancedMesh), NEVER THREE.Points ----
  const rainGeo = new THREE.BoxGeometry(0.019, 0.42, 0.019);
  const rainMat = new THREE.MeshBasicMaterial({ color: "#eaf6ff", transparent: true, opacity: 0.95 });
  const rain = new THREE.InstancedMesh(rainGeo, rainMat, 340);
  rain.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  rain.frustumCulled = false; rain.visible = false; rain.renderOrder = 5;
  st.add(rain); KB.rain = rain;
  const darkClouds = new THREE.Group();
  const cloudMat = CT.mat("kb-cloud-dark", "#5a6472");
  for (let i = 0; i < 7; i++) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(1.6 + kbRand(i * 7) * 1.3, 10, 8), cloudMat);
    c.scale.set(1.5, 0.45, 1);
    c.position.set(-4 + i * 2.6, 7.6 + kbRand(i * 3) * 0.8, -6.5 + (kbRand(i * 5) - 0.5) * 3);
    darkClouds.add(c);
  }
  darkClouds.visible = false; st.add(darkClouds); KB.cloudsDark = darkClouds;

  // ---- bumbu: birds, falling leaf, kitchen smoke, chicken, fireflies ----
  KB.birds = [];
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    const bm = CT.mat("kb-bird", "#7a5a3a"), bd = CT.mat("kb-bird-dark", "#5d4037");
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 9, 7), bm);
    body.scale.set(1.5, 0.9, 0.9); g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 7), bd);
    head.position.set(0.16, 0.05, 0); g.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 6), CT.mat("kb-bird-beak", "#2b2b2b"));
    beak.rotation.z = -Math.PI / 2; beak.position.set(0.26, 0.05, 0); g.add(beak);
    const wl = new THREE.Group(), wr = new THREE.Group();
    for (const [wing, sgn] of [[wl, 1], [wr, -1]] as [THREE.Group, number][]) {
      const wmesh = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.02, 0.42), bd);
      wmesh.position.z = sgn * 0.24; wing.add(wmesh); g.add(wing);
    }
    g.visible = false; st.add(g); KB.birds.push({ g, wl, wr });
  }
  const fallLeaf = new THREE.Group();
  kbBladeGroup(fallLeaf, CT.mat("kb-fall-leaf", "#c98a3a"), [0, 0, 0], 0, 0.3, 0.05, 0.08, 0.13);
  fallLeaf.visible = false; st.add(fallLeaf); KB.fallLeaf = fallLeaf;
  KB.smoke = [];
  const smokeMat = new THREE.MeshBasicMaterial({ color: "#e8e4da", transparent: true, opacity: 0.55, depthWrite: false });
  for (let i = 0; i < 7; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22, 9, 7), smokeMat);
    puff.renderOrder = 3; st.add(puff); KB.smoke.push(puff);
  }
  const chicken = new THREE.Group();
  const chBody = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), CT.mat("kb-chicken", "#f2ede0"));
  chBody.scale.set(1.15, 0.95, 0.9); chBody.position.y = 0.17; chicken.add(chBody);
  const chHead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 9, 7), CT.mat("kb-chicken-head", "#f7f2e6"));
  chHead.position.set(0.13, 0.32, 0); chicken.add(chHead);
  const comb = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.02), CT.mat("kb-comb", "#d43a2e"));
  comb.position.set(0.13, 0.41, 0); chicken.add(comb);
  const chBeak = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.08, 6), CT.mat("kb-ch-beak", "#e8a33a"));
  chBeak.rotation.z = -Math.PI / 2; chBeak.position.set(0.22, 0.32, 0); chicken.add(chBeak);
  const chTail = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 7), CT.mat("kb-ch-tail", "#d8cfb8"));
  chTail.position.set(-0.15, 0.28, 0); chTail.rotation.z = 0.7; chicken.add(chTail);
  chicken.visible = false; st.add(chicken); KB.chicken = chicken;
  KB.fireflies = [];
  const ffMat = new THREE.MeshBasicMaterial({ color: "#ffe97a" });
  for (let i = 0; i < 26; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 7, 6), ffMat);
    m.visible = false; st.add(m);
    KB.fireflies.push({
      m, ph: i * 1.37,
      anchor: [-7 + kbRand(i * 13 + 1) * 15, 0.7 + kbRand(i * 7 + 2) * 1.3, -6.5 + kbRand(i * 11 + 3) * 3.5],
    });
  }
  // bumbu tambahan 15:45: kupu-kupu pagi, capung di atas parit, jemuran
  KB.butterflies = [];
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    const wm = new THREE.MeshBasicMaterial({ color: ["#e88ac0", "#f2c14e", "#7ab8e8"][i], side: THREE.DoubleSide });
    const wl = new THREE.Mesh(new THREE.CircleGeometry(0.09, 8), wm);
    wl.scale.set(1, 1.35, 1); wl.position.x = -0.085;
    const wr = wl.clone(); wr.position.x = 0.085;
    const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.17, 6), CT.mat("kb-bfly-body", "#3a2e22"));
    bd.rotation.x = Math.PI / 2;
    g.add(wl, wr, bd); g.visible = false; st.add(g);
    KB.butterflies.push({ g, wl, wr });
  }
  const dragonfly = new THREE.Group();
  const dfBody = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.42, 7), CT.mat("kb-dragonfly", "#2e8a9e"));
  dfBody.rotation.z = Math.PI / 2; dragonfly.add(dfBody);
  for (const sgn of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.42),
      new THREE.MeshBasicMaterial({ color: "#dff4ff", transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
    wing.rotation.x = -Math.PI / 2; wing.position.set(0.02, 0.02, sgn * 0.22);
    dragonfly.add(wing);
  }
  dragonfly.visible = false; st.add(dragonfly); KB.dragonfly = dragonfly;
  // jemuran di pekarangan Darto (selatan pagar, jauh dari atap): tiang + tali + baju bergoyang
  KB.clothes = [];
  const poleMat = CT.mat("kb-clothes-pole", "#8a6d3b");
  for (const px of [-3.25, -1.15]) kbBox(st, poleMat, 0.07, 1.75, 0.07, px, 0.87, -6.45);
  kbBox(st, poleMat, 2.2, 0.025, 0.025, -2.2, 1.72, -6.45);
  ["#e5484d", "#f2ede0", "#3a6ea8", "#f2c14e"].forEach((col, i) => {
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.55),
      new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
    cloth.position.set(-2.95 + i * 0.52, 1.42, -6.45);
    st.add(cloth); KB.clothes!.push(cloth);
  });
  return st;
};

// ---- KAMERA KATA PEMICU: slide cepat 0,35 dtk -> langsung close-up, tahan ----
// Stage t0 = trigger-word time - 0.35 (placeholder timings until VO is recorded).
// orbit: after landing, camera circles the small prop (buku absen/bon/senter).
type KbStage = { t0: number; pos: P3; tgt: P3; fov: number; roll?: number; orbit?: [number, number, number, number, number, number, number] };
const KB_SLIDE = 0.35;
const kbStages: KbStage[] = [
  // Beat 1 hook (0-10.5)
  { t0: 0, pos: [-0.7, 2.35, 2.4], tgt: [-3.7, 1.05, -4.7], fov: 48 },
  { t0: 2.85, pos: [-2.4, 2.0, 0.4], tgt: [-4.2, 0.95, -4.3], fov: 42 },
  { t0: 5.65, pos: [-5.4, 1.85, -2.45], tgt: [-5.4, 1.12, -5.55], fov: 38, orbit: [-5.4, -5.55, 3.1, 1.85, -0.42, 0.42, 2.6] },
  { t0: 8.45, pos: [0.9, 1.25, -0.55], tgt: [0.1, -0.15, -2.76], fov: 38 },
  // Beat 2 aturan (10.5-19)
  { t0: 10.15, pos: [-2.9, 2.1, -1.0], tgt: [-5.0, 1.0, -5.2], fov: 42 },
  { t0: 13.15, pos: [-5.4, 1.8, -2.65], tgt: [-5.4, 1.12, -5.55], fov: 38, orbit: [-5.4, -5.55, 2.9, 1.8, 0.4, -0.4, 3.4] },
  { t0: 17.15, pos: [2.2, 2.05, -0.6], tgt: [-0.7, 1.15, -6.6], fov: 42 },
  // Beat 3 eskalasi (19-28.5)
  { t0: 18.65, pos: [-0.6, 1.95, -0.7], tgt: [-2.3, 1.05, -4.1], fov: 42 },
  { t0: 21.15, pos: [-0.9, 1.95, -0.6], tgt: [-2.3, 1.05, -4.1], fov: 40 },
  { t0: 26.15, pos: [2.5, 2.05, 1.3], tgt: [0.25, 1.0, -5.5], fov: 42 },
  // Beat 4 subuh jam 3 pagi (28.5-37) — visual langsung malam
  { t0: 28.15, pos: [0.6, 2.7, 3.8], tgt: [-1.4, 0.85, -3.9], fov: 46 },
  { t0: 30.65, pos: [-0.4, 2.1, 1.4], tgt: [-1.7, 0.95, -3.7], fov: 42 },
  { t0: 34.65, pos: [1.9, 1.55, -0.7], tgt: [0.1, 0.65, -3.3], fov: 40 },
  // Beat 5 kerja tersembunyi (37-47)
  { t0: 36.65, pos: [3.1, 2.05, -0.5], tgt: [0.9, 0.85, -3.7], fov: 42 },
  { t0: 39.65, pos: [3.1, 1.9, 1.0], tgt: [1.3, 0.85, -3.7], fov: 42 },
  { t0: 44.65, pos: [0.8, 1.85, -0.95], tgt: [0.8, 1.5, -3.95], fov: 38, orbit: [0.8, -3.95, 3.0, 1.85, -0.45, 0.45, 2.2] },
  // Beat 6 demam + luapan hujan (47-57.5)
  { t0: 46.65, pos: [1.9, 2.0, -5.6], tgt: [-0.6, 1.0, -10.0], fov: 42 }, // masuk kamar Darto
  { t0: 49.15, pos: [1.55, 2.05, -6.4], tgt: [-0.5, 1.05, -10.2], fov: 44 }, // interior kamar, demam
  { t0: 53.15, pos: [5.4, 2.4, 2.2], tgt: [4.5, 0.6, -3.1], fov: 44 },
  { t0: 55.65, pos: [8.3, 2.15, 2.3], tgt: [5.0, 0.6, -3.4], fov: 44 },
  // Beat 7 reveal buku bon (57.5-72) — malam warung, lalu pagi sawah
  { t0: 57.15, pos: [4.8, 2.15, -1.2], tgt: [4.8, 1.15, -6.4], fov: 44 },
  { t0: 59.65, pos: [6.3, 1.9, -2.6], tgt: [5.3, 1.1, -5.2], fov: 40 },
  { t0: 63.15, pos: [4.55, 1.85, -2.95], tgt: [4.55, 1.2, -6.05], fov: 38, orbit: [4.55, -6.05, 3.1, 1.85, -0.42, 0.42, 2.4] },
  { t0: 65.65, pos: [4.55, 1.8, -3.35], tgt: [4.55, 1.2, -6.05], fov: 38, orbit: [4.55, -6.05, 2.7, 1.8, 0.42, -0.3, 3.6] },
  { t0: 70.15, pos: [6.2, 2.05, -0.2], tgt: [3.4, 1.0, -3.9], fov: 42 },
  // Beat 8 payoff (72-86.5) — tanpa papan angka
  { t0: 71.65, pos: [0.8, 2.7, 1.9], tgt: [0.7, 0.75, -4.3], fov: 44 },
  { t0: 75.15, pos: [3.9, 2.45, 0.1], tgt: [0.4, 0.8, -4.35], fov: 40 },
  { t0: 80.15, pos: [3.9, 1.9, -1.0], tgt: [2.7, 1.1, -4.1], fov: 40 },
  { t0: 84.15, pos: [0.1, 1.85, -1.3], tgt: [-1.3, 1.1, -4.1], fov: 40 },
  // Beat 9 twist (86.5-96.5)
  { t0: 86.15, pos: [8.8, 2.25, -5.4], tgt: [8.8, 1.0, -9.8], fov: 44 }, // masuk kamar Tetangga
  { t0: 89.15, pos: [10.45, 2.0, -6.4], tgt: [8.7, 1.0, -10.1], fov: 44 }, // interior kamar, tidur siang
  { t0: 92.65, pos: [10.4, 1.3, -0.5], tgt: [8.8, -0.12, -2.76], fov: 38 },
  { t0: 94.85, pos: [11.9, 2.5, 0.2], tgt: [8.6, 0.8, -5.4], fov: 42 },
  // Beat 10 penutup (96.5-107)
  { t0: 96.15, pos: [-5.4, 1.85, -2.45], tgt: [-5.4, 1.12, -5.55], fov: 38, orbit: [-5.4, -5.55, 3.1, 1.85, 0.42, -0.42, 5.5] },
  { t0: 103.65, pos: [0.5, 10.8, 6.8], tgt: [0.1, 0.3, -5.9], fov: 46 },
];
const kbStagePos = (s: KbStage, t: number): P3 => {
  if (!s.orbit) return s.pos;
  const [cx, cz, r, y, a0, a1, dur] = s.orbit;
  const u = kbSmooth((t - (s.t0 + KB_SLIDE)) / dur);
  const a = kbLerp(a0, a1, u);
  return [cx + r * Math.sin(a), y, cz + r * Math.cos(a)];
};
const kbCam = (t: number): KbCamPose => {
  let i = 0;
  for (let k = 0; k < kbStages.length; k++) if (t >= kbStages[k].t0) i = k;
  const cur = kbStages[i];
  let pos = kbStagePos(cur, t), tgt = cur.tgt, fov = cur.fov;
  if (i > 0 && t < cur.t0 + KB_SLIDE) {
    const u = kbSmooth((t - cur.t0) / KB_SLIDE);
    const prev = kbStages[i - 1];
    pos = kbLerp3(kbStagePos(prev, cur.t0), pos, u);
    tgt = kbLerp3(prev.tgt, cur.tgt, u);
    fov = kbLerp(prev.fov, cur.fov, u);
  }
  return { pos, tgt, fov, roll: cur.roll ?? 0 };
};

// waktu suasana: subuh gelap 28.5-47, hujan mendung gelap 52.8-57.5,
// malam warung 57.5-69.8, selebihnya pagi/siang cerah
const kbNight = (t: number) => (t >= 28.5 && t < 47) || (t >= 52.8 && t < 69.8);
const kbRainOn = (t: number) => t >= 52.8 && t < 57.5;

// Darto position helper shared by poseWorld (cangkul/senter/caping) and kbFrame
const kbDartoAt = (t: number): P3 | null => {
  if (t >= 28.5 && t < 37) { // walking along the channel, headlamp on
    const u = kbSmooth((t - 28.5) / 8.5);
    return [kbLerp(-3.4, 0.55, u), 0, -3.95];
  }
  if (t >= 37 && t < 47) return [0.8, 0, -3.95];                    // digging
  if (t >= 69.8 && t < 72) {                                        // walking to sawah
    const u = kbSmooth((t - 69.8) / 2.2);
    return [kbLerp(2.8, 5.6, u), 0, -3.95];
  }
  if (t >= 72 && t < 86.5) return [-1.3, 0, -4.1];                  // payoff, head bowed
  if (t >= 103.65) {                                                // walking home, far
    const u = kbSmooth((t - 103.65) / 3.35);
    return [kbLerp(-1.6, 0.2, u), 0, -3.95];
  }
  return null;
};

// ---- per-frame world state (deterministic from t) ----
const kbPoseWorld = (t: number) => {
  const night = kbNight(t), rainOn = kbRainOn(t);
  // clogged channel + overflow only while Darto is feverish / rain falls
  if (KB.dirtyWater) KB.dirtyWater.visible = t >= 50.5 && t < 57.5;
  if (KB.overflow) KB.overflow.visible = t >= 53.2 && t < 57.5;
  if (KB.trashFloat) KB.trashFloat.position.y = 0.02 * Math.sin(t * 3.1);
  if (KB.selokanDirty) KB.selokanDirty.visible = t >= 92.3 && t < 96.5;
  if (KB.yardFlood) KB.yardFlood.visible = t >= 94.5 && t < 96.5;
  if (KB.sacksFew) KB.sacksFew.visible = t >= 34.5 && t < 47;
  if (KB.sacksMany) KB.sacksMany.visible = t >= 71.65 && t < 86.5;
  // kamar interior + tempat tidur hanya di adegannya; eksterior rumah
  // disembunyikan selama kamera di dalam ruangan
  const inDartoRoom = t >= 46.65 && t < 53.15;
  const inTetanggaRoom = t >= 86.15 && t < 92.65;
  if (KB.roomDarto) KB.roomDarto.visible = inDartoRoom;
  if (KB.dartoHouse) KB.dartoHouse.visible = !inDartoRoom;
  if (KB.roomTetangga) KB.roomTetangga.visible = inTetanggaRoom;
  if (KB.tetanggaHouse) KB.tetanggaHouse.visible = !inTetanggaRoom;
  (KB.glints ?? []).forEach((gl, i) => {
    const s = 0.6 + 0.7 * Math.abs(Math.sin(t * 2.2 + i * 1.9));
    gl.scale.set(s, 1, 1);
    gl.position.x = -9 + ((i * 1.35 + t * 0.55) % 19);
    gl.visible = !night && !rainOn;
  });
  // air mengalir: garis aliran + daun hanyut bergerak +x; di segmen mampet
  // (x 1.2..6.8 saat dirtyWater tampil) aliran berhenti; hujan = lebih cepat
  const clogged = t >= 50.5 && t < 57.5;
  const flowSpeed = rainOn ? 1.7 : 0.85;
  (KB.flowLines ?? []).forEach((fl, i) => {
    const x = -10 + ((i * 0.8 + t * flowSpeed) % 20);
    fl.position.x = x;
    fl.visible = !(clogged && x > 1.2 && x < 6.8);
    fl.scale.x = rainOn ? 1.5 : 1;
    (fl.material as THREE.MeshBasicMaterial).opacity = night ? 0.45 : 0.75;
  });
  (KB.flowLeaves ?? []).forEach((lf, i) => {
    const x = -9 + ((i * 3.1 + t * flowSpeed * 0.92) % 18);
    lf.position.x = x;
    lf.position.y = -0.185 + 0.012 * Math.sin(t * 2.6 + i * 1.7);
    lf.rotation.z = t * 0.35 + i;
    lf.visible = !(clogged && x > 1.2 && x < 6.8);
  });
  // riak pengerukan: cincin membesar dari titik cangkul selama beat kerja
  (KB.digRipples ?? []).forEach((rp, i) => {
    const digging = t >= 37 && t < 47;
    rp.visible = digging;
    if (digging) {
      const u = (t * 0.9 + i / 3) % 1;
      rp.scale.setScalar(0.5 + u * 2.1);
      (rp.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - u);
    }
  });
  // luapan mengalir ke jalan: garis buih bergerak ke selatan (+z) + berdenyut
  (KB.overflowLines ?? []).forEach((ol, i) => {
    ol.position.z = -2.15 + ((i % 5) * 0.38 + t * 0.85) % 1.9;
    ol.scale.y = 1 + 0.3 * Math.sin(t * 5 + i);
  });
  // rain streaks falling (mesh lines, deterministic cycle)
  if (KB.rain) {
    KB.rain.visible = rainOn;
    if (rainOn) {
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(0.12, 0, 0.18)), one = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
      for (let i = 0; i < 340; i++) {
        const rx = -3 + kbRand(i * 13 + 1) * 13, rz = -7 + kbRand(i * 7 + 2) * 7.5;
        const fall = (t * 5.2 + kbRand(i * 11 + 3) * 6) % 6;
        p.set(rx + fall * 0.35, 6 - fall, rz);
        m4.compose(p, q, one);
        KB.rain.setMatrixAt(i, m4);
      }
      KB.rain.instanceMatrix.needsUpdate = true;
    }
  }
  if (KB.cloudsDark) KB.cloudsDark.visible = rainOn;
  if (KB.lampGlow) KB.lampGlow.visible = t >= 57.5 && t < 69.8;
  for (const g of KB.windowGlow ?? []) g.visible = night;
  // pen writing on the absen book (beat 2 "dicatat")
  if (KB.pen) {
    const on = t >= 12.8 && t < 17.2;
    KB.pen.visible = on;
    if (on) {
      const stroke = Math.sin(t * 7) * 0.10;
      KB.pen.position.set(-5.55 + stroke + 0.05 * Math.sin(t * 2.1), 1.38 + 0.03 * Math.abs(Math.sin(t * 7)), -5.38);
      KB.pen.rotation.set(0.62, 0, 0.35 + 0.12 * Math.sin(t * 7));
    }
  }
  // berkat parcel in the carrier's hands (beat 3, walks past Darto gate)
  if (KB.berkat) {
    const on = t >= 24.5 && t < 28.5;
    KB.berkat.visible = on;
    if (on) {
      const u = kbSmooth((t - 24.5) / 4);
      KB.berkat.position.set(kbLerp(-2.6, 2.2, u), 1.02 + 0.04 * Math.abs(Math.sin(t * 6)), -5.55);
      KB.berkat.rotation.y = 0.15 * Math.sin(t * 3);
    }
  }
  // cangkul digging cycle + mud lump: cut -> lift -> drop into sack (beat 5 utuh)
  const darto = kbDartoAt(t);
  const digging = t >= 37 && t < 47;
  const carrying = (t >= 69.8 && t < 72) || t >= 103.65;
  if (KB.cangkul) {
    KB.cangkul.visible = digging || carrying;
    if (digging && darto) {
      const u = (t % 1.7) / 1.7;
      // raise (0-.35), chop into mud (.35-.5), lever+l lift (.5-.75), swing to sack (.75-1)
      const raise = kbSmooth(u / 0.35) * (1 - kbSmooth((u - 0.35) / 0.15));
      const lift = kbSmooth((u - 0.5) / 0.25) * (1 - kbSmooth((u - 0.85) / 0.15));
      KB.cangkul.position.set(darto[0] - 0.28 + lift * 0.55, 1.32 + raise * 0.38 + lift * 0.30, darto[2] + 0.42);
      KB.cangkul.rotation.set(-0.55 - raise * 0.75 + lift * 0.35, 0, 0.38 - lift * 0.85);
    } else if (carrying && darto) {
      KB.cangkul.position.set(darto[0] + 0.30, 1.78 + 0.03 * Math.sin(t * 6), darto[2] + 0.10);
      KB.cangkul.rotation.set(0, 0, 1.85);
    }
  }
  if (KB.lump) {
    KB.lump.visible = digging;
    if (digging && darto) {
      const u = (t % 1.7) / 1.7;
      if (u < 0.5) { // mud still in the channel
        KB.lump.position.set(darto[0] - 0.05, -0.16, -2.82);
        KB.lump.scale.set(1.15, 0.8, 1);
      } else if (u < 0.82) { // lifted on the blade, arcing toward the sack
        const v = kbSmooth((u - 0.5) / 0.32);
        KB.lump.position.set(kbLerp(darto[0] - 0.05, 2.05, v), -0.16 + Math.sin(v * Math.PI) * 1.25, kbLerp(-2.82, -3.85, v));
      } else if (u < 0.95) { // falling into the sack mouth
        const v = (u - 0.82) / 0.13;
        KB.lump.position.set(2.05, kbLerp(0.95, 0.72, v * v), -3.85);
        KB.lump.scale.set(1.15 - v * 0.5, 0.8 - v * 0.4, 1 - v * 0.5);
      } else KB.lump.visible = false;
    }
  }
  // headlamp + light cone while Darto works before dawn
  const lampOn = t >= 28.5 && t < 47;
  if (KB.senter) {
    KB.senter.visible = lampOn && !!darto;
    if (KB.senter.visible && darto) {
      KB.senter.position.set(darto[0], 1.66 + (digging ? 0.03 * Math.sin(t * 3.7) : 0.04 * Math.abs(Math.sin(t * 6))), darto[2] + 0.06);
      KB.senter.rotation.x = digging ? 0.18 : 0.08;
    }
  }
  if (KB.senterPool) KB.senterPool.visible = false;
  if (KB.senterCone) {
    KB.senterCone.visible = lampOn && !!darto && t < 44.65; // beam out of the senter close-up
    if (KB.senterCone.visible && darto) {
      const from = new THREE.Vector3(darto[0], 1.74, darto[2] + 0.34);
      const to = new THREE.Vector3(darto[0] - 0.75, -0.18, -2.76);
      KB.senterCone.position.copy(from.clone().add(to).multiplyScalar(0.5));
      KB.senterCone.scale.set(1, from.distanceTo(to) / 2.0, 1);
      KB.senterCone.lookAt(to);
      KB.senterCone.rotateX(-Math.PI / 2);
      if (KB.senterPool) {
        KB.senterPool.visible = true;
        KB.senterPool.position.set(to.x, -0.16, to.z);
      }
    }
  }
  // kompres kain terlipat di dahi Darto demam (pose duduk di tempat tidur)
  if (KB.kompres) {
    KB.kompres.visible = t >= 47 && t < 52.8;
    if (KB.kompres.visible) KB.kompres.position.set(-0.55, 1.70, -10.00);
  }
  // ---- bumbu ambient ----
  const flights: [number, number, number][] = [[4, 8, 1], [70, 74, -1], [98, 102, 1]];
  (KB.birds ?? []).forEach((bd, i) => {
    let shown = false;
    for (const [t0, t1, dir] of flights) {
      const u = (t - t0) / (t1 - t0) - i * 0.045;
      if (u < 0 || u > 1) continue;
      shown = true;
      bd.g.position.set(dir * (-16 + 32 * u), 5.6 + Math.sin(u * Math.PI) * 0.8 + i * 0.4, -13 - i * 1.4);
      bd.g.rotation.y = dir > 0 ? 0 : Math.PI;
      const flap = 0.65 * Math.sin(t * 14 + i * 2.1);
      bd.wl.rotation.x = flap; bd.wr.rotation.x = -flap;
    }
    bd.g.visible = shown && !night;
  });
  if (KB.fallLeaf) {
    const seg = t >= 10 && t < 19 ? { t0: 11, x: -7.4, z: -4.6 } : t >= 96.5 && t < 103 ? { t0: 97, x: 2.4, z: -6.2 } : null;
    KB.fallLeaf.visible = !!seg;
    if (seg) {
      const u = ((t - seg.t0) % 4.5) / 4.5;
      KB.fallLeaf.position.set(seg.x + Math.sin(u * 9) * 0.5, kbLerp(2.7, 0.15, u), seg.z + Math.cos(u * 7) * 0.3);
      KB.fallLeaf.rotation.set(u * 7, u * 11, u * 5);
    }
  }
  (KB.smoke ?? []).forEach((puff, i) => {
    const u = (t * 0.14 + i / 7) % 1;
    const base = KB.smokeBase ?? [0, 5, 0];
    puff.position.set(base[0] + u * 1.1 + Math.sin(t * 0.8 + i) * 0.08, base[1] + u * 1.7, base[2] + u * 0.3);
    puff.scale.setScalar(0.55 + u * 1.5);
    (puff.material as THREE.MeshBasicMaterial).opacity = night ? 0.3 : 0.55;
  });
  if (KB.chicken) {
    KB.chicken.visible = (t >= 8 && t < 19) || (t >= 86.5 && t < 92);
    if (KB.chicken.visible) {
      const cx = t < 50 ? -7.3 : 6.6;
      KB.chicken.position.set(cx + Math.sin(t * 0.45) * 0.7, 0, -4.6 + Math.cos(t * 0.3) * 0.3);
      KB.chicken.rotation.y = Math.cos(t * 0.45) > 0 ? 0.4 : Math.PI - 0.4;
      KB.chicken.rotation.z = 0.35 * Math.max(0, Math.sin(t * 3.4));
    }
  }
  (KB.butterflies ?? []).forEach((bf, i) => {
    bf.g.visible = !night && !rainOn && t < 86.5;
    if (!bf.g.visible) return;
    const cx = [-6.8, 3.0, 7.0][i], cz = [-4.6, -4.8, -4.7][i];
    bf.g.position.set(cx + Math.sin(t * 0.55 + i * 2.2) * 0.9,
      0.85 + 0.28 * Math.sin(t * 1.7 + i * 1.9), cz + Math.cos(t * 0.42 + i) * 0.55);
    bf.g.rotation.y = Math.cos(t * 0.55 + i * 2.2) > 0 ? 0.6 : Math.PI - 0.6;
    const flap = 0.95 * Math.sin(t * 16 + i * 2.4);
    bf.wl.rotation.y = flap; bf.wr.rotation.y = -flap;
  });
  if (KB.dragonfly) {
    KB.dragonfly.visible = !night && !rainOn;
    if (KB.dragonfly.visible) {
      KB.dragonfly.position.set(Math.sin(t * 0.38) * 5.5, 0.32 + 0.14 * Math.sin(t * 2.3), -2.76 + Math.cos(t * 0.9) * 0.22);
      KB.dragonfly.rotation.y = Math.cos(t * 0.38) > 0 ? 0 : Math.PI;
    }
  }
  (KB.clothes ?? []).forEach((cloth, i) => {
    cloth.rotation.x = 0.16 * Math.sin(t * 1.9 + i * 1.15) * (rainOn ? 2.2 : 1);
    cloth.rotation.y = 0.10 * Math.sin(t * 1.3 + i);
  });
  for (const f of KB.fireflies ?? []) {
    f.m.visible = night && !rainOn;
    if (!f.m.visible) continue;
    const [ax, ay, az] = f.anchor;
    f.m.position.set(
      ax + Math.sin(t * 0.6 + f.ph) * 0.55,
      ay + Math.sin(t * 1.1 + f.ph * 2) * 0.22,
      az + Math.cos(t * 0.5 + f.ph) * 0.5);
    f.m.scale.setScalar(0.35 + 0.85 * Math.max(0, Math.sin(t * 2.3 + f.ph * 3)));
  }
};

type KbExpr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed" | "pained" | "smile" | "smile_closed" | "lick";
type KbFront = { expr?: KbExpr; wave?: number; tilt?: number; headTilt?: number; look?: number; mode?: "march" | "stroll" | "stand" | "sit" | "fall"; phase?: number; scale?: number };

// KB_WARP: real VO time -> placeholder timeline (VO 96,73 dtk, resinkron 13 Des 2026).
// Anchored at each trigger word and word-0.35 so the 0.35s camera slide lands exactly on the word.
const KB_WARP: [number, number][] = [[0, 0], [1.73, 2.85], [2.08, 3.2], [2.83, 5.65], [3.18, 6.0], [6.25, 8.45], [6.6, 8.8], [11.39, 13.15], [11.74, 13.5], [14.79, 17.15], [15.14, 17.5], [18.61, 21.15], [18.96, 21.5], [24.03, 26.15], [24.38, 26.5], [25.93, 30.65], [26.28, 31.0], [30.61, 34.65], [30.96, 35.0], [31.99, 39.65], [32.34, 40.0], [39.07, 44.65], [39.42, 45.0], [42.03, 49.15], [42.38, 49.5], [45.17, 53.15], [45.52, 53.5], [46.57, 55.65], [46.92, 56.0], [50.05, 59.65], [50.4, 60.0], [52.67, 63.15], [53.02, 63.5], [54.45, 65.65], [54.8, 66.0], [64.51, 70.15], [64.86, 70.5], [68.29, 75.15], [68.64, 75.5], [72.71, 80.15], [73.06, 80.5], [77.39, 84.15], [77.74, 84.5], [82.73, 89.15], [83.08, 89.5], [85.17, 92.65], [85.52, 93.0], [86.87, 94.85], [87.22, 95.2], [89.37, 98.65], [89.72, 99.0], [94.51, 103.65], [94.86, 104.0], [96.73, 107]];
const kbWarp = (t: number): number => {
  if (t <= KB_WARP[0][0]) return KB_WARP[0][1];
  for (let i = 1; i < KB_WARP.length; i++) {
    if (t <= KB_WARP[i][0]) {
      const [n0, o0] = KB_WARP[i - 1], [n1, o1] = KB_WARP[i];
      return o0 + (o1 - o0) * (t - n0) / Math.max(0.001, n1 - n0);
    }
  }
  return KB_WARP[KB_WARP.length - 1][1];
};

// the whole picture from absolute time t (one continuous rail; cuts mask the jumps)
const kbFrame = (tRaw: number, raw = false) => {
  const t = raw ? tRaw : kbWarp(tRaw);
  const st = KB.st!;
  kbPoseWorld(t);
  const night = kbNight(t);
  st.light(night ? "night" : "day",
    night ? { view: [0.2, -1], az: 30, el: 38 } : { view: [0.2, -1], az: 55, el: 44 });
  const c = kbCam(t);
  st.look(c.pos, c.tgt, c.fov, c.roll);
  st.dof(0); // tidak blur (aturan pengguna)
  // small time card only — NO payoff board, NO diagram, NO big keyword captions
  if (t >= 28.5 && t < 34.65)
    st.card({ key: "kb-time-3", cw: 520, ch: 200, draw: kbDrawTime("JAM 3 PAGI"), at: [-1.85, 2.2, -4.6], w: 0.95, h: 0.42, rot: 0 });
  if (t >= 86.5 && t < 92.3) // tidur siang Zzz
    st.card({ key: "kb-zzz", cw: 300, ch: 200, draw: (p) => {
      const g = p.g; g.clearRect(0, 0, 300, 200);
      g.fillStyle = "#2e4a6e"; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = "bold 54px 'DejaVu Sans', sans-serif"; g.fillText("Z", 90, 140);
      g.font = "bold 74px 'DejaVu Sans', sans-serif"; g.fillText("Z", 165, 95);
      g.font = "bold 96px 'DejaVu Sans', sans-serif"; g.fillText("Z", 245, 45);
    }, at: [9.30, 1.98, -9.9], w: 0.55, h: 0.37, rot: 0 });
  // mud splash ring as each lump lands in the sack (beat 5)
  if (t >= 37 && t < 47) {
    const u = (t % 1.7) / 1.7;
    if (u >= 0.82 && u < 0.98) st.effect("ring", [2.05, 0.82, -3.85], 0.5, (u - 0.82) / 0.16);
  }
  if (t >= 55.9 && t < 56.5) st.effect("splash", [4.0, 0.05, -2.5], 0.9, (t - 55.9) / 0.6);

  const hideCaping = () => { if (KB.caping) KB.caping.visible = false; };
  const place = (id: number, who: typeof KB_DARTO, at: P3, o: KbFront = {}, hopY = 0) => {
    st.person({
      id, who, at: [at[0], at[1] + hopY, at[2]], scale: o.scale ?? 1,
      front: { mode: o.mode ?? "stand", expr: o.expr ?? "neutral", wave: o.wave, tilt: o.tilt ?? 0, headTilt: o.headTilt ?? 0, look: o.look ?? 0, phase: o.phase ?? 0 },
    });
    if (id === 2 && KB.caping) {
      const lampOn = t >= 28.5 && t < 47;
      const inBed = t >= 47 && t < 52.8;
      KB.caping.visible = !lampOn && !inBed;
      if (KB.caping.visible) {
        KB.caping.position.set(at[0], 1.78 + at[1] + hopY, at[2]);
        KB.caping.rotation.z = 0.06 + 0.045 * Math.sin(t * 2.1) + (o.tilt ?? 0) * 0.012;
        KB.caping.rotation.x = (o.headTilt ?? 0) * 0.014;
      }
    }
  };
  const laugh = (t0: number, t1: number): KbFront => ({
    expr: "laugh",
    wave: kbSweep(t, t0, t1, 9, 0.82, 0.16),
    tilt: 6 * Math.sin((t - t0) * 11) * kbAct(t, t0, t1),
    headTilt: 7 * Math.sin((t - t0) * 9 + 1) * kbAct(t, t0, t1),
  });
  const laughHop = (t0: number, t1: number) => 0.035 * Math.abs(Math.sin((t - t0) * 11)) * kbAct(t, t0, t1);

  // ---- Pak Darto (id 2): absent by day, working at 3 a.m. ----
  const darto = kbDartoAt(t);
  if (t >= 47 && t < 52.8) {
    // demam: duduk DI ATAS kasur interior (y=0.68, permukaan kasur 0.70,
    // pantat/kaki tidak tenggelam), kompres kain di dahi
    hideCaping();
    place(2, KB_DARTO, [-0.6, 0.68, -10.15], {
      expr: "pained", mode: "sit", scale: 0.92,
      wave: 0.30 + 0.08 * Math.sin(t * 2.0), tilt: -3, headTilt: 8, look: 0,
    });
  } else if (t >= 57.5 && t < 69.8) {
    // warung reveal: quiet at the counter edge, small smile ("Saya tidak suka ramai")
    place(2, KB_DARTO, [3.35, 0, -5.05], {
      expr: t >= 67 ? "smile_closed" : "smile",
      wave: 0.28 + 0.10 * Math.sin(t * 2.2), headTilt: kbNod(t, 68.2, 7), look: 1,
    });
  } else if (darto) {
    const digging = t >= 37 && t < 47;
    const walking = (t >= 28.5 && t < 37) || (t >= 69.8 && t < 72) || t >= 103.65;
    const payoff = t >= 72 && t < 86.5;
    place(2, KB_DARTO, darto, {
      expr: digging ? "neutral" : payoff ? (t >= 84.15 ? "smile_closed" : "smile") : "smile",
      mode: walking ? "stroll" : "stand", phase: t * 1.15,
      wave: digging ? kbSweep(t, 37, 47, 3.7, 0.62, 0.24)
        : payoff ? 0.30 + 0.10 * Math.sin(t * 2.3)
        : 0.35 + 0.12 * Math.sin(t * 2.4),
      tilt: digging ? -7 + 5 * Math.sin(t * 3.7) : payoff ? 4 * kbAct(t, 84.15, 86.5) : -3,
      headTilt: digging ? 9 + 4 * Math.sin(t * 3.7) : payoff ? 11 * kbAct(t, 84.15, 86.5) + kbNod(t, 80.9, 6) : kbNod(t, 71, 6),
      look: 1,
    }, walking ? 0.03 * Math.abs(Math.sin(t * 6)) : 0);
  } else hideCaping();

  // ---- Aku (id 1, deadpan tapi ekspresif) ----
  if (t < 10.5) {
    if (!(t >= 8.45)) place(1, KB_AKU, [-1.15, 0, -3.55], {
      expr: "neutral", wave: 0.72 + 0.14 * Math.sin(t * 3), tilt: 2 * Math.sin(t * 1.8), headTilt: -5, look: -1,
    });
  } else if (t < 19) {
    place(1, KB_AKU, [-2.45, 0, -3.8], {
      expr: "neutral", wave: 0.16 + 0.08 * Math.sin(t * 2.2), tilt: 3 * Math.sin(t * 1.8), headTilt: -6 + kbNod(t, 16.5, 6), look: -1,
    });
  } else if (t < 28.5) {
    place(1, KB_AKU, [-0.85, 0, -3.7], {
      expr: "nervous", wave: 0.5 + 0.2 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 5), headTilt: 4, look: -1,
    });
  } else if (t >= 47 && t < 52.8) {
    place(1, KB_AKU, [-2.05, 0, -5.9], {
      expr: "pained", wave: 0.42 + 0.12 * Math.sin(t * 4), tilt: -4, headTilt: 8, look: -1,
    });
  } else if (t >= 52.8 && t < 57.5) {
    place(1, KB_AKU, [6.75, 0, -3.95], {
      expr: "shock", wave: 0.85 + 0.13 * Math.sin(t * 12), tilt: 6 * Math.sin(t * 10), headTilt: 6, look: -1,
    }, kbHop(t, 55.7, 56.35, 0.12));
  } else if (t >= 57.5 && t < 72) {
    place(1, KB_AKU, [6.35, 0, -5.0], {
      expr: t >= 69.8 ? "smile" : "neutral",
      wave: 0.55 + 0.18 * Math.sin(t * 3.4), headTilt: kbNod(t, 64.5, 7), look: -1,
    });
  } else if (t >= 72 && t < 86.5) {
    place(1, KB_AKU, [0.35, 0, -3.75], {
      expr: t >= 80.15 ? "grin" : "neutral",
      wave: t >= 75 && t < 80 ? 0.55 + 0.35 * Math.sin(t * 10) * kbAct(t, 75, 80) : 0.72,
      headTilt: kbNod(t, 78.5, 7) + kbNod(t, 82.5, 6), look: 1,
    });
  } else if (t >= 86.5 && t < 96.5) {
    place(1, KB_AKU, [7.05, 0, -4.45], {
      expr: t >= 94.85 ? "smile_closed" : "neutral",
      wave: 0.28 + 0.10 * Math.sin(t * 2.4), tilt: 3 * Math.sin(t * 1.9), headTilt: -5, look: 1,
    });
  } else if (t >= 96.5 && t < 103.65) {
    place(1, KB_AKU, [-3.85, 0, -4.55], {
      expr: "neutral", wave: 0.35 + 0.12 * Math.sin(t * 2.6), headTilt: -5 + kbNod(t, 100.5, 6), look: -1,
    });
  } else if (t >= 103.65) {
    place(1, KB_AKU, [1.35, 0, -3.6], {
      expr: t >= 105.5 ? "smile_closed" : "smile",
      wave: kbSweep(t, 103.65, 107, 7, 0.62, 0.24), headTilt: kbNod(t, 105.8, 5), look: 0,
    });
  }

  // ---- Tetangga (id 3: menuduh -> heran -> terkejut -> meniru salah -> panik) ----
  if (t < 19) {
    place(3, KB_TETANGGA, [-1.95, 0, -4.1], {
      expr: t < 10.5 ? "shock" : "nervous",
      wave: 0.85 + 0.13 * Math.sin(t * 11) * kbAct(t, 0, 17),
      tilt: 6 * Math.sin(t * 9) * kbAct(t, 0, 17), headTilt: 6, look: -1,
    }, kbHop(t, 2.9, 3.55, 0.11) + kbHop(t, 6.1, 6.75, 0.11));
  } else if (t < 28.5) {
    // menuduh: hand on hip, pointing at Darto house ("Kita kerja, dia tidur!")
    place(3, KB_TETANGGA, [-1.95, 0, -4.05], {
      expr: "stern",
      wave: t >= 21.15 ? 0.92 + 0.08 * Math.sin(t * 8) : 0.35,
      tilt: -6 * kbAct(t, 21.15, 26), headTilt: -7 + 5 * Math.sin(t * 7) * kbAct(t, 21.15, 26), look: 1,
    }, kbHop(t, 21.5, 22.15, 0.10));
  } else if (t >= 52.8 && t < 57.5) {
    place(3, KB_TETANGGA, [5.85, 0, -4.25], {
      expr: "shock", wave: 0.5 + 0.45 * Math.sin(t * 14), tilt: 7 * Math.sin(t * 11), headTilt: 7, look: -1,
    }, kbHop(t, 53.6, 54.25, 0.13) + kbHop(t, 55.9, 56.55, 0.13));
  } else if (t >= 57.5 && t < 72) {
    place(3, KB_TETANGGA, [5.35, 0, -5.15], {
      expr: t < 63.15 ? "dazed" : t < 69.8 ? "shock" : "relief",
      wave: 0.52 + 0.16 * Math.sin(t * 4.5), tilt: -4, headTilt: -11 + kbNod(t, 66.5, 6), look: -1,
    });
  } else if (t >= 72 && t < 86.5) {
    if (t >= 80.15 && t < 84.15) {
      // angka diucapkan: terkejut, tangan ke mulut
      place(3, KB_TETANGGA, [2.7, 0, -4.1], {
        expr: "shock", wave: 0.48 + 0.06 * Math.sin(t * 9), tilt: -5, headTilt: -8, look: -1,
      }, kbHop(t, 80.3, 80.95, 0.14));
    } else {
      place(3, KB_TETANGGA, [2.7, 0, -4.1], {
        expr: t >= 84.15 ? "pained" : "grin",
        wave: t >= 84.15 ? 0.5 + 0.13 * Math.sin(t * 8) : kbSweep(t, 72, 80, 7, 0.62, 0.24),
        tilt: t >= 84.15 ? 7 : 4 * Math.sin(t * 3), headTilt: t >= 84.15 ? 13 : kbNod(t, 78.5, 7), look: -1,
      });
    }
  } else if (t >= 86.5 && t < 92.3) {
    // tidur siang: duduk DI ATAS kasur interior, mata tertutup, Zzz
    place(3, KB_TETANGGA, [8.8, 0.68, -10.15], {
      expr: "smile_closed", mode: "sit", scale: 0.92,
      wave: 0.22 + 0.06 * Math.sin(t * 1.4), tilt: 3 * Math.sin(t * 1.4), headTilt: 10, look: 0,
    });
  } else if (t >= 92.3 && t < 96.5) {
    // pekarangan tergenang: berlari panik, lalu sedih tangan ke mata
    const runU = kbSmooth((t - 94.5) / 1.2);
    place(3, KB_TETANGGA, [kbLerp(9.6, 8.35, runU), 0, -5.05], {
      expr: t >= 95.6 ? "pained" : "shock",
      mode: t >= 94.5 && t < 95.6 ? "march" : "stand", phase: t * 1.6,
      wave: 0.5 + 0.45 * Math.sin(t * 14) * kbAct(t, 92.3, 95.6),
      tilt: 7 * Math.sin(t * 11) * kbAct(t, 92.3, 95.6), headTilt: t >= 95.6 ? 13 : 7, look: -1,
    }, kbHop(t, 93.0, 93.65, 0.13) + kbHop(t, 94.9, 95.55, 0.15));
  } else if (t >= 96.5) {
    place(3, KB_TETANGGA, [-2.05, 0, -4.15], {
      expr: "smile", wave: kbSweep(t, 96.5, 107, 6, 0.6, 0.24),
      headTilt: kbNod(t, 101, 7), look: -1,
    });
  }

  // ---- Warga kerja bakti (id 4,5,6) ----
  if (t < 10.5 || (t >= 10.5 && t < 19)) {
    // sweeping / digging along the channel, bending with the work
    place(4, KB_WARGA1, [-4.05, 0, -3.95], {
      expr: "smile", wave: kbSweep(t, 0, 19, 5.5, 0.6, 0.26),
      tilt: -8 + 6 * Math.sin(t * 5.5), headTilt: 8, look: 1,
    });
    place(5, KB_WARGA2, [-6.75, 0, -4.15], {
      expr: "neutral", wave: kbSweep(t, 0, 19, 4.8, 0.58, 0.24),
      tilt: 7 * Math.sin(t * 4.8 + 2), headTilt: 7, look: 1,
    });
    if (t >= 12.8 && t < 17.2) {
      // pencatat absen di meja pos ronda (pena menulis)
      place(6, KB_WARGA3, [-4.2, 0, -4.65], {
        expr: "neutral", wave: 0.66 + 0.10 * Math.sin(t * 7), tilt: -5, headTilt: 11, look: -1,
      });
    } else {
      place(6, KB_WARGA3, [-2.85, 0, -3.45], {
        expr: "smile", wave: kbSweep(t, 0, 19, 6.2, 0.62, 0.24),
        tilt: 6 * Math.sin(t * 6.2 + 1), headTilt: kbNod(t, 7.5, 7), look: -1,
      });
    }
  } else if (t < 28.5) {
    if (t >= 24.5) {
      // pembawa berkat berjalan melewati pagar Pak Darto tanpa berhenti
      const u = kbSmooth((t - 24.5) / 4);
      place(4, KB_WARGA1, [kbLerp(-2.6, 2.2, u), 0, -5.9], {
        expr: "neutral", mode: "stroll", phase: t * 1.15, wave: 0.58, headTilt: 3, look: 1,
      }, 0.03 * Math.abs(Math.sin(t * 6)));
    } else {
      place(4, KB_WARGA1, [-4.05, 0, -3.95], {
        expr: "nervous", wave: 0.4 + 0.15 * Math.sin(t * 5), tilt: 4 * Math.sin(t * 6), headTilt: 6, look: 1,
      });
    }
    place(5, KB_WARGA2, [-6.75, 0, -4.15], {
      expr: "nervous", wave: 0.35, tilt: 5 * Math.sin(t * 8), headTilt: 8 * Math.sin(t * 10), look: 1,
    });
    place(6, KB_WARGA3, [1.85, 0, -4.65], {
      expr: "neutral", wave: 0.45 + 0.14 * Math.sin(t * 4), headTilt: kbNod(t, 25.5, 7), look: -1,
    });
  } else if (t >= 72 && t < 86.5) {
    // payoff: warga tertawa lepas, tangan terangkat, perut bergetar
    if (t >= 80.15) place(4, KB_WARGA1, [-0.25, 0, -4.25], laugh(80.15, 84.15), laughHop(80.15, 84.15));
    else place(4, KB_WARGA1, [-0.25, 0, -4.25], {
      expr: "grin", wave: kbSweep(t, 72, 80, 7, 0.65, 0.25), headTilt: kbNod(t, 76.5, 7), look: 1,
    });
    place(5, KB_WARGA2, [1.25, 0, -4.3], {
      expr: "grin", wave: kbSweep(t, 72, 86.5, 8, 0.68, 0.26),
      tilt: 5 * Math.sin(t * 6), headTilt: kbNod(t, 79, 7), look: -1,
    }, kbHop(t, 80.4, 81.05, 0.08));
    place(6, KB_WARGA3, [4.05, 0, -4.35], {
      expr: "smile", wave: kbSweep(t, 72, 86.5, 6.5, 0.6, 0.24), headTilt: kbNod(t, 77.5, 7), look: -1,
    });
  } else if (t >= 96.5) {
    // penutup: kerja bakti Minggu berikutnya, saluran sudah bersih
    place(4, KB_WARGA1, [-3.9, 0, -4.0], {
      expr: "smile", wave: kbSweep(t, 96.5, 107, 5.5, 0.6, 0.26),
      tilt: -7 + 6 * Math.sin(t * 5.5), headTilt: 8, look: 1,
    });
    place(5, KB_WARGA2, [-4.7, 0, -4.2], {
      expr: "grin", wave: kbSweep(t, 96.5, 107, 7, 0.65, 0.25), headTilt: kbNod(t, 102, 7), look: 1,
    });
    place(6, KB_WARGA3, [-2.85, 0, -3.45], {
      expr: "smile", wave: kbSweep(t, 96.5, 107, 6.2, 0.62, 0.24), headTilt: kbNod(t, 100, 7), look: -1,
    });
  }
};

// production shots: one per beat, same rail (timing placeholder until VO)
CT.shots([
  { id: "hook" }, { id: "aturan" }, { id: "eskalasi" }, { id: "subuh" },
  { id: "kerja" }, { id: "luapan" }, { id: "reveal" }, { id: "payoff" },
  { id: "twist" }, { id: "penutup" },
], kbInit, (t) => { kbFrame(t); });

// test shots (core/world.ts): buku absen, pengerukan subuh, luapan hujan, buku bon
CT.shots([
  { id: "kb-buku-absen", fn(t: number) { kbFrame(6.8, true); } },
  { id: "kb-subuh", fn(t: number) { kbFrame(41.5, true); } },
  { id: "kb-luapan", fn(t: number) { kbFrame(56.6, true); } },
  { id: "kb-buku-bon", fn(t: number) { kbFrame(64.3, true); } },
], kbInit, (t, u, shot) => shot.fn(t));
