// Dunia RUMPUN-BAMBU (tahap STILL, sebelum VO): rumpun bambu apus tepi sungai.
// ATURAN TETAP: slide 0,35 close-up kata pemicu, ekspresif, Tetangga oranye,
// tidak menembus/mengambang, kelapa latar still 14, tanpa Points/papan, dof=0.
// Benda di gerobak ikut badan gerobak (anak grup, koreksi 14 Des 23:38 WIB).
type RbCamPose = { pos: P3; tgt: P3; fov: number; roll: number };
const RB: {
  st?: ReturnType<typeof CT.stage>; caping?: THREE.Mesh;
  cart?: THREE.Group; soak?: THREE.Group; rain?: THREE.Group;
  cutCulm?: THREE.Group; twistCulms?: THREE.Group; beetle?: THREE.Group;
  chickens?: THREE.Group[]; dragonflies?: THREE.Group[]; fallLeaves?: THREE.Mesh[];
  ripples?: { m: THREE.Mesh; x: number; z: number; ph: number }[];
  rebungBig?: THREE.Group; money?: THREE.Group; saw?: THREE.Group;
  saw2?: THREE.Group; saw3?: THREE.Group; fallMain?: THREE.Group;
  fallAturan?: THREE.Group; fallTwist?: THREE.Group[];
  cloudGrey?: THREE.Group; sun?: THREE.Group;
} = {};
const RB_DARTO = { jacket: "#4a7c3f", pants: "#7a5230", boots: "#ffe2c2", hat: "hair", cap: "#8a8a8a", hair: "#8a8a8a", skin: "#ffe2c2" };
const RB_AKU = { jacket: "#15803d", pants: "#1e3a5f", boots: "#ffe2c2", hat: "cap", cap: "#15803d", hair: "#1a1a1a", skin: "#ffe2c2" };
const RB_TETANGGA = { jacket: "#a84a24", pants: "#263238", boots: "#ffe2c2", hat: "cap", cap: "#7a2e22", hair: "#1a1a1a", skin: "#ffe2c2" };
type RbFront = { expr?: string; mode?: string; wave?: number; tilt?: number; headTilt?: number; look?: number; phase?: number; scale?: number };
const rbClamp01 = (x: number) => Math.min(1, Math.max(0, x));
const rbSmooth = (x: number) => { const u = rbClamp01(x); return u * u * (3 - 2 * u); };
const rbLerp = (a: number, b: number, u: number) => a + (b - a) * u;
const rbLerp3 = (a: P3, b: P3, u: number): P3 => [rbLerp(a[0], b[0], u), rbLerp(a[1], b[1], u), rbLerp(a[2], b[2], u)];
const rbRand = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
const rbSweep = (t: number, freq = 6, base = 0.62, amp = 0.26) => base + amp * Math.sin(t * freq);
const rbHop = (t: number, t0: number, t1: number, h: number) => {
  const u = (t - t0) / (t1 - t0); return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0;
};
const rbMat4 = (x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw),
    new THREE.Vector3(sx, sy, sz));
const rbEuler4 = (x: number, y: number, z: number, ex: number, ey: number, ez: number, s = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(ex, ey, ez, "YXZ")),
    new THREE.Vector3(s, s, s));
// Waktu asli VO (diperbarui setelah VO): awal scene + kata pemicu menebang.
const RB_T = { hook: 0, aturan: 6.67, hitung: 13.11, tua: 19.33, reveal: 24.26, lanskap: 30.49,
  rebung: 37.66, tebang: 42.75, bubuk: 48.23, rendam: 54.02, payoff: 59.21, uang: 64.17,
  ajir: 70.19, twist: 74.85, penutup: 80.92, end: 102.11,
  cutAturan: 8.12, cutTebang: 43.32, cutTwist: 76.38,
  hujan: 79.5, mendung: 78.3, cerahLagi: 96.67, menangis: 92.78 };


// helai daun SATU utuh meruncing (bukan segmen kotak — regresi 14 Des)
const rbLeafTex = () => CT.paint.ctex("rb-leaf-grad", 256, 64, (g, r) => {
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
const rbWoodTex = () => CT.paint.ctex("rb-wood-grain", 256, 256, (g, r) => {
  g.fillStyle = "#9a6f42"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 46; i++) {
    g.strokeStyle = `rgba(${70 + r() * 60},${42 + r() * 34},18,${0.35 + r() * 0.4})`; g.lineWidth = 1 + r() * 3;
    const y = r() * 256; g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(80, y + (r() - 0.5) * 14, 170, y + (r() - 0.5) * 14, 256, y); g.stroke();
  }
});
// tekstur batang bambu: gradasi memanjang + serat vertikal halus
const rbBambooTex = (key: string, c0: string, c1: string, c2: string) =>
  CT.paint.ctex(key, 128, 256, (g, r) => {
    const grad = g.createLinearGradient(0, 0, 128, 0);
    grad.addColorStop(0, c0); grad.addColorStop(0.5, c1); grad.addColorStop(1, c0);
    g.fillStyle = grad; g.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 60; i++) {
      g.strokeStyle = `rgba(${c2},${0.10 + r() * 0.20})`; g.lineWidth = 1 + r() * 2;
      const x = r() * 128; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 8, 256); g.stroke();
    }
  });
// Cache geometri daun: ribuan daun bambu/kelapa memakai ulang geometri
// yang sama (panjang dikuantisasi 0,02) agar inisialisasi dunia tidak
// melewati batas siap hyperframes di runner (window.__hf 45 dtk).
const rbLeafletCache = new Map<string, THREE.BufferGeometry>();
const rbLeafletGeo = (len0: number, wid: number, droop: number) => {
  const len = Math.round(len0 / 0.02) * 0.02;
  const key = len.toFixed(2) + "|" + wid + "|" + droop;
  const hit = rbLeafletCache.get(key);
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
  rbLeafletCache.set(key, geo);
  return geo;
};
const rbLeafletMat4 = (base: [number, number, number], dirYaw: number, pitch: number, roll: number) =>
  new THREE.Matrix4().compose(new THREE.Vector3(base[0], base[1], base[2]),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(roll, -dirYaw, -pitch, "YXZ")),
    new THREE.Vector3(1, 1, 1));
