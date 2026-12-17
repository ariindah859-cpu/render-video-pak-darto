// Dunia SEKAM-BAKAR (tahap STILL, sebelum VO): halaman penggilingan padi
// Pak Darto — gundukan sekam kuning keemasan mengelilingi cerobong drum,
// arang sekam hitam bentuk kulit gabah utuh, siraman penghentian, karung
// media tanam, pot tanaman, twist abu putih tertiup angin.
// ATURAN TETAP + keputusan pengguna 16 Des 21:08 WIB: WARNA CERAH MENARIK
// BUKAN GELAP BUKAN NEON — langit biru cerah, rumput hijau segar terang,
// tanah hangat terang, sekam kuning keemasan, atap terakota cerah,
// kontras subjek jelas. Slide 0,35 close-up kata pemicu, perbandingan
// bagus dulu baru jelek, karakter ekspresif mulut tertutup, Aku jaket
// #15803d deadpan, Darto caping baju hijau, Tetangga oranye #a84a24 topi
// #7a2e22, tanpa papan payoff/diagram/caption besar/THREE.Points, dof=0.
// BENTUK KERAS: sekam mentah butiran kulit gabah lonjong kuning keemasan
// terbaca satu-satu; arang sekam hitam kecokelatan bentuknya utuh;
// abu putih pucat ringan; cerobong drum logam berlubang di tengah
// gundukan; api berlapis lidah, asap tipis tidak menutupi subjek.
type SkbCamPose = { pos: P3; tgt: P3; fov: number; roll: number };
type SkbMats = { [k: string]: THREE.Material };
type SkbV3 = [number, number, number];
const SBK: {
  st?: ReturnType<typeof CT.stage>; caping?: THREE.Mesh;
  tears?: THREE.Mesh[]; birds?: THREE.Group[]; clouds?: THREE.Group[];
  butterfly?: THREE.Group; smoke?: THREE.Group; steam?: THREE.Group;
  flame?: THREE.Group; water?: THREE.Group; ashBits?: THREE.Group;
  scaleBeam?: THREE.Group; flag?: THREE.Mesh;
} = {};
const SBK_DARTO = { jacket: "#4c7a45", pants: "#8a5a34", boots: "#ffe2c2", hat: "hair", cap: "#8a8a8a", hair: "#8a8a8a", skin: "#ffe2c2" };
const SBK_AKU = { jacket: "#15803d", pants: "#1e3a5f", boots: "#ffe2c2", hat: "cap", cap: "#15803d", hair: "#1a1a1a", skin: "#ffe2c2" };
const SBK_TETANGGA = { jacket: "#a84a24", pants: "#263238", boots: "#ffe2c2", hat: "cap", cap: "#7a2e22", hair: "#1a1a1a", skin: "#ffe2c2" };
type SkbFront = { expr?: string; mode?: string; wave?: number; tilt?: number; headTilt?: number; look?: number; phase?: number; scale?: number; walk?: [number, number] };
const skbClamp01 = (x: number) => Math.min(1, Math.max(0, x));
const skbSmooth = (x: number) => { const u = skbClamp01(x); return u * u * (3 - 2 * u); };
const skbLerp = (a: number, b: number, u: number) => a + (b - a) * u;
const skbLerp3 = (a: P3, b: P3, u: number): P3 => [skbLerp(a[0], b[0], u), skbLerp(a[1], b[1], u), skbLerp(a[2], b[2], u)];
const skbRand = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
const skbSweep = (t: number, freq = 6, base = 0.62, amp = 0.26) => base + amp * Math.sin(t * freq);
const skbHop = (t: number, t0: number, t1: number, h: number) => {
  const u = (t - t0) / (t1 - t0); return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0;
};
const skbMat4 = (x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw),
    new THREE.Vector3(sx, sy, sz));
const skbEuler4 = (x: number, y: number, z: number, ex: number, ey: number, ez: number,
  sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(ex, ey, ez, "YXZ")),
    new THREE.Vector3(sx, sy, sz));
// 15 scene dari awal beat VO nyata 104,781 dtk.
// SBK_T dari awal beat VO nyata (104,781 dtk); abuPutih=beat15+16+17.
const SBK_T = { hook: 0, abu: 5.781, tuduh: 12.831, pembeli: 18.301, reveal: 25.341, cerobong: 30.271, arang: 36.391, siram: 42.781, pot: 49.141, aman: 55.121, karung: 61.741, payoff: 68.211, transport: 75.171, twist: 81.671, abuPutih: 88.351, end: 104.781 };
// Catatan: 17 beat -> 15 panel; panel 15 menggabung beat 15-17
// (abu tertiup + Tetangga menangis + penutup), jadi SBK_T.abuPutih
// adalah scene terakhir (98-105) berisi ketiganya.
const skbX = (i: number) => -28 + i * 7;
const skbYardTex = () => CT.paint.ctex("skb-yard", 256, 256, (g, r) => {
  g.fillStyle = "#dcbd8f"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) {
    g.fillStyle = `rgba(${196 + r() * 40},${158 + r() * 34},${104 + r() * 28},${0.14 + r() * 0.26})`;
    g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 4, 0, 7); g.fill();
  }
  for (let i = 0; i < 130; i++) { // butiran sekam tercecer di halaman
    g.fillStyle = `rgba(${232 + r() * 20},${184 + r() * 30},${84 + r() * 30},${0.5 + r() * 0.4})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3.2, 1.3, r() * 3, 0, 7); g.fill();
  }
});
const skbWoodTex = () => CT.paint.ctex("skb-wood", 256, 256, (g, r) => {
  g.fillStyle = "#c49a68"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 46; i++) {
    g.strokeStyle = `rgba(${146 + r() * 40},${104 + r() * 30},62,${0.35 + r() * 0.4})`; g.lineWidth = 1 + r() * 3;
    const y = r() * 256; g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(80, y + (r() - 0.5) * 14, 170, y + (r() - 0.5) * 14, 256, y); g.stroke();
  }
});
// Tekstur gundukan sekam: butiran kulit gabah lonjong kuning keemasan.
const skbHuskTex = () => CT.paint.ctex("skb-husk", 256, 256, (g, r) => {
  g.fillStyle = "#e0aa42"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${226 + r() * 28},${172 + r() * 44},${62 + r() * 36},${0.55 + r() * 0.45})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 4.6, 1.7, r() * 3.2, 0, 7); g.fill();
    g.strokeStyle = "rgba(160,108,36,0.5)"; g.lineWidth = 0.7; g.stroke();
  }
});
// Tekstur arang sekam: butiran hitam kecokelatan bentuk kulit gabah utuh.
const skbCharTex = () => CT.paint.ctex("skb-char", 256, 256, (g, r) => {
  g.fillStyle = "#2e2620"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const v = 34 + r() * 44;
    g.fillStyle = `rgba(${v + 14},${v},${v - 8},${0.6 + r() * 0.4})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 4.6, 1.7, r() * 3.2, 0, 7); g.fill();
    g.strokeStyle = "rgba(120,96,70,0.45)"; g.lineWidth = 0.7; g.stroke();
  }
});
const skbOvalGeo = new THREE.SphereGeometry(1, 12, 9);
type SkbBatch = ReturnType<typeof CT.batch>;
const skbBox = (b: SkbBatch, m: THREE.Material, x: number, y: number, z: number,
  sx: number, sy: number, sz: number, yaw = 0) =>
  b.add(new THREE.BoxGeometry(sx, sy, sz), m, skbMat4(x, y, z, 1, 1, 1, yaw));
