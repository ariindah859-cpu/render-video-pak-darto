// Dunia GULA-SEMUT-NIRA (tahap STILL, draf disetujui 15 Des 19:33 WIB,
// sebelum VO): kebun kelapa pagi + dapur tungku pengolah nira.
// ATURAN TETAP: slide 0,35 close-up kata pemicu, ekspresif mulut tertutup,
// Tetangga oranye #a84a24 topi #7a2e22, Aku jaket hijau #15803d, Darto
// caping baju hijau, tidak menembus/mengambang, tanpa Points/papan, dof=0.
// Kelapa still-14 persis semua pohon model sama; DUA pohon disadap sengaja
// TANPA buah (inti cerita), pohon lain berbuah di bawah mahkota.
// Cache geometri daun seperti rumpun-bambu agar init <45 dtk di runner
// (workflow nanti PRODUCER_PLAYER_READY_TIMEOUT_MS 180000).
type GsCamPose = { pos: P3; tgt: P3; fov: number; roll: number };
const GS: {
  st?: ReturnType<typeof CT.stage>; caping?: THREE.Mesh;
  belt?: THREE.Group; belt2?: THREE.Group;
  drips?: THREE.Mesh[]; drip2?: THREE.Mesh[];
  smoke?: THREE.Mesh[]; flames?: THREE.Group; flameTongues?: THREE.Mesh[];
  bumbungHand?: THREE.Group; pour?: THREE.Mesh; spatula?: THREE.Group;
  wokSurface?: THREE.Mesh; nutDrop?: THREE.Group; nutRope?: THREE.Mesh;
  money?: THREE.Group; sun?: THREE.Group; foam?: THREE.Group;
  kapurFall?: THREE.Mesh[]; butterflies?: THREE.Group[];
  chickens?: THREE.Group[]; fallLeaves?: THREE.Mesh[]; birds?: THREE.Group[];
} = {};
const GS_DARTO = { jacket: "#4a7c3f", pants: "#7a5230", boots: "#ffe2c2", hat: "hair", cap: "#8a8a8a", hair: "#8a8a8a", skin: "#ffe2c2" };
const GS_AKU = { jacket: "#15803d", pants: "#1e3a5f", boots: "#ffe2c2", hat: "cap", cap: "#15803d", hair: "#1a1a1a", skin: "#ffe2c2" };
const GS_TETANGGA = { jacket: "#a84a24", pants: "#263238", boots: "#ffe2c2", hat: "cap", cap: "#7a2e22", hair: "#1a1a1a", skin: "#ffe2c2" };
type GsFront = { expr?: string; mode?: string; wave?: number; tilt?: number; headTilt?: number; look?: number; phase?: number; scale?: number };
const gsClamp01 = (x: number) => Math.min(1, Math.max(0, x));
const gsSmooth = (x: number) => { const u = gsClamp01(x); return u * u * (3 - 2 * u); };
const gsLerp = (a: number, b: number, u: number) => a + (b - a) * u;
const gsLerp3 = (a: P3, b: P3, u: number): P3 => [gsLerp(a[0], b[0], u), gsLerp(a[1], b[1], u), gsLerp(a[2], b[2], u)];
const gsRand = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
const gsSweep = (t: number, freq = 6, base = 0.62, amp = 0.26) => base + amp * Math.sin(t * freq);
const gsHop = (t: number, t0: number, t1: number, h: number) => {
  const u = (t - t0) / (t1 - t0); return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0;
};
const gsMat4 = (x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw),
    new THREE.Vector3(sx, sy, sz));
const gsEuler4 = (x: number, y: number, z: number, ex: number, ey: number, ez: number, s = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(ex, ey, ez, "YXZ")),
    new THREE.Vector3(s, s, s));
// Waktu VO final 15 Des 2026 (19 beat, 106,95 dtk; scene = awal beat pertama).
const GS_T = { hook: 0, aturan: 5.39, pagiSore: 10.19, tungku: 15.48, reveal: 20.71,
  mayang: 25.54, bumbung: 32.38, sabuk: 38.48, tradeoff: 44.09, manggis: 48.98,
  tuang: 54.69, gula: 61.35, payoff: 66.29, twist: 84.96, penutup: 100.57, end: 106.95,
  sore: 11.20, tradeoffBuah: 47.68, malamTwist: 88.37, pagiTwist: 90.33 };

const gsLeafTex = () => CT.paint.ctex("gs-leaf-grad", 256, 64, (g, r) => {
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
const gsWoodTex = () => CT.paint.ctex("gs-wood-grain", 256, 256, (g, r) => {
  g.fillStyle = "#9a6f42"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 46; i++) {
    g.strokeStyle = `rgba(${70 + r() * 60},${42 + r() * 34},18,${0.35 + r() * 0.4})`; g.lineWidth = 1 + r() * 3;
    const y = r() * 256; g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(80, y + (r() - 0.5) * 14, 170, y + (r() - 0.5) * 14, 256, y); g.stroke();
  }
});
const gsBambooTex = () => CT.paint.ctex("gs-bamboo", 128, 256, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 128, 0);
  grad.addColorStop(0, "#a8894e"); grad.addColorStop(0.5, "#d9bc7e"); grad.addColorStop(1, "#a8894e");
  g.fillStyle = grad; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = `rgba(110,82,36,${0.10 + r() * 0.20})`; g.lineWidth = 1 + r() * 2;
    const x = r() * 128; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 8, 256); g.stroke();
  }
});
const gsClayTex = () => CT.paint.ctex("gs-clay", 256, 256, (g, r) => {
  g.fillStyle = "#a85e3a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${90 + r() * 110},${48 + r() * 60},24,${0.12 + r() * 0.25})`;
    g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 4, 0, 7); g.fill();
  }
  for (let i = 0; i < 9; i++) { // retak halus tanah liat
    g.strokeStyle = "rgba(70,36,18,0.35)"; g.lineWidth = 1.5;
    const x = r() * 256, y = r() * 256;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + 20 + r() * 40); g.stroke();
  }
});
// Cache geometri daun (panjang dikuantisasi 0,02) — init cepat di runner.
const gsLeafletCache = new Map<string, THREE.BufferGeometry>();
const gsLeafletGeo = (len0: number, wid: number, droop: number) => {
  const len = Math.round(len0 / 0.02) * 0.02;
  const key = len.toFixed(2) + "|" + wid + "|" + droop;
  const hit = gsLeafletCache.get(key);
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
  gsLeafletCache.set(key, geo);
  return geo;
};
const gsLeafletMat4 = (base: [number, number, number], dirYaw: number, pitch: number, roll: number) =>
  new THREE.Matrix4().compose(new THREE.Vector3(base[0], base[1], base[2]),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(roll, -dirYaw, -pitch, "YXZ")),
    new THREE.Vector3(1, 1, 1));
const gsBoxSeg = (b: ReturnType<typeof CT.batch>, m: THREE.Material,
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
const gsSegMesh = (m: THREE.Material, p0: [number, number, number],
  p1: [number, number, number], w: number) => {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(w, w, len, 7), m);
  mesh.position.set((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len));
  return mesh;
};