const rbBoxSeg = (b: ReturnType<typeof CT.batch>, m: THREE.Material,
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

type RbMats = { [k: string]: THREE.Material };
// SATU batang bambu UTUH menyatu antar ruas (koreksi pengguna 15 Des
// 12:07 WIB: jangan terlihat patah-patah): satu silinder menerus segaris
// dari pangkal ke ujung, cincin buku hanya tonjolan tipis di permukaan
// batang yang sama — bukan segmen terpisah/bergeser/berbeda sudut.
const rbCulm = (b: ReturnType<typeof CT.batch>, M: RbMats,
  x: number, z: number, h: number, lean: number, yaw: number, old: boolean, seed: number, leafy = true) => {
  const r0 = old ? 0.085 : 0.070;
  const mat = old ? M.culmOld : (seed % 3 === 0 ? M.culmYoung : M.culmMid);
  const nodes = Math.max(5, Math.round(h / 0.85));
  const top: [number, number, number] = [x + Math.cos(yaw) * lean, h, z + Math.sin(yaw) * lean];
  const dir = new THREE.Vector3(top[0] - x, h, top[2] - z);
  const len = dir.length(); dir.normalize();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const mid = new THREE.Vector3((x + top[0]) / 2, h / 2, (z + top[2]) / 2);
  // badan batang: SATU silinder menerus, meruncing halus pangkal->ujung
  b.add(new THREE.CylinderGeometry(r0 * 0.45, r0, len, 11), mat,
    new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1)));
  const at = (u: number): [number, number, number] =>
    [x + (top[0] - x) * u, h * u, z + (top[2] - z) * u];
  const ringQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
  for (let i = 1; i < nodes; i++) {
    const u = i / nodes, cur = at(u);
    const rAt = r0 * (1 - u * 0.55);
    // buku ruas: cincin tipis menempel permukaan, batang tetap menyatu
    b.add(new THREE.TorusGeometry(rAt + 0.004, 0.009, 6, 14), old ? M.nodeOld : M.node,
      new THREE.Matrix4().compose(new THREE.Vector3(cur[0], cur[1], cur[2]), ringQuat, new THREE.Vector3(1, 1, 1)));
    // cabang berdaun di ruas atas: daun sempit panjang meruncing bergerombol
    if (leafy && u > 0.45) {
      const branches = u > 0.8 ? 3 : 2;
      for (let br = 0; br < branches; br++) {
        const byaw = yaw + br * 2.2 + rbRand(seed * 7 + i * 3 + br) * 1.2;
        const blen = 0.55 + rbRand(seed + i + br) * 0.4;
        const tip: [number, number, number] = [
          cur[0] + Math.cos(byaw) * blen, cur[1] + 0.22 - blen * 0.18, cur[2] + Math.sin(byaw) * blen];
        rbBoxSeg(b, M.branch, cur, tip, 0.022, 0.022);
        for (let lf = 0; lf < 6; lf++) {
          const uu = 0.35 + lf * 0.13;
          const base: [number, number, number] = [
            cur[0] + (tip[0] - cur[0]) * uu, cur[1] + (tip[1] - cur[1]) * uu, cur[2] + (tip[2] - cur[2]) * uu];
          const lyaw = byaw + (lf % 2 ? 0.75 : -0.75) + rbRand(seed * 3 + lf + i) * 0.3;
          b.add(rbLeafletGeo(0.52 + rbRand(seed + lf * 5 + i) * 0.22, 0.075, 0.16),
            lf % 3 === 0 ? M.leafLight : M.leafMid,
            rbLeafletMat4(base, lyaw, 0.35 + rbRand(lf + seed) * 0.3, lf % 2 ? 0.5 : -0.5));
        }
      }
    }
  }
  // ujung batang berdaun lebat
  if (leafy) for (let lf = 0; lf < 8; lf++) {
    const lyaw = lf * 0.79 + rbRand(seed + lf) * 0.4;
    b.add(rbLeafletGeo(0.62, 0.08, 0.22), lf % 2 ? M.leafLight : M.leafMid,
      rbLeafletMat4(top, lyaw, 0.15 + rbRand(seed * 2 + lf) * 0.35, lf % 2 ? 0.45 : -0.45));
  }
};
// rumpun rapat dari satu pangkal: batang tua kusam + muda hijau segar
const rbClump = (b: ReturnType<typeof CT.batch>, M: RbMats,
  x: number, z: number, count: number, hBase: number, seed: number) => {
  // pangkal rumpun: gundukan tanah + akar/tunggul lama
  b.add(new THREE.SphereGeometry(1, 12, 8), M.soil, rbMat4(x, -0.28, z, 1.25, 0.55, 1.25));
  for (let i = 0; i < count; i++) {
    const a = rbRand(seed * 13 + i * 7) * Math.PI * 2;
    const rr = 0.18 + rbRand(seed + i * 3) * 0.85;
    const cx = x + Math.cos(a) * rr, cz = z + Math.sin(a) * rr * 0.8;
    const old = i % 4 === 0;
    const h = hBase * (0.72 + rbRand(seed * 5 + i) * 0.45);
    rbCulm(b, M, cx, cz, h, 0.25 + rbRand(seed + i * 11) * 0.85, a, old, seed * 100 + i);
  }
  // tunggul bekas tebang di pangkal (potongan miring terang)
  for (let i = 0; i < 4; i++) {
    const a = seed + i * 1.7, rr = 0.55 + rbRand(seed + i) * 0.5;
    const sx = x + Math.cos(a) * rr, sz = z + Math.sin(a) * rr * 0.8;
    b.add(new THREE.CylinderGeometry(0.075, 0.09, 0.34, 10), M.culmOld, rbMat4(sx, 0.17, sz, 1, 1, 1));
    b.add(new THREE.CylinderGeometry(0.068, 0.068, 0.03, 10), M.cutFace, rbEuler4(sx, 0.35, sz, 0.18, 0, 0.12));
    b.add(new THREE.TorusGeometry(0.080, 0.008, 6, 12), M.nodeOld, rbEuler4(sx, 0.20, sz, Math.PI / 2, 0, 0));
  }
};
// rebung kerucut bersisik cokelat kehijauan di pangkal rumpun
const rbRebung = (M: RbMats, s: number, plump = true) => {
  const g = new THREE.Group();
  const tiers = 6;
  for (let i = 0; i < tiers; i++) {
    const u = i / tiers;
    const r = (plump ? 0.30 : 0.15) * (1 - u * 0.72) * s;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.82, r, 0.20 * s, 12),
      i % 2 ? M.rebungDark : M.rebung);
    seg.position.y = (0.10 + i * 0.17) * s; seg.castShadow = true; g.add(seg);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.94, 0.028 * s, 6, 14), M.rebungRim);
    rim.rotation.x = Math.PI / 2; rim.position.y = (0.20 + i * 0.17) * s; g.add(rim);
    // sisik pelepah rebung: segitiga cokelat menempel melingkar
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + i * 0.6;
      const scale = new THREE.Mesh(new THREE.ConeGeometry(0.085 * s, 0.20 * s, 5), M.rebungScale);
      scale.position.set(Math.cos(a) * r * 0.92, (0.16 + i * 0.17) * s, Math.sin(a) * r * 0.92);
      scale.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
      g.add(scale);
    }
  }
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09 * s, 0.34 * s, 10), M.rebungTip);
  tip.position.y = (0.20 + tiers * 0.17) * s; g.add(tip);
  return g;
};

// ikatan tali RAPAT menempel permukaan batang (koreksi pengguna 15 Des
// 12:08 WIB: jangan longgar): lilitan elips persis penampang ikatan
// (halfZ x halfY), 3 lilit berdampingan + simpul + ujung tali menjuntai.
const rbTieBundle = (M: RbMats, halfZ: number, halfY: number, cy: number) => {
  const g = new THREE.Group();
  const pts: THREE.Vector3[] = [];
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * Math.PI * 2;
    pts.push(new THREE.Vector3(0, cy + Math.sin(a) * halfY, Math.cos(a) * halfZ));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  for (const dx of [-0.055, 0, 0.055]) {
    const wrap = new THREE.Mesh(new THREE.TubeGeometry(curve, 56, 0.028, 7, true), M.rope);
    wrap.position.x = dx;
    wrap.castShadow = true; g.add(wrap);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 9, 7), M.rope);
  knot.scale.set(1.25, 0.8, 0.9);
  knot.position.set(0, cy + halfY + 0.015, halfZ * 0.55); g.add(knot);
  for (const sgn of [-1, 1]) {
    const end = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.026, 0.30, 7), M.rope);
    end.position.set(sgn * 0.055, cy + halfY - 0.10, halfZ * 0.55 + 0.045);
    end.rotation.z = sgn * 0.35; end.rotation.x = -0.25; g.add(end);
  }
  return g;
};
// batang rebah/terikat (horizontal beruas) untuk tumpukan/gerobak/rendam
const rbPole = (M: RbMats, len: number, r: number, old = true) => {
  const g = new THREE.Group();
  const mat = old ? M.culmOld : M.culmMid;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.82, r, len, 11), mat);
  body.rotation.z = Math.PI / 2; body.castShadow = true; g.add(body);
  const nodes = Math.round(len / 0.85);
  for (let i = 1; i < nodes; i++) {
    const x = -len / 2 + (i / nodes) * len;
    const rr = r * (1 - (i / nodes) * 0.18);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rr + 0.003, 0.008, 6, 14), old ? M.nodeOld : M.node);
    ring.rotation.y = Math.PI / 2; ring.position.x = x; g.add(ring);
  }
  for (const sgn of [-1, 1]) {
    const face = new THREE.Mesh(new THREE.CylinderGeometry(r * (sgn < 0 ? 0.94 : 0.78), r * (sgn < 0 ? 0.94 : 0.78), 0.025, 11), M.cutFace);
    face.rotation.z = Math.PI / 2; face.position.x = sgn * len / 2; g.add(face);
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.03, 11), M.hollow);
    hole.rotation.z = Math.PI / 2; hole.position.x = sgn * (len / 2 + 0.004); g.add(hole);
  }
  return g;
};
const rbChicken = (M: RbMats, bodyMat: THREE.Material) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 9), bodyMat);
  body.scale.set(1.25, 0.95, 0.9); body.position.y = 0.30; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), bodyMat);
  head.position.set(0.24, 0.52, 0); g.add(head);
  const comb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), M.comb);
  comb.scale.set(1.3, 0.8, 0.45); comb.position.set(0.24, 0.64, 0); g.add(comb);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.13, 7), M.beak);
  beak.rotation.z = -Math.PI / 2; beak.position.set(0.38, 0.50, 0); g.add(beak);
  for (const sgn of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.020, 7, 6), M.eye);
    eye.position.set(0.30, 0.56, sgn * 0.085); g.add(eye);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.22, 6), M.beak);
    leg.position.set(0.02, 0.11, sgn * 0.07); g.add(leg);
  }
  for (let i = 0; i < 4; i++) {
    const tail = new THREE.Mesh(rbLeafletGeo(0.34, 0.09, 0.05), bodyMat);
    tail.position.set(-0.22, 0.42, 0);
    tail.rotation.set((i - 1.5) * 0.28, Math.PI, -0.85);
    g.add(tail);
  }
  return g;
};
// kelapa still-14 (sama persis semua pohon, skala seragam dari tinggi)
const rbCoconut = (b: ReturnType<typeof CT.batch>, M: RbMats, x: number, z: number, h: number) => {
  const s = h / 5.2, segs = 14;
  b.add(new THREE.CylinderGeometry(0.20 * s, 0.30 * s, 0.45 * s, 12), M.cocoRing, rbMat4(x, 0.20 * s, z, 1, 1, 1));
  for (let i = 0; i < segs; i++) {
    const u0 = i / segs, u1 = (i + 1) / segs;
    const r0 = (0.175 - u0 * 0.06) * s, r1 = (0.175 - u1 * 0.06) * s;
    b.add(new THREE.CylinderGeometry(r1, r0, h / segs + 0.012, 12),
      i % 2 ? M.cocoTrunkAlt : M.cocoTrunk, rbMat4(x, h * (u0 + u1) / 2, z, 1, 1, 1));
    if (i > 0) b.add(new THREE.TorusGeometry(r0 + 0.004 * s, 0.016 * s, 6, 18), M.cocoRing,
      rbEuler4(x, h * u0, z, Math.PI / 2, 0, 0));
  }
  const crownY = h;
  b.add(new THREE.SphereGeometry(0.16 * s, 10, 8), M.leafDark, rbMat4(x, crownY + 0.04 * s, z, 1, 1.25, 1));
  const nutGeo = new THREE.SphereGeometry(0.215 * s, 11, 9);
  for (const [bdx, bdz, drop] of [[0.14, 0.95, 1.12], [-0.42, 0.68, 1.26]] as [number, number, number][]) {
    const bx = x + bdx * s, bz = z + bdz * s, by = crownY - drop * s;
    rbBoxSeg(b, M.leafDark, [x, crownY - 0.02 * s, z], [bx, by + 0.34 * s, bz], 0.05 * s, 0.05 * s);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.35, rr = i === 5 ? 0 : 0.24 * s;
      b.add(nutGeo, M.nut, rbMat4(bx + Math.cos(a) * rr, by - (i % 2) * 0.16 * s, bz + Math.sin(a) * rr, 1, 1.16, 1, a));
    }
  }
  const tiers: [number, number, number, number][] = [
    [5, 1.28, 0.34, 2.30], [6, 0.92, 0.68, 2.70], [6, 0.52, 0.94, 2.70], [5, 0.12, 1.20, 2.30]];
  tiers.forEach(([count, rise0, droop0, len0], tier) => {
    const rise = rise0 * s, droop = droop0 * s, len = len0 * s;
    for (let k = 0; k < count; k++) {
      const yaw = (k / count) * Math.PI * 2 + tier * 0.45;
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
      let prev = at(0);
      for (let sg = 1; sg <= 10; sg++) {
        const cur = at(sg / 10), tw = (0.058 - 0.034 * (sg / 10)) * s;
        rbBoxSeg(b, M.cocoTrunkAlt, prev, cur, tw, tw); prev = cur;
      }
      const pairs = 17;
      for (let sg = 2; sg <= pairs; sg++) {
        const u = sg / (pairs + 1), base = at(u);
        const ll = (0.98 * Math.sin(Math.PI * (0.10 + 0.82 * u)) + 0.08) * s;
        for (const sgn of [-1, 1])
          b.add(rbLeafletGeo(ll, 0.090 * s, 0.24 * s), sg % 3 === 0 ? M.leafLight : M.leafMid,
            rbLeafletMat4(base, yaw + sgn * (1.04 - u * 0.40), 0.16 + u * 0.34, sgn * 0.65));
      }
    }
  });
};


