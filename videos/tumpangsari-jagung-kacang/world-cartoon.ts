// Dunia TUMPANGSARI-JAGUNG-KACANG (tahap STILL, sebelum VO): ladang kering
// lereng Pak Darto — barisan jagung tinggi bertongkol, hamparan kacang tanah
// rendah berbunga kuning di sela, X-ray bawah tanah bintil akar + ginofor/
// polong, panen sela, twist kacang Tetangga terlalu rapat kurus etiolasi.
// ATURAN TETAP + koreksi warna pengguna 16 Des 16:21 WIB: WARNA ALAMI SEMUA
// TIDAK NEON — hijau muted, tanah cokelat wajar, langit biru lembut siang,
// tongkol/bunga kuning wajar. Slide 0,35 close-up kata pemicu, perbandingan
// bagus dulu baru jelek, karakter ekspresif mulut tertutup, Aku jaket
// #15803d deadpan, Darto caping baju hijau, Tetangga oranye #a84a24 topi
// #7a2e22, tanpa papan payoff/diagram/caption besar/THREE.Points, dof=0.
// BENTUK KERAS: jagung batang beruas daun panjang melengkung, bunga jantan
// pucuk, tongkol oval kuning berambut kelobot hijau; kacang tanah rumpun
// rendah daun majemuk anak daun oval berpasangan, bunga kuning kecil,
// polong cokelat muda berpinggang; X-ray penampang tanah akar bintil +
// ginofor menembus tanah polong di bawah permukaan.
type TkCamPose = { pos: P3; tgt: P3; fov: number; roll: number };
type TkMats = { [k: string]: THREE.Material };
type TkV3 = [number, number, number];
const TK: {
  st?: ReturnType<typeof CT.stage>; caping?: THREE.Mesh;
  tears?: THREE.Mesh[]; birds?: THREE.Group[]; clouds?: THREE.Group[];
  butterfly?: THREE.Group; rain?: THREE.Group; bunch?: THREE.Group;
  scaleBeam?: THREE.Group; hoe?: THREE.Group;
} = {};
const TK_DARTO = { jacket: "#4f6f4a", pants: "#7a5230", boots: "#ffe2c2", hat: "hair", cap: "#8a8a8a", hair: "#8a8a8a", skin: "#ffe2c2" };
const TK_AKU = { jacket: "#15803d", pants: "#1e3a5f", boots: "#ffe2c2", hat: "cap", cap: "#15803d", hair: "#1a1a1a", skin: "#ffe2c2" };
const TK_TETANGGA = { jacket: "#a84a24", pants: "#263238", boots: "#ffe2c2", hat: "cap", cap: "#7a2e22", hair: "#1a1a1a", skin: "#ffe2c2" };
type TkFront = { expr?: string; mode?: string; wave?: number; tilt?: number; headTilt?: number; look?: number; phase?: number; scale?: number; walk?: [number, number] };
const tkClamp01 = (x: number) => Math.min(1, Math.max(0, x));
const tkSmooth = (x: number) => { const u = tkClamp01(x); return u * u * (3 - 2 * u); };
const tkLerp = (a: number, b: number, u: number) => a + (b - a) * u;
const tkLerp3 = (a: P3, b: P3, u: number): P3 => [tkLerp(a[0], b[0], u), tkLerp(a[1], b[1], u), tkLerp(a[2], b[2], u)];
const tkRand = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
const tkSweep = (t: number, freq = 6, base = 0.62, amp = 0.26) => base + amp * Math.sin(t * freq);
const tkHop = (t: number, t0: number, t1: number, h: number) => {
  const u = (t - t0) / (t1 - t0); return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0;
};
const tkMat4 = (x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw),
    new THREE.Vector3(sx, sy, sz));
const tkEuler4 = (x: number, y: number, z: number, ex: number, ey: number, ez: number,
  sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(ex, ey, ez, "YXZ")),
    new THREE.Vector3(sx, sy, sz));
// 15 scene x 7 dtk = 105 dtk perkiraan; panel di 62% scene (+4,34 dtk).
// TK_T dari awal beat VO nyata (99,323 dtk); menangis=beat15+16+17.
const TK_T = { hook: 0, sendiri: 6.4, berebut: 11.89, tinggi: 16.73, reveal: 24.391, cahaya: 28.811, tertutup: 34.531, bintil: 40.061, polong: 47.091, jemur: 53.461, panen: 58.941, payoff: 66.421, benih: 71.331, twist: 77.232, menangis: 83.742, end: 99.323 };
// Pusat set tiap panel di sumbu x (jarak 7, kamera vertikal sempit).
const tkX = (i: number) => -28 + i * 7;
const tkSoilTex = () => CT.paint.ctex("tk-soil", 256, 256, (g, r) => {
  g.fillStyle = "#8a6f52"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = `rgba(${104 + r() * 44},${82 + r() * 34},${52 + r() * 22},${0.14 + r() * 0.28})`;
    g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 4, 0, 7); g.fill();
  }
  for (let i = 0; i < 40; i++) { // kerikil kecil
    g.fillStyle = `rgba(${150 + r() * 40},${132 + r() * 30},${104 + r() * 24},${0.35 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 2 + r() * 5, 1.5 + r() * 3, r() * 3, 0, 7); g.fill();
  }
});
const tkWoodTex = () => CT.paint.ctex("tk-wood", 256, 256, (g, r) => {
  g.fillStyle = "#8a7358"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 46; i++) {
    g.strokeStyle = `rgba(${92 + r() * 34},${72 + r() * 26},50,${0.35 + r() * 0.4})`; g.lineWidth = 1 + r() * 3;
    const y = r() * 256; g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(80, y + (r() - 0.5) * 14, 170, y + (r() - 0.5) * 14, 256, y); g.stroke();
  }
});
// Tongkol jagung: biji kuning wajar berbaris, tidak menyala/neon.
const tkCobTex = () => CT.paint.ctex("tk-cob", 128, 256, (g, r) => {
  g.fillStyle = "#c9a44e"; g.fillRect(0, 0, 128, 256);
  for (let row = 0; row < 16; row++) for (let col = 0; col < 8; col++) {
    const x = 8 + col * 15 + (row % 2) * 4, y = 8 + row * 15;
    g.fillStyle = `rgba(${214 + r() * 26},${172 + r() * 30},${78 + r() * 30},0.95)`;
    g.beginPath(); g.ellipse(x, y, 6.2, 6.8, 0, 0, 7); g.fill();
    g.fillStyle = "rgba(146,104,44,0.55)";
    g.beginPath(); g.ellipse(x + 2, y + 3, 4.5, 3.5, 0, 0, 7); g.fill();
  }
});
// Polong kacang: cokelat muda bertekstur jaring/urat.
const tkPodTex = () => CT.paint.ctex("tk-pod", 128, 128, (g, r) => {
  g.fillStyle = "#b99a6e"; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = `rgba(${128 + r() * 40},${96 + r() * 30},${58 + r() * 22},${0.30 + r() * 0.35})`;
    g.lineWidth = 1 + r() * 1.6;
    const x = r() * 128, y = r() * 128;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 36, y + (r() - 0.5) * 36); g.stroke();
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(${150 + r() * 44},${116 + r() * 34},${72 + r() * 26},${0.18 + r() * 0.26})`;
    g.beginPath(); g.arc(r() * 128, r() * 128, 0.8 + r() * 2.2, 0, 7); g.fill();
  }
});
const tkOvalGeo = new THREE.SphereGeometry(1, 12, 9);
const tkLeafGeo = new THREE.SphereGeometry(1, 12, 8);
type TkBatch = ReturnType<typeof CT.batch>;
const tkBox = (b: TkBatch, m: THREE.Material, x: number, y: number, z: number,
  sx: number, sy: number, sz: number, yaw = 0) =>
  b.add(new THREE.BoxGeometry(sx, sy, sz), m, tkMat4(x, y, z, 1, 1, 1, yaw));
