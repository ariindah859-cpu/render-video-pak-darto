// The world of the AKUAPONIK NILA + KANGKUNG video (STILL stage, before VO):
// Pak Darto's side yard on a bright morning — a 2x3 m tarpaulin pond, a floating
// kangkung raft covering 4 m2 of the surface (the rest open for the fish), a small
// pump + circulation pipe, tilapia under/beside the raft, red-tile-roof house,
// banana + coconut palms, bamboo fence. One night beat (pump warning) with fireflies.
// Characters stay the SAME 2D stickman cards (Aku deadpan green jacket #15803d,
// Pak Darto caping + green shirt, Tetangga green hat). Prefix ak-.
// Adapted from videos/pangkas-cabai/world-cartoon.ts (newest approved style).
// ATURAN TETAP BARU (12 Des 2026, arahan final video bebek):
// - KAMERA KATA PEMICU: object named -> fast 0.35 s slide landing DIRECTLY in close-up
//   exactly on that word, then HOLD; small props orbited; landscape words zoom out
//   from above; comparisons good first then bad; night named -> visual night at once;
//   no object named -> camera swings 90 deg around the character; NO slow zoom-ins.
// - KARAKTER EKSPRESIF: never standing still; laugh = arms up + belly shake + open
//   mouth + head wobble; sad = hand to the eye wiping tears; mouth closed, no
//   lip-sync; nothing interpenetrates.
// - TANPA papan payoff/diagram, tanpa caption kata kunci besar: Rp480.000 is SPOKEN
//   by Bodi + subtitle only. Small time cards allowed (HARI KE-25 / HARI KE-30).
// - BUMBU: butterflies, dragonfly, birds crossing, falling leaf, kitchen smoke,
//   water glints + ripples LINKED to the kangkung sway (stronger ripple = stronger
//   sway), a small chicken, fireflies at night. NO THREE.Points dust (proven to
//   render as flickering black squares in the chili video). dof = 0 (never blurry).
// - Kangkung must read as REAL kangkung (trailing hollow stems on the raft, long
//   smooth curving pointed leaves — NO zigzag, white roots hanging into the water
//   readable when the raft is lifted); tilapia must read as fish (deep body, fins,
//   vertical stripes, eyes). Coconut: feather fronds, symmetric tapering leaflets,
//   tiered whorl, arching up then drooping, green not black not neon, nuts under
//   the crown, straight trunk.
type AkCamPose = { pos: P3; tgt: P3; fov: number; roll: number };
const AK: {
  st?: ReturnType<typeof CT.stage>;
  caping?: THREE.Group; scissors?: THREE.Group; scissorHalves?: [THREE.Group, THREE.Group];
  raft?: THREE.Group; raftLeaves?: THREE.Group;
  fish?: { g: THREE.Group; tail: THREE.Group; cx: number; cz: number; rx: number; rz: number; sp: number; ph: number }[];
  jumper?: THREE.Group; gaspers?: THREE.Group[];
  ripples?: { m: THREE.Mesh; x: number; z: number; ph: number }[];
  glints?: THREE.Mesh[];
  butterflies?: { g: THREE.Group; wl: THREE.Group; wr: THREE.Group; anchor: [number, number, number]; ph: number }[];
  dragonfly?: THREE.Group;
  birds?: { g: THREE.Group; wl: THREE.Group; wr: THREE.Group }[];
  fireflies?: { m: THREE.Mesh; anchor: [number, number, number]; ph: number }[];
  smoke?: THREE.Mesh[]; smokeBase?: [number, number, number]; fallLeaf?: THREE.Group; chicken?: THREE.Group;
  stream?: THREE.Mesh; droplets?: THREE.Mesh[];
  bucket?: THREE.Group; tarpMat?: THREE.Material;
  heldBundles?: THREE.Group; akuBundles?: THREE.Group; handBundle?: THREE.Group;
  pellets?: THREE.Mesh[]; flashCone?: THREE.Mesh; windowGlow?: THREE.Mesh;
} = {};

const AK_DARTO = { jacket: "#4a7c3f", pants: "#7a5230", boots: "#ffe2c2", hat: "hair", hair: "#8a8a8a", skin: "#ffe2c2" };
const AK_AKU = { jacket: "#15803d", pants: "#1e3a5f", boots: "#ffe2c2", hat: "cap", cap: "#15803d", hair: "#1a1a1a", skin: "#ffe2c2" };
const AK_TETANGGA = { jacket: "#1b5e20", pants: "#5d4037", boots: "#ffe2c2", hat: "cap", cap: "#1b5e20", hair: "#1a1a1a", skin: "#ffe2c2" };

const akClamp01 = (x: number) => Math.min(1, Math.max(0, x));
const akSmooth = (x: number) => { const u = akClamp01(x); return u * u * (3 - 2 * u); };
const akLerp = (a: number, b: number, u: number) => a + (b - a) * u;
const akLerp3 = (a: P3, b: P3, u: number): P3 => [akLerp(a[0], b[0], u), akLerp(a[1], b[1], u), akLerp(a[2], b[2], u)];
const akRand = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };

// ---- TERRAIN: gentle roll, flattened around the pond/yard so nothing floats ----
const akH = (x: number, z: number): number => {
  const roll = 0.16 * Math.sin(x * 0.3 + 1.3) * Math.sin(z * 0.24 + 0.5)
    + 0.10 * Math.sin(x * 0.55 - 0.8) * Math.cos(z * 0.42);
  const north = 0.9 * akSmooth((-z - 15) / 13);
  const flank = 0.3 * akSmooth((Math.abs(x) - 14) / 8);
  const yard = akSmooth((Math.hypot(x, z + 5) - 6.5) / 4); // 0 in the yard, 1 outside
  return (roll + north + flank) * yard;
};

// ---- RIBBON / BLADE HELPERS (smooth Bézier arcs, NO sharp zigzag) ----
const akBoxSeg = (g: THREE.Group, m: THREE.Material, p0: [number, number, number], p1: [number, number, number], w: number, t: number) => {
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
const akRibbon3D = (b: ReturnType<typeof CT.batch>, m: THREE.Material, p0: [number, number, number], p1: [number, number, number], w: number, t: number) => {
  const g = new THREE.Group();
  akBoxSeg(g, m, p0, p1, w, t);
  const mesh = g.children[0] as THREE.Mesh;
  b.add(mesh.geometry, m);
};
// one leaf blade: smooth Bézier arc, rises gently then droops, tapering to a point.
const akBlade = (add: (p0: [number, number, number], p1: [number, number, number], w: number) => void,
  base: [number, number, number], yaw: number, len: number, rise: number, droop: number, w: number, n = 7) => {
  const dx = Math.cos(yaw), dz = Math.sin(yaw);
  const p0 = base;
  const p1: [number, number, number] = [base[0] + dx * len * 0.4, base[1] + rise, base[2] + dz * len * 0.4];
  const p2: [number, number, number] = [base[0] + dx * len, base[1] + rise * 0.15 - droop, base[2] + dz * len];
  let prev = p0;
  for (let k = 1; k <= n; k++) {
    const u = k / n, v = 1 - u;
    const cur: [number, number, number] = [
      v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0],
      v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1],
      v * v * p0[2] + 2 * v * u * p1[2] + u * u * p2[2],
    ];
    add(prev, cur, w * Math.sin(Math.PI * (0.08 + 0.80 * ((k - 0.5) / n))));
    prev = cur;
  }
};
const akBladeGroup = (g: THREE.Group, m: THREE.Material, base: [number, number, number], yaw: number, len: number, rise: number, droop: number, w: number, t = 0.012) =>
  akBlade((p0, p1, ww) => akBoxSeg(g, m, p0, p1, ww, t), base, yaw, len, rise, droop, w);
const akBladeBatch = (b: ReturnType<typeof CT.batch>, m: THREE.Material, base: [number, number, number], yaw: number, len: number, rise: number, droop: number, w: number, t = 0.016, n = 5) =>
  akBlade((p0, p1, ww) => akRibbon3D(b, m, p0, p1, ww, t), base, yaw, len, rise, droop, w, n);
const akMat4 = (x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw = 0) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw),
    new THREE.Vector3(sx, sy, sz));

// ---- VOLUMETRIC TREES / BUSH / ROCK / BANANA (from the chili world) ----
type AkTreeMats = { trunk: THREE.Material; dark: THREE.Material; mid: THREE.Material; light: THREE.Material; fruit?: THREE.Material };
const akTree = (b: ReturnType<typeof CT.batch>, m: AkTreeMats, x: number, z: number, h: number, seed: number) => {
  const gy = akH(x, z);
  const sph = new THREE.SphereGeometry(1, 10, 8);
  const cyl = new THREE.CylinderGeometry(0.09, 0.14, 1, 7);
  b.add(cyl, m.trunk, akMat4(x, gy + 0.19 * h, z, 1, 0.38 * h, 1, akRand(seed) * 6.28));
  const lobes: [number, number, number, number, THREE.Material][] = [
    [0, 0.55, 0, 0.30, m.dark], [-0.20, 0.52, 0.08, 0.22, m.dark], [0.20, 0.54, -0.06, 0.22, m.dark],
    [0, 0.72, 0, 0.26, m.mid], [-0.16, 0.70, 0.10, 0.19, m.mid], [0.17, 0.71, -0.08, 0.19, m.mid],
    [0, 0.88, 0, 0.20, m.light], [0.10, 0.84, 0.08, 0.14, m.light],
  ];
  for (const [dx, dy, dz, r, mat] of lobes) {
    b.add(sph, mat, akMat4(x + dx * h, gy + dy * h, z + dz * h, r * h, r * h * 0.85, r * h, akRand(seed + dx * 13 + dy * 7) * 6.28));
  }
};
const akBush = (b: ReturnType<typeof CT.batch>, m: AkTreeMats, x: number, z: number, s: number, seed: number) => {
  const gy = akH(x, z);
  const sph = new THREE.SphereGeometry(1, 8, 6);
  b.add(sph, m.dark, akMat4(x, gy + 0.22 * s, z, 0.42 * s, 0.30 * s, 0.42 * s, akRand(seed) * 6.28));
  b.add(sph, m.mid, akMat4(x + 0.30 * s, gy + 0.18 * s, z + 0.10 * s, 0.30 * s, 0.22 * s, 0.30 * s, akRand(seed + 1) * 6.28));
  b.add(sph, m.light, akMat4(x - 0.25 * s, gy + 0.30 * s, z - 0.08 * s, 0.26 * s, 0.20 * s, 0.26 * s, akRand(seed + 2) * 6.28));
};
const akBanana = (b: ReturnType<typeof CT.batch>, m: AkTreeMats, x: number, z: number, h: number, seed: number) => {
  // Arahan pengguna 12 Des 22:11-22:12 + perbaikan 23:56: lebih tinggi,
  // batang AGAK LURUS tebal dengan ruas rapat halus (transisi lembut, cincin
  // ruas tipis), daun LEBAR lentur menjuntai melengkung alami, tandan pisang
  // menggantung (penanda pisang, beda dari kelapa), hijau cerah kekuningan
  // dunia kangkung, tanpa pot, anakan kecil di pangkal langsung di tanah.
  const gy = akH(x, z);
  const trunkH = h * 0.76;
  const segs = 16;
  for (let i = 0; i < segs; i++) {
    const u0 = i / segs, u1 = (i + 1) / segs;
    const r0 = 0.25 - u0 * 0.11, r1 = 0.25 - u1 * 0.11;
    const lean = Math.sin(u0 * 1.6 + seed) * 0.05; // agak lurus, miring sangat sedikit
    const cyl = new THREE.CylinderGeometry(r1, r0, trunkH / segs + 0.014, 10);
    b.add(cyl, m.trunk, akMat4(x + lean, gy + trunkH * (u0 + u1) / 2, z, 1, 1, 1, akRand(seed + i) * 6.28));
    if (i > 0) { // fine smooth ring ridge at each segment joint
      const ring = new THREE.TorusGeometry(r0 + 0.006, 0.013, 6, 16);
      b.add(ring, m.dark, new THREE.Matrix4().compose(
        new THREE.Vector3(x + lean, gy + trunkH * u0, z),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2),
        new THREE.Vector3(1, 1, 1)));
    }
  }
  const crownX = x + Math.sin(1.6 + seed) * 0.05;
  const crownY = gy + trunkH;
  const bulb = new THREE.SphereGeometry(0.30, 10, 8);
  b.add(bulb, m.mid, akMat4(crownX, crownY + 0.10, z, 1, 1.15, 1, seed));
  // wide flexible leaves in two tiers: upper arching, lower drooping low
  for (let k = 0; k < 9; k++) {
    const yaw = (k * Math.PI * 2) / 9 + akRand(seed + k) * 0.35;
    const upper = k % 2 === 0;
    const droop = upper ? 0.85 + akRand(seed * 5 + k) * 0.4 : 1.45 + akRand(seed * 5 + k) * 0.5;
    akBladeBatch(b, k % 3 === 0 ? m.light : m.mid, [crownX, crownY + 0.16, z], yaw,
      2.7 + akRand(seed * 3 + k) * 0.7, upper ? 0.95 : 0.55, droop, 0.95, 0.022, 14);
  }
  // upright spear leaf in the centre (new leaf unfurling)
  akBladeBatch(b, m.light, [crownX, crownY + 0.22, z], seed * 1.7, 1.7, 1.45, 0.18, 0.42, 0.02, 12);
  // hanging banana bunch: arched stem + two tiers of yellow-green fruit
  const fruitMat = m.fruit ?? m.light;
  const bunchYaw = seed * 2.3 + 0.8;
  const bx = crownX + Math.cos(bunchYaw) * 0.95, bz = z + Math.sin(bunchYaw) * 0.95;
  const stemPts: [number, number, number][] = [
    [crownX, crownY + 0.05, z],
    [crownX + Math.cos(bunchYaw) * 0.45, crownY + 0.02, z + Math.sin(bunchYaw) * 0.45],
    [bx, crownY - 0.42, bz],
  ];
  for (let s = 0; s < 2; s++) {
    const g = new THREE.Group();
    akBoxSeg(g, m.dark, stemPts[s], stemPts[s + 1], 0.055, 0.055);
    b.add((g.children[0] as THREE.Mesh).geometry, m.dark);
  }
  for (let tier = 0; tier < 2; tier++) {
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + tier * 0.5;
      const fx = bx + Math.cos(a) * 0.15, fz = bz + Math.sin(a) * 0.15;
      const fy = crownY - 0.62 - tier * 0.34;
      const fruit = new THREE.CylinderGeometry(0.038, 0.052, 0.34, 7);
      b.add(fruit, fruitMat, new THREE.Matrix4().compose(
        new THREE.Vector3(fx, fy, fz),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35)),
        new THREE.Vector3(1, 1, 1)));
    }
  }
  // suckers at the base, straight in the soil (no pot)
  for (const [ox, oz, sh] of [[0.52, 0.30, 1.15], [-0.46, 0.38, 0.8]] as [number, number, number][]) {
    const sx = x + ox, sz = z + oz, sgy = akH(sx, sz);
    const scyl = new THREE.CylinderGeometry(0.055, 0.09, sh, 8);
    b.add(scyl, m.trunk, akMat4(sx, sgy + sh / 2, sz, 1, 1, 1, 0));
    for (let k = 0; k < 4; k++) {
      const yaw = (k * Math.PI * 2) / 4 + akRand(seed + 20 + k + ox * 10) * 0.5;
      akBladeBatch(b, k % 2 ? m.mid : m.light, [sx, sgy + sh, sz], yaw, 1.05, 0.38, 0.55, 0.38, 0.016, 10);
    }
  }
};
// ---- COCONUT PALM (aturan tetap): straight ringed trunk, tiered whorl of feather
// fronds — central rachis arching up then drooping, symmetric tapering leaflets in
// neat rows, green (not black, not neon), nuts under the crown.
const akCoconut = (b: ReturnType<typeof CT.batch>, m: AkTreeMats & { nut: THREE.Material }, x: number, z: number, h: number, seed: number) => {
  const gy = akH(x, z);
  const trunkGeo = new THREE.CylinderGeometry(0.11, 0.16, 1, 8);
  b.add(trunkGeo, m.trunk, akMat4(x, gy + h / 2, z, 1, h, 1, 0));
  const ringGeo = new THREE.TorusGeometry(0.135, 0.018, 6, 14);
  for (let i = 1; i <= 6; i++) {
    const y = gy + (h * i) / 7;
    b.add(ringGeo, m.trunk, new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2),
      new THREE.Vector3(1, 1, 1)));
  }
  const crownY = gy + h;
  // nuts under the crown
  const nutGeo = new THREE.SphereGeometry(0.14, 9, 7);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + akRand(seed + i) * 0.5;
    b.add(nutGeo, m.nut, akMat4(x + Math.cos(a) * 0.24, crownY - 0.16, z + Math.sin(a) * 0.24, 1, 1.15, 1, a));
  }
  // fronds in 3 tiers (upper steeper, lower more drooping)
  const tiers: [number, number, number][] = [[4, 0.95, 0.35], [5, 0.65, 0.75], [4, 0.35, 1.15]]; // count, rise, droop
  let fi = 0;
  for (const [count, rise, droop] of tiers) {
    for (let k = 0; k < count; k++, fi++) {
      const yaw = (k / count) * Math.PI * 2 + fi * 0.55 + akRand(seed * 3 + fi) * 0.25;
      const len = 2.3 + akRand(seed * 5 + fi) * 0.5;
      const dx = Math.cos(yaw), dz = Math.sin(yaw);
      const p0: [number, number, number] = [x, crownY, z];
      const p1: [number, number, number] = [x + dx * len * 0.42, crownY + rise, z + dz * len * 0.42];
      const p2: [number, number, number] = [x + dx * len, crownY + rise * 0.2 - droop, z + dz * len];
      const at = (u: number): [number, number, number] => {
        const v = 1 - u;
        return [v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0],
          v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1],
          v * v * p0[2] + 2 * v * u * p1[2] + u * u * p2[2]];
      };
      // rachis
      let prev = at(0);
      for (let s = 1; s <= 6; s++) { const cur = at(s / 6); akRibbon3D(b, m.dark, prev, cur, 0.035, 0.02); prev = cur; }
      // leaflets: symmetric pairs, longest mid-frond, tapering to the tip
      const pairs = 15;
      for (let s = 2; s <= pairs; s++) {
        const u = s / (pairs + 1);
        const base = at(u);
        const ll = 0.62 * Math.sin(Math.PI * (0.15 + 0.75 * u)) + 0.08;
        for (const sgn of [-1, 1]) {
          const lyaw = yaw + sgn * (0.95 - u * 0.35);
          akBladeBatch(b, s % 2 ? m.mid : m.light, base, lyaw, ll, 0.10, 0.22, 0.045, 0.01);
        }
      }
    }
  }
};