// Batang sasaran tebang DINAMIS (arahan pengguna 15 Des 12:26 WIB): tunggul
// tetap, batang atas satu silinder menyatu antar ruas berporos di titik
// potong, terpisah lalu rebah sampai mendarat di tanah.
const rbFallingCulm = (M: RbMats, x: number, z: number, yaw: number, old: boolean, len = 4.6) => {
  const outer = new THREE.Group(); outer.position.set(x, 0, z); outer.rotation.y = yaw;
  const r0 = old ? 0.085 : 0.070;
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(r0 * 0.96, r0 * 1.08, 0.62, 11), old ? M.culmOld : M.culmMid);
  stump.position.y = 0.31; stump.castShadow = true; outer.add(stump);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(r0 * 0.92, r0 * 0.92, 0.03, 11), M.cutFace);
  face.position.y = 0.625; outer.add(face);
  const sring = new THREE.Mesh(new THREE.TorusGeometry(r0 + 0.003, 0.008, 6, 14), old ? M.nodeOld : M.node);
  sring.rotation.x = Math.PI / 2; sring.position.y = 0.30; outer.add(sring);
  const pivot = new THREE.Group(); pivot.position.y = 0.62; outer.add(pivot);
  const bodyGeo = new THREE.CylinderGeometry(r0 * 0.45, r0, len, 11); bodyGeo.translate(0, len / 2, 0);
  const body = new THREE.Mesh(bodyGeo, old ? M.culmOld : M.culmYoung);
  body.castShadow = true; pivot.add(body);
  const bface = new THREE.Mesh(new THREE.CylinderGeometry(r0 * 0.92, r0 * 0.92, 0.025, 11), M.cutFace);
  bface.position.y = 0.012; pivot.add(bface);
  const nodes = Math.max(5, Math.round(len / 0.85));
  for (let i = 1; i < nodes; i++) {
    const u = i / nodes;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r0 * (1 - u * 0.55) + 0.004, 0.009, 6, 14), old ? M.nodeOld : M.node);
    ring.rotation.x = Math.PI / 2; ring.position.y = len * u; pivot.add(ring);
    if (u > 0.45) for (let br = 0; br < 2; br++) {
      const byaw = br * 2.4 + u * 3;
      for (let lf = 0; lf < 5; lf++) {
        const leaf = new THREE.Mesh(rbLeafletGeo(0.58, 0.078, 0.18), lf % 3 === 0 ? M.leafLight : M.leafMid);
        leaf.position.set(Math.cos(byaw) * 0.16, len * u + lf * 0.05, Math.sin(byaw) * 0.16);
        leaf.rotation.set(lf % 2 ? 0.45 : -0.45, -byaw - (lf % 2 ? 0.7 : -0.7), -0.4);
        pivot.add(leaf);
      }
    }
  }
  for (let lf = 0; lf < 8; lf++) {
    const leaf = new THREE.Mesh(rbLeafletGeo(0.64, 0.082, 0.22), lf % 2 ? M.leafLight : M.leafMid);
    leaf.position.y = len;
    leaf.rotation.set(lf % 2 ? 0.45 : -0.45, -lf * 0.79, -0.2);
    pivot.add(leaf);
  }
  return { outer, pivot };
};
const rbSawMesh = (M: RbMats) => {
  const saw = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.13, 0.018), M.sawBlade);
  blade.position.x = -0.30; saw.add(blade);
  for (let i = 0; i < 12; i++) {
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.035, 4), M.sawBlade);
    tooth.position.set(-0.02 - i * 0.055, -0.082, 0); tooth.rotation.x = Math.PI; saw.add(tooth);
  }
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.06), M.sawHandle);
  handle.position.x = 0.16; saw.add(handle);
  return saw;
};
// sudut rebah: diam saat digergaji, lalu terpisah + jatuh makin cepat,
// mendarat di tanah (87 derajat) dengan pantulan kecil lalu diam.
const rbFallAngle = (t: number, cutStart: number, sawDur: number, fallDur: number) => {
  const u = (t - cutStart - sawDur) / fallDur;
  if (u <= 0) return 0;
  if (u >= 1) { const v = Math.min(1, (t - cutStart - sawDur - fallDur) / 0.45);
    return 1.52 - 0.045 * Math.sin(v * Math.PI); }
  return 1.52 * u * u * (0.55 + 0.45 * u);
};

