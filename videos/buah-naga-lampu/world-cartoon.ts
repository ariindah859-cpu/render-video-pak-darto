// Dunia BUAH-NAGA-LAMPU (VO selesai 97,37 dtk, sinkron kata pemicu): kebun 20 tiang beton
// bersulur buah naga Pak Darto berlampu kuning malam, kebun Tetangga di
// timur (lampu mati -> meniru menyala sepanjang tahun -> sulur menguning).
// ATURAN TETAP + koreksi warna pengguna 16 Des 16:21 WIB: WARNA ALAMI
// SEMUA TIDAK NEON — hijau sulur/rumput muted, tanah cokelat wajar,
// buah merah bata alami, lampu kuning lembut berkas tidak menutupi subjek,
// malam tetap terbaca. Slide 0,35 close-up kata pemicu, ekspresif mulut
// tertutup, Aku jaket #15803d deadpan, Darto caping baju hijau, Tetangga
// oranye #a84a24 topi #7a2e22, tanpa papan payoff/caption/THREE.Points,
// dof=0. BENTUK KERAS: sulur segitiga hijau berduri halus di rusuk,
// menjuntai dari puncak tiang beton berban seperti payung; bunga putih
// besar berpetal banyak mekar malam CU utuh; buah oval merah sisik hijau.
type BnCamPose = { pos: P3; tgt: P3; fov: number; roll: number };
type BnMats = { [k: string]: THREE.Material };
type BnV3 = [number, number, number];
const BN: {
  st?: ReturnType<typeof CT.stage>; caping?: THREE.Mesh;
  dartoLamps?: THREE.Group[]; tetLamps?: THREE.Group[];
  heroFlower?: THREE.Group; heroBud?: THREE.Group; heroFruit?: THREE.Group;
  flowers?: THREE.Group[]; money?: THREE.Group; tears?: THREE.Mesh[];
  sun?: THREE.Group; moon?: THREE.Group; stars?: THREE.Mesh[];
  fireflies?: THREE.Mesh[]; moths?: THREE.Group[]; sky?: THREE.Mesh; clouds?: THREE.Group[];
  sulurTetMat?: THREE.MeshLambertMaterial; meterDial?: THREE.Mesh;
  calendar?: THREE.Group; bill?: THREE.Group; beam?: THREE.Group;
} = {};
const BN_DARTO = { jacket: "#4f6f4a", pants: "#7a5230", boots: "#ffe2c2", hat: "hair", cap: "#8a8a8a", hair: "#8a8a8a", skin: "#ffe2c2" };
const BN_AKU = { jacket: "#15803d", pants: "#1e3a5f", boots: "#ffe2c2", hat: "cap", cap: "#15803d", hair: "#1a1a1a", skin: "#ffe2c2" };
const BN_TETANGGA = { jacket: "#a84a24", pants: "#263238", boots: "#ffe2c2", hat: "cap", cap: "#7a2e22", hair: "#1a1a1a", skin: "#ffe2c2" };
type BnFront = { expr?: string; mode?: string; wave?: number; tilt?: number; headTilt?: number; look?: number; phase?: number; scale?: number; walk?: [number, number] };
const bnClamp01 = (x: number) => Math.min(1, Math.max(0, x));
const bnSmooth = (x: number) => { const u = bnClamp01(x); return u * u * (3 - 2 * u); };
const bnLerp = (a: number, b: number, u: number) => a + (b - a) * u;
const bnLerp3 = (a: P3, b: P3, u: number): P3 => [bnLerp(a[0], b[0], u), bnLerp(a[1], b[1], u), bnLerp(a[2], b[2], u)];
const bnRand = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
const bnSweep = (t: number, freq = 6, base = 0.62, amp = 0.26) => base + amp * Math.sin(t * freq);
const bnHop = (t: number, t0: number, t1: number, h: number) => {
  const u = (t - t0) / (t1 - t0); return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0;
};
const bnMat4 = (x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw),
    new THREE.Vector3(sx, sy, sz));
const bnEuler4 = (x: number, y: number, z: number, ex: number, ey: number, ez: number,
  sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(ex, ey, ez, "YXZ")),
    new THREE.Vector3(sx, sy, sz));
