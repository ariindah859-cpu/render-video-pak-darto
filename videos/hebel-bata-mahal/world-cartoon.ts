// Dunia HEBEL-BATA-MAHAL (tahap STILL, sebelum VO): lahan bangun rumah
// kecil 1 lantai Pak Darto — tumpukan hebel putih besar vs bata merah
// kecil, bouwplank, perancah bambu, gerobak dorong, molen kecil, rumah
// Tetangga sebelah (twist adukan tebal). ATURAN TETAP + koreksi warna
// pengguna 16 Des 16:21 WIB: WARNA ALAMI SEMUA TIDAK NEON — hebel putih
// wajar, bata merah bata alami, tanah cokelat, langit biru lembut siang,
// rumput hijau muted. Slide 0,35 close-up kata pemicu, perbandingan bagus
// dulu baru jelek, karakter ekspresif mulut tertutup, Aku jaket #15803d
// deadpan, Darto caping baju hijau, Tetangga oranye #a84a24 topi #7a2e22,
// tanpa papan payoff/diagram/caption besar/THREE.Points, dof=0.
// BENTUK KERAS: hebel balok putih besar rasio 3:1 (60x20 terbaca) nat
// tipis; bata merah kecil bertumpuk; nat perekat dioles trowel bergerigi;
// perancah bambu bertumpu tanah; tumpukan di atas palet stabil.
type HbCamPose = { pos: P3; tgt: P3; fov: number; roll: number };
type HbMats = { [k: string]: THREE.Material };
type HbV3 = [number, number, number];
const HB: {
  st?: ReturnType<typeof CT.stage>; caping?: THREE.Mesh;
  tears?: THREE.Mesh[]; birds?: THREE.Group[]; clouds?: THREE.Group[];
  butterfly?: THREE.Group; trowel?: THREE.Group; hammer?: THREE.Group;
  heldBlock?: THREE.Group; cart?: THREE.Group; roller?: THREE.Group;
} = {};
const HB_DARTO = { jacket: "#4f6f4a", pants: "#7a5230", boots: "#ffe2c2", hat: "hair", cap: "#8a8a8a", hair: "#8a8a8a", skin: "#ffe2c2" };
const HB_AKU = { jacket: "#15803d", pants: "#1e3a5f", boots: "#ffe2c2", hat: "cap", cap: "#15803d", hair: "#1a1a1a", skin: "#ffe2c2" };
const HB_TETANGGA = { jacket: "#a84a24", pants: "#263238", boots: "#ffe2c2", hat: "cap", cap: "#7a2e22", hair: "#1a1a1a", skin: "#ffe2c2" };
type HbFront = { expr?: string; mode?: string; wave?: number; tilt?: number; headTilt?: number; look?: number; phase?: number; scale?: number; walk?: [number, number] };
const hbClamp01 = (x: number) => Math.min(1, Math.max(0, x));
const hbSmooth = (x: number) => { const u = hbClamp01(x); return u * u * (3 - 2 * u); };
const hbLerp = (a: number, b: number, u: number) => a + (b - a) * u;
const hbLerp3 = (a: P3, b: P3, u: number): P3 => [hbLerp(a[0], b[0], u), hbLerp(a[1], b[1], u), hbLerp(a[2], b[2], u)];
const hbRand = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
const hbSweep = (t: number, freq = 6, base = 0.62, amp = 0.26) => base + amp * Math.sin(t * freq);
const hbHop = (t: number, t0: number, t1: number, h: number) => {
  const u = (t - t0) / (t1 - t0); return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0;
};
const hbMat4 = (x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw),
    new THREE.Vector3(sx, sy, sz));
const hbEuler4 = (x: number, y: number, z: number, ex: number, ey: number, ez: number,
  sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(ex, ey, ez, "YXZ")),
    new THREE.Vector3(sx, sy, sz));