const rbInit = (w: World) => {
  const st = RB.st = CT.stage(w, { light: "day" });
  const M: RbMats = {
    grass: CT.mat("rb-grass", { color: "#3d9142", emissive: "#143d14" }),
    grassDark: CT.mat("rb-grass-dark", { color: "#2f7d38", emissive: "#102e12" }),
    soil: CT.mat("rb-soil", { color: "#7a5636", emissive: "#2e1f10", map: rbWoodTex() }),
    path: CT.mat("rb-path", { color: "#d9bd8a", emissive: "#5e4a26" }),
    water: new THREE.MeshLambertMaterial({ color: "#25a8d8", emissive: "#0d4a66", transparent: true, opacity: 0.94 }),
    waterDeep: CT.mat("rb-water-deep", { color: "#1e8fc4", emissive: "#0a3d5c" }),
    foam: CT.mat("rb-foam", "#ffffff"),
    culmOld: CT.mat("rb-culm-old", { color: "#e8d9a8", emissive: "#5e5226", map: rbBambooTex("rb-bam-old", "#b8a45e", "#d9c47e", "120,100,40") }),
    culmMid: CT.mat("rb-culm-mid", { color: "#cfe8b8", emissive: "#2c5226", map: rbBambooTex("rb-bam-mid", "#5e9e4a", "#8fc46a", "30,80,30") }),
    culmYoung: CT.mat("rb-culm-young", { color: "#e2f4c8", emissive: "#35662c", map: rbBambooTex("rb-bam-young", "#6fb84e", "#a4dc7e", "36,96,36") }),
    node: CT.mat("rb-node", { color: "#e8f0c8", emissive: "#4a5e2c" }),
    nodeOld: CT.mat("rb-node-old", { color: "#c9b478", emissive: "#55431a" }),
    nodeDark: CT.mat("rb-node-dark", { color: "#4a6e3a", emissive: "#1a2e12" }),
    branch: CT.mat("rb-branch", { color: "#6a9e4e", emissive: "#24401a" }),
    leafMid: CT.mat("rb-leaf-mid", { color: "#cfe3c2", emissive: "#1e4423", map: rbLeafTex() }),
    leafLight: CT.mat("rb-leaf-light", { color: "#ffffff", emissive: "#2a552c", map: rbLeafTex() }),
    leafDark: CT.mat("rb-leaf-dark", { color: "#9db98e", emissive: "#1c3d20", map: rbLeafTex() }),
    rebung: CT.mat("rb-rebung", { color: "#8a9e4a", emissive: "#2e3d14" }),
    rebungDark: CT.mat("rb-rebung-dark", { color: "#6e7c38", emissive: "#242e0e" }),
    rebungRim: CT.mat("rb-rebung-rim", { color: "#c9b478", emissive: "#55431a" }),
    rebungScale: CT.mat("rb-rebung-scale", { color: "#8a5e36", emissive: "#33200e" }),
    rebungTip: CT.mat("rb-rebung-tip", { color: "#a4c45e", emissive: "#3a521c" }),
    cutFace: CT.mat("rb-cut-face", { color: "#f2e3b8", emissive: "#6a5a2c" }),
    hollow: CT.mat("rb-hollow", { color: "#8a7a4a", emissive: "#332a12" }),
    wood: CT.mat("rb-wood", { color: "#c49a68", emissive: "#4a3016", map: rbWoodTex() }),
    woodDark: CT.mat("rb-wood-dark", { color: "#7d5a36", emissive: "#33200e", map: rbWoodTex() }),
    rope: CT.mat("rb-rope", "#8a7a52"),
    roof: CT.mat("rb-roof", "#b03a2a"), wall: CT.mat("rb-wall", "#f6e8c8"),
    cocoTrunk: CT.mat("rb-coco-trunk", { color: "#c49a68", emissive: "#5a3c1c" }),
    cocoTrunkAlt: CT.mat("rb-coco-trunk-alt", { color: "#a87f52", emissive: "#4a3016" }),
    cocoRing: CT.mat("rb-coco-ring", { color: "#7d5a36", emissive: "#33200e" }),
    nut: CT.mat("rb-nut", "#a9b84a"),
    chili: CT.mat("rb-chili", { color: "#d92e22", emissive: "#5e0e08" }),
    comb: CT.mat("rb-comb", "#d92e22"), beak: CT.mat("rb-beak", "#f2a03a"),
    eye: CT.mat("rb-eye", "#101418"),
    henWhite: CT.mat("rb-hen-white", { color: "#fff6e8", emissive: "#6a5e4a" }),
    henBrown: CT.mat("rb-hen-brown", { color: "#b06a36", emissive: "#40240e" }),
    henBlack: CT.mat("rb-hen-black", { color: "#3a3f4a", emissive: "#101216" }),
    money: CT.mat("rb-money", "#7ab648"), moneyAlt: CT.mat("rb-money-alt", "#d9a84a"),
    beetle: CT.mat("rb-beetle", { color: "#4a3220", emissive: "#180e06" }),
    beetleShell: CT.mat("rb-beetle-shell", { color: "#7a4a26", emissive: "#2a1808" }),
    powder: CT.mat("rb-powder", { color: "#e8d9a8", emissive: "#6a5a2c" }),
    cloud: CT.mat("rb-cloud", { color: "#ffffff", emissive: "#8a9aa8" }),
    cloudGrey: CT.mat("rb-cloud-grey", { color: "#8fa2b4", emissive: "#3d4c5c" }),
    sun: CT.mat("rb-sun", "#ffd94a"),
    rock: CT.mat("rb-rock", { color: "#8a929c", emissive: "#363c44" }),
    caping: CT.mat("rb-caping", "#cbb37e"),
    sawBlade: CT.mat("rb-saw", { color: "#c8d2da", emissive: "#4a565e" }),
    sawHandle: CT.mat("rb-saw-handle", "#a84a24"),
  };
  const b = CT.batch();
  // ---- TANAH: kebun hijau, jalan tanah, sungai mengalir di depan (z>3.4) ----
  const ground = new THREE.Mesh(new THREE.BoxGeometry(80, 0.5, 34), M.grass);
  ground.position.set(0, -0.26, -6); ground.receiveShadow = true; st.add(ground);
  for (let i = 0; i < 26; i++) { // bercak rumput gelap
    const x = -16 + rbRand(i * 3) * 32, z = -13 + rbRand(i * 7) * 15;
    b.add(new THREE.SphereGeometry(1, 10, 7), M.grassDark, rbMat4(x, -0.16, z, 1.6 + rbRand(i) * 1.8, 0.34, 1.2 + rbRand(i * 5)));
  }
  const path = new THREE.Mesh(new THREE.BoxGeometry(30, 0.07, 1.7), M.path);
  path.position.set(0, 0.015, 2.35); path.receiveShadow = true; st.add(path);
  // sungai: dasar + permukaan beriak, bibir tanah lebih tinggi dari air
  const riverBed = new THREE.Mesh(new THREE.BoxGeometry(80, 0.4, 4.6), M.soil);
  riverBed.position.set(0, -0.55, 5.6); st.add(riverBed);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(80, 4.3, 60, 6), M.water);
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0.03, 5.6); water.receiveShadow = true; st.add(water);
  const waterDeep = new THREE.Mesh(new THREE.BoxGeometry(80, 0.06, 1.7), M.waterDeep);
  waterDeep.position.set(0, 0.015, 5.7); st.add(waterDeep);
  for (const bz of [3.32, 7.88]) { // bibir sungai tanah
    const bank = new THREE.Mesh(new THREE.BoxGeometry(80, 0.42, 0.85), M.soil);
    bank.position.set(0, -0.10, bz); bank.receiveShadow = true; st.add(bank);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(80, 0.14, 0.5), M.grassDark);
    lip.position.set(0, 0.10, bz); st.add(lip);
  }
  RB.ripples = [];
  for (let i = 0; i < 34; i++) { // riak lengkung mengalir (bukan Points)
    const x = -17 + rbRand(i * 3) * 34, z = 3.9 + rbRand(i * 7) * 3.4;
    const rip = new THREE.Mesh(new THREE.TorusGeometry(0.30 + rbRand(i) * 0.28, 0.020, 5, 16, Math.PI * 1.15),
      i % 3 ? M.foam : M.waterDeep);
    rip.rotation.x = Math.PI / 2; rip.rotation.z = rbRand(i * 11) * 3;
    rip.position.set(x, 0.065, z); st.add(rip);
    RB.ripples.push({ m: rip, x, z, ph: i * 1.31 });
  }
  for (let i = 0; i < 12; i++) { // batu sungai kontak air, TIDAK di area rendaman
    let x = -15 + rbRand(i * 5) * 30, z = 4.0 + rbRand(i * 9) * 3.2;
    if (x > -3.8 && x < 2.6 && z > 4.1 && z < 6.3) z = 6.75 + (i % 3) * 0.28; // geser dari batang rendaman (koreksi 15 Des 12:09)
    b.add(new THREE.SphereGeometry(0.22 + rbRand(i) * 0.30, 9, 7), M.rock,
      rbMat4(x, -0.08, z, 1.15, 0.72, 1, rbRand(i * 3) * 6));
  }
  // ---- RUMPUN BAMBU: utama Darto + 4 rumpun lain + rumpun Tetangga ----
  rbClump(b, M, -2.6, -2.2, 30, 7.6, 3);      // utama
  rbClump(b, M, -8.2, -4.6, 18, 7.0, 7);
  rbClump(b, M, 2.8, -5.2, 18, 7.3, 11);
  rbClump(b, M, -12.5, -1.5, 14, 6.6, 17);
  rbClump(b, M, 7.6, -6.4, 16, 7.1, 23);
  rbClump(b, M, 10.8, -2.0, 16, 6.8, 31);     // Tetangga (twist: tinggal tunggul di depan)
  // tunggul rumpun Tetangga hasil tebang semua (twist)
  for (let i = 0; i < 12; i++) {
    const a = rbRand(i * 7 + 40) * Math.PI * 2, rr = 0.3 + rbRand(i * 3 + 40) * 1.0;
    const sx = 10.8 + Math.cos(a) * rr, sz = -0.55 + Math.sin(a) * rr * 0.55;
    const hh = 0.30 + rbRand(i + 40) * 0.35;
    b.add(new THREE.CylinderGeometry(0.070, 0.088, hh, 10), i % 3 ? M.culmMid : M.culmOld,
      rbMat4(sx, hh / 2, sz, 1, 1, 1));
    b.add(new THREE.CylinderGeometry(0.062, 0.062, 0.03, 10), M.cutFace, rbEuler4(sx, hh + 0.01, sz, 0.22, 0, 0.15));
  }
  // rebung gemuk pangkal rumpun utama + rebung kurus di tunggul Tetangga
  const rebungBig = rbRebung(M, 1.15, true); rebungBig.position.set(-1.15, 0.02, -0.95); st.add(rebungBig); RB.rebungBig = rebungBig;
  const rebung2 = rbRebung(M, 0.8, true); rebung2.position.set(-3.9, 0.02, -1.15); st.add(rebung2);
  const rebungThin = rbRebung(M, 0.85, false); rebungThin.position.set(10.15, 0.02, 0.15); st.add(rebungThin);
  const rebungThin2 = rbRebung(M, 0.6, false); rebungThin2.position.set(11.45, 0.02, -0.15); st.add(rebungThin2);
  // ---- rumah latar + kelapa still-14 di tanah bebas ----
  for (const [hx, hz] of [[-6.8, -9.6], [5.6, -10.2]] as [number, number][]) {
    b.add(new THREE.BoxGeometry(3.6, 2.0, 2.7), M.wall, rbMat4(hx, 1.0, hz, 1, 1, 1));
    for (const sgn of [-1, 1]) {
      const roof = new THREE.BoxGeometry(4.2, 0.13, 2.0);
      roof.applyMatrix4(rbEuler4(hx, 2.55, hz + sgn * 0.80, sgn * 0.58, 0, 0));
      b.add(roof, M.roof);
    }
    b.add(new THREE.BoxGeometry(0.8, 1.3, 0.08), M.woodDark, rbMat4(hx - 0.7, 0.65, hz + 1.38, 1, 1, 1));
    b.add(new THREE.BoxGeometry(0.85, 0.8, 0.08), M.wood, rbMat4(hx + 0.85, 1.25, hz + 1.38, 1, 1, 1));
  }
  rbCoconut(b, M, -11.5, -7.6, 5.6);
  rbCoconut(b, M, 12.6, -7.2, 5.9);
  rbCoconut(b, M, 0.4, -11.4, 6.2);
  // pohon teduh tempat pengeringan
  b.add(new THREE.CylinderGeometry(0.16, 0.26, 2.6, 9), M.woodDark, rbMat4(6.9, 1.3, -0.9, 1, 1, 1));
  for (const [dx, dy, dz, r, mat] of [[0, 3.3, 0, 1.25, M.leafDark], [-0.85, 2.95, 0.2, 0.9, M.leafMid],
    [0.85, 3.05, -0.15, 0.95, M.leafMid], [0.1, 3.85, 0, 0.9, M.leafLight]] as [number, number, number, number, THREE.Material][])
    b.add(new THREE.SphereGeometry(1, 11, 8), mat, rbMat4(6.9 + dx, dy, -0.9 + dz, r, r * 0.82, r));
  // batang dikeringkan berdiri di bawah pohon teduh (kaki di tanah, sandar palang)
  for (let i = 0; i < 6; i++) {
    const px = 4.85 + i * 0.34;
    const pole = rbPole(M, 4.4, 0.062, true);
    pole.position.set(px, 2.05, 0.15 + (i % 2) * 0.10);
    pole.rotation.z = Math.PI / 2 - 0.16; pole.rotation.y = 0.06;
    st.add(pole);
  }
  for (let i = 0; i < 6; i++) {
    const px = 4.85 + i * 0.34 - 0.08, pz = 0.15 + (i % 2) * 0.10;
    for (const dy of [-0.04, 0.04])
      b.add(new THREE.TorusGeometry(0.068, 0.018, 6, 12), M.rope, rbEuler4(px, 1.55 + dy, pz, Math.PI / 2, 0, 0.16));
    rbBoxSeg(b, M.rope, [px, 1.55, pz], [px, 1.55, 0.55], 0.032, 0.032);
  }
  rbBoxSeg(b, M.woodDark, [4.6, 1.55, 0.55], [7.0, 1.55, 0.55], 0.07, 0.07);
  for (const px of [4.7, 6.9]) b.add(new THREE.CylinderGeometry(0.055, 0.07, 1.55, 8), M.woodDark, rbMat4(px, 0.78, 0.55, 1, 1, 1));
  // ---- ajir cabai dari bambu + tanaman cabai berbuah ----
  const bed = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.30, 1.15), M.soil);
  bed.position.set(-7.4, 0.15, 1.15); bed.receiveShadow = true; st.add(bed);
  for (let i = 0; i < 5; i++) {
    const px = -8.75 + i * 0.68;
    const ajir = rbPole(M, 1.75, 0.035, true);
    ajir.position.set(px, 0.95, 1.02); ajir.rotation.z = Math.PI / 2 + (i % 2 ? 0.05 : -0.05);
    st.add(ajir);
    for (const dy of [-0.035, 0.035])
      b.add(new THREE.TorusGeometry(0.042, 0.017, 6, 12), M.rope, rbEuler4(px, 1.28 + dy, 1.02, Math.PI / 2, 0, 0));
    rbBoxSeg(b, M.rope, [px, 1.28, 1.02], [px + 0.05, 1.22, 1.28], 0.030, 0.030);
    b.add(new THREE.SphereGeometry(0.038, 8, 6), M.rope, rbMat4(px + 0.02, 1.30, 1.08, 1.2, 0.8, 0.9));
    // tanaman cabai: batang + daun + buah merah menggantung
    rbBoxSeg(b, M.branch, [px, 0.28, 1.28], [px + 0.06, 1.05, 1.28], 0.035, 0.035);
    for (let lf = 0; lf < 9; lf++) {
      const lyaw = lf * 0.7 + i;
      b.add(rbLeafletGeo(0.42, 0.13, 0.10), lf % 2 ? M.leafLight : M.leafMid,
        rbLeafletMat4([px + 0.05, 0.62 + (lf % 4) * 0.16, 1.28], lyaw, 0.30, lf % 2 ? 0.4 : -0.4));
    }
    for (let fr = 0; fr < 6; fr++) {
      const a = fr * 1.05 + i * 2;
      b.add(new THREE.ConeGeometry(0.038, 0.20, 7), M.chili,
        rbEuler4(px + 0.05 + Math.cos(a) * 0.20, 0.78 + (fr % 3) * 0.17, 1.28 + Math.sin(a) * 0.20, Math.PI + 0.35, 0, Math.cos(a) * 0.4));
    }
  }
  // ---- kandang ayam bambu: rangka batang + bilah + atap + ayam ----
  const coop = new THREE.Group(); coop.position.set(13.4, 0, 2.3); coop.rotation.y = -0.22; st.add(coop);
  const coopBase = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 1.5), M.wood);
  coopBase.position.y = 0.55; coopBase.castShadow = true; coop.add(coopBase);
  for (const [cx, cz] of [[-1.05, -0.65], [1.05, -0.65], [-1.05, 0.65], [1.05, 0.65]] as [number, number][]) {
    const leg = rbPole(M, 1.95, 0.05, true);
    leg.position.set(cx, 0.98, cz); leg.rotation.z = Math.PI / 2; coop.add(leg);
  }
  for (const [cx, cz] of [[-1.05, -0.65], [1.05, -0.65], [-1.05, 0.65], [1.05, 0.65]] as [number, number][])
    for (const dy of [-0.04, 0.04]) {
      const lash = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.018, 6, 12), M.rope);
      lash.rotation.x = Math.PI / 2; lash.position.set(cx, 0.62 + dy, cz); coop.add(lash);
    }
  for (let i = 0; i < 11; i++) { // bilah bambu dinding depan/belakang
    for (const cz of [-0.68, 0.68]) {
      const slat = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.05, 7), M.culmOld);
      slat.position.set(-1.05 + i * 0.21, 1.12, cz); coop.add(slat);
    }
  }
  for (const sgn of [-1, 1]) {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.09, 1.15), M.roof);
    roof.position.set(0, 1.92, sgn * 0.46); roof.rotation.x = sgn * 0.52; roof.castShadow = true; coop.add(roof);
    const perch = rbPole(M, 2.1, 0.035, true);
    perch.position.set(0, 0.88, sgn * 0.30); coop.add(perch);
  }
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.55), M.wood);
  ramp.position.set(-1.72, 0.30, 0); ramp.rotation.z = -0.42; coop.add(ramp);
  RB.chickens = [];
  const henMats = [M.henWhite, M.henBrown, M.henBlack, M.henBrown];
  henMats.forEach((hm, i) => {
    const hen = rbChicken(M, hm);
    hen.position.set(11.9 + i * 0.85, 0, 3.0 - (i % 2) * 0.55);
    hen.rotation.y = -0.6 + i * 0.7;
    st.add(hen); RB.chickens!.push(hen);
  });
  const henCoop = rbChicken(M, M.henWhite);
  henCoop.position.set(0.45, 0.62, 0.1); henCoop.rotation.y = 2.6; coop.add(henCoop);
  // ---- tumpukan sepuluh batang terikat di tanah (hook/payoff) ----
  const stack = new THREE.Group(); stack.position.set(0.9, 0, 1.15); stack.rotation.y = 0.18; st.add(stack);
  const stackPos: [number, number][] = [[-0.30, 0.09], [-0.10, 0.09], [0.10, 0.09], [0.30, 0.09],
    [-0.20, 0.25], [0, 0.25], [0.20, 0.25], [-0.10, 0.41], [0.10, 0.41], [0, 0.56]];
  stackPos.forEach(([pz, py], i) => {
    const pole = rbPole(M, 4.6, 0.082, true);
    pole.position.set((i % 3 - 1) * 0.06, py, pz); stack.add(pole);
  });
  for (const tx of [-1.5, 1.5]) {
    const tie = rbTieBundle(M, 0.385, 0.320, 0.325);
    tie.position.x = tx; stack.add(tie);
  }
  // ---- gerobak batang: roda, bak, batang anak grup ikut goyangan ----
  const cart = new THREE.Group(); cart.position.set(-4.6, 0, 2.35); cart.rotation.y = 0.35; st.add(cart); RB.cart = cart;
  const cartBed = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.12, 1.15), M.wood);
  cartBed.position.y = 0.78; cartBed.castShadow = true; cart.add(cartBed);
  for (const sgn of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.34, 0.07), M.woodDark);
    side.position.set(0, 0.98, sgn * 0.54); cart.add(side);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.07, 8, 18), M.woodDark);
    wheel.position.set(-0.55, 0.42, sgn * 0.62); cart.add(wheel);
    for (let sp = 0; sp < 4; sp++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.76, 0.055), M.wood);
      spoke.position.copy(wheel.position); spoke.rotation.z = sp * Math.PI / 4; cart.add(spoke);
    }
    const handle = rbPole(M, 1.5, 0.04, true);
    handle.position.set(1.75, 0.72, sgn * 0.42); handle.rotation.z = 0.18; cart.add(handle);
    const legC = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.72, 8), M.woodDark);
    legC.position.set(1.05, 0.36, sgn * 0.45); cart.add(legC);
  }
  for (let i = 0; i < 7; i++) { // batang di gerobak: anak grup, ikut badan gerobak
    const pole = rbPole(M, 4.3, 0.075, true);
    pole.position.set(0, 0.95 + Math.floor(i / 4) * 0.16, -0.30 + (i % 4) * 0.20);
    cart.add(pole);
  }
  for (const tx of [-0.9, 0.9]) {
    const cartTie = rbTieBundle(M, 0.378, 0.158, 1.03);
    cartTie.position.x = tx; cart.add(cartTie);
  }
  // ---- batang direndam sungai terikat, kontak air, ikut riak ----
  const soak = new THREE.Group(); soak.position.set(-0.6, 0.06, 5.15); soak.rotation.y = 0.10; st.add(soak); RB.soak = soak;
  for (let i = 0; i < 6; i++) {
    const pole = rbPole(M, 4.8, 0.080, true);
    pole.position.set((i % 2) * 0.08, (i % 3) * 0.05, -0.42 + i * 0.17);
    soak.add(pole);
  }
  for (const tx of [-1.7, 0, 1.7]) {
    const tie = rbTieBundle(M, 0.512, 0.132, 0.05);
    tie.position.x = tx; soak.add(tie);
  }
  for (const sx of [-2.1, 2.1]) { // pasak penahan di air
    const stake = rbPole(M, 1.1, 0.05, true);
    stake.position.set(sx, 0.18, 0.62); stake.rotation.z = Math.PI / 2 - 0.25; soak.add(stake);
  }
  // ---- batang berlubang bubuk + serbuk (twist close-up) ----
  const bored = new THREE.Group(); bored.position.set(8.0, 0, 2.0); bored.rotation.y = -0.5; st.add(bored);
  for (let i = 0; i < 4; i++) {
    const pole = rbPole(M, 3.6, 0.078, i % 2 === 0);
    pole.position.set(0, 0.09 + Math.floor(i / 3) * 0.15, -0.18 + (i % 3) * 0.18);
    bored.add(pole);
    for (let holeI = 0; holeI < 9; holeI++) { // lubang bubuk gelap di permukaan
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.02, 8), M.eye);
      hole.position.set(-1.4 + rbRand(i * 9 + holeI) * 2.8, pole.position.y + 0.072, pole.position.z + (rbRand(holeI + i) - 0.5) * 0.07);
      bored.add(hole);
    }
  }
  const powder = new THREE.Mesh(new THREE.SphereGeometry(1, 11, 8), M.powder);
  powder.scale.set(0.85, 0.13, 0.5); powder.position.set(0.3, 0.02, 0.55); bored.add(powder);
  // kumbang bubuk kecil di batang tua (prop kecil diorbit)
  const beetle = new THREE.Group(); beetle.position.set(-1.34, 2.30, -1.20); st.add(beetle); RB.beetle = beetle;
  const bBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 11, 8), M.beetleShell);
  bBody.scale.set(1.5, 0.75, 0.9); beetle.add(bBody);
  const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.065, 9, 7), M.beetle);
  bHead.position.set(0.17, -0.01, 0); beetle.add(bHead);
  for (const sgn of [-1, 1]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.24, 5), M.beetle);
    ant.position.set(0.28, 0.06, sgn * 0.06); ant.rotation.z = -1.1; ant.rotation.x = sgn * 0.5; beetle.add(ant);
    for (let lg = 0; lg < 3; lg++) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.014, 0.20, 5), M.beetle);
      leg.position.set(-0.08 + lg * 0.09, -0.10, sgn * 0.11);
      leg.rotation.x = sgn * 0.9; beetle.add(leg);
    }
    const eyeB = new THREE.Mesh(new THREE.SphereGeometry(0.020, 7, 6), M.eye);
    eyeB.position.set(0.21, 0.035, sgn * 0.045); beetle.add(eyeB);
  }
  const wingLine = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.012, 0.018), M.beetle);
  wingLine.position.set(-0.02, 0.082, 0); beetle.add(wingLine);
  // batang sasaran tebang DINAMIS: aturan (Tetangga), tebang (Darto),
  // twist (Tetangga tebang semua) — close-up potong sampai mendarat.
  const fallMain = rbFallingCulm(M, -0.55, -0.75, -0.15, true);
  st.add(fallMain.outer); RB.fallMain = fallMain.pivot;
  const fallAturan = rbFallingCulm(M, 9.65, -0.75, 0.4, true);
  st.add(fallAturan.outer); RB.fallAturan = fallAturan.pivot;
  RB.fallTwist = [];
  for (const [fx, fz, fyaw, fold] of [[10.15, -0.9, 0.25, false], [10.75, -1.25, 0.45, true], [11.3, -0.75, -0.15, false]] as [number, number, number, boolean][]) {
    const fc = rbFallingCulm(M, fx, fz, fyaw, fold, 4.3);
    st.add(fc.outer); RB.fallTwist.push(fc.pivot);
  }
  // batang berdiri khusus kumbang bubuk (tidak ikut rebah)
  const beetleCulm = rbFallingCulm(M, -1.45, -1.35, 0, true);
  st.add(beetleCulm.outer);
  const saw = rbSawMesh(M); saw.position.set(0.05, 0.62, -0.55); st.add(saw); RB.saw = saw;
  const saw2 = rbSawMesh(M); saw2.position.set(9.05, 0.62, 0.15); saw2.rotation.y = 0.9; st.add(saw2); RB.saw2 = saw2;
  const saw3 = rbSawMesh(M); saw3.position.set(9.85, 0.62, -0.45); saw3.rotation.y = 0.55; st.add(saw3); RB.saw3 = saw3;
  // uang pembayaran pengepul (prop kecil, tanpa papan)
  const money = new THREE.Group(); money.position.set(2.40, 1.04, 1.88); st.add(money); RB.money = money;
  for (let i = 0; i < 5; i++) {
    const bill = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.02, 0.26), i % 2 ? M.money : M.moneyAlt);
    bill.position.set((rbRand(i) - 0.5) * 0.05, i * 0.022, (rbRand(i * 3) - 0.5) * 0.04);
    bill.rotation.y = (rbRand(i * 7) - 0.5) * 0.35; money.add(bill);
  }
  // caping Darto mengikuti karakter
  const caping = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.22, 16), M.caping);
  st.add(caping); RB.caping = caping;
  // matahari kemarau + awan; awan mendung twist terpisah
  const sun = new THREE.Group(); sun.position.set(-9, 8.6, -14); st.add(sun); RB.sun = sun;
  const sunBall = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 12), M.sun); sun.add(sunBall);
  for (let i = 0; i < 8; i++) {
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.85, 6), M.sun);
    const a = i * Math.PI / 4;
    ray.position.set(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0);
    ray.rotation.z = a - Math.PI / 2; sun.add(ray);
  }
  const cloudGrey = new THREE.Group(); cloudGrey.position.set(10.5, 7.6, -6); st.add(cloudGrey); RB.cloudGrey = cloudGrey;
  for (const [dx, dy, r] of [[0, 0, 1.5], [-1.3, -0.25, 1.1], [1.35, -0.2, 1.15], [0.3, 0.55, 1.05]] as [number, number, number][]) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), M.cloudGrey);
    puff.scale.set(r, r * 0.55, r * 0.8); puff.position.set(dx, dy, 0); cloudGrey.add(puff);
  }
  for (const [cx, cy, cz] of [[-6, 8.8, -13], [4, 9.4, -14], [12, 8.4, -12]] as [number, number, number][]) {
    const cloud = new THREE.Group(); cloud.position.set(cx, cy, cz); st.add(cloud);
    for (const [dx, dy, r] of [[0, 0, 1.3], [-1.1, -0.2, 0.95], [1.15, -0.15, 1.0]] as [number, number, number][]) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), M.cloud);
      puff.scale.set(r, r * 0.5, r * 0.75); puff.position.set(dx, dy, 0); cloud.add(puff);
    }
  }
  // hujan twist: garis miring (bukan Points), hanya beat hujan
  const rain = new THREE.Group(); st.add(rain); RB.rain = rain;
  const rainMat = new THREE.MeshLambertMaterial({ color: "#bfe2f2", emissive: "#4a6a7e", transparent: true, opacity: 0.75 });
  for (let i = 0; i < 130; i++) {
    const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 5), rainMat);
    drop.position.set(7.5 + rbRand(i * 3) * 7, rbRand(i * 7) * 7, -3.5 + rbRand(i * 11) * 6);
    drop.rotation.z = 0.28; rain.add(drop);
  }
  // bumbu: capung sungai + daun bambu jatuh berputar
  RB.dragonflies = [];
  for (let i = 0; i < 3; i++) {
    const df = new THREE.Group(); st.add(df); RB.dragonflies.push(df);
    const dfBody = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.035, 0.42, 7),
      CT.mat(`rb-dragon-${i}`, i % 2 ? "#2e9ec7" : "#e8542e"));
    dfBody.rotation.z = Math.PI / 2; df.add(dfBody);
    for (const sgn of [-1, 1]) for (const fx of [0.08, -0.05]) {
      const wing = new THREE.Mesh(rbLeafletGeo(0.34, 0.10, 0.02),
        new THREE.MeshLambertMaterial({ color: "#dff4fa", emissive: "#5e7e8e", transparent: true, opacity: 0.65, side: THREE.DoubleSide }));
      wing.position.set(fx, 0.03, 0); wing.rotation.y = sgn > 0 ? -0.5 : Math.PI + 0.5;
      df.add(wing);
    }
  }
  RB.fallLeaves = [];
  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.Mesh(rbLeafletGeo(0.55, 0.085, 0.10), i % 2 ? M.leafLight : M.leafMid);
    st.add(leaf); RB.fallLeaves.push(leaf);
  }
  // burung kecil lewat latar
  for (let i = 0; i < 5; i++) {
    const bird = new THREE.Group();
    bird.position.set(-8 + i * 1.1, 6.4 + (i % 2) * 0.5, -11 - i * 0.4);
    const bb2 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 9, 7), M.henBlack);
    bb2.scale.set(1.5, 0.8, 0.8); bird.add(bb2);
    for (const sgn of [-1, 1]) {
      const wing = new THREE.Mesh(rbLeafletGeo(0.42, 0.13, 0.04), M.henBlack);
      wing.rotation.y = sgn > 0 ? -0.4 : Math.PI + 0.4; wing.rotation.z = sgn * 0.35;
      bird.add(wing);
    }
    st.add(bird);
  }
  CT.build(b, st);
  return st;
};