// BN_T dari awal beat VO nyata (97,37 dtk); twist=beat14+15, menangis=beat16+17.
const BN_T = { hook: 0, aturan: 5.61, eskalasi: 11.91, bunga: 17.71, reveal: 23.64, hari: 28.78, senja: 34.55, lampu: 40.54, buah: 46.5, dewasa: 51.39, payoff: 57.65, timbang: 63.36, meter: 69.1, twist: 74.46, menangis: 87.87, end: 97.37 };
const bnSoilTex = () => CT.paint.ctex("bn-soil", 256, 256, (g, r) => {
  g.fillStyle = "#6d5f4f"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) {
    g.fillStyle = `rgba(${78 + r() * 34},${64 + r() * 28},48,${0.14 + r() * 0.28})`;
    g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 4, 0, 7); g.fill();
  }
});
const bnWoodTex = () => CT.paint.ctex("bn-wood", 256, 256, (g, r) => {
  g.fillStyle = "#665442"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 46; i++) {
    g.strokeStyle = `rgba(${70 + r() * 30},${56 + r() * 24},42,${0.35 + r() * 0.4})`; g.lineWidth = 1 + r() * 3;
    const y = r() * 256; g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(80, y + (r() - 0.5) * 14, 170, y + (r() - 0.5) * 14, 256, y); g.stroke();
  }
});
const bnConcreteTex = () => CT.paint.ctex("bn-concrete", 128, 256, (g, r) => {
  g.fillStyle = "#9a968c"; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 700; i++) {
    g.fillStyle = `rgba(${110 + r() * 40},${106 + r() * 36},96,${0.15 + r() * 0.3})`;
    g.fillRect(r() * 128, r() * 256, 2 + r() * 5, 2 + r() * 5);
  }
  for (let y = 0; y < 256; y += 64) { g.fillStyle = "rgba(90,86,78,0.5)"; g.fillRect(0, y, 128, 3); }
});
const bnOvalGeo = new THREE.SphereGeometry(1, 10, 8);
// Segmen prisma segitiga antar titik (sulur buah naga) versi batch.
const bnTriSeg = (b: ReturnType<typeof CT.batch>, m: THREE.Material,
  p0: BnV3, p1: BnV3, r: number) => {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-4) return;
  const geo = new THREE.CylinderGeometry(r, r * 0.92, len, 3);
  const q = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  geo.applyQuaternion(q);
  geo.translate((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2);
  b.add(geo, m);
};
const bnBoxSeg = (b: ReturnType<typeof CT.batch>, m: THREE.Material,
  p0: BnV3, p1: BnV3, w: number) => {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-4) return;
  const geo = new THREE.BoxGeometry(len, w, w);
  const x = new THREE.Vector3(dx / len, dy / len, dz / len);
  let z = new THREE.Vector3().crossVectors(x, new THREE.Vector3(0, 1, 0));
  if (z.lengthSq() < 1e-6) z.set(0, 0, 1); else z.normalize();
  const y = new THREE.Vector3().crossVectors(z, x).normalize();
  geo.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z));
  geo.translate((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2);
  b.add(geo, m);
};
const bnSegMesh = (m: THREE.Material, p0: BnV3, p1: BnV3, w: number) => {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(w, w, len, 7), m);
  mesh.position.set((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len));
  return mesh;
};
// ---- BUAH NAGA merah sisik hijau (grup, origin di pangkal tangkai) ----
const bnFruit = (M: BnMats, s = 1) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(bnOvalGeo, M.fruitRed);
  body.scale.set(0.17 * s, 0.23 * s, 0.17 * s); body.position.y = -0.20 * s;
  body.castShadow = true; g.add(body);
  const b = CT.batch();
  for (let i = 0; i < 16; i++) { // sisik hijau melengkung keluar
    const a = i * 2.4, v = 0.15 + (i % 4) * 0.24;
    const rr = 0.155 * s * Math.sin(Math.PI * (0.25 + v * 0.6));
    b.add(new THREE.ConeGeometry(0.045 * s, 0.16 * s, 6), i % 3 ? M.scaleGreen : M.scaleLight,
      bnEuler4(Math.cos(a) * rr, -0.20 * s + (0.16 - v * 0.34) * s, Math.sin(a) * rr,
        Math.sin(a) * 0.9, -a, -Math.cos(a) * 0.9 + 2.6, 1, 1, 0.45));
  }
  b.build(g);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * s, 0.05 * s, 0.14 * s, 7), M.sulurDark);
  stem.position.y = 0.05 * s; g.add(stem);
  return g;
};
// ---- BUNGA PUTIH mekar malam: petal banyak, pusat kuning, tabung hijau ----
const bnFlower = (M: BnMats, s = 1) => {
  const g = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.11 * s, 0.42 * s, 9), M.sulurDark);
  tube.position.set(0, -0.16 * s, -0.14 * s); tube.rotation.x = 0.7; g.add(tube);
  const b = CT.batch();
  for (let i = 0; i < 9; i++) { // sepal hijau di belakang petal
    const a = i / 9 * Math.PI * 2;
    b.add(bnOvalGeo, M.scaleGreen,
      bnEuler4(Math.cos(a) * 0.20 * s, Math.sin(a) * 0.20 * s, -0.05 * s,
        0, 0, a - Math.PI / 2, 0.075 * s, 0.24 * s, 0.035 * s));
  }
  for (let i = 0; i < 13; i++) { // petal putih luar lebar
    const a = i / 13 * Math.PI * 2 + 0.24;
    b.add(bnOvalGeo, i % 3 ? M.petal : M.petalShade,
      bnEuler4(Math.cos(a) * 0.27 * s, Math.sin(a) * 0.27 * s, 0.02 * s,
        Math.sin(a) * 0.35, -Math.cos(a) * 0.35, a - Math.PI / 2,
        0.105 * s, 0.30 * s, 0.030 * s));
  }
  for (let i = 0; i < 9; i++) { // petal dalam lebih tegak
    const a = i / 9 * Math.PI * 2;
    b.add(bnOvalGeo, M.petal,
      bnEuler4(Math.cos(a) * 0.15 * s, Math.sin(a) * 0.15 * s, 0.09 * s,
        Math.sin(a) * 0.55, -Math.cos(a) * 0.55, a - Math.PI / 2,
        0.085 * s, 0.22 * s, 0.028 * s));
  }
  b.build(g);
  const center = new THREE.Mesh(bnOvalGeo, M.flowerCore);
  center.scale.set(0.13 * s, 0.13 * s, 0.07 * s); center.position.z = 0.10 * s; g.add(center);
  const sb = CT.batch();
  for (let i = 0; i < 18; i++) { // benang sari kuning halus
    const a = bnRand(i * 3) * Math.PI * 2, rr = bnRand(i * 7) * 0.09 * s;
    bnBoxSeg(sb, M.flowerCore, [Math.cos(a) * rr, Math.sin(a) * rr, 0.12 * s],
      [Math.cos(a) * rr * 1.5, Math.sin(a) * rr * 1.5, 0.22 * s], 0.012 * s);
  }
  sb.build(g);
  return g;
};
// Kuncup bunga: lonjong hijau-putih belum membuka.
const bnBud = (M: BnMats, s = 1) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(bnOvalGeo, M.budGreen);
  body.scale.set(0.13 * s, 0.30 * s, 0.13 * s); body.castShadow = true; g.add(body);
  const tip = new THREE.Mesh(bnOvalGeo, M.petal);
  tip.scale.set(0.09 * s, 0.16 * s, 0.09 * s); tip.position.y = 0.24 * s; g.add(tip);
  const b = CT.batch();
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    b.add(new THREE.ConeGeometry(0.04 * s, 0.18 * s, 6), M.scaleGreen,
      bnEuler4(Math.cos(a) * 0.11 * s, -0.05 * s + (i % 3) * 0.10 * s, Math.sin(a) * 0.11 * s,
        Math.sin(a) * 0.7, -a, -Math.cos(a) * 0.7 + 2.8, 1, 1, 0.5));
  }
  b.build(g);
  return g;
};
// ---- SATU TIANG BETON + sulur payung menjuntai (batch) ----
// Mengembalikan titik ujung sulur depan untuk bunga/buah hero.
const bnPost = (b: ReturnType<typeof CT.batch>, M: BnMats,
  px: number, pz: number, seed: number, sulurMat: THREE.Material,
  opts: { h?: number; arms?: number; fruit?: number; flower?: number; bud?: number; young?: boolean } = {}) => {
  const h = opts.h ?? 1.72;
  b.add(new THREE.CylinderGeometry(0.085, 0.105, h, 10), M.concrete, bnMat4(px, h / 2, pz, 1, 1, 1));
  b.add(new THREE.CylinderGeometry(0.30, 0.36, 0.22, 12), M.soil, bnMat4(px, 0.10, pz, 1, 1, 1)); // gundukan pangkal
  const tire = new THREE.TorusGeometry(0.34, 0.065, 8, 18);
  b.add(tire, M.tire, bnEuler4(px, h + 0.02, pz, Math.PI / 2, 0, 0, 1, 1, 1)); // ban penyangga puncak
  for (let i = 0; i < 3; i++) { // jari penyangga ban
    const a = i / 3 * Math.PI * 2 + seed;
    bnBoxSeg(b, M.woodDark, [px, h - 0.22, pz],
      [px + Math.cos(a) * 0.32, h + 0.02, pz + Math.sin(a) * 0.32], 0.045);
  }
  // sulur utama naik melilit tiang (segitiga, sedikit zigzag)
  let prev: BnV3 = [px + 0.13, 0.05, pz + 0.05];
  for (let i = 1; i <= 4; i++) {
    const p: BnV3 = [px + 0.13 * Math.cos(seed + i * 1.5), h * i / 4 + 0.05,
      pz + 0.13 * Math.sin(seed + i * 1.5)];
    bnTriSeg(b, sulurMat, prev, p, 0.085); prev = p;
  }
  const arms = opts.arms ?? 7;
  const tips: BnV3[] = [];
  for (let i = 0; i < arms; i++) {
    const yaw = seed * 1.7 + i / arms * Math.PI * 2 + bnRand(seed + i) * 0.35;
    const dx = Math.cos(yaw), dz = Math.sin(yaw);
    const reach = (opts.young ? 0.55 : 0.95) * (0.85 + bnRand(seed * 3 + i) * 0.3);
    const pts: BnV3[] = [
      [px, h + 0.06, pz],
      [px + dx * reach * 0.42, h + 0.34, pz + dz * reach * 0.42],
      [px + dx * reach * 0.78, h + 0.26, pz + dz * reach * 0.78],
      [px + dx * reach * 0.98, h - 0.18, pz + dz * reach * 0.98],
      [px + dx * reach * 1.04, h - 0.68 - bnRand(seed + i * 7) * 0.25, pz + dz * reach * 1.04],
    ];
    for (let k = 0; k < pts.length - 1; k++)
      bnTriSeg(b, sulurMat, pts[k], pts[k + 1], 0.082 - k * 0.010);
    // duri halus di rusuk sulur menjuntai
    for (let k = 2; k < pts.length - 1; k++)
      for (let sI = 1; sI <= 2; sI++) {
        const u = sI / 3;
        const at: BnV3 = [bnLerp(pts[k][0], pts[k + 1][0], u),
          bnLerp(pts[k][1], pts[k + 1][1], u), bnLerp(pts[k][2], pts[k + 1][2], u)];
        b.add(new THREE.ConeGeometry(0.016, 0.055, 5), M.spine,
          bnEuler4(at[0] + dx * 0.07, at[1], at[2] + dz * 0.07,
            dz * 1.2, 0, -dx * 1.2, 1, 1, 1));
      }
    tips.push(pts[3]);
  }
  return tips;
};