// ---- KANGKUNG: trailing hollow stems + long smooth pointed leaves + white roots ----
// One clump growing from a raft hole (group-local coords, hole at origin, raft top y=0).
type AkKangkungMats = { stem: THREE.Material; leaf: THREE.Material; mid: THREE.Material; root: THREE.Material };

// Flat arrow/heart kangkung leaf: pointed tip, two small ears at the base.
// A shaped plane reads cleanly where segmented ribbon boxes looked toothed.
const akLeafMesh = (g: THREE.Group, mat: THREE.Material, base: [number, number, number], yaw: number, len: number, wid: number, tilt = 0.45) => {
  const sh = new THREE.Shape();
  sh.moveTo(0, 0);
  sh.lineTo(-0.14 * len, 0.22 * wid);            // ear left
  sh.quadraticCurveTo(0.05 * len, 0.40 * wid, 0.38 * len, 0.36 * wid);
  sh.quadraticCurveTo(0.78 * len, 0.22 * wid, len, 0); // pointed tip
  sh.quadraticCurveTo(0.78 * len, -0.22 * wid, 0.38 * len, -0.36 * wid);
  sh.quadraticCurveTo(0.05 * len, -0.40 * wid, -0.14 * len, -0.22 * wid); // ear right
  sh.lineTo(0, 0);
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(sh, 6), mat);
  const holder = new THREE.Group();
  holder.position.set(base[0], base[1], base[2]);
  holder.rotation.y = -yaw;
  mesh.rotation.x = -Math.PI / 2 + tilt;
  holder.add(mesh);
  g.add(holder);
};
const akKangkungClump = (g: THREE.Group, m: AkKangkungMats, seed: number, o: { scale?: number; yellow?: boolean; wilt?: number; stems?: number; nodes?: number; roots?: boolean; leafW?: number } = {}) => {
  // Botani kangkung (spesifikasi pengguna 12 Des 22:02): tanaman merambat
  // horizontal — batang utama hijau muda berongga beruas-ruas menjalar di
  // permukaan rakit/air; di tiap ruas 1 tangkai daun; daun panah/hati
  // memanjang, ujung runcing, pangkal 2 telinga kecil, hijau tua mengkilap;
  // akar putih menjuntai dari ruas ke air. Bukan tegak, bukan massa gelap.
  const s = o.scale ?? 1, wilt = o.wilt ?? 0;
  const leafMat = o.yellow ? m.mid : m.leaf;
  const stems = o.stems ?? 2;
  for (let k = 0; k < stems; k++) {
    const yaw = (k / stems) * Math.PI * 2 + akRand(seed * 7 + k) * 1.1;
    const dir: [number, number] = [Math.cos(yaw), Math.sin(yaw)];
    const nodes = o.nodes ?? 4;
    let prev: [number, number, number] = [0, 0.015 * s, 0];
    for (let nd = 1; nd <= nodes; nd++) {
      const dist = nd * 0.13 * s;
      const bend = Math.sin(nd * 1.3 + seed) * 0.035 * s;
      const node: [number, number, number] = [
        dir[0] * dist - dir[1] * bend,
        (0.02 + 0.012 * Math.sin(nd * 2 + seed)) * s * (1 - wilt * 0.4),
        dir[1] * dist + dir[0] * bend,
      ];
      // hollow light-green stem segment + node ring
      akBoxSeg(g, m.stem, prev, node, 0.026 * s, 0.026 * s);
      const ring = new THREE.Mesh(new THREE.BoxGeometry(0.042 * s, 0.03 * s, 0.042 * s), m.stem);
      ring.position.set(node[0], node[1], node[2]); g.add(ring);
      // one leaf stalk per node, leaf raised and readable on its own
      const lyaw = yaw + (nd % 2 ? 0.75 : -0.75) + akRand(seed * 17 + k * 5 + nd) * 0.35;
      const petH = (0.13 + akRand(seed * 13 + nd) * 0.07) * s * (1 - wilt * 0.55);
      const leafBase: [number, number, number] = [
        node[0] + Math.cos(lyaw) * 0.05 * s, node[1] + petH, node[2] + Math.sin(lyaw) * 0.05 * s,
      ];
      akBoxSeg(g, m.stem, node, leafBase, 0.014 * s, 0.014 * s);
      const llen = (0.30 - nd * 0.015) * s;
      akLeafMesh(g, leafMat, leafBase, lyaw, llen, 0.085 * s * (o.leafW ?? 1), 0.5 - wilt * 0.55);
      // white roots hanging from the node into the water
      if (nd % 2 === 0 && o.roots !== false) {
        const bot: [number, number, number] = [node[0] + 0.02, node[1] - (0.2 + akRand(seed * 29 + nd) * 0.08) * s, node[2]];
        const midR: [number, number, number] = [(node[0] + bot[0]) / 2 + 0.015, (node[1] + bot[1]) / 2, node[2]];
        akBoxSeg(g, m.root, node, midR, 0.026, 0.026);
        akBoxSeg(g, m.root, midR, bot, 0.02, 0.02);
      }
      prev = node;
    }
  }
};
// one tied bundle of harvested kangkung: MANY hollow light-green stems bound
// into a single sheaf (perintah pengguna 13 Des 00:39 — harus terlihat banyak
// batang diikat jadi satu, bukan silinder tunggal/ruas bambu). Stems run
// parallel and tight below the red tie, fan slightly above it; arrow leaves
// on petioles droop from the upper stems; pale cut ends show at the bottom.
let akBundleSeed = 0;
const akBundle = (m: AkKangkungMats, tieMat: THREE.Material, s = 1): THREE.Group => {
  const g = new THREE.Group();
  const seed = ++akBundleSeed * 17;
  // stem layout: centre + inner ring + outer ring = 16 batang
  const spots: [number, number][] = [[0, 0]];
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + 0.4; spots.push([Math.cos(a) * 0.034, Math.sin(a) * 0.034]); }
  for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2 + 0.12; spots.push([Math.cos(a) * 0.064, Math.sin(a) * 0.064]); }
  const tieY = 0.17 * s;
  spots.forEach(([sx, sz], i) => {
    const r = Math.hypot(sx, sz);
    const yaw = Math.atan2(sz, sx);
    const j1 = akRand(seed + i * 3) - 0.5, j2 = akRand(seed + i * 5 + 1) - 0.5;
    // cut end (bottom, slight length variation) -> tie (pulled in) -> top (fans out)
    const bot: [number, number, number] = [sx * s, Math.abs(j1) * 0.035 * s, sz * s];
    const mid: [number, number, number] = [sx * 0.82 * s, tieY, sz * 0.82 * s];
    const topR = (r * 1.55 + 0.012) * s;
    const top: [number, number, number] = [
      Math.cos(yaw) * topR + j2 * 0.02 * s,
      (0.37 + akRand(seed + i * 7) * 0.07) * s,
      Math.sin(yaw) * topR + j1 * 0.02 * s,
    ];
    akBoxSeg(g, m.stem, bot, mid, 0.027 * s, 0.027 * s);
    akBoxSeg(g, m.stem, mid, top, 0.025 * s, 0.025 * s);
    // node ring on the upper stem (ruas terbaca, bukan ruas bambu besar)
    if (i % 2 === 0) {
      const ny = tieY + (top[1] - tieY) * 0.45;
      const nx = mid[0] + (top[0] - mid[0]) * 0.45, nz = mid[2] + (top[2] - mid[2]) * 0.45;
      const ring = new THREE.Mesh(new THREE.BoxGeometry(0.036 * s, 0.022 * s, 0.036 * s), m.stem);
      ring.position.set(nx, ny, nz); g.add(ring);
    }
    // pale cut end at the bottom of each stem (ujung potongan terlihat)
    const cut = new THREE.Mesh(new THREE.CircleGeometry(0.0145 * s, 8), m.root);
    cut.rotation.x = Math.PI / 2;
    cut.position.set(bot[0], bot[1] - 0.002, bot[2]);
    g.add(cut);
    // arrow leaves on petioles from the upper outer stems, drooping outward
    if (r > 0.05 && i % 1 === 0) {
      const lyaw = yaw + j1 * 0.7;
      const leafBase: [number, number, number] = [
        top[0] + Math.cos(lyaw) * 0.045 * s, top[1] + 0.035 * s, top[2] + Math.sin(lyaw) * 0.045 * s,
      ];
      akBoxSeg(g, m.stem, top, leafBase, 0.013 * s, 0.013 * s);
      akLeafMesh(g, m.leaf, leafBase, lyaw, (0.27 + akRand(seed + i * 11) * 0.06) * s, 0.115 * s, 0.18 + akRand(seed + i * 13) * 0.25);
    } else if (r > 0.02 && i % 2 === 0) {
      const lyaw = yaw + 0.9 + j2;
      const leafBase: [number, number, number] = [
        top[0] + Math.cos(lyaw) * 0.04 * s, top[1] + 0.05 * s, top[2] + Math.sin(lyaw) * 0.04 * s,
      ];
      akBoxSeg(g, m.stem, top, leafBase, 0.013 * s, 0.013 * s);
      akLeafMesh(g, m.leaf, leafBase, lyaw, 0.25 * s, 0.105 * s, 0.45);
    }
  });
  // red tie: two wraps + knot + dangling ends, cinching the sheaf at tieY
  for (const [dy, rr] of [[0, 0.080], [-0.028, 0.078]] as [number, number][]) {
    const tie = new THREE.Mesh(new THREE.TorusGeometry(rr * s, 0.017 * s, 7, 18), tieMat);
    tie.rotation.x = Math.PI / 2; tie.position.y = tieY + dy * s; g.add(tie);
  }
  const knot = new THREE.Mesh(new THREE.BoxGeometry(0.045 * s, 0.04 * s, 0.045 * s), tieMat);
  knot.position.set(0.082 * s, tieY, 0.02 * s); knot.rotation.y = 0.5; g.add(knot);
  akBoxSeg(g, tieMat, [0.09 * s, tieY, 0.03 * s], [0.115 * s, tieY - 0.085 * s, 0.05 * s], 0.016 * s, 0.016 * s);
  akBoxSeg(g, tieMat, [0.085 * s, tieY - 0.01 * s, 0.005 * s], [0.10 * s, tieY - 0.07 * s, -0.02 * s], 0.016 * s, 0.016 * s);
  return g;
};