const skbBoxSeg = (b: SkbBatch, m: THREE.Material, p0: SkbV3, p1: SkbV3, w: number) => {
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
// ---- GUNDUKAN sekam/arang/abu: kerucut landai + butiran di permukaan ----
const skbPile = (b: SkbBatch, M: SkbMats, cx: number, cz: number, r: number, h: number,
  mat: THREE.Material, speck: THREE.Material, seed = 1, baseY = 0) => {
  b.add(new THREE.ConeGeometry(r, h, 22), mat, skbMat4(cx, baseY + h / 2, cz, 1, 1, 0.82));
  const n = Math.round(46 * r);
  for (let i = 0; i < n; i++) {
    const a = skbRand(seed * 31 + i * 7) * Math.PI * 2;
    const u = 0.15 + skbRand(seed * 17 + i * 11) * 0.8; // 0 puncak -> 1 kaki
    const px = cx + Math.cos(a) * r * u, pz = cz + Math.sin(a) * r * 0.82 * u;
    const py = baseY + h * (1 - u) + 0.03;
    b.add(skbOvalGeo, speck, skbEuler4(px, py, pz, 0, skbRand(i * 13 + seed) * 3, 0.5 * Math.cos(a),
      0.085, 0.030, 0.038));
  }
  // tumpahan butiran di kaki gundukan
  for (let i = 0; i < 16; i++) {
    const a = skbRand(seed * 41 + i * 3) * Math.PI * 2;
    const rr = r * (1.02 + skbRand(i * 19 + seed) * 0.3);
    b.add(skbOvalGeo, speck, skbEuler4(cx + Math.cos(a) * rr, baseY + 0.04, cz + Math.sin(a) * rr * 0.82,
      0, skbRand(i * 7) * 3, 0, 0.085, 0.028, 0.038));
  }
};
// ---- CEROBONG drum: badan drum berlubang + pipa cerobong ----
const skbChimney = (b: SkbBatch, M: SkbMats, cx: number, cz: number, s = 1) => {
  b.add(new THREE.CylinderGeometry(0.34 * s, 0.36 * s, 0.95 * s, 16), M.drum, skbMat4(cx, 0.48 * s, cz, 1, 1, 1));
  for (const ry of [0.22, 0.52, 0.82])
    b.add(new THREE.TorusGeometry(0.355 * s, 0.028 * s, 7, 20), M.drumBand,
      skbEuler4(cx, ry * s, cz, Math.PI / 2, 0, 0, 1, 1, 1));
  // lubang udara gelap di muka drum
  for (let i = 0; i < 8; i++) {
    const a = -0.9 + i * 0.26;
    b.add(new THREE.CylinderGeometry(0.045 * s, 0.045 * s, 0.03, 10), M.hole,
      skbEuler4(cx + Math.sin(a) * 0.345 * s, (0.30 + (i % 2) * 0.22) * s, cz + Math.cos(a) * 0.345 * s,
        Math.PI / 2, a, 0, 1, 1, 1));
  }
  b.add(new THREE.CylinderGeometry(0.15 * s, 0.19 * s, 1.15 * s, 13), M.pipe, skbMat4(cx, 1.48 * s, cz, 1, 1, 1));
  b.add(new THREE.TorusGeometry(0.16 * s, 0.032 * s, 7, 16), M.drumBand,
    skbEuler4(cx, 2.04 * s, cz, Math.PI / 2, 0, 0, 1, 1, 1));
  b.add(new THREE.CylinderGeometry(0.13 * s, 0.13 * s, 0.04, 13), M.hole, skbMat4(cx, 2.05 * s, cz, 1, 1, 1));
};
// Karung media tanam krem gembung berikat tali pita warna.
const skbSack = (b: SkbBatch, M: SkbMats, x: number, z: number, band: THREE.Material, s = 1, open = false, baseY = 0) => {
  b.add(skbOvalGeo, M.sack, skbEuler4(x, baseY + 0.34 * s, z, 0, 0, 0, 0.47 * s, 0.36 * s, 0.38 * s));
  b.add(new THREE.CylinderGeometry(0.22 * s, 0.30 * s, 0.16 * s, 13), M.sack,
    skbMat4(x, baseY + 0.70 * s, z, 1, 1, 1));
  if (open) {
    b.add(new THREE.CylinderGeometry(0.26 * s, 0.26 * s, 0.06 * s, 13), M.char,
      skbMat4(x, baseY + 0.84 * s, z, 1, 1, 1));
    for (let i = 0; i < 10; i++)
      b.add(skbOvalGeo, M.charSpeck, skbEuler4(x + (skbRand(i * 13) - 0.5) * 0.36 * s,
        baseY + 0.88 * s, z + (skbRand(i * 17) - 0.5) * 0.36 * s, 0, skbRand(i * 7) * 3, 0,
        0.08 * s, 0.03 * s, 0.04 * s));
  } else {
    b.add(new THREE.TorusGeometry(0.17 * s, 0.035 * s, 8, 16), band,
      skbEuler4(x, baseY + 0.77 * s, z, Math.PI / 2, 0, 0, 1, 1, 1));
    b.add(skbOvalGeo, M.sack, skbEuler4(x, baseY + 0.86 * s, z, 0, 0, 0.25, 0.13 * s, 0.11 * s, 0.11 * s));
  }
  skbBox(b, band, x, baseY + 0.44 * s, z + 0.345 * s, 0.48 * s, 0.14 * s, 0.03);
};
// Pot terakota tanaman hijau segar (media campur arang terlihat di permukaan).
const skbPot = (b: SkbBatch, M: SkbMats, x: number, z: number, s = 1, seed = 1) => {
  b.add(new THREE.CylinderGeometry(0.34 * s, 0.24 * s, 0.46 * s, 15), M.pot, skbMat4(x, 0.23 * s, z, 1, 1, 1));
  b.add(new THREE.TorusGeometry(0.34 * s, 0.045 * s, 7, 18), M.potRim, skbEuler4(x, 0.46 * s, z, Math.PI / 2, 0, 0, 1, 1, 1));
  b.add(new THREE.CylinderGeometry(0.31 * s, 0.31 * s, 0.05 * s, 15), M.media, skbMat4(x, 0.47 * s, z, 1, 1, 1));
  for (let i = 0; i < 8; i++) // butiran arang di permukaan media
    b.add(skbOvalGeo, M.charSpeck, skbEuler4(x + (skbRand(seed * 13 + i) - 0.5) * 0.44 * s, 0.51 * s,
      z + (skbRand(seed * 17 + i) - 0.5) * 0.44 * s, 0, skbRand(i * 7) * 3, 0, 0.07 * s, 0.026 * s, 0.034 * s));
  for (let i = 0; i < 7; i++) { // daun segar menjuntai
    const a = (i / 7) * Math.PI * 2 + seed;
    skbBoxSeg(b, M.stem, [x, 0.48 * s, z], [x + Math.cos(a) * 0.30 * s, 0.92 * s, z + Math.sin(a) * 0.26 * s], 0.028 * s);
    b.add(skbOvalGeo, i % 2 ? M.leafLight : M.leaf,
      skbEuler4(x + Math.cos(a) * 0.40 * s, 1.00 * s, z + Math.sin(a) * 0.34 * s,
        0.3 * Math.sin(a), -a, 0.45 * Math.cos(a), 0.24 * s, 0.055 * s, 0.13 * s));
  }
  b.add(skbOvalGeo, M.leafLight, skbEuler4(x, 1.12 * s, z, 0, seed, 0.2, 0.26 * s, 0.07 * s, 0.15 * s));
};
const skbBasket = (b: SkbBatch, M: SkbMats, cx: number, cz: number, s = 1) => {
  b.add(new THREE.CylinderGeometry(0.54 * s, 0.40 * s, 0.52 * s, 16), M.crate, skbMat4(cx, 0.26 * s, cz, 1, 1, 1));
  b.add(new THREE.TorusGeometry(0.54 * s, 0.045 * s, 8, 20), M.woodDark, skbEuler4(cx, 0.52 * s, cz, Math.PI / 2, 0, 0, 1, 1, 1));
  for (let i = 0; i < 3; i++)
    b.add(new THREE.TorusGeometry((0.47 - i * 0.035) * s, 0.022 * s, 7, 18), M.woodDark,
      skbEuler4(cx, (0.16 + i * 0.15) * s, cz, Math.PI / 2, 0, 0, 1, 1, 1));
};
const skbMoneyBasket = (b: SkbBatch, M: SkbMats, cx: number, cz: number) => {
  skbBasket(b, M, cx, cz);
  for (let i = 0; i < 9; i++) {
    const a = i * 0.85, rr = i === 0 ? 0 : 0.27;
    skbBox(b, i % 2 ? M.money : M.moneyAlt, cx + Math.cos(a) * rr, 0.58 + (i % 3) * 0.045,
      cz + Math.sin(a) * rr, 0.46, 0.035, 0.24, a);
  }
  for (let i = 0; i < 6; i++)
    b.add(new THREE.CylinderGeometry(0.085, 0.085, 0.03, 12), M.coin,
      skbMat4(cx + 0.74 + (i % 3) * 0.10, 0.03 + Math.floor(i / 3) * 0.035, cz + 0.18, 1, 1, 1));
};
// Tampah anyaman di kaki kayu (arang/sekam close-up).
const skbTampah = (b: SkbBatch, M: SkbMats, cx: number, cz: number, r = 0.95) => {
  for (const dx of [-r * 0.55, r * 0.55]) for (const dz of [-r * 0.4, r * 0.4])
    skbBox(b, M.woodDark, cx + dx, 0.26, cz + dz, 0.09, 0.52, 0.09);
  b.add(new THREE.CylinderGeometry(r, r * 0.92, 0.07, 22), M.crate, skbMat4(cx, 0.56, cz, 1, 1, 1));
  b.add(new THREE.TorusGeometry(r, 0.04, 8, 26), M.woodDark, skbEuler4(cx, 0.60, cz, Math.PI / 2, 0, 0, 1, 1, 1));
  for (let i = 1; i <= 3; i++)
    b.add(new THREE.TorusGeometry(r * (0.32 * i), 0.016, 6, 24), M.wood,
      skbEuler4(cx, 0.605, cz, Math.PI / 2, 0, 0, 1, 1, 1));
};
const skbTree = (b: SkbBatch, M: SkbMats, x: number, z: number, s: number, seed: number) => {
  b.add(new THREE.CylinderGeometry(0.13 * s, 0.20 * s, 1.9 * s, 9), M.trunk, skbMat4(x, 0.95 * s, z, 1, 1, 1));
  for (let i = 0; i < 5; i++) {
    const a = i * 1.35 + seed;
    b.add(new THREE.SphereGeometry(1, 12, 9), i % 2 ? M.treeLeafLight : M.treeLeaf,
      skbMat4(x + Math.cos(a) * 0.55 * s, (2.25 + (i % 2) * 0.42) * s, z + Math.sin(a) * 0.42 * s,
        0.85 * s, 0.70 * s, 0.75 * s));
  }
};
// Bangunan penggilingan/rumah skala nyata: dinding krem cerah, atap
// pelana PRISMA PADAT terakota (koreksi pengguna 17 Des 16:21 WIB:
// atap lama dua bidang tipis terbaca hilang/kosong dari depan karena
// bubungan searah pandang dan segitiga pelananya tidak berdinding).
// Bubungan kini membujur kiri-kanan, bidang genteng depan terlihat utuh
// menempel lisplang di puncak dinding, gable tertutup prisma padat.
const skbBuilding = (b: SkbBatch, M: SkbMats, cx: number, cz: number, s = 1, door = true) => {
  const W = 4.4 * s, D = 2.4 * s, wallH = 2.6 * s, over = 0.34 * s, roofH = 1.25 * s;
  skbBox(b, M.woodDark, cx, 0.14 * s, cz, W + 0.24 * s, 0.28 * s, D + 0.24 * s); // fondasi
  skbBox(b, M.wall, cx, wallH / 2 + 0.1 * s, cz, W, wallH, D);
  // lisplang kayu keliling menutup sambungan atap-dinding
  skbBox(b, M.woodDark, cx, wallH + 0.06 * s, cz, W + over * 2 + 0.08 * s, 0.18 * s, D + over * 2 + 0.08 * s);
  // prisma segitiga padat: segitiga di bidang kedalaman-tinggi,
  // diekstrusi sepanjang lebar rumah, duduk di puncak dinding
  const tri = new THREE.Shape();
  tri.moveTo(-D / 2 - over, 0); tri.lineTo(D / 2 + over, 0); tri.lineTo(0, roofH); tri.closePath();
  const prismGeo = new THREE.ExtrudeGeometry(tri, { depth: W + over * 2, bevelEnabled: false });
  prismGeo.translate(0, 0, -(W + over * 2) / 2);
  b.add(prismGeo, M.roof, skbEuler4(cx, wallH + 0.12 * s, cz, 0, Math.PI / 2, 0, 1, 1, 1));
  // alur genteng bidang depan: garis mendatar + alur turun lereng
  for (let i = 1; i <= 3; i++) {
    const u = i / 4, gy = wallH + 0.12 * s + roofH * u, gz = cz + (D / 2 + over) * (1 - u) + 0.02 * s;
    skbBoxSeg(b, M.roofDark, [cx - W / 2 - over, gy, gz], [cx + W / 2 + over, gy, gz], 0.035 * s);
  }
  for (let i = -4; i <= 4; i++) {
    const gx = cx + i * (W / 9);
    skbBoxSeg(b, M.roofDark, [gx, wallH + 0.14 * s, cz + D / 2 + over + 0.02 * s],
      [gx, wallH + 0.12 * s + roofH - 0.04 * s, cz + 0.03 * s], 0.028 * s);
  }
  // bubungan bulat sepanjang puncak
  b.add(new THREE.CylinderGeometry(0.13 * s, 0.13 * s, W + over * 2 + 0.06 * s, 10), M.roofDark,
    skbEuler4(cx, wallH + 0.12 * s + roofH + 0.02 * s, cz, 0, 0, Math.PI / 2, 1, 1, 1));
  const fz = cz + D / 2;
  if (door) {
    skbBox(b, M.woodDark, cx - 1.35 * s, 1.06 * s, fz + 0.03 * s, 0.98 * s, 2.06 * s, 0.07);
    skbBox(b, M.door, cx - 1.35 * s, 1.02 * s, fz + 0.07 * s, 0.84 * s, 1.94 * s, 0.07);
    b.add(skbOvalGeo, M.coin, skbMat4(cx - 1.05 * s, 1.02 * s, fz + 0.13 * s, 0.055 * s, 0.055 * s, 0.055 * s));
  }
  for (const dx of [0.15, 1.45]) {
    skbBox(b, M.woodDark, cx + dx * s, 1.62 * s, fz + 0.03 * s, 0.92 * s, 1.12 * s, 0.07);
    skbBox(b, M.window, cx + dx * s, 1.62 * s, fz + 0.07 * s, 0.78 * s, 0.98 * s, 0.07);
    skbBox(b, M.woodDark, cx + dx * s, 1.62 * s, fz + 0.12 * s, 0.06 * s, 0.98 * s, 0.04);
    skbBox(b, M.woodDark, cx + dx * s, 1.62 * s, fz + 0.12 * s, 0.78 * s, 0.06 * s, 0.04);
  }
};
// Gerobak kayu roda dua untuk angkut karung.
const skbCart = (b: SkbBatch, M: SkbMats, cx: number, cz: number, yaw = 0) => {
  const cos = Math.cos(yaw), sin = Math.sin(yaw);
  const at = (dx: number, dy: number, dz: number): SkbV3 =>
    [cx + dx * cos + dz * sin, dy, cz - dx * sin + dz * cos];
  let p = at(0, 0.72, 0);
  skbBox(b, M.wood, p[0], p[1], p[2], 1.9, 0.10, 1.05, yaw);
  for (const dz of [-0.52, 0.52]) { p = at(0, 0.92, dz); skbBox(b, M.woodDark, p[0], p[1], p[2], 1.9, 0.34, 0.06, yaw); }
  for (const dx of [-0.95, 0.95]) { p = at(dx, 0.92, 0); skbBox(b, M.woodDark, p[0], p[1], p[2], 0.06, 0.34, 1.05, yaw); }
  for (const dz of [-0.58, 0.58]) {
    p = at(-0.25, 0.42, dz);
    b.add(new THREE.TorusGeometry(0.42, 0.055, 8, 20), M.woodDark, skbEuler4(p[0], p[1], p[2], 0, yaw, 0, 1, 1, 1));
    b.add(new THREE.CylinderGeometry(0.10, 0.10, 0.09, 11), M.metalDark,
      skbEuler4(p[0], p[1], p[2], Math.PI / 2, yaw, 0, 1, 1, 1));
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 4;
      skbBoxSeg(b, M.woodDark, [p[0] - Math.cos(a) * 0.38 * cos, p[1] - Math.sin(a) * 0.38, p[2] + Math.cos(a) * 0.38 * sin],
        [p[0] + Math.cos(a) * 0.38 * cos, p[1] + Math.sin(a) * 0.38, p[2] - Math.cos(a) * 0.38 * sin], 0.045);
    }
  }
  for (const dz of [-0.34, 0.34]) { // gagang dorong + kaki depan
    skbBoxSeg(b, M.woodDark, at(0.85, 0.72, dz), at(1.65, 1.02, dz), 0.055);
    skbBoxSeg(b, M.woodDark, at(0.80, 0.70, dz), at(0.88, 0.02, dz), 0.055);
  }
};
const skbBucket = (b: SkbBatch, M: SkbMats, x: number, z: number, mat: THREE.Material, s = 1, baseY = 0) => {
  b.add(new THREE.CylinderGeometry(0.30 * s, 0.23 * s, 0.44 * s, 14), mat, skbMat4(x, baseY + 0.22 * s, z, 1, 1, 1));
  b.add(new THREE.TorusGeometry(0.30 * s, 0.030 * s, 7, 18), M.metalDark,
    skbEuler4(x, baseY + 0.44 * s, z, Math.PI / 2, 0, 0, 1, 1, 1));
  b.add(new THREE.CylinderGeometry(0.27 * s, 0.27 * s, 0.04 * s, 14), M.water, skbMat4(x, baseY + 0.42 * s, z, 1, 1, 1));
  b.add(new THREE.TorusGeometry(0.27 * s, 0.022 * s, 6, 16, Math.PI), M.metalDark,
    skbEuler4(x, baseY + 0.46 * s, z, 0, 0.4, 0, 1, 1, 1));
};