type GsMats = { [k: string]: THREE.Material };
// Kelapa still-14 PERSIS (model sama semua pohon): pelepah bulu anak daun
// teratur simetris meruncing bertingkat melengkung menjuntai, hijau alami,
// batang lurus cokelat hangat cincin alami. fruit=false hanya pohon sadap.
const gsCoconut = (b: ReturnType<typeof CT.batch>, M: GsMats,
  x: number, z: number, h: number, fruit: boolean) => {
  const s = h / 5.2, segs = 14;
  b.add(new THREE.CylinderGeometry(0.20 * s, 0.30 * s, 0.45 * s, 12), M.cocoRing, gsMat4(x, 0.20 * s, z, 1, 1, 1));
  for (let i = 0; i < segs; i++) {
    const u0 = i / segs, u1 = (i + 1) / segs;
    const r0 = (0.175 - u0 * 0.06) * s, r1 = (0.175 - u1 * 0.06) * s;
    b.add(new THREE.CylinderGeometry(r1, r0, h / segs + 0.012, 12),
      i % 2 ? M.cocoTrunkAlt : M.cocoTrunk, gsMat4(x, h * (u0 + u1) / 2, z, 1, 1, 1));
    if (i > 0) b.add(new THREE.TorusGeometry(r0 + 0.003 * s, 0.009 * s, 6, 18), M.cocoRing,
      gsEuler4(x, h * u0, z, Math.PI / 2, 0, 0));
  }
  const crownY = h;
  b.add(new THREE.SphereGeometry(0.16 * s, 10, 8), M.leafDark, gsMat4(x, crownY + 0.04 * s, z, 1, 1.25, 1));
  if (fruit) {
    const nutGeo = new THREE.SphereGeometry(0.215 * s, 11, 9);
    for (const [bdx, bdz, drop] of [[0.14, 0.95, 1.12], [-0.42, 0.68, 1.26]] as [number, number, number][]) {
      const bx = x + bdx * s, bz = z + bdz * s, by = crownY - drop * s;
      gsBoxSeg(b, M.leafDark, [x, crownY - 0.02 * s, z], [bx, by + 0.34 * s, bz], 0.05 * s, 0.05 * s);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.35, rr = i === 5 ? 0 : 0.24 * s;
        b.add(nutGeo, M.nut, gsMat4(bx + Math.cos(a) * rr, by - (i % 2) * 0.16 * s, bz + Math.sin(a) * rr, 1, 1.16, 1, a));
      }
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
        gsBoxSeg(b, M.cocoTrunkAlt, prev, cur, tw, tw); prev = cur;
      }
      const pairs = 15;
      for (let sg = 2; sg <= pairs; sg++) {
        const u = sg / (pairs + 1), base = at(u);
        const ll = (0.98 * Math.sin(Math.PI * (0.10 + 0.82 * u)) + 0.08) * s;
        for (const sgn of [-1, 1])
          b.add(gsLeafletGeo(ll, 0.090 * s, 0.24 * s), sg % 3 === 0 ? M.leafLight : M.leafMid,
            gsLeafletMat4(base, yaw + sgn * (1.04 - u * 0.40), 0.16 + u * 0.34, sgn * 0.65));
      }
    }
  });
};
// Bumbung: tabung bambu beruas, mulut terbuka, level nira, tali ikat rapat.
const gsBumbung = (M: GsMats, h = 0.72, r = 0.17, level = 0.72) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r, h, 14, 1, true), M.bamboo);
  body.castShadow = true; g.add(body);
  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.96, 0.05, 14), M.bambooDark);
  bottom.position.y = -h / 2 + 0.025; g.add(bottom);
  for (const u of [0.28, 0.62]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * (1 - u * 0.06) + 0.004, 0.011, 7, 18), M.bambooNode);
    ring.rotation.x = Math.PI / 2; ring.position.y = -h / 2 + h * u; g.add(ring);
  }
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.92, 0.024, 7, 18), M.bambooNode);
  rim.rotation.x = Math.PI / 2; rim.position.y = h / 2; g.add(rim);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, 0.03, 14), M.hollow);
  inner.position.y = h / 2 - 0.10; g.add(inner);
  if (level > 0) {
    const nira = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.84, r * 0.84, 0.025, 14), M.nira);
    nira.position.y = -h / 2 + h * level; g.add(nira);
  }
  for (const dy of [-0.045, 0.045]) { // tali lilit rapat di leher bumbung
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(r * 0.95 + 0.008, 0.015, 7, 18), M.rope);
    wrap.rotation.x = Math.PI / 2; wrap.position.y = h / 2 - 0.14 + dy; g.add(wrap);
  }
  return g;
};
// Mayang: tandan bunga belum membuka, lonjong meruncing terbungkus seludang,
// ujung disayat rata pucat tempat nira menetes. Origin di tengah, ujung -y.
const gsMayang = (M: GsMats, len = 0.95) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 12), M.mayang);
  body.scale.set(0.92, len / 0.40, 0.92); body.castShadow = true; g.add(body);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.135, 0.34, 12), M.mayangTip);
  tip.rotation.x = Math.PI; tip.position.y = -len / 2 - 0.10; g.add(tip);
  const cut = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.045, 12), M.cutFace);
  cut.position.y = -len / 2 - 0.27; g.add(cut);
  for (let i = 0; i < 7; i++) { // rusuk seludang memanjang
    const a = (i / 7) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.022, len * 0.86, 0.022), M.mayangRib);
    rib.position.set(Math.cos(a) * 0.175, 0, Math.sin(a) * 0.175);
    rib.rotation.z = Math.cos(a) * 0.10; rib.rotation.x = -Math.sin(a) * 0.10;
    g.add(rib);
  }
  for (const u of [-0.30, 0.02, 0.34]) { // cincin seludang
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.185 - Math.abs(u) * 0.10, 0.016, 6, 16), M.mayangRib);
    ring.rotation.x = Math.PI / 2; ring.position.y = u * len; g.add(ring);
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.42, 9), M.mayangRib);
  stem.position.y = len / 2 + 0.18; g.add(stem);
  return g;
};
// Sabuk pengaman: lilitan rapat melingkari batang + tali ke pinggang +
// sabuk pinggang. Origin di sumbu batang setinggi pinggang, karakter di -x.
const gsBelt = (M: GsMats) => {
  const g = new THREE.Group();
  const trunkWrap = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.038, 8, 22), M.belt);
  trunkWrap.rotation.x = Math.PI / 2; g.add(trunkWrap);
  const trunkWrap2 = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.030, 8, 22), M.beltDark);
  trunkWrap2.rotation.x = Math.PI / 2; trunkWrap2.position.y = -0.085; g.add(trunkWrap2);
  for (const dz of [-0.12, 0.12]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.05, 0.035), M.belt);
    strap.position.set(-0.10, -0.02, 0.30 + dz * 0.4); strap.rotation.y = dz > 0 ? 0.5 : -0.5; g.add(strap);
  }
  const waist = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.042, 8, 22), M.belt);
  waist.rotation.x = Math.PI / 2; waist.scale.set(1, 0.72, 1);
  waist.position.set(-0.08, 0, 0.46); g.add(waist);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.04), M.metal);
  buckle.position.set(-0.08, 0, 0.68); g.add(buckle);
  return g;
};
// Api berlapis lidah (bukan kerucut kaku): lidah pipih beda tinggi/warna.
const gsFlames = (M: GsMats, scale = 1) => {
  const g = new THREE.Group();
  const tongues: THREE.Mesh[] = [];
  const defs: [number, number, number, THREE.Material][] = [
    [0, 0.52, 0, M.flameOuter], [-0.14, 0.38, 0.05, M.flameMid], [0.15, 0.42, -0.04, M.flameMid],
    [-0.07, 0.30, 0.10, M.flameInner], [0.08, 0.34, 0.08, M.flameInner], [0, 0.22, 0.13, M.flameCore],
    [-0.20, 0.26, -0.06, M.flameOuter], [0.21, 0.28, 0.06, M.flameOuter]];
  defs.forEach(([dx, h, dz, mat], i) => {
    const tongue = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scale, h * scale, 8), mat);
    tongue.scale.z = 0.55;
    tongue.position.set(dx * scale, h * scale / 2, dz * scale);
    tongue.rotation.z = (i % 3 - 1) * 0.16;
    g.add(tongue); tongues.push(tongue);
  });
  return { g, tongues };
};
// Butiran gula semut kering cokelat kemerahan terbaca satu-satu di wadah.
const gsGranules = (b: ReturnType<typeof CT.batch>, M: GsMats,
  cx: number, cy: number, cz: number, rx: number, rz: number, count: number, seed: number) => {
  const mats = [M.gulaA, M.gulaB, M.gulaC];
  for (let i = 0; i < count; i++) {
    const a = gsRand(seed + i * 3) * Math.PI * 2;
    const rr = Math.sqrt(gsRand(seed + i * 7));
    const x = cx + Math.cos(a) * rr * rx, z = cz + Math.sin(a) * rr * rz;
    const y = cy + (1 - rr * rr) * 0.055 + gsRand(seed + i * 11) * 0.018;
    const r = 0.020 + gsRand(seed + i * 13) * 0.016;
    b.add(new THREE.SphereGeometry(r, 7, 6), mats[i % 3],
      gsEuler4(x, y, z, gsRand(i + seed) * 3, gsRand(i * 2 + seed) * 3, 0));
  }
};
const gsChicken = (M: GsMats, bodyMat: THREE.Material) => {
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
    const tail = new THREE.Mesh(gsLeafletGeo(0.34, 0.09, 0.05), bodyMat);
    tail.position.set(-0.22, 0.42, 0);
    tail.rotation.set((i - 1.5) * 0.28, Math.PI, -0.85);
    g.add(tail);
  }
  return g;
};