// ---- TILAPIA (nila): deep body, dorsal + tail fins, vertical stripes, eyes ----
// Group origin at body centre, head toward +x. Tail group pivots for swimming wiggle.
type AkFishMats = { body: THREE.Material; stripe: THREE.Material; fin: THREE.Material; eye: THREE.Material; belly: THREE.Material };
const akTilapia = (m: AkFishMats, s = 1): { g: THREE.Group; tail: THREE.Group } => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), m.body);
  body.scale.set(1.55, 1.05, 0.52); g.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 8), m.belly);
  belly.scale.set(1.3, 0.62, 0.38); belly.position.y = -0.095; g.add(belly);
  // vertical dark stripes (thin flattened boxes hugging the body sides)
  for (let i = 0; i < 5; i++) {
    const x = 0.13 - i * 0.085;
    const hgt = 0.30 * Math.sqrt(Math.max(0.15, 1 - (x / 0.25) * (x / 0.25)));
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.026, hgt, 0.13), m.stripe);
    band.position.set(x, 0, 0); band.rotation.z = 0.12; g.add(band);
  }
  // dorsal fin (ridge along the top) + pectoral fins
  const dorsal = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.012), m.fin);
  dorsal.position.set(-0.02, 0.17, 0); dorsal.rotation.z = -0.08; g.add(dorsal);
  for (let i = 0; i < 6; i++) {
    const spine = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.04, 6), m.stripe);
    spine.position.set(0.11 - i * 0.05, 0.205 - Math.abs(i - 2.5) * 0.008, 0);
    spine.rotation.z = -0.25; g.add(spine);
  }
  for (const sgn of [-1, 1]) {
    const pec = new THREE.Mesh(new THREE.CircleGeometry(0.055, 8), new THREE.MeshBasicMaterial({ color: "#7a9a72", side: THREE.DoubleSide }));
    pec.position.set(0.10, -0.06, sgn * 0.085); pec.rotation.y = sgn * 0.7; pec.scale.set(1.3, 0.8, 1); g.add(pec);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), m.eye);
    eye.position.set(0.19, 0.045, sgn * 0.062); g.add(eye);
  }
  // mouth: small dark torus at the snout (gasping reads at the surface)
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.012, 6, 12), m.stripe);
  mouth.position.set(0.245, -0.02, 0); mouth.rotation.y = Math.PI / 2; g.add(mouth);
  const tail = new THREE.Group(); tail.position.set(-0.23, 0, 0);
  const tailFin = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.20, 8), m.fin);
  tailFin.scale.z = 0.16; tailFin.rotation.z = Math.PI / 2 + 0.15; tailFin.position.x = -0.09;
  tail.add(tailFin); g.add(tail);
  g.scale.setScalar(s);
  return { g, tail };
};

// ---- small time-jump card only (HARI KE-25 / HARI KE-30) — NO payoff board ----
type AkDraw = Parameters<ReturnType<typeof CT.stage>["card"]>[0]["draw"];
const akDrawTime = (text: string): AkDraw => (p) => {
  const g = p.g;
  g.fillStyle = "#f7efdc"; g.fillRect(0, 0, 520, 200);
  g.strokeStyle = "#1a1a1a"; g.lineWidth = 8; g.strokeRect(4, 4, 512, 192);
  g.font = `bold 62px "DejaVu Sans", sans-serif`;
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#1a1a1a";
  g.fillText(text, 260, 104);
};