const skbInit = (w: World) => {
  const st = SBK.st = CT.stage(w, { light: "day" });
  // PALET CERAH MENARIK: saturasi hidup tapi hue alami, emissive cukup
  // terang supaya tidak gelap, tidak neon menyala.
  const M: SkbMats = {
    grass: CT.mat("skb-grass", { color: "#6fbc57", emissive: "#3c662e" }),
    grassDark: CT.mat("skb-grass-dark", { color: "#57a344", emissive: "#2f5724" }),
    yard: CT.mat("skb-yard-mat", { color: "#f2d9ae", emissive: "#7a5c34", map: skbYardTex() }),
    path: CT.mat("skb-path", { color: "#e6c795", emissive: "#7a5c34" }),
    husk: CT.mat("skb-husk-mat", { color: "#ffd98a", emissive: "#8a5f16", map: skbHuskTex() }),
    huskSpeck: CT.mat("skb-husk-speck", { color: "#f0b84a", emissive: "#7a5514" }),
    huskPale: CT.mat("skb-husk-pale", { color: "#f2cd7e", emissive: "#7a5c22" }),
    char: CT.mat("skb-char-mat", { color: "#8a7460", emissive: "#241a12", map: skbCharTex() }),
    charSpeck: CT.mat("skb-char-speck", { color: "#3a2f26", emissive: "#140f0a" }),
    ash: CT.mat("skb-ash", { color: "#e8e2d4", emissive: "#8d8574" }),
    ashSpeck: CT.mat("skb-ash-speck", { color: "#cfc6b2", emissive: "#6e6654" }),
    drum: CT.mat("skb-drum", { color: "#5b93b8", emissive: "#2c4a5e" }),
    drumBand: CT.mat("skb-drum-band", { color: "#3f6d8c", emissive: "#1e3646" }),
    pipe: CT.mat("skb-pipe", { color: "#9aa4ac", emissive: "#4c545a" }),
    hole: CT.mat("skb-hole", { color: "#26221e", emissive: "#0c0a08" }),
    wood: CT.mat("skb-wood-mat", { color: "#e8c491", emissive: "#6e4e26", map: skbWoodTex() }),
    woodDark: CT.mat("skb-wood-dark", { color: "#b07f4a", emissive: "#54381a", map: skbWoodTex() }),
    crate: CT.mat("skb-crate", { color: "#dcb47e", emissive: "#6e4e26", map: skbWoodTex() }),
    sack: CT.mat("skb-sack", { color: "#f0e2c2", emissive: "#7a6844" }),
    sackBandTeal: CT.mat("skb-sack-band-teal", { color: "#2e9e8f", emissive: "#16544c" }),
    sackBandRed: CT.mat("skb-sack-band-red", { color: "#d95f4a", emissive: "#6e2c1e" }),
    sackBandBlue: CT.mat("skb-sack-band-blue", { color: "#4a86c8", emissive: "#24466e" }),
    pot: CT.mat("skb-pot", { color: "#d97a52", emissive: "#6e3a24" }),
    potRim: CT.mat("skb-pot-rim", { color: "#c4633e", emissive: "#5e2e1a" }),
    media: CT.mat("skb-media", { color: "#6e5136", emissive: "#332416" }),
    leaf: CT.mat("skb-leaf", { color: "#4fae4a", emissive: "#256622" }),
    leafLight: CT.mat("skb-leaf-light", { color: "#74c95e", emissive: "#38702e" }),
    stem: CT.mat("skb-stem", { color: "#5da24e", emissive: "#2c5424" }),
    wall: CT.mat("skb-wall", { color: "#fdf0d2", emissive: "#8d7a52" }),
    roof: CT.mat("skb-roof", { color: "#e07a4e", emissive: "#7a3c20" }),
    roofDark: CT.mat("skb-roof-dark", { color: "#c25f3a", emissive: "#5e2c16" }),
    door: CT.mat("skb-door", { color: "#8a5a34", emissive: "#422a14", map: skbWoodTex() }),
    window: CT.mat("skb-window", { color: "#a8dcf2", emissive: "#4c7a8c" }),
    money: CT.mat("skb-money", "#4da35e"), moneyAlt: CT.mat("skb-money-alt", "#e8c46a"),
    coin: CT.mat("skb-coin", { color: "#f2c84e", emissive: "#7a5c14" }),
    metal: CT.mat("skb-metal", { color: "#d4dde2", emissive: "#6e7a80" }),
    metalDark: CT.mat("skb-metal-dark", { color: "#6e7a80", emissive: "#343c40" }),
    bucketBlue: CT.mat("skb-bucket-blue", { color: "#4a9ed9", emissive: "#24547a" }),
    bucketRed: CT.mat("skb-bucket-red", { color: "#e05f4a", emissive: "#6e2a1c" }),
    water: CT.mat("skb-water", { color: "#8fd4f2", emissive: "#3c708c" }),
    caping: CT.mat("skb-caping", "#e3c98a"),
    tear: CT.mat("skb-tear", { color: "#8fd4f2", emissive: "#3c708c" }),
    cloud: CT.mat("skb-cloud", { color: "#ffffff", emissive: "#a8b4ba" }),
    sun: CT.mat("skb-sun", "#ffd94e"),
    hill: CT.mat("skb-hill", { color: "#69b455", emissive: "#38662c" }),
    hillFar: CT.mat("skb-hill-far", { color: "#8cc873", emissive: "#4c7a3c" }),
    treeLeaf: CT.mat("skb-tree-leaf", { color: "#57a844", emissive: "#2c5c22" }),
    treeLeafLight: CT.mat("skb-tree-leaf-light", { color: "#7cc65e", emissive: "#3c6e2e" }),
    trunk: CT.mat("skb-trunk", { color: "#c49a68", emissive: "#54381a", map: skbWoodTex() }),
    flowerPink: CT.mat("skb-flower-pink", { color: "#f28bb4", emissive: "#7a3c56" }),
    flowerYellow: CT.mat("skb-flower-yellow", { color: "#ffd94e", emissive: "#7a6414" }),
    bird: CT.mat("skb-bird", { color: "#5b93b8", emissive: "#2c4a5e" }),
    butterfly: CT.mat("skb-butterfly", { color: "#f2994a", emissive: "#7a4a1c" }),
    flag: CT.mat("skb-flag", { color: "#e05f4a", emissive: "#6e2a1c" }),
  };
  const b = CT.batch();
  // ---- TANAH cerah, jalan depan, bukit hijau segar + pohon latar ----
  const ground = new THREE.Mesh(new THREE.BoxGeometry(150, 0.5, 48), M.grass);
  ground.position.set(21, -0.27, -6); ground.receiveShadow = true; st.add(ground);
  const road = new THREE.Mesh(new THREE.BoxGeometry(150, 0.07, 2.1), M.path);
  road.position.set(21, 0.015, 5.6); road.receiveShadow = true; st.add(road);
  for (const [hx, hz, hs, hm] of [[-34, -19, 13, M.hillFar], [-8, -21, 16, M.hill], [20, -20, 15, M.hillFar], [48, -21, 16, M.hill], [76, -19, 13, M.hillFar]] as [number, number, number, THREE.Material][])
    b.add(new THREE.SphereGeometry(1, 18, 12), hm, skbMat4(hx, -1.4, hz, hs, hs * 0.32, hs * 0.5));
  for (let i = 0; i < 15; i++) {
    skbTree(b, M, skbX(i) - 3.3, -6.6 - (i % 3), 1.10 + (i % 4) * 0.15, i * 1.7);
    skbTree(b, M, skbX(i) + 3.4, -7.6 - ((i + 1) % 3), 0.95 + (i % 3) * 0.17, i * 2.3);
    // latar belakang tidak kosong: siluet rumah warga beratap pelana
    // utuh + barisan pepohonan di belakang tiap set
    skbBuilding(b, M, skbX(i) - 5.1, -10.6, 0.60, false);
    skbBuilding(b, M, skbX(i) + 5.2, -11.2, 0.52, false);
    skbTree(b, M, skbX(i) - 1.7, -9.4, 1.35, i * 3.1);
    skbTree(b, M, skbX(i) + 1.9, -10.0, 1.25, i * 4.3);
    // halaman tanah hangat terang tiap set
    skbBox(b, M.yard, skbX(i), 0.045, 0.2, 6.5, 0.09, 5.9);
    for (let k = 0; k < 6; k++) {
      const gx = skbX(i) - 2.9 + skbRand(i * 31 + k) * 5.8, gz = 3.45 + skbRand(i * 17 + k) * 0.6;
      b.add(skbOvalGeo, k % 2 ? M.grassDark : M.treeLeafLight, skbMat4(gx, 0.07, gz, 0.15, 0.075, 0.12));
      if (k % 3 === 0) b.add(new THREE.SphereGeometry(0.05, 8, 7), k % 2 ? M.flowerPink : M.flowerYellow, skbMat4(gx + 0.08, 0.20, gz, 1, 1, 1));
    }
  }
  const sackRow = (cx: number, z: number, n: number, band: THREE.Material, s = 1) => {
    for (let i = 0; i < n; i++)
      skbSack(b, M, cx + (i - (n - 1) / 2) * 0.92 * s, z + (i % 2) * 0.18, band, s);
  };

  // ===== 1 HOOK: gundukan hitam + sekam keemasan + cerobong berasap =====
  {
    const cx = skbX(0);
    skbBuilding(b, M, cx - 1.6, -4.6, 1.05);
    skbPile(b, M, cx - 1.55, -0.7, 1.55, 1.25, M.husk, M.huskSpeck, 3);
    skbPile(b, M, cx + 0.75, -0.55, 1.65, 1.35, M.char, M.charSpeck, 5);
    skbChimney(b, M, cx + 0.75, -0.55, 1.0);
    skbBucket(b, M, cx + 2.15, 1.55, M.bucketBlue, 1.05);
    skbSack(b, M, cx - 2.7, 1.9, M.sackBandTeal, 0.95);
    skbPot(b, M, cx + 2.85, 0.6, 0.95, 7);
  }
  // ===== 2 ATURAN KAMPUNG: abu ringan tertiup angin =====
  {
    const cx = skbX(1);
    skbPile(b, M, cx - 0.4, -0.6, 1.7, 0.95, M.ash, M.ashSpeck, 11);
    skbPile(b, M, cx - 2.45, 0.9, 0.95, 0.75, M.husk, M.huskSpeck, 12);
    skbSack(b, M, cx + 2.65, 1.9, M.sackBandRed, 0.9);
    skbBucket(b, M, cx + 1.9, 2.2, M.bucketRed, 0.9);
  }
  // ===== 3 TUDUHAN: Tetangga "sampah kok dijaga" =====
  {
    const cx = skbX(2);
    skbPile(b, M, cx + 0.55, -0.7, 1.75, 1.4, M.char, M.charSpeck, 21);
    skbChimney(b, M, cx + 0.55, -0.7, 1.0);
    skbPile(b, M, cx - 2.35, 0.75, 1.05, 0.85, M.husk, M.huskSpeck, 22);
    skbBucket(b, M, cx + 2.35, 1.6, M.bucketBlue, 1.0);
    skbSack(b, M, cx - 2.75, 2.15, M.sackBandTeal, 0.9);
  }
  // ===== 4 PEMBELI: karung diangkut gerobak + pot =====
  {
    const cx = skbX(3);
    skbBuilding(b, M, cx + 1.9, -4.7, 1.0);
    skbCart(b, M, cx - 0.55, 0.55, -0.12);
    skbSack(b, M, cx - 1.15, 0.45, M.sackBandTeal, 0.92, false, 0.78);
    skbSack(b, M, cx - 0.15, 0.62, M.sackBandRed, 0.92, false, 0.78);
    skbSack(b, M, cx - 0.65, 0.5, M.sackBandBlue, 0.88, false, 1.32);
    sackRow(cx - 2.15, 2.05, 3, M.sackBandTeal, 0.9);
    skbPot(b, M, cx + 2.35, 1.35, 1.05, 31);
    skbPot(b, M, cx + 3.0, 0.35, 0.9, 32);
  }
  // ===== 5 REVEAL: arang utuh di tampah vs sekam keemasan =====
  {
    const cx = skbX(4);
    skbTampah(b, M, cx - 0.55, 0.75, 1.05);
    skbPile(b, M, cx - 0.55, 0.75, 0.88, 0.55, M.char, M.charSpeck, 41, 0.60);
    skbTampah(b, M, cx + 1.55, 1.15, 0.8);
    skbPile(b, M, cx + 1.55, 1.15, 0.66, 0.45, M.husk, M.huskSpeck, 42, 0.60);
    skbPile(b, M, cx - 2.35, -1.1, 1.25, 1.0, M.husk, M.huskSpeck, 43);
    skbPot(b, M, cx + 2.8, -0.5, 1.0, 44);
  }
  // ===== 6 CEROBONG: sekam mengelilingi cerobong, api merambat =====
  {
    const cx = skbX(5);
    skbPile(b, M, cx - 0.25, -0.55, 2.05, 1.45, M.husk, M.huskSpeck, 51);
    skbPile(b, M, cx - 0.25, -0.55, 1.05, 1.05, M.char, M.charSpeck, 52, 0.42);
    skbChimney(b, M, cx - 0.25, -0.55, 1.12);
    skbSack(b, M, cx + 2.55, 1.55, M.sackBandBlue, 0.95, true);
    skbBucket(b, M, cx - 2.6, 1.8, M.bucketBlue, 0.95);
    // sekop bersandar gundukan
    skbBoxSeg(b, M.woodDark, [cx + 1.55, 0.05, 1.35], [cx + 1.15, 1.15, 0.95], 0.05);
    skbBox(b, M.metal, cx + 1.62, 0.10, 1.42, 0.34, 0.06, 0.42, 0.4);
  }
  // ===== 7 ARANG UTUH: close-up tampah arang berpori =====
  {
    const cx = skbX(6);
    skbTampah(b, M, cx - 0.35, 0.65, 1.2);
    skbPile(b, M, cx - 0.35, 0.65, 1.0, 0.62, M.char, M.charSpeck, 61, 0.60);
    // butiran arang hero besar terbaca satu-satu di depan tampah
    for (let i = 0; i < 7; i++)
      b.add(skbOvalGeo, M.charSpeck, skbEuler4(cx - 1.25 + i * 0.34, 0.16, 2.05 + (i % 2) * 0.16,
        0, skbRand(i * 7) * 3, 0, 0.17, 0.065, 0.085));
    skbSack(b, M, cx + 2.15, 1.35, M.sackBandTeal, 1.05, true);
    skbPile(b, M, cx - 2.5, -1.15, 1.15, 0.9, M.husk, M.huskSpeck, 62);
  }
  // ===== 8 SIRAM: penghentian dengan air + uap =====
  {
    const cx = skbX(7);
    skbPile(b, M, cx - 0.55, -0.5, 1.85, 1.4, M.char, M.charSpeck, 71);
    skbChimney(b, M, cx - 0.55, -0.5, 1.05);
    skbBucket(b, M, cx + 1.95, 1.75, M.bucketBlue, 1.1);
    skbBucket(b, M, cx + 2.75, 1.15, M.bucketRed, 0.95);
    // genangan air siraman di kaki gundukan
    for (const [px, pz, pr] of [[-1.7, 1.15, 0.62], [0.15, 1.45, 0.8], [1.35, 1.0, 0.5]] as [number, number, number][])
      b.add(skbOvalGeo, M.water, skbEuler4(cx + px, 0.12, pz, 0, 0, 0, pr, 0.035, pr * 0.55));
  }
  // ===== 9 POT: media campur arang, tanaman segar =====
  {
    const cx = skbX(8);
    skbPot(b, M, cx - 1.85, 0.55, 1.25, 81);
    skbPot(b, M, cx - 0.45, 1.15, 1.1, 82);
    skbPot(b, M, cx + 0.85, 0.45, 1.2, 83);
    skbPot(b, M, cx + 2.15, 1.25, 0.95, 84);
    skbSack(b, M, cx - 2.75, 1.95, M.sackBandTeal, 1.05, true);
    skbPile(b, M, cx + 2.65, -1.25, 1.05, 0.8, M.char, M.charSpeck, 85);
    // tanah pot becek pembanding kecil di tepi (genangan di pot tanpa arang)
    b.add(skbOvalGeo, M.water, skbEuler4(cx + 1.65, 0.12, 2.25, 0, 0, 0, 0.55, 0.035, 0.32));
  }
  // ===== 10 AMAN: lahan jauh rumah, bendera angin, pagar =====
  {
    const cx = skbX(9);
    skbBuilding(b, M, cx + 2.55, -5.3, 0.72); // rumah jauh di latar
    skbPile(b, M, cx - 0.85, -0.45, 1.7, 1.3, M.char, M.charSpeck, 91);
    skbChimney(b, M, cx - 0.85, -0.45, 1.0);
    // pagar pembatas lahan aman
    for (let i = 0; i < 7; i++)
      skbBox(b, M.woodDark, cx - 2.7 + i * 0.9, 0.42, 2.55, 0.09, 0.84, 0.09);
    skbBox(b, M.wood, cx, 0.68, 2.55, 5.6, 0.08, 0.06);
    skbBox(b, M.wood, cx, 0.36, 2.55, 5.6, 0.08, 0.06);
    // tiang bendera penanda angin (bendera animasi di frame)
    skbBoxSeg(b, M.woodDark, [cx + 1.75, 0, 1.55], [cx + 1.75, 2.5, 1.55], 0.045);
    skbBucket(b, M, cx + 1.15, 1.85, M.bucketBlue, 1.0);
    skbBucket(b, M, cx + 2.35, 2.0, M.bucketRed, 0.9);
  }
  // ===== 11 DUA PULUH KARUNG: barisan karung media tanam =====
  {
    const cx = skbX(10);
    sackRow(cx - 0.55, -1.55, 5, M.sackBandTeal, 0.95);
    sackRow(cx - 0.55, -0.45, 5, M.sackBandBlue, 0.95);
    sackRow(cx - 0.55, 0.65, 5, M.sackBandRed, 0.95);
    sackRow(cx - 0.55, 1.75, 4, M.sackBandTeal, 0.9);
    skbPile(b, M, cx + 2.75, -1.5, 0.95, 0.75, M.char, M.charSpeck, 101);
  }
  // ===== 12 PAYOFF: timbangan karung + keranjang uang =====
  {
    const cx = skbX(11);
    skbBox(b, M.woodDark, cx - 1.55, 1.15, 0.55, 0.12, 2.3, 0.12);
    skbBox(b, M.woodDark, cx - 1.55, 0.06, 0.55, 0.85, 0.12, 0.85);
    skbSack(b, M, cx - 2.45, 1.55, M.sackBandTeal, 1.05, true);
    skbMoneyBasket(b, M, cx + 0.85, 1.65);
    sackRow(cx + 1.35, -0.75, 3, M.sackBandBlue, 0.92);
    skbPot(b, M, cx + 2.8, 0.75, 0.95, 111);
  }
  // ===== 13 TRANSPORT JUJUR: gerobak + pot sendiri =====
  {
    const cx = skbX(12);
    skbCart(b, M, cx - 0.75, 0.45, 0.10);
    skbSack(b, M, cx - 1.3, 0.4, M.sackBandRed, 0.92, false, 0.78);
    skbSack(b, M, cx - 0.35, 0.55, M.sackBandTeal, 0.92, false, 0.78);
    skbPot(b, M, cx + 2.35, 1.5, 1.05, 121);
    skbPot(b, M, cx + 3.0, 0.55, 0.9, 122);
    skbSack(b, M, cx - 2.8, 2.0, M.sackBandBlue, 0.9, true);
  }
  // ===== 14 TWIST: bakar terbuka tanpa cerobong, api besar =====
  {
    const cx = skbX(13);
    skbPile(b, M, cx - 0.35, -0.55, 2.0, 1.35, M.husk, M.huskSpeck, 131);
    skbPile(b, M, cx - 0.35, -0.55, 1.25, 0.95, M.char, M.charSpeck, 132, 0.38);
    skbSack(b, M, cx + 2.6, 1.7, M.sackBandRed, 0.9);
    skbBucket(b, M, cx - 2.7, 1.9, M.bucketRed, 0.9);
  }
  // ===== 15 ABU PUTIH + MENANGIS + PENUTUP =====
  {
    const cx = skbX(14);
    skbPile(b, M, cx - 1.75, -0.35, 1.45, 0.8, M.ash, M.ashSpeck, 141);
    // karung kosong lemas Tetangga
    b.add(skbOvalGeo, M.sack, skbEuler4(cx - 2.75, 0.16, 1.95, 0, 0.4, 0.15, 0.52, 0.17, 0.40));
    skbBox(b, M.sackBandRed, cx - 2.75, 0.30, 2.28, 0.55, 0.10, 0.03);
    // sisi Darto: karung arang + pot segar (perbandingan bagus)
    sackRow(cx + 2.15, 0.15, 2, M.sackBandTeal, 0.95);
    skbPot(b, M, cx + 2.95, 1.55, 1.0, 142);
    skbPile(b, M, cx + 1.35, -1.45, 1.05, 0.85, M.char, M.charSpeck, 143);
  }
  CT.build(b, st);
  // ---- ASAP tipis naik (grup dipindah per scene, puffs berputar naik) ----
  const smokeMat = new THREE.MeshBasicMaterial({ color: "#f4f6f8", transparent: true, opacity: 0.42, depthWrite: false });
  const smoke = new THREE.Group(); st.add(smoke); SBK.smoke = smoke;
  for (let i = 0; i < 9; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), smokeMat);
    puff.layers.set(CT.NOINK); smoke.add(puff);
  }
  // uap siraman lebih putih pekat di atas gundukan panel siram
  const steamMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55, depthWrite: false });
  const steam = new THREE.Group(); st.add(steam); SBK.steam = steam;
  for (let i = 0; i < 7; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), steamMat);
    puff.layers.set(CT.NOINK); steam.add(puff);
  }
  // ---- API berlapis: lidah organik melengkung menjilat, bukan segitiga ----
  // Siluet tiap lidah digambar Bezier asimetris (pangkal lebar membulat,
  // badan menyempit, ujung melengkung searah jilatan), ditumpuk 4 lapis
  // warna dari merah-oranye luar sampai krem inti, flicker per lidah.
  const flame = new THREE.Group(); st.add(flame); SBK.flame = flame;
  const skbFlameGeo = (w: number, h: number, lean: number) => {
    const s = new THREE.Shape();
    s.moveTo(-w, 0);
    // sisi kiri naik membulat lalu menyapu ke ujung yang melengkung
    s.bezierCurveTo(-w * 1.08, h * 0.30, -w * 0.55, h * 0.55, lean - w * 0.10, h * 0.82);
    s.quadraticCurveTo(lean + w * 0.02, h * 0.94, lean, h);
    // sisi kanan turun dengan lekuk S (cekung di tengah, cembung pangkal)
    s.bezierCurveTo(lean + w * 0.28, h * 0.80, w * 0.42, h * 0.62, w * 0.72, h * 0.42);
    s.bezierCurveTo(w * 1.02, h * 0.22, w * 0.96, h * 0.07, w * 0.78, 0);
    s.quadraticCurveTo(0, -h * 0.05, -w, 0);
    return new THREE.ShapeGeometry(s, 20);
  };
  const flameLayers: [string, number, number][] = [
    ["#e85d1f", 1.00, 1.0], ["#f28c28", 0.80, 1.0],
    ["#f7b733", 0.56, 0.98], ["#ffe08a", 0.24, 1.0],
  ];
  // [x, tinggi, lebar, arah jilat, z] — tinggi/arah tak beraturan organik
  const flameTongues: [number, number, number, number, number][] = [
    [-0.62, 0.52, 0.17, -0.16, -0.10], [-0.42, 0.78, 0.20, -0.10, 0.02],
    [-0.20, 0.96, 0.22, 0.06, -0.05], [0.02, 1.08, 0.24, 0.14, 0.05],
    [0.24, 0.88, 0.21, 0.18, -0.03], [0.45, 0.70, 0.19, 0.20, 0.06],
    [0.63, 0.50, 0.16, 0.22, -0.07], [-0.08, 0.66, 0.18, -0.04, 0.14],
    [0.34, 0.58, 0.17, 0.10, 0.15],
  ];
  flameTongues.forEach(([tx, th, tw, lean, tz], ti) => {
    flameLayers.forEach(([col, k, op], li) => {
      const tongue = new THREE.Mesh(skbFlameGeo(tw * 1.38 * k, th * 0.88 * (0.72 + 0.28 * k), lean * k),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op,
          side: THREE.DoubleSide, depthWrite: true }));
      tongue.position.set(tx, 0.015 * li, tz + li * 0.012);
      tongue.rotation.y = (ti % 3 - 1) * 0.16;
      tongue.renderOrder = 20 + li;
      tongue.name = "flame-tongue";
      tongue.userData = { phase: ti * 1.37 + li * 0.4, baseRotY: tongue.rotation.y };
      tongue.layers.set(CT.NOINK); flame.add(tongue);
    });
  });
  // pijar pangkal berlapis + bara menyala
  [["#e85d1f", 0.78, 0.16], ["#f7b733", 0.55, 0.11], ["#fde9a8", 0.34, 0.07]]
    .forEach(([col, sx, sy], i) => {
      const glow = new THREE.Mesh(skbOvalGeo,
        new THREE.MeshBasicMaterial({ color: col as string, transparent: true, opacity: 0.85, depthWrite: false }));
      glow.scale.set(sx as number, sy as number, 0.20);
      glow.position.set(0, 0.03 + i * 0.015, 0.10 + i * 0.02);
      glow.renderOrder = 18 + i; glow.layers.set(CT.NOINK); flame.add(glow);
    });
  for (let i = 0; i < 8; i++) {
    const ember = new THREE.Mesh(skbOvalGeo,
      new THREE.MeshBasicMaterial({ color: i % 2 ? "#f26722" : "#f7b733" }));
    ember.scale.set(0.10 + (i % 3) * 0.025, 0.045, 0.07);
    ember.position.set(-0.58 + i * 0.165, 0.045 + (i % 2) * 0.03, 0.20 - (i % 3) * 0.13);
    ember.rotation.y = i * 0.8;
    ember.layers.set(CT.NOINK); flame.add(ember);
  }
  // ---- SIRAMAN air: lengkung parabola + tetes + percikan + genangan ----
  // Koordinat lokal scene siram: dari tangan/ember Darto (kanan) melengkung
  // jatuh ke lereng gundukan, memercik, lalu mengalir ke genangan di kaki.
  const water = new THREE.Group(); st.add(water); SBK.water = water;
  const waterMats = ["#bfeaff", "#8fd4f2", "#6fc3ec"].map((col, i) =>
    new THREE.MeshBasicMaterial({ color: col, transparent: true,
      opacity: 0.82 - i * 0.10, depthWrite: false }));
  const skbArcPt = (u: number, off: number): [number, number, number] => {
    // parabola: awal (1.20,1.42) puncak (0.72,1.94) jatuh (0.10,0.80)
    const x = (1 - u) * (1 - u) * 1.08 + 2 * (1 - u) * u * 0.66 + u * u * 0.10;
    const y = (1 - u) * (1 - u) * 1.16 + 2 * (1 - u) * u * 1.96 + u * u * 0.80;
    return [x + off * (0.25 + u * 0.75), y + off * 0.35, 2.16 - u * 0.78 + off * 1.6];
  };
  // gayung di tangan kiri Darto: sumber siraman terbaca, bibirnya di awal lengkung
  {
    const dipper = new THREE.Group();
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.16, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: "#3f9fd8", side: THREE.DoubleSide }));
    const bowlBase = new THREE.Mesh(new THREE.CircleGeometry(0.12, 14),
      new THREE.MeshBasicMaterial({ color: "#2f7fb0", side: THREE.DoubleSide }));
    bowlBase.rotation.x = Math.PI / 2; bowlBase.position.y = -0.08;
    const dipWater = new THREE.Mesh(new THREE.CircleGeometry(0.155, 14),
      new THREE.MeshBasicMaterial({ color: "#bfeaff", side: THREE.DoubleSide }));
    dipWater.rotation.x = -Math.PI / 2; dipWater.position.y = 0.055;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 7),
      new THREE.MeshBasicMaterial({ color: "#2f7fb0" }));
    handle.position.set(0.21, -0.15, 0); handle.rotation.z = 2.35;
    dipper.add(bowl, bowlBase, dipWater, handle);
    dipper.position.set(1.16, 1.10, 2.20); dipper.rotation.z = 0.55;
    dipper.children.forEach((c) => { c.layers.set(CT.NOINK); c.renderOrder = 26; });
    water.add(dipper);
  }
  // berkas utama: beberapa untaian tabung mengikuti lengkung yang sama
  [-0.055, -0.028, 0, 0.028, 0.055].forEach((off, i) => {
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 14; k++) pts.push(new THREE.Vector3(...skbArcPt(k / 14, off)));
    const stream = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32,
        i === 2 ? 0.038 : 0.024, 7, false), waterMats[i % 3]);
    stream.renderOrder = 24; stream.layers.set(CT.NOINK); water.add(stream);
  });
  // tetes air memanjang searah lengkung (bergerak di frame)
  for (let i = 0; i < 22; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 7), waterMats[i % 3]);
    drop.name = "water-drop";
    drop.userData = { u0: i / 22, off: ((i * 37) % 11 - 5) * 0.016 };
    drop.renderOrder = 25; drop.layers.set(CT.NOINK); water.add(drop);
  }
  // percikan di titik jatuh: tetes kecil memancar + mahkota cipratan
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const splash = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 7), waterMats[i % 3]);
    splash.name = "water-splash";
    splash.userData = { a, r: 0.13 + (i % 4) * 0.055, h: 0.10 + (i % 3) * 0.07 };
    splash.renderOrder = 25; splash.layers.set(CT.NOINK); water.add(splash);
  }
  // aliran turun lereng gundukan menuju genangan
  [-0.16, 0.02, 0.20].forEach((off, i) => {
    const pts = [new THREE.Vector3(0.10 + off * 0.4, 0.80, 1.40 + off),
      new THREE.Vector3(0.13 + off * 0.8, 0.58, 1.47 + off),
      new THREE.Vector3(0.15 + off * 1.1, 0.46, 1.48 + off * 1.1)];
    const run = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.013 - i * 0.002, 7, false),
      waterMats[(i + 1) % 3]);
    run.renderOrder = 23; run.layers.set(CT.NOINK); water.add(run);
  });
  // genangan tak beraturan berlapis + riak cincin + kilau permukaan
  const skbPuddle = (cx: number, cz: number, r: number, seed: number) => {
    const s = new THREE.Shape();
    for (let k = 0; k <= 18; k++) {
      const a = (k / 18) * Math.PI * 2;
      const rr = r * (0.93 + 0.07 * Math.sin(a * 3 + seed) + 0.04 * Math.sin(a * 5 + seed * 2));
      const px = Math.cos(a) * rr, py = Math.sin(a) * rr * 0.52;
      if (k === 0) s.moveTo(px, py); else s.lineTo(px, py);
    }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 6),
      new THREE.MeshBasicMaterial({ color: "#9fdcf6", transparent: true, opacity: 0.72, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(cx, 0.155, cz);
    m.renderOrder = 22; m.layers.set(CT.NOINK); water.add(m);
  };
  skbPuddle(0.16, 1.48, 0.86, 1.7); skbPuddle(-1.68, 1.18, 0.60, 4.1);
  skbPuddle(1.38, 1.02, 0.50, 2.6);
  for (let i = 0; i < 3; i++) {
    const ripple = new THREE.Mesh(new THREE.TorusGeometry(0.20 + i * 0.17, 0.014, 6, 36),
      new THREE.MeshBasicMaterial({ color: "#e6f7ff", transparent: true,
        opacity: 0.75 - i * 0.18, depthWrite: false }));
    ripple.name = "water-ripple"; ripple.userData = { i };
    ripple.rotation.x = Math.PI / 2; ripple.scale.set(1, 0.55, 1);
    ripple.position.set(0.16, 0.165, 1.48);
    ripple.renderOrder = 23; ripple.layers.set(CT.NOINK); water.add(ripple);
  }
  // ---- ABU beterbangan tertiup angin (mesh kecil, bukan THREE.Points) ----
  const ashBits = new THREE.Group(); st.add(ashBits); SBK.ashBits = ashBits;
  for (let i = 0; i < 14; i++) {
    const bit = new THREE.Mesh(skbOvalGeo, M.ashSpeck);
    bit.scale.set(0.085, 0.030, 0.045); bit.layers.set(CT.NOINK); ashBits.add(bit);
  }
  // balok timbangan payoff (animasi miring lalu seimbang)
  {
    const beam = new THREE.Group(); st.add(beam); SBK.scaleBeam = beam;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.07, 0.07), M.woodDark);
    bar.castShadow = true; beam.add(bar);
    for (const sgn of [-1, 1]) {
      for (const dz of [-0.20, 0.20]) {
        const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.78, 6), M.metalDark);
        rope.position.set(sgn * 0.98, -0.39, dz * 0.6); rope.rotation.x = dz > 0 ? 0.30 : -0.30; beam.add(rope);
      }
      const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.30, 0.11, 16), M.metal);
      pan.position.set(sgn * 0.98, -0.82, 0); pan.castShadow = true; beam.add(pan);
    }
    for (let i = 0; i < 6; i++) { // piring kiri arang, kanan uang
      const bit = new THREE.Mesh(skbOvalGeo, M.charSpeck);
      bit.scale.set(0.16, 0.06, 0.08);
      bit.position.set(-0.98 + (skbRand(i * 13) - 0.5) * 0.44, -0.72 + (i % 2) * 0.06, (skbRand(i * 17) - 0.5) * 0.36);
      bit.rotation.y = skbRand(i * 7) * 3; beam.add(bit);
      const bill = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.22), i % 2 ? M.money : M.moneyAlt);
      bill.position.set(0.98 + (skbRand(i * 19) - 0.5) * 0.3, -0.74 + i * 0.035, (skbRand(i * 23) - 0.5) * 0.28);
      bill.rotation.y = skbRand(i * 11) * 1.4; beam.add(bill);
    }
    beam.position.set(skbX(11) - 1.55, 2.42, 0.55); beam.scale.setScalar(1.18);
  }
  // bendera angin panel aman
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.03), M.flag);
  flag.position.set(skbX(9) + 2.08, 2.32, 1.55); flag.castShadow = true; st.add(flag); SBK.flag = flag;
  // caping Darto + air mata Tetangga
  const caping = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.22, 16), M.caping);
  st.add(caping); SBK.caping = caping;
  SBK.tears = [];
  for (let i = 0; i < 6; i++) {
    const tear = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 7), M.tear);
    tear.scale.set(0.8, 1.4, 0.8); tear.layers.set(CT.NOINK); st.add(tear); SBK.tears.push(tear);
  }
  // matahari cerah + awan putih + burung + kupu-kupu (bumbu siang cerah)
  const sun = new THREE.Group(); sun.position.set(-16, 10.5, -16); st.add(sun);
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 12), M.sun));
  for (let i = 0; i < 8; i++) {
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.95, 6), M.sun);
    const a = i * Math.PI / 4;
    ray.position.set(Math.cos(a) * 1.45, Math.sin(a) * 1.45, 0);
    ray.rotation.z = a - Math.PI / 2; sun.add(ray);
  }
  SBK.clouds = [];
  for (let i = 0; i < 6; i++) {
    const cloud = new THREE.Group();
    cloud.position.set(-30 + i * 19, 9.4 + (i % 3) * 0.9, -15 - (i % 2) * 2);
    st.add(cloud); SBK.clouds.push(cloud);
    for (const [dx, dy, r] of [[0, 0, 1.45], [-1.25, -0.22, 1.0], [1.3, -0.16, 1.12]] as [number, number, number][]) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), M.cloud);
      puff.scale.set(r, r * 0.48, r * 0.72); puff.position.set(dx, dy, 0); cloud.add(puff);
    }
  }
  SBK.birds = [];
  for (let i = 0; i < 3; i++) {
    const bird = new THREE.Group(); st.add(bird); SBK.birds.push(bird);
    const bodyB = new THREE.Mesh(skbOvalGeo, M.bird);
    bodyB.scale.set(0.22, 0.13, 0.13); bird.add(bodyB);
    for (const sgn of [-1, 1]) {
      const wing = new THREE.Mesh(skbOvalGeo, M.bird);
      wing.scale.set(0.30, 0.035, 0.14); wing.position.set(0, 0.05, sgn * 0.20); bird.add(wing);
    }
  }
  const bf = new THREE.Group(); st.add(bf); SBK.butterfly = bf;
  for (const sgn of [-1, 1]) {
    const wing = new THREE.Mesh(skbOvalGeo, M.butterfly);
    wing.scale.set(0.13, 0.02, 0.10); wing.position.set(0, 0, sgn * 0.09); bf.add(wing);
  }
  return st;
};