// 15 scene x 7 dtk = 105 dtk perkiraan; panel di 62% scene (+4,34 dtk).
// HB_T dari awal beat VO nyata (98,93 dtk); menangis=beat15+16+17.
const HB_T = { hook: 0, aturan: 5.5, gabus: 11.16, naik: 15.89, reveal: 21.94, banding: 26.7, nat: 33.16, rata: 40.13, merah: 45.68, kedap: 51.93, payoff: 58.33, nota: 63.25, ongkir: 68.88, twist: 76.28, menangis: 82.06, end: 98.93 };
// Pusat set tiap panel di sumbu x (jarak 7, kamera vertikal sempit).
const hbX = (i: number) => -28 + i * 7;
const hbSoilTex = () => CT.paint.ctex("hb-soil", 256, 256, (g, r) => {
  g.fillStyle = "#7d6a52"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) {
    g.fillStyle = `rgba(${96 + r() * 40},${78 + r() * 32},56,${0.14 + r() * 0.28})`;
    g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 4, 0, 7); g.fill();
  }
});
const hbWoodTex = () => CT.paint.ctex("hb-wood", 256, 256, (g, r) => {
  g.fillStyle = "#8a7358"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 46; i++) {
    g.strokeStyle = `rgba(${92 + r() * 34},${72 + r() * 26},50,${0.35 + r() * 0.4})`; g.lineWidth = 1 + r() * 3;
    const y = r() * 256; g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(80, y + (r() - 0.5) * 14, 170, y + (r() - 0.5) * 14, 256, y); g.stroke();
  }
});
const hbHebelTex = () => CT.paint.ctex("hb-hebel", 256, 128, (g, r) => {
  g.fillStyle = "#e9e5db"; g.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 900; i++) { // pori halus bata ringan
    g.fillStyle = `rgba(${196 + r() * 30},${190 + r() * 26},176,${0.18 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * 256, r() * 128, 0.6 + r() * 1.8, 0, 7); g.fill();
  }
});
// Bata merah tanah liat bakar: merah bata hangat bertekstur, variasi antar
// bata dari cokelat kemerahan tua sampai terakota — bukan merah muda/keunguan.
const hbBrickTex = () => CT.paint.ctex("hb-brick", 128, 128, (g, r) => {
  // Palet digeser terakota oranye-cokelat kanal biru rendah: cahaya ambient
  // mesin render keunguan, tanpa geseran ini bata tampil merah muda-ungu.
  g.fillStyle = "#b8642c"; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 46; i++) { // bercak bakar tidak merata
    g.fillStyle = `rgba(${138 + r() * 60},${72 + r() * 36},${10 + r() * 14},${0.20 + r() * 0.30})`;
    g.beginPath(); g.ellipse(r() * 128, r() * 128, 6 + r() * 18, 3 + r() * 8, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 700; i++) { // butir pasir/pori tanah liat
    const light = r() < 0.3;
    g.fillStyle = light
      ? `rgba(${216 + r() * 28},${158 + r() * 36},${52 + r() * 24},${0.14 + r() * 0.24})`
      : `rgba(${112 + r() * 46},${58 + r() * 26},${8 + r() * 12},${0.16 + r() * 0.30})`;
    g.fillRect(r() * 128, r() * 128, 1 + r() * 4, 1 + r() * 2);
  }
  for (let i = 0; i < 26; i++) { // goresan halus permukaan
    g.strokeStyle = `rgba(96,42,18,${0.16 + r() * 0.2})`; g.lineWidth = 0.8;
    const y = r() * 128; g.beginPath(); g.moveTo(r() * 40, y);
    g.lineTo(70 + r() * 58, y + (r() - 0.5) * 6); g.stroke();
  }
});
const hbOvalGeo = new THREE.SphereGeometry(1, 10, 8);
type HbBatch = ReturnType<typeof CT.batch>;
const hbBox = (b: HbBatch, m: THREE.Material, x: number, y: number, z: number,
  sx: number, sy: number, sz: number, yaw = 0) =>
  b.add(new THREE.BoxGeometry(sx, sy, sz), m, hbMat4(x, y, z, 1, 1, 1, yaw));
const hbBoxSeg = (b: HbBatch, m: THREE.Material, p0: HbV3, p1: HbV3, w: number) => {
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
const hbSegMesh = (m: THREE.Material, p0: HbV3, p1: HbV3, w: number) => {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(w, w, len, 7), m);
  mesh.position.set((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len));
  return mesh;
};
// ---- HEBEL: balok putih besar 0,90 x 0,30 x 0,16 (rasio 60x20) ----
const HB_HEBEL: HbV3 = [0.90, 0.30, 0.16];
const hbHebel = (b: HbBatch, M: HbMats, x: number, y: number, z: number, yaw = 0, s = 1) =>
  hbBox(b, M.hebel, x, y, z, HB_HEBEL[0] * s, HB_HEBEL[1] * s, HB_HEBEL[2] * s, yaw);
// Tumpukan hebel di palet kayu, stabil bertumpu tanah.
const hbHebelStack = (b: HbBatch, M: HbMats, cx: number, cz: number, rows: number, yaw = 0) => {
  const cos = Math.cos(yaw), sin = Math.sin(yaw);
  const at = (dx: number, dz: number): HbV3 => [cx + dx * cos + dz * sin, 0, cz - dx * sin + dz * cos];
  for (let i = -1; i <= 1; i++) { const p = at(i * 0.62, 0); hbBox(b, M.woodDark, p[0], 0.07, p[2], 0.14, 0.14, 0.78, yaw); }
  for (let i = 0; i < 4; i++) { const p = at(0, -0.33 + i * 0.22); hbBox(b, M.wood, p[0], 0.17, p[2], 1.95, 0.06, 0.18, yaw); }
  for (let rI = 0; rI < rows; rI++)
    for (let cI = 0; cI < 2; cI++)
      for (let dI = 0; dI < 3; dI++) {
        const p = at(-0.47 + cI * 0.94 + (rI % 2) * 0.03, -0.19 + dI * 0.19);
        hbHebel(b, M, p[0], 0.20 + HB_HEBEL[1] / 2 + rI * (HB_HEBEL[1] + 0.012), p[2], yaw);
      }
};
// ---- BATA MERAH kecil 0,34 x 0,11 x 0,16 ----
const hbRedBrick = (b: HbBatch, M: HbMats, x: number, y: number, z: number, yaw = 0, seed = 0) =>
  hbBox(b, seed % 3 === 0 ? M.brickAlt : M.brick, x, y, z, 0.34, 0.11, 0.16, yaw);
const hbRedStack = (b: HbBatch, M: HbMats, cx: number, cz: number, rows: number, cols = 4) => {
  for (let rI = 0; rI < rows; rI++)
    for (let cI = 0; cI < cols; cI++)
      for (let dI = 0; dI < 2; dI++)
        hbRedBrick(b, M, cx - (cols - 1) * 0.18 + cI * 0.36 + (rI % 2) * 0.05,
          0.055 + rI * 0.118, cz - 0.10 + dI * 0.20, (rI % 2) * 0.04, rI * 7 + cI + dI);
};
// Dinding hebel: backing mortar tipis + balok berselang, nat terbaca.
const hbHebelWall = (b: HbBatch, M: HbMats, cx: number, cz: number, w: number, h: number,
  opts: { thick?: boolean; lean?: number; crack?: boolean } = {}) => {
  const lean = opts.lean ?? 0;
  hbBox(b, opts.thick ? M.mortarThick : M.mortar, cx + lean * h / 2, h / 2, cz - 0.055, w, h, 0.05);
  const rows = Math.floor(h / 0.315);
  for (let rI = 0; rI < rows; rI++) {
    const y = 0.15 + rI * 0.315, off = (rI % 2) * 0.46;
    for (let x = cx - w / 2 + 0.46 - off; x < cx + w / 2 - 0.2; x += 0.925) {
      const xx = Math.min(x, cx + w / 2 - 0.46);
      hbHebel(b, M, xx + lean * y, y, cz + (opts.thick ? (hbRand(rI * 13 + x) - 0.5) * 0.05 : 0));
      if (opts.thick) { // adukan tebal meluber keluar nat
        hbBox(b, M.mortarThick, xx + lean * y, y - 0.17, cz + 0.085, 0.80, 0.075, 0.05);
        b.add(hbOvalGeo, M.mortarThick, hbEuler4(xx + lean * y - 0.28, y - 0.22, cz + 0.085, 0, 0, 0, 0.055, 0.13, 0.035));
        b.add(hbOvalGeo, M.mortarThick, hbEuler4(xx + lean * y + 0.30, y - 0.20, cz + 0.085, 0, 0, 0, 0.045, 0.10, 0.035));
      }
    }
  }
  if (opts.crack) { // retak rambut zigzag halus di muka dinding
    let px = cx - w * 0.28, py = h - 0.15;
    for (let i = 0; i < 7; i++) {
      const nx = px + (i % 2 ? 0.16 : -0.10), ny = py - h / 7.5;
      hbBoxSeg(b, M.crack, [px + lean * py, py, cz + 0.085], [nx + lean * ny, ny, cz + 0.085], 0.022);
      px = nx; py = ny;
    }
    let qx = cx + w * 0.30, qy = h * 0.72;
    for (let i = 0; i < 5; i++) {
      const nx = qx + (i % 2 ? -0.13 : 0.09), ny = qy - h / 9;
      hbBoxSeg(b, M.crack, [qx + lean * qy, qy, cz + 0.085], [nx + lean * ny, ny, cz + 0.085], 0.020);
      qx = nx; qy = ny;
    }
  }
};
// Dinding bata merah lama: bata kecil nat semen tebal.
const hbRedWall = (b: HbBatch, M: HbMats, cx: number, cz: number, w: number, h: number) => {
  hbBox(b, M.mortarThick, cx, h / 2, cz - 0.05, w, h, 0.05);
  const rows = Math.floor(h / 0.135);
  for (let rI = 0; rI < rows; rI++) {
    const y = 0.06 + rI * 0.135, off = (rI % 2) * 0.18;
    for (let x = cx - w / 2 + 0.18 - off; x < cx + w / 2 - 0.08; x += 0.365)
      hbRedBrick(b, M, Math.min(x, cx + w / 2 - 0.18), y, cz, 0, rI * 11 + Math.round(x * 10));
  }
};
// Perancah bambu: tiang vertikal bertumpu tanah, palang, diagonal, papan.
const hbScaffold = (b: HbBatch, M: HbMats, cx: number, cz: number, w: number, h: number) => {
  for (const dx of [-w / 2, 0, w / 2]) for (const dz of [-0.32, 0.32]) {
    b.add(new THREE.CylinderGeometry(0.045, 0.055, h, 8), M.bamboo, hbMat4(cx + dx, h / 2, cz + dz, 1, 1, 1));
    b.add(new THREE.CylinderGeometry(0.16, 0.20, 0.07, 10), M.soilDark, hbMat4(cx + dx, 0.035, cz + dz, 1, 1, 1));
  }
  for (const ly of [h * 0.45, h * 0.92]) {
    for (const dz of [-0.32, 0.32]) hbBoxSeg(b, M.bamboo, [cx - w / 2, ly, cz + dz], [cx + w / 2, ly, cz + dz], 0.055);
    for (const dx of [-w / 2, w / 2]) hbBoxSeg(b, M.bamboo, [cx + dx, ly, cz - 0.32], [cx + dx, ly, cz + 0.32], 0.055);
  }
  hbBoxSeg(b, M.bamboo, [cx - w / 2, 0.1, cz + 0.32], [cx, h * 0.92, cz + 0.32], 0.045);
  hbBoxSeg(b, M.bamboo, [cx + w / 2, 0.1, cz + 0.32], [cx, h * 0.92, cz + 0.32], 0.045);
  for (let i = 0; i < 3; i++) hbBox(b, M.wood, cx, h * 0.92 + 0.05, cz - 0.22 + i * 0.22, w + 0.25, 0.06, 0.20);
};
// Karung semen gembung berlabel garis (tanpa teks).
const hbSack = (b: HbBatch, M: HbMats, x: number, y: number, z: number, yaw = 0) => {
  b.add(hbOvalGeo, M.sack, hbEuler4(x, y, z, 0, yaw, 0, 0.34, 0.17, 0.24));
  hbBox(b, M.sackBand, x, y + 0.10, z, 0.40, 0.07, 0.30, yaw);
};
const hbSandPile = (b: HbBatch, M: HbMats, x: number, z: number, r: number, h: number) => {
  b.add(new THREE.ConeGeometry(r, h, 18), M.sand, hbMat4(x, h / 2, z, 1, 1, 0.85));
  b.add(new THREE.ConeGeometry(r * 0.55, h * 0.55, 14), M.sandLight, hbMat4(x + r * 0.4, h * 0.27, z + 0.15, 1, 1, 0.85));
};
// Nota material: kertas besar garis-garis + stempel merah (tanpa angka papan).
const hbNota = (b: HbBatch, M: HbMats, x: number, y: number, z: number, s = 1, tilt = -0.16) => {
  const g = new THREE.Group();
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.62 * s, 0.82 * s, 0.02), M.paper);
  sheet.castShadow = true; g.add(sheet);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.62 * s, 0.14 * s, 0.025), M.paperRed);
  head.position.y = 0.34 * s; g.add(head);
  for (let i = 0; i < 5; i++) {
    const line = new THREE.Mesh(new THREE.BoxGeometry((0.46 - (i % 3) * 0.07) * s, 0.035 * s, 0.025), M.metalDark);
    line.position.set(-0.03 * s, (0.18 - i * 0.13) * s, 0.004); g.add(line);
  }
  const stamp = new THREE.Mesh(new THREE.TorusGeometry(0.11 * s, 0.022 * s, 8, 20), M.paperRed);
  stamp.position.set(0.16 * s, -0.28 * s, 0.02); g.add(stamp);
  g.position.set(x, y, z); g.rotation.x = tilt;
  void b;
  return g;
};
const hbTable = (b: HbBatch, M: HbMats, cx: number, cz: number, w = 1.7) => {
  hbBox(b, M.wood, cx, 0.92, cz, w, 0.09, 0.85);
  for (const dx of [-w / 2 + 0.12, w / 2 - 0.12]) for (const dz of [-0.32, 0.32])
    hbBox(b, M.woodDark, cx + dx, 0.46, cz + dz, 0.09, 0.92, 0.09);
};
const hbMoneyBasket = (b: HbBatch, M: HbMats, cx: number, cz: number) => {
  b.add(new THREE.CylinderGeometry(0.52, 0.38, 0.50, 16), M.crate, hbMat4(cx, 0.25, cz, 1, 1, 1));
  b.add(new THREE.TorusGeometry(0.52, 0.045, 8, 20), M.woodDark, hbEuler4(cx, 0.50, cz, Math.PI / 2, 0, 0, 1, 1, 1));
  for (let i = 0; i < 9; i++) {
    const a = i * 0.85, rr = i === 0 ? 0 : 0.27;
    hbBox(b, i % 2 ? M.money : M.moneyAlt, cx + Math.cos(a) * rr, 0.56 + (i % 3) * 0.045,
      cz + Math.sin(a) * rr, 0.46, 0.035, 0.24, a);
  }
  for (let i = 0; i < 6; i++) // koin emas di samping keranjang
    b.add(new THREE.CylinderGeometry(0.085, 0.085, 0.03, 12), M.coin,
      hbMat4(cx + 0.72 + (i % 3) * 0.10, 0.03 + Math.floor(i / 3) * 0.035, cz + 0.18, 1, 1, 1));
};
// Rumah kecil dinding siap cat + atap genting alami.
const hbHouse = (b: HbBatch, M: HbMats, cx: number, cz: number, w: number, h: number,
  wallMat: THREE.Material, roofMat: THREE.Material) => {
  hbBox(b, wallMat, cx, h / 2, cz, w, h, 2.6);
  hbBox(b, M.concrete, cx, 0.14, cz + 1.32, w + 0.15, 0.28, 0.10); // kaki dinding
  // atap dua bidang miring bertemu bubungan
  for (const sgn of [-1, 1])
    b.add(new THREE.BoxGeometry(w + 0.7, 0.10, 1.95), roofMat,
      hbEuler4(cx, h + 0.52, cz + sgn * 0.78, sgn * 0.62, 0, 0, 1, 1, 1));
  hbBox(b, M.woodDark, cx, h + 1.02, cz, w + 0.75, 0.12, 0.16);
  for (const sgn of [-1, 1]) { // segitiga gable ujung
    const shape = new THREE.Shape([new THREE.Vector2(-1.3, 0), new THREE.Vector2(1.3, 0), new THREE.Vector2(0, 1.02)]);
    const tri = new THREE.ShapeGeometry(shape);
    tri.rotateY(Math.PI / 2); tri.translate(cx + sgn * w / 2, h, cz);
    b.add(tri, wallMat);
  }
  hbBox(b, M.door, cx - w * 0.24, 0.95, cz + 1.32, 0.78, 1.90, 0.07);
  hbBox(b, M.frameWhite, cx - w * 0.24, 1.95, cz + 1.33, 0.92, 0.10, 0.08);
  b.add(new THREE.SphereGeometry(0.05, 9, 8), M.coin, hbMat4(cx - w * 0.24 + 0.28, 0.95, cz + 1.39, 1, 1, 1));
  for (const dx of [w * 0.22, -w * 0.40]) {
    hbBox(b, M.frameWhite, cx + dx, 1.75, cz + 1.32, 0.86, 0.96, 0.07);
    hbBox(b, M.window, cx + dx, 1.75, cz + 1.34, 0.70, 0.80, 0.05);
    hbBox(b, M.frameWhite, cx + dx, 1.75, cz + 1.37, 0.06, 0.80, 0.03);
    hbBox(b, M.frameWhite, cx + dx, 1.75, cz + 1.37, 0.70, 0.06, 0.03);
  }
  hbBox(b, M.concrete, cx - w * 0.24, 0.06, cz + 1.75, 1.15, 0.12, 0.75); // teras pijakan
};
const hbTree = (b: HbBatch, M: HbMats, x: number, z: number, s: number, seed: number) => {
  b.add(new THREE.CylinderGeometry(0.13 * s, 0.20 * s, 1.9 * s, 9), M.trunk, hbMat4(x, 0.95 * s, z, 1, 1, 1));
  for (let i = 0; i < 5; i++) {
    const a = i * 1.35 + seed;
    b.add(new THREE.SphereGeometry(1, 12, 9), i % 2 ? M.treeLeafLight : M.treeLeaf,
      hbMat4(x + Math.cos(a) * 0.55 * s, (2.25 + (i % 2) * 0.42) * s, z + Math.sin(a) * 0.42 * s,
        0.85 * s, 0.70 * s, 0.75 * s));
  }
};

const hbInit = (w: World) => {
  const st = HB.st = CT.stage(w, { light: "day" });
  const M: HbMats = {
    grass: CT.mat("hb-grass", { color: "#55704c", emissive: "#33402a" }),
    grassDark: CT.mat("hb-grass-dark", { color: "#4c6547", emissive: "#2c3824" }),
    soil: CT.mat("hb-soil-mat", { color: "#cbb69c", emissive: "#463826", map: hbSoilTex() }),
    soilDark: CT.mat("hb-soil-dark", { color: "#a89278", emissive: "#362a1e", map: hbSoilTex() }),
    path: CT.mat("hb-path", { color: "#a08d76", emissive: "#554636" }),
    hebel: CT.mat("hb-hebel-mat", { color: "#f0ece1", emissive: "#8d897e", map: hbHebelTex() }),
    hebelShade: CT.mat("hb-hebel-shade", { color: "#ddd8ca", emissive: "#7a766a", map: hbHebelTex() }),
    // color mendekati putih hangat: tekstur merah bata tampil apa adanya,
    // tidak terbilas jadi merah muda seperti color peach sebelumnya.
    brick: CT.mat("hb-brick-mat", { color: "#ffd2a8", emissive: "#743a16", map: hbBrickTex() }),
    brickAlt: CT.mat("hb-brick-alt", { color: "#e0a878", emissive: "#63300f", map: hbBrickTex() }),
    mortar: CT.mat("hb-mortar", { color: "#b0aa9c", emissive: "#5d594e" }),
    mortarThick: CT.mat("hb-mortar-thick", { color: "#8d877a", emissive: "#4a463e" }),
    plaster: CT.mat("hb-plaster", { color: "#e3dccb", emissive: "#7d7666" }),
    plasterThick: CT.mat("hb-plaster-thick", { color: "#c9c0aa", emissive: "#655d4c" }),
    waterproof: CT.mat("hb-waterproof", { color: "#3f4a4c", emissive: "#1e2628" }),
    tile: CT.mat("hb-tile", { color: "#8fa8a4", emissive: "#46524e" }),
    tileAlt: CT.mat("hb-tile-alt", { color: "#7d9994", emissive: "#3d4a46" }),
    concrete: CT.mat("hb-concrete", { color: "#a8a396", emissive: "#55524a" }),
    crack: CT.mat("hb-crack", { color: "#4a4238", emissive: "#241e18" }),
    wood: CT.mat("hb-wood-mat", { color: "#d3bd9e", emissive: "#4d3d2c", map: hbWoodTex() }),
    woodDark: CT.mat("hb-wood-dark", { color: "#a68d6e", emissive: "#362a1e", map: hbWoodTex() }),
    bamboo: CT.mat("hb-bamboo", { color: "#b3a37e", emissive: "#5d5240" }),
    sack: CT.mat("hb-sack", { color: "#c4b89e", emissive: "#655d4c" }),
    sackBand: CT.mat("hb-sack-band", { color: "#7d8a94", emissive: "#3d464c" }),
    sand: CT.mat("hb-sand", { color: "#c9b088", emissive: "#6b5a3d" }),
    sandLight: CT.mat("hb-sand-light", { color: "#d8c096", emissive: "#7d6a46" }),
    metal: CT.mat("hb-metal", { color: "#b8c0c4", emissive: "#555e64" }),
    metalDark: CT.mat("hb-metal-dark", { color: "#626a70", emissive: "#2c3134" }),
    paper: CT.mat("hb-paper", { color: "#f2ecdc", emissive: "#7d7666" }),
    paperRed: CT.mat("hb-paper-red", { color: "#a04c42", emissive: "#4d2c26" }),
    crate: CT.mat("hb-crate", { color: "#bfa27e", emissive: "#463826", map: hbWoodTex() }),
    money: CT.mat("hb-money", "#5a6d4c"), moneyAlt: CT.mat("hb-money-alt", "#ae925e"),
    coin: CT.mat("hb-coin", { color: "#c9a45c", emissive: "#6b5326" }),
    wallReady: CT.mat("hb-wall-ready", { color: "#e9e2d0", emissive: "#7d7666" }),
    wallTet: CT.mat("hb-wall-tet", { color: "#d8cfba", emissive: "#6b6252" }),
    roof: CT.mat("hb-roof", { color: "#7d5a4c", emissive: "#3d2e28" }),
    roofTet: CT.mat("hb-roof-tet", { color: "#7f6f62", emissive: "#3d342c" }),
    door: CT.mat("hb-door", { color: "#6d5138", emissive: "#36281c" }),
    window: CT.mat("hb-window", { color: "#6d8a94", emissive: "#36464c" }),
    frameWhite: CT.mat("hb-frame", { color: "#eee6d4", emissive: "#7d7666" }),
    caping: CT.mat("hb-caping", "#b3a37e"),
    tear: CT.mat("hb-tear", { color: "#8fb4c0", emissive: "#465e66" }),
    cloud: CT.mat("hb-cloud", { color: "#ffffff", emissive: "#8d979e" }),
    sun: CT.mat("hb-sun", "#e3cf96"),
    hill: CT.mat("hb-hill", { color: "#4c6547", emissive: "#33402e" }),
    hillFar: CT.mat("hb-hill-far", { color: "#5f7a58", emissive: "#424f3e" }),
    treeLeaf: CT.mat("hb-tree-leaf", { color: "#4c6547", emissive: "#2c3824" }),
    treeLeafLight: CT.mat("hb-tree-leaf-light", { color: "#5f7a52", emissive: "#36452c" }),
    trunk: CT.mat("hb-trunk", { color: "#b39c7e", emissive: "#3d342a", map: hbWoodTex() }),
    flowerPink: CT.mat("hb-flower-pink", { color: "#c48a94", emissive: "#64464c" }),
    flowerYellow: CT.mat("hb-flower-yellow", { color: "#d3ba7c", emissive: "#6b5a34" }),
    bucket: CT.mat("hb-bucket", { color: "#546a74", emissive: "#2c383e" }),
    bucketRed: CT.mat("hb-bucket-red", { color: "#9c5548", emissive: "#4d2c26" }),
    hose: CT.mat("hb-hose", { color: "#3f4a42", emissive: "#1e2620" }),
    bird: CT.mat("hb-bird", { color: "#546a74", emissive: "#2c383e" }),
    butterfly: CT.mat("hb-butterfly", { color: "#c48a5c", emissive: "#64462e" }),
  };
  const b = CT.batch();
  // ---- TANAH luas, jalan depan, bukit + pohon latar, rumput/bunga bumbu ----
  const ground = new THREE.Mesh(new THREE.BoxGeometry(150, 0.5, 48), M.grass);
  ground.position.set(21, -0.27, -6); ground.receiveShadow = true; st.add(ground);
  const road = new THREE.Mesh(new THREE.BoxGeometry(150, 0.07, 2.1), M.path);
  road.position.set(21, 0.015, 5.6); road.receiveShadow = true; st.add(road);
  for (const [hx, hz, hs, hm] of [[-34, -19, 13, M.hillFar], [-8, -21, 16, M.hill], [20, -20, 15, M.hillFar], [48, -21, 16, M.hill], [76, -19, 13, M.hillFar]] as [number, number, number, THREE.Material][])
    b.add(new THREE.SphereGeometry(1, 18, 12), hm, hbMat4(hx, -1.4, hz, hs, hs * 0.32, hs * 0.5));
  for (let i = 0; i < 15; i++) {
    hbTree(b, M, hbX(i) - 3.1, -6.4 - (i % 3), 1.15 + (i % 4) * 0.16, i * 1.7);
    hbTree(b, M, hbX(i) + 3.3, -7.4 - ((i + 1) % 3), 1.0 + (i % 3) * 0.18, i * 2.3);
    // petak tanah lahan bangun tiap set
    hbBox(b, M.soil, hbX(i), 0.045, 0.4, 6.4, 0.09, 5.6);
    for (let k = 0; k < 7; k++) { // rumput + bunga kecil di tepi (bumbu)
      const gx = hbX(i) - 2.9 + hbRand(i * 31 + k) * 5.8, gz = 3.35 + hbRand(i * 17 + k) * 0.7;
      b.add(hbOvalGeo, k % 2 ? M.grassDark : M.treeLeafLight, hbMat4(gx, 0.07, gz, 0.15, 0.075, 0.12));
      if (k % 3 === 0) b.add(new THREE.SphereGeometry(0.05, 8, 7), k % 2 ? M.flowerPink : M.flowerYellow, hbMat4(gx + 0.08, 0.20, gz, 1, 1, 1));
    }
  }
  // bouwplank + benang ukur di lahan hook & dinding naik
  for (const ci of [0, 3]) {
    const cx = hbX(ci);
    for (const dx of [-2.7, 2.7]) for (const dz of [-1.9, 2.1]) {
      hbBox(b, M.woodDark, cx + dx, 0.42, dz, 0.09, 0.84, 0.09);
      hbBox(b, M.wood, cx + dx, 0.78, dz, 0.85, 0.13, 0.06);
    }
    hbBoxSeg(b, M.paperRed, [cx - 2.7, 0.82, 2.1], [cx + 2.7, 0.82, 2.1], 0.016);
    hbBoxSeg(b, M.paperRed, [cx - 2.7, 0.82, -1.9], [cx - 2.7, 0.82, 2.1], 0.016);
    hbBoxSeg(b, M.paperRed, [cx + 2.7, 0.82, -1.9], [cx + 2.7, 0.82, 2.1], 0.016);
  }

  // ===== 1 HOOK: tumpukan hebel putih vs bata merah + nota CU =====
  {
    const cx = hbX(0);
    hbHebelStack(b, M, cx - 1.30, -0.75, 4);
    hbRedStack(b, M, cx + 1.85, -0.95, 10, 4);
    hbHebel(b, M, cx - 0.15, 0.15, 1.55, 0.25); // satu hebel di tanah depan
    hbSack(b, M, cx + 2.55, 0.17, 0.75, 0.4);
    hbTable(b, M, cx + 0.25, 2.15, 1.35);
    st.add(hbNota(b, M, cx + 0.25, 1.42, 2.18, 1.15));
    // ember + sekop di tanah
    b.add(new THREE.CylinderGeometry(0.24, 0.18, 0.36, 13), M.bucket, hbMat4(cx - 2.6, 0.18, 1.5, 1, 1, 1));
    hbBoxSeg(b, M.woodDark, [cx + 2.35, 0.05, 1.7], [cx + 2.75, 0.85, 1.45], 0.045);
    hbBox(b, M.metalDark, cx + 2.32, 0.07, 1.74, 0.26, 0.05, 0.32, 0.5);
  }
  // ===== 2 ATURAN: dinding bata merah rumah lama + tumpukan bata =====
  {
    const cx = hbX(1);
    hbRedWall(b, M, cx, -1.15, 4.6, 2.85);
    hbBox(b, M.woodDark, cx, 2.95, -1.15, 4.9, 0.16, 0.34); // balok atas dinding lama
    for (const sgn of [-1, 1])
      b.add(new THREE.BoxGeometry(5.1, 0.09, 1.5), M.roofTet, hbEuler4(cx, 3.38, -1.15 + sgn * 0.55, sgn * 0.55, 0, 0, 1, 1, 1));
    hbBox(b, M.frameWhite, cx + 1.25, 1.80, -1.02, 0.92, 1.02, 0.08);
    hbBox(b, M.window, cx + 1.25, 1.80, -1.00, 0.76, 0.86, 0.05);
    hbBox(b, M.door, cx - 1.35, 0.95, -1.02, 0.82, 1.90, 0.08);
    hbRedStack(b, M, cx + 2.15, 0.75, 7, 3);
    hbSack(b, M, cx - 2.35, 0.17, 0.85, -0.3);
    hbSandPile(b, M, cx - 2.45, -0.15, 0.75, 0.55);
  }
  // ===== 3 GABUS: Tetangga memaku hebel, paku jebol + retak =====
  {
    const cx = hbX(2);
    hbHebelWall(b, M, cx + 0.55, -0.85, 3.3, 2.55, { crack: true });
    hbBox(b, M.concrete, cx + 0.55, 0.10, -0.80, 3.6, 0.20, 0.42);
    // lubang paku jebol: lingkaran gelap + serpih putih jatuh di tanah
    b.add(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 14), M.crack,
      hbEuler4(cx + 0.95, 1.72, -0.74, Math.PI / 2, 0, 0, 1, 1, 1));
    b.add(new THREE.TorusGeometry(0.17, 0.035, 8, 16), M.hebelShade,
      hbEuler4(cx + 0.95, 1.72, -0.73, 0, 0, 0, 1, 1, 1));
    for (let i = 0; i < 6; i++)
      hbBox(b, M.hebelShade, cx + 0.55 + hbRand(i * 7) * 0.9, 0.05, -0.25 + hbRand(i * 13) * 0.5,
        0.16, 0.07, 0.12, hbRand(i * 3) * 1.2);
    // paku bengkok jatuh di tanah depan dinding
    hbBoxSeg(b, M.metalDark, [cx + 1.25, 0.06, 0.35], [cx + 1.52, 0.06, 0.48], 0.028);
    hbBoxSeg(b, M.metalDark, [cx + 1.52, 0.06, 0.48], [cx + 1.60, 0.16, 0.42], 0.028);
    hbHebelStack(b, M, cx - 2.15, -0.95, 3);
  }
  // ===== 4 DINDING NAIK CEPAT: dinding hebel + perancah bambu + molen =====
  {
    const cx = hbX(3);
    hbHebelWall(b, M, cx - 0.35, -1.05, 3.9, 2.20);
    hbBox(b, M.concrete, cx - 0.35, 0.10, -1.0, 4.2, 0.20, 0.42);
    hbHebel(b, M, cx + 0.62, 2.36, -1.05, 0.06); // balok baru terpasang di atas (menempel)
    hbScaffold(b, M, cx + 1.45, -0.15, 1.5, 1.85);
    hbHebelStack(b, M, cx - 2.35, 0.55, 3);
    // molen kecil: drum miring di rangka + roda
    const mx = cx + 2.05, mz = 1.15;
    b.add(new THREE.CylinderGeometry(0.42, 0.30, 0.72, 15), M.bucketRed,
      hbEuler4(mx, 0.78, mz, 0.5, 0, 0.25, 1, 1, 1));
    for (const dx of [-0.34, 0.34]) hbBoxSeg(b, M.metalDark, [mx + dx, 0.05, mz - 0.3], [mx + dx * 0.5, 0.62, mz], 0.05);
    b.add(new THREE.TorusGeometry(0.26, 0.05, 8, 16), M.metalDark, hbEuler4(mx - 0.48, 0.26, mz + 0.25, 0, Math.PI / 2, 0, 1, 1, 1));
    b.add(new THREE.CylinderGeometry(0.24, 0.18, 0.36, 13), M.bucket, hbMat4(cx - 0.9, 0.18, 0.95, 1, 1, 1));
  }
  // ===== 5 REVEAL: Darto pegang hebel satu tangan (grup animasi) =====
  {
    const cx = hbX(4);
    hbHebelWall(b, M, cx, -1.55, 4.4, 2.55);
    hbBox(b, M.concrete, cx, 0.10, -1.5, 4.7, 0.20, 0.42);
    hbHebelStack(b, M, cx - 2.45, -0.35, 3);
    hbRedStack(b, M, cx + 2.5, -0.35, 6, 3);
    const held = new THREE.Group(); st.add(held); HB.heldBlock = held;
    const blk = new THREE.Mesh(new THREE.BoxGeometry(HB_HEBEL[0] * 1.25, HB_HEBEL[1] * 1.25, HB_HEBEL[2] * 1.25), M.hebel);
    blk.castShadow = true; held.add(blk);
    held.position.set(cx + 0.95, 1.32, 1.55); held.rotation.z = -0.10;
  }
  // ===== 6 BANDING: 1 hebel besar vs 8 bata merah bidang sama =====
  {
    const cx = hbX(5);
    hbBox(b, M.wood, cx, 0.62, 0.15, 3.7, 0.12, 1.05); // meja/platform perbandingan
    for (const dx of [-1.65, 1.65]) for (const dz of [-0.38, 0.38])
      hbBox(b, M.woodDark, cx + dx, 0.31, 0.15 + dz, 0.11, 0.62, 0.11);
    // hebel besar kiri (diperbesar terbaca) di atas platform
    hbBox(b, M.hebelShade, cx - 0.92, 1.13, 0.10, 1.62, 0.96, 0.26);
    hbBox(b, M.hebel, cx - 0.92, 1.13, 0.16, 1.54, 0.88, 0.30);
    hbBox(b, M.hebelShade, cx - 0.92, 1.13, 0.325, 1.40, 0.045, 0.02);
    hbBox(b, M.hebelShade, cx - 0.92, 0.78, 0.325, 1.40, 0.045, 0.02);
    // 8 bata merah kanan: kisi 4x2 bidang luar sama persis
    for (let rI = 0; rI < 2; rI++) for (let cI = 0; cI < 4; cI++)
      hbBox(b, (rI + cI) % 3 === 0 ? M.brickAlt : M.brick,
        cx + 0.06 + cI * 0.40, 0.905 + rI * 0.455, 0.15, 0.365, 0.40, 0.30);
    hbBox(b, M.mortar, cx + 0.66, 1.13, -0.02, 1.66, 0.96, 0.05);
    // timbangan gantung kecil + bulu ringan di sisi hebel (ringan)
    hbBoxSeg(b, M.metalDark, [cx - 0.92, 2.55, 0.15], [cx - 0.92, 1.62, 0.15], 0.025);
    b.add(new THREE.TorusGeometry(0.13, 0.03, 8, 16), M.metal, hbEuler4(cx - 0.92, 2.68, 0.15, 0, 0, 0, 1, 1, 1));
    hbBoxSeg(b, M.woodDark, [cx - 2.15, 0.05, -0.55], [cx - 2.15, 2.85, -0.55], 0.06);
    hbBoxSeg(b, M.woodDark, [cx - 2.15, 2.82, -0.55], [cx - 0.92, 2.82, 0.15], 0.05);
    hbHebelStack(b, M, cx - 2.5, 1.15, 2);
    hbRedStack(b, M, cx + 2.55, 1.05, 5, 3);
  }
  // ===== 7 NAT TIPIS: trowel bergerigi oles perekat seperti mentega =====
  {
    const cx = hbX(6);
    hbHebelWall(b, M, cx, -0.55, 4.2, 1.26);
    hbBox(b, M.concrete, cx, 0.10, -0.5, 4.5, 0.20, 0.42);
    // lapisan perekat tipis beralur di atas baris teratas
    for (let i = 0; i < 9; i++)
      hbBox(b, M.mortar, cx - 1.75 + i * 0.44, 1.34, -0.55, 0.30, 0.055, 0.20);
    hbHebel(b, M, cx + 1.55, 1.54, -0.55, 0.03); // balok berikutnya sudah menempel di nat
    // ember perekat + karung mortar instan
    b.add(new THREE.CylinderGeometry(0.30, 0.23, 0.44, 14), M.bucketRed, hbMat4(cx - 2.15, 0.22, 0.75, 1, 1, 1));
    b.add(new THREE.CylinderGeometry(0.27, 0.27, 0.05, 14), M.mortar, hbMat4(cx - 2.15, 0.45, 0.75, 1, 1, 1));
    hbSack(b, M, cx + 2.35, 0.17, 0.85, 0.3);
    hbHebelStack(b, M, cx + 2.45, -0.85, 2);
    // trowel bergerigi (grup animasi mengoles)
    const tr = new THREE.Group(); st.add(tr); HB.trowel = tr;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.035, 0.34), M.metal);
    blade.castShadow = true; tr.add(blade);
    for (let i = 0; i < 7; i++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.30), M.metalDark);
      tooth.position.set(-0.30 + i * 0.10, -0.05, 0); tr.add(tooth);
    }
    const smear = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.26), M.mortar);
    smear.position.y = -0.075; tr.add(smear);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.42, 9), M.woodDark);
    grip.rotation.z = Math.PI / 2; grip.position.y = 0.17; tr.add(grip);
    for (const dx of [-0.16, 0.16]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.15, 0.05), M.metalDark);
      post.position.set(dx, 0.09, 0); tr.add(post);
    }
    tr.scale.setScalar(1.75); tr.position.set(cx - 0.35, 1.52, -0.38); tr.rotation.z = -0.08;
  }
  // ===== 8 RATA: dinding hebel plester tipis, tepi lapisan terlihat =====
  {
    const cx = hbX(7);
    hbHebelWall(b, M, cx + 0.35, -0.95, 3.6, 2.85);
    hbBox(b, M.plaster, cx + 0.05, 1.45, -0.80, 2.95, 2.90, 0.07); // muka plester rata
    hbBox(b, M.plasterThick, cx + 1.56, 1.45, -0.84, 0.10, 2.90, 0.16); // tepi tipis terbaca
    for (let i = 0; i < 5; i++) hbBox(b, M.hebelShade, cx + 0.05, 0.45 + i * 0.52, -0.755, 2.80, 0.035, 0.03); // bekas jidar halus
    hbBox(b, M.frameWhite, cx + 0.75, 1.85, -0.74, 0.92, 1.02, 0.07);
    hbBox(b, M.window, cx + 0.75, 1.85, -0.72, 0.76, 0.86, 0.05);
    hbBox(b, M.frameWhite, cx + 0.75, 1.85, -0.69, 0.06, 0.86, 0.03);
    hbBox(b, M.concrete, cx + 0.35, 0.10, -0.90, 3.9, 0.20, 0.42);
    // jidar aluminium bersandar dinding + ember plester
    hbBoxSeg(b, M.metal, [cx + 2.05, 0.05, -0.15], [cx + 1.72, 2.35, -0.72], 0.07);
    b.add(new THREE.CylinderGeometry(0.28, 0.22, 0.42, 14), M.bucket, hbMat4(cx - 1.95, 0.21, 0.55, 1, 1, 1));
    b.add(new THREE.CylinderGeometry(0.25, 0.25, 0.05, 14), M.plaster, hbMat4(cx - 1.95, 0.43, 0.55, 1, 1, 1));
    hbScaffold(b, M, cx - 2.35, -0.75, 1.35, 1.70);
  }
  // ===== 9 MERAH MAHAL DI SEMEN: bata 70/m2, semen pasir, plester tebal =====
  {
    const cx = hbX(8);
    hbRedWall(b, M, cx - 0.55, -1.05, 3.1, 2.55);
    hbBox(b, M.plasterThick, cx - 1.55, 1.28, -0.88, 1.15, 2.56, 0.20); // plester tebal menonjol
    hbBox(b, M.plasterThick, cx - 0.92, 1.28, -0.82, 0.16, 2.56, 0.30); // tepi tebal terbaca
    for (let i = 0; i < 5; i++) // gumpalan plester tebal tidak rata
      b.add(hbOvalGeo, M.plasterThick, hbEuler4(cx - 1.85 + (i % 3) * 0.34, 0.55 + i * 0.44, -0.76, 0, 0, 0, 0.13, 0.18, 0.07));
    hbRedStack(b, M, cx + 1.60, -0.75, 11, 4);
    hbSandPile(b, M, cx + 2.35, 0.95, 0.95, 0.72);
    hbSack(b, M, cx - 2.35, 0.17, 0.75, 0.2); hbSack(b, M, cx - 2.30, 0.48, 0.72, -0.15);
    hbSack(b, M, cx - 1.65, 0.17, 1.05, 0.5);
    b.add(new THREE.CylinderGeometry(0.26, 0.20, 0.40, 13), M.bucket, hbMat4(cx + 0.75, 0.20, 0.95, 1, 1, 1));
    hbBoxSeg(b, M.woodDark, [cx + 1.05, 0.05, 1.45], [cx + 1.45, 0.85, 1.20], 0.045);
    hbBox(b, M.metalDark, cx + 1.02, 0.07, 1.49, 0.26, 0.05, 0.32, 0.5);
  }
  // ===== 10 KEDAP: kamar mandi + kaki dinding lapisan kedap gelap =====
  {
    const cx = hbX(9);
    hbHebelWall(b, M, cx + 0.45, -1.15, 3.8, 2.95);
    // keramik kamar mandi separuh bawah + pita kedap gelap di kaki dinding
    for (let rI = 0; rI < 4; rI++) for (let cI = 0; cI < 7; cI++)
      hbBox(b, (rI + cI) % 2 ? M.tile : M.tileAlt, cx - 1.15 + cI * 0.54, 0.62 + rI * 0.42, -1.02, 0.50, 0.38, 0.05);
    hbBox(b, M.waterproof, cx + 0.45, 0.28, -0.93, 3.85, 0.56, 0.09);
    hbBox(b, M.waterproof, cx + 0.45, 0.06, -0.55, 3.85, 0.12, 0.95); // lantai kedap
    // shower: pipa + kepala + tetes air (bola kecil, bukan Points)
    hbBoxSeg(b, M.metal, [cx + 1.85, 0.6, -1.0], [cx + 1.85, 2.72, -1.0], 0.045);
    hbBoxSeg(b, M.metal, [cx + 1.85, 2.72, -1.0], [cx + 1.55, 2.72, -0.62], 0.045);
    b.add(new THREE.ConeGeometry(0.17, 0.18, 13), M.metal, hbMat4(cx + 1.52, 2.60, -0.58, 1, 1, 1));
    for (let i = 0; i < 7; i++)
      b.add(new THREE.SphereGeometry(0.032, 7, 6), M.tear,
        hbMat4(cx + 1.40 + (i % 3) * 0.11, 2.28 - Math.floor(i / 3) * 0.34, -0.55, 1, 1.5, 1));
    b.add(new THREE.CylinderGeometry(0.30, 0.24, 0.46, 14), M.bucket, hbMat4(cx + 1.45, 0.35, -0.35, 1, 1, 1));
    b.add(new THREE.CylinderGeometry(0.27, 0.27, 0.04, 14), M.tile, hbMat4(cx + 1.45, 0.59, -0.35, 1, 1, 1));
    // kaleng lapisan kedap + kuas/roller (grup animasi di kaki dinding)
    b.add(new THREE.CylinderGeometry(0.24, 0.24, 0.40, 14), M.metalDark, hbMat4(cx - 2.05, 0.20, 0.55, 1, 1, 1));
    b.add(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 14), M.waterproof, hbMat4(cx - 2.05, 0.41, 0.55, 1, 1, 1));
    const rl = new THREE.Group(); st.add(rl); HB.roller = rl;
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.52, 12), M.waterproof);
    roll.rotation.z = Math.PI / 2; roll.castShadow = true; rl.add(roll);
    const rHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 8), M.woodDark);
    rHandle.position.set(0.42, -0.22, 0.10); rHandle.rotation.z = 0.7; rl.add(rHandle);
    rl.scale.setScalar(1.55); rl.position.set(cx - 0.25, 0.42, -0.72);
  }
  // ===== 11 PAYOFF: aerial rumah dinding siap cat + keranjang uang =====
  {
    const cx = hbX(10);
    hbHouse(b, M, cx, -1.35, 4.6, 2.85, M.wallReady, M.roof);
    hbMoneyBasket(b, M, cx + 0.55, 2.05);
    hbHebelStack(b, M, cx - 2.65, 0.85, 2);
    // kaleng cat + kuas siap cat di teras
    b.add(new THREE.CylinderGeometry(0.23, 0.23, 0.38, 14), M.metal, hbMat4(cx - 1.55, 0.19, 1.55, 1, 1, 1));
    b.add(new THREE.CylinderGeometry(0.20, 0.20, 0.04, 14), M.frameWhite, hbMat4(cx - 1.55, 0.39, 1.55, 1, 1, 1));
    hbBoxSeg(b, M.woodDark, [cx - 1.30, 0.42, 1.55], [cx - 1.05, 0.72, 1.45], 0.035);
    hbBox(b, M.frameWhite, cx - 1.02, 0.76, 1.44, 0.16, 0.12, 0.05, 0.4);
    for (let i = 0; i < 5; i++) // tanaman hias depan rumah
      b.add(new THREE.SphereGeometry(1, 10, 8), i % 2 ? M.treeLeafLight : M.treeLeaf,
        hbMat4(cx - 2.0 + i * 1.0, 0.20, 1.05, 0.26, 0.20, 0.24));
  }
  // ===== 12 NOTA MAHAL: nota toko vs semen/upah yang hemat =====
  {
    const cx = hbX(11);
    hbTable(b, M, cx - 0.55, 0.55, 2.1);
    st.add(hbNota(b, M, cx - 1.05, 1.48, 0.58, 1.25));
    hbHebel(b, M, cx + 0.15, 1.12, 0.55, 0.12, 0.85); // contoh hebel di meja nota
    hbHebelStack(b, M, cx - 2.45, -0.85, 4);
    // sisi hemat: sedikit karung semen + koin + ember kecil
    hbSack(b, M, cx + 1.95, 0.17, 0.15, 0.25);
    hbMoneyBasket(b, M, cx + 2.15, 1.45);
    b.add(new THREE.CylinderGeometry(0.24, 0.18, 0.36, 13), M.bucket, hbMat4(cx + 1.15, 0.18, 1.15, 1, 1, 1));
    hbSandPile(b, M, cx + 2.55, -0.85, 0.70, 0.50);
  }
  // ===== 13 ONGKIR: gerobak dorong hebel di jalan, harga beda daerah =====
  {
    const cx = hbX(12);
    // papan penunjuk arah kosong (tanpa teks) dua arah
    hbBox(b, M.woodDark, cx + 2.05, 1.05, -0.85, 0.10, 2.10, 0.10);
    hbBox(b, M.wood, cx + 2.42, 1.92, -0.85, 0.90, 0.24, 0.06, 0.18);
    hbBox(b, M.wood, cx + 1.68, 1.55, -0.85, 0.90, 0.24, 0.06, -0.18);
    hbHebelStack(b, M, cx + 2.55, -0.95, 3);
    hbSack(b, M, cx - 1.85, 0.17, 0.95, 0.4);
    // gerobak dorong bermuatan hebel (grup animasi bergoyang jalan)
    const cart = new THREE.Group(); st.add(cart); HB.cart = cart;
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 1.05), M.wood);
    bed.position.y = 0.72; bed.castShadow = true; cart.add(bed);
    for (const dz of [-0.50, 0.50]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.34, 0.06), M.woodDark);
      rail.position.set(0, 0.94, dz); cart.add(rail);
    }
    for (let rI = 0; rI < 3; rI++) for (let dI = 0; dI < 3; dI++) {
      const blk = new THREE.Mesh(new THREE.BoxGeometry(HB_HEBEL[0] * 0.92, HB_HEBEL[1] * 0.92, HB_HEBEL[2] * 0.92), M.hebel);
      blk.position.set(-0.44 + (rI % 2) * 0.05, 0.92 + rI * 0.29, -0.20 + dI * 0.20);
      blk.castShadow = true; cart.add(blk);
      const blk2 = blk.clone(); blk2.position.x = 0.47 - (rI % 2) * 0.05; cart.add(blk2);
    }
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 9, 18), M.metalDark);
    wheel.position.set(0.55, 0.34, 0); wheel.rotation.y = Math.PI / 2; cart.add(wheel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 10), M.woodDark);
    hub.position.set(0.55, 0.34, 0); hub.rotation.x = Math.PI / 2; cart.add(hub);
    for (const dz of [-0.38, 0.38]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.66, 0.07), M.woodDark);
      leg.position.set(-0.72, 0.36, dz); cart.add(leg);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.05, 8), M.woodDark);
      handle.position.set(-1.25, 0.78, dz); handle.rotation.z = Math.PI / 2 - 0.18; cart.add(handle);
    }
    cart.position.set(cx + 0.35, 0, 2.15); cart.rotation.y = -0.42;
  }
  // ===== 14 TWIST: Tetangga hebel adukan tebal meluber + plester tebal =====
  {
    const cx = hbX(13);
    hbHebelWall(b, M, cx + 0.35, -1.05, 3.7, 2.70, { thick: true });
    hbBox(b, M.plasterThick, cx - 0.95, 1.36, -0.82, 1.05, 2.72, 0.24); // plester tebal sebelah
    for (let i = 0; i < 6; i++)
      b.add(hbOvalGeo, M.plasterThick, hbEuler4(cx - 1.25 + (i % 3) * 0.32, 0.50 + i * 0.40, -0.68, 0, 0, 0, 0.12, 0.17, 0.08));
    hbBox(b, M.concrete, cx + 0.35, 0.10, -1.0, 4.0, 0.20, 0.42);
    hbSack(b, M, cx + 2.35, 0.17, 0.55, 0.2); hbSack(b, M, cx + 2.30, 0.48, 0.52, -0.2);
    hbSack(b, M, cx + 1.65, 0.17, 0.95, 0.5); hbSack(b, M, cx - 2.35, 0.17, 0.75, -0.3);
    hbSandPile(b, M, cx - 2.45, -0.25, 0.85, 0.62);
    b.add(new THREE.CylinderGeometry(0.28, 0.22, 0.42, 14), M.bucketRed, hbMat4(cx + 0.95, 0.21, 0.95, 1, 1, 1));
    b.add(new THREE.CylinderGeometry(0.25, 0.25, 0.05, 14), M.mortarThick, hbMat4(cx + 0.95, 0.43, 0.95, 1, 1, 1));
    // nota Tetangga jatuh di tanah
    st.add(hbNota(b, M, cx - 0.55, 0.30, 1.85, 0.85, -1.15));
  }
  // ===== 15 PENUTUP: nat retak dinding miring Tetangga vs rumah Darto lurus =====
  {
    const cx = hbX(14);
    hbHebelWall(b, M, cx - 1.55, -1.15, 2.9, 2.70, { thick: true, lean: 0.13, crack: true });
    hbBox(b, M.concrete, cx - 1.55, 0.10, -1.10, 3.2, 0.20, 0.42);
    for (let i = 0; i < 5; i++) // serpih nat jatuh di kaki dinding miring
      hbBox(b, M.mortarThick, cx - 2.3 + hbRand(i * 9) * 1.6, 0.05, -0.45 + hbRand(i * 5) * 0.4,
        0.18, 0.07, 0.13, hbRand(i * 3) * 1.1);
    hbHouse(b, M, cx + 2.15, -1.85, 3.4, 2.55, M.wallReady, M.roof);
    hbMoneyBasket(b, M, cx + 1.15, 1.85);
    hbHebelStack(b, M, cx + 3.05, 0.65, 2);
  }
  CT.build(b, st);
  // palu Tetangga panel gabus (grup animasi memukul)
  {
    const hm = new THREE.Group(); st.add(hm); HB.hammer = hm;
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.62, 9), M.woodDark);
    grip.position.y = -0.18; hm.add(grip);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.13, 0.13), M.metalDark);
    head.position.y = 0.16; head.castShadow = true; hm.add(head);
    hm.position.set(hbX(2) + 0.55, 1.95, 0.15);
  }
  // caping Darto + air mata Tetangga
  const caping = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.22, 16), M.caping);
  st.add(caping); HB.caping = caping;
  HB.tears = [];
  for (let i = 0; i < 6; i++) {
    const tear = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 7), M.tear);
    tear.scale.set(0.8, 1.4, 0.8); tear.layers.set(CT.NOINK); st.add(tear); HB.tears.push(tear);
  }
  // matahari lembut + awan + burung + kupu-kupu (bumbu siang)
  const sun = new THREE.Group(); sun.position.set(-16, 10.5, -16); st.add(sun);
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 12), M.sun));
  for (let i = 0; i < 8; i++) {
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.95, 6), M.sun);
    const a = i * Math.PI / 4;
    ray.position.set(Math.cos(a) * 1.45, Math.sin(a) * 1.45, 0);
    ray.rotation.z = a - Math.PI / 2; sun.add(ray);
  }
  HB.clouds = [];
  for (let i = 0; i < 6; i++) {
    const cloud = new THREE.Group();
    cloud.position.set(-30 + i * 19, 9.4 + (i % 3) * 0.9, -15 - (i % 2) * 2);
    st.add(cloud); HB.clouds.push(cloud);
    for (const [dx, dy, r] of [[0, 0, 1.45], [-1.25, -0.22, 1.0], [1.3, -0.16, 1.12]] as [number, number, number][]) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), M.cloud);
      puff.scale.set(r, r * 0.48, r * 0.72); puff.position.set(dx, dy, 0); cloud.add(puff);
    }
  }
  HB.birds = [];
  for (let i = 0; i < 3; i++) {
    const bird = new THREE.Group(); st.add(bird); HB.birds.push(bird);
    const bodyB = new THREE.Mesh(hbOvalGeo, M.bird);
    bodyB.scale.set(0.22, 0.13, 0.13); bird.add(bodyB);
    for (const sgn of [-1, 1]) {
      const wing = new THREE.Mesh(hbOvalGeo, M.bird);
      wing.scale.set(0.30, 0.035, 0.14); wing.position.set(0, 0.05, sgn * 0.20); bird.add(wing);
    }
  }
  const bf = new THREE.Group(); st.add(bf); HB.butterfly = bf;
  for (const sgn of [-1, 1]) {
    const wing = new THREE.Mesh(hbOvalGeo, M.butterfly);
    wing.scale.set(0.13, 0.02, 0.10); wing.position.set(0, 0, sgn * 0.09); bf.add(wing);
  }
  return st;
};

// ---- KAMERA kata pemicu: pose tiba tepat di kata, slide 0,35 ----
// Tiap scene: wide lahan -> slide close-up objek yang disebut narator
// (tiba tepat di kata pemicu VO nyata).
const hbPose = (i: number, dx: number, y: number, z: number, ty: number, fov = 44): HbCamPose =>
  ({ pos: [hbX(i) + dx, y, z], tgt: [hbX(i) + dx, ty, 0], fov, roll: 0 });
const HB_POSES: [number, HbCamPose][] = [
  [0.00, hbPose(0, 0, 2.9, 13.3, 1.45, 46)],        // 1 hook wide lahan hebel vs bata
  [2.01, hbPose(0, 0.15, 2.15, 10.3, 1.30)],          // slide nota CU + dua tumpukan
  [5.50, hbPose(1, 0, 2.9, 13.1, 1.50, 46)],         // 2 aturan wide dinding lama
  [7.26, hbPose(1, -0.35, 2.2, 10.5, 1.40)],         // slide dinding bata merah
  [11.16, hbPose(2, 0, 2.7, 12.3, 1.40, 45)],        // 3 Tetangga gabus wide
  [12.80, hbPose(2, 0.55, 2.05, 9.1, 1.45, 43)],     // slide CU hebel paku jebol
  [15.89, hbPose(3, 0, 2.9, 13.1, 1.45, 46)],        // 4 dinding naik wide + perancah
  [19.33, hbPose(3, -0.30, 2.25, 10.5, 1.40)],        // slide dinding hebel naik
  [21.94, hbPose(4, 0, 2.7, 12.1, 1.40, 45)],        // 5 reveal Darto + hebel
  [23.14, hbPose(4, 0.30, 2.1, 9.9, 1.35)],          // slide Darto pegang hebel
  [26.70, hbPose(5, 0, 2.6, 11.9, 1.30, 45)],        // 6 banding wide
  [29.25, hbPose(5, 0, 1.95, 9.3, 1.15, 43)],        // slide CU hebel vs 8 bata
  [33.16, hbPose(6, 0, 2.6, 11.9, 1.25, 45)],        // 7 nat tipis wide
  [37.13, hbPose(6, -0.15, 2.15, 8.9, 1.35, 43)],    // slide CU trowel oles nat
  [40.13, hbPose(7, 0, 2.8, 12.7, 1.50, 46)],        // 8 rata plester tipis (bagus dulu)
  [41.16, hbPose(7, 0.35, 2.25, 10.3, 1.45)],         // slide dinding rata
  [45.68, hbPose(8, 0, 2.8, 12.7, 1.45, 46)],        // 9 bata merah semen pasir (baru jelek)
  [50.76, hbPose(8, 0.25, 2.25, 10.5, 1.35)],         // slide plester tebal + tumpukan
  [51.93, hbPose(9, 0, 2.8, 12.5, 1.45, 46)],        // 10 kamar mandi kedap wide
  [57.02, hbPose(9, 0.35, 2.2, 10.3, 1.35)],          // slide kaki dinding kedap
  [58.33, { pos: [hbX(10), 8.6, 11.5], tgt: [hbX(10), 0.6, -0.6], fov: 46, roll: 0 }], // 11 aerial rumah siap cat
  [60.44, hbPose(10, 0.35, 2.3, 10.7, 1.25)],         // slide keranjang uang depan rumah
  [63.25, hbPose(11, 0, 2.7, 12.3, 1.35, 45)],       // 12 nota material wide
  [65.12, hbPose(11, -0.25, 2.15, 10.1, 1.30)],       // slide nota CU vs semen hemat
  [68.88, hbPose(12, 0, 2.8, 12.7, 1.40, 46)],       // 13 gerobak ongkir wide jalan
  [71.44, hbPose(12, 0.30, 2.2, 10.5, 1.30)],         // slide gerobak hebel
  [76.28, hbPose(13, 0, 2.8, 12.7, 1.45, 46)],       // 14 twist adukan tebal wide
  [79.35, hbPose(13, 0.30, 2.25, 10.5, 1.40)],        // slide nat meluber plester tebal
  [82.06, hbPose(14, 0.2, 2.7, 12.5, 1.40, 46)],     // 15 retak miring menangis
  [97.99, { pos: [hbX(14) + 0.4, 9.2, 12.2], tgt: [hbX(14) + 0.4, 0.5, -0.8], fov: 46, roll: 0 }], // aerial penutup
];
const hbCamAt = (t: number): HbCamPose => {
  let cur = HB_POSES[0][1];
  for (let i = 1; i < HB_POSES.length; i++) {
    const [pt, pose] = HB_POSES[i];
    if (t >= pt) { cur = pose; continue; }
    if (t >= pt - 0.35) {
      const u = hbSmooth((t - (pt - 0.35)) / 0.35);
      return { pos: hbLerp3(cur.pos, pose.pos, u), tgt: hbLerp3(cur.tgt, pose.tgt, u),
        fov: hbLerp(cur.fov, pose.fov, u), roll: hbLerp(cur.roll, pose.roll, u) };
    }
    break;
  }
  return cur;
};

const hbFrame = (t: number) => {
  const st = HB.st!;
  const c = hbCamAt(t);
  st.look(c.pos, c.tgt, c.fov, c.roll);
  st.dof(0);
  st.light("day"); // siang biru lembut sepanjang video
  HB.clouds?.forEach((cl, i) => { cl.position.x += Math.sin(t * 0.05 + i) * 0.002; });
  HB.birds?.forEach((bird, i) => {
    const bx = -34 + ((t * 1.1 + i * 37) % 118);
    bird.position.set(bx, 6.6 + i * 0.7 + 0.25 * Math.sin(t * 2 + i * 2), -9 - i * 1.6);
    bird.rotation.y = Math.PI / 2;
    bird.children.forEach((wing, k) => { if (k > 0) wing.rotation.x = 0.65 * Math.sin(t * 9 + i * 2); });
  });
  if (HB.butterfly) {
    const sceneStarts = [0,5.5,11.16,15.89,21.94,26.7,33.16,40.13,45.68,51.93,58.33,63.25,68.88,76.28,82.06];
    let scene = 0; for (let i = 0; i < sceneStarts.length; i++) if (t >= sceneStarts[i]) scene = i;
    const a = t * 0.9;
    HB.butterfly.position.set(hbX(scene) + Math.cos(a) * 2.3, 1.15 + 0.35 * Math.sin(t * 2.3), 3.1 + Math.sin(a) * 0.5);
    HB.butterfly.rotation.y = -a;
    HB.butterfly.children.forEach((wing, k) => { wing.rotation.x = (k ? 1 : -1) * 0.7 * Math.abs(Math.sin(t * 14)); });
  }
  if (HB.hammer) { // memukul paku panel gabus, lalu berhenti kaget
    const active = t >= HB_T.gabus && t < HB_T.naik;
    HB.hammer.visible = active;
    const swing = Math.max(0, Math.sin(t * 5.2));
    HB.hammer.rotation.z = -0.55 + swing * 0.85;
    HB.hammer.position.set(hbX(2) + 0.78, 1.90 + swing * 0.16, 0.35);
  }
  if (HB.trowel) { // mengoles nat maju-mundur seperti mentega
    const active = t >= HB_T.nat && t < HB_T.rata;
    HB.trowel.visible = active;
    HB.trowel.position.set(hbX(6) - 0.55 + 0.55 * Math.sin(t * 1.9), 1.56 + 0.02 * Math.sin(t * 7.6), -0.22);
    HB.trowel.rotation.z = -0.08 + 0.05 * Math.sin(t * 1.9);
  }
  if (HB.heldBlock) {
    HB.heldBlock.visible = t >= HB_T.reveal && t < HB_T.banding;
    HB.heldBlock.position.y = 1.32 + 0.045 * Math.sin(t * 3.2) + hbHop(t, HB_T.reveal + 2.4, HB_T.reveal + 3.1, 0.10);
    HB.heldBlock.rotation.z = -0.10 + 0.04 * Math.sin(t * 3.2);
  }
  if (HB.roller) {
    HB.roller.visible = t >= HB_T.kedap && t < HB_T.payoff;
    HB.roller.position.x = hbX(9) - 0.25 + 0.45 * Math.sin(t * 1.6);
    HB.roller.position.y = 0.42 + 0.10 * Math.sin(t * 3.2);
  }
  if (HB.cart) { // gerobak bergoyang di jalan, muatan menempel bak
    const active = t >= HB_T.ongkir && t < HB_T.twist;
    const roll = active ? Math.sin(t * 6.5) * 0.018 : 0;
    HB.cart.rotation.z = roll;
    HB.cart.position.y = active ? Math.abs(Math.sin(t * 6.5)) * 0.025 : 0;
    HB.cart.position.x = hbX(12) + 0.35 + (active ? 0.35 * Math.sin(t * 0.55) : 0);
  }
  HB.tears?.forEach((tear, i) => {
    tear.visible = t >= HB_T.menangis && t < HB_T.end - 0.8;
    const u = ((t * 1.4 + i / 6) % 1);
    tear.position.set(hbX(14) - 1.45 + (i % 2 ? 0.17 : -0.17), 1.92 - u * 0.55, 2.65);
  });
  const place = (id: number, who: typeof HB_DARTO, at: P3, o: HbFront = {}, hopY = 0) => {
    st.person({
      id, who, at: [at[0], at[1] + hopY, at[2]], scale: o.scale ?? 1,
      walk: o.walk,
      side: { mode: "march", phase: t * 2.3, expr: (o.expr ?? "neutral") as never, stride: 1 },
      front: {
        mode: (o.mode ?? "stand") as never, expr: (o.expr ?? "neutral") as never,
        wave: o.wave, tilt: o.tilt ?? 0, headTilt: o.headTilt ?? 0, look: o.look ?? 0, phase: o.phase ?? 0,
      },
    });
    if (id === 2 && HB.caping) {
      const sc = o.scale ?? 1;
      HB.caping.visible = at[0] < 90 && sc > 0.5;
      HB.caping.position.set(at[0], at[1] + hopY + 1.84 * sc, at[2]);
      HB.caping.rotation.z = 0.06 + 0.04 * Math.sin(t * 2.1) + (o.tilt ?? 0) * 0.012;
      HB.caping.scale.setScalar(sc);
    }
  };
  const hide: P3 = [120, -8, -20];
  const X = hbX;
  // ---- DARTO caping baju hijau ----
  if (t < HB_T.aturan) // hook menunjuk tumpukan hebel
    place(2, HB_DARTO, [X(0) + 1.10, 0, 2.55], { expr: "smile", wave: hbSweep(t, 5.5, 0.80, 0.16), tilt: 3 * Math.sin(t * 3), headTilt: 6, look: -1 });
  else if (t < HB_T.gabus) // mendengar aturan bata merah
    place(2, HB_DARTO, [X(1) + 1.25, 0, 2.35], { expr: "smile", wave: 0.62 + 0.14 * Math.sin(t * 3.6), tilt: 3 * Math.sin(t * 3), headTilt: -6, look: -1 });
  else if (t < HB_T.naik) place(2, HB_DARTO, hide, { scale: 0.01 }); // CU paku Tetangga
  else if (t < HB_T.reveal) // memasang dinding naik cepat
    place(2, HB_DARTO, [X(3) - 1.20, 0, 2.15], { expr: "smile", wave: hbSweep(t, 6.5, 0.84, 0.14), tilt: 4 * Math.sin(t * 3.4), headTilt: 8, look: 1 });
  else if (t < HB_T.banding) // reveal pegang hebel satu tangan bangga
    place(2, HB_DARTO, [X(4) + 0.05, 0, 1.75], { expr: "smile", wave: 0.92 + 0.05 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 3), headTilt: 7, look: 1 },
      hbHop(t, HB_T.reveal + 2.4, HB_T.reveal + 3.1, 0.10));
  else if (t < HB_T.nat) // menunjuk hebel besar ringan
    place(2, HB_DARTO, [X(5) + 1.20, 0, 2.45], { expr: "smile", wave: 0.90 + 0.05 * Math.sin(t * 5), tilt: 3 * Math.sin(t * 3), headTilt: 6, look: -1 });
  else if (t < HB_T.rata) // mengoles nat tipis
    place(2, HB_DARTO, [X(6) - 1.30, 0, 1.75], { expr: "smile", wave: hbSweep(t, 5.5, 0.80, 0.18), tilt: 4 * Math.sin(t * 3.4), headTilt: 8, look: 1 });
  else if (t < HB_T.merah) // dinding rata plester tipis
    place(2, HB_DARTO, [X(7) - 0.90, 0, 2.35], { expr: "smile", wave: hbSweep(t, 6, 0.82, 0.16), tilt: 3 * Math.sin(t * 3), headTilt: 6, look: 1 });
  else if (t < HB_T.kedap) place(2, HB_DARTO, hide, { scale: 0.01 }); // perbandingan jelek
  else if (t < HB_T.payoff) // mengoles lapisan kedap kaki dinding
    place(2, HB_DARTO, [X(9) - 0.95, 0, 1.75], { expr: "smile", wave: hbSweep(t, 6, 0.78, 0.18), tilt: 5 + 3 * Math.sin(t * 3.4), headTilt: 9, look: 1 });
  else if (t < HB_T.nota) // payoff rumah siap cat + keranjang uang
    place(2, HB_DARTO, [X(10) - 0.95, 0, 2.35], { expr: "smile", wave: hbSweep(t, 6.5, 0.82, 0.16), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: 1 },
      hbHop(t, HB_T.payoff + 4.0, HB_T.payoff + 4.7, 0.10));
  else if (t < HB_T.ongkir) // nota mahal, balik dari semen/upah
    place(2, HB_DARTO, [X(11) + 1.15, 0, 2.45], { expr: "smile", wave: hbSweep(t, 6, 0.80, 0.18), tilt: 3 * Math.sin(t * 3), headTilt: 6, look: -1 });
  else if (t < HB_T.twist) // mendorong gerobak ongkir
    place(2, HB_DARTO, [X(12) - 1.05 + 0.35 * Math.sin(t * 0.55), 0, 2.85], { expr: "smile", wave: hbSweep(t, 7, 0.74, 0.20), tilt: 6 + 3 * Math.sin(t * 4), headTilt: 7, look: 1 });
  else if (t < HB_T.menangis) place(2, HB_DARTO, hide, { scale: 0.01 }); // twist Tetangga
  else // penutup melambai di rumah lurusnya
    place(2, HB_DARTO, [X(14) + 1.45, 0, 2.35], { expr: "smile", wave: 0.96 + 0.05 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: -1 });
  // ---- AKU deadpan jaket hijau #15803d ----
  if (t < HB_T.aturan)
    place(1, HB_AKU, [X(0) - 1.05, 0, 2.65], { expr: "neutral", wave: 0.70 + 0.12 * Math.sin(t * 3.4), headTilt: -6, look: 1 });
  else if (t >= HB_T.naik && t < HB_T.reveal) // tukang kedua membawa hebel
    place(1, HB_AKU, [X(3) + 1.05, 0, 2.45], { expr: "neutral", wave: hbSweep(t, 6, 0.72, 0.18), headTilt: -5, look: -1 });
  else if (t >= HB_T.reveal && t < HB_T.banding)
    place(1, HB_AKU, [X(4) - 1.05, 0, 2.45], { expr: "neutral", wave: 0.58 + 0.14 * Math.sin(t * 3.4), headTilt: -6, look: 1 });
  else if (t >= HB_T.banding && t < HB_T.nat)
    place(1, HB_AKU, [X(5) - 1.18, 0, 2.55], { expr: "neutral", wave: 0.72 + 0.12 * Math.sin(t * 3.4), headTilt: -6, look: 1 });
  else if (t >= HB_T.merah && t < HB_T.kedap)
    place(1, HB_AKU, [X(8) - 1.08, 0, 2.55], { expr: "neutral", wave: 0.60 + 0.14 * Math.sin(t * 3.4), headTilt: -6, look: 1 });
  else if (t >= HB_T.payoff && t < HB_T.nota)
    place(1, HB_AKU, [X(10) + 1.45, 0, 2.55], { expr: "smile_closed", wave: 0.84 + 0.08 * Math.sin(t * 5), headTilt: -4, look: -1 });
  else if (t >= HB_T.nota && t < HB_T.ongkir)
    place(1, HB_AKU, [X(11) - 1.45, 0, 2.55], { expr: "neutral", wave: 0.68 + 0.12 * Math.sin(t * 3.4), headTilt: -6, look: 1 });
  else if (t >= HB_T.ongkir && t < HB_T.twist)
    place(1, HB_AKU, [X(12) + 1.65, 0, 2.65], { expr: "neutral", wave: 0.58 + 0.14 * Math.sin(t * 3.4), headTilt: -5, look: -1 });
  else if (t >= HB_T.menangis)
    place(1, HB_AKU, [X(14) + 0.15, 0, 2.65], { expr: "smile_closed", wave: 0.88 + 0.06 * Math.sin(t * 6), headTilt: -4, look: -1 });
  else place(1, HB_AKU, hide, { scale: 0.01 });
  // ---- TETANGGA oranye #a84a24 topi #7a2e22 ----
  if (t >= HB_T.aturan && t < HB_T.gabus) // aturan kampung bata merah
    place(3, HB_TETANGGA, [X(1) - 1.30, 0, 2.35], { expr: "stern", wave: hbSweep(t, 6, 0.80, 0.16), tilt: -4 + 3 * Math.sin(t * 4), headTilt: -6, look: 1 });
  else if (t >= HB_T.gabus && t < HB_T.naik) // gabus! memaku hebel jebol
    place(3, HB_TETANGGA, [X(2) + 0.20, 0, 1.25], { expr: "stern", wave: hbSweep(t, 8, 0.84, 0.14), tilt: 5 + 3 * Math.sin(t * 8), headTilt: 8, look: 1 });
  else if (t >= HB_T.merah && t < HB_T.kedap) // bangga bata merah + semen banyak
    place(3, HB_TETANGGA, [X(8) + 1.45, 0, 2.45], { expr: "smile", wave: 0.86 + 0.06 * Math.sin(t * 5), tilt: -3 + 3 * Math.sin(t * 3), headTilt: -5, look: -1 });
  else if (t >= HB_T.twist && t < HB_T.menangis) // meniru adukan tebal bangga
    place(3, HB_TETANGGA, [X(13) - 0.55, 0, 2.25], { expr: "smile", wave: hbSweep(t, 6.5, 0.84, 0.14), tilt: 3 * Math.sin(t * 3.4), headTilt: 6, look: 1 });
  else if (t >= HB_T.menangis) // menangis tangan ke mata, dinding miring
    place(3, HB_TETANGGA, [X(14) - 1.45, 0, 2.45], {
      expr: "pained", wave: 0.94 + 0.04 * Math.sin(t * 13),
      tilt: 5 * Math.sin(t * 9), headTilt: 8, look: 0 },
      hbHop(t, HB_T.menangis + 0.6, HB_T.menangis + 1.3, 0.09));
  else place(3, HB_TETANGGA, hide, { scale: 0.01 });
};
CT.shots([
  { id: "hook" }, { id: "aturan" }, { id: "gabus-paku" }, { id: "dinding-naik" },
  { id: "reveal" }, { id: "banding-ringan" }, { id: "nat-tipis" }, { id: "rata-tipis" },
  { id: "merah-semen" }, { id: "kedap-air" }, { id: "payoff" }, { id: "nota-mahal" },
  { id: "ongkir" }, { id: "twist-tebal" }, { id: "menangis-penutup" },
], hbInit, (t) => { hbFrame(t); });
CT.shots([
  { id: "hb-hook", fn(t: number) { void t; hbFrame(4.34); } },
  { id: "hb-gabus", fn(t: number) { void t; hbFrame(18.34); } },
  { id: "hb-nat", fn(t: number) { void t; hbFrame(46.34); } },
  { id: "hb-payoff", fn(t: number) { void t; hbFrame(74.34); } },
  { id: "hb-twist", fn(t: number) { void t; hbFrame(95.34); } },
], hbInit, (t, u, shot) => shot.fn(t));