// ---- LAMPU kuning lembut: tiang, kap, bohlam, glow + berkas tipis ----
const bnLamp = (M: BnMats, x: number, z: number, h = 2.75) => {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, h, 9), M.woodDark);
  pole.position.y = h / 2; pole.castShadow = true; g.add(pole);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.24, 14, 1, true), M.lampShade);
  shade.position.y = h + 0.10; g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), M.bulbOn);
  bulb.position.y = h - 0.04; bulb.layers.set(CT.NOINK); g.add(bulb);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.30, 14, 10),
    new THREE.MeshBasicMaterial({ color: "#e8cf96", transparent: true, opacity: 0.10, depthWrite: false }));
  glow.position.y = h - 0.04; glow.layers.set(CT.NOINK); g.add(glow);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.05, h - 0.15, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: "#e3c88f", transparent: true, opacity: 0.04, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = (h - 0.15) / 2; beam.layers.set(CT.NOINK); g.add(beam);
  g.userData = { bulb, glow, beam };
  return g;
};
const bnSetLamp = (g: THREE.Group, on: boolean, M: BnMats) => {
  const u = g.userData as { bulb: THREE.Mesh; glow: THREE.Mesh; beam: THREE.Mesh };
  u.bulb.material = on ? M.bulbOn : M.bulbOff;
  u.glow.visible = on; u.beam.visible = on;
};