// ---- KAMERA kata pemicu: pose tiba tepat di kata, slide 0,35 ----
// Tiap scene: wide halaman -> slide close-up objek yang disebut narator
// (tiba tepat di kata pemicu VO nyata).
const skbPose = (i: number, dx: number, y: number, z: number, ty: number, fov = 44): SkbCamPose =>
  ({ pos: [skbX(i) + dx, y, z], tgt: [skbX(i) + dx, ty, 0], fov, roll: 0 });
const SBK_POSES: [number, SkbCamPose][] = [
  [0.000, skbPose(0, 0, 3.1, 13.5, 1.55, 46)],        // 1 hook wide gundukan + cerobong
  [2.434, skbPose(0, 0.55, 2.4, 10.6, 1.35)],          // slide gundukan hitam + asap
  [5.781, skbPose(1, 0, 3.0, 13.3, 1.50, 46)],        // 2 abu tertiup wide
  [10.741, skbPose(1, 0.1, 2.3, 10.7, 1.20)],           // slide gundukan abu + angin
  [12.831, skbPose(2, 0, 2.9, 12.7, 1.45, 45)],       // 3 tuduhan wide
  [13.544, skbPose(2, 0.35, 2.2, 10.1, 1.20)],         // slide gundukan dijaga
  [18.301, skbPose(3, 0, 3.1, 13.1, 1.60, 46)],       // 4 pembeli gerobak wide
  [21.815, skbPose(3, -0.55, 2.5, 10.3, 1.45, 43)],    // slide karung di gerobak
  [25.341, skbPose(4, 0, 2.9, 12.5, 1.45, 45)],       // 5 reveal tampah
  [29.154, skbPose(4, -0.4, 2.2, 10.0, 1.10)],          // slide CU arang di tampah
  [30.271, skbPose(5, 0, 3.2, 13.3, 1.65, 46)],       // 6 cerobong wide
  [31.881, skbPose(5, -0.25, 2.5, 10.4, 1.45)],         // slide cerobong + api pangkal
  [36.391, skbPose(6, 0, 3.0, 12.9, 1.50, 46)],       // 7 arang utuh wide
  [41.218, skbPose(6, -0.35, 2.25, 10.1, 1.10)],        // slide CU butiran arang hero
  [42.781, skbPose(7, 0, 3.1, 13.1, 1.55, 46)],       // 8 siram wide
  [45.166, skbPose(7, 0.15, 2.4, 10.5, 1.30)],          // slide siraman + uap
  [49.141, skbPose(8, 0, 3.0, 12.9, 1.50, 46)],       // 9 pot media wide
  [52.991, skbPose(8, -0.35, 2.3, 10.3, 1.15)],         // slide pot + media arang
  [55.121, skbPose(9, 0, 3.1, 13.3, 1.55, 46)],       // 10 lahan aman wide rumah jauh
  [57.787, skbPose(9, 0.35, 2.4, 10.6, 1.30)],          // slide bendera angin + ember
  [61.741, skbPose(10, 0, 3.2, 13.5, 1.60, 46)],      // 11 dua puluh karung wide
  [63.940, skbPose(10, -0.4, 2.5, 10.7, 1.30)],         // slide barisan karung
  [68.211, skbPose(11, 0, 3.0, 12.9, 1.50, 46)],      // 12 payoff timbangan wide
  [70.782, skbPose(11, -0.55, 2.4, 10.3, 1.35)],        // slide timbangan + uang
  [75.171, skbPose(12, 0, 3.0, 13.1, 1.50, 46)],      // 13 transport jujur wide
  [77.300, skbPose(12, -0.45, 2.4, 10.5, 1.30)],        // slide gerobak karung
  [81.671, skbPose(13, 0, 3.1, 13.1, 1.55, 46)],      // 14 twist bakar terbuka wide
  [84.249, skbPose(13, -0.3, 2.45, 10.5, 1.30)],        // slide api besar tanpa cerobong
  [88.351, skbPose(14, 0.1, 2.9, 12.7, 1.45, 46)],     // 15 abu putih menangis penutup
  [97.083, { pos: [skbX(14) + 0.3, 9.4, 12.4], tgt: [skbX(14) + 0.3, 0.5, -0.8], fov: 46, roll: 0 }], // aerial penutup
];
const skbCamAt = (t: number): SkbCamPose => {
  let cur = SBK_POSES[0][1];
  for (let i = 1; i < SBK_POSES.length; i++) {
    const [pt, pose] = SBK_POSES[i];
    if (t >= pt) { cur = pose; continue; }
    if (t >= pt - 0.35) {
      const u = skbSmooth((t - (pt - 0.35)) / 0.35);
      return { pos: skbLerp3(cur.pos, pose.pos, u), tgt: skbLerp3(cur.tgt, pose.tgt, u),
        fov: skbLerp(cur.fov, pose.fov, u), roll: skbLerp(cur.roll, pose.roll, u) };
    }
    break;
  }
  return cur;
};
// Posisi asap/api per scene: [x, y, z, skala]
const SBK_SMOKE_AT: Record<number, [number, number, number, number]> = {
  0: [skbX(0) + 0.75, 2.15, -0.55, 1.0], 2: [skbX(2) + 0.55, 2.15, -0.7, 1.0],
  5: [skbX(5) - 0.25, 2.35, -0.55, 1.15], 9: [skbX(9) - 0.85, 2.15, -0.45, 1.0],
  13: [skbX(13) - 0.35, 1.9, -0.55, 1.12],
};
const SBK_FLAME_AT: Record<number, [number, number, number, number]> = {
  5: [skbX(5) - 0.25, 1.05, 0.55, 0.85], 13: [skbX(13) - 0.35, 1.15, 0.45, 1.62],
};