const akInit = (w: World) => {
  const st = AK.st = CT.stage(w, { light: "day" });
  // ---- TERRAIN: bright saturated grass, gentle roll, flat in the yard ----
  const tg = new THREE.PlaneGeometry(76, 76, 64, 64);
  tg.rotateX(-Math.PI / 2);
  const pos = tg.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const cDip = new THREE.Color("#57a83e"), cCrest = new THREE.Color("#8fd95e"), cc = new THREE.Color();
  const cDirt = new THREE.Color("#a98a5a"), cc2 = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i) - 10;
    const h = akH(x, z);
    pos.setY(i, h);
    const u = akClamp01((h + 0.3) / 1.3);
    cc.copy(cDip).lerp(cCrest, u);
    // worn dirt patch around the pond where people stand
    const dirt = 1 - akSmooth((Math.hypot(x * 0.8, z + 4.2) - 3.4) / 1.6);
    if (dirt > 0) { cc2.copy(cDirt); cc.lerp(cc2, dirt * 0.55); }
    col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
  }
  tg.setAttribute("color", new THREE.BufferAttribute(col, 3));
  tg.computeVertexNormals();
  const terrain = new THREE.Mesh(tg, CT.mat("ak-terrain", { vertexColors: true, color: "#ffffff" }));
  terrain.position.set(0, 0, -10);
  terrain.receiveShadow = true;
  st.add(terrain);

  const b = CT.batch();
  const treeMats: AkTreeMats & { nut: THREE.Material } = {
    trunk: CT.mat("ak-trunk", "#7a5c38"),
    dark: CT.mat("ak-leaf-dark", "#2f7d2e"),
    mid: CT.mat("ak-leaf-mid", "#3f9e35"),
    light: CT.mat("ak-leaf-light", "#63c74a"),
    nut: CT.mat("ak-coconut", "#6a8a3a"),
  };
  const bananaMats: AkTreeMats = {
    trunk: CT.mat("ak-banana-trunk", "#8fbf5a"),
    dark: CT.mat("ak-banana-dark", "#4e9e34"),
    mid: CT.mat("ak-banana-mid", "#67bd3f"),
    light: CT.mat("ak-banana-light", "#93d95e"),
    fruit: CT.mat("ak-banana-fruit", "#d9c84a"),
  };
  // ---- HOUSE (custom, so the red genteng roof reads in close-up): cream walls,
  // red tile roof planes with painted tile texture, door + windows, chimney.
  const houseAt = (hx: number, hz: number, yaw: number) => {
    const gy = akH(hx, hz);
    const g = new THREE.Group();
    const wall = CT.mat("ak-house-wall", "#f2e3c2");
    const walls = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.7, 4.4), wall);
    walls.position.y = 1.35; walls.castShadow = true; g.add(walls);
    const roofMat = CT.mat("ak-roof", "#b03a2a");
    for (const sgn of [-1, 1]) {
      const roof = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.14, 3.1), roofMat);
      roof.position.set(0, 3.55, sgn * 1.28);
      roof.rotation.x = -sgn * 0.62;
      roof.castShadow = true; g.add(roof);
    }
    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 6.3, 8), CT.mat("ak-ridge", "#8e2f22"));
    ridge.rotation.z = Math.PI / 2; ridge.position.y = 4.32; g.add(ridge);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.85, 0.08), CT.mat("ak-door", "#6b4a2e"));
    door.position.set(-1.2, 0.95, 2.24); g.add(door);
    const winMat = new THREE.MeshBasicMaterial({ color: "#bfe3f2" });
    for (const wx of [0.6, 2.0]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.07), winMat);
      win.position.set(wx, 1.65, 2.24); g.add(win);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.09, 0.09), CT.mat("ak-winframe", "#6b4a2e"));
      frame.position.set(wx, 2.16, 2.24); g.add(frame);
    }
    // warm window glow for the night beat (toggled in akFrame)
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.05),
      new THREE.MeshBasicMaterial({ color: "#ffd98a", transparent: true, opacity: 0.95 }));
    glow.position.set(0.6, 1.65, 2.29); glow.visible = false; g.add(glow);
    AK.windowGlow = glow;
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.1, 0.42), CT.mat("ak-chimney", "#9a6a52"));
    chimney.position.set(2.2, 4.35, -0.7); g.add(chimney);
    g.position.set(hx, gy, hz); g.rotation.y = yaw;
    st.add(g);
    return { x: hx + Math.cos(yaw) * 2.2 + Math.sin(yaw) * -0.7, y: gy + 4.95, z: hz - Math.sin(yaw) * 2.2 + Math.cos(yaw) * -0.7 };
  };
  const chimneyTop = houseAt(-7.6, -10.8, 0.42);
  CT.house(b, 15, -17, { yaw: -Math.PI / 2.4, w: 8, d: 7, h: 7, style: 1, y: akH(15, -17) });
  CT.house(b, -17, -18, { yaw: Math.PI / 2.4, w: 8, d: 7, h: 8.4, style: 2, y: akH(-17, -18) });
  // ---- TREES: back wall + flanks; coconut palms (aturan tetap) + banana near house
  for (let x = -21; x <= 21; x += 4.4) {
    akTree(b, treeMats, x + (akRand(x * 7) - 0.5) * 1.6, -24 + (akRand(x * 3) - 0.5) * 2, 6.5 + akRand(x * 11) * 2.5, Math.floor(Math.abs(x)) + 2);
  }
  for (let x = -18; x <= 18; x += 5.4) {
    if (Math.abs(x) < 5) continue;
    akTree(b, treeMats, x + (akRand(x * 5) - 0.5) * 1.5, -18.5 + (akRand(x * 13) - 0.5) * 2, 5 + akRand(x * 17) * 2, Math.floor(Math.abs(x)) + 5);
  }
  akCoconut(b, treeMats, 6.9, -8.6, 6.8, 61);
  akCoconut(b, treeMats, -5.6, -7.2, 5.9, 67);
  akCoconut(b, treeMats, 11.5, -13, 7.6, 71);
  // bananas closer to the pond/house so they READ in yard panels (hook/payoff/penutup),
  // clear of the coconut palms so the two are never confused
  akBanana(b, bananaMats, -3.7, -8.0, 6.4, 41);
  akBanana(b, bananaMats, 4.3, -9.0, 6.8, 43);
  akBanana(b, bananaMats, -11.5, -6.5, 6.2, 45);
  for (const [bx, bz, bs, bseed] of [[-5.8, -2.2, 1.0, 21], [5.9, -2.4, 0.95, 23], [-4.2, -13.5, 1.2, 25], [4.6, -14, 1.05, 27], [-8.5, -4.5, 0.9, 29], [8.8, -5, 1.0, 31]] as [number, number, number, number][]) {
    akBush(b, treeMats, bx, bz, bs, bseed);
  }
  const rockMat = CT.mat("ak-rock", "#9a938a");
  for (const [rx, rz, rs, rseed] of [[-3.4, -1.6, 0.8, 33], [4.0, -1.8, 0.7, 35], [-6.2, -6, 1.0, 37]] as [number, number, number, number][]) {
    const gy = akH(rx, rz);
    b.add(new THREE.DodecahedronGeometry(1, 0), rockMat, akMat4(rx, gy + 0.08 * rs, rz, 0.32 * rs, 0.2 * rs, 0.26 * rs, akRand(rseed) * 3));
  }
  // ---- BAMBOO FENCE: south + west + east edges of the yard
  const fenceMat = CT.mat("ak-fence", "#b89a5a");
  const postGeo = new THREE.CylinderGeometry(0.03, 0.035, 1.25, 6);
  const fencePost = (x: number, z: number) => { b.add(postGeo, fenceMat, akMat4(x, akH(x, z) + 0.62, z, 1, 1, 1, 0)); };
  for (let x = -6.5; x <= 6.5; x += 0.65) fencePost(x, 2.7);
  for (let z = -9; z <= 2.7; z += 0.65) { fencePost(-6.5, z); fencePost(6.5, z); }
  const rail = (x0: number, z0: number, x1: number, z1: number, y: number) => {
    const gy = akH((x0 + x1) / 2, (z0 + z1) / 2);
    CT.box(b, fenceMat, [Math.min(x0, x1), gy + y - 0.03, Math.min(z0, z1)], [Math.max(x0, x1), gy + y + 0.03, Math.max(z0, z1)]);
  };
  rail(-6.5, 2.7, 6.5, 2.7, 0.55); rail(-6.5, 2.7, 6.5, 2.7, 1.05);
  rail(-6.5, -9, -6.5, 2.7, 0.55); rail(-6.5, -9, -6.5, 2.7, 1.05);
  rail(6.5, -9, 6.5, 2.7, 0.55); rail(6.5, -9, 6.5, 2.7, 1.05);
  // ---- empty soil plot east (beat 2 "sayur di tanah") + a few soil ridges west
  const soilMat = CT.mat("ak-soil", "#6b4a2e");
  CT.box(b, soilMat, [3.6, -0.02, -7.3], [5.6, 0.16, -5.7]);
  for (let i = 0; i < 3; i++) CT.box(b, soilMat, [3.75, 0.16, -7.05 + i * 0.5], [5.45, 0.24, -6.8 + i * 0.5]);
  CT.build(b, st);

  // ---- POND: tarpaulin walls (2x3 m water), rim, translucent water, ripples, glints
  const tarpMat = CT.mat("ak-tarp", "#1f6f8b"); AK.tarpMat = tarpMat;
  (tarpMat as unknown as THREE.MeshStandardMaterial).transparent = true;
  const tarpDark = CT.mat("ak-tarp-dark", "#175263");
  const pond = new THREE.Group();
  const wall = (w: number, d: number, x: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.58, d), tarpMat);
    m.position.set(x, 0.29, z); m.castShadow = true; pond.add(m);
  };
  wall(3.5, 0.16, 0, -3.72); wall(3.5, 0.16, 0, -6.28);
  wall(0.16, 2.72, -1.67, -5); wall(0.16, 2.72, 1.67, -5);
  const rimMat = CT.mat("ak-rim", "#2b8aa8");
  const rim = (w: number, d: number, x: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, d), rimMat);
    m.position.set(x, 0.60, z); pond.add(m);
  };
  rim(3.62, 0.24, 0, -3.72); rim(3.62, 0.24, 0, -6.28);
  rim(0.24, 2.8, -1.67, -5); rim(0.24, 2.8, 1.67, -5);
  const pondFloor = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.08, 2.5), tarpDark);
  pondFloor.position.set(0, 0.04, -5); pond.add(pondFloor);
  const water = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.04, 2.46),
    new THREE.MeshBasicMaterial({ color: "#35b6c9", transparent: true, opacity: 0.52, depthWrite: false }));
  water.position.set(0, 0.42, -5); water.renderOrder = 2; pond.add(water);
  st.add(pond);
  // ripple rings on the open water (flat tori, pulsing; amplitude drives raft sway)
  AK.ripples = [];
  const rippleMat = new THREE.MeshBasicMaterial({ color: "#e8fbff", transparent: true, opacity: 0.75, depthWrite: false });
  for (const [rx, rz, ph] of [[1.12, -4.5, 0], [1.2, -5.6, 1.7], [0.95, -5.0, 3.1], [-1.25, -4.25, 2.2], [1.35, -6.0, 4.4]] as [number, number, number][]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 6, 28), rippleMat);
    ring.rotation.x = Math.PI / 2; ring.position.set(rx, 0.45, rz); ring.renderOrder = 3;
    st.add(ring); AK.ripples.push({ m: ring, x: rx, z: rz, ph });
  }
  AK.glints = [];
  const glintMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85, depthWrite: false });
  for (let i = 0; i < 10; i++) {
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.035), glintMat);
    gl.rotation.x = -Math.PI / 2; gl.rotation.z = akRand(i * 7) * 1.2;
    gl.position.set(0.75 + akRand(i * 3 + 1) * 0.8, 0.452, -6.05 + akRand(i * 5 + 2) * 2.1);
    gl.renderOrder = 3; st.add(gl); AK.glints.push(gl);
  }

  // ---- RAFT: styrofoam slab (2x2 m = 4 m2) + kangkung clumps + roots below.
  // Group origin at raft centre; akFrame lifts/tilts it (reveal) and sways it with ripples.
  const kangMats: AkKangkungMats = {
    stem: CT.mat("ak-kang-stem", "#a8c66c"),
    leaf: CT.mat("ak-kang-leaf", "#35963b"),
    mid: CT.mat("ak-kang-midrib", "#a8dd8a"),
    root: CT.mat("ak-kang-root", "#f4f1e4"),
  };
  (kangMats.leaf as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  (kangMats.mid as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  const yellowMats: AkKangkungMats = {
    stem: CT.mat("ak-kang-stem-y", "#a8a04c"),
    leaf: CT.mat("ak-kang-leaf-y", "#d9c84a"),
    mid: CT.mat("ak-kang-leaf-y2", "#c9b83e"),
    root: kangMats.root,
  };
  (yellowMats.leaf as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  (yellowMats.mid as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  const raft = new THREE.Group();
  const slab = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.09, 2.0), CT.mat("ak-styrofoam", "#f2ede0"));
  slab.castShadow = true; raft.add(slab);
  const holeMat = CT.mat("ak-raft-hole", "#2b6a7a");
  const raftLeaves = new THREE.Group(); raft.add(raftLeaves);
  let clumpSeed = 3;
  for (let ix = 0; ix < 5; ix++) {
    for (let iz = 0; iz < 5; iz++) {
      const hx = -0.8 + ix * 0.4, hz = -0.8 + iz * 0.4;
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.1, 12), holeMat);
      hole.position.set(hx, 0.01, hz); raft.add(hole);
      const clump = new THREE.Group();
      clump.position.set(hx, 0.045, hz);
      akKangkungClump(clump, kangMats, clumpSeed, { scale: 0.92 + akRand(clumpSeed) * 0.25 });
      raftLeaves.add(clump);
      clumpSeed += 7;
    }
  }
  raft.position.set(-0.3, 0.47, -5);
  st.add(raft); AK.raft = raft; AK.raftLeaves = raftLeaves;

  // ---- TILAPIA school + hero jumper + night gaspers ----
  const fishMats: AkFishMats = {
    body: CT.mat("ak-nila-body", "#8fa38f"),
    stripe: CT.mat("ak-nila-stripe", "#46584a"),
    fin: CT.mat("ak-nila-fin", "#7a9a72"),
    eye: CT.mat("ak-nila-eye", "#1a1a1a"),
    belly: CT.mat("ak-nila-belly", "#dfe8d2"),
  };
  AK.fish = [];
  for (let i = 0; i < 9; i++) {
    const { g, tail } = akTilapia(fishMats, 0.62 + akRand(i * 3) * 0.18);
    st.add(g);
    AK.fish.push({
      g, tail,
      cx: (i % 2 ? 0.98 : -0.25) + (akRand(i * 7 + 1) - 0.5) * 0.45, cz: -4.95 + (akRand(i * 11 + 2) - 0.5) * 0.7,
      rx: 0.55 + akRand(i * 13) * 0.3, rz: 0.4 + akRand(i * 17) * 0.25,
      sp: 0.35 + akRand(i * 19) * 0.3, ph: i * 1.37,
    });
  }
  const jumper = akTilapia(fishMats, 1.0);
  jumper.g.visible = false; st.add(jumper.g); AK.jumper = jumper.g;
  AK.gaspers = [];
  for (let i = 0; i < 4; i++) {
    const { g } = akTilapia(fishMats, 1.05);
    g.visible = false; st.add(g); AK.gaspers.push(g);
  }

  // ---- PUMP + circulation pipe + water stream back into the open strip ----
  const pump = new THREE.Group();
  const pumpBody = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.3), CT.mat("ak-pump", "#3a6ea8"));
  pumpBody.position.y = 0.15; pumpBody.castShadow = true; pump.add(pumpBody);
  const pumpMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.3, 12), CT.mat("ak-pump-motor", "#2b4a6e"));
  pumpMotor.rotation.z = Math.PI / 2; pumpMotor.position.set(0, 0.38, 0); pump.add(pumpMotor);
  const pumpCap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 10), CT.mat("ak-pump-cap", "#e5484d"));
  pumpCap.position.set(0.1, 0.55, 0); pump.add(pumpCap);
  pump.position.set(2.15, 0, -4.15);
  st.add(pump);
  const pipeMat = CT.mat("ak-pipe", "#e8e4da");
  const pipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.05, 0.32, -4.3), new THREE.Vector3(1.8, 0.55, -4.45),
    new THREE.Vector3(1.55, 0.78, -4.6), new THREE.Vector3(1.3, 0.82, -4.75),
  ]);
  st.add(new THREE.Mesh(new THREE.TubeGeometry(pipeCurve, 16, 0.045, 8), pipeMat));
  const pipeCurve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.0, 0.2, -4.05), new THREE.Vector3(1.75, 0.3, -4.0), new THREE.Vector3(1.62, 0.42, -4.05),
  ]);
  st.add(new THREE.Mesh(new THREE.TubeGeometry(pipeCurve2, 10, 0.04, 8), pipeMat));
  // falling stream from the pipe mouth (transparent tube + droplet spheres, no Points)
  const streamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.3, 0.82, -4.75), new THREE.Vector3(1.22, 0.66, -4.8), new THREE.Vector3(1.18, 0.45, -4.83),
  ]);
  const stream = new THREE.Mesh(new THREE.TubeGeometry(streamCurve, 10, 0.028, 7),
    new THREE.MeshBasicMaterial({ color: "#bdeef7", transparent: true, opacity: 0.75, depthWrite: false }));
  stream.renderOrder = 3; st.add(stream); AK.stream = stream;
  AK.droplets = [];
  const dropMat = new THREE.MeshBasicMaterial({ color: "#dff7fc", transparent: true, opacity: 0.9, depthWrite: false });
  for (let i = 0; i < 6; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.022, 7, 6), dropMat);
    d.renderOrder = 3; st.add(d); AK.droplets.push(d);
  }

  // ---- twist bucket (red, clear water, yellowing kangkung) + control pot (kerdil) ----
  const bucket = new THREE.Group();
  const bucketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.24, 0.42, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: "#d43a2e", side: THREE.DoubleSide }));
  bucketBody.position.y = 0.21; bucket.add(bucketBody);
  const bucketBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 16), CT.mat("ak-bucket-base", "#b02e24"));
  bucketBase.position.y = 0.02; bucket.add(bucketBase);
  const bucketWater = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 16),
    new THREE.MeshBasicMaterial({ color: "#9fd8e8", transparent: true, opacity: 0.85, depthWrite: false }));
  bucketWater.position.y = 0.36; bucket.add(bucketWater);
  // Perbaikan pengguna 12 Des 23:56: LEBIH BANYAK kangkung di ember merah —
  // ember penuh rumpun menguning (twist: tanpa ikan daun kuning), batang
  // menjalar keluar lewat BIBIR ember lalu menjuntai di luar dinding,
  // tidak menembus dinding ember.
  const bucketClump = new THREE.Group(); bucketClump.position.y = 0.43;
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.4;
    const clump = new THREE.Group();
    clump.position.set(k === 0 ? 0 : Math.cos(a) * 0.12, 0, k === 0 ? 0 : Math.sin(a) * 0.12);
    clump.rotation.y = a * 1.7;
    akKangkungClump(clump, yellowMats, 91 + k * 13, { scale: 0.56, yellow: true, wilt: 0.38, stems: 2, nodes: 4, roots: false, leafW: 1.8 });
    bucketClump.add(clump);
  }
  // trailing stems over the rim: inside -> up over the lip -> hanging outside
  for (let k = 0; k < 3; k++) {
    const a = 0.7 + k * 1.65;
    const dir: [number, number] = [Math.cos(a), Math.sin(a)];
    const pts: [number, number, number][] = [
      [dir[0] * 0.05, 0.44, dir[1] * 0.05],
      [dir[0] * 0.20, 0.475, dir[1] * 0.20],
      [dir[0] * 0.33, 0.46, dir[1] * 0.33],   // over the rim (rim top y=0.42, r=0.30)
      [dir[0] * 0.38, 0.30, dir[1] * 0.38],   // outside the wall, clear of it
      [dir[0] * 0.40, 0.16, dir[1] * 0.40],
    ];
    for (let s = 0; s < pts.length - 1; s++) {
      akBoxSeg(bucket, yellowMats.stem, pts[s], pts[s + 1], 0.022, 0.022);
      const node = pts[s + 1];
      if (s >= 1) { // one yellowing arrow leaf per outer node, drooping
        const lyaw = a + (s % 2 ? 0.8 : -0.8);
        const leafBase: [number, number, number] = [node[0] + Math.cos(lyaw) * 0.04, node[1] + 0.08, node[2] + Math.sin(lyaw) * 0.04];
        akBoxSeg(bucket, yellowMats.stem, node, leafBase, 0.013, 0.013);
        akLeafMesh(bucket, yellowMats.mid, leafBase, lyaw, 0.27, 0.13, 0.05);
      }
    }
  }
  bucket.add(bucketClump);
  bucket.position.set(1.55, 0, -2.8); AK.bucket = bucket;
  st.add(bucket); AK.bucket = bucket;
  const pot = new THREE.Group();
  const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.34, 14), CT.mat("ak-pot", "#b06a42"));
  potBody.position.y = 0.17; potBody.castShadow = true; pot.add(potBody);
  const potSoil = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 14), soilMat);
  potSoil.position.y = 0.34; pot.add(potSoil);
  const potClump = new THREE.Group(); potClump.position.y = 0.35;
  akKangkungClump(potClump, yellowMats, 57, { scale: 0.42, yellow: true, wilt: 0.3 });
  pot.add(potClump);
  pot.position.set(-2.25, 0, -3.35);
  st.add(pot);

  // ---- harvested bundles: stack by the pond + held groups (Tetangga hug / Aku / hand) ----
  const tieMat = CT.mat("ak-tie", "#e5484d");
  const stack = new THREE.Group();
  const stackPos: [number, number, number][] = [[0, 0, 0], [0.34, 0, 0.08], [-0.32, 0, 0.1], [0.16, 0, -0.3], [0.02, 0.3, -0.08], [0.36, 0.3, -0.18]];
  for (const [sx, sy, sz] of stackPos) {
    const bd = akBundle(kangMats, tieMat, 1.05);
    bd.position.set(sx, sy, sz); bd.rotation.z = (akRand(sx * 31 + sz * 7) - 0.5) * 0.22;
    stack.add(bd);
  }
  // shifted right/back + smaller so the pump close-up (panel 7, kata "pompa")
  // reads as the main subject instead of hiding behind the bundle stack
  stack.position.set(2.42, 0, -3.62); stack.scale.setScalar(0.74);
  st.add(stack);
  const held = new THREE.Group();
  for (const [hx, hy, rz] of [[-0.16, 0, 0.18], [0.05, 0.06, -0.05], [0.24, 0, -0.22]] as [number, number, number][]) {
    const bd = akBundle(kangMats, tieMat, 1.1);
    bd.position.set(hx, hy, 0); bd.rotation.z = rz; held.add(bd);
  }
  held.visible = false; st.add(held); AK.heldBundles = held;
  const akuB = new THREE.Group();
  for (const hx of [-0.2, 0.2]) { const bd = akBundle(kangMats, tieMat, 1.0); bd.position.x = hx; akuB.add(bd); }
  akuB.visible = false; st.add(akuB); AK.akuBundles = akuB;
  const handB = akBundle(kangMats, tieMat, 1.25);
  handB.visible = false; st.add(handB); AK.handBundle = handB;

  // ---- caping + scissors (animated halves, from the chili world) ----
  const caping = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.22, 16), CT.mat("ak-caping", "#cbb37e"));
  cone.castShadow = true; caping.add(cone);
  caping.rotation.z = 0.06; caping.visible = false;
  st.add(caping); AK.caping = caping;
  const scissors = new THREE.Group();
  const steel = CT.mat("ak-scissor-steel", "#d7dde3"), grip = CT.mat("ak-scissor-grip", "#e5484d");
  const halves: THREE.Group[] = [];
  for (const sgn of [-1, 1]) {
    const half = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.40, 6), steel);
    blade.scale.z = 0.32; blade.position.set(0, 0.20, 0); blade.castShadow = true; half.add(blade);
    const shank = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.15, 0.014), steel);
    shank.position.set(0, -0.07, 0); half.add(shank);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.017, 8, 18), grip);
    ring.position.set(0, -0.19, 0); ring.castShadow = true; half.add(ring);
    half.rotation.z = -sgn * 0.30;
    scissors.add(half); halves.push(half);
  }
  scissors.add(new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), CT.mat("ak-scissor-pivot", "#333a42")));
  scissors.visible = false;
  st.add(scissors); AK.scissors = scissors; AK.scissorHalves = [halves[0], halves[1]];

  // ---- BUMBU: butterflies, dragonfly, birds, falling leaf, kitchen smoke, chicken ----
  AK.butterflies = [];
  const bfCols = ["#f59e0b", "#ffffff", "#fb7185"];
  const bfAnchors: [number, number, number][] = [[-1.6, 1.3, -3.6], [2.6, 1.6, -5.8], [-3.6, 1.45, -6.4]];
  bfAnchors.forEach(([ax, ay, az], i) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.07, 3, 6), CT.mat("ak-bf-body", "#3a2a1c"));
    body.rotation.x = Math.PI / 2; g.add(body);
    const wm = new THREE.MeshBasicMaterial({ color: bfCols[i], side: THREE.DoubleSide });
    const wingGeo = new THREE.CircleGeometry(0.08, 10);
    const wl = new THREE.Mesh(wingGeo, wm);
    wl.rotation.x = -Math.PI / 2; wl.position.x = -0.075; wl.scale.set(1, 0.75, 1);
    const wr = new THREE.Mesh(wingGeo, wm);
    wr.rotation.x = -Math.PI / 2; wr.position.x = 0.075; wr.scale.set(1, 0.75, 1);
    const gl = new THREE.Group(); gl.add(wl);
    const gr = new THREE.Group(); gr.add(wr);
    g.add(gl); g.add(gr); g.position.set(ax, ay, az);
    st.add(g);
    AK.butterflies!.push({ g, wl: gl, wr: gr, anchor: [ax, ay, az], ph: i * 1.7 });
  });
  const dragon = new THREE.Group();
  const dBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.22, 3, 6), CT.mat("ak-dragon", "#2e8a9e"));
  dBody.rotation.x = Math.PI / 2; dragon.add(dBody);
  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), CT.mat("ak-dragon-head", "#1f6a7a"));
  dHead.position.z = 0.16; dragon.add(dHead);
  const dWingMat = new THREE.MeshBasicMaterial({ color: "#dff4fa", transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
  for (const [wx, wz] of [[-0.16, 0.05], [0.16, 0.05], [-0.14, -0.06], [0.14, -0.06]] as [number, number][]) {
    const wing = new THREE.Mesh(new THREE.CircleGeometry(0.13, 9), dWingMat);
    wing.rotation.x = -Math.PI / 2; wing.position.set(wx, 0.02, wz); wing.scale.set(1.4, 0.55, 1);
    dragon.add(wing);
  }
  st.add(dragon); AK.dragonfly = dragon;
  AK.birds = [];
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    const bm = CT.mat("ak-bird", "#7a5a3a"), bd = CT.mat("ak-bird-dark", "#5d4037");
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), bm);
    body.scale.set(1.5, 0.95, 0.95); g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), bd);
    head.position.set(0.16, 0.05, 0); g.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 6), CT.mat("ak-bird-beak", "#2b2b2b"));
    beak.rotation.z = -Math.PI / 2; beak.position.set(0.26, 0.04, 0); g.add(beak);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.09), bd);
    tail.position.set(-0.2, 0.02, 0); tail.rotation.z = 0.25; g.add(tail);
    const wingGeo = new THREE.CircleGeometry(0.17, 8);
    const wmat = new THREE.MeshBasicMaterial({ color: "#8a6a44", side: THREE.DoubleSide });
    const wl = new THREE.Mesh(wingGeo, wmat);
    wl.rotation.x = -Math.PI / 2; wl.position.z = -0.15; wl.scale.set(1.15, 0.8, 1);
    const wr = new THREE.Mesh(wingGeo, wmat);
    wr.rotation.x = -Math.PI / 2; wr.position.z = 0.15; wr.scale.set(1.15, 0.8, 1);
    const gl = new THREE.Group(); gl.add(wl);
    const gr = new THREE.Group(); gr.add(wr);
    g.add(gl); g.add(gr); g.scale.setScalar(1.35); g.visible = false;
    st.add(g);
    AK.birds.push({ g, wl: gl, wr: gr });
  }
  const fallLeaf = new THREE.Group();
  akBladeGroup(fallLeaf, CT.mat("ak-fall-leaf", "#c98a3a"), [0, 0, 0], 0, 0.3, 0.05, 0.08, 0.13);
  st.add(fallLeaf); AK.fallLeaf = fallLeaf;
  AK.smoke = []; AK.smokeBase = [chimneyTop.x, chimneyTop.y, chimneyTop.z];
  const smokeMat = new THREE.MeshBasicMaterial({ color: "#f4f6f8", transparent: true, opacity: 0.5, depthWrite: false });
  for (let i = 0; i < 7; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22, 9, 7), smokeMat);
    puff.position.set(chimneyTop.x, chimneyTop.y, chimneyTop.z);
    st.add(puff); AK.smoke.push(puff);
  }
  const chicken = new THREE.Group();
  const chBody = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), CT.mat("ak-chicken", "#f2ede0"));
  chBody.scale.set(1.25, 1, 0.9); chBody.position.y = 0.2; chicken.add(chBody);
  const chHead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 9, 7), CT.mat("ak-chicken-head", "#f7f2e6"));
  chHead.position.set(0.16, 0.34, 0); chicken.add(chHead);
  const comb = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.02), CT.mat("ak-comb", "#d43a2e"));
  comb.position.set(0.16, 0.43, 0); chicken.add(comb);
  const chBeak = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.08, 6), CT.mat("ak-ch-beak", "#e8a33a"));
  chBeak.rotation.z = -Math.PI / 2; chBeak.position.set(0.25, 0.33, 0); chicken.add(chBeak);
  const chTail = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 7), CT.mat("ak-ch-tail", "#d8cfb8"));
  chTail.scale.z = 0.4; chTail.rotation.z = 0.9; chTail.position.set(-0.17, 0.3, 0); chicken.add(chTail);
  chicken.visible = false; st.add(chicken); AK.chicken = chicken;
  // fireflies (night beat): small glowing spheres, NOT Points
  AK.fireflies = [];
  const ffMat = new THREE.MeshBasicMaterial({ color: "#ffe98a" });
  for (let i = 0; i < 22; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.04, 7, 6), ffMat);
    m.visible = false; st.add(m);
    AK.fireflies.push({
      m,
      anchor: [-2.6 + akRand(i * 3 + 1) * 5.4, 0.7 + akRand(i * 5 + 2) * 1.3, -6.6 + akRand(i * 7 + 3) * 4.2],
      ph: i * 1.93,
    });
  }
  // flashlight cone (night pump check) + feed pellets (payoff)
  const flash = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.4, 14, 1, true),
    new THREE.MeshBasicMaterial({ color: "#ffe9a8", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  flash.visible = false; flash.renderOrder = 4; st.add(flash); AK.flashCone = flash;
  AK.pellets = [];
  const pelletMat = CT.mat("ak-pellet", "#8a5a30");
  for (let i = 0; i < 14; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.028, 7, 6), pelletMat);
    p.visible = false; st.add(p); AK.pellets.push(p);
  }
  return st;
};