const bnInit = (w: World) => {
  const st = BN.st = CT.stage(w, { light: "night" });
  const bnSky = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec3 vP; void main(){ float h = clamp(normalize(vP).y * 1.6 + 0.18, 0.0, 1.0); vec3 c = mix(vec3(0.62, 0.70, 0.76), vec3(0.36, 0.50, 0.64), pow(h, 0.75)); gl_FragColor = vec4(c, 1.0); }",
  }));
  bnSky.renderOrder = -0.5; bnSky.frustumCulled = false; bnSky.layers.set(CT.NOINK);
  st.add(bnSky); BN.sky = bnSky;
  const M: BnMats = {
    grass: CT.mat("bn-grass", { color: "#425c3e", emissive: "#2a3a24" }),
    grassDark: CT.mat("bn-grass-dark", { color: "#334a34", emissive: "#202d1c" }),
    soil: CT.mat("bn-soil-mat", { color: "#6d5f4f", emissive: "#2c251c", map: bnSoilTex() }),
    path: CT.mat("bn-path", { color: "#8d7f6c", emissive: "#4a3d2c" }),
    concrete: CT.mat("bn-concrete-mat", { color: "#b0aca0", emissive: "#4a4740", map: bnConcreteTex() }),
    tire: CT.mat("bn-tire", { color: "#3c3f42", emissive: "#1c1e20" }),
    sulur: CT.mat("bn-sulur", { color: "#4a6b45", emissive: "#2e4226" }),
    sulurLight: CT.mat("bn-sulur-light", { color: "#5a7a50", emissive: "#36482c" }),
    sulurDark: CT.mat("bn-sulur-dark", { color: "#354f34", emissive: "#202d1c" }),
    spine: CT.mat("bn-spine", { color: "#cfc4a4", emissive: "#554a34" }),
    fruitRed: CT.mat("bn-fruit", { color: "#8f352e", emissive: "#3d1e1a" }),
    fruitSmall: CT.mat("bn-fruit-small", { color: "#8a4a3c", emissive: "#3d2620" }),
    scaleGreen: CT.mat("bn-scale", { color: "#4e6d49", emissive: "#2e3d26" }),
    scaleLight: CT.mat("bn-scale-light", { color: "#647d57", emissive: "#36452c" }),
    petal: CT.mat("bn-petal", { color: "#f2ede0", emissive: "#6b6558" }),
    petalShade: CT.mat("bn-petal-shade", { color: "#ddd5c2", emissive: "#5d574c" }),
    flowerCore: CT.mat("bn-core", { color: "#d3ba7c", emissive: "#6b5a34" }),
    budGreen: CT.mat("bn-bud", { color: "#5a7350", emissive: "#33402a" }),
    wood: CT.mat("bn-wood-mat", { color: "#a08d76", emissive: "#3d3024", map: bnWoodTex() }),
    woodDark: CT.mat("bn-wood-dark", { color: "#5f5040", emissive: "#2e281f", map: bnWoodTex() }),
    bamboo: CT.mat("bn-bamboo", { color: "#a39468", emissive: "#4a4230" }),
    lampShade: CT.mat("bn-lamp-shade", { color: "#54655c", emissive: "#2a332e" }),
    bulbOn: CT.mat("bn-bulb-on", { color: "#f0d9a0", emissive: "#a8874a" }),
    bulbOff: CT.mat("bn-bulb-off", { color: "#8d8d84", emissive: "#3a3a36" }),
    metal: CT.mat("bn-metal", { color: "#a8b0b4", emissive: "#454e54" }),
    metalDark: CT.mat("bn-metal-dark", { color: "#626a70", emissive: "#262a2e" }),
    money: CT.mat("bn-money", "#5a6d4c"), moneyAlt: CT.mat("bn-money-alt", "#ae925e"),
    paper: CT.mat("bn-paper", { color: "#ece4d0", emissive: "#5d5748" }),
    paperRed: CT.mat("bn-paper-red", { color: "#a04c42", emissive: "#472824" }),
    crate: CT.mat("bn-crate", { color: "#8a7050", emissive: "#3a2f22", map: bnWoodTex() }),
    eye: CT.mat("bn-eye", "#101418"), white: CT.mat("bn-white", "#ffffff"),
    caping: CT.mat("bn-caping", "#b3a37e"),
    tear: CT.mat("bn-tear", { color: "#a8c4cc", emissive: "#4a5d64" }),
    cloud: CT.mat("bn-cloud", { color: "#f4f1e8", emissive: "#6b7278" }),
    sun: CT.mat("bn-sun", "#d3ba7c"),
    moon: CT.mat("bn-moon", { color: "#e9e4d2", emissive: "#5d594e" }),
    hill: CT.mat("bn-hill", { color: "#2f4634", emissive: "#1e2c20" }),
    hillFar: CT.mat("bn-hill-far", { color: "#3d5540", emissive: "#263528" }),
    treeLeaf: CT.mat("bn-tree-leaf", { color: "#334a34", emissive: "#202d1c" }),
    treeLeafLight: CT.mat("bn-tree-leaf-light", { color: "#465f42", emissive: "#2a3624" }),
    trunk: CT.mat("bn-trunk", { color: "#6d5c48", emissive: "#2e281f", map: bnWoodTex() }),
    firefly: CT.mat("bn-firefly", { color: "#d0bf84", emissive: "#6b5a34" }),
    star: CT.mat("bn-star", "#ffffff"),
    moth: CT.mat("bn-moth", { color: "#cfc4a4", emissive: "#554a34" }),
  };
  BN.sulurTetMat = CT.mat("bn-sulur-tet", { color: "#3f5c3c", emissive: "#26351f" }) as THREE.MeshLambertMaterial;
  const b = CT.batch();
  // ---- TANAH, bedeng tanah barisan tiang, jalan, latar ----
  const ground = new THREE.Mesh(new THREE.BoxGeometry(90, 0.5, 46), M.grass);
  ground.position.set(2.5, -0.27, -5); ground.receiveShadow = true; st.add(ground);
  for (const bz of [-4.6, -2.2, 0.2, 2.6]) { // bedeng Darto
    const bed = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.16, 1.25), M.soil);
    bed.position.set(-2.2, 0.06, bz); bed.receiveShadow = true; st.add(bed);
  }
  for (const bz of [-3.4, -1.0, 1.4]) { // bedeng Tetangga
    const bed = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.16, 1.25), M.soil);
    bed.position.set(8.35, 0.06, bz); bed.receiveShadow = true; st.add(bed);
  }
  const road = new THREE.Mesh(new THREE.BoxGeometry(56, 0.07, 1.9), M.path);
  road.position.set(2.5, 0.015, 5.1); road.receiveShadow = true; st.add(road);
  for (const [hx, hz, hs, hm] of [[-13, -18, 12, M.hillFar], [3, -20, 15, M.hill], [19, -18, 11, M.hillFar]] as [number, number, number, THREE.Material][])
    b.add(new THREE.SphereGeometry(1, 18, 12), hm, bnMat4(hx, -1.2, hz, hs, hs * 0.34, hs * 0.5));
  for (const [tx, tz, th] of [[-10, -9.5, 3.8], [-4, -10.5, 4.3], [4, -10.5, 4.0], [12, -10, 4.2], [17, -8, 3.6], [-13, -5, 3.4]] as [number, number, number][]) {
    b.add(new THREE.CylinderGeometry(0.16, 0.24, th * 0.55, 9), M.trunk, bnMat4(tx, th * 0.27, tz, 1, 1, 1));
    for (let i = 0; i < 5; i++) {
      const a = i * 1.35 + tx;
      b.add(new THREE.SphereGeometry(1, 12, 9), i % 2 ? M.treeLeafLight : M.treeLeaf,
        bnMat4(tx + Math.cos(a) * th * 0.22, th * (0.72 + (i % 2) * 0.16), tz + Math.sin(a) * th * 0.18,
          th * 0.34, th * 0.28, th * 0.30));
    }
  }
  // pagar bambu batas dua kebun (x=3.6) + gerbang celah depan
  for (let i = 0; i < 16; i++) {
    const pz = -5.6 + i * 0.62;
    if (pz > 2.6) continue;
    b.add(new THREE.CylinderGeometry(0.035, 0.04, 1.25, 7), M.bamboo, bnMat4(3.6, 0.62, pz, 1, 1, 1));
  }
  for (const ry of [0.4, 1.0])
    bnBoxSeg(b, M.bamboo, [3.6, ry, -5.6], [3.6, ry, 2.6], 0.05);
  // ---- KEBUN DARTO: tepat 20 tiang (5 x 4) ----
  const dartoXs = [-5.6, -3.9, -2.2, -0.5, 1.2];
  const dartoZs = [-4.6, -2.2, 0.2, 2.6];
  let seed = 10;
  const fruitSpots: BnV3[] = [], flowerSpots: BnV3[] = [], budSpots: BnV3[] = [];
  for (const pz of dartoZs) for (const px of dartoXs) {
    const tips = bnPost(b, M, px, pz, seed, seed % 3 ? M.sulur : M.sulurLight);
    seed += 13;
    // buah/bunga/kuncup tersebar deterministik di ujung sulur menghadap jalan
    const front = tips.reduce((best, p) => (p[2] > best[2] ? p : best), tips[0]);
    if ((seed + px * 10) % 3 === 0) fruitSpots.push(front);
    else if ((seed + pz * 10) % 4 === 0) flowerSpots.push(front);
    else if ((seed + px) % 5 === 0) budSpots.push(front);
  }
  // ---- KEBUN TETANGGA: 12 tiang, sulur material sendiri (menguning twist) ----
  const tetXs = [5.8, 7.5, 9.2, 10.9];
  const tetZs = [-3.4, -1.0, 1.4];
  const tetFruitSpots: BnV3[] = [];
  for (const pz of tetZs) for (const px of tetXs) {
    const tips = bnPost(b, M, px, pz, seed, BN.sulurTetMat);
    seed += 17;
    if (pz === 1.4 && px !== 9.2) tetFruitSpots.push(tips[2]);
  }
  // sulur muda kecil (panel dewasa: belum bisa berbuah) di depan kanan Darto
  bnPost(b, M, 2.35, 2.75, 777, M.sulurLight, { h: 0.85, arms: 4, young: true });
  // bibit sulur dalam polybag dekat meteran (modal nyata)
  for (let i = 0; i < 3; i++) {
    const bx = 1.55 + i * 0.42, bz = 3.75;
    b.add(new THREE.CylinderGeometry(0.16, 0.13, 0.30, 10), M.tire, bnMat4(bx, 0.15, bz, 1, 1, 1));
    bnTriSeg(b, M.sulurLight, [bx, 0.28, bz], [bx + 0.05, 0.78, bz], 0.055);
    bnTriSeg(b, M.sulurLight, [bx + 0.05, 0.78, bz], [bx + 0.22, 0.62, bz + 0.06], 0.045);
  }
  CT.build(b, st);
  // buah/bunga/kuncup tersebar sebagai grup
  BN.flowers = [];
  for (const [i, p] of fruitSpots.entries()) {
    const f = bnFruit(M, 0.95); f.position.set(p[0], p[1] + 0.12, p[2]); st.add(f); void i;
  }
  for (const p of flowerSpots) {
    const fl = bnFlower(M, 0.85); fl.position.set(p[0], p[1] + 0.05, p[2]);
    fl.rotation.x = -0.25; st.add(fl); BN.flowers.push(fl);
  }
  for (const p of budSpots) {
    const bd = bnBud(M, 0.9); bd.position.set(p[0], p[1] + 0.18, p[2]);
    bd.rotation.z = 0.35; st.add(bd);
  }
  for (const p of tetFruitSpots) { // buah kecil Tetangga
    const f = bnFruit(M, 0.62); f.position.set(p[0], p[1] + 0.10, p[2]); st.add(f);
  }
  // HERO tiang depan (-2.2, 2.6): bunga besar + kuncup + buah bergantian panel
  const heroFlower = bnFlower(M, 1.45);
  heroFlower.position.set(-1.48, 1.92, 3.28); heroFlower.scale.setScalar(0.85); heroFlower.rotation.x = -0.18;
  st.add(heroFlower); BN.heroFlower = heroFlower;
  const heroBud = bnBud(M, 1.35);
  heroBud.position.set(-1.48, 1.98, 3.28); heroBud.rotation.z = 0.30;
  st.add(heroBud); BN.heroBud = heroBud;
  const heroFruit = bnFruit(M, 1.30);
  heroFruit.position.set(-1.48, 2.14, 3.28);
  st.add(heroFruit); BN.heroFruit = heroFruit;
  // tangkai penghubung hero ke sulur tiang (tidak mengambang)
  st.add(bnSegMesh(M.sulurDark, [-2.05, 2.05, 2.85], [-1.52, 1.95, 3.22], 0.045));
  // ---- LAMPU: Darto 5 (1 lampu : 4 tiang), Tetangga 3 ----
  BN.dartoLamps = [];
  for (const [lx, lz] of [[-4.75, -1.0], [-2.05, -1.0], [0.35, -1.0], [-3.4, 1.45], [-0.15, 1.45]] as [number, number][]) {
    const lamp = bnLamp(M, lx, lz); st.add(lamp); BN.dartoLamps.push(lamp);
  }
  BN.tetLamps = [];
  for (const [lx, lz] of [[6.65, -0.2], [8.35, -0.2], [10.05, -0.2]] as [number, number][]) {
    const lamp = bnLamp(M, lx, lz); st.add(lamp); BN.tetLamps.push(lamp);
  }
  // kabel antar lampu Darto (melengkung antar tiang lampu)
  const cablePts: BnV3[] = [[-4.75, 2.72, -1.0], [-2.05, 2.72, -1.0], [0.35, 2.72, -1.0]];
  for (let i = 0; i < cablePts.length - 1; i++) {
    const mid: BnV3 = [(cablePts[i][0] + cablePts[i + 1][0]) / 2, 2.48, -1.0];
    st.add(bnSegMesh(M.tire, cablePts[i], mid, 0.016));
    st.add(bnSegMesh(M.tire, mid, cablePts[i + 1], 0.016));
  }
  // ---- KERANJANG buah merah panen (payoff) ----
  const basket = new THREE.Group(); basket.position.set(-0.55, 0, 3.85); st.add(basket);
  {
    const bodyB = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.38, 0.50, 16), M.crate);
    bodyB.position.y = 0.25; bodyB.castShadow = true; basket.add(bodyB);
    const rimB = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.045, 8, 20), M.woodDark);
    rimB.rotation.x = Math.PI / 2; rimB.position.y = 0.50; basket.add(rimB);
    for (let i = 0; i < 7; i++) {
      const a = i * 0.95, rr = i === 0 ? 0 : 0.27;
      const f = bnFruit(M, 1.05);
      f.position.set(Math.cos(a) * rr, 0.78, Math.sin(a) * rr);
      f.rotation.set(0.5, a, 0.4); basket.add(f);
    }
  }
  // peti buah kedua di samping keranjang
  const crate2 = new THREE.Group(); crate2.position.set(0.55, 0, 4.05); st.add(crate2);
  {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.65), M.crate);
    box.position.y = 0.21; box.castShadow = true; crate2.add(box);
    for (let i = 0; i < 5; i++) {
      const f = bnFruit(M, 0.95);
      f.position.set(-0.32 + i * 0.17, 0.62, (i % 2 ? 0.12 : -0.12));
      f.rotation.set(0.6, i, 0.3); crate2.add(f);
    }
  }
  // ---- MEJA TIMBANG + uang (payoff, tanpa papan) ----
  const scaleTable = new THREE.Group(); scaleTable.position.set(-4.35, 0, 3.85); st.add(scaleTable);
  const scTop = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.09, 0.95), M.wood);
  scTop.position.y = 0.92; scTop.castShadow = true; scaleTable.add(scTop);
  for (const [lx, lz] of [[-0.88, -0.36], [0.88, -0.36], [-0.88, 0.36], [0.88, 0.36]] as [number, number][]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.92, 0.09), M.woodDark);
    leg.position.set(lx, 0.46, lz); scaleTable.add(leg);
  }
  const scaleBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.10, 0.34), M.woodDark);
  scaleBase.position.set(-4.35, 1.02, 3.85); st.add(scaleBase);
  const scaleCol = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.80, 9), M.metal);
  scaleCol.position.set(-4.35, 1.46, 3.85); st.add(scaleCol);
  const beam = new THREE.Group(); beam.position.set(-4.35, 1.88, 3.85); st.add(beam); BN.beam = beam;
  beam.add(new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.05, 0.05), M.metal));
  for (const sgn of [-1, 1]) {
    const panX = sgn * 0.70;
    for (const dz of [-0.16, 0.16])
      beam.add(bnSegMesh(M.metal, [panX, 0, 0], [panX, -0.42, dz], 0.010));
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.22, 0.08, 16), M.metal);
    pan.position.set(panX, -0.46, 0); beam.add(pan);
  }
  for (let i = 0; i < 3; i++) { // buah di piring kiri
    const f = bnFruit(M, 0.95);
    f.position.set(-5.22 + i * 0.20, 1.72, 3.85 + (i % 2 ? 0.10 : -0.08));
    f.rotation.set(0.5, i * 2, 0.4); st.add(f);
  }
  for (let i = 0; i < 3; i++) { // anak timbangan kanan
    const wt = new THREE.Mesh(new THREE.CylinderGeometry(0.055 - i * 0.010, 0.07 - i * 0.010, 0.11, 10), M.metalDark);
    wt.position.set(-3.72 + (i % 2) * 0.13, 1.54 + Math.floor(i / 2) * 0.11, 3.85); st.add(wt);
  }
  const money = new THREE.Group(); st.add(money); BN.money = money;
  for (let i = 0; i < 5; i++) {
    const bill = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.02, 0.26), i % 2 ? M.money : M.moneyAlt);
    bill.position.set((bnRand(i) - 0.5) * 0.05, i * 0.022, (bnRand(i * 3) - 0.5) * 0.04);
    bill.rotation.y = (bnRand(i * 7) - 0.5) * 0.35; money.add(bill);
  }
  // ---- METERAN listrik di tiang kayu (panel meter) ----
  const meterPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 2.5, 9), M.woodDark);
  meterPole.position.set(2.85, 1.25, 3.55); meterPole.castShadow = true; st.add(meterPole);
  const meterBox = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.66, 0.20), M.metal);
  meterBox.position.set(2.85, 1.78, 3.55); meterBox.castShadow = true; st.add(meterBox);
  const meterGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 18), M.paper);
  meterGlass.rotation.x = Math.PI / 2; meterGlass.position.set(2.85, 1.90, 3.67); st.add(meterGlass);
  const dial = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.15, 0.02), M.paperRed);
  dial.position.set(2.85, 1.96, 3.70); st.add(dial); BN.meterDial = dial;
  for (let i = 0; i < 4; i++) { // angka roda kecil meteran
    const wheel = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.10, 0.03), M.eye);
    wheel.position.set(2.70 + i * 0.10, 1.60, 3.66); st.add(wheel);
  }
  st.add(bnSegMesh(M.tire, [2.85, 2.45, 3.55], [0.35, 2.72, -1.0], 0.014)); // kabel ke lampu
  // ---- KALENDER halaman berganti (twist) + tagihan listrik ----
  const calendar = new THREE.Group(); calendar.position.set(6.15, 0, 3.55); st.add(calendar); BN.calendar = calendar;
  {
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.5, 0.08), M.woodDark);
    stand.position.y = 0.75; calendar.add(stand);
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.95, 0.05), M.paper);
    board.position.y = 1.72; board.castShadow = true; calendar.add(board);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.20, 0.06), M.paperRed);
    head.position.y = 2.10; calendar.add(head);
    for (let rI = 0; rI < 4; rI++) for (let cI = 0; cI < 5; cI++) {
      const cell = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 0.02),
        (rI * 5 + cI) % 6 === 0 ? M.paperRed : M.metal);
      cell.position.set(-0.28 + cI * 0.14, 1.86 - rI * 0.16, 0.04); calendar.add(cell);
    }
  }
  const billG = new THREE.Group(); st.add(billG); BN.bill = billG;
  {
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.015), M.paper);
    sheet.castShadow = true; billG.add(sheet);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.02), M.paperRed);
    head.position.y = 0.25; billG.add(head);
    for (let i = 0; i < 4; i++) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.035, 0.02), M.metalDark);
      line.position.set(0, 0.10 - i * 0.12, 0.005); billG.add(line);
    }
  }
  // caping Darto + air mata Tetangga
  const caping = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.22, 16), M.caping);
  st.add(caping); BN.caping = caping;
  BN.tears = [];
  for (let i = 0; i < 6; i++) {
    const tear = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 7), M.tear);
    tear.scale.set(0.8, 1.4, 0.8); tear.layers.set(CT.NOINK); st.add(tear); BN.tears.push(tear);
  }
  // matahari terbit (panel hari panjang) + awan; bulan/bintang/kunang/ngengat malam
  const sun = new THREE.Group(); sun.position.set(-11, 6.2, -13); st.add(sun); BN.sun = sun;
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), M.sun));
  for (let i = 0; i < 8; i++) {
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.9, 6), M.sun);
    const a = i * Math.PI / 4;
    ray.position.set(Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0);
    ray.rotation.z = a - Math.PI / 2; sun.add(ray);
  }
  BN.clouds = [];
  for (const [cx, cy, cz] of [[-6, 9.6, -13], [6, 10.2, -14], [15, 9.2, -12]] as [number, number, number][]) {
    const cloud = new THREE.Group(); cloud.position.set(cx, cy, cz); st.add(cloud); BN.clouds.push(cloud);
    for (const [dx, dy, r] of [[0, 0, 1.35], [-1.15, -0.2, 0.95], [1.2, -0.15, 1.05]] as [number, number, number][]) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), M.cloud);
      puff.scale.set(r, r * 0.5, r * 0.75); puff.position.set(dx, dy, 0); cloud.add(puff);
    }
  }
  const moon = new THREE.Group(); moon.position.set(7.5, 8.2, -12); st.add(moon); BN.moon = moon;
  const moonDisc = new THREE.Mesh(new THREE.SphereGeometry(0.85, 18, 14), M.moon);
  moonDisc.scale.set(1, 1, 0.35); moon.add(moonDisc);
  const moonShadow = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 12),
    CT.mat("bn-moon-shadow", { color: "#2e3d4c", emissive: "#18222c" }));
  moonShadow.scale.set(1, 1, 0.36); moonShadow.position.set(0.38, 0.18, 0.06); moon.add(moonShadow);
  BN.stars = [];
  for (let i = 0; i < 30; i++) {
    const star = new THREE.Mesh(new THREE.SphereGeometry(0.05 + bnRand(i) * 0.05, 7, 6), M.star);
    star.position.set(-16 + bnRand(i * 3) * 36, 6.2 + bnRand(i * 7) * 5.4, -14 - bnRand(i * 11) * 3);
    star.layers.set(CT.NOINK); st.add(star); BN.stars.push(star);
  }
  BN.fireflies = [];
  for (let i = 0; i < 10; i++) {
    const ff = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 7), M.firefly);
    ff.layers.set(CT.NOINK); st.add(ff); BN.fireflies.push(ff);
  }
  BN.moths = []; // ngengat mengitari lampu (bumbu malam)
  for (let i = 0; i < 4; i++) {
    const moth = new THREE.Group(); st.add(moth); BN.moths.push(moth);
    const mBody = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.24, 7), M.eye);
    mBody.rotation.z = Math.PI / 2; moth.add(mBody);
    for (const sgn of [-1, 1]) {
      const wing = new THREE.Mesh(bnOvalGeo, M.moth);
      wing.scale.set(0.16, 0.02, 0.10);
      wing.position.set(0, 0.02, sgn * 0.09);
      moth.add(wing);
    }
  }
  return st;
};