const tkBoxSeg = (b: TkBatch, m: THREE.Material, p0: TkV3, p1: TkV3, w: number) => {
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
// ---- JAGUNG: batang beruas tinggi, daun panjang melengkung, tongkol ----
// opts: cob (tongkol besar), pale (pucat), lush (daun rapat rimbun), s skala.
const tkCorn = (b: TkBatch, M: TkMats, x: number, z: number, s = 1,
  opts: { cob?: boolean; pale?: boolean; lush?: boolean; seed?: number } = {}) => {
  const seed = opts.seed ?? Math.round(x * 10 + z * 7);
  const stemM = opts.pale ? M.cornStemPale : M.cornStem;
  const leafM = opts.pale ? M.cornLeafPale : M.cornLeaf;
  const leafM2 = opts.pale ? M.cornLeafPale : M.cornLeafLight;
  const H = 2.75 * s;
  b.add(new THREE.CylinderGeometry(0.038 * s, 0.062 * s, H, 9), stemM, tkMat4(x, H / 2, z, 1, 1, 1));
  for (let i = 1; i <= 6; i++) // ruas batang
    b.add(new THREE.CylinderGeometry(0.052 * s, 0.052 * s, 0.045 * s, 9), M.cornNode,
      tkMat4(x, (H / 7) * i, z, 1, 1, 1));
  // akar tunjang di pangkal
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + seed;
    tkBoxSeg(b, M.root, [x, 0.30 * s, z],
      [x + Math.cos(a) * 0.30 * s, 0.02, z + Math.sin(a) * 0.30 * s], 0.030 * s);
  }
  // daun panjang melengkung menjuntai, selang-seling kiri-kanan
  const nLeaf = opts.lush ? 8 : 7;
  for (let i = 0; i < nLeaf; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const y = (0.55 + i * (2.0 / nLeaf)) * s;
    const len = (1.02 - Math.abs(i - nLeaf / 2) * 0.05) * s * (opts.lush ? 1.10 : 1);
    const droop = 0.34 + (i % 3) * 0.10;
    const yaw = (tkRand(seed * 13 + i) - 0.5) * 0.95;
    b.add(tkLeafGeo, i % 3 === 0 ? leafM2 : leafM,
      tkEuler4(x + side * len * 0.46, y + len * 0.10, z + Math.sin(yaw) * len * 0.3,
        0, yaw, side * -droop, len * 0.54, 0.082 * s, 0.042 * s));
  }
  // bunga jantan di pucuk: malai bercabang cokelat muda
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + seed * 0.7;
    tkBoxSeg(b, M.tassel, [x, H - 0.05 * s, z],
      [x + Math.cos(a) * 0.15 * s, H + (0.24 - (i % 3) * 0.05) * s, z + Math.sin(a) * 0.15 * s], 0.026 * s);
  }
  tkBoxSeg(b, M.tassel, [x, H - 0.05 * s, z], [x + 0.03 * s, H + 0.36 * s, z], 0.030 * s);
  if (opts.cob !== false) {
    // tongkol oval kuning berambut, kelobot hijau membuka di pangkal
    const side = seed % 2 === 0 ? 1 : -1;
    const cy = 1.42 * s, cxp = x + side * 0.24 * s;
    tkBoxSeg(b, stemM, [x, cy - 0.34 * s, z], [cxp, cy - 0.18 * s, z + 0.05 * s], 0.035 * s);
    b.add(tkOvalGeo, M.cob, tkEuler4(cxp, cy, z + 0.06 * s, 0, 0, side * -0.42,
      0.170 * s, 0.38 * s, 0.170 * s));
    for (let i = 0; i < 4; i++) { // kelobot
      const a = -0.7 + i * 0.45;
      b.add(tkLeafGeo, leafM, tkEuler4(cxp + Math.sin(a) * 0.13 * s, cy - 0.30 * s, z + 0.06 * s,
        0, a * 0.5, side * -0.9 + a * 0.4, 0.24 * s, 0.045 * s, 0.075 * s));
    }
    for (let i = 0; i < 5; i++) // rambut tongkol
      tkBoxSeg(b, M.silk, [cxp + side * 0.10 * s, cy + 0.30 * s, z + 0.06 * s],
        [cxp + side * (0.20 + i * 0.035) * s, cy + (0.48 - i * 0.04) * s, z + (0.02 + i * 0.02) * s], 0.011 * s);
  }
};
// ---- KACANG TANAH: rumpun rendah, daun majemuk oval berpasangan ----
// opts: flowers, pale (pucat), etiolated (kurus memanjang), s skala.
const tkPeanut = (b: TkBatch, M: TkMats, x: number, z: number, s = 1,
  opts: { flowers?: boolean; pale?: boolean; etiolated?: boolean; seed?: number; baseY?: number } = {}) => {
  const baseY = opts.baseY ?? 0;
  const seed = opts.seed ?? Math.round(x * 17 + z * 11);
  const leafM = opts.pale || opts.etiolated ? M.peanutLeafPale : M.peanutLeaf;
  const leafM2 = opts.pale || opts.etiolated ? M.peanutLeafPale : M.peanutLeafLight;
  const nBr = opts.etiolated ? 5 : 7;
  for (let i = 0; i < nBr; i++) {
    const a = (i / nBr) * Math.PI * 2 + tkRand(seed + i) * 0.7;
    const reach = (opts.etiolated ? 0.30 : 0.46) * s;
    const hgt = (opts.etiolated ? 0.78 : 0.38) * s * (0.8 + tkRand(seed * 3 + i) * 0.45);
    const ex = x + Math.cos(a) * reach, ez = z + Math.sin(a) * reach * 0.8;
    tkBoxSeg(b, opts.etiolated ? M.peanutStemPale : M.peanutStem,
      [x, baseY + 0.03, z], [ex, baseY + hgt, ez], (opts.etiolated ? 0.020 : 0.028) * s);
    // daun majemuk: tangkai + 2 pasang anak daun oval
    const pairs = opts.etiolated ? 2 : 3;
    for (let p = 0; p < pairs; p++) {
      const u = 0.45 + p * 0.27;
      const px = x + (ex - x) * u, py = baseY + 0.03 + (hgt - 0.03) * u + 0.05 * s, pz = z + (ez - z) * u;
      for (const sgn of [-1, 1]) {
        const la = a + sgn * 0.85;
        b.add(tkLeafGeo, (i + p) % 3 === 0 ? leafM2 : leafM,
          tkEuler4(px + Math.cos(la) * 0.13 * s, py + 0.02 * s, pz + Math.sin(la) * 0.10 * s,
            0.25 * sgn, -la, sgn * 0.35,
            (opts.etiolated ? 0.105 : 0.145) * s, 0.030 * s, 0.085 * s));
      }
    }
    if (opts.flowers && i % 2 === 0) { // bunga kuning kecil di ketiak daun bawah
      const fx = x + Math.cos(a) * reach * 0.55, fz = z + Math.sin(a) * reach * 0.45;
      b.add(tkOvalGeo, M.flowerYellow, tkEuler4(fx, baseY + 0.20 * s, fz, 0, 0, 0,
        0.075 * s, 0.055 * s, 0.045 * s));
      b.add(tkOvalGeo, M.flowerCore, tkEuler4(fx, baseY + 0.20 * s, fz + 0.035 * s, 0, 0, 0,
        0.035 * s, 0.035 * s, 0.025 * s));
    }
  }
};
// Polong kacang berpinggang: dua benjolan + ujung runcing.
const tkPod = (b: TkBatch, M: TkMats, x: number, y: number, z: number, s = 1, yaw = 0) => {
  const cos = Math.cos(yaw), sin = Math.sin(yaw);
  const at = (dx: number, dy: number): TkV3 => [x + dx * cos, y + dy, z - dx * sin];
  let p = at(-0.11 * s, 0);
  b.add(tkOvalGeo, M.pod, tkEuler4(p[0], p[1], p[2], 0, yaw, 0, 0.115 * s, 0.095 * s, 0.095 * s));
  p = at(0.10 * s, 0.01 * s);
  b.add(tkOvalGeo, M.pod, tkEuler4(p[0], p[1], p[2], 0, yaw, 0, 0.125 * s, 0.100 * s, 0.100 * s));
  p = at(0.24 * s, 0.02 * s);
  b.add(new THREE.ConeGeometry(0.045 * s, 0.14 * s, 9), M.pod,
    tkEuler4(p[0], p[1], p[2], 0, yaw, -Math.PI / 2, 1, 1, 1));
  p = at(-0.23 * s, 0);
  tkBoxSeg(b, M.peanutStem, [p[0], p[1], p[2]], [x - 0.30 * s * cos, y + 0.06 * s, z + 0.30 * s * sin], 0.016 * s);
};
const tkPodPile = (b: TkBatch, M: TkMats, cx: number, cy: number, cz: number, n: number, spread = 0.42, s = 1) => {
  for (let i = 0; i < n; i++) {
    const a = tkRand(i * 31 + Math.round(cx * 10)) * Math.PI * 2;
    const rr = spread * Math.sqrt(tkRand(i * 17 + 5));
    tkPod(b, M, cx + Math.cos(a) * rr, cy + (i % 3) * 0.055 * s, cz + Math.sin(a) * rr * 0.75,
      s * (0.9 + tkRand(i * 7) * 0.25), tkRand(i * 13) * Math.PI);
  }
};
// Karung gembung berikat tali (panen/benih/pupuk dibedakan warna pita).
const tkSack = (b: TkBatch, M: TkMats, x: number, z: number, band: THREE.Material, s = 1, open = false) => {
  b.add(tkOvalGeo, M.sack, tkEuler4(x, 0.34 * s, z, 0, 0, 0, 0.40 * s, 0.36 * s, 0.34 * s));
  b.add(new THREE.CylinderGeometry(0.24 * s, 0.30 * s, 0.20 * s, 13), M.sack,
    tkMat4(x, 0.72 * s, z, 1, 1, 1));
  if (open) {
    b.add(new THREE.CylinderGeometry(0.25 * s, 0.25 * s, 0.05 * s, 13), M.pod,
      tkMat4(x, 0.80 * s, z, 1, 1, 1));
  } else {
    b.add(new THREE.TorusGeometry(0.17 * s, 0.035 * s, 8, 16), band,
      tkEuler4(x, 0.80 * s, z, Math.PI / 2, 0, 0, 1, 1, 1));
    b.add(tkOvalGeo, M.sack, tkEuler4(x, 0.90 * s, z, 0, 0, 0.25, 0.15 * s, 0.13 * s, 0.13 * s));
  }
  tkBox(b, band, x, 0.42 * s, z + 0.335 * s, 0.46 * s, 0.13 * s, 0.03);
};
const tkBasket = (b: TkBatch, M: TkMats, cx: number, cz: number, s = 1) => {
  b.add(new THREE.CylinderGeometry(0.54 * s, 0.40 * s, 0.52 * s, 16), M.crate,
    tkMat4(cx, 0.26 * s, cz, 1, 1, 1));
  b.add(new THREE.TorusGeometry(0.54 * s, 0.045 * s, 8, 20), M.woodDark,
    tkEuler4(cx, 0.52 * s, cz, Math.PI / 2, 0, 0, 1, 1, 1));
  for (let i = 0; i < 3; i++)
    b.add(new THREE.TorusGeometry((0.47 - i * 0.035) * s, 0.022 * s, 7, 18), M.woodDark,
      tkEuler4(cx, (0.16 + i * 0.15) * s, cz, Math.PI / 2, 0, 0, 1, 1, 1));
};
const tkMoneyBasket = (b: TkBatch, M: TkMats, cx: number, cz: number) => {
  tkBasket(b, M, cx, cz);
  for (let i = 0; i < 9; i++) {
    const a = i * 0.85, rr = i === 0 ? 0 : 0.27;
    tkBox(b, i % 2 ? M.money : M.moneyAlt, cx + Math.cos(a) * rr, 0.58 + (i % 3) * 0.045,
      cz + Math.sin(a) * rr, 0.46, 0.035, 0.24, a);
  }
  for (let i = 0; i < 6; i++)
    b.add(new THREE.CylinderGeometry(0.085, 0.085, 0.03, 12), M.coin,
      tkMat4(cx + 0.74 + (i % 3) * 0.10, 0.03 + Math.floor(i / 3) * 0.035, cz + 0.18, 1, 1, 1));
};
// Tampah anyaman bundar di atas kaki kayu rendah (jemur polong).
const tkTampah = (b: TkBatch, M: TkMats, cx: number, cz: number, r = 0.95) => {
  for (const dx of [-r * 0.55, r * 0.55]) for (const dz of [-r * 0.4, r * 0.4])
    tkBox(b, M.woodDark, cx + dx, 0.26, cz + dz, 0.09, 0.52, 0.09);
  b.add(new THREE.CylinderGeometry(r, r * 0.92, 0.07, 22), M.crate, tkMat4(cx, 0.56, cz, 1, 1, 1));
  b.add(new THREE.TorusGeometry(r, 0.04, 8, 26), M.woodDark, tkEuler4(cx, 0.60, cz, Math.PI / 2, 0, 0, 1, 1, 1));
  for (let i = 1; i <= 3; i++)
    b.add(new THREE.TorusGeometry(r * (0.32 * i), 0.016, 6, 24), M.wood,
      tkEuler4(cx, 0.605, cz, Math.PI / 2, 0, 0, 1, 1, 1));
};
const tkTree = (b: TkBatch, M: TkMats, x: number, z: number, s: number, seed: number) => {
  b.add(new THREE.CylinderGeometry(0.13 * s, 0.20 * s, 1.9 * s, 9), M.trunk, tkMat4(x, 0.95 * s, z, 1, 1, 1));
  for (let i = 0; i < 5; i++) {
    const a = i * 1.35 + seed;
    b.add(new THREE.SphereGeometry(1, 12, 9), i % 2 ? M.treeLeafLight : M.treeLeaf,
      tkMat4(x + Math.cos(a) * 0.55 * s, (2.25 + (i % 2) * 0.42) * s, z + Math.sin(a) * 0.42 * s,
        0.85 * s, 0.70 * s, 0.75 * s));
  }
};
// Guludan/gundukan barisan tanam di petak tanah.
const tkRidges = (b: TkBatch, M: TkMats, cx: number, rows: number[] = [-1.7, -0.55, 0.6, 1.65]) => {
  for (const rz of rows)
    b.add(new THREE.CylinderGeometry(0.30, 0.34, 6.2, 12), M.soilDark,
      tkEuler4(cx, 0.02, rz, 0, 0, Math.PI / 2, 1, 0.55, 1));
};
// Penampang X-ray bawah tanah: balok tanah berlapis muka depan terbuka,
// tanaman di atas permukaan (y permukaan = topY), akar/polng di muka.
const tkXrayBlock = (b: TkBatch, M: TkMats, cx: number, cz: number, w: number, topY: number) => {
  const depth = topY + 0.55;
  tkBox(b, M.soilCut, cx, topY - depth / 2, cz, w, depth, 0.55);
  // lapisan tanah: pita gelap-terang di muka depan
  const layers: [number, THREE.Material][] = [[0.16, M.soilDark], [0.42, M.soilCutDark], [0.72, M.soilCut], [1.02, M.soilCutDark]];
  for (const [dy, m] of layers)
    if (topY - dy > -0.45) tkBox(b, m, cx, topY - dy, cz + 0.285, w - 0.06, 0.10, 0.03);
  // kerikil + pori di muka penampang
  for (let i = 0; i < 42; i++) {
    const px = cx - w / 2 + 0.25 + tkRand(i * 23 + Math.round(cx)) * (w - 0.5);
    const py = -0.38 + tkRand(i * 29 + 3) * (topY + 0.30);
    b.add(tkOvalGeo, i % 3 ? M.soilCutDark : M.pebble,
      tkEuler4(px, py, cz + 0.29, 0, 0, 0, 0.05 + tkRand(i * 7) * 0.06, 0.04, 0.025));
  }
  // bingkai kayu penampang + permukaan tanah berumput tipis
  tkBox(b, M.woodDark, cx - w / 2 - 0.05, topY - depth / 2, cz + 0.10, 0.10, depth + 0.12, 0.75);
  tkBox(b, M.woodDark, cx + w / 2 + 0.05, topY - depth / 2, cz + 0.10, 0.10, depth + 0.12, 0.75);
  tkBox(b, M.woodDark, cx, -0.52, cz + 0.10, w + 0.20, 0.10, 0.75);
  tkBox(b, M.grass, cx, topY + 0.035, cz, w + 0.15, 0.07, 0.85);
};