const skbFrame = (t: number) => {
  const st = SBK.st!;
  const c = skbCamAt(t);
  st.look(c.pos, c.tgt, c.fov, c.roll);
  st.dof(0);
  st.light("day"); // siang biru cerah sepanjang video
  const sceneStarts = [0,5.781,12.831,18.301,25.341,30.271,36.391,42.781,49.141,55.121,61.741,68.211,75.171,81.671,88.351];
    let scene = 0; for (let i = 0; i < sceneStarts.length; i++) if (t >= sceneStarts[i]) scene = i;
  SBK.clouds?.forEach((cl, i) => { cl.position.x += Math.sin(t * 0.05 + i) * 0.002; });
  SBK.birds?.forEach((bird, i) => {
    const bx = -34 + ((t * 1.1 + i * 37) % 118);
    bird.position.set(bx, 6.6 + i * 0.7 + 0.25 * Math.sin(t * 2 + i * 2), -9 - i * 1.6);
    bird.rotation.y = Math.PI / 2;
    bird.children.forEach((wing, k) => { if (k > 0) wing.rotation.x = 0.65 * Math.sin(t * 9 + i * 2); });
  });
  if (SBK.butterfly) {
    const a = t * 0.9;
    SBK.butterfly.position.set(skbX(scene) + Math.cos(a) * 2.3, 1.15 + 0.35 * Math.sin(t * 2.3), 3.2 + Math.sin(a) * 0.5);
    SBK.butterfly.rotation.y = -a;
    SBK.butterfly.children.forEach((wing, k) => { wing.rotation.x = (k ? 1 : -1) * 0.7 * Math.abs(Math.sin(t * 14)); });
  }
  if (SBK.smoke) { // asap tipis naik berputar, tidak menutupi subjek
    const at = SBK_SMOKE_AT[scene];
    SBK.smoke.visible = !!at;
    if (at) {
      SBK.smoke.position.set(at[0], at[1], at[2]);
      SBK.smoke.children.forEach((puff, i) => {
        const u = ((t * 0.22 + i / 9) % 1);
        const r = (0.22 + u * 0.55) * at[3];
        puff.position.set(Math.sin(u * 5 + i) * 0.18 + u * 0.55, u * 2.3 * at[3], 0);
        puff.scale.set(r, r * 0.72, r * 0.8);
      });
    }
  }
  if (SBK.steam) { // uap siraman panel 8
    SBK.steam.visible = scene === 7;
    if (scene === 7) {
      SBK.steam.position.set(skbX(7) - 0.55, 1.55, -0.5);
      SBK.steam.children.forEach((puff, i) => {
        const u = ((t * 0.3 + i / 7) % 1);
        const r = 0.30 + u * 0.6;
        puff.position.set(Math.sin(u * 6 + i * 2) * 0.35, u * 1.7, 0);
        puff.scale.set(r, r * 0.7, r * 0.8);
      });
    }
  }
  if (SBK.flame) { // lidah api menjilat: tiap lidah flicker tak seragam
    const at = SBK_FLAME_AT[scene];
    SBK.flame.visible = !!at;
    if (at) {
      SBK.flame.position.set(at[0], at[1], at[2]);
      SBK.flame.scale.set(at[3], at[3], at[3]);
      SBK.flame.rotation.z = 0.03 * Math.sin(t * 5.1);
      SBK.flame.children.forEach((tongue) => {
        if (tongue.name !== "flame-tongue") return;
        const ph = tongue.userData.phase as number;
        tongue.scale.set(1 + 0.07 * Math.sin(t * 9.3 + ph * 2.1),
          1 + 0.16 * Math.sin(t * 11.7 + ph), 1);
        tongue.rotation.z = 0.09 * Math.sin(t * 7.9 + ph * 1.6);
        tongue.rotation.y = (tongue.userData.baseRotY as number)
          + 0.14 * Math.sin(t * 6.3 + ph);
      });
    }
  }
  if (SBK.water) { // siraman melengkung: tetes mengalir, percik, riak
    SBK.water.visible = scene === 7;
    if (scene === 7) {
      SBK.water.position.set(skbX(7), 0, 0);
      SBK.water.rotation.set(0, 0, 0);
      SBK.water.scale.set(1, 1, 1);
      SBK.water.children.forEach((child) => {
        if (child.name === "water-drop") {
          const u = ((child.userData.u0 as number) + t * 0.55) % 1;
          const off = child.userData.off as number;
          const x = (1 - u) * (1 - u) * 1.08 + 2 * (1 - u) * u * 0.66 + u * u * 0.10;
          const y = (1 - u) * (1 - u) * 1.16 + 2 * (1 - u) * u * 1.96 + u * u * 0.80;
          const slope = Math.atan2(
            2 * (1 - u) * (1.96 - 1.16) + 2 * u * (0.80 - 1.96),
            2 * (1 - u) * (0.66 - 1.08) + 2 * u * (0.10 - 0.66));
          child.position.set(x + off * (0.25 + u * 0.75), y + off * 0.35,
            2.16 - u * 0.78 + off * 1.6);
          const stretch = 0.055 + u * 0.075; // tetes memanjang saat jatuh
          child.scale.set(stretch, 0.026, 0.026);
          child.rotation.z = slope;
        } else if (child.name === "water-splash") {
          const a = child.userData.a as number;
          const cyc = (t * 1.9 + a) % 1;
          const r = (child.userData.r as number) * (0.55 + cyc * 0.75);
          child.position.set(0.10 + Math.cos(a) * r,
            0.82 + Math.sin(cyc * Math.PI) * (child.userData.h as number),
            1.40 + Math.sin(a) * r * 0.55);
          const s = 0.030 * (1 - cyc * 0.45);
          child.scale.set(s * 1.7, s, s);
          child.rotation.z = a;
        } else if (child.name === "water-ripple") {
          const i = child.userData.i as number;
          const cyc = (t * 0.7 + i / 3) % 1;
          const s = 0.55 + cyc * 0.85;
          child.scale.set(s, s * 0.55, 1);
        }
      });
    }
  }
  if (SBK.ashBits) { // abu beterbangan searah angin panel abu/twist/penutup
    const on = scene === 1 || scene === 14;
    SBK.ashBits.visible = on;
    if (on) {
      const cx = skbX(scene) + (scene === 1 ? -0.4 : -1.75);
      SBK.ashBits.children.forEach((bit, i) => {
        const u = ((t * 0.35 + i / 14) % 1);
        bit.position.set(cx + u * 3.4, 0.75 + u * 1.15 + 0.18 * Math.sin(t * 3 + i * 2),
          0.35 - u * 0.7 + (i % 3) * 0.22);
        bit.rotation.y = t * 2 + i;
      });
    }
  }
  if (SBK.scaleBeam) {
    SBK.scaleBeam.visible = scene === 11;
    SBK.scaleBeam.rotation.z = 0.07 * Math.sin(t * 2.2) * Math.exp(-(t - SBK_T.payoff) * 0.25);
  }
  if (SBK.flag) { // bendera angin berkibar panel aman
    SBK.flag.visible = scene === 9;
    SBK.flag.rotation.y = 0.35 * Math.sin(t * 6.5);
    SBK.flag.scale.x = 1 + 0.10 * Math.sin(t * 9);
  }
  SBK.tears?.forEach((tear, i) => {
    tear.visible = scene === 14 && t < SBK_T.end - 0.8;
    const u = ((t * 1.4 + i / 6) % 1);
    tear.position.set(skbX(14) - 1.20 + (i % 2 ? 0.17 : -0.17), 1.92 - u * 0.55, 2.85);
  });
  const place = (id: number, who: typeof SBK_DARTO, at: P3, o: SkbFront = {}, hopY = 0) => {
    st.person({
      id, who, at: [at[0], at[1] + hopY, at[2]], scale: o.scale ?? 1,
      walk: o.walk,
      side: { mode: "march", phase: t * 2.3, expr: (o.expr ?? "neutral") as never, stride: 1 },
      front: {
        mode: (o.mode ?? "stand") as never, expr: (o.expr ?? "neutral") as never,
        wave: o.wave, tilt: o.tilt ?? 0, headTilt: o.headTilt ?? 0, look: o.look ?? 0, phase: o.phase ?? 0,
      },
    });
    if (id === 2 && SBK.caping) {
      const sc = o.scale ?? 1;
      SBK.caping.visible = at[0] < 90 && sc > 0.5;
      SBK.caping.position.set(at[0], at[1] + hopY + 1.84 * sc, at[2]);
      SBK.caping.rotation.z = 0.06 + 0.04 * Math.sin(t * 2.1) + (o.tilt ?? 0) * 0.012;
      SBK.caping.scale.setScalar(sc);
    }
  };
  const hide: P3 = [120, -8, -20];
  const X = skbX;
  // ---- DARTO caping baju hijau ----
  if (scene === 0) // hook siap menyiram gundukan hitam
    place(2, SBK_DARTO, [X(0) + 1.85, 0, 2.55], { expr: "smile", wave: skbSweep(t, 6.5, 0.80, 0.16), tilt: 4 * Math.sin(t * 3.4), headTilt: 6, look: -1 });
  else if (scene === 1) place(2, SBK_DARTO, hide, { scale: 0.01 }); // aturan abu
  else if (scene === 2) // dituduh, tetap santai menjaga gundukan
    place(2, SBK_DARTO, [X(2) + 1.95, 0, 2.55], { expr: "smile", wave: 0.66 + 0.12 * Math.sin(t * 3.6), tilt: 3 * Math.sin(t * 3), headTilt: -6, look: -1 });
  else if (scene === 3) // mengangkut karung ke gerobak pembeli
    place(2, SBK_DARTO, [X(3) + 0.80, 0, 2.45], { expr: "smile", wave: skbSweep(t, 6.5, 0.84, 0.14), tilt: 3 * Math.sin(t * 3), headTilt: 6, look: -1 },
      skbHop(t, SBK_T.pembeli + 2.6, SBK_T.pembeli + 3.3, 0.10));
  else if (scene === 4) // reveal menunjuk arang utuh di tampah
    place(2, SBK_DARTO, [X(4) - 1.75, 0, 2.35], { expr: "smile", wave: 0.94 + 0.05 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 3), headTilt: 7, look: 1 });
  else if (scene === 5) // menjaga cerobong, api merambat
    place(2, SBK_DARTO, [X(5) + 1.85, 0, 2.55], { expr: "smile", wave: skbSweep(t, 6, 0.82, 0.16), tilt: 3 * Math.sin(t * 3), headTilt: 7, look: -1 });
  else if (scene === 6) // menunjukkan butiran arang hero
    place(2, SBK_DARTO, [X(6) + 1.15, 0, 2.55], { expr: "smile", wave: skbSweep(t, 6.5, 0.84, 0.14), tilt: 3 * Math.sin(t * 3), headTilt: 8, look: -1 });
  else if (scene === 7) // menyiram penghentian
    place(2, SBK_DARTO, [X(7) + 1.55, 0, 2.35], { expr: "smile", wave: skbSweep(t, 7, 0.78, 0.20), tilt: 6 + 3 * Math.sin(t * 4), headTilt: 8, look: -1 });
  else if (scene === 8) // pot media campur arang
    place(2, SBK_DARTO, [X(8) - 1.60, 0, 2.55], { expr: "smile", wave: skbSweep(t, 6.5, 0.82, 0.16), tilt: 3 * Math.sin(t * 3), headTilt: 7, look: 1 });
  else if (scene === 9) // lahan aman, ember siap, cek bendera angin
    place(2, SBK_DARTO, [X(9) + 0.95, 0, 2.35], { expr: "smile", wave: skbSweep(t, 6, 0.82, 0.16), tilt: 3 * Math.sin(t * 3), headTilt: 8, look: 1 });
  else if (scene === 10) // menghitung dua puluh karung
    place(2, SBK_DARTO, [X(10) + 1.15, 0, 2.55], { expr: "smile", wave: skbSweep(t, 7, 0.86, 0.16), tilt: 3 * Math.sin(t * 3.4), headTilt: 6, look: -1 },
      skbHop(t, SBK_T.karung + 3.4, SBK_T.karung + 4.1, 0.10));
  else if (scene === 11) // payoff timbangan + uang
    place(2, SBK_DARTO, [X(11) + 0.15, 0, 2.55], { expr: "smile", wave: skbSweep(t, 6.5, 0.84, 0.14), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: -1 },
      skbHop(t, SBK_T.payoff + 4.0, SBK_T.payoff + 4.7, 0.10));
  else if (scene === 12) // mendorong gerobak transport jujur
    place(2, SBK_DARTO, [X(12) + 0.35, 0, 2.45], { expr: "smile", wave: skbSweep(t, 7, 0.76, 0.20), tilt: 6 + 3 * Math.sin(t * 4), headTilt: 7, look: -1 });
  else if (scene === 13) place(2, SBK_DARTO, hide, { scale: 0.01 }); // twist Tetangga
  else // penutup melambai di sisi karung arang + pot segar
    place(2, SBK_DARTO, [X(14) + 1.95, 0, 2.55], { expr: "smile", wave: 0.96 + 0.05 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: -1 });
  // ---- AKU deadpan jaket hijau #15803d ----
  if (scene === 0)
    place(1, SBK_AKU, [X(0) - 0.95, 0, 2.75], { expr: "neutral", wave: 0.70 + 0.12 * Math.sin(t * 3.4), headTilt: -6, look: 1 });
  else if (scene === 3)
    place(1, SBK_AKU, [X(3) - 1.80, 0, 2.75], { expr: "neutral", wave: 0.66 + 0.12 * Math.sin(t * 3.4), headTilt: -6, look: 1 });
  else if (scene === 4)
    place(1, SBK_AKU, [X(4) + 0.45, 0, 2.60], { expr: "neutral", wave: 0.58 + 0.14 * Math.sin(t * 3.4), headTilt: -6, look: -1 });
  else if (scene === 11)
    place(1, SBK_AKU, [X(11) + 2.15, 0, 2.65], { expr: "smile_closed", wave: 0.84 + 0.08 * Math.sin(t * 5), headTilt: -4, look: -1 });
  else if (scene === 12)
    place(1, SBK_AKU, [X(12) + 1.10, 0, 2.75], { expr: "neutral", wave: 0.68 + 0.12 * Math.sin(t * 3.4), headTilt: -6, look: -1 });
  else if (scene === 14)
    place(1, SBK_AKU, [X(14) + 0.55, 0, 2.75], { expr: "smile_closed", wave: 0.88 + 0.06 * Math.sin(t * 6), headTilt: -4, look: -1 });
  else place(1, SBK_AKU, hide, { scale: 0.01 });
  // ---- TETANGGA oranye #a84a24 topi #7a2e22 ----
  if (scene === 1) // aturan bakar terbuka sampai abu
    place(3, SBK_TETANGGA, [X(1) - 1.25, 0, 2.55], { expr: "stern", wave: skbSweep(t, 6, 0.80, 0.16), tilt: -4 + 3 * Math.sin(t * 4), headTilt: -6, look: 1 });
  else if (scene === 2) // menuduh sampah kok dijaga
    place(3, SBK_TETANGGA, [X(2) - 0.95, 0, 2.45], { expr: "stern", wave: skbSweep(t, 8, 0.84, 0.14), tilt: 5 + 3 * Math.sin(t * 8), headTilt: 8, look: 1 });
  else if (scene === 13) // meniru bakar terbuka bangga
    place(3, SBK_TETANGGA, [X(13) - 1.35, 0, 2.55], { expr: "smile", wave: skbSweep(t, 6.5, 0.84, 0.14), tilt: 3 * Math.sin(t * 3.4), headTilt: 6, look: 1 });
  else if (scene === 14) // menangis tangan ke mata, abu terbang
    place(3, SBK_TETANGGA, [X(14) - 1.20, 0, 2.65], {
      expr: "pained", wave: 0.94 + 0.04 * Math.sin(t * 13),
      tilt: 5 * Math.sin(t * 9), headTilt: 8, look: 0 },
      skbHop(t, SBK_T.abuPutih + 0.6, SBK_T.abuPutih + 1.3, 0.09));
  else place(3, SBK_TETANGGA, hide, { scale: 0.01 });
};
CT.shots([
  { id: "hook" }, { id: "abu-tertiup" }, { id: "sampah-dijaga" }, { id: "pembeli-karung" },
  { id: "reveal-arang" }, { id: "cerobong" }, { id: "arang-utuh" }, { id: "siram-berhenti" },
  { id: "pot-media" }, { id: "lahan-aman" }, { id: "dua-puluh-karung" }, { id: "payoff-uang" },
  { id: "transport-jujur" }, { id: "twist-terbuka" }, { id: "abu-menangis" },
], skbInit, (t) => { skbFrame(t); });
CT.shots([
  { id: "sb-hook", fn(t: number) { void t; skbFrame(4.34); } },
  { id: "sb-cerobong", fn(t: number) { void t; skbFrame(39.34); } },
  { id: "sb-siram", fn(t: number) { void t; skbFrame(53.34); } },
  { id: "sb-payoff", fn(t: number) { void t; skbFrame(81.34); } },
  { id: "sb-twist", fn(t: number) { void t; skbFrame(95.34); } },
], skbInit, (t, u, shot) => shot.fn(t));