// ---- KAMERA kata pemicu: pose tiba tepat di kata, slide 0,35 ----
const BN_POSES: [number, BnCamPose][] = [
  [0.00, { pos: [-2.2, 3.1, 12.2], tgt: [-2.2, 1.45, -0.4], fov: 46, roll: 0 }],       // 1 hook wide kebun berlampu malam
  [1.24, { pos: [-2.05, 2.95, 3.4], tgt: [-2.05, 2.62, -1.0], fov: 42, roll: 0 }],      // slide CU lampu "lampu"
  [5.61, { pos: [-1.4, 2.3, 9.2], tgt: [-1.7, 1.5, 1.0], fov: 44, roll: 0 }],           // 2 aturan: buah matang di sulur
  [10.99, { pos: [-1.48, 2.05, 6.6], tgt: [-1.48, 1.85, 3.28], fov: 42, roll: 0 }],     // slide CU buah matang
  [11.91, { pos: [8.35, 2.7, 10.8], tgt: [8.35, 1.35, 0.0], fov: 45, roll: 0 }],        // 3a kebun Tetangga gelap lampu mati
  [14.35, { pos: [-2.2, 3.1, 12.2], tgt: [-2.2, 1.45, -0.4], fov: 46, roll: 0 }],       // 3b slide kebun Darto terang semalaman
  [19.89, { pos: [-1.48, 2.15, 7.9], tgt: [-1.48, 1.92, 3.28], fov: 42, roll: 0 }],     // 4 CU bunga putih mekar
  [21.50, { pos: [-0.05, 2.4, 7.4], tgt: [-1.48, 1.92, 3.28], fov: 42, roll: 0 }],      // orbit bunga
  [23.64, { pos: [-2.5, 2.4, 9.4], tgt: [-2.4, 1.45, 1.2], fov: 44, roll: 0 }],         // 5 reveal Darto menunjuk lampu+sulur
  [28.78, { pos: [-2.2, 2.7, 11.0], tgt: [-2.2, 1.6, -0.6], fov: 46, roll: 0 }],        // 6 matahari terbit hari panjang
  [32.50, { pos: [-1.48, 2.2, 6.7], tgt: [-1.48, 1.98, 3.28], fov: 42, roll: 0 }],      // slide CU kuncup ujung sulur
  [34.55, { pos: [-2.2, 3.1, 12.2], tgt: [-2.2, 1.45, -0.4], fov: 46, roll: 0 }],       // 7 senja -> lampu menyala satu-satu
  [40.54, { pos: [-0.85, 3.05, 2.0], tgt: [-2.05, 2.6, -1.0], fov: 43, roll: 0 }],       // 8 CU satu lampu, empat tiang sekitar
  [43.50, { pos: [-3.35, 3.05, 1.9], tgt: [-2.05, 2.6, -1.0], fov: 43, roll: 0 }],       // orbit lampu
  [46.50, { pos: [-1.48, 2.15, 7.9], tgt: [-1.48, 1.95, 3.28], fov: 42, roll: 0 }],     // 9 bunga mekar -> buah merah
  [51.39, { pos: [0.35, 2.4, 11.2], tgt: [0.35, 1.3, 1.4], fov: 46, roll: 0 }],          // 10 dewasa berbuah vs sulur muda
  [57.65, { pos: [-2.2, 12.8, 11.0], tgt: [-2.2, 0, -1.2], fov: 46, roll: 0 }],         // 11a aerial kebun berlampu
  [60.28, { pos: [-0.55, 1.9, 7.6], tgt: [-0.55, 0.65, 3.85], fov: 43, roll: 0 }],       // 11b keranjang buah merah
  [63.36, { pos: [-4.05, 2.2, 9.6], tgt: [-4.05, 1.15, 3.85], fov: 44, roll: 0 }],       // 12 timbangan + uang tanpa papan
  [69.10, { pos: [1.65, 2.1, 8.8], tgt: [1.75, 1.3, 3.2], fov: 44, roll: 0 }],          // 13 meteran + tiang/bibit modal nyata
  [74.46, { pos: [8.35, 2.7, 10.8], tgt: [8.35, 1.35, 0.0], fov: 45, roll: 0 }],        // 14 twist lampu sepanjang tahun + kalender
  [81.11, { pos: [7.5, 2.1, 5.9], tgt: [7.5, 1.75, 1.4], fov: 43, roll: 0 }],           // slide sulur menguning buah kecil
  [87.87, { pos: [4.6, 3.1, 13.6], tgt: [4.6, 1.2, 0.2], fov: 48, roll: 0 }],          // 15a Tetangga menangis, Darto melambai
  [93.48, { pos: [2.4, 13.2, 11.6], tgt: [2.4, 0, -1.2], fov: 46, roll: 0 }],          // 15b aerial penutup bookend
];
const bnCamAt = (t: number): BnCamPose => {
  let cur = BN_POSES[0][1];
  for (let i = 1; i < BN_POSES.length; i++) {
    const [pt, pose] = BN_POSES[i];
    if (t >= pt) { cur = pose; continue; }
    if (t >= pt - 0.35) {
      const u = bnSmooth((t - (pt - 0.35)) / 0.35);
      return { pos: bnLerp3(cur.pos, pose.pos, u), tgt: bnLerp3(cur.tgt, pose.tgt, u),
        fov: bnLerp(cur.fov, pose.fov, u), roll: bnLerp(cur.roll, pose.roll, u) };
    }
    break;
  }
  return cur;
};