const tkInit = (w: World) => {
  const st = TK.st = CT.stage(w, { light: "day" });
  const M: TkMats = {
    grass: CT.mat("tk-grass", { color: "#5d7a52", emissive: "#36452e" }),
    grassDark: CT.mat("tk-grass-dark", { color: "#4f6b48", emissive: "#2e3e28" }),
    soil: CT.mat("tk-soil-mat", { color: "#cbb69c", emissive: "#463826", map: tkSoilTex() }),
    soilDark: CT.mat("tk-soil-dark", { color: "#a89278", emissive: "#362a1e", map: tkSoilTex() }),
    soilDry: CT.mat("tk-soil-dry", { color: "#c2ab8a", emissive: "#554636", map: tkSoilTex() }),
    soilMoist: CT.mat("tk-soil-moist", { color: "#8a7358", emissive: "#2e2418", map: tkSoilTex() }),
    soilCut: CT.mat("tk-soil-cut", { color: "#a3805e", emissive: "#46341f" }),
    soilCutDark: CT.mat("tk-soil-cut-dark", { color: "#7d5f42", emissive: "#33261a" }),
    pebble: CT.mat("tk-pebble", { color: "#b3a58e", emissive: "#554c3e" }),
    path: CT.mat("tk-path", { color: "#a08d76", emissive: "#554636" }),
    cornStem: CT.mat("tk-corn-stem", { color: "#6d8a52", emissive: "#36452a" }),
    cornStemPale: CT.mat("tk-corn-stem-pale", { color: "#9aa873", emissive: "#4c5436" }),
    cornNode: CT.mat("tk-corn-node", { color: "#87a05e", emissive: "#424e2c" }),
    cornLeaf: CT.mat("tk-corn-leaf", { color: "#55704c", emissive: "#2c3a26" }),
    cornLeafLight: CT.mat("tk-corn-leaf-light", { color: "#68855a", emissive: "#36452c" }),
    cornLeafPale: CT.mat("tk-corn-leaf-pale", { color: "#93a06e", emissive: "#485234" }),
    tassel: CT.mat("tk-tassel", { color: "#b39c6e", emissive: "#5d4e34" }),
    cob: CT.mat("tk-cob-mat", { color: "#ffd98a", emissive: "#7a5a1e", map: tkCobTex() }),
    silk: CT.mat("tk-silk", { color: "#c4a878", emissive: "#65543a" }),
    peanutStem: CT.mat("tk-peanut-stem", { color: "#6d7a4e", emissive: "#364028" }),
    peanutStemPale: CT.mat("tk-peanut-stem-pale", { color: "#a8ad7e", emissive: "#545838" }),
    peanutLeaf: CT.mat("tk-peanut-leaf", { color: "#4f7348", emissive: "#283a24" }),
    peanutLeafLight: CT.mat("tk-peanut-leaf-light", { color: "#5f8554", emissive: "#2e4228" }),
    peanutLeafPale: CT.mat("tk-peanut-leaf-pale", { color: "#9aa873", emissive: "#4c5436" }),
    flowerYellow: CT.mat("tk-flower-yellow", { color: "#d9b95e", emissive: "#6b5a26" }),
    flowerCore: CT.mat("tk-flower-core", { color: "#c48a3e", emissive: "#64441e" }),
    pod: CT.mat("tk-pod-mat", { color: "#e8d3ae", emissive: "#65543a", map: tkPodTex() }),
    podMold: CT.mat("tk-pod-mold", { color: "#7d7a68", emissive: "#3d3a30", map: tkPodTex() }),
    root: CT.mat("tk-root", { color: "#cbb894", emissive: "#65543a" }),
    nodule: CT.mat("tk-nodule", { color: "#c48a72", emissive: "#644236" }),
    peg: CT.mat("tk-peg", { color: "#a8ad7e", emissive: "#4c5436" }),
    weed: CT.mat("tk-weed", { color: "#7a8a58", emissive: "#3d462c" }),
    wood: CT.mat("tk-wood-mat", { color: "#d3bd9e", emissive: "#4d3d2c", map: tkWoodTex() }),
    woodDark: CT.mat("tk-wood-dark", { color: "#a68d6e", emissive: "#362a1e", map: tkWoodTex() }),
    sack: CT.mat("tk-sack", { color: "#8f7c5e", emissive: "#3a3022" }),
    sackBandGreen: CT.mat("tk-sack-band-green", { color: "#5a6d4c", emissive: "#2c3626" }),
    sackBandBlue: CT.mat("tk-sack-band-blue", { color: "#546a74", emissive: "#2c383e" }),
    sackBandRed: CT.mat("tk-sack-band-red", { color: "#9c5548", emissive: "#4d2c26" }),
    crate: CT.mat("tk-crate", { color: "#bfa27e", emissive: "#463826", map: tkWoodTex() }),
    money: CT.mat("tk-money", "#5a6d4c"), moneyAlt: CT.mat("tk-money-alt", "#ae925e"),
    coin: CT.mat("tk-coin", { color: "#c9a45c", emissive: "#6b5326" }),
    metal: CT.mat("tk-metal", { color: "#b8c0c4", emissive: "#555e64" }),
    metalDark: CT.mat("tk-metal-dark", { color: "#626a70", emissive: "#2c3134" }),
    bucket: CT.mat("tk-bucket", { color: "#546a74", emissive: "#2c383e" }),
    bucketRed: CT.mat("tk-bucket-red", { color: "#9c5548", emissive: "#4d2c26" }),
    water: CT.mat("tk-water", { color: "#7d9aa4", emissive: "#3d4e54" }),
    rain: CT.mat("tk-rain", { color: "#a8c4cc", emissive: "#546a72" }),
    sunRay: CT.mat("tk-sun-ray", { color: "#e8d9a0", emissive: "#8d7d4a" }),
    caping: CT.mat("tk-caping", "#b3a37e"),
    tear: CT.mat("tk-tear", { color: "#8fb4c0", emissive: "#465e66" }),
    cloud: CT.mat("tk-cloud", { color: "#ffffff", emissive: "#8d979e" }),
    cloudGrey: CT.mat("tk-cloud-grey", { color: "#c9ced2", emissive: "#6b7278" }),
    sun: CT.mat("tk-sun", "#e3cf96"),
    hill: CT.mat("tk-hill", { color: "#4c6547", emissive: "#33402e" }),
    hillFar: CT.mat("tk-hill-far", { color: "#5f7a58", emissive: "#424f3e" }),
    treeLeaf: CT.mat("tk-tree-leaf", { color: "#4c6547", emissive: "#2c3824" }),
    treeLeafLight: CT.mat("tk-tree-leaf-light", { color: "#5f7a52", emissive: "#36452c" }),
    trunk: CT.mat("tk-trunk", { color: "#b39c7e", emissive: "#3d342a", map: tkWoodTex() }),
    flowerPink: CT.mat("tk-flower-pink", { color: "#c48a94", emissive: "#64464c" }),
    bird: CT.mat("tk-bird", { color: "#546a74", emissive: "#2c383e" }),
    butterfly: CT.mat("tk-butterfly", { color: "#c48a5c", emissive: "#64462e" }),
    shade: CT.mat("tk-shade", { color: "#3d4c3a", emissive: "#1e261c" }),
  };
  const b = CT.batch();
  // ---- TANAH luas, jalan depan, bukit + pohon latar, bumbu tepi ----
  const ground = new THREE.Mesh(new THREE.BoxGeometry(150, 0.5, 48), M.grass);
  ground.position.set(21, -0.27, -6); ground.receiveShadow = true; st.add(ground);
  const road = new THREE.Mesh(new THREE.BoxGeometry(150, 0.07, 2.1), M.path);
  road.position.set(21, 0.015, 5.6); road.receiveShadow = true; st.add(road);
  for (const [hx, hz, hs, hm] of [[-34, -19, 13, M.hillFar], [-8, -21, 16, M.hill], [20, -20, 15, M.hillFar], [48, -21, 16, M.hill], [76, -19, 13, M.hillFar]] as [number, number, number, THREE.Material][])
    b.add(new THREE.SphereGeometry(1, 18, 12), hm, tkMat4(hx, -1.4, hz, hs, hs * 0.32, hs * 0.5));
  for (let i = 0; i < 15; i++) {
    tkTree(b, M, tkX(i) - 3.3, -6.6 - (i % 3), 1.10 + (i % 4) * 0.15, i * 1.7);
    tkTree(b, M, tkX(i) + 3.4, -7.6 - ((i + 1) % 3), 0.95 + (i % 3) * 0.17, i * 2.3);
    // petak ladang tiap set (panel X-ray 8/9 tanahnya balok penampang)
    if (i !== 7 && i !== 8) {
      tkBox(b, i === 1 ? M.soilDry : M.soil, tkX(i), 0.045, 0.2, 6.5, 0.09, 5.9);
      tkRidges(b, M, tkX(i));
    }
    for (let k = 0; k < 6; k++) {
      const gx = tkX(i) - 2.9 + tkRand(i * 31 + k) * 5.8, gz = 3.45 + tkRand(i * 17 + k) * 0.6;
      b.add(tkOvalGeo, k % 2 ? M.grassDark : M.treeLeafLight, tkMat4(gx, 0.07, gz, 0.15, 0.075, 0.12));
      if (k % 3 === 0) b.add(new THREE.SphereGeometry(0.05, 8, 7), k % 2 ? M.flowerPink : M.flowerYellow, tkMat4(gx + 0.08, 0.20, gz, 1, 1, 1));
    }
  }
  const cornRow = (cx: number, z: number, s: number, opts: { cob?: boolean; pale?: boolean; lush?: boolean } = {}) => {
    for (const dx of [-2.35, -1.15, 0.05, 1.25, 2.4])
      tkCorn(b, M, cx + dx, z + (tkRand(cx + dx) - 0.5) * 0.22, s * (0.92 + tkRand(dx * 7 + cx) * 0.16), opts);
  };
  const peanutRow = (cx: number, z: number, s: number, opts: { flowers?: boolean; pale?: boolean; etiolated?: boolean } = {}) => {
    for (const dx of [-2.45, -1.65, -0.85, -0.05, 0.75, 1.55, 2.35])
      tkPeanut(b, M, cx + dx, z + (tkRand(cx - dx) - 0.5) * 0.18, s, { flowers: true, ...opts });
  };

  // ===== 1 HOOK: jagung tinggi + kacang rendah di sela =====
  {
    const cx = tkX(0);
    cornRow(cx, -2.15, 0.92); cornRow(cx, -1.05, 1.0);
    peanutRow(cx, 0.05, 1.05); peanutRow(cx, 1.05, 0.95);
    tkSack(b, M, cx + 2.65, 2.15, M.sackBandGreen, 0.9);
    tkBasket(b, M, cx - 2.65, 2.1, 0.9); tkPodPile(b, M, cx - 2.65, 0.52, 2.1, 7, 0.30, 0.9);
  }
  // ===== 2 JAGUNG SENDIRIAN: monokultur tanah gundul retak =====
  {
    const cx = tkX(1);
    cornRow(cx, -1.85, 0.95, { pale: true }); cornRow(cx, -0.55, 1.0, { pale: true });
    // tanah kosong retak kering + gulma jarang
    for (let i = 0; i < 16; i++) {
      const px = cx - 2.8 + tkRand(i * 19) * 5.6, pz = 0.35 + tkRand(i * 23) * 2.2;
      tkBoxSeg(b, M.soilCutDark, [px, 0.13, pz], [px + 0.45 + tkRand(i * 7) * 0.5, 0.13, pz + (tkRand(i * 11) - 0.5) * 0.4], 0.035);
      tkBoxSeg(b, M.soilCutDark, [px + 0.3, 0.13, pz], [px + 0.55, 0.13, pz + 0.35], 0.028);
    }
    for (let i = 0; i < 9; i++) {
      const px = cx - 2.6 + tkRand(i * 29) * 5.2, pz = 0.5 + tkRand(i * 13) * 1.9;
      for (let k = 0; k < 4; k++)
        tkBoxSeg(b, M.weed, [px, 0.10, pz], [px + (k - 1.5) * 0.11, 0.42 + tkRand(i + k) * 0.16, pz + (tkRand(k * 7 + i) - 0.5) * 0.16], 0.022);
    }
    tkSack(b, M, cx - 2.6, 2.2, M.sackBandBlue, 0.9);
  }
  // ===== 3 BEREBUT PUPUK: Tetangga menuduh, karung pupuk di sela =====
  {
    const cx = tkX(2);
    cornRow(cx, -1.65, 0.98); peanutRow(cx, -0.35, 1.0); peanutRow(cx, 0.85, 0.92);
    tkSack(b, M, cx + 0.15, 1.75, M.sackBandBlue, 1.15, true);
    tkSack(b, M, cx + 1.05, 1.95, M.sackBandBlue, 0.95);
    b.add(new THREE.CylinderGeometry(0.27, 0.21, 0.40, 13), M.bucket, tkMat4(cx - 0.75, 0.20, 1.95, 1, 1, 1));
    // butiran pupuk tumpah di tanah dekat karung
    for (let i = 0; i < 14; i++)
      b.add(new THREE.SphereGeometry(0.035, 7, 6), M.pebble,
        tkMat4(cx - 0.15 + tkRand(i * 17) * 0.8, 0.13, 2.25 + tkRand(i * 19) * 0.35, 1, 0.7, 1));
  }
  // ===== 4 TETAP TINGGI: tongkol besar CU, tanah tertutup =====
  {
    const cx = tkX(3);
    cornRow(cx, -2.0, 0.95);
    tkCorn(b, M, cx - 1.55, -0.75, 1.22, { seed: 4 });
    tkCorn(b, M, cx + 1.65, -0.85, 1.16, { seed: 7 });
    tkCorn(b, M, cx + 0.05, -1.15, 1.05, { seed: 9 });
    peanutRow(cx, 0.55, 1.1); peanutRow(cx, 1.55, 1.0);
  }
  // ===== 5 REVEAL: Darto di antara jagung dan kacang =====
  {
    const cx = tkX(4);
    cornRow(cx, -1.9, 0.95);
    tkCorn(b, M, cx - 1.75, -0.65, 1.12, { seed: 12 });
    tkCorn(b, M, cx + 1.85, -0.65, 1.12, { seed: 15 });
    peanutRow(cx, 0.75, 1.05);
    tkPeanut(b, M, cx - 0.15, 1.75, 1.35, { flowers: true, seed: 21 });
    tkPeanut(b, M, cx + 1.15, 1.85, 1.15, { flowers: true, seed: 23 });
  }
  // ===== 6 DUA LANTAI CAHAYA: tajuk atas, hamparan bawah, berkas matahari =====
  {
    const cx = tkX(5);
    cornRow(cx, -2.05, 0.92, { lush: true });
    tkCorn(b, M, cx - 0.95, -0.95, 1.18, { lush: true, seed: 31 });
    tkCorn(b, M, cx + 1.25, -1.05, 1.10, { lush: true, seed: 33 });
    peanutRow(cx, 0.35, 1.12); peanutRow(cx, 1.35, 1.05);
  }
  // ===== 7 TANAH TERTUTUP: hujan, tanah lembap, gulma tertahan =====
  {
    const cx = tkX(6);
    tkBox(b, M.soilMoist, cx, 0.10, 0.9, 6.3, 0.06, 3.1); // tanah lembap gelap di bawah hamparan
    cornRow(cx, -1.95, 0.95); cornRow(cx, -0.95, 1.0);
    peanutRow(cx, 0.25, 1.15); peanutRow(cx, 1.25, 1.08);
    // genangan kecil di sela + gulma kecil tertahan di tepi hamparan
    for (const [px, pz, pr] of [[-1.9, 1.95, 0.55], [0.4, 2.15, 0.7], [2.2, 1.85, 0.5]] as [number, number, number][])
      b.add(tkOvalGeo, M.water, tkEuler4(cx + px, 0.14, pz, 0, 0, 0, pr, 0.035, pr * 0.55));
    for (let i = 0; i < 6; i++) {
      const px = cx - 2.85 + i * 1.14, pz = 2.35;
      for (let k = 0; k < 3; k++)
        tkBoxSeg(b, M.weed, [px, 0.12, pz], [px + (k - 1) * 0.09, 0.34, pz], 0.020);
    }
    // awan hujan abu lembut di atas set ini
    for (const [dx, dy, r] of [[-1.5, 5.15, 1.35], [0, 5.45, 1.65], [1.55, 5.15, 1.30]] as [number, number, number][])
      b.add(new THREE.SphereGeometry(1, 13, 10), M.cloudGrey, tkMat4(cx + dx, dy, -1.6, r, r * 0.42, r * 0.7));
  }
  // ===== 8 BINTIL AKAR X-RAY: akar bercabang + bintil terbaca =====
  {
    const cx = tkX(7), topY = 1.55, cz = -0.35;
    tkXrayBlock(b, M, cx, cz, 4.6, topY);
    // tanaman kacang besar di atas permukaan penampang
    tkPeanut(b, M, cx - 0.55, cz, 1.85, { flowers: true, seed: 41, baseY: topY + 0.06 });
    tkCorn(b, M, cx + 2.15, cz - 0.9, 1.0, { seed: 43 });
    tkCorn(b, M, cx - 2.45, cz - 1.0, 0.92, { seed: 44 });
    // akar utama + cabang di muka penampang (z depan)
    const fz = cz + 0.34, rx = cx - 0.55;
    tkBoxSeg(b, M.root, [rx, topY + 0.02, fz], [rx - 0.10, 0.55, fz], 0.055);
    tkBoxSeg(b, M.root, [rx - 0.10, 0.55, fz], [rx + 0.08, -0.28, fz], 0.040);
    const branches: [number, number, number, number][] = [
      [rx, 1.30, rx - 0.95, 0.95], [rx, 1.22, rx + 0.90, 0.88],
      [rx - 0.05, 0.95, rx - 1.25, 0.55], [rx - 0.02, 0.88, rx + 1.20, 0.48],
      [rx - 0.08, 0.60, rx - 0.95, 0.12], [rx - 0.05, 0.52, rx + 0.95, 0.05],
      [rx + 0.02, 0.18, rx - 0.62, -0.30], [rx + 0.05, 0.10, rx + 0.68, -0.34],
    ];
    for (const [x0, y0, x1, y1] of branches) {
      tkBoxSeg(b, M.root, [x0, y0, fz], [x1, y1, fz], 0.032);
      tkBoxSeg(b, M.root, [x1, y1, fz], [x1 + (x1 - x0) * 0.35, y1 - 0.30, fz], 0.020);
    }
    // bintil akar: gugus bola kecil merah muda kecokelatan di sepanjang akar
    const nodules: [number, number][] = [
      [rx - 0.42, 1.16], [rx - 0.72, 1.04], [rx + 0.40, 1.10], [rx + 0.68, 0.98],
      [rx - 0.55, 0.80], [rx - 0.92, 0.68], [rx + 0.52, 0.74], [rx + 0.88, 0.60],
      [rx - 0.38, 0.44], [rx + 0.36, 0.38], [rx - 0.18, 0.95], [rx + 0.16, 0.66],
      [rx - 0.08, 0.28], [rx + 0.24, 0.02], [rx - 0.30, -0.02],
    ];
    for (let i = 0; i < nodules.length; i++) {
      const [nx, ny] = nodules[i];
      for (let k = 0; k < 3; k++)
        b.add(new THREE.SphereGeometry(0.075 - k * 0.014, 10, 8), M.nodule,
          tkMat4(nx + (k - 1) * 0.10, ny + (k % 2) * 0.07 - 0.03, fz + 0.03, 1, 1, 1));
    }
    // bakteri digambarkan titik-titik kecil terang di dekat bintil hero
    for (let i = 0; i < 8; i++)
      b.add(new THREE.SphereGeometry(0.032, 8, 7), M.flowerYellow,
        tkMat4(rx + 0.95 + tkRand(i * 13) * 0.55, 1.02 + tkRand(i * 17) * 0.5, fz + 0.06, 1, 1, 1));
  }
  // ===== 9 POLONG BAWAH TANAH X-RAY: bunga, ginofor, polong =====
  {
    const cx = tkX(8), topY = 1.55, cz = -0.35;
    tkXrayBlock(b, M, cx, cz, 4.6, topY);
    tkPeanut(b, M, cx - 0.35, cz, 1.80, { flowers: true, seed: 51, baseY: topY + 0.06 });
    tkCorn(b, M, cx + 2.25, cz - 0.9, 1.0, { seed: 53 });
    tkCorn(b, M, cx - 2.55, cz - 1.0, 0.90, { seed: 54 });
    const fz = cz + 0.34, rx = cx - 0.35;
    // akar sederhana di muka
    tkBoxSeg(b, M.root, [rx, topY, fz], [rx - 0.06, 0.35, fz], 0.045);
    tkBoxSeg(b, M.root, [rx - 0.02, 1.05, fz], [rx - 1.05, 0.70, fz], 0.028);
    tkBoxSeg(b, M.root, [rx - 0.04, 0.80, fz], [rx + 1.05, 0.45, fz], 0.028);
    tkBoxSeg(b, M.root, [rx - 0.06, 0.45, fz], [rx - 0.75, 0.02, fz], 0.024);
    // bunga kuning hero di permukaan + ginofor menembus tanah ke polong
    const pegs: [number, number, number][] = [
      // [x bunga, x polong, y polong]
      [rx - 1.05, rx - 1.25, 0.62], [rx - 0.35, rx - 0.48, 0.38],
      [rx + 0.42, rx + 0.55, 0.72], [rx + 1.12, rx + 1.32, 0.42],
      [rx - 0.72, rx - 0.95, 0.05], [rx + 0.78, rx + 0.95, 0.02],
    ];
    for (const [fx, px, py] of pegs) {
      // bunga di atas permukaan
      b.add(tkOvalGeo, M.flowerYellow, tkEuler4(fx, topY + 0.24, fz - 0.05, 0, 0, 0, 0.13, 0.09, 0.07));
      b.add(tkOvalGeo, M.flowerCore, tkEuler4(fx, topY + 0.24, fz + 0.03, 0, 0, 0, 0.06, 0.06, 0.04));
      tkBoxSeg(b, M.peanutStem, [rx, topY + 0.10, cz + 0.15], [fx, topY + 0.22, fz - 0.05], 0.026);
      // ginofor: tangkai panjang melengkung menembus permukaan ke polong
      tkBoxSeg(b, M.peg, [fx, topY + 0.18, fz], [fx + (px - fx) * 0.4, topY - 0.18, fz], 0.030);
      tkBoxSeg(b, M.peg, [fx + (px - fx) * 0.4, topY - 0.18, fz], [px, py + 0.14, fz], 0.030);
      tkPod(b, M, px, py, fz + 0.04, 1.55, 0.35);
    }
  }
  // ===== 10 JEMUR KERING: tampah polong + ember basah berjamur dipisah =====
  {
    const cx = tkX(9);
    cornRow(cx, -2.05, 0.92); peanutRow(cx, -0.95, 0.95);
    tkTampah(b, M, cx - 0.55, 0.95, 1.05);
    tkPodPile(b, M, cx - 0.55, 0.68, 0.95, 26, 0.72, 1.05);
    tkTampah(b, M, cx + 1.75, 1.55, 0.78);
    tkPodPile(b, M, cx + 1.75, 0.68, 1.55, 16, 0.52, 0.95);
    // ember polong basah berjamur dipisah jauh di kiri
    b.add(new THREE.CylinderGeometry(0.34, 0.27, 0.48, 14), M.bucketRed, tkMat4(cx - 2.45, 0.24, 1.65, 1, 1, 1));
    for (let i = 0; i < 7; i++) {
      const a = tkRand(i * 17) * Math.PI * 2, rr = 0.18 * Math.sqrt(tkRand(i * 11));
      b.add(tkOvalGeo, M.podMold, tkEuler4(cx - 2.45 + Math.cos(a) * rr, 0.52, 1.65 + Math.sin(a) * rr,
        0, a, 0, 0.15, 0.10, 0.10));
    }
    tkSack(b, M, cx + 2.65, 0.35, M.sackBandGreen, 0.95);
  }
  // ===== 11 PANEN SELA: tanaman tercabut berpolong, karung, jagung berdiri =====
  {
    const cx = tkX(10);
    cornRow(cx, -2.0, 0.95); cornRow(cx, -1.0, 1.0);
    peanutRow(cx, 0.15, 0.95);
    // baris sudah dipanen: lubang tanah + sisa akar di kanan
    for (let i = 0; i < 5; i++) {
      const px = cx + 0.9 + i * 0.42;
      b.add(tkOvalGeo, M.soilCutDark, tkEuler4(px, 0.13, 1.15, 0, 0, 0, 0.20, 0.05, 0.16));
      tkBoxSeg(b, M.root, [px, 0.14, 1.15], [px + 0.16, 0.30, 1.05], 0.020);
    }
    tkSack(b, M, cx - 2.15, 1.55, M.sackBandGreen, 1.15, true);
    tkPodPile(b, M, cx - 2.15, 0.95, 1.55, 10, 0.24, 0.95);
    tkSack(b, M, cx - 1.15, 1.95, M.sackBandGreen, 1.0);
    tkBasket(b, M, cx + 2.45, 2.05, 0.95); tkPodPile(b, M, cx + 2.45, 0.55, 2.05, 9, 0.32, 0.95);
    // rumpun tercabut di tanah: daun + akar + polong menempel
    tkPeanut(b, M, cx + 0.35, 1.85, 1.05, { seed: 61 });
    for (let i = 0; i < 6; i++)
      tkPod(b, M, cx + 0.05 + tkRand(i * 13) * 0.65, 0.16, 2.25 + tkRand(i * 17) * 0.3, 1.0, tkRand(i * 7) * 3);
  }
  // ===== 12 PAYOFF: timbangan polong + keranjang uang tanpa papan =====
  {
    const cx = tkX(11);
    cornRow(cx, -2.05, 0.92); peanutRow(cx, -1.0, 0.95);
    // timbangan gantung: tiang kayu, balok (grup animasi), dua piring
    tkBoxSeg(b, M.woodDark, [cx - 0.75, 0.05, 0.75], [cx - 0.75, 2.55, 0.75], 0.07);
    tkBoxSeg(b, M.woodDark, [cx - 1.15, 0.05, 0.45], [cx - 0.75, 0.75, 0.75], 0.05);
    tkBoxSeg(b, M.woodDark, [cx - 0.35, 0.05, 0.45], [cx - 0.75, 0.75, 0.75], 0.05);
    tkSack(b, M, cx - 2.35, 1.65, M.sackBandGreen, 1.1, true);
    tkPodPile(b, M, cx - 2.35, 0.92, 1.65, 9, 0.23, 0.95);
    tkMoneyBasket(b, M, cx + 1.55, 1.75);
    tkSack(b, M, cx + 2.55, 0.65, M.sackBandGreen, 0.95);
    tkBasket(b, M, cx + 0.35, 2.15, 0.9); tkPodPile(b, M, cx + 0.35, 0.52, 2.15, 8, 0.30, 0.9);
  }
  // ===== 13 BENIH + TENAGA: karung benih, cangkul, jagung sedikit turun =====
  {
    const cx = tkX(12);
    // kiri bagus: jagung + kacang; kanan jagung sendirian sedikit lebih besar
    tkCorn(b, M, cx - 1.95, -1.15, 1.02, { seed: 71 });
    tkCorn(b, M, cx - 0.85, -1.35, 0.98, { seed: 72 });
    peanutRow(cx - 1.35, 0.05, 0.95);
    tkCorn(b, M, cx + 1.55, -1.20, 1.14, { seed: 73 });
    tkCorn(b, M, cx + 2.55, -1.45, 1.08, { seed: 74 });
    tkBox(b, M.soilDry, cx + 2.05, 0.11, 0.35, 2.5, 0.05, 2.6); // tanah kosong sisi sendirian
    tkSack(b, M, cx - 0.15, 1.75, M.sackBandRed, 1.1, true); // karung benih
    tkPodPile(b, M, cx - 0.15, 0.92, 1.75, 8, 0.22, 0.9);
    tkBasket(b, M, cx - 2.55, 1.95, 0.85); tkPodPile(b, M, cx - 2.55, 0.50, 1.95, 7, 0.28, 0.85);
    b.add(new THREE.CylinderGeometry(0.26, 0.20, 0.40, 13), M.bucket, tkMat4(cx + 1.05, 0.20, 1.95, 1, 1, 1));
  }
  // ===== 14 TWIST RAPAT: kacang kurus etiolasi di bawah jagung rimbun =====
  {
    const cx = tkX(13);
    // jagung Tetangga paling rimbun, tajuk rapat menaungi
    tkCorn(b, M, cx - 1.55, -1.25, 1.22, { lush: true, seed: 81 });
    tkCorn(b, M, cx - 0.25, -1.45, 1.28, { lush: true, seed: 82 });
    tkCorn(b, M, cx + 1.05, -1.25, 1.22, { lush: true, seed: 83 });
    tkCorn(b, M, cx + 2.30, -1.55, 1.10, { lush: true, seed: 84 });
    // bayangan tajuk gelap di tanah bawah jagung
    b.add(tkOvalGeo, M.shade, tkEuler4(cx + 0.25, 0.145, 0.35, 0, 0, 0, 2.55, 0.03, 1.35));
    // kacang terlalu rapat: rumpun kurus pucat memanjang berdesakan
    for (let rI = 0; rI < 2; rI++)
      for (let i = 0; i < 9; i++)
        tkPeanut(b, M, cx - 1.95 + i * 0.52, -0.05 + rI * 0.95, 1.05,
          { etiolated: true, pale: true, seed: 90 + rI * 20 + i });
    tkBasket(b, M, cx + 2.55, 2.05, 0.85);
    tkPod(b, M, cx + 2.45, 0.55, 2.05, 0.9, 0.6); tkPod(b, M, cx + 2.68, 0.55, 1.95, 0.85, 2.2);
    tkSack(b, M, cx - 2.60, 1.85, M.sackBandRed, 0.9);
  }
  // ===== 15 PENUTUP: Tetangga menangis polong sedikit vs ladang Darto =====
  {
    const cx = tkX(14);
    cornRow(cx, -2.0, 0.95);
    tkCorn(b, M, cx + 1.85, -0.95, 1.10, { seed: 95 });
    peanutRow(cx + 0.85, 0.35, 1.0);
    // sisi Tetangga kiri: kacang kurus + keranjang hampir kosong
    for (let i = 0; i < 5; i++)
      tkPeanut(b, M, cx - 2.45 + i * 0.48, 0.15, 0.85, { etiolated: true, pale: true, seed: 100 + i });
    tkBasket(b, M, cx - 1.55, 1.95, 0.9);
    tkPod(b, M, cx - 1.62, 0.55, 1.95, 0.9, 0.8); tkPod(b, M, cx - 1.42, 0.55, 2.05, 0.85, 2.6);
    tkMoneyBasket(b, M, cx + 1.35, 1.95);
    tkSack(b, M, cx + 2.55, 1.15, M.sackBandGreen, 1.0, true);
    tkPodPile(b, M, cx + 2.55, 0.85, 1.15, 8, 0.22, 0.9);
  }
  CT.build(b, st);
  // hujan panel tanah-tertutup: garis miring + tetes (mesh, bukan Points)
  {
    const rain = new THREE.Group(); st.add(rain); TK.rain = rain;
    const cx = tkX(6);
    for (let i = 0; i < 70; i++) {
      const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 5), M.rain);
      drop.position.set(cx - 3.0 + tkRand(i * 31) * 6.0, 0.6 + tkRand(i * 37) * 4.2, -1.8 + tkRand(i * 41) * 3.6);
      drop.rotation.z = 0.28; rain.add(drop);
    }
  }
  // rumpun panen terangkat Darto panel panen (grup animasi bergoyang)
  {
    const bunch = new THREE.Group(); st.add(bunch); TK.bunch = bunch;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.62, 7), M.peanutStem);
      stem.position.set(Math.cos(a) * 0.16, 0.18, Math.sin(a) * 0.12);
      stem.rotation.z = Math.cos(a) * 0.55; stem.rotation.x = -Math.sin(a) * 0.4; bunch.add(stem);
      for (const sgn of [-1, 1]) {
        const leaf = new THREE.Mesh(tkLeafGeo, i % 2 ? M.peanutLeafLight : M.peanutLeaf);
        leaf.scale.set(0.17, 0.035, 0.10);
        leaf.position.set(Math.cos(a) * 0.34 + sgn * 0.08, 0.42 + (i % 3) * 0.05, Math.sin(a) * 0.24);
        leaf.rotation.set(0.3 * sgn, -a, sgn * 0.4); leaf.castShadow = true; bunch.add(leaf);
      }
      const pod = new THREE.Mesh(tkOvalGeo, M.pod);
      pod.scale.set(0.15, 0.11, 0.11);
      pod.position.set(Math.cos(a) * 0.24, -0.28 - (i % 3) * 0.07, Math.sin(a) * 0.18);
      pod.rotation.z = a; pod.castShadow = true; bunch.add(pod);
      const root = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.008, 0.34, 6), M.root);
      root.position.set(Math.cos(a) * 0.10, -0.22, Math.sin(a) * 0.08);
      root.rotation.z = Math.cos(a) * 0.4; bunch.add(root);
    }
    bunch.position.set(tkX(10) - 0.55, 1.55, 2.15);
  }
  // balok timbangan panel payoff (grup animasi miring pelan)
  {
    const beam = new THREE.Group(); st.add(beam); TK.scaleBeam = beam;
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
    // piring kiri polong, kanan uang
    for (let i = 0; i < 6; i++) {
      const pod = new THREE.Mesh(tkOvalGeo, M.pod);
      pod.scale.set(0.16, 0.11, 0.11);
      pod.position.set(-0.98 + (tkRand(i * 13) - 0.5) * 0.42, -0.70 + (i % 2) * 0.08, (tkRand(i * 17) - 0.5) * 0.36);
      pod.rotation.y = tkRand(i * 7) * 3; beam.add(pod);
      const bill = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.22), i % 2 ? M.money : M.moneyAlt);
      bill.position.set(0.98 + (tkRand(i * 19) - 0.5) * 0.3, -0.72 + i * 0.035, (tkRand(i * 23) - 0.5) * 0.28);
      bill.rotation.y = tkRand(i * 11) * 1.4; beam.add(bill);
    }
    beam.position.set(tkX(11) - 0.75, 2.52, 0.75); beam.scale.setScalar(1.18);
  }
  // cangkul panel benih-tenaga (grup animasi mengayun)
  {
    const hoe = new THREE.Group(); st.add(hoe); TK.hoe = hoe;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 1.25, 8), M.woodDark);
    handle.position.y = 0.55; hoe.add(handle);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.30, 0.045), M.metalDark);
    blade.position.set(0.10, -0.05, 0); blade.rotation.z = 0.5; blade.castShadow = true; hoe.add(blade);
    hoe.position.set(tkX(12) + 0.55, 0.55, 2.05); hoe.rotation.z = 0.55;
  }
  // caping Darto + air mata Tetangga
  const caping = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.22, 16), M.caping);
  st.add(caping); TK.caping = caping;
  TK.tears = [];
  for (let i = 0; i < 6; i++) {
    const tear = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 7), M.tear);
    tear.scale.set(0.8, 1.4, 0.8); tear.layers.set(CT.NOINK); st.add(tear); TK.tears.push(tear);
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
  TK.clouds = [];
  for (let i = 0; i < 6; i++) {
    const cloud = new THREE.Group();
    cloud.position.set(-30 + i * 19, 9.4 + (i % 3) * 0.9, -15 - (i % 2) * 2);
    st.add(cloud); TK.clouds.push(cloud);
    for (const [dx, dy, r] of [[0, 0, 1.45], [-1.25, -0.22, 1.0], [1.3, -0.16, 1.12]] as [number, number, number][]) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), M.cloud);
      puff.scale.set(r, r * 0.48, r * 0.72); puff.position.set(dx, dy, 0); cloud.add(puff);
    }
  }
  TK.birds = [];
  for (let i = 0; i < 3; i++) {
    const bird = new THREE.Group(); st.add(bird); TK.birds.push(bird);
    const bodyB = new THREE.Mesh(tkOvalGeo, M.bird);
    bodyB.scale.set(0.22, 0.13, 0.13); bird.add(bodyB);
    for (const sgn of [-1, 1]) {
      const wing = new THREE.Mesh(tkOvalGeo, M.bird);
      wing.scale.set(0.30, 0.035, 0.14); wing.position.set(0, 0.05, sgn * 0.20); bird.add(wing);
    }
  }
  const bf = new THREE.Group(); st.add(bf); TK.butterfly = bf;
  for (const sgn of [-1, 1]) {
    const wing = new THREE.Mesh(tkOvalGeo, M.butterfly);
    wing.scale.set(0.13, 0.02, 0.10); wing.position.set(0, 0, sgn * 0.09); bf.add(wing);
  }
  return st;
};