// ---- KAMERA kata pemicu: pose tiba tepat di kata, slide 0,35 ----
const RB_POSES: [number, RbCamPose][] = [
  [0, { pos: [3.6, 3.6, 12.5], tgt: [-1.4, 2.0, -1.8], fov: 46, roll: 0 }],
  [1.38, { pos: [4.6, 2.7, 8.2], tgt: [-0.7, 1.1, -0.4], fov: 45, roll: 0 }],
  [5.22, { pos: [3.6, 3.6, 12.5], tgt: [-1.4, 2.0, -1.8], fov: 46, roll: 0 }],
  [RB_T.cutAturan, { pos: [6.9, 1.9, 4.9], tgt: [9.45, 1.05, -0.55], fov: 43, roll: 0 }],
  [13.06, { pos: [4.6, 2.8, 6.4], tgt: [8.9, 1.8, -0.6], fov: 45, roll: 0 }],
  [15.56, { pos: [2.6, 2.8, 6.8], tgt: [8.8, 2.0, -1.2], fov: 45, roll: 0 }],
  [20.58, { pos: [1.4, 2.8, 4.6], tgt: [-2.2, 2.6, -1.9], fov: 44, roll: 0 }],
  [26.24, { pos: [3.2, 2.4, 5.2], tgt: [-0.5, 1.4, -0.6], fov: 44, roll: 0 }],
  [32.16, { pos: [-2.6, 12.5, 8.5], tgt: [-2.6, 0.4, -2.4], fov: 46, roll: 0 }],
  [39.12, { pos: [1.1, 1.5, 2.9], tgt: [-1.15, 0.8, -0.95], fov: 42, roll: 0 }],
  [RB_T.cutTebang, { pos: [2.5, 1.9, 4.6], tgt: [-0.45, 1.05, -0.65], fov: 43, roll: 0 }],
  [48.18, { pos: [3.6, 3.0, 6.4], tgt: [-1.0, 2.2, -1.2], fov: 44, roll: 0 }],
  [52.62, { pos: [0.6, 2.9, 1.6], tgt: [-1.38, 2.3, -1.28], fov: 40, roll: 0 }],
  [55.30, { pos: [3.6, 2.2, 11.2], tgt: [-0.7, 0.0, 5.1], fov: 44, roll: 0 }],
  [57.44, { pos: [2.2, 2.6, 5.6], tgt: [5.7, 1.9, 0.3], fov: 44, roll: 0 }],
  [59.26, { pos: [4.8, 2.6, 7.2], tgt: [0.7, 0.9, 1.1], fov: 44, roll: 0 }],
  [65.26, { pos: [5.2, 2.4, 6.0], tgt: [2.2, 1.0, 1.5], fov: 43, roll: 0 }],
  [70.52, { pos: [-4.2, 2.4, 6.2], tgt: [-7.4, 1.0, 1.15], fov: 44, roll: 0 }],
  [72.52, { pos: [10.6, 2.4, 8.8], tgt: [13.2, 1.0, 2.4], fov: 44, roll: 0 }],
  [RB_T.cutTwist, { pos: [7.0, 2.1, 5.4], tgt: [10.45, 1.05, -0.85], fov: 44, roll: 0 }],
  [83.00, { pos: [5.2, 2.0, 6.0], tgt: [8.0, 0.35, 1.9], fov: 43, roll: 0 }],
  [87.80, { pos: [7.2, 1.6, 3.9], tgt: [10.15, 0.65, 0.15], fov: 42, roll: 0 }],
  [92.74, { pos: [6.2, 2.2, 5.6], tgt: [9.4, 1.1, 0.4], fov: 43, roll: 0 }],
  [99.42, { pos: [-0.6, 10.5, 13.5], tgt: [-1.2, 1.0, -2.2], fov: 46, roll: 0 }],
];
const rbCamAt = (t: number): RbCamPose => {
  let cur = RB_POSES[0][1];
  for (let i = 1; i < RB_POSES.length; i++) {
    const [pt, pose] = RB_POSES[i];
    if (t >= pt) { cur = pose; continue; }
    if (t >= pt - 0.35) {
      const u = rbSmooth((t - (pt - 0.35)) / 0.35);
      return { pos: rbLerp3(cur.pos, pose.pos, u), tgt: rbLerp3(cur.tgt, pose.tgt, u),
        fov: rbLerp(cur.fov, pose.fov, u), roll: rbLerp(cur.roll, pose.roll, u) };
    }
    break;
  }
  return cur;
};