const gsInit = (w: World) => {
  const st = GS.st = CT.stage(w, { light: "day" });
  const M: GsMats = {
    grass: CT.mat("gs-grass", { color: "#3d9142", emissive: "#143d14" }),
    grassDark: CT.mat("gs-grass-dark", { color: "#2f7d38", emissive: "#102e12" }),
    soil: CT.mat("gs-soil", { color: "#7a5636", emissive: "#2e1f10", map: gsWoodTex() }),
    path: CT.mat("gs-path", { color: "#d9bd8a", emissive: "#5e4a26" }),
    leafMid: CT.mat("gs-leaf-mid", { color: "#cfe3c2", emissive: "#1e4423", map: gsLeafTex() }),
    leafLight: CT.mat("gs-leaf-light", { color: "#ffffff", emissive: "#2a552c", map: gsLeafTex() }),
    leafDark: CT.mat("gs-leaf-dark", { color: "#9db98e", emissive: "#1c3d20", map: gsLeafTex() }),
    cocoTrunk: CT.mat("gs-coco-trunk", { color: "#c49a68", emissive: "#5a3c1c" }),
    cocoTrunkAlt: CT.mat("gs-coco-trunk-alt", { color: "#b89060", emissive: "#50381c" }),
    cocoRing: CT.mat("gs-coco-ring", { color: "#7d5a36", emissive: "#33200e" }),
    nut: CT.mat("gs-nut", "#a9b84a"),
    bamboo: CT.mat("gs-bamboo-mat", { color: "#e8d9b0", emissive: "#5e4a26", map: gsBambooTex() }),
    bambooDark: CT.mat("gs-bamboo-dark", { color: "#a8894e", emissive: "#453312" }),
    bambooNode: CT.mat("gs-bamboo-node", { color: "#c9a45e", emissive: "#55431a" }),
    hollow: CT.mat("gs-hollow", { color: "#6a5228", emissive: "#241a08" }),
    nira: CT.mat("gs-nira", { color: "#f2e3b8", emissive: "#7a6428" }),
    mayang: CT.mat("gs-mayang", { color: "#7a9e4a", emissive: "#2c4218" }),
    mayangTip: CT.mat("gs-mayang-tip", { color: "#a4b45e", emissive: "#3d4c1c" }),
    mayangRib: CT.mat("gs-mayang-rib", { color: "#5e7c38", emissive: "#22330e" }),
    cutFace: CT.mat("gs-cut-face", { color: "#f2e3b8", emissive: "#6a5a2c" }),
    rope: CT.mat("gs-rope", "#8a7a52"),
    belt: CT.mat("gs-belt", { color: "#c23a22", emissive: "#4a1206" }),
    beltDark: CT.mat("gs-belt-dark", { color: "#8a2814", emissive: "#320c04" }),
    metal: CT.mat("gs-metal", { color: "#c8d2da", emissive: "#4a565e" }),
    wood: CT.mat("gs-wood", { color: "#c49a68", emissive: "#4a3016", map: gsWoodTex() }),
    woodDark: CT.mat("gs-wood-dark", { color: "#7d5a36", emissive: "#33200e", map: gsWoodTex() }),
    thatch: CT.mat("gs-thatch", { color: "#b08a4a", emissive: "#4a3410", map: gsWoodTex() }),
    clay: CT.mat("gs-clay-mat", { color: "#d9a878", emissive: "#5e3418", map: gsClayTex() }),
    clayDark: CT.mat("gs-clay-dark", { color: "#8a4e2e", emissive: "#381c0c", map: gsClayTex() }),
    wok: CT.mat("gs-wok", { color: "#2e2a28", emissive: "#0c0a09" }),
    flameOuter: CT.mat("gs-flame-outer", { color: "#e8541e", emissive: "#8a2404" }),
    flameMid: CT.mat("gs-flame-mid", { color: "#f28c28", emissive: "#8a4a08" }),
    flameInner: CT.mat("gs-flame-inner", { color: "#f8c83a", emissive: "#8a6a10" }),
    flameCore: CT.mat("gs-flame-core", { color: "#fde89a", emissive: "#9a7c2c" }),
    ember: CT.mat("gs-ember", { color: "#d94a16", emissive: "#7a1e04" }),
    charWood: CT.mat("gs-char", { color: "#3a2a20", emissive: "#120a06" }),
    gulaA: CT.mat("gs-gula-a", { color: "#b45a28", emissive: "#4a2008" }),
    gulaB: CT.mat("gs-gula-b", { color: "#8a3d1c", emissive: "#381406" }),
    gulaC: CT.mat("gs-gula-c", { color: "#d07a36", emissive: "#5e2c0c" }),
    manggis: CT.mat("gs-manggis", { color: "#4a1440", emissive: "#1c0618" }),
    manggisFlesh: CT.mat("gs-manggis-flesh", { color: "#fff6e8", emissive: "#7a6e5a" }),
    kapur: CT.mat("gs-kapur", { color: "#ffffff", emissive: "#8a8a8a" }),
    money: CT.mat("gs-money", "#7ab648"), moneyAlt: CT.mat("gs-money-alt", "#d9a84a"),
    cloud: CT.mat("gs-cloud", { color: "#ffffff", emissive: "#8a9aa8" }),
    sun: CT.mat("gs-sun", "#ffd94a"),
    comb: CT.mat("gs-comb", "#d92e22"), beak: CT.mat("gs-beak", "#f2a03a"),
    eye: CT.mat("gs-eye", "#101418"),
    henWhite: CT.mat("gs-hen-white", { color: "#fff6e8", emissive: "#6a5e4a" }),
    henBrown: CT.mat("gs-hen-brown", { color: "#b06a36", emissive: "#40240e" }),
    caping: CT.mat("gs-caping", "#cbb37e"),
    foam: CT.mat("gs-foam", { color: "#f2ecd8", emissive: "#6a6248" }),
    sour: CT.mat("gs-sour", { color: "#c9c48a", emissive: "#55502a" }),
    lembek: CT.mat("gs-lembek", { color: "#6a3418", emissive: "#2c1206" }),
    rock: CT.mat("gs-rock", { color: "#8a929c", emissive: "#363c44" }),
    banana: CT.mat("gs-banana", { color: "#cfe3c2", emissive: "#245c2c", map: gsLeafTex() }),
  };
  const b = CT.batch();
  // ---- TANAH kebun kelapa pagi ----
  const ground = new THREE.Mesh(new THREE.BoxGeometry(90, 0.5, 44), M.grass);
  ground.position.set(1, -0.26, -7); ground.receiveShadow = true; st.add(ground);
  for (let i = 0; i < 30; i++) {
    const x = -17 + gsRand(i * 3) * 36, z = -14 + gsRand(i * 7) * 17;
    b.add(new THREE.SphereGeometry(1, 10, 7), M.grassDark,
      gsMat4(x, -0.16, z, 1.6 + gsRand(i) * 1.9, 0.34, 1.2 + gsRand(i * 5)));
  }
  const path = new THREE.Mesh(new THREE.BoxGeometry(36, 0.07, 1.8), M.path);
  path.position.set(1, 0.015, 3.1); path.receiveShadow = true; st.add(path);
  for (let i = 0; i < 16; i++) // batu pijakan jalan, kontak tanah
    b.add(new THREE.SphereGeometry(0.20 + gsRand(i) * 0.14, 9, 7), M.rock,
      gsMat4(-14 + i * 1.9 + gsRand(i * 3) * 0.5, -0.06, 3.1 + (gsRand(i * 7) - 0.5) * 0.9, 1.2, 0.55, 1, gsRand(i) * 6));
  for (let i = 0; i < 90; i++) { // rumpun rumput kecil
    const x = -16 + gsRand(i * 3 + 50) * 34, z = -11 + gsRand(i * 7 + 50) * 14.5;
    if (z > 2.1 && z < 4.1) continue;
    for (let k = 0; k < 3; k++)
      b.add(gsLeafletGeo(0.34, 0.055, 0.10), k % 2 ? M.leafLight : M.leafMid,
        gsLeafletMat4([x, 0.02, z], i * 1.3 + k * 2.1, 0.85, k % 2 ? 0.3 : -0.3));
  }
  // pagar bambu latar
  for (let i = 0; i < 34; i++) {
    const x = -15 + i * 0.95;
    b.add(new THREE.CylinderGeometry(0.035, 0.045, 1.05, 7), M.bambooDark, gsMat4(x, 0.52, -9.8, 1, 1, 1));
  }
  for (const fy of [0.35, 0.82])
    gsBoxSeg(b, M.bambooDark, [-15.2, fy, -9.8], [16.4, fy, -9.8], 0.055, 0.055);
  // ---- POHON: A+B disadap TANPA buah, C berbuah, D twist tanpa buah ----
  gsCoconut(b, M, -2.4, -2.2, 6.6, false);   // A sadap utama
  gsCoconut(b, M, 2.8, -3.4, 6.1, false);    // B sadap kedua
  gsCoconut(b, M, 6.6, -2.6, 6.4, true);     // C berbuah (Tetangga/tradeoff)
  gsCoconut(b, M, 11.2, -2.4, 6.2, false);   // D Tetangga disadap semua
  gsCoconut(b, M, -8.5, -5.8, 6.8, true);
  gsCoconut(b, M, -0.5, -8.6, 7.2, true);
  gsCoconut(b, M, 8.8, -7.2, 6.9, true);
  gsCoconut(b, M, -12.2, -2.2, 6.2, true);
  gsCoconut(b, M, 16.8, -6.0, 6.6, true);
  // mayang + bumbung pohon A (ujung sayatan tepat di atas mulut bumbung)
  const mayangA = gsMayang(M, 0.98);
  mayangA.position.set(-1.54, 5.62, -1.42); mayangA.rotation.z = -0.30; mayangA.rotation.x = 0.10;
  st.add(mayangA);
  gsBoxSeg(b, M.mayangRib, [-2.4, 6.55, -2.2], [-1.78, 6.28, -1.50], 0.07, 0.07);
  const bumbungA = gsBumbung(M, 0.74, 0.175, 0.70);
  bumbungA.position.set(-1.34, 4.55, -1.34); st.add(bumbungA);
  st.add(gsSegMesh(M.rope, [-1.46, 5.06, -1.38], [-1.36, 4.88, -1.34], 0.020));
  // mayang + bumbung pohon B
  const mayangB = gsMayang(M, 0.90);
  mayangB.position.set(2.08, 5.18, -2.72); mayangB.rotation.z = 0.30; mayangB.rotation.x = 0.10;
  st.add(mayangB);
  gsBoxSeg(b, M.mayangRib, [2.8, 6.05, -3.4], [2.22, 5.80, -2.80], 0.07, 0.07);
  const bumbungB = gsBumbung(M, 0.70, 0.165, 0.62);
  bumbungB.position.set(1.92, 4.18, -2.64); st.add(bumbungB);
  st.add(gsSegMesh(M.rope, [2.02, 4.62, -2.68], [1.92, 4.46, -2.64], 0.022));
  // tiga bumbung pohon D Tetangga (disadap semua, dibiarkan)
  for (const [mx, my, mz, rz] of [[10.45, 5.25, -1.75, 0.28], [11.95, 5.05, -1.85, -0.30], [11.2, 4.75, -1.45, 0.05]] as [number, number, number, number][]) {
    const my2 = gsMayang(M, 0.82);
    my2.position.set(mx, my, mz); my2.rotation.z = rz; st.add(my2);
    const bb = gsBumbung(M, 0.64, 0.155, 0.85);
    bb.position.set(mx + (rz > 0 ? -0.16 : 0.16), my - 1.02, mz + 0.06); st.add(bb);
    gsBoxSeg(b, M.mayangRib, [11.2, 6.15, -2.4], [mx, my + 0.55, mz], 0.06, 0.06);
  }
  // tetes nira bening dari ujung mayang A/B ke mulut bumbung
  GS.drips = []; GS.drip2 = [];
  for (let i = 0; i < 3; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.032, 9, 8), M.nira);
    d.scale.set(0.8, 1.35, 0.8); st.add(d); GS.drips.push(d);
    const d2 = new THREE.Mesh(new THREE.SphereGeometry(0.028, 9, 8), M.nira);
    d2.scale.set(0.8, 1.35, 0.8); st.add(d2); GS.drip2.push(d2);
  }
  // ---- DAPUR TUNGKU (paviliun terbuka, celah atap di atas tungku) ----
  const dapur = new THREE.Group(); st.add(dapur);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.14, 3.0), M.soil);
  floor.position.set(-6.4, 0.07, 0.7); floor.receiveShadow = true; dapur.add(floor);
  for (const [px, pz] of [[-8.5, -0.55], [-4.3, -0.55], [-8.5, 1.95], [-4.3, 1.95]] as [number, number][]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 3.15, 9), M.woodDark);
    post.position.set(px, 1.58, pz); post.castShadow = true; dapur.add(post);
  }
  for (let i = 0; i < 12; i++) { // dinding bilah bambu belakang
    const slat = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.5, 7), M.bambooDark);
    slat.position.set(-8.45 + i * 0.375, 1.32, -0.55); dapur.add(slat);
  }
  for (const sgn of [-1, 1]) { // atap rumbia dua slab, celah asap di tengah
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.12, 3.55), M.thatch);
    roof.position.set(-6.4 + sgn * 1.42, 3.52, 0.7); roof.rotation.z = -sgn * 0.30;
    roof.castShadow = true; dapur.add(roof);
    for (let i = 0; i < 6; i++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.045, 0.07), M.woodDark);
      rib.position.set(-6.4 + sgn * 1.42, 3.60, -0.85 + i * 0.62); rib.rotation.z = -sgn * 0.30;
      dapur.add(rib);
    }
  }
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.6, 9), M.thatch);
  ridge.rotation.x = Math.PI / 2; ridge.position.set(-6.4, 3.95, 0.7); dapur.add(ridge);
  // tungku tanah liat: badan, mulut api berbingkai, bibir penopang wajan
  const tungku = new THREE.Group(); tungku.position.set(-6.4, 0.14, 0.75); dapur.add(tungku);
  const tBody = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 1.02, 16), M.clay);
  tBody.position.y = 0.51; tBody.castShadow = true; tungku.add(tBody);
  const tShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.64, 16, 10), M.clay);
  tShoulder.scale.set(1, 0.42, 1); tShoulder.position.y = 1.02; tungku.add(tShoulder);
  const tLip = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.085, 9, 20), M.clayDark);
  tLip.rotation.x = Math.PI / 2; tLip.position.y = 1.24; tungku.add(tLip);
  for (let i = 0; i < 3; i++) { // kaki tungku
    const a = i * 2.1 + 0.6;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.30, 8), M.clayDark);
    leg.position.set(Math.cos(a) * 0.55, 0.05, Math.sin(a) * 0.55); tungku.add(leg);
  }
  const mouth = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.30, 14, 1, false, 0, Math.PI), M.charWood);
  mouth.rotation.set(0, 0, Math.PI / 2); mouth.rotation.y = Math.PI / 2;
  mouth.position.set(0, 0.42, 0.62); tungku.add(mouth);
  const mouthArch = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.075, 8, 18, Math.PI), M.clayDark);
  mouthArch.position.set(0, 0.42, 0.74); tungku.add(mouthArch);
  const mouthDark = new THREE.Mesh(new THREE.CircleGeometry(0.345, 18, 0, Math.PI), M.charWood);
  mouthDark.position.set(0, 0.42, 0.70); tungku.add(mouthDark);
  for (let i = 0; i < 5; i++) { // kayu bakar menyala di mulut tungku
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.62, 8), i % 2 ? M.charWood : M.woodDark);
    log.rotation.set(Math.PI / 2 - 0.18, 0, (i - 2) * 0.22);
    log.position.set((i - 2) * 0.11, 0.30 + (i % 2) * 0.06, 0.72); tungku.add(log);
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M.ember);
    ember.scale.set(1.3, 0.6, 1); ember.position.set((i - 2) * 0.12, 0.34, 0.86); tungku.add(ember);
  }
  const flames = gsFlames(M, 1.05);
  flames.g.position.set(-6.4, 0.48, 1.52); st.add(flames.g);
  GS.flames = flames.g; GS.flameTongues = flames.tongues;
  const flamesTop = gsFlames(M, 0.62); // lidah api menjilat bawah wajan
  flamesTop.g.position.set(-6.4, 1.30, 0.75); st.add(flamesTop.g);
  GS.flameTongues.push(...flamesTop.tongues);
  // wajan besar hitam di atas tungku + permukaan nira/gula
  const wok = new THREE.Group(); wok.position.set(-6.4, 1.62, 0.75); st.add(wok);
  const wokBody = new THREE.Mesh(new THREE.SphereGeometry(0.66, 20, 12, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), M.wok);
  wokBody.scale.set(1, 0.72, 1); wokBody.castShadow = true; wok.add(wokBody);
  const wokRim = new THREE.Mesh(new THREE.TorusGeometry(0.645, 0.035, 8, 24), M.wok);
  wokRim.rotation.x = Math.PI / 2; wokRim.position.y = 0.185; wok.add(wokRim);
  for (const sgn of [-1, 1]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.028, 7, 14, Math.PI), M.wok);
    handle.position.set(sgn * 0.68, 0.16, 0); handle.rotation.z = sgn * -0.5; wok.add(handle);
  }
  const wokSurface = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.60, 0.035, 22),
    new THREE.MeshLambertMaterial({ color: "#e8d9a8", emissive: "#6a5a2c" }));
  wokSurface.position.y = 0.145; wok.add(wokSurface); GS.wokSurface = wokSurface;
  for (let i = 0; i < 7; i++) { // gelembung nira mendidih
    const bub = new THREE.Mesh(new THREE.SphereGeometry(0.035 + gsRand(i) * 0.03, 8, 6), M.foam);
    const a = gsRand(i * 3) * 6.28, rr = gsRand(i * 7) * 0.42;
    bub.position.set(Math.cos(a) * rr, 0.17, Math.sin(a) * rr); wok.add(bub);
  }
  // sendok gerus kayu (panel gula)
  const spatula = new THREE.Group(); spatula.position.set(-6.4, 1.86, 0.75); st.add(spatula);
  const spHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.95, 8), M.wood);
  spHandle.position.set(0.30, 0.34, 0); spHandle.rotation.z = -0.72; spatula.add(spHandle);
  const spBlade = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.035, 0.20), M.wood);
  spBlade.position.set(-0.02, -0.02, 0); spBlade.rotation.z = 0.25; spatula.add(spBlade);
  GS.spatula = spatula;
  // asap tungku naik lewat celah atap (bukan Points)
  GS.smoke = [];
  const smokeMat = new THREE.MeshLambertMaterial({ color: "#e8eef2", emissive: "#5e6a72", transparent: true, opacity: 0.34 });
  for (let i = 0; i < 9; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.30, 11, 8), smokeMat);
    puff.scale.set(1, 0.78, 1); puff.layers.set(CT.NOINK); st.add(puff); GS.smoke.push(puff);
  }
  // tumpukan kayu bakar samping tungku + rak bumbung cadangan
  for (let i = 0; i < 9; i++) {
    const lx = -7.85 + (i % 3) * 0.17, ly = 0.28 + Math.floor(i / 3) * 0.16;
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.05, 9), M.woodDark);
    log.rotation.x = Math.PI / 2; log.position.set(lx, ly, 1.55); log.castShadow = true; st.add(log);
    const end = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.03, 9), M.cutFace);
    end.rotation.x = Math.PI / 2; end.position.set(lx, ly, 2.09); st.add(end);
  }
  for (let i = 0; i < 3; i++) {
    const spare = gsBumbung(M, 0.66, 0.155, 0);
    spare.position.set(-4.75 + i * 0.42, 0.47, -0.05); st.add(spare);
  }
  const rackBar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.07, 0.07), M.woodDark);
  rackBar.position.set(-4.33, 0.86, -0.05); st.add(rackBar);
  // nampan gula semut di meja samping tungku (close-up panel 12)
  const sideTable = new THREE.Group(); sideTable.position.set(-5.05, 0, 1.95); st.add(sideTable);
  const stTop = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.80), M.wood);
  stTop.position.y = 0.88; stTop.castShadow = true; sideTable.add(stTop);
  for (const [lx, lz] of [[-0.48, -0.30], [0.48, -0.30], [-0.48, 0.30], [0.48, 0.30]] as [number, number][]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.88, 0.08), M.woodDark);
    leg.position.set(lx, 0.44, lz); sideTable.add(leg);
  }
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.09, 18), M.bambooDark);
  tray.position.set(-5.20, 0.97, 1.95); st.add(tray);
  gsGranules(b, M, -5.20, 1.02, 1.95, 0.34, 0.34, 130, 300);
  const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 7, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), M.bambooDark);
  scoop.position.set(-4.62, 1.00, 2.12); scoop.rotation.z = 0.5; st.add(scoop);
  gsGranules(b, M, -4.62, 1.03, 2.12, 0.085, 0.085, 26, 340);
  // ---- meja persiapan: bumbung kosong + kulit manggis + kapur (panel 10) ----
  const prep = new THREE.Group(); prep.position.set(-3.55, 0, 2.55); st.add(prep);
  const prepTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.9), M.wood);
  prepTop.position.y = 0.92; prepTop.castShadow = true; prep.add(prepTop);
  for (const [lx, lz] of [[-0.65, -0.35], [0.65, -0.35], [-0.65, 0.35], [0.65, 0.35]] as [number, number][]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 0.08), M.woodDark);
    leg.position.set(lx, 0.46, lz); prep.add(leg);
  }
  const prepBumbung = gsBumbung(M, 0.68, 0.19, 0);
  prepBumbung.position.set(-3.85, 1.30, 2.55); st.add(prepBumbung);
  for (let i = 0; i < 3; i++) { // kulit manggis ungu gelap + belahan daging putih
    const mx = -3.18 + (i % 2) * 0.30, mz = 2.38 + Math.floor(i / 2) * 0.34;
    const fruitM = new THREE.Mesh(new THREE.SphereGeometry(0.145, 13, 10), M.manggis);
    fruitM.scale.set(1, 0.92, 1); fruitM.position.set(mx, 1.09, mz); fruitM.castShadow = true; st.add(fruitM);
    const calyx = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.07, 8), M.mayangRib);
    calyx.position.set(mx, 1.23, mz); st.add(calyx);
    const stemM = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.10, 7), M.mayangRib);
    stemM.position.set(mx, 1.30, mz); stemM.rotation.z = 0.3; st.add(stemM);
    if (i === 0) for (let k = 0; k < 5; k++) { // belahan: ruas putih di kulit ungu
      const a = (k / 5) * Math.PI * 2;
      const seg = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 7), M.manggisFlesh);
      seg.scale.set(0.8, 1.25, 0.8);
      seg.position.set(mx + Math.cos(a) * 0.055, 1.16, mz + 0.10 + Math.sin(a) * 0.02);
      st.add(seg);
    }
  }
  const kapurMound = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.16, 13), M.kapur);
  kapurMound.position.set(-3.05, 1.04, 2.78); st.add(kapurMound);
  const kapurBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.09, 14), M.clayDark);
  kapurBowl.position.set(-3.05, 0.99, 2.78); st.add(kapurBowl);
  GS.kapurFall = [];
  for (let i = 0; i < 5; i++) {
    const pinch = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), M.kapur);
    st.add(pinch); GS.kapurFall.push(pinch);
  }
  // ---- meja payoff: timbangan gula + dua bumbung + kayu bakar (panel 13) ----
  const payTable = new THREE.Group(); payTable.position.set(0.15, 0, 2.35); st.add(payTable);
  const ptTop = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.09, 0.95), M.wood);
  ptTop.position.y = 0.95; ptTop.castShadow = true; payTable.add(ptTop);
  for (const [lx, lz] of [[-0.82, -0.36], [0.82, -0.36], [-0.82, 0.36], [0.82, 0.36]] as [number, number][]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.95, 0.09), M.woodDark);
    leg.position.set(lx, 0.48, lz); payTable.add(leg);
  }
  const scaleBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.10, 0.34), M.woodDark);
  scaleBase.position.set(0.15, 1.05, 2.35); st.add(scaleBase);
  const scaleCol = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.78, 9), M.metal);
  scaleCol.position.set(0.15, 1.48, 2.35); st.add(scaleCol);
  const beam = new THREE.Group(); beam.position.set(0.15, 1.88, 2.35); beam.rotation.z = 0.045; st.add(beam);
  const beamBar = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.045, 0.045), M.metal);
  beam.add(beamBar);
  const needle = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 8), M.belt);
  needle.rotation.x = Math.PI; needle.position.y = -0.10; beam.add(needle);
  for (const sgn of [-1, 1]) {
    const panX = sgn * 0.60;
    for (const dz of [-0.16, 0.16])
      beam.add(gsSegMesh(M.metal, [panX, 0, 0], [panX, -0.42, dz], 0.010));
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.19, 0.07, 16), M.metal);
    pan.position.set(panX, -0.46, 0); beam.add(pan);
  }
  gsGranules(b, M, -0.45, 1.47, 2.35, 0.20, 0.20, 90, 400); // gula di piring timbangan
  for (let i = 0; i < 3; i++) { // anak timbangan besi
    const wt = new THREE.Mesh(new THREE.CylinderGeometry(0.055 - i * 0.010, 0.07 - i * 0.010, 0.11, 10), M.wok);
    wt.position.set(0.72 + (i % 2) * 0.13, 1.50 + Math.floor(i / 2) * 0.11, 2.35); st.add(wt);
  }
  for (const bx of [-1.05, -0.58]) { // dua bumbung penuh di tanah samping meja
    const full = gsBumbung(M, 0.72, 0.175, 0.88);
    full.position.set(bx, 0.36, 2.75); st.add(full);
  }
  for (let i = 0; i < 6; i++) { // kayu bakar (beat 15, belum dikurangi)
    const lx = -1.85 + (i % 3) * 0.16, ly = 0.10 + Math.floor(i / 3) * 0.15;
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.95, 9), M.woodDark);
    log.rotation.x = Math.PI / 2; log.position.set(lx, ly, 2.15); st.add(log);
    const end = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.03, 9), M.cutFace);
    end.rotation.x = Math.PI / 2; end.position.set(lx, ly, 2.64); st.add(end);
  }
  const payTray = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.32, 0.09, 18), M.bambooDark);
  payTray.position.set(0.95, 1.04, 2.55); st.add(payTray);
  gsGranules(b, M, 0.95, 1.09, 2.55, 0.32, 0.32, 110, 440);
  // uang di tangan Darto (prop kecil, tanpa papan)
  const money = new THREE.Group(); st.add(money); GS.money = money;
  for (let i = 0; i < 5; i++) {
    const bill = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.02, 0.26), i % 2 ? M.money : M.moneyAlt);
    bill.position.set((gsRand(i) - 0.5) * 0.05, i * 0.022, (gsRand(i * 3) - 0.5) * 0.04);
    bill.rotation.y = (gsRand(i * 7) - 0.5) * 0.35; money.add(bill);
  }
  // ---- twist: wajan gula lembek + bumbung nira asam berbusa ----
  const twistWok = new THREE.Group(); twistWok.position.set(11.75, 0.30, 1.15); st.add(twistWok);
  const twBody = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 11, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), M.wok);
  twBody.scale.set(1, 0.72, 1); twBody.castShadow = true; twistWok.add(twBody);
  const twRim = new THREE.Mesh(new THREE.TorusGeometry(0.535, 0.032, 8, 22), M.wok);
  twRim.rotation.x = Math.PI / 2; twRim.position.y = 0.155; twistWok.add(twRim);
  const lembekBlob = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 10), M.lembek);
  lembekBlob.scale.set(1, 0.30, 1); lembekBlob.position.y = 0.13; twistWok.add(lembekBlob);
  for (let i = 0; i < 4; i++) { // lelehan lengket di bibir wajan
    const a = i * 1.7 + 0.4;
    const dripL = new THREE.Mesh(new THREE.SphereGeometry(0.07, 9, 7), M.lembek);
    dripL.scale.set(0.7, 1.8, 0.7);
    dripL.position.set(Math.cos(a) * 0.52, 0.02, Math.sin(a) * 0.52); twistWok.add(dripL);
  }
  for (let i = 0; i < 3; i++) { // batu tungku darurat twist
    const a = i * 2.1;
    b.add(new THREE.SphereGeometry(0.20, 9, 7), M.rock,
      gsMat4(11.75 + Math.cos(a) * 0.48, 0.02, 1.15 + Math.sin(a) * 0.48, 1.1, 0.7, 1));
  }
  const sourBumbung = gsBumbung(M, 0.70, 0.17, 0.95);
  sourBumbung.position.set(10.55, 0.42, 1.55); sourBumbung.rotation.z = 0.38; st.add(sourBumbung);
  const foam = new THREE.Group(); foam.position.set(10.42, 0.82, 1.55); st.add(foam); GS.foam = foam;
  for (let i = 0; i < 16; i++) { // busa nira asam meluber
    const a = gsRand(i * 3 + 9) * 6.28, rr = gsRand(i * 7 + 9) * 0.17;
    const bub = new THREE.Mesh(new THREE.SphereGeometry(0.026 + gsRand(i + 9) * 0.034, 8, 7),
      i % 3 ? M.foam : M.sour);
    bub.position.set(Math.cos(a) * rr, gsRand(i * 11 + 9) * 0.13, Math.sin(a) * rr);
    foam.add(bub);
  }
  const sourPool = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.035, 16), M.sour);
  sourPool.position.set(10.30, 0.03, 1.72); st.add(sourPool);
  // kelapa turun tali (panel aturan): tali + buah bergerak
  const nutRope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 7), M.rope);
  st.add(nutRope); GS.nutRope = nutRope;
  const nutDrop = new THREE.Group(); st.add(nutDrop); GS.nutDrop = nutDrop;
  for (let i = 0; i < 3; i++) {
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.24, 11, 9), M.nut);
    nut.scale.set(1, 1.16, 1);
    nut.position.set((i - 1) * 0.30, -(i % 2) * 0.20, (i % 2) * 0.14);
    nut.castShadow = true; nutDrop.add(nut);
  }
  const nutTie = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 7, 14), M.rope);
  nutTie.rotation.x = Math.PI / 2; nutTie.position.y = 0.24; nutDrop.add(nutTie);
  // bumbung di tangan Darto (turun pohon / menuang) + aliran nira
  const bumbungHand = gsBumbung(M, 0.70, 0.17, 0.85);
  st.add(bumbungHand); GS.bumbungHand = bumbungHand;
  const pour = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.042, 1, 9),
    new THREE.MeshLambertMaterial({ color: "#f2e3b8", emissive: "#7a6428", transparent: true, opacity: 0.9 }));
  st.add(pour); GS.pour = pour;
  // sabuk pengaman Darto + Tetangga
  const belt = gsBelt(M); st.add(belt); GS.belt = belt;
  const belt2 = gsBelt(M); st.add(belt2); GS.belt2 = belt2;
  const caping = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.22, 16), M.caping);
  st.add(caping); GS.caping = caping;
  // tanaman pisang samping dapur (daun lentur, tanpa pot, ada anakan)
  for (const [bx, bz, bs] of [[-9.6, 2.2, 1], [4.6, 1.6, 0.85], [13.6, 1.8, 0.9]] as [number, number, number][]) {
    b.add(new THREE.CylinderGeometry(0.13 * bs, 0.19 * bs, 2.5 * bs, 10), M.mayangRib,
      gsMat4(bx, 1.25 * bs, bz, 1, 1, 1));
    for (let lf = 0; lf < 7; lf++) {
      const lyaw = lf * 0.9 + bx;
      b.add(gsLeafletGeo(1.55 * bs, 0.34 * bs, 0.42 * bs), lf % 2 ? M.banana : M.leafLight,
        gsLeafletMat4([bx, 2.5 * bs, bz], lyaw, 0.32 + (lf % 3) * 0.14, lf % 2 ? 0.35 : -0.35));
    }
    b.add(new THREE.CylinderGeometry(0.07 * bs, 0.10 * bs, 1.1 * bs, 8), M.mayangRib,
      gsMat4(bx + 0.42 * bs, 0.55 * bs, bz + 0.25, 1, 1, 1));
    for (let lf = 0; lf < 4; lf++)
      b.add(gsLeafletGeo(0.85 * bs, 0.22 * bs, 0.24 * bs), M.banana,
        gsLeafletMat4([bx + 0.42 * bs, 1.1 * bs, bz + 0.25], lf * 1.6, 0.4, lf % 2 ? 0.3 : -0.3));
  }
  // matahari pagi->sore + awan
  const sun = new THREE.Group(); sun.position.set(-10, 7.5, -14); st.add(sun); GS.sun = sun;
  const sunBall = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 12), M.sun); sun.add(sunBall);
  for (let i = 0; i < 8; i++) {
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.85, 6), M.sun);
    const a = i * Math.PI / 4;
    ray.position.set(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0);
    ray.rotation.z = a - Math.PI / 2; sun.add(ray);
  }
  for (const [cx, cy, cz] of [[-6, 9.2, -13], [4, 9.8, -14], [12, 8.8, -12]] as [number, number, number][]) {
    const cloud = new THREE.Group(); cloud.position.set(cx, cy, cz); st.add(cloud);
    for (const [dx, dy, r] of [[0, 0, 1.3], [-1.1, -0.2, 0.95], [1.15, -0.15, 1.0]] as [number, number, number][]) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), M.cloud);
      puff.scale.set(r, r * 0.5, r * 0.75); puff.position.set(dx, dy, 0); cloud.add(puff);
    }
  }
  // bumbu: ayam, kupu-kupu, burung pagi, daun jatuh
  GS.chickens = [];
  [[-1.2, 4.6, M.henWhite], [3.4, 4.3, M.henBrown], [8.6, 3.9, M.henBrown]].forEach(([hx, hz, hm], i) => {
    const hen = gsChicken(M, hm as THREE.Material);
    hen.position.set(hx as number, 0, hz as number); hen.rotation.y = -0.6 + i * 0.8;
    st.add(hen); GS.chickens!.push(hen);
  });
  GS.butterflies = [];
  for (let i = 0; i < 3; i++) {
    const bf = new THREE.Group(); st.add(bf); GS.butterflies.push(bf);
    const bfBody = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.028, 0.30, 7), M.eye);
    bfBody.rotation.z = Math.PI / 2; bf.add(bfBody);
    for (const sgn of [-1, 1]) {
      const wing = new THREE.Mesh(gsLeafletGeo(0.30, 0.20, 0.02),
        CT.mat(`gs-bfly-${i}`, i % 2 ? "#f2a03a" : "#e8548a"));
      wing.position.set(0, 0.02, 0);
      wing.rotation.y = sgn > 0 ? -0.9 : Math.PI + 0.9;
      bf.add(wing);
    }
  }
  GS.birds = [];
  for (let i = 0; i < 5; i++) {
    const bird = new THREE.Group();
    const bb2 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 9, 7), M.eye);
    bb2.scale.set(1.5, 0.8, 0.8); bird.add(bb2);
    for (const sgn of [-1, 1]) {
      const wing = new THREE.Mesh(gsLeafletGeo(0.42, 0.13, 0.04), M.eye);
      wing.rotation.y = sgn > 0 ? -0.4 : Math.PI + 0.4; wing.rotation.z = sgn * 0.35;
      bird.add(wing);
    }
    st.add(bird); GS.birds.push(bird);
  }
  GS.fallLeaves = [];
  for (let i = 0; i < 6; i++) {
    const leaf = new THREE.Mesh(gsLeafletGeo(0.55, 0.085, 0.10), i % 2 ? M.leafLight : M.leafMid);
    st.add(leaf); GS.fallLeaves.push(leaf);
  }
  CT.build(b, st);
  return st;
};