// ---- KAMERA KATA PEMICU: slide cepat 0,35 dtk -> langsung close-up, tahan ----
// Stage t0 = trigger-word time - 0.35 (placeholder timings until VO is recorded).
// orbit: after landing, camera circles the small prop (rakit/pompa/pelet).
type AkStage = { t0: number; pos: P3; tgt: P3; fov: number; roll?: number; orbit?: [number, number, number, number, number, number, number] };
const AK_SLIDE = 0.35;
const akStages: AkStage[] = [
  // Beat 1 hook
  { t0: 0, pos: [0, 2.15, 3.6], tgt: [0, 0.95, -4.2], fov: 46 },
  { t0: 1.85, pos: [2.0, 1.35, -1.7], tgt: [0.55, 0.45, -4.9], fov: 38 },
  { t0: 4.25, pos: [-1.45, 1.35, -2.75], tgt: [-0.3, 0.62, -5], fov: 38, orbit: [-0.3, -5, 3.3, 1.5, -0.45, 0.45, 3] },
  { t0: 7.85, pos: [0, 7.5, -0.5], tgt: [0, 0.3, -5.2], fov: 44 },
  // Beat 2 aturan
  { t0: 9.85, pos: [-2.6, 1.95, 0.7], tgt: [-0.2, 0.95, -4.3], fov: 42 },
  { t0: 11.85, pos: [1.14, 0.48, -2.6], tgt: [1.08, 0.25, -5.0], fov: 44 },
  { t0: 14.65, pos: [4.6, 1.5, -3.4], tgt: [4.6, 0.2, -6.5], fov: 38 },
  { t0: 17.15, pos: [-2.9, 1.8, -1.2], tgt: [-1.15, 1.05, -3.35], fov: 38, orbit: [-1.15, -3.35, 3.2, 1.8, -0.8, 0.8, 2.6] },
  // Beat 3 eskalasi
  { t0: 19.85, pos: [2.6, 1.95, 0.7], tgt: [0.2, 0.95, -4.3], fov: 42 },
  { t0: 23.15, pos: [2.3, 1.2, -2.1], tgt: [0.9, 0.42, -4.8], fov: 36 },
  { t0: 25.65, pos: [2.7, 1.25, -2.1], tgt: [1.0, 0.6, -4.85], fov: 36 },
  { t0: 28.15, pos: [0.6, 1.75, -1.4], tgt: [-1.15, 1.05, -3.35], fov: 38, orbit: [-1.15, -3.35, 3.0, 1.75, 0.7, -0.5, 1.8] },
  // Beat 4 reveal
  { t0: 29.85, pos: [-2.7, 1.95, -0.1], tgt: [-0.4, 0.9, -4.5], fov: 42 },
  { t0: 31.65, pos: [-3.1, 1.5, -1.9], tgt: [-0.55, 0.75, -4.9], fov: 38 },
  { t0: 34.15, pos: [-1.55, 1.15, -2.65], tgt: [-0.3, 0.55, -5], fov: 38, orbit: [-0.3, -5, 3.4, 1.3, -0.5, 0.5, 2.8] },
  { t0: 36.65, pos: [-2.2, 1.45, -2.4], tgt: [-0.55, 0.95, -4.9], fov: 36 },
  { t0: 38.6, pos: [-2.6, 1.95, 0.5], tgt: [-0.3, 0.95, -4.4], fov: 42 },
  // Beat 5 penjelasan
  { t0: 41.15, pos: [0.4, 5.4, 0.1], tgt: [0.15, 0.2, -4.7], fov: 44 },
  { t0: 44.65, pos: [2.4, 1.1, -2.4], tgt: [0.55, 0.35, -4.95], fov: 36 },
  { t0: 47.65, pos: [1.0, 1.05, -2.3], tgt: [2.15, 0.4, -4.15], fov: 38, orbit: [2.15, -4.15, 2.5, 1.25, -0.55, 0.55, 3] },
  { t0: 51.15, pos: [-3.3, 1.65, -0.5], tgt: [-1.45, 0.7, -4.05], fov: 42 },
  { t0: 53.15, pos: [-2.25, 1.15, -1.1], tgt: [-2.25, 0.45, -3.35], fov: 36 },
  // Beat 6 panen
  { t0: 55.65, pos: [-3.0, 2.0, 0.2], tgt: [-0.5, 0.95, -4.5], fov: 42 },
  { t0: 57.65, pos: [-2.4, 1.35, -2.5], tgt: [-0.7, 0.72, -4.85], fov: 36 },
  { t0: 60.15, pos: [-1.2, 1.05, -3.3], tgt: [-0.45, 0.7, -4.9], fov: 36 },
  { t0: 62.15, pos: [-2.4, 1.8, 0.3], tgt: [-0.6, 0.95, -3.4], fov: 40 },
  // Beat 7 peringatan (malam)
  { t0: 64.85, pos: [3.2, 2.1, 1.3], tgt: [0.6, 0.9, -4.0], fov: 42 },
  { t0: 66.15, pos: [3.5, 1.75, 0.3], tgt: [1.0, 0.85, -4.0], fov: 40 },
  { t0: 68.65, pos: [3.3, 1.85, 0.6], tgt: [0.8, 0.9, -4.0], fov: 40 },
  { t0: 70.65, pos: [2.1, 0.95, -2.8], tgt: [1.05, 0.45, -4.9], fov: 36 },
  { t0: 73.15, pos: [-1.8, 1.2, -2.9], tgt: [-0.6, 0.65, -4.9], fov: 38 },
  // Beat 8 payoff (tanpa papan angka)
  { t0: 74.85, pos: [0, 7.6, -0.4], tgt: [-0.1, 0.3, -5.1], fov: 44 },
  { t0: 80.15, pos: [0.6, 1.6, -0.9], tgt: [-0.5, 1.05, -3.35], fov: 40 },
  { t0: 83.15, pos: [2.5, 1.5, -0.7], tgt: [1.2, 0.7, -3.1], fov: 40 },
  { t0: 85.65, pos: [2.7, 1.65, -0.4], tgt: [1.1, 0.8, -3.2], fov: 40 },
  { t0: 87.15, pos: [0.3, 2.15, 3.4], tgt: [0.1, 0.95, -3.9], fov: 44 },
  { t0: 92.15, pos: [1.05, 0.20, -3.55], tgt: [1.05, 0.34, -5.0], fov: 44 },
  { t0: 94.2, pos: [2.6, 1.95, 0.9], tgt: [0.2, 0.9, -3.8], fov: 42 },
  // Beat 9 twist
  { t0: 96.65, pos: [3.1, 1.85, 0.2], tgt: [1.0, 0.9, -3.3], fov: 40 },
  { t0: 99.15, pos: [1.55, 1.2, -1.3], tgt: [1.55, 0.42, -2.8], fov: 36 },
  { t0: 101.65, pos: [-1.7, 1.2, -2.9], tgt: [-0.7, 0.8, -4.8], fov: 38 },
  { t0: 103.65, pos: [2.6, 1.2, -1.4], tgt: [1.55, 0.5, -2.8], fov: 36 },
  { t0: 105.15, pos: [3.0, 1.9, 0.5], tgt: [0.9, 0.95, -3.2], fov: 40 },
  // Beat 10 penutup
  { t0: 109.65, pos: [1.5, 10.5, 2.5], tgt: [-0.8, 0.2, -5.6], fov: 46 },
  { t0: 113.15, pos: [3.1, 2.05, 1.0], tgt: [-1.5, 1.75, -5.6], fov: 44 },
  { t0: 115.65, pos: [2.9, 2.05, 1.1], tgt: [0, 0.95, -3.8], fov: 42 },
];
const akStagePos = (s: AkStage, t: number): P3 => {
  if (!s.orbit) return s.pos;
  const [cx, cz, r, y, a0, a1, dur] = s.orbit;
  const u = akSmooth((t - (s.t0 + AK_SLIDE)) / dur);
  const a = akLerp(a0, a1, u);
  return [cx + r * Math.sin(a), y, cz + r * Math.cos(a)];
};
const akCam = (t: number): AkCamPose => {
  let i = 0;
  for (let k = 0; k < akStages.length; k++) if (t >= akStages[k].t0) i = k;
  const cur = akStages[i];
  let pos = akStagePos(cur, t), tgt = cur.tgt, fov = cur.fov;
  if (i > 0 && t < cur.t0 + AK_SLIDE) {
    const u = akSmooth((t - cur.t0) / AK_SLIDE);
    const prev = akStages[i - 1];
    pos = akLerp3(akStagePos(prev, cur.t0), pos, u);
    tgt = akLerp3(prev.tgt, cur.tgt, u);
    fov = akLerp(prev.fov, cur.fov, u);
  }
  return { pos, tgt, fov, roll: cur.roll ?? 0 };
};