const rbFrame = (t: number) => {
  const st = RB.st!;
  const c = rbCamAt(t);
  st.look(c.pos, c.tgt, c.fov, c.roll);
  st.dof(0);
  const rainOn = t >= RB_T.hujan && t < RB_T.penutup;
  if (RB.rain) {
    RB.rain.visible = rainOn;
    if (rainOn) RB.rain.children.forEach((d, i) => {
      d.position.y = 7 - ((t * 6.5 + rbRand(i * 7) * 7) % 7);
    });
  }
  if (RB.cloudGrey) RB.cloudGrey.visible = t >= RB_T.mendung && t < RB_T.cerahLagi;
  // lompatan waktu twist: TANPA papan/kartu (koreksi pengguna 15 Des 12:07 WIB)
  if (RB.sun) RB.sun.visible = !(t >= RB_T.mendung && t < RB_T.cerahLagi);
  // gerobak bergoyang halus di jalan; batang anak grup ikut badan gerobak
  if (RB.cart) {
    RB.cart.position.y = 0.02 * Math.sin(t * 5.2);
    RB.cart.rotation.z = 0.018 * Math.sin(t * 5.2 + 0.6);
    RB.cart.rotation.x = 0.012 * Math.sin(t * 4.1);
  }
  if (RB.soak) { // rendaman ikut riak sungai
    RB.soak.position.y = 0.06 + 0.035 * Math.sin(t * 2.6);
    RB.soak.rotation.z = 0.016 * Math.sin(t * 2.6 + 0.8);
    RB.soak.rotation.x = 0.012 * Math.sin(t * 2.1);
  }
  RB.ripples?.forEach((r) => {
    r.m.position.x = r.x + ((t * 0.55 + r.ph) % 2.4) - 1.2;
    const s = 1 + 0.18 * Math.sin(t * 2.4 + r.ph);
    r.m.scale.set(s, s, 1);
  });
  // MENEBANG (arahan 12:26): kamera close-up titik potong (pose di atas),
  // gergaji memotong utuh, batang terpisah, rebah sampai mendarat, tahan.
  const rbDrop = (pv: THREE.Group, ang: number) => {
    pv.rotation.x = ang;
    pv.position.y = 0.62 - 0.53 * rbSmooth(ang / 1.52);
  };
  if (RB.fallAturan) rbDrop(RB.fallAturan, rbFallAngle(t, RB_T.cutAturan, 1.7, 1.5));
  if (RB.fallMain) rbDrop(RB.fallMain, rbFallAngle(t, RB_T.cutTebang, 1.7, 1.5));
  RB.fallTwist?.forEach((pv, i) => {
    rbDrop(pv, rbFallAngle(t, RB_T.cutTwist + i * 0.55, 0.95, 1.35));
  });
  if (RB.saw2) { const on = t >= RB_T.cutAturan && t < RB_T.cutAturan + 1.85;
    RB.saw2.visible = on;
    if (on) { RB.saw2.position.x = 9.05 + 0.07 * Math.sin(t * 11); RB.saw2.position.z = 0.15 + 0.05 * Math.sin(t * 11); } }
  if (RB.saw) { const on = t >= RB_T.cutTebang && t < RB_T.cutTebang + 1.85;
    RB.saw.visible = on;
    if (on) RB.saw.position.x = 0.05 + 0.10 * Math.sin(t * 11); }
  if (RB.saw3) { const on = t >= RB_T.cutTwist && t < RB_T.cutTwist + 2.2;
    RB.saw3.visible = on;
    if (on) { RB.saw3.position.x = 9.85 + 0.07 * Math.sin(t * 12); RB.saw3.position.z = -0.45 + 0.05 * Math.sin(t * 12); } }
  if (RB.beetle) {
    RB.beetle.visible = t >= RB_T.bubuk - 0.5 && t < RB_T.rendam;
    RB.beetle.rotation.y = 0.5 * Math.sin(t * 1.7);
    RB.beetle.position.y = 2.30 + 0.05 * Math.sin(t * 3.1);
  }
  if (RB.money) {
    RB.money.visible = t >= RB_T.uang - 0.5 && t < RB_T.ajir;
    RB.money.position.y = 1.04 + 0.03 * Math.sin(t * 6);
    RB.money.rotation.y = 0.25 * Math.sin(t * 2.2);
  }
  if (RB.rebungBig) { // timelapse kecil rebung meninggi
    const u = t >= RB_T.rebung - 1 && t < RB_T.tebang - 1 ? 1 + 0.22 * rbSmooth((t - (RB_T.rebung - 1)) / 5) : 1;
    RB.rebungBig.scale.set(1, u, 1);
  }
  RB.chickens?.forEach((hen, i) => {
    hen.position.y = Math.abs(Math.sin(t * 7 + i * 1.7)) * 0.035;
    hen.rotation.y = -0.6 + i * 0.7 + 0.35 * Math.sin(t * 0.9 + i * 2.1);
    hen.rotation.z = 0.10 * Math.sin(t * 7 + i);
  });
  RB.dragonflies?.forEach((df, i) => {
    const a = t * (0.55 + i * 0.13) + i * 2.2;
    df.position.set(-2 + Math.cos(a) * (3.2 + i), 0.75 + 0.35 * Math.sin(t * 2.3 + i), 4.9 + Math.sin(a) * 0.9);
    df.rotation.y = -a;
  });
  RB.fallLeaves?.forEach((leaf, i) => {
    const u = ((t * 0.16 + rbRand(i * 7)) % 1);
    leaf.position.set(-4.5 + rbRand(i * 3) * 6 + Math.sin(t * 1.8 + i) * 0.5,
      4.6 - u * 4.4, -1.6 + rbRand(i * 11) * 2.6);
    leaf.rotation.set(t * 1.6 + i, t * 2.1 + i * 2, t * 1.2);
  });
  const place = (id: number, who: typeof RB_DARTO, at: P3, o: RbFront = {}, hopY = 0) => {
    st.person({
      id, who, at: [at[0], at[1] + hopY, at[2]], scale: o.scale ?? 1,
      front: {
        mode: (o.mode ?? "stand") as never, expr: (o.expr ?? "neutral") as never,
        wave: o.wave, tilt: o.tilt ?? 0, headTilt: o.headTilt ?? 0, look: o.look ?? 0, phase: o.phase ?? 0,
      },
    });
    if (id === 2 && RB.caping) {
      RB.caping.visible = at[0] < 15;
      RB.caping.position.set(at[0], 1.78 + at[1] + hopY, at[2]);
      RB.caping.rotation.z = 0.06 + 0.04 * Math.sin(t * 2.1) + (o.tilt ?? 0) * 0.012;
    }
  };
  const hide: P3 = [24, -8, -20];
  // Darto: hook samping tumpukan -> reveal -> tebang -> payoff -> penutup
  if (t < RB_T.reveal - 2) place(2, RB_DARTO, [-0.9, 0, 0.9], { expr: "smile", wave: rbSweep(t, 6, 0.66, 0.24), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: 1 });
  else if (t >= RB_T.rebung && t < RB_T.tebang) place(2, RB_DARTO, hide, { scale: 0.01 });
  else if (t < RB_T.tebang - 2) place(2, RB_DARTO, [0.15, 0, -0.15], { expr: "grin", wave: 0.88 + 0.10 * Math.sin(t * 5), tilt: -4 + 3 * Math.sin(t * 3.2), headTilt: 6, look: -1 });
  else if (t < RB_T.rendam) place(2, RB_DARTO, [0.72, 0, -0.1], { expr: "stern", wave: 0.55 + 0.30 * Math.sin(t * 11), tilt: 6 * Math.sin(t * 11) * 0.4, headTilt: -4, look: -1 });
  else if (t >= RB_T.ajir && t < RB_T.twist) place(2, RB_DARTO, hide, { scale: 0.01 });
  else if (t < RB_T.twist) place(2, RB_DARTO, [1.95, 0, 1.75], { expr: t >= RB_T.uang ? "grin" : "smile", wave: rbSweep(t, 7, 0.70, 0.24), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: 1 },
    rbHop(t, RB_T.uang + 1, RB_T.uang + 1.7, 0.10));
  else place(2, RB_DARTO, [-0.9, 0, 0.9], { expr: "grin", wave: 0.92 + 0.08 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: 1 });
  // Aku: hook/payoff samping, sembunyi beat penjelasan rapat
  if (t < RB_T.hitung - 1) place(1, RB_AKU, [-1.7, 0, 2.05], { expr: "neutral", wave: 0.60 + 0.16 * Math.sin(t * 3.4), headTilt: -5, look: 1 });
  else if (t >= RB_T.payoff && t < RB_T.ajir) place(1, RB_AKU, [3.15, 0, 2.0], { expr: "grin", wave: rbSweep(t, 7, 0.64, 0.24), headTilt: -4, look: -1 });
  else place(1, RB_AKU, hide, { scale: 0.01 });
  // Tetangga: tebang santai -> menghitung -> twist hujan -> menangis
  if (t < RB_T.reveal - 2) place(3, RB_TETANGGA, [8.55, 0, 0.75], { expr: t < RB_T.hitung - 1 ? "grin" : "nervous", wave: rbSweep(t, 6.5, 0.68, 0.26), tilt: -5 + 3 * Math.sin(t * 4), headTilt: -6, look: -1 });
  else if (t >= RB_T.twist && t < RB_T.menangis) place(3, RB_TETANGGA, [9.4, 0, 0.55], { expr: t >= RB_T.penutup ? "shock" : "stern", wave: 0.55 + 0.35 * Math.sin(t * 12), tilt: 6 * Math.sin(t * 10) * 0.5, headTilt: 6, look: 1 },
    rbHop(t, RB_T.penutup + 0.5, RB_T.penutup + 1.2, 0.12));
  else if (t >= RB_T.menangis) place(3, RB_TETANGGA, [9.4, 0, 0.55], { expr: "shock", wave: 0.92 + 0.06 * Math.sin(t * 13), tilt: 5 * Math.sin(t * 9), headTilt: 8, look: 1 });
  else place(3, RB_TETANGGA, hide, { scale: 0.01 });
};
CT.shots([
  { id: "hook" }, { id: "aturan" }, { id: "hitung" }, { id: "tua-muda" },
  { id: "reveal" }, { id: "lanskap" }, { id: "rebung" }, { id: "tebang" },
  { id: "bubuk" }, { id: "rendam" }, { id: "payoff" }, { id: "uang" },
  { id: "ajir-kandang" }, { id: "twist" }, { id: "penutup" },
], rbInit, (t) => { rbFrame(t); });
CT.shots([
  { id: "rb-hook", fn(t: number) { void t; rbFrame(2.5); } },
  { id: "rb-reveal", fn(t: number) { void t; rbFrame(26.8); } },
  { id: "rb-rendam", fn(t: number) { void t; rbFrame(55.8); } },
  { id: "rb-payoff", fn(t: number) { void t; rbFrame(68.2); } },
  { id: "rb-twist", fn(t: number) { void t; rbFrame(84.5); } },
], rbInit, (t, u, shot) => shot.fn(t));