// ---- KAMERA kata pemicu: pose tiba tepat di kata, slide 0,35 ----
// Tiap scene: wide ladang -> slide close-up objek yang disebut narator
// (tiba tepat di kata pemicu VO nyata).
const tkPose = (i: number, dx: number, y: number, z: number, ty: number, fov = 44): TkCamPose =>
  ({ pos: [tkX(i) + dx, y, z], tgt: [tkX(i) + dx, ty, 0], fov, roll: 0 });
const TK_POSES: [number, TkCamPose][] = [
  [0.000, tkPose(0, 0, 3.1, 13.5, 1.55, 46)],        // 1 hook wide jagung + kacang sela
  [4.409, tkPose(0, 0.1, 2.35, 10.6, 1.35)],          // slide barisan sela
  [6.400, tkPose(1, 0, 3.0, 13.3, 1.50, 46)],        // 2 jagung sendirian wide
  [7.889, tkPose(1, 0.2, 2.3, 10.7, 1.25)],          // slide tanah gundul retak
  [11.890, tkPose(2, 0, 2.9, 12.7, 1.45, 45)],       // 3 berebut pupuk wide
  [15.060, tkPose(2, 0.35, 2.2, 10.1, 1.20)],         // slide karung pupuk
  [16.730, tkPose(3, 0, 3.1, 13.1, 1.60, 46)],       // 4 tetap tinggi wide
  [19.498, tkPose(3, -0.5, 2.55, 10.2, 1.70, 43)],    // slide CU tongkol besar
  [24.391, tkPose(4, 0, 2.9, 12.5, 1.45, 45)],       // 5 reveal Darto
  [27.391, tkPose(4, 0.15, 2.25, 10.1, 1.30)],        // slide Darto + kacang hero
  [28.811, tkPose(5, 0, 3.2, 13.3, 1.65, 46)],       // 6 dua lantai cahaya wide
  [32.059, tkPose(5, 0.2, 2.45, 10.5, 1.35)],         // slide hamparan kacang bawah
  [34.531, tkPose(6, 0, 3.1, 13.1, 1.55, 46)],       // 7 hujan tanah tertutup wide
  [36.048, tkPose(6, 0.1, 2.35, 10.5, 1.25)],         // slide hamparan daun + genangan
  [40.061, tkPose(7, -0.3, 2.9, 12.3, 1.45, 45)],    // 8 X-ray bintil wide
  [41.392, tkPose(7, -0.55, 2.05, 9.3, 1.05, 43)],    // slide CU bintil akar
  [47.091, tkPose(8, -0.2, 2.9, 12.3, 1.45, 45)],    // 9 X-ray polong wide
  [50.672, tkPose(8, -0.35, 2.05, 9.3, 1.05, 43)],    // slide CU ginofor + polong bawah
  [53.461, tkPose(9, 0, 2.9, 12.7, 1.40, 45)],       // 10 jemur tampah wide
  [54.987, tkPose(9, -0.35, 2.2, 10.1, 1.15)],        // slide tampah polong kering
  [58.941, tkPose(10, 0, 3.0, 13.1, 1.50, 46)],      // 11 panen sela wide
  [60.727, tkPose(10, -0.35, 2.3, 10.5, 1.25)],       // slide karung + rumpun panen
  [66.421, tkPose(11, 0, 3.0, 12.9, 1.50, 46)],      // 12 payoff timbangan wide
  [68.937, tkPose(11, -0.15, 2.35, 10.3, 1.30)],       // slide timbangan + keranjang uang
  [71.331, tkPose(12, 0, 3.0, 13.1, 1.50, 46)],      // 13 benih tenaga wide
  [73.250, tkPose(12, 0.1, 2.3, 10.5, 1.25)],         // slide karung benih + cangkul
  [77.232, tkPose(13, 0, 3.1, 13.1, 1.55, 46)],      // 14 twist rapat wide
  [80.436, tkPose(13, 0.2, 2.4, 10.5, 1.30)],         // slide kacang kurus etiolasi
  [83.742, tkPose(14, 0.1, 2.9, 12.7, 1.45, 46)],     // 15 menangis penutup
  [97.899, { pos: [tkX(14) + 0.3, 9.4, 12.4], tgt: [tkX(14) + 0.3, 0.5, -0.8], fov: 46, roll: 0 }], // aerial penutup
];
const tkCamAt = (t: number): TkCamPose => {
  let cur = TK_POSES[0][1];
  for (let i = 1; i < TK_POSES.length; i++) {
    const [pt, pose] = TK_POSES[i];
    if (t >= pt) { cur = pose; continue; }
    if (t >= pt - 0.35) {
      const u = tkSmooth((t - (pt - 0.35)) / 0.35);
      return { pos: tkLerp3(cur.pos, pose.pos, u), tgt: tkLerp3(cur.tgt, pose.tgt, u),
        fov: tkLerp(cur.fov, pose.fov, u), roll: tkLerp(cur.roll, pose.roll, u) };
    }
    break;
  }
  return cur;
};