// ---- pose helpers: snappy pose-to-pose ----
const akAct = (t: number, t0: number, t1: number) =>
  t < t0 || t > t1 ? 0 : Math.min(akSmooth((t - t0) / 0.13), akSmooth((t1 - t) / 0.13), 1);
const akNod = (t: number, tc: number, amp = 9) => -amp * Math.max(0, 1 - Math.abs(t - tc) / 0.28);
const akHop = (t: number, t0: number, t1: number, h: number) => {
  const u = (t - t0) / (t1 - t0);
  return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0;
};
const akSweep = (t: number, t0: number, t1: number, freq = 7, base = 0.55, amp = 0.25) =>
  base + amp * Math.sin((t - t0) * freq) * akAct(t, t0, t1);
// envelope: smooth up, hold, smooth down
const akEnv = (t: number, up0: number, up1: number, dn0: number, dn1: number) =>
  akSmooth((t - up0) / (up1 - up0)) * (1 - akSmooth((t - dn0) / (dn1 - dn0)));

// ---- per-frame world state (deterministic from t) ----
const akPoseWorld = (t: number) => {
  const night = t >= 65 && t < 75;
  const pumpOn = !(t >= 68.8 && t < 75);
  // raft lift (reveal + explanation roots) + sway LINKED to ripple strength
  const lift = Math.max(akEnv(t, 31.8, 32.9, 37.8, 38.7), akEnv(t, 44.7, 45.4, 47.2, 47.9) * 0.55);
  const splash = akAct(t, 25.7, 27.4) + akAct(t, 92.3, 94.2);
  const rippleAmp = 0.45 + splash * 0.9 + (pumpOn ? 0.25 : 0);
  if (AK.raft) {
    AK.raft.position.set(-0.3, 0.47 + lift * 0.58 + 0.012 * Math.sin(t * 1.7) * rippleAmp, -5);
    AK.raft.rotation.x = -0.17 * lift + 0.016 * Math.sin(t * 1.35 + 1) * rippleAmp;
    AK.raft.rotation.z = 0.02 * Math.sin(t * 1.6) * rippleAmp;
  }
  if (AK.raftLeaves) {
    const wilt = akEnv(t, 73.2, 73.9, 74.8, 75.4);
    AK.raftLeaves.scale.y = 1 - wilt * 0.3;
    AK.raftLeaves.rotation.x = wilt * 0.1;
  }
  // ripples + glints
  for (const r of AK.ripples ?? []) {
    const u = (t * 0.45 + r.ph) % 1;
    const s = (0.55 + u * 1.5) * (0.8 + rippleAmp * 0.35);
    r.m.scale.set(s, s, 1);
  }
  (AK.glints ?? []).forEach((gl, i) => {
    const s = 0.6 + 0.7 * Math.abs(Math.sin(t * 2.2 + i * 1.9));
    gl.scale.set(s, 1, 1);
    gl.visible = !night;
  });
  // fish school: ellipse paths under the raft / open strip, tail wiggle
  (AK.fish ?? []).forEach((f, fi) => {
    if (t >= 92.1 && t < 94.2 && fi < 3) {
      f.g.position.set(0.9 + fi * 0.22, 0.30 + 0.02 * Math.sin(t * 5 + fi * 2), -4.7 - fi * 0.25);
      f.g.rotation.y = fi % 2 ? Math.PI : 0;
      f.g.rotation.z = (fi % 2 ? -1 : 1) * 0.45;
      f.tail.rotation.y = 0.5 * Math.sin(t * 9 + f.ph * 5);
      return;
    }
    if (t >= 11.8 && t < 14.7 && fi < 3) {
      f.g.position.set(1.16 + (fi - 1) * 0.1 + 0.03 * Math.sin(t * 1.6 + fi * 2), 0.24 + 0.012 * Math.sin(t * 2.4 + fi), -4.85 - fi * 0.38);
      f.g.rotation.y = (fi % 2 ? Math.PI : 0) + 0.1 * Math.sin(t * 1.6 + fi * 2);
      f.tail.rotation.y = 0.45 * Math.sin(t * 7 + f.ph * 5);
      return;
    }
    const a = t * f.sp + f.ph;
    const x = f.cx + Math.cos(a) * f.rx, z = f.cz + Math.sin(a) * f.rz;
    const vx = -Math.sin(a) * f.rx, vz = Math.cos(a) * f.rz;
    f.g.position.set(x, 0.345 + 0.02 * Math.sin(t * 1.3 + f.ph * 3), z);
    f.g.rotation.y = Math.atan2(-vz, vx);
    f.tail.rotation.y = 0.45 * Math.sin(t * 7 + f.ph * 5);
  });
  // hero jumper (beat 3): arc out of the open strip, splash ring on landing
  if (AK.jumper) {
    const u = (t - 25.7) / 1.0;
    AK.jumper.visible = u >= 0 && u <= 1;
    if (AK.jumper.visible) {
      AK.jumper.position.set(akLerp(0.72, 1.38, u), 0.40 + 0.38 * 4 * u * (1 - u), -4.6);
      AK.jumper.rotation.z = akLerp(0.85, -0.85, u);
      AK.jumper.rotation.y = 0;
    }
  }
  // night gaspers: heads at the surface, bobbing (beat 7)
  (AK.gaspers ?? []).forEach((g, i) => {
    g.visible = t >= 70.4 && t < 75;
    if (!g.visible) return;
    g.position.set(0.85 + i * 0.22, 0.40 + 0.035 * Math.sin(t * 3.2 + i * 1.8), -4.55 - (i % 2) * 0.55);
    g.rotation.z = 0.9; g.rotation.y = -0.4 + i * 0.25;
  });
  // pump stream + droplets
  if (AK.stream) AK.stream.visible = pumpOn;
  (AK.droplets ?? []).forEach((d, i) => {
    d.visible = pumpOn;
    if (!pumpOn) return;
    const u = (t * 1.6 + i / 6) % 1;
    d.position.set(akLerp(1.3, 1.18, u), akLerp(0.82, 0.46, u * u), akLerp(-4.75, -4.83, u));
  });
  // scissors: harvest cut on the raft (beat 6), blades close on the stems
  if (AK.scissors && AK.scissorHalves) {
    const on = t >= 57.4 && t < 60.2;
    AK.scissors.visible = on;
    if (on) {
      const reach = akSmooth((t - 57.4) / 0.4);
      const retreat = akSmooth((t - 59.3) / 0.5);
      const atStem: P3 = [-0.72, 0.78, -4.82];
      const hand: P3 = [-1.55, 1.35, -3.75];
      const pos = retreat > 0 ? akLerp3(atStem, hand, retreat) : akLerp3(hand, atStem, reach);
      AK.scissors.position.set(pos[0], pos[1], pos[2]);
      AK.scissors.rotation.set(0, 0.2, -0.55);
      AK.scissors.scale.setScalar(1.1);
      const closing = akSmooth((t - 58.05) / 0.22) + akSmooth((t - 58.75) / 0.22) * 0.6;
      const open = Math.max(0.04, 0.30 - 0.26 * Math.min(1, closing) + akSmooth((t - 59.3) / 0.4) * 0.2);
      AK.scissorHalves[0].rotation.z = open;
      AK.scissorHalves[1].rotation.z = -open;
    }
  }
  if (AK.bucket) AK.bucket.visible = t >= 94.2;
  // fish close-up: pond wall turns glass-transparent, shape/rim stay readable
  if (AK.tarpMat) {
    const glass = (t >= 11.8 && t < 14.7) || (t >= 92.1 && t < 94.2);
    const tm = AK.tarpMat as unknown as THREE.MeshStandardMaterial;
    tm.opacity = glass ? 0.14 : 1; tm.depthWrite = !glass; tm.needsUpdate = true;
  }
  // held bundles
  if (AK.heldBundles) {
    AK.heldBundles.visible = t >= 87.2 && t < 95;
    AK.heldBundles.position.set(1.02, 0.62 + akHop(t, 87.4, 88.1, 0.05), -3.12);
  }
  if (AK.akuBundles) {
    AK.akuBundles.visible = t >= 62.3 && t < 65;
    AK.akuBundles.position.set(-0.3, 0.78 + 0.04 * Math.sin(t * 3), -2.7);
  }
  if (AK.handBundle) {
    AK.handBundle.visible = t >= 79.8 && t < 82.9;
    AK.handBundle.position.set(-0.95, 0.72, -3.15);
    AK.handBundle.rotation.z = 0.25 * Math.sin(t * 2.4);
  }
  // feed pellets falling into the open strip (beat 8 "pakan")
  (AK.pellets ?? []).forEach((p, i) => {
    const u = (t - 92.35 - i * 0.07) / 0.55;
    p.visible = u >= 0 && u <= 1;
    if (p.visible) {
      p.position.set(0.75 + akRand(i * 3 + 1) * 0.55, akLerp(1.25, 0.46, u * u), -4.95 + (akRand(i * 5 + 2) - 0.5) * 0.5);
    }
  });
  // flashlight cone from Darto's hand to the pump (night)
  if (AK.flashCone) {
    AK.flashCone.visible = night;
    if (night) {
      const from = new THREE.Vector3(1.55, 1.25, -3.45);
      const to = new THREE.Vector3(2.15, 0.35, -4.15);
      AK.flashCone.position.copy(from.clone().add(to).multiplyScalar(0.5));
      AK.flashCone.lookAt(to);
      AK.flashCone.rotateX(Math.PI / 2);
    }
  }
  if (AK.windowGlow) AK.windowGlow.visible = night;
  // ---- bumbu ambient ----
  for (const b of AK.butterflies ?? []) {
    b.g.visible = !night;
    const [ax, ay, az] = b.anchor;
    const x = ax + Math.sin(t * 0.7 + b.ph) * 1.0;
    const y = ay + Math.sin(t * 1.7 + b.ph * 2) * 0.2;
    const z = az + Math.cos(t * 0.53 + b.ph) * 0.85;
    b.g.position.set(x, y, z);
    b.g.rotation.y = Math.atan2(Math.cos(t * 0.7 + b.ph) * 0.7, -Math.sin(t * 0.53 + b.ph) * 0.53);
    const flap = 0.25 + 0.75 * Math.abs(Math.sin(t * 9 + b.ph * 3));
    b.wl.rotation.z = -flap; b.wr.rotation.z = flap;
  }
  if (AK.dragonfly) {
    AK.dragonfly.visible = t >= 40 && t < 55;
    AK.dragonfly.position.set(0.9 + Math.sin(t * 0.9) * 0.8, 1.05 + 0.12 * Math.sin(t * 2.6), -4.1 + Math.cos(t * 0.7) * 0.5);
    AK.dragonfly.rotation.y = Math.sin(t * 0.9) * 0.9;
  }
  const flights: [number, number, number][] = [[6, 10, 1], [56, 60, -1], [84, 88, 1], [109, 113, -1]];
  (AK.birds ?? []).forEach((b, i) => {
    let shown = false;
    for (const [t0, t1, dir] of flights) {
      const u = (t - t0) / (t1 - t0) - i * 0.045;
      if (u < 0 || u > 1) continue;
      shown = true;
      b.g.position.set(dir * (-16 + 32 * u), 5.4 + Math.sin(u * Math.PI) * 0.8 + i * 0.4, -13.5 - i * 1.4);
      b.g.rotation.y = dir > 0 ? 0 : Math.PI;
      const flap = 0.65 * Math.sin(t * 14 + i * 2.1);
      b.wl.rotation.x = flap; b.wr.rotation.x = -flap;
    }
    b.g.visible = shown && !night;
  });
  if (AK.fallLeaf) {
    // falling spinning leaf: beat 2 near the fence, beat 10 near the banana
    const seg = t >= 10 && t < 20 ? { t0: 11, x: 3.4, z: -1.8 } : t >= 108 ? { t0: 109, x: -3.8, z: -6.5 } : null;
    AK.fallLeaf.visible = !!seg;
    if (seg) {
      const u = ((t - seg.t0) % 4.5) / 4.5;
      AK.fallLeaf.position.set(seg.x + Math.sin(u * 9) * 0.5, akLerp(2.6, 0.15, u), seg.z + Math.cos(u * 7) * 0.3);
      AK.fallLeaf.rotation.set(u * 7, u * 11, u * 5);
    }
  }
  (AK.smoke ?? []).forEach((puff, i) => {
    const u = (t * 0.14 + i / 7) % 1;
    const base = AK.smokeBase ?? [0, 5, 0];
    puff.position.set(base[0] + u * 1.1 + Math.sin(t * 0.8 + i) * 0.08, base[1] + u * 1.7, base[2] + u * 0.3);
    puff.scale.setScalar(0.55 + u * 1.5);
  });
  if (AK.chicken) {
    AK.chicken.visible = t >= 95 && t < 108;
    if (AK.chicken.visible) {
      const x = 3.9 + Math.sin(t * 0.45) * 0.7;
      AK.chicken.position.set(x, 0, -4.3 + Math.cos(t * 0.3) * 0.3);
      AK.chicken.rotation.y = Math.cos(t * 0.45) > 0 ? 0.4 : Math.PI - 0.4;
      AK.chicken.rotation.z = 0.35 * Math.max(0, Math.sin(t * 3.4)) * akAct(t, 96, 107); // pecking
    }
  }
  for (const f of AK.fireflies ?? []) {
    f.m.visible = night;
    if (!night) continue;
    const [ax, ay, az] = f.anchor;
    f.m.position.set(
      ax + Math.sin(t * 0.6 + f.ph) * 0.55,
      ay + Math.sin(t * 1.1 + f.ph * 2) * 0.22,
      az + Math.cos(t * 0.5 + f.ph) * 0.5);
    const blink = 0.35 + 0.85 * Math.max(0, Math.sin(t * 2.3 + f.ph * 3));
    f.m.scale.setScalar(blink);
  }
};