// ---- KAMERA kata pemicu: pose tiba tepat di kata, slide 0,35 ----
const GS_POSES: [number, GsCamPose][] = [
  [0, { pos: [0.25, 4.15, 9.7], tgt: [-2.10, 3.70, -1.8], fov: 46, roll: 0 }],           // 1 hook
  [4.52, { pos: [0.2, 5.6, 6.4], tgt: [-1.9, 5.5, -1.9], fov: 45, roll: 0 }],            // slide mahkota tanpa buah
  [6.96, { pos: [3.7, 4.6, 5.4], tgt: [6.35, 4.25, -2.2], fov: 45, roll: 0 }], // 2 aturan
  [10.40, { pos: [0.7, 3.7, 6.4], tgt: [-2.30, 3.25, -2.0], fov: 45, roll: 0 }], // 3 pagi-sore
  [17.82, { pos: [-1.3, 2.3, 8.6], tgt: [-5.55, 1.65, 0.7], fov: 45, roll: 0 }],   // 4 tungku
  [23.18, { pos: [1.2, 5.3, 5.4], tgt: [-2.25, 5.05, -1.9], fov: 44, roll: 0 }], // 5 reveal
  [25.80, { pos: [0.75, 5.55, 2.7], tgt: [-1.52, 5.22, -1.40], fov: 43, roll: 0 }], // 6 mayang CU
  [32.38, { pos: [0.45, 5.65, 1.9], tgt: [-1.36, 4.78, -1.34], fov: 42, roll: 0 }], // 7 bumbung CU
  [39.80, { pos: [0.25, 3.65, 3.0], tgt: [-2.52, 3.50, -1.95], fov: 43, roll: 0 }],  // 8 sabuk CU
  [44.62, { pos: [0.7, 5.7, 5.6], tgt: [-2.1, 5.4, -1.9], fov: 45, roll: 0 }],   // 9a disadap tanpa buah
  [GS_T.tradeoffBuah, { pos: [3.5, 5.3, 4.0], tgt: [6.55, 5.25, -2.5], fov: 44, roll: 0 }],   // 9b berbuah lebat
  [50.17, { pos: [-1.55, 2.0, 5.6], tgt: [-3.55, 1.22, 2.55], fov: 43, roll: 0 }], // 10 manggis-kapur
  [57.02, { pos: [-2.5, 2.5, 6.6], tgt: [-5.85, 1.65, 0.85], fov: 44, roll: 0 }],   // 11 tuang
  [65.02, { pos: [-4.35, 2.95, 4.6], tgt: [-6.15, 1.60, 0.85], fov: 43, roll: 0 }],  // 12 gula CU
  [66.29, { pos: [0.55, 3.1, 10.6], tgt: [0.25, 2.60, -1.3], fov: 46, roll: 0 }],  // 13 payoff
  [85.42, { pos: [7.4, 2.1, 7.1], tgt: [10.70, 1.35, 0.2], fov: 44, roll: 0 }],    // 14 twist
  [100.57, { pos: [0.2, 12.0, 16.2], tgt: [-1.0, 0.8, -2.4], fov: 46, roll: 0 }], // 15 aerial
];
const gsCamAt = (t: number): GsCamPose => {
  let cur = GS_POSES[0][1];
  for (let i = 1; i < GS_POSES.length; i++) {
    const [pt, pose] = GS_POSES[i];
    if (t >= pt) { cur = pose; continue; }
    if (t >= pt - 0.35) {
      const u = gsSmooth((t - (pt - 0.35)) / 0.35);
      return { pos: gsLerp3(cur.pos, pose.pos, u), tgt: gsLerp3(cur.tgt, pose.tgt, u),
        fov: gsLerp(cur.fov, pose.fov, u), roll: gsLerp(cur.roll, pose.roll, u) };
    }
    break;
  }
  return cur;
};