const tkFrame = (t: number) => {
  const st = TK.st!;
  const c = tkCamAt(t);
  st.look(c.pos, c.tgt, c.fov, c.roll);
  st.dof(0);
  st.light("day"); // siang biru lembut sepanjang video
  TK.clouds?.forEach((cl, i) => { cl.position.x += Math.sin(t * 0.05 + i) * 0.002; });
  TK.birds?.forEach((bird, i) => {
    const bx = -34 + ((t * 1.1 + i * 37) % 118);
    bird.position.set(bx, 6.6 + i * 0.7 + 0.25 * Math.sin(t * 2 + i * 2), -9 - i * 1.6);
    bird.rotation.y = Math.PI / 2;
    bird.children.forEach((wing, k) => { if (k > 0) wing.rotation.x = 0.65 * Math.sin(t * 9 + i * 2); });
  });
  if (TK.butterfly) {
    const sceneStarts = [0,6.4,11.89,16.73,24.391,28.811,34.531,40.061,47.091,53.461,58.941,66.421,71.331,77.232,83.742];
    let scene = 0; for (let i = 0; i < sceneStarts.length; i++) if (t >= sceneStarts[i]) scene = i;
    const a = t * 0.9;
    TK.butterfly.position.set(tkX(scene) + Math.cos(a) * 2.3, 1.15 + 0.35 * Math.sin(t * 2.3), 3.2 + Math.sin(a) * 0.5);
    TK.butterfly.rotation.y = -a;
    TK.butterfly.children.forEach((wing, k) => { wing.rotation.x = (k ? 1 : -1) * 0.7 * Math.abs(Math.sin(t * 14)); });
  }
  if (TK.rain) { // hujan hanya panel tanah-tertutup, turun berulang
    TK.rain.visible = t >= TK_T.tertutup && t < TK_T.bintil;
    TK.rain.position.y = -((t * 2.6) % 1.4);
    TK.rain.position.x = ((t * 0.72) % 0.39);
  }
  if (TK.bunch) { // rumpun panen terangkat bergoyang di tangan Darto
    TK.bunch.visible = t >= TK_T.panen && t < TK_T.payoff;
    TK.bunch.position.y = 1.55 + 0.06 * Math.sin(t * 3.4) + tkHop(t, TK_T.panen + 2.6, TK_T.panen + 3.3, 0.12);
    TK.bunch.rotation.z = 0.10 * Math.sin(t * 3.4);
  }
  if (TK.scaleBeam) { // balok timbangan miring pelan lalu seimbang
    TK.scaleBeam.visible = t >= TK_T.payoff && t < TK_T.benih;
    TK.scaleBeam.rotation.z = 0.07 * Math.sin(t * 2.2) * Math.exp(-(t - TK_T.payoff) * 0.25);
  }
  if (TK.hoe) { // cangkul mengayun panel benih-tenaga
    TK.hoe.visible = t >= TK_T.benih && t < TK_T.twist;
    TK.hoe.rotation.z = 0.55 + 0.38 * Math.max(0, Math.sin(t * 4.6));
    TK.hoe.position.y = 0.55 + 0.10 * Math.max(0, Math.sin(t * 4.6));
  }
  TK.tears?.forEach((tear, i) => {
    tear.visible = t >= TK_T.menangis && t < TK_T.end - 0.8;
    const u = ((t * 1.4 + i / 6) % 1);
    tear.position.set(tkX(14) - 1.55 + (i % 2 ? 0.17 : -0.17), 1.92 - u * 0.55, 2.85);
  });
  const place = (id: number, who: typeof TK_DARTO, at: P3, o: TkFront = {}, hopY = 0) => {
    st.person({
      id, who, at: [at[0], at[1] + hopY, at[2]], scale: o.scale ?? 1,
      walk: o.walk,
      side: { mode: "march", phase: t * 2.3, expr: (o.expr ?? "neutral") as never, stride: 1 },
      front: {
        mode: (o.mode ?? "stand") as never, expr: (o.expr ?? "neutral") as never,
        wave: o.wave, tilt: o.tilt ?? 0, headTilt: o.headTilt ?? 0, look: o.look ?? 0, phase: o.phase ?? 0,
      },
    });
    if (id === 2 && TK.caping) {
      const sc = o.scale ?? 1;
      TK.caping.visible = at[0] < 90 && sc > 0.5;
      TK.caping.position.set(at[0], at[1] + hopY + 1.84 * sc, at[2]);
      TK.caping.rotation.z = 0.06 + 0.04 * Math.sin(t * 2.1) + (o.tilt ?? 0) * 0.012;
      TK.caping.scale.setScalar(sc);
    }
  };
  const hide: P3 = [120, -8, -20];
  const X = tkX;
  // ---- DARTO caping baju hijau ----
  if (t < TK_T.sendiri) // hook menunjuk kacang di sela jagung
    place(2, TK_DARTO, [X(0) + 1.15, 0, 2.65], { expr: "smile", wave: tkSweep(t, 5.5, 0.80, 0.16), tilt: 3 * Math.sin(t * 3), headTilt: 6, look: -1 });
  else if (t < TK_T.berebut) place(2, TK_DARTO, hide, { scale: 0.01 }); // aturan monokultur
  else if (t < TK_T.tinggi) // dituduh berebut pupuk, tetap santai
    place(2, TK_DARTO, [X(2) + 1.45, 0, 2.55], { expr: "smile", wave: 0.66 + 0.12 * Math.sin(t * 3.6), tilt: 3 * Math.sin(t * 3), headTilt: -6, look: -1 });
  else if (t < TK_T.reveal) // jagung tetap tinggi tongkol besar
    place(2, TK_DARTO, [X(3) + 0.85, 0, 2.55], { expr: "smile", wave: tkSweep(t, 6, 0.84, 0.14), tilt: 3 * Math.sin(t * 3), headTilt: 7, look: -1 });
  else if (t < TK_T.cahaya) // reveal menunjuk atas lalu bawah
    place(2, TK_DARTO, [X(4) - 0.55, 0, 2.35], { expr: "smile", wave: 0.94 + 0.05 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 3), headTilt: 7, look: 1 },
      tkHop(t, TK_T.reveal + 2.4, TK_T.reveal + 3.1, 0.10));
  else if (t < TK_T.tertutup) // dua lantai cahaya
    place(2, TK_DARTO, [X(5) - 0.95, 0, 2.60], { expr: "smile", wave: tkSweep(t, 6, 0.86, 0.14), tilt: 3 * Math.sin(t * 3), headTilt: 8, look: 1 });
  else if (t < TK_T.bintil) // hujan, tanah tertutup lembap
    place(2, TK_DARTO, [X(6) + 1.55, 0, 2.65], { expr: "smile", wave: tkSweep(t, 6.5, 0.80, 0.16), tilt: 4 * Math.sin(t * 3.4), headTilt: 6, look: -1 });
  else if (t < TK_T.polong) // X-ray bintil akar, menunjuk penampang
    place(2, TK_DARTO, [X(7) + 0.62, 0, 2.45], { expr: "smile", wave: tkSweep(t, 5.5, 0.82, 0.16), tilt: 3 * Math.sin(t * 3), headTilt: 8, look: -1 });
  else if (t < TK_T.jemur) // X-ray polong bawah tanah
    place(2, TK_DARTO, [X(8) + 0.72, 0, 2.45], { expr: "smile", wave: tkSweep(t, 5.5, 0.82, 0.16), tilt: 3 * Math.sin(t * 3), headTilt: 8, look: -1 });
  else if (t < TK_T.panen) // menjemur polong di tampah
    place(2, TK_DARTO, [X(9) + 0.85, 0, 2.45], { expr: "smile", wave: tkSweep(t, 6.5, 0.80, 0.18), tilt: 5 + 3 * Math.sin(t * 3.4), headTilt: 9, look: -1 });
  else if (t < TK_T.payoff) // panen sela, mengangkat rumpun berpolong
    place(2, TK_DARTO, [X(10) - 0.55, 0, 2.55], { expr: "smile", wave: 0.92 + 0.05 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 3), headTilt: 6, look: 1 },
      tkHop(t, TK_T.panen + 2.6, TK_T.panen + 3.3, 0.12));
  else if (t < TK_T.benih) // payoff timbangan + keranjang uang
    place(2, TK_DARTO, [X(11) + 0.55, 0, 2.55], { expr: "smile", wave: tkSweep(t, 6.5, 0.84, 0.14), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: -1 },
      tkHop(t, TK_T.payoff + 4.0, TK_T.payoff + 4.7, 0.10));
  else if (t < TK_T.twist) // benih + tenaga, mencangkul jujur
    place(2, TK_DARTO, [X(12) - 1.05, 0, 2.55], { expr: "smile", wave: tkSweep(t, 7, 0.76, 0.20), tilt: 6 + 3 * Math.sin(t * 4), headTilt: 8, look: 1 });
  else if (t < TK_T.menangis) place(2, TK_DARTO, hide, { scale: 0.01 }); // twist Tetangga
  else // penutup melambai di ladang suburnya
    place(2, TK_DARTO, [X(14) + 1.95, 0, 2.55], { expr: "smile", wave: 0.96 + 0.05 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: -1 });
  // ---- AKU deadpan jaket hijau #15803d ----
  if (t < TK_T.sendiri)
    place(1, TK_AKU, [X(0) - 1.15, 0, 2.75], { expr: "neutral", wave: 0.70 + 0.12 * Math.sin(t * 3.4), headTilt: -6, look: 1 });
  else if (t >= TK_T.tinggi && t < TK_T.reveal)
    place(1, TK_AKU, [X(3) - 1.35, 0, 2.65], { expr: "neutral", wave: 0.62 + 0.14 * Math.sin(t * 3.4), headTilt: -6, look: 1 });
  else if (t >= TK_T.reveal && t < TK_T.cahaya)
    place(1, TK_AKU, [X(4) + 1.05, 0, 2.60], { expr: "neutral", wave: 0.58 + 0.14 * Math.sin(t * 3.4), headTilt: -6, look: -1 });
  else if (t >= TK_T.bintil && t < TK_T.polong)
    place(1, TK_AKU, [X(7) - 1.55, 0, 2.55], { expr: "neutral", wave: 0.66 + 0.12 * Math.sin(t * 3.4), headTilt: -6, look: 1 });
  else if (t >= TK_T.payoff && t < TK_T.benih)
    place(1, TK_AKU, [X(11) + 2.35, 0, 2.65], { expr: "smile_closed", wave: 0.84 + 0.08 * Math.sin(t * 5), headTilt: -4, look: -1 });
  else if (t >= TK_T.benih && t < TK_T.twist)
    place(1, TK_AKU, [X(12) + 1.40, 0, 2.65], { expr: "neutral", wave: 0.68 + 0.12 * Math.sin(t * 3.4), headTilt: -6, look: -1 });
  else if (t >= TK_T.menangis)
    place(1, TK_AKU, [X(14) + 0.55, 0, 2.75], { expr: "smile_closed", wave: 0.88 + 0.06 * Math.sin(t * 6), headTilt: -4, look: -1 });
  else place(1, TK_AKU, hide, { scale: 0.01 });
  // ---- TETANGGA oranye #a84a24 topi #7a2e22 ----
  if (t >= TK_T.sendiri && t < TK_T.berebut) // aturan jagung sendirian
    place(3, TK_TETANGGA, [X(1) - 1.25, 0, 2.55], { expr: "stern", wave: tkSweep(t, 6, 0.80, 0.16), tilt: -4 + 3 * Math.sin(t * 4), headTilt: -6, look: 1 });
  else if (t >= TK_T.berebut && t < TK_T.tinggi) // menuduh kacang makan pupuk
    place(3, TK_TETANGGA, [X(2) - 0.95, 0, 2.45], { expr: "stern", wave: tkSweep(t, 8, 0.84, 0.14), tilt: 5 + 3 * Math.sin(t * 8), headTilt: 8, look: 1 });
  else if (t >= TK_T.twist && t < TK_T.menangis) // meniru rapat bangga
    place(3, TK_TETANGGA, [X(13) - 1.15, 0, 2.55], { expr: "smile", wave: tkSweep(t, 6.5, 0.84, 0.14), tilt: 3 * Math.sin(t * 3.4), headTilt: 6, look: 1 });
  else if (t >= TK_T.menangis) // menangis tangan ke mata, polong sedikit
    place(3, TK_TETANGGA, [X(14) - 1.55, 0, 2.65], {
      expr: "pained", wave: 0.94 + 0.04 * Math.sin(t * 13),
      tilt: 5 * Math.sin(t * 9), headTilt: 8, look: 0 },
      tkHop(t, TK_T.menangis + 0.6, TK_T.menangis + 1.3, 0.09));
  else place(3, TK_TETANGGA, hide, { scale: 0.01 });
};
CT.shots([
  { id: "hook" }, { id: "jagung-sendiri" }, { id: "berebut-pupuk" }, { id: "tetap-tinggi" },
  { id: "reveal" }, { id: "dua-lantai-cahaya" }, { id: "tanah-tertutup" }, { id: "bintil-akar" },
  { id: "polong-bawah-tanah" }, { id: "jemur-kering" }, { id: "panen-sela" }, { id: "payoff-uang" },
  { id: "benih-tenaga" }, { id: "twist-rapat" }, { id: "menangis-penutup" },
], tkInit, (t) => { tkFrame(t); });
CT.shots([
  { id: "tk-hook", fn(t: number) { void t; tkFrame(4.34); } },
  { id: "tk-bintil", fn(t: number) { void t; tkFrame(53.34); } },
  { id: "tk-polong", fn(t: number) { void t; tkFrame(60.34); } },
  { id: "tk-payoff", fn(t: number) { void t; tkFrame(81.34); } },
  { id: "tk-twist", fn(t: number) { void t; tkFrame(95.34); } },
], tkInit, (t, u, shot) => shot.fn(t));