type AkExpr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed" | "pained" | "smile" | "smile_closed" | "lick";
type AkFront = { expr?: AkExpr; wave?: number; tilt?: number; headTilt?: number; look?: number; mode?: "march" | "stroll" | "stand" | "sit" | "fall" };


// ---- RESINKRON VO multi narator (13 Des 2026): warp waktu VO asli -> timeline
// placeholder lama, berjangkar di kata pemicu. Kamera tiba tepat di kata yang
// disebut (slide 0,35 dtk dipertahankan lewat jangkar kata-0,35), ekspresi dan
// aturan gerak (dinding transparan hanya close-up ikan, ikan makan dari bawah
// air, riak ikan -> goyangan kangkung sinkron) mengikuti jangkar yang sama.
const AK_WARP: [number, number][] = [[0, 0], [1.27, 1.85], [1.62, 2.2], [3.83, 4.25], [4.18, 4.6], [8.99, 7.85], [9.34, 8.2], [10.29, 9.65], [10.64, 10], [12.65, 11.85], [13, 12.2], [14.55, 14.65], [14.9, 15], [15.23, 17.15], [15.58, 17.5], [18.01, 19.65], [18.36, 20], [19.33, 23.15], [19.68, 23.5], [20.85, 25.65], [21.2, 26], [24.19, 28.15], [24.54, 28.5], [25.25, 29.65], [25.6, 30], [26.65, 31.65], [27, 32], [27.81, 34.15], [28.16, 34.5], [31.21, 36.65], [31.56, 37], [33.23, 38.6], [33.58, 38.95], [35.33, 41.15], [35.68, 41.5], [36.17, 44.65], [36.52, 45], [38.93, 47.65], [39.28, 48], [43.09, 51.15], [43.44, 51.5], [43.79, 53.15], [44.14, 53.5], [44.64, 54.65], [44.99, 55], [46.11, 55.65], [46.46, 56], [48.59, 57.65], [48.94, 58], [49.51, 60.15], [49.86, 60.5], [51.61, 62.15], [51.96, 62.5], [52.94, 64.65], [53.29, 65], [54.39, 66.15], [54.74, 66.5], [57.69, 68.65], [58.06, 69], [59.39, 70.65], [59.74, 71], [60.95, 73.15], [61.3, 73.5], [61.99, 74.85], [62.34, 75.2], [63.87, 76.65], [64.16, 77], [67.93, 80.15], [68.08, 80.5], [72.85, 83.15], [73.44, 83.5], [77.13, 85.65], [77.5, 86], [80.51, 87.15], [80.82, 87.5], [86.58, 92.15], [86.93, 92.5], [89.95, 94.2], [90.3, 94.55], [90.4, 94.65], [90.75, 95], [92.63, 96.65], [92.98, 97], [93.48, 99.15], [93.83, 99.5], [95.73, 101.3], [96.08, 101.65], [97.34, 103.65], [97.69, 104], [100.54, 105.15], [100.89, 105.5], [102.01, 107.65], [102.2, 109.65], [102.55, 110], [107.32, 113.15], [107.67, 113.5], [108.75, 115.65], [109.1, 116], [110.31, 118]];
const akWarp = (t: number): number => {
  if (t <= AK_WARP[0][0]) return AK_WARP[0][1];
  for (let i = 1; i < AK_WARP.length; i++) {
    if (t <= AK_WARP[i][0]) {
      const [n0, o0] = AK_WARP[i - 1], [n1, o1] = AK_WARP[i];
      return o0 + (o1 - o0) * (t - n0) / Math.max(0.001, n1 - n0);
    }
  }
  return AK_WARP[AK_WARP.length - 1][1];
};