const gsFrame = (t: number) => {
  const st = GS.st!;
  const c = gsCamAt(t);
  st.look(c.pos, c.tgt, c.fov, c.roll);
  st.dof(0);
  // cahaya: pagi cerah -> sore keemasan (beat 3) -> malam twist -> pagi lagi
  if (t >= GS_T.sore && t < GS_T.tungku) st.light("golden");
  else if (t >= GS_T.malamTwist && t < GS_T.pagiTwist) st.light("night");
  else st.light("day");
  if (GS.sun) {
    GS.sun.visible = !(t >= GS_T.malamTwist && t < GS_T.pagiTwist);
    const soreU = gsSmooth((t - GS_T.pagiSore) / (GS_T.tungku - GS_T.pagiSore));
    GS.sun.position.set(gsLerp(-10, 9, soreU), gsLerp(7.5, 4.6, soreU), -14);
  }
  // api berlapis berkedip + asap naik lewat celah atap
  GS.flameTongues?.forEach((tongue, i) => {
    const f = 1 + 0.16 * Math.sin(t * 11 + i * 1.9) + 0.07 * Math.sin(t * 23 + i);
    tongue.scale.y = f;
    tongue.rotation.z = (i % 3 - 1) * 0.16 + 0.07 * Math.sin(t * 7 + i * 2.3);
  });
  GS.smoke?.forEach((puff, i) => {
    const u = ((t * 0.14 + i / 9) % 1);
    puff.position.set(-6.4 + Math.sin(u * 9 + i) * 0.22 + u * 0.7, 2.05 + u * 3.4, 0.75 + u * 0.5);
    const s = 0.42 + u * 1.05;
    puff.scale.set(s, s * 0.78, s);
  });
  // tetes nira mayang A: ujung sayatan (-1.44,5.02) -> mulut bumbung (-1.40,4.93)
  GS.drips?.forEach((d, i) => {
    const u = ((t * 0.55 + i / 3) % 1);
    d.position.set(-1.38 + u * 0.03, 5.02 - u * u * 0.14, -1.35);
    d.visible = u < 0.92;
  });
  GS.drip2?.forEach((d, i) => {
    const u = ((t * 0.5 + i / 3 + 0.4) % 1);
    d.position.set(1.96 - u * 0.04, 4.66 - u * u * 0.16, -2.66);
    d.visible = u < 0.92;
  });
  // permukaan wajan: nira pucat -> mengental cokelat (panel 11->12)
  if (GS.wokSurface) {
    const u = gsSmooth((t - GS_T.tuang) / 9);
    (GS.wokSurface.material as THREE.MeshLambertMaterial).color.setRGB(
      gsLerp(0.91, 0.42, u), gsLerp(0.85, 0.22, u), gsLerp(0.66, 0.10, u));
  }
  if (GS.spatula) {
    GS.spatula.visible = t >= GS_T.gula - 1 && t < GS_T.payoff;
    if (GS.spatula.visible) {
      GS.spatula.rotation.y = t * 2.6;
      GS.spatula.position.y = 1.86 + 0.03 * Math.sin(t * 5.2);
    }
  }
  // kelapa turun tali panel aturan, lalu diam di tanah
  if (GS.nutDrop && GS.nutRope) {
    const u = gsSmooth((t - (GS_T.aturan + 1.2)) / 4.2);
    const ny = gsLerp(5.05, 0.42, u);
    GS.nutDrop.position.set(7.45, ny, -1.85);
    GS.nutDrop.rotation.y = 0.3 * Math.sin(t * 1.8) * (1 - u);
    const topY = 5.55;
    GS.nutRope.position.set(7.45, (topY + ny + 0.28) / 2, -1.85);
    GS.nutRope.scale.y = Math.max(0.05, topY - ny - 0.28);
    GS.nutRope.visible = t >= GS_T.aturan - 1 && t < GS_T.pagiSore + 2;
    GS.nutDrop.visible = GS.nutRope.visible;
  }
  if (GS.foam) {
    const s = 1 + 0.05 * Math.sin(t * 3.4);
    GS.foam.scale.set(s, 1 + 0.08 * Math.sin(t * 4.1), s);
  }
  GS.kapurFall?.forEach((pinch, i) => {
    const u = ((t * 0.8 + i / 5) % 1);
    pinch.position.set(-3.85 + Math.sin(i * 7) * 0.05, 1.92 - u * 0.30, 2.55);
    pinch.visible = t >= GS_T.manggis && t < GS_T.tuang;
  });
  GS.chickens?.forEach((hen, i) => {
    hen.position.y = Math.abs(Math.sin(t * 7 + i * 1.7)) * 0.035;
    hen.rotation.y = -0.6 + i * 0.8 + 0.35 * Math.sin(t * 0.9 + i * 2.1);
    hen.rotation.z = 0.10 * Math.sin(t * 7 + i);
  });
  GS.butterflies?.forEach((bf, i) => {
    const a = t * (0.5 + i * 0.14) + i * 2.2;
    bf.position.set(-3 + Math.cos(a) * (3.4 + i * 1.6), 1.15 + 0.4 * Math.sin(t * 2.6 + i), 1.6 + Math.sin(a) * 1.3);
    bf.rotation.y = -a;
    bf.children.forEach((wing, k) => { if (k > 0) wing.rotation.z = 0.55 * Math.sin(t * 14 + i); });
  });
  GS.birds?.forEach((bird, i) => {
    const bx = -13 + ((t * 0.55 + i * 2.6) % 27);
    bird.position.set(bx, 7.6 + (i % 2) * 0.6 + 0.2 * Math.sin(t * 2 + i), -11 - i * 0.5);
    bird.rotation.y = Math.PI / 2;
  });
  GS.fallLeaves?.forEach((leaf, i) => {
    const u = ((t * 0.13 + gsRand(i * 7)) % 1);
    leaf.position.set(-5 + gsRand(i * 3) * 11 + Math.sin(t * 1.8 + i) * 0.5,
      5.4 - u * 5.2, -2.2 + gsRand(i * 11) * 3.4);
    leaf.rotation.set(t * 1.6 + i, t * 2.1 + i * 2, t * 1.2);
  });
  const place = (id: number, who: typeof GS_DARTO, at: P3, o: GsFront = {}, hopY = 0) => {
    st.person({
      id, who, at: [at[0], at[1] + hopY, at[2]], scale: o.scale ?? 1,
      front: {
        mode: (o.mode ?? "stand") as never, expr: (o.expr ?? "neutral") as never,
        wave: o.wave, tilt: o.tilt ?? 0, headTilt: o.headTilt ?? 0, look: o.look ?? 0, phase: o.phase ?? 0,
      },
    });
    if (id === 2 && GS.caping) {
      GS.caping.visible = at[0] < 20 && (o.scale ?? 1) > 0.5;
      GS.caping.position.set(at[0], 1.84 + at[1] + hopY, at[2]);
      GS.caping.rotation.z = 0.06 + 0.04 * Math.sin(t * 2.1) + (o.tilt ?? 0) * 0.012;
    }
  };
  const hide: P3 = [26, -8, -20];
  // posisi Darto memanjat pohon A: kaki menempel sisi batang, sabuk melingkari
  const climbA = (feetY: number): P3 => [-2.38, feetY, -1.05];
  const setBelt = (belt: THREE.Group | undefined, trunkX: number, trunkZ: number,
    feet: P3, on: boolean) => {
    if (!belt) return;
    belt.visible = on;
    if (on) belt.position.set(trunkX, feet[1] + 1.02, trunkZ);
  };
  // ---- DARTO ----
  let dartoFeet: P3 = hide, dartoOnTree = false;
  if (t < GS_T.aturan) { // hook di atas pohon A
    dartoFeet = climbA(3.85 + 0.05 * Math.sin(t * 2.4)); dartoOnTree = true;
    place(2, GS_DARTO, dartoFeet, { expr: "smile", wave: gsSweep(t, 6, 0.66, 0.24), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: 1 });
  } else if (t < GS_T.pagiSore) place(2, GS_DARTO, hide, { scale: 0.01 });
  else if (t < GS_T.tungku) { // pagi naik, sore turun bawa bumbung
    const u = gsSmooth((t - GS_T.pagiSore) / (GS_T.tungku - GS_T.pagiSore));
    dartoFeet = climbA(gsLerp(3.85, 1.55, u)); dartoOnTree = true;
    place(2, GS_DARTO, dartoFeet, { expr: "smile", wave: 0.58 + 0.18 * Math.sin(t * 5), tilt: 4 * Math.sin(t * 3.4), headTilt: 5, look: 1 });
  } else if (t < GS_T.reveal) { // menjaga tungku dapur
    place(2, GS_DARTO, [-4.55, 0, 1.70], { expr: "smile", wave: gsSweep(t, 6.5, 0.64, 0.26), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: -1 });
  } else if (t < GS_T.tradeoff) { // reveal + mayang/bumbung/sabuk: di pohon A
    dartoFeet = t < GS_T.sabuk ? climbA(3.85 + 0.05 * Math.sin(t * 2.4))
      : climbA(2.45 + 0.10 * Math.sin(t * 2.8));
    dartoOnTree = true;
    place(2, GS_DARTO, dartoFeet, {
      expr: t < GS_T.mayang ? "grin" : "smile",
      wave: t < GS_T.mayang ? 0.94 + 0.05 * Math.sin(t * 6) : gsSweep(t, 6, 0.66, 0.24),
      tilt: 3 * Math.sin(t * 3), headTilt: 6, look: 1 });
  } else if (t < GS_T.manggis) { // tradeoff: menunjuk pohon disadap lalu berbuah
    place(2, GS_DARTO, [1.6, 0, 0.6], { expr: "smile", wave: 0.90 + 0.07 * Math.sin(t * 5), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: t < GS_T.tradeoffBuah ? -1 : 1 });
  } else if (t < GS_T.tuang) { // memasukkan kulit manggis + kapur
    place(2, GS_DARTO, [-3.85, 0, 1.55], { expr: "smile", wave: 0.88 + 0.08 * Math.sin(t * 7), tilt: 4 * Math.sin(t * 3.2), headTilt: 7, look: 0 });
  } else if (t < GS_T.gula) { // menuang nira ke wajan
    place(2, GS_DARTO, [-4.72, 0, 1.30], { expr: "smile", wave: 0.86 + 0.07 * Math.sin(t * 5), tilt: -4 + 3 * Math.sin(t * 3), headTilt: 6, look: -1 });
  } else if (t < GS_T.payoff) { // menggerus gula semut
    place(2, GS_DARTO, [-5.30, 0, 1.90], { expr: "grin", wave: 0.62 + 0.28 * Math.sin(t * 6), tilt: 4 * Math.sin(t * 4), headTilt: 6, look: -1 });
  } else if (t < GS_T.twist) { // payoff: uang di tangan
    place(2, GS_DARTO, [1.38, 0, 3.18], { expr: "grin", wave: gsSweep(t, 7, 0.72, 0.24), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: -1 },
      gsHop(t, GS_T.payoff + 2.2, GS_T.payoff + 2.9, 0.10));
  } else if (t < GS_T.penutup) place(2, GS_DARTO, hide, { scale: 0.01 });
  else { // penutup aerial: melambai dari pohon disadap
    dartoFeet = climbA(3.85); dartoOnTree = true;
    place(2, GS_DARTO, dartoFeet, { expr: "grin", wave: 0.94 + 0.06 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: 1 });
  }
  setBelt(GS.belt, -2.4, -2.2, dartoFeet, dartoOnTree);
  // bumbung di tangan: turun pohon (beat 3) + menuang (beat 11)
  if (GS.bumbungHand && GS.pour) {
    if (t >= GS_T.pagiSore && t < GS_T.tungku) {
      GS.bumbungHand.visible = true; GS.pour.visible = false;
      GS.bumbungHand.position.set(dartoFeet[0] + 0.88, dartoFeet[1] + 0.78, dartoFeet[2] + 0.42);
      GS.bumbungHand.rotation.set(0, 0, 0.10 * Math.sin(t * 3));
    } else if (t >= GS_T.tuang && t < GS_T.gula) {
      GS.bumbungHand.visible = true;
      GS.bumbungHand.position.set(-5.92, 2.12, 1.08);
      GS.bumbungHand.rotation.set(0.55, 0, 1.15);
      GS.pour.visible = true;
      GS.pour.position.set(-6.20, 1.90, 0.88);
      GS.pour.scale.y = 0.42;
      GS.pour.rotation.z = 0.35;
    } else { GS.bumbungHand.visible = false; GS.pour.visible = false; }
  }
  if (GS.money) {
    GS.money.visible = t >= GS_T.payoff && t < GS_T.twist;
    if (GS.money.visible) {
      GS.money.position.set(1.64, 1.32 + 0.03 * Math.sin(t * 6), 3.38);
      GS.money.scale.setScalar(1.45);
      GS.money.rotation.set(-0.55, 0.25 * Math.sin(t * 2.2), 0);
    }
  }
  // ---- AKU deadpan jaket hijau ----
  if (t < GS_T.aturan)
    place(1, GS_AKU, [-2.05, 0, 2.70], { expr: "neutral", wave: 0.60 + 0.16 * Math.sin(t * 3.4), headTilt: -5, look: -1 });
  else if (t >= GS_T.tungku && t < GS_T.reveal)
    place(1, GS_AKU, [-3.15, 0, 3.05], { expr: "neutral", wave: 0.62 + 0.16 * Math.sin(t * 3.4), headTilt: -5, look: -1 });
  else if (t >= GS_T.payoff && t < GS_T.twist)
    place(1, GS_AKU, [-1.05, 0, 3.30], { expr: "smile_closed", wave: gsSweep(t, 7, 0.64, 0.24), headTilt: -4, look: 1 });
  else place(1, GS_AKU, hide, { scale: 0.01 });
  // ---- TETANGGA oranye ----
  let tetFeet: P3 = hide, tetOnTree = false;
  if (t >= GS_T.aturan && t < GS_T.pagiSore) { // memetik kelapa pohon berbuah
    tetFeet = [6.25, 2.95 + 0.05 * Math.sin(t * 2.6), -1.22]; tetOnTree = true;
    place(3, GS_TETANGGA, tetFeet, { expr: "grin", wave: gsSweep(t, 6.5, 0.70, 0.26), tilt: -4 + 3 * Math.sin(t * 4), headTilt: -6, look: 1 });
  } else if (t >= GS_T.twist && t < GS_T.penutup) { // twist: menangis, tangan ke mata
    const crying = t >= GS_T.pagiTwist + 1.5;
    place(3, GS_TETANGGA, [10.15, 0, 0.85], {
      expr: crying ? "shock" : "nervous",
      wave: crying ? 0.93 + 0.05 * Math.sin(t * 13) : gsSweep(t, 7, 0.66, 0.26),
      tilt: 5 * Math.sin(t * 9), headTilt: 8, look: 1 },
      gsHop(t, GS_T.pagiTwist + 0.4, GS_T.pagiTwist + 1.1, 0.10));
  } else place(3, GS_TETANGGA, hide, { scale: 0.01 });
  setBelt(GS.belt2, 6.6, -2.6, tetFeet, tetOnTree);
};
CT.shots([
  { id: "hook" }, { id: "aturan" }, { id: "pagi-sore" }, { id: "tungku" },
  { id: "reveal" }, { id: "mayang" }, { id: "bumbung" }, { id: "sabuk" },
  { id: "tradeoff" }, { id: "manggis-kapur" }, { id: "tuang" }, { id: "gula-semut" },
  { id: "payoff" }, { id: "twist" }, { id: "penutup" },
], gsInit, (t) => { gsFrame(t); });
CT.shots([
  { id: "gs-hook", fn(t: number) { void t; gsFrame(2.47); } },
  { id: "gs-mayang", fn(t: number) { void t; gsFrame(28.96); } },
  { id: "gs-tungku", fn(t: number) { void t; gsFrame(18.10); } },
  { id: "gs-payoff", fn(t: number) { void t; gsFrame(75.60); } },
  { id: "gs-twist", fn(t: number) { void t; gsFrame(92.77); } },
], gsInit, (t, u, shot) => shot.fn(t));