const bnFrame = (t: number) => {
  const st = BN.st!;
  const c = bnCamAt(t);
  st.look(c.pos, c.tgt, c.fov, c.roll);
  st.dof(0);
  // pencahayaan: malam dominan; hari panjang = golden terbit; senja golden->malam
  const isDay = t >= BN_T.hari && t < BN_T.senja;
  const isDusk = t >= BN_T.senja && t < BN_T.senja + 3.2;
  const night = !isDay && !isDusk;
  st.light(isDay || isDusk ? "golden" : "night");
  if (BN.sky) BN.sky.visible = false; // langit mesin (dome dobel bikin putih)
  if (BN.sun) BN.sun.visible = isDay || isDusk;
  BN.clouds?.forEach((cl) => { cl.visible = isDay || isDusk; });
  if (BN.moon) BN.moon.visible = night;
  BN.stars?.forEach((s) => { s.visible = night; });
  BN.fireflies?.forEach((ff, i) => {
    ff.visible = night;
    const a = t * (0.5 + i * 0.07) + i * 2.4;
    ff.position.set(-2.4 + Math.cos(a) * (2.2 + (i % 3) * 0.9),
      1.0 + 0.45 * Math.sin(t * 1.7 + i * 2), 0.6 + Math.sin(a) * 1.6);
    ff.scale.setScalar(0.7 + 0.6 * Math.abs(Math.sin(t * 2.6 + i * 1.9)));
  });
  // lampu Darto: menyala malam; panel senja menyala satu-satu; siang mati
  BN.dartoLamps?.forEach((lamp, i) => {
    let on = night;
    if (isDusk) on = t >= BN_T.senja + 0.5 + i * 0.55;
    if (isDay) on = false;
    bnSetLamp(lamp, on, BN_MATS);
  });
  // lampu Tetangga: mati jam sembilan (eskalasi), menyala terus saat twist
  BN.tetLamps?.forEach((lamp) => {
    const on = t >= BN_T.twist;
    bnSetLamp(lamp, on, BN_MATS);
  });
  BN.moths?.forEach((moth, i) => {
    moth.visible = night;
    const lampPos: BnV3[] = [[-4.75, 2.7, -1.0], [-2.05, 2.7, -1.0], [0.35, 2.7, -1.0], [-3.4, 2.7, 1.45]];
    const lp = lampPos[i % lampPos.length];
    const a = t * (2.2 + i * 0.5) + i * 1.9;
    moth.position.set(lp[0] + Math.cos(a) * 0.42, lp[1] + 0.16 * Math.sin(t * 5 + i), lp[2] + Math.sin(a) * 0.42);
    moth.rotation.y = -a;
    moth.children.forEach((wing, k) => { if (k > 0) wing.rotation.x = 0.7 * Math.sin(t * 18 + i); });
  });
  // HERO bunga/kuncup/buah bergantian sesuai beat
  const flowerScene = (t >= BN_T.bunga && t < BN_T.reveal) || (t >= BN_T.buah && t < BN_T.buah + 3.4);
  const budScene = t >= BN_T.hari && t < BN_T.senja;
  if (BN.heroFlower) {
    BN.heroFlower.visible = flowerScene;
    const open = t >= BN_T.bunga && t < BN_T.reveal
      ? 0.55 + 0.45 * bnSmooth((t - BN_T.bunga) / 3.2)
      : 1 - 0.55 * bnSmooth((t - BN_T.buah) / 3.2);
    BN.heroFlower.scale.setScalar(Math.max(0.45, open));
    BN.heroFlower.rotation.z = 0.05 * Math.sin(t * 1.8);
  }
  if (BN.heroBud) {
    BN.heroBud.visible = budScene;
    const grow = 0.8 + 0.35 * bnSmooth((t - BN_T.hari) / 5.5);
    BN.heroBud.scale.setScalar(grow);
    BN.heroBud.rotation.z = 0.30 + 0.05 * Math.sin(t * 2.0);
  }
  if (BN.heroFruit) {
    const fruitScene = !flowerScene && !budScene;
    BN.heroFruit.visible = fruitScene;
    const grow = t >= BN_T.buah ? 0.55 + 0.45 * bnSmooth((t - (BN_T.buah + 2.2)) / 2.4) : 1;
    BN.heroFruit.scale.setScalar(Math.min(1, grow));
    BN.heroFruit.rotation.z = 0.06 * Math.sin(t * 1.6);
  }
  BN.flowers?.forEach((fl, i) => { fl.rotation.z = 0.05 * Math.sin(t * 1.7 + i * 2); });
  // sulur Tetangga menguning saat twist (lampu sepanjang tahun)
  if (BN.sulurTetMat) {
    const u = bnSmooth((t - BN_T.twist) / 4.5);
    BN.sulurTetMat.color.setRGB(bnLerp(0.25, 0.55, u), bnLerp(0.36, 0.50, u), bnLerp(0.24, 0.22, u));
    BN.sulurTetMat.emissive.setRGB(bnLerp(0.15, 0.30, u), bnLerp(0.21, 0.27, u), bnLerp(0.12, 0.11, u));
  }
  if (BN.beam) BN.beam.rotation.z = t >= BN_T.timbang && t < BN_T.meter
    ? 0.035 * Math.sin(t * 2.4) : 0.02;
  if (BN.money) {
    BN.money.visible = t >= BN_T.timbang + 1.4 // kata totalnya 64,85 && t < BN_T.meter;
    BN.money.position.set(-3.20, 1.48 + 0.03 * Math.sin(t * 6), 4.35);
    BN.money.scale.setScalar(1.35);
    BN.money.rotation.set(-0.55, 0.25 * Math.sin(t * 2.2), 0);
  }
  if (BN.meterDial) BN.meterDial.rotation.z = -0.8 + (t * 0.35 % 1.6);
  if (BN.calendar) {
    BN.calendar.visible = t >= BN_T.twist && t < BN_T.menangis;
    BN.calendar.rotation.y = 0.18 * Math.sin(t * 2.4);
    BN.calendar.position.y = 0.03 * Math.abs(Math.sin(t * 5)); // halaman berganti cepat
  }
  if (BN.bill) {
    BN.bill.visible = t >= BN_T.twist + 10.7 // kata tagihan 85,27;
    BN.bill.position.set(8.05, 1.28 + 0.03 * Math.sin(t * 7), 3.30);
    BN.bill.rotation.set(-0.25, 0.15 * Math.sin(t * 3), 0.10 * Math.sin(t * 9));
  }
  BN.tears?.forEach((tear, i) => {
    tear.visible = t >= BN_T.menangis && t < BN_T.end - 0.8;
    const u = ((t * 1.4 + i / 6) % 1);
    tear.position.set(6.55 + (i % 2 ? 0.17 : -0.17), 1.95 - u * 0.55, 3.45);
  });
  const place = (id: number, who: typeof BN_DARTO, at: P3, o: BnFront = {}, hopY = 0) => {
    st.person({
      id, who, at: [at[0], at[1] + hopY, at[2]], scale: o.scale ?? 1,
      walk: o.walk,
      side: { mode: "march", phase: t * 2.3, expr: (o.expr ?? "neutral") as never, stride: 1 },
      front: {
        mode: (o.mode ?? "stand") as never, expr: (o.expr ?? "neutral") as never,
        wave: o.wave, tilt: o.tilt ?? 0, headTilt: o.headTilt ?? 0, look: o.look ?? 0, phase: o.phase ?? 0,
      },
    });
    if (id === 2 && BN.caping) {
      const sc = o.scale ?? 1;
      BN.caping.visible = at[0] < 20 && sc > 0.5;
      BN.caping.position.set(at[0], at[1] + hopY + 1.84 * sc, at[2]);
      BN.caping.rotation.z = 0.06 + 0.04 * Math.sin(t * 2.1) + (o.tilt ?? 0) * 0.012;
      BN.caping.scale.setScalar(sc);
    }
  };
  const hide: P3 = [30, -8, -20];
  // ---- DARTO caping baju hijau ----
  if (t < BN_T.aturan) // hook berjalan memeriksa sulur di kebun berlampu
    place(2, BN_DARTO, [-3.15 + 0.35 * Math.sin(t * 0.8), 0, 4.05], { expr: "smile", wave: bnSweep(t, 5.5, 0.78, 0.18), tilt: 3 * Math.sin(t * 3), headTilt: 7, look: 1 });
  else if (t < BN_T.eskalasi) // memanen buah matang
    place(2, BN_DARTO, [-2.45, 0, 3.45], { expr: "grin", wave: bnSweep(t, 6.5, 0.82, 0.16), tilt: 4 * Math.sin(t * 3.4), headTilt: 7, look: 1 });
  else if (t < BN_T.bunga) // eskalasi: di kebunnya yang terang
    place(2, BN_DARTO, [-0.65, 0, 3.85], { expr: "smile", wave: 0.90 + 0.05 * Math.sin(t * 5), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: 1 });
  else if (t < BN_T.reveal) place(2, BN_DARTO, hide, { scale: 0.01 }); // CU bunga
  else if (t < BN_T.hari) // reveal menunjuk lampu lalu sulur bangga
    place(2, BN_DARTO, [-3.15, 0, 3.35], { expr: "grin", wave: 0.96 + 0.04 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 3), headTilt: 8, look: 1 },
      bnHop(t, BN_T.reveal + 2.6, BN_T.reveal + 3.3, 0.09));
  else if (t < BN_T.senja) // pagi memeriksa kuncup
    place(2, BN_DARTO, [-2.95, 0, 3.45], { expr: "smile", wave: bnSweep(t, 5.5, 0.80, 0.18), tilt: 4 * Math.sin(t * 3.4), headTilt: 8, look: 1 });
  else if (t < BN_T.lampu) // senja menyalakan lampu satu-satu
    place(2, BN_DARTO, [-2.85, 0, 3.65], { expr: "smile", wave: bnSweep(t, 7, 0.86, 0.12), tilt: 3 * Math.sin(t * 3), headTilt: 8, look: 1 });
  else if (t < BN_T.dewasa) place(2, BN_DARTO, hide, { scale: 0.01 }); // CU lampu/bunga-buah
  else if (t < BN_T.payoff) // dewasa vs muda: menunjuk sulur dewasa
    place(2, BN_DARTO, [-0.85, 0, 3.75], { expr: "smile", wave: 0.92 + 0.05 * Math.sin(t * 5), tilt: 3 * Math.sin(t * 3), headTilt: 6, look: -1 });
  else if (t < BN_T.timbang) // payoff keranjang buah
    place(2, BN_DARTO, [-1.65, 0, 3.95], { expr: "grin", wave: bnSweep(t, 6.5, 0.80, 0.18), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: 1 },
      bnHop(t, BN_T.payoff + 4.0, BN_T.payoff + 4.7, 0.10));
  else if (t < BN_T.meter) // timbangan uang di tangan
    place(2, BN_DARTO, [-3.30, 0, 4.40], { expr: "grin", wave: bnSweep(t, 7, 0.74, 0.22), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: -1 });
  else if (t < BN_T.twist) // meteran + bibit modal nyata
    place(2, BN_DARTO, [1.30, 0, 4.35], { expr: "smile", wave: bnSweep(t, 5.5, 0.76, 0.20), tilt: 3 * Math.sin(t * 3), headTilt: 6, look: 1 });
  else if (t < BN_T.menangis) place(2, BN_DARTO, hide, { scale: 0.01 });
  else // penutup melambai memegang buah di kebunnya
    place(2, BN_DARTO, [2.55, 0, 4.05], { expr: "grin", wave: 0.96 + 0.05 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: 1 });
  // ---- AKU deadpan jaket hijau #15803d ----
  if (t < BN_T.aturan)
    place(1, BN_AKU, [-0.35, 0, 4.80], { expr: "neutral", wave: 0.58 + 0.14 * Math.sin(t * 3.4), headTilt: -5, look: -1 });
  else if (t >= BN_T.eskalasi && t < BN_T.bunga)
    place(1, BN_AKU, [1.35, 0, 4.80], { expr: "neutral", wave: 0.58 + 0.14 * Math.sin(t * 3.4), headTilt: -5, look: -1 });
  else if (t >= BN_T.reveal && t < BN_T.hari)
    place(1, BN_AKU, [-1.95, 0, 3.85], { expr: "neutral", wave: 0.60 + 0.14 * Math.sin(t * 3.4), headTilt: -5, look: -1 });
  else if (t >= BN_T.meter && t < BN_T.twist)
    place(1, BN_AKU, [0.25, 0, 4.55], { expr: "neutral", wave: 0.58 + 0.14 * Math.sin(t * 3.4), headTilt: -5, look: 1 });
  else if (t >= BN_T.menangis)
    place(1, BN_AKU, [4.35, 0, 4.65], { expr: "smile_closed", wave: 0.88 + 0.06 * Math.sin(t * 6), headTilt: -4, look: 1 });
  else place(1, BN_AKU, hide, { scale: 0.01 });
  // ---- TETANGGA oranye #a84a24 topi #7a2e22 ----
  if (t >= BN_T.aturan && t < BN_T.bunga) // lampuku mati jam sembilan, kebun gelap
    place(3, BN_TETANGGA, [7.05, 0, 3.35], { expr: "stern", wave: bnSweep(t, 6, 0.72, 0.22), tilt: -4 + 3 * Math.sin(t * 4), headTilt: -6, look: -1 });
  else if (t >= BN_T.twist && t < BN_T.menangis) // lampu menyala terus, tagihan datang
    place(3, BN_TETANGGA, [8.55, 0, 3.15], { expr: "shock", wave: bnSweep(t, 8, 0.82, 0.16), tilt: 5 + 3 * Math.sin(t * 8), headTilt: 8, look: -1 });
  else if (t >= BN_T.menangis) // menangis tangan ke mata
    place(3, BN_TETANGGA, [6.55, 0, 3.35], {
      expr: "shock", wave: 0.94 + 0.04 * Math.sin(t * 13),
      tilt: 5 * Math.sin(t * 9), headTilt: 8, look: 0 },
      bnHop(t, BN_T.menangis + 0.6, BN_T.menangis + 1.3, 0.09));
  else place(3, BN_TETANGGA, hide, { scale: 0.01 });
};
// material bersama untuk toggle lampu (diisi bnInit lewat BN_MATS_REF)
let BN_MATS: BnMats = {};
const bnInitWrap = (w: World) => {
  const st = bnInit(w);
  BN_MATS = {
    bulbOn: CT.mat("bn-bulb-on", { color: "#f0d9a0", emissive: "#a8874a" }),
    bulbOff: CT.mat("bn-bulb-off", { color: "#8d8d84", emissive: "#3a3a36" }),
  };
  return st;
};
CT.shots([
  { id: "hook" }, { id: "aturan" }, { id: "eskalasi" }, { id: "bunga-mekar" },
  { id: "reveal" }, { id: "hari-panjang" }, { id: "senja-lampu" }, { id: "satu-lampu" },
  { id: "bunga-buah" }, { id: "dewasa-muda" }, { id: "payoff" }, { id: "timbangan" },
  { id: "meteran" }, { id: "twist" }, { id: "menangis-penutup" },
], bnInitWrap, (t) => { bnFrame(t); });
CT.shots([
  { id: "bn-hook", fn(t: number) { void t; bnFrame(3.48); } },
  { id: "bn-bunga", fn(t: number) { void t; bnFrame(21.36); } },
  { id: "bn-lampu", fn(t: number) { void t; bnFrame(44.24); } },
  { id: "bn-payoff", fn(t: number) { void t; bnFrame(66.92); } },
  { id: "bn-twist", fn(t: number) { void t; bnFrame(82.77); } },
], bnInitWrap, (t, u, shot) => shot.fn(t));