// the whole picture from absolute time t (one continuous rail; cuts mask the jumps)
const akFrame = (tRaw: number, raw = false) => {
  const t = raw ? tRaw : akWarp(tRaw);
  const st = AK.st!;
  akPoseWorld(t);
  const night = t >= 65 && t < 75;
  const golden = t >= 108; // closing warmth
  st.light(night ? "night" : golden ? "golden" : "day",
    night ? { view: [0.2, -1], az: 30, el: 38 } : golden ? { view: [-0.2, 1], az: 28, el: 24 } : { view: [0.2, -1], az: 55, el: 44 });
  const c = akCam(t);
  st.look(c.pos, c.tgt, c.fov, c.roll);
  st.dof(0); // tidak blur (aturan pengguna)
  // small time cards only — NO payoff board, NO diagram, NO big keyword captions
  if (t >= 55.8 && t < 60.2) {
    st.card({ key: "ak-time-25", cw: 520, ch: 200, draw: akDrawTime("HARI KE-25"), at: [0.35, 1.55, -5.6], w: 0.92, h: 0.4, rot: 0 });
  }
  if (t >= 62.3 && t < 65) {
    st.card({ key: "ak-time-30", cw: 520, ch: 200, draw: akDrawTime("HARI KE-30"), at: [0.35, 1.55, -5.6], w: 0.92, h: 0.4, rot: 0 });
  }
  // splash ring where the jumper lands + small burst at the harvest cut
  if (t >= 26.55 && t < 27.15) st.effect("ring", [1.32, 0.47, -4.85], 0.55, (t - 26.55) / 0.6);
  if (t >= 58.2 && t < 58.55) st.effect("burst", [-0.72, 0.85, -4.8], 0.35, (t - 58.2) / 0.35);
  if (t >= 92.85 && t < 93.45) st.effect("ring", [1.05, 0.47, -4.9], 0.5, (t - 92.85) / 0.6);

  const hideCaping = () => { if (AK.caping) AK.caping.visible = false; };
  const AK_HIDE: Record<number, [number, number][]> = {
    2: [[4.25, 7.85], [11.85, 17.15], [23.15, 28.15], [34.15, 38.6], [51.15, 55], [83.15, 87.15], [92.15, 94.2], [99.15, 105.15]],
    1: [[34.15, 38.6], [41.15, 44.65], [55, 62.15]],
    3: [[4.25, 9.85], [11.85, 19.85], [23.15, 28.15], [41.15, 62.15], [73.15, 75], [83.15, 87.15], [92.15, 94.2], [101.65, 105.15]],
  };
  const place = (id: number, who: typeof AK_DARTO, at: P3, o: AkFront = {}, hopY = 0) => {
    if ((AK_HIDE[id] ?? []).some(([a, b]) => t >= a && t < b)) { if (id === 2) hideCaping(); return; }
    st.person({
      id, who, at: [at[0], at[1] + hopY, at[2]],
      front: { mode: o.mode ?? "stand", expr: o.expr ?? "neutral", wave: o.wave, tilt: o.tilt ?? 0, headTilt: o.headTilt ?? 0, look: o.look ?? 0 },
    });
    if (id === 2 && AK.caping) {
      AK.caping.visible = true;
      AK.caping.position.set(at[0], 1.78 + at[1] + hopY, at[2]);
      AK.caping.rotation.z = 0.06 + 0.045 * Math.sin(t * 2.1) + (o.tilt ?? 0) * 0.012;
      AK.caping.rotation.x = (o.headTilt ?? 0) * 0.014;
    }
  };
  // laugh gesture (aturan tetap): arms up, belly shake, open mouth, head wobble
  const laugh = (t0: number, t1: number): AkFront => ({
    expr: "laugh",
    wave: akSweep(t, t0, t1, 9, 0.82, 0.16),
    tilt: 6 * Math.sin((t - t0) * 11) * akAct(t, t0, t1),
    headTilt: 7 * Math.sin((t - t0) * 9 + 1) * akAct(t, t0, t1),
  });
  const laughHop = (t0: number, t1: number) => 0.035 * Math.abs(Math.sin((t - t0) * 11)) * akAct(t, t0, t1);

  // ---- Pak Darto (id 2, calm + expressive) ----
  if (t < 10) {
    // hook: santai miringkan caping, senyum; menunjuk rakit saat "dua panen"
    place(2, AK_DARTO, [-1.15, 0, -3.35], {
      expr: "smile",
      wave: t >= 7.9 ? akSweep(t, 7.9, 9.8, 6, 0.7, 0.2) : 0.25 + 0.1 * Math.sin(t * 2.2),
      tilt: -4 * akAct(t, 0, 3), headTilt: -6 + akNod(t, 8.6, 7), look: 1,
    });
  } else if (t < 20) {
    // aturan: tenang, angguk membenarkan; kamera mengitari dia di akhir beat
    place(2, AK_DARTO, [-1.15, 0, -3.35], {
      expr: "smile", wave: 0.3 + 0.12 * Math.sin(t * 2.4),
      headTilt: akNod(t, 12.6, 7) + akNod(t, 15.4, 7) + akNod(t, 18.2, 8), look: t < 17 ? 1 : 0,
    });
  } else if (t < 30) {
    // eskalasi: angkat telapak tangan "tenang", lalu ajak melihat dekat
    place(2, AK_DARTO, [-1.15, 0, -3.35], {
      expr: t >= 28.4 ? "grin" : "smile",
      wave: t >= 27.9 ? akSweep(t, 27.9, 29.9, 6, 0.75, 0.2) : 0.55 + 0.1 * Math.sin(t * 3),
      tilt: -3, headTilt: akNod(t, 28.9, 8), look: 1,
    });
  } else if (t < 40) {
    // reveal: mengangkat rakit dua tangan (wave sweep + condong), tepuk daun bangga
    const lifting = akEnv(t, 31.8, 32.9, 37.8, 38.7);
    place(2, AK_DARTO, [-1.1, 0, -3.4], {
      expr: t >= 34 ? "grin" : "smile",
      wave: t >= 31.6 && t < 38.8 ? akSweep(t, 31.6, 38.8, 5, 0.72, 0.18) : 0.3,
      tilt: -8 * lifting, headTilt: akNod(t, 35.2, 7) + akNod(t, 38.9, 8), look: 1,
    });
  } else if (t < 55) {
    // penjelasan: latar barat, menunjuk pompa lalu perbandingan; sembunyi saat top zoom
    if (t >= 41.15 && t < 44.65) hideCaping();
    else place(2, AK_DARTO, [-1.15, 0, -3.35], {
      expr: "smile",
      wave: (t >= 47.8 && t < 50.8) ? 0.9 : (t >= 51.3 && t < 54.6) ? akSweep(t, 51.3, 54.6, 6, 0.7, 0.2) : 0.3,
      headTilt: akNod(t, 45.6, 7) + akNod(t, 52.4, 7), look: 1,
    });
  } else if (t < 65) {
    // panen: memotong sambil bersenandung (whistle), mengikat ikatan rapi
    place(2, AK_DARTO, [-1.05, 0, -3.35], {
      expr: t >= 57.4 && t < 60.2 ? "whistle" : "smile",
      wave: t >= 57.4 && t < 60.2 ? akSweep(t, 57.4, 60.2, 8, 0.62, 0.22) : t >= 60.2 ? akSweep(t, 60.2, 64.6, 7, 0.6, 0.25) : 0.3,
      tilt: -6 * akAct(t, 57.4, 60.2), headTilt: 5 * Math.sin(t * 3.1) * akAct(t, 57.4, 64.6), look: 1,
    });
  } else if (t < 75) {
    // peringatan malam: periksa pompa dengan senter, tenang
    place(2, AK_DARTO, [1.35, 0, -3.35], {
      expr: t >= 68.8 && t < 71 ? "nervous" : "neutral",
      wave: 0.78 + 0.08 * Math.sin(t * 2.6),
      tilt: -5, headTilt: akNod(t, 67.4, 6) + akNod(t, 72.2, 6), look: 1,
    });
  } else if (t < 95) {
    // payoff: pegang segenggam kangkung, tertawa lepas di angka, tabur pelet
    if (t >= 89.7 && t < 92.1) {
      place(2, AK_DARTO, [-0.95, 0, -3.3], laugh(89.7, 92.1), laughHop(89.7, 92.1));
    } else {
      place(2, AK_DARTO, [-0.95, 0, -3.3], {
        expr: t >= 87.2 ? "grin" : "smile",
        wave: (t >= 79.8 && t < 82.9) ? 0.72 + 0.1 * Math.sin(t * 3.4)
          : (t >= 92.1 && t < 94.4) ? akSweep(t, 92.1, 94.4, 10, 0.65, 0.3)
          : 0.3 + 0.1 * Math.sin(t * 2.3),
        tilt: -4 * akAct(t, 92.1, 94.4), headTilt: akNod(t, 80.9, 7) + akNod(t, 88.2, 8), look: 1,
      });
    }
  } else if (t < 108) {
    // twist: latar barat, geleng pelan lalu senyum tahu
    place(2, AK_DARTO, [-1.15, 0, -3.35], {
      expr: t >= 104 ? "smile_closed" : "smile",
      wave: 0.28 + 0.1 * Math.sin(t * 2.2),
      headTilt: (t >= 102 && t < 104.5 ? 7 * Math.sin((t - 102) * 12) * akAct(t, 102, 104.5) : 0) + akNod(t, 106.2, 7),
      look: 1,
    });
  } else {
    // penutup: tertawa kedua kalinya, tangan terangkat
    if (t >= 114.8) place(2, AK_DARTO, [-0.95, 0, -3.35], laugh(114.8, 117.8), laughHop(114.8, 117.8));
    else place(2, AK_DARTO, [-0.95, 0, -3.35], {
      expr: "smile", wave: akSweep(t, 108, 114.8, 6, 0.6, 0.25),
      headTilt: akNod(t, 110.6, 7), look: 1,
    });
  }

  // ---- Aku (id 1, deadpan tapi ekspresif) ----
  if (t < 10) {
    place(1, AK_AKU, [0, 0, -2.5], { expr: "grin", wave: 0.75 + 0.15 * Math.sin(t * 3), headTilt: -4, look: 1 });
  } else if (t >= 20 && t < 30) {
    place(1, AK_AKU, [0.15, 0, -2.8], { expr: "nervous", wave: 0.5 + 0.2 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 5), look: 1 });
  } else if (t >= 30 && t < 40) {
    place(1, AK_AKU, [0.55, 0, -3.1], { expr: "grin", wave: 0.85, headTilt: akNod(t, 35, 7), look: -1 });
  } else if (t >= 10 && t < 20) {
    // aturan: deadpan, satu alis naik (headTilt), tangan di saku (wave rendah)
    place(1, AK_AKU, [0, 0, -2.5], {
      expr: "neutral", wave: 0.12, tilt: 3 * Math.sin(t * 1.8), headTilt: -5, look: 1,
    });
  } else if (t >= 40 && t < 55) {
    // penjelasan: angkat sehelai kangkung, bandingkan dengan pot kerdil, alis naik
    if (!(t >= 41.15 && t < 44.65)) {
      place(1, AK_AKU, [0.85, 0, -3.05], {
        expr: t >= 51.3 ? "nervous" : "neutral",
        wave: t >= 50.9 ? 0.9 : 0.35 + 0.12 * Math.sin(t * 2.6),
        tilt: 5 * Math.sin((t - 51.3) * 8) * akAct(t, 51.3, 54.6),
        headTilt: -6 + akNod(t, 48.6, 6), look: t >= 53.1 ? -1 : 1,
      });
    }
  } else if (t >= 55 && t < 65) {
    // panen: angkat dua ikat, kepala goyang kagum
    place(1, AK_AKU, [-0.3, 0, -2.85], {
      expr: t >= 62.3 ? "grin" : "smile",
      wave: t >= 62.3 ? akSweep(t, 62.3, 64.8, 7, 0.72, 0.2) : 0.3,
      headTilt: 6 * Math.sin(t * 3.3) * akAct(t, 62.3, 64.8), look: 1,
    }, akHop(t, 62.6, 63.3, 0.07));
  } else if (t >= 65 && t < 75) {
    // peringatan: usap pelipis kelelahan
    place(1, AK_AKU, [-0.35, 0, -2.95], {
      expr: "pained", wave: 0.48 + 0.14 * Math.sin(t * 5.5) * akAct(t, 69, 74.6),
      tilt: 4, headTilt: 9, look: 1,
    });
  } else if (t >= 75 && t < 95) {
    // payoff: menghitung dengan jari, menunjuk tumpukan ikat
    place(1, AK_AKU, [-0.15, 0, -2.5], {
      expr: t >= 87.2 ? "grin" : "neutral",
      wave: (t >= 80.3 && t < 87) ? 0.55 + 0.35 * Math.sin(t * 10) * akAct(t, 80.3, 87)
        : (t >= 87.2 && t < 89.6) ? 0.9 : 0.3,
      headTilt: akNod(t, 83.9, 7) + akNod(t, 90.4, 7), look: 1,
    });
  } else if (t >= 95 && t < 108) {
    // twist: tepuk bahu Tetangga deadpan
    place(1, AK_AKU, [0.75, 0, -3.1], {
      expr: t >= 105.3 ? "smile_closed" : "neutral",
      wave: t >= 104.9 ? 0.62 + 0.18 * Math.sin((t - 104.9) * 7) * akAct(t, 104.9, 107.6) : 0.25,
      tilt: 5 * akAct(t, 104.9, 107.6), headTilt: akNod(t, 106.4, 6), look: 1,
    });
  } else if (t >= 108) {
    // penutup: kedip deadpan ke kamera (smile_closed + angguk kecil)
    place(1, AK_AKU, [0.15, 0, -2.7], {
      expr: t >= 115.8 ? "smile_closed" : "smile",
      wave: akSweep(t, 108, 117.8, 7, 0.62, 0.24),
      headTilt: akNod(t, 111.2, 6) + akNod(t, 116.2, 5), look: 0,
    });
  }

  // ---- Tetangga (id 3, panik -> sombong -> sedih) ----
  if (t < 10) {
    // hook: menunjuk kolam dua tangan (wave tinggi + hop panik)
    place(3, AK_TETANGGA, [1.15, 0, -3.4], {
      expr: "shock",
      wave: 0.85 + 0.13 * Math.sin(t * 13) * akAct(t, 0, 7.8),
      tilt: 7 * Math.sin(t * 11) * akAct(t, 0, 7.8), headTilt: 6, look: -1,
    }, akHop(t, 0.6, 1.25, 0.12) + akHop(t, 2.4, 3.05, 0.12) + akHop(t, 4.4, 5.05, 0.1));
  } else if (t < 20) {
    // aturan: pegang pinggang, kepala menggeleng cepat
    place(3, AK_TETANGGA, [1.15, 0, -3.4], {
      expr: "nervous", wave: 0.3,
      tilt: 5 * Math.sin((t - 10) * 10) * akAct(t, 10, 16.5),
      headTilt: 8 * Math.sin((t - 10) * 13) * akAct(t, 10, 16.5), look: -1,
    });
  } else if (t < 30) {
    // eskalasi: kibas tangan di depan dada, lalu mundur kaget saat nila melompat
    place(3, AK_TETANGGA, [1.15, 0, -3.4], {
      expr: "shock",
      wave: 0.5 + 0.45 * Math.sin((t - 20) * 15) * akAct(t, 20, 27.6),
      tilt: 7 * Math.sin((t - 20) * 12) * akAct(t, 20, 27.6), headTilt: 6, look: -1,
    }, akHop(t, 25.9, 26.55, 0.16));
  } else if (t < 40) {
    // reveal: colek akar satu jari ragu-ragu, lalu dazed -> lega
    place(3, AK_TETANGGA, [0.95, 0, -3.3], {
      expr: t < 36.8 ? "nervous" : t < 38.6 ? "dazed" : "relief",
      wave: t >= 34.3 && t < 37.6 ? 0.88 + 0.08 * Math.sin((t - 34.3) * 9) : 0.35,
      tilt: -6 * akAct(t, 34.3, 37.6), headTilt: 7 + akNod(t, 39.2, 7), look: -1,
    });
  } else if (t < 65) {
    // penjelasan + panen: latar timur, angguk-angguk mulai paham, tepuk tangan kecil
    if (!(t >= 41.15 && t < 44.65)) {
      place(3, AK_TETANGGA, [1.15, 0, -3.4], {
        expr: t >= 55 ? "grin" : "relief",
        wave: t >= 62.3 ? akSweep(t, 62.3, 64.8, 10, 0.6, 0.3) : 0.35 + 0.12 * Math.sin(t * 2.8),
        headTilt: akNod(t, 45.8, 7) + akNod(t, 52.6, 7) + akNod(t, 63.4, 8), look: -1,
      });
    }
  } else if (t < 75) {
    // peringatan malam: peluk ember kecil panik
    place(3, AK_TETANGGA, [0.35, 0, -3.3], {
      expr: "shock",
      wave: 0.42 + 0.1 * Math.sin(t * 9) * akAct(t, 68.8, 74.6),
      tilt: 6 * Math.sin(t * 10) * akAct(t, 68.8, 74.6), headTilt: 7, look: -1,
    }, akHop(t, 69.1, 69.75, 0.1));
  } else if (t < 95) {
    // payoff: peluk tumpukan ikat, mulut terbuka, jatuh duduk di akhir angka
    if (t >= 90.9 && t < 92.1) {
      place(3, AK_TETANGGA, [1.0, 0, -3.3], { expr: "shock", mode: "fall", look: -1 }, akHop(t, 90.9, 91.5, 0.14));
    } else {
      place(3, AK_TETANGGA, [1.0, 0, -3.3], {
        expr: t >= 87.2 ? "shock" : "grin",
        wave: t >= 87.2 ? 0.45 : akSweep(t, 75, 87.2, 7, 0.62, 0.24),
        tilt: t >= 87.2 ? -5 : 4 * Math.sin(t * 3),
        headTilt: akNod(t, 83.9, 7) + akNod(t, 88.4, 8), look: -1,
      }, akHop(t, 87.4, 88.1, 0.06));
    }
  } else if (t < 108) {
    // twist: angkat ember sombong -> sedih, tangan ke mata mengusap air mata
    if (t >= 104.6) {
      place(3, AK_TETANGGA, [1.05, 0, -3.35], {
        expr: "pained",
        wave: 0.5 + 0.13 * Math.sin((t - 104.6) * 8) * akAct(t, 104.6, 107.8),
        tilt: 7, headTilt: 13, look: -1,
      });
    } else {
      place(3, AK_TETANGGA, [1.05, 0, -3.35], {
        expr: t >= 102 ? "nervous" : "grin",
        wave: t < 99.2 ? akSweep(t, 95, 99.2, 6, 0.85, 0.14) : 0.4,
        tilt: t < 99.2 ? -5 : 4, headTilt: t < 99.2 ? -7 : 8, look: -1,
      }, akHop(t, 96.2, 96.9, 0.09));
    }
  } else {
    // penutup: menatap genteng sambil mengusap dagu
    place(3, AK_TETANGGA, [1.1, 0, -3.4], {
      expr: "dazed",
      wave: 0.52 + 0.1 * Math.sin(t * 4.5),
      tilt: -4, headTilt: -13 + akNod(t, 114.2, 5), look: -1,
    });
  }
};

// production shots: one per beat, same rail (timing placeholder until VO)
CT.shots([
  { id: "hook" }, { id: "aturan" }, { id: "eskalasi" }, { id: "reveal" },
  { id: "penjelasan" }, { id: "panen" }, { id: "peringatan" }, { id: "payoff" },
  { id: "twist" }, { id: "penutup" },
], akInit, (t) => { akFrame(t); });

// test shots (core/world.ts): pond + raft, lifted roots, night pump, payoff hug
CT.shots([
  { id: "akuaponik-kolam", fn(t: number) { akFrame(1.0, true); } },
  { id: "akuaponik-akar", fn(t: number) { akFrame(35.0, true); } },
  { id: "akuaponik-malam", fn(t: number) { akFrame(68.0, true); } },
  { id: "akuaponik-payoff", fn(t: number) { akFrame(88.0, true); } },
], akInit, (t, u, shot) => shot.fn(t));
