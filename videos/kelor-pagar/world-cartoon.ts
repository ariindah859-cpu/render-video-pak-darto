// Dunia KELOR-PAGAR (tahap STILL, sebelum VO): pagar hidup kelor 20 pohon
// batang ramping mengelilingi pekarangan rumah Pak Darto, rumah+teras
// jemuran tampah daun kering, pagar besi abu-abu berjeruji Tetangga di
// timur dengan celah gerbang ditutup kelor (dipangkas habis saat twist ->
// bolong -> kambing masuk malam makan sayur -> Tetangga menangis pagi).
// ATURAN TETAP: slide 0,35 close-up kata pemicu, ekspresif mulut tertutup,
// Aku jaket hijau #15803d deadpan, Darto caping baju hijau, Tetangga
// oranye #a84a24 topi #7a2e22, tidak menembus/mengambang, tanpa papan
// payoff/caption besar/THREE.Points, dof=0 tajam. Tanpa radio.
// BENTUK KERAS: kelor Moringa oleifera batang ramping berkayu cokelat
// keabu-abuan, daun majemuk bertangkai bercabang (rachis + pinnae), anak
// daun oval kecil hijau terang terbaca satu-satu di close-up (bukan massa
// hijau, bukan daun lebar tunggal), polong panjang menjuntai; daun kering
// di tampah anyaman tetap hijau; pagar besi abu-abu berjeruji bertombak;
// kambing terbaca (tanduk melengkung, janggut, telinga panjang, ekor).
// Cache geometri anak daun (ukuran dikuantisasi) agar init cepat di runner
// (workflow nanti PRODUCER_PLAYER_READY_TIMEOUT_MS 180000).
// Revisi 16 Des 2026 16:21 WIB: palet alami semua, tidak neon — hijau
// daun/rumput muted, tanah cokelat wajar, genteng merah bata, emissive
// rendah; bentuk/panel tidak berubah, pakaian tetap beda jelas.
type KpCamPose = { pos: P3; tgt: P3; fov: number; roll: number };
type KpMats = { [k: string]: THREE.Material };
const KP: {
  st?: ReturnType<typeof CT.stage>; caping?: THREE.Mesh;
  butterflies?: THREE.Group[]; birds?: THREE.Group[]; chickens?: THREE.Group[];
  goat?: THREE.Group; goatHead?: THREE.Group; goatLegs?: THREE.Mesh[]; goatTail?: THREE.Mesh;
  tetKelor?: THREE.Group; stumps?: THREE.Group; cutPile?: THREE.Group;
  freshVeg?: THREE.Group; eatenVeg?: THREE.Group;
  scissors?: THREE.Group; scissorBlades?: THREE.Mesh[];
  cutPiece?: THREE.Group; sprouts?: THREE.Group; heroLeaf?: THREE.Group;
  money?: THREE.Group; basket?: THREE.Group; tears?: THREE.Mesh[];
  sun?: THREE.Group; moon?: THREE.Group; stars?: THREE.Mesh[]; fireflies?: THREE.Mesh[];
  litWindow?: THREE.Mesh; steam?: THREE.Mesh[]; beam?: THREE.Group; sky?: THREE.Mesh;
  stekHeld?: THREE.Group;
} = {};
const KP_DARTO = { jacket: "#4f6f4a", pants: "#7a5230", boots: "#ffe2c2", hat: "hair", cap: "#8a8a8a", hair: "#8a8a8a", skin: "#ffe2c2" };
const KP_AKU = { jacket: "#15803d", pants: "#1e3a5f", boots: "#ffe2c2", hat: "cap", cap: "#15803d", hair: "#1a1a1a", skin: "#ffe2c2" };
const KP_TETANGGA = { jacket: "#a84a24", pants: "#263238", boots: "#ffe2c2", hat: "cap", cap: "#7a2e22", hair: "#1a1a1a", skin: "#ffe2c2" };
const KP_PEMBELI = { jacket: "#405a7a", pants: "#3a3a3a", boots: "#ffe2c2", hat: "cap", cap: "#222222", hair: "#1a1a1a", skin: "#f2c894" };
type KpFront = { expr?: string; mode?: string; wave?: number; tilt?: number; headTilt?: number; look?: number; phase?: number; scale?: number; walk?: [number, number] };
const kpClamp01 = (x: number) => Math.min(1, Math.max(0, x));
const kpSmooth = (x: number) => { const u = kpClamp01(x); return u * u * (3 - 2 * u); };
const kpLerp = (a: number, b: number, u: number) => a + (b - a) * u;
const kpLerp3 = (a: P3, b: P3, u: number): P3 => [kpLerp(a[0], b[0], u), kpLerp(a[1], b[1], u), kpLerp(a[2], b[2], u)];
const kpRand = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
const kpSweep = (t: number, freq = 6, base = 0.62, amp = 0.26) => base + amp * Math.sin(t * freq);
const kpHop = (t: number, t0: number, t1: number, h: number) => {
  const u = (t - t0) / (t1 - t0); return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0;
};
const kpMat4 = (x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw),
    new THREE.Vector3(sx, sy, sz));
const kpEuler4 = (x: number, y: number, z: number, ex: number, ey: number, ez: number,
  sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(ex, ey, ez, "YXZ")),
    new THREE.Vector3(sx, sy, sz));
// Tahap STILL: 15 scene x 7 dtk = 105 dtk perkiraan; waktu kata pemicu
// diperbarui setelah VO. Panel storyboard diambil di 62% scene (+4,34 dtk).
const KP_T = { hook: 0, aturan: 5.75, eskalasi: 11.65, petik: 17.15, reveal: 22.8, stek: 29.07, daun: 35.93, pangkas: 44.3, sayur: 50.5, pembeli: 56.62, payoff: 62.07, modal: 72.55, twist: 77.14, malam: 83.64, menangis: 90.11, end: 99.77, potong: 47.5, kelorHabis: 81.34 };

const kpSoilTex = () => CT.paint.ctex("kp-soil", 256, 256, (g, r) => {
  g.fillStyle = "#716355"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) {
    g.fillStyle = `rgba(${82 + r() * 36},${68 + r() * 30},52,${0.14 + r() * 0.28})`;
    g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 4, 0, 7); g.fill();
  }
});
const kpWoodTex = () => CT.paint.ctex("kp-wood-grain", 256, 256, (g, r) => {
  g.fillStyle = "#665442"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 46; i++) {
    g.strokeStyle = `rgba(${70 + r() * 30},${56 + r() * 24},42,${0.35 + r() * 0.4})`; g.lineWidth = 1 + r() * 3;
    const y = r() * 256; g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(80, y + (r() - 0.5) * 14, 170, y + (r() - 0.5) * 14, 256, y); g.stroke();
  }
});
const kpWeaveTex = () => CT.paint.ctex("kp-tampah-weave", 256, 256, (g, r) => {
  g.fillStyle = "#a08a64"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 16) {
    g.fillStyle = (i / 16) % 2 ? "rgba(116,96,68,0.50)" : "rgba(184,164,124,0.50)";
    g.fillRect(i, 0, 8, 256); g.fillRect(0, i, 256, 8);
  }
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(112,88,54,${0.10 + r() * 0.2})`;
    g.fillRect(r() * 256, r() * 256, 6 + r() * 14, 2);
  }
});
const kpSackTex = () => CT.paint.ctex("kp-sack", 128, 128, (g, r) => {
  g.fillStyle = "#cfbd9c"; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i += 4) {
    g.strokeStyle = `rgba(132,112,78,${0.18 + r() * 0.2})`; g.lineWidth = 1;
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke();
  }
});
const kpRoofTex = () => CT.paint.ctex("kp-roof-tile", 256, 256, (g, r) => {
  g.fillStyle = "#6e4636"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      g.fillStyle = `rgba(${98 + r() * 26},${64 + r() * 18},50,0.75)`;
      g.beginPath(); g.arc(x + 16, y + 30, 15, Math.PI, 0); g.fill();
      g.strokeStyle = "rgba(70,44,34,0.55)"; g.lineWidth = 2;
      g.beginPath(); g.arc(x + 16, y + 30, 15, Math.PI, 0); g.stroke();
    }
  }
});
// Cache geometri anak daun oval (panjang dikuantisasi 0,02) — init cepat.
const kpLeafletCache = new Map<string, THREE.BufferGeometry>();
const kpLeafletGeo = (len0: number) => {
  const len = Math.round(len0 / 0.02) * 0.02;
  const key = len.toFixed(2);
  const hit = kpLeafletCache.get(key);
  if (hit) return hit;
  // anak daun oval kelor: ellipsoid pipih, ujung membulat (bukan daun lebar)
  const geo = new THREE.SphereGeometry(1, 7, 5);
  geo.scale(len / 2, len * 0.26, len * 0.09);
  kpLeafletCache.set(key, geo);
  return geo;
};
const kpOvalGeo = new THREE.SphereGeometry(1, 9, 7);
// Segmen kotak 3D antar dua titik (batang, tangkai, jeruji versi batch).
const kpBoxSeg = (b: ReturnType<typeof CT.batch>, m: THREE.Material,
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
const kpSegMesh = (m: THREE.Material, p0: [number, number, number],
  p1: [number, number, number], w: number) => {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(w, w, len, 7), m);
  mesh.position.set((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len));
  return mesh;
};
type KpV3 = [number, number, number];
const kpAdd = (a: KpV3, b: KpV3, s = 1): KpV3 => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const kpNorm = (a: KpV3): KpV3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
// ---- DAUN MAJEMUK KELOR: tangkai panjang bercabang, pinnae berpasangan,
// anak daun oval kecil bertangkai pendek terbaca satu-satu ----
const kpCompoundLeaf = (b: ReturnType<typeof CT.batch>, M: KpMats,
  origin: KpV3, yaw: number, pitch: number, s: number, seed: number) => {
  const F: KpV3 = [Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch), Math.sin(yaw) * Math.cos(pitch)];
  const S: KpV3 = [-Math.sin(yaw), 0, Math.cos(yaw)];
  const L = 0.92 * s;
  const mid = kpAdd(origin, F, L * 0.55); mid[1] += 0.05 * s;
  const tip = kpAdd(origin, F, L); tip[1] -= 0.06 * s;
  kpBoxSeg(b, M.kelorStem, origin, mid, 0.022 * s, 0.022 * s);
  kpBoxSeg(b, M.kelorStem, mid, tip, 0.016 * s, 0.016 * s);
  const rachisAt = (u: number): KpV3 => {
    const p = kpAdd(origin, F, L * u);
    p[1] += (0.10 * Math.sin(Math.PI * u) - 0.06 * u * u) * s;
    return p;
  };
  const pinna = (base: KpV3, dir0: KpV3, plen: number, pseed: number) => {
    const dir = kpNorm(dir0);
    const ptip = kpAdd(base, dir, plen); ptip[1] -= 0.03 * s;
    kpBoxSeg(b, M.kelorStem, base, ptip, 0.012 * s, 0.012 * s);
    // tegak lurus pinna di bidang daun untuk pasangan anak daun
    const side = kpNorm([dir[2] * 0.9 - dir[0] * 0.1, 0.35, -dir[0] * 0.9 - dir[2] * 0.1]);
    for (let k = 0; k < 5; k++) {
      const v = 0.18 + k * 0.19;
      const at = kpAdd(base, dir, plen * v); at[1] -= 0.03 * s * v;
      for (const sgn of [-1, 1]) {
        const c = kpAdd(at, side, sgn * 0.052 * s);
        c[1] += 0.015 * s;
        const leafYaw = Math.atan2(dir[2] + side[2] * sgn * 0.7, dir[0] + side[0] * sgn * 0.7);
        const mat = (pseed + k + (sgn > 0 ? 1 : 0)) % 3 === 0 ? M.kelorLeafLight : M.kelorLeaf;
        b.add(kpLeafletGeo(0.115 * s), mat,
          kpEuler4(c[0], c[1], c[2], sgn * (0.35 + kpRand(pseed + k) * 0.55), -leafYaw, -0.15 - kpRand(pseed + k * 3) * 0.4, 1, 1, 1));
        kpBoxSeg(b, M.kelorStem, at, c, 0.008 * s, 0.008 * s); // tangkai anak daun
      }
    }
    // anak daun ujung pinna
    b.add(kpLeafletGeo(0.11 * s), M.kelorLeafLight,
      kpEuler4(ptip[0], ptip[1] + 0.01, ptip[2], 0.3, -Math.atan2(dir[2], dir[0]), -0.2, 1, 1, 1));
  };
  for (let i = 0; i < 3; i++) {
    const u = 0.34 + i * 0.24;
    const base = rachisAt(u);
    const plen = (0.44 - i * 0.055) * s;
    for (const sgn of [-1, 1]) {
      const dir: KpV3 = [F[0] * 0.55 + S[0] * sgn * 0.92, 0.28 - i * 0.05, F[2] * 0.55 + S[2] * sgn * 0.92];
      pinna(base, dir, plen, seed + i * 7 + (sgn > 0 ? 3 : 0));
    }
  }
  pinna(rachisAt(0.97), [F[0], 0.18, F[2]], 0.30 * s, seed + 31); // pinna ujung
};
// Satu pohon kelor pagar: batang ramping berkayu, cabang menyebar, daun
// majemuk di ujung cabang, polong panjang menjuntai sesekali.
const kpKelorTree = (b: ReturnType<typeof CT.batch>, M: KpMats,
  px: number, pz: number, h: number, seed: number, leafScale = 1) => {
  const lean = (kpRand(seed * 3) - 0.5) * 0.22;
  const top: KpV3 = [px + lean, h * 0.62, pz + (kpRand(seed * 5) - 0.5) * 0.16];
  kpBoxSeg(b, M.kelorTrunk, [px, -0.06, pz], [px + lean * 0.4, h * 0.34, pz], 0.105, 0.105);
  kpBoxSeg(b, M.kelorTrunk, [px + lean * 0.4, h * 0.34, pz], top, 0.082, 0.082);
  // bekas pangkas / buku batang
  for (let i = 1; i <= 3; i++)
    b.add(new THREE.CylinderGeometry(0.075, 0.075, 0.045, 9), M.kelorTrunkDark,
      kpMat4(px + lean * i * 0.14, h * 0.16 * i, pz, 1, 1, 1));
  const branches = 5;
  for (let i = 0; i < branches; i++) {
    const yaw = seed * 1.31 + i * (Math.PI * 2 / branches) + kpRand(seed + i) * 0.5;
    const bl = (0.62 + kpRand(seed * 7 + i) * 0.34) * leafScale;
    const by = top[1] + (i % 3) * h * 0.10;
    const bend: KpV3 = [top[0] + Math.cos(yaw) * bl, by + h * (0.24 + kpRand(seed + i * 3) * 0.12),
      top[2] + Math.sin(yaw) * bl];
    kpBoxSeg(b, M.kelorTrunk, [top[0], by - h * 0.06, top[2]], bend, 0.045, 0.045);
    kpCompoundLeaf(b, M, bend, yaw, 0.38 + kpRand(seed + i * 11) * 0.25, leafScale, seed * 10 + i);
    if (i % 2 === 0) // daun kedua lebih rendah di cabang yang sama
      kpCompoundLeaf(b, M, kpAdd(bend, [Math.cos(yaw + 0.8), -0.35, Math.sin(yaw + 0.8)], 0.30),
        yaw + 0.9, 0.30, leafScale * 0.88, seed * 10 + i + 40);
    if (i === 1 || i === 3) { // polong kelor panjang menjuntai
      const podTop: KpV3 = [bend[0], bend[1] - 0.04, bend[2]];
      const podBot: KpV3 = [bend[0] + 0.05, bend[1] - 0.46 * leafScale, bend[2] + 0.03];
      kpBoxSeg(b, M.kelorPod, podTop, podBot, 0.030, 0.030);
      b.add(kpOvalGeo, M.kelorPod, kpMat4(podBot[0], podBot[1], podBot[2], 0.030, 0.07, 0.030));
    }
  }
  // pucuk atas
  kpCompoundLeaf(b, M, [top[0], h * 0.94, top[2]], seed * 2.1, 0.72, leafScale * 0.92, seed * 10 + 77);
};
// Kelor versi mesh (grup bisa disembunyikan/dipangkas: segmen Tetangga,
// potongan pangkas, tunas stek).
const kpKelorMesh = (M: KpMats, h: number, seed: number, leafScale = 0.9) => {
  const g = new THREE.Group();
  const b = CT.batch();
  kpKelorTree(b, M, 0, 0, h, seed, leafScale);
  b.build(g);
  return g;
};
// Tampah anyaman + daun kering tetap hijau di atasnya (anak daun oval kecil
// tersebar rata, terbaca daun kering hijau bukan tumpukan sampah).
const kpTampah = (M: KpMats, r: number, seed: number, dry = true) => {
  const g = new THREE.Group();
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.88, 0.07, 22), M.tampah);
  tray.castShadow = true; tray.receiveShadow = true; g.add(tray);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 8, 26), M.tampahRim);
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.035; g.add(rim);
  const b = CT.batch();
  const n = Math.round(90 * r * r);
  for (let i = 0; i < n; i++) {
    const a = kpRand(seed + i * 3) * Math.PI * 2;
    const rr = Math.sqrt(kpRand(seed + i * 7)) * (r - 0.10);
    const mat = i % 4 === 0 ? M.dryLeafLight : (i % 4 === 1 ? M.dryLeaf : M.kelorLeaf);
    b.add(kpLeafletGeo(dry ? 0.15 : 0.18), mat,
      kpEuler4(Math.cos(a) * rr, 0.055 + kpRand(seed + i) * 0.035, Math.sin(a) * rr,
        (kpRand(seed + i * 11) - 0.5) * 0.7, kpRand(seed + i * 13) * 3.14,
        (kpRand(seed + i * 17) - 0.5) * 0.7, 1, 1, 1));
  }
  b.build(g);
  return g;
};
// Gunting pangkas: dua bilah besi + gagang oranye, origin di engsel.
const kpScissors = (M: KpMats) => {
  const g = new THREE.Group();
  KP.scissorBlades = [];
  for (const sgn of [-1, 1]) {
    const half = new THREE.Group(); g.add(half); KP.scissorBlades.push(half as unknown as THREE.Mesh);
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.52, 8), M.metal);
    blade.scale.set(1, 1, 0.32); blade.position.set(0.26, 0, 0); blade.rotation.z = -Math.PI / 2;
    blade.castShadow = true; half.add(blade);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.026, 8, 14), M.scissorHandle);
    handle.position.set(-0.20, sgn * 0.02, 0); half.add(handle);
    half.add(kpSegMesh(M.metalDark, [-0.12, 0, 0], [0.02, 0, 0], 0.022));
  }
  const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.06, 10), M.metalDark);
  pivot.rotation.x = Math.PI / 2; g.add(pivot);
  return g;
};
// Kambing terbaca: badan putih bercak cokelat, kepala bertanduk melengkung,
// telinga panjang menjuntai, janggut, kaki ramping berkuku, ekor tegak.
const kpGoat = (M: KpMats) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 12), M.goatWhite);
  body.scale.set(1.35, 0.92, 0.82); body.position.y = 0.78; body.castShadow = true; g.add(body);
  for (const [px, py, pz, s] of [[-0.28, 0.92, 0.30, 0.20], [0.18, 0.70, 0.34, 0.15], [-0.05, 1.02, -0.28, 0.17]] as [number, number, number, number][]) {
    const patch = new THREE.Mesh(new THREE.SphereGeometry(s, 11, 8), M.goatBrown);
    patch.scale.set(1.2, 0.8, 0.45); patch.position.set(px, py, pz); g.add(patch);
  }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.20, 0.48, 11), M.goatWhite);
  neck.position.set(0.58, 1.02, 0); neck.rotation.z = -0.65; g.add(neck);
  const head = new THREE.Group(); head.position.set(0.82, 1.24, 0); g.add(head); KP.goatHead = head;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 11), M.goatWhite);
  skull.scale.set(1.25, 0.95, 0.78); skull.castShadow = true; head.add(skull);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 9), M.goatCream);
  muzzle.scale.set(1.35, 0.78, 0.72); muzzle.position.set(0.24, -0.07, 0); head.add(muzzle);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 9, 7), M.goatNose);
  nose.scale.set(0.8, 0.7, 1.15); nose.position.set(0.40, -0.05, 0); head.add(nose);
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.30, 9), M.goatBrown);
  beard.rotation.x = Math.PI; beard.position.set(0.26, -0.30, 0); head.add(beard);
  for (const sgn of [-1, 1]) {
    // tanduk melengkung ke belakang (torus busur)
    const horn = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 14, 2.1), M.goatHorn);
    horn.position.set(-0.06, 0.16, sgn * 0.10);
    horn.rotation.set(0, sgn * 0.25, 2.45); head.add(horn);
    // telinga panjang menjuntai ke samping-bawah
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 11, 8), M.goatBrown);
    ear.scale.set(0.55, 1.25, 0.28); ear.position.set(-0.10, -0.10, sgn * 0.24);
    ear.rotation.x = sgn * 0.55; head.add(ear);
    const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.038, 9, 7), M.white);
    eyeW.position.set(0.13, 0.06, sgn * 0.145); head.add(eyeW);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.020, 8, 6), M.eye);
    pupil.position.set(0.16, 0.06, sgn * 0.175); head.add(pupil);
  }
  KP.goatLegs = [];
  for (const [lx, lz] of [[0.42, 0.20], [0.42, -0.20], [-0.42, 0.20], [-0.42, -0.20]] as [number, number][]) {
    const leg = new THREE.Group(); leg.position.set(lx, 0.62, lz); g.add(leg);
    KP.goatLegs.push(leg as unknown as THREE.Mesh);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.62, 9), M.goatWhite);
    upper.position.y = -0.31; upper.castShadow = true; leg.add(upper);
    const hoof = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.07, 0.10), M.goatHorn);
    hoof.position.set(0.02, -0.60, 0); leg.add(hoof);
  }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.34, 9), M.goatBrown);
  tail.position.set(-0.66, 1.02, 0); tail.rotation.z = 0.85; g.add(tail); KP.goatTail = tail;
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), M.bellGold);
  bell.position.set(0.66, 0.82, 0); g.add(bell);
  g.add(kpSegMesh(M.scissorHandle, [0.52, 1.08, 0.10], [0.66, 0.86, 0], 0.018));
  return g;
};
// Ayam pekarangan (bumbu): badan bulat, ekor tegak, jengger merah.
const kpChicken = (M: KpMats, brown: boolean) => {
  const g = new THREE.Group();
  const mat = brown ? M.chickenBrown : M.chickenWhite;
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.20, 13, 10), mat);
  body.scale.set(1.25, 0.95, 0.9); body.position.y = 0.30; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 11, 9), mat);
  head.position.set(0.26, 0.52, 0); g.add(head);
  const comb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 9, 7), M.combRed);
  comb.scale.set(1.1, 1.25, 0.4); comb.position.set(0.26, 0.65, 0); g.add(comb);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.13, 8), M.beakOrange);
  beak.rotation.z = -Math.PI / 2; beak.position.set(0.40, 0.50, 0); g.add(beak);
  for (let i = 0; i < 3; i++) {
    const tailF = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.34, 7), mat);
    tailF.position.set(-0.26, 0.48 + i * 0.03, (i - 1) * 0.06);
    tailF.rotation.z = 0.75; g.add(tailF);
  }
  for (const sgn of [-1, 1]) {
    g.add(kpSegMesh(M.beakOrange, [0.03, 0.16, sgn * 0.08], [0.03, 0.0, sgn * 0.08], 0.014));
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.020, 8, 6), M.eye);
    eye.position.set(0.32, 0.56, sgn * 0.085); g.add(eye);
  }
  return g;
};

const kpInit = (w: World) => {
  const st = KP.st = CT.stage(w, { light: "day" });
  const kpSky = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec3 vP; void main(){ float h = clamp(normalize(vP).y * 1.6 + 0.18, 0.0, 1.0); vec3 c = mix(vec3(0.58, 0.68, 0.76), vec3(0.32, 0.48, 0.62), pow(h, 0.75)); gl_FragColor = vec4(c, 1.0); }",
  }));
  kpSky.renderOrder = -0.5; kpSky.frustumCulled = false; kpSky.layers.set(CT.NOINK); st.add(kpSky); KP.sky = kpSky;
  const M: KpMats = {
    grass: CT.mat("kp-grass", { color: "#354f36", emissive: "#26351f" }),
    grassDark: CT.mat("kp-grass-dark", { color: "#2f4630", emissive: "#202d1c" }),
    yardDirt: CT.mat("kp-yard", { color: "#8d8172", emissive: "#3d3224", map: kpSoilTex() }),
    soil: CT.mat("kp-soil-mat", { color: "#62584c", emissive: "#2c251c", map: kpSoilTex() }),
    path: CT.mat("kp-path", { color: "#8d7f6c", emissive: "#4a3d2c" }),
    kelorTrunk: CT.mat("kp-kelor-trunk", { color: "#bfb09a", emissive: "#3a3228", map: kpWoodTex() }),
    kelorTrunkDark: CT.mat("kp-kelor-trunk-dark", { color: "#6f6252", emissive: "#2a251f" }),
    kelorStem: CT.mat("kp-kelor-stem", { color: "#465f42", emissive: "#2c3824" }),
    kelorLeaf: CT.mat("kp-kelor-leaf", { color: "#38543a", emissive: "#2a3a22" }),
    kelorLeafLight: CT.mat("kp-kelor-leaf-light", { color: "#4c6547", emissive: "#35452a" }),
    kelorPod: CT.mat("kp-kelor-pod", { color: "#4c6547", emissive: "#33402a" }),
    dryLeaf: CT.mat("kp-dry-leaf", { color: "#4a6344", emissive: "#2e3c26" }),
    dryLeafLight: CT.mat("kp-dry-leaf-light", { color: "#5f7355", emissive: "#3d4a30" }),
    tampah: CT.mat("kp-tampah-mat", { color: "#d6c6a4", emissive: "#4d3d28", map: kpWeaveTex() }),
    tampahRim: CT.mat("kp-tampah-rim", { color: "#8a7050", emissive: "#3a2f22" }),
    iron: CT.mat("kp-iron", { color: "#8d969c", emissive: "#343a40" }),
    ironDark: CT.mat("kp-iron-dark", { color: "#626a70", emissive: "#262a2e" }),
    metal: CT.mat("kp-metal", { color: "#c3cbd0", emissive: "#454e54" }),
    metalDark: CT.mat("kp-metal-dark", { color: "#626a70", emissive: "#262a2e" }),
    scissorHandle: CT.mat("kp-scissor-handle", { color: "#9c5a48", emissive: "#4a2c22" }),
    wood: CT.mat("kp-wood", { color: "#a08d76", emissive: "#3d3024", map: kpWoodTex() }),
    woodDark: CT.mat("kp-wood-dark", { color: "#5f5040", emissive: "#2e281f", map: kpWoodTex() }),
    bamboo: CT.mat("kp-bamboo", { color: "#a39468", emissive: "#4a4230" }),
    bambooGreen: CT.mat("kp-bamboo-green", { color: "#5a6d4c", emissive: "#35402c" }),
    wallDarto: CT.mat("kp-wall-darto", { color: "#ded2ba", emissive: "#5d5242" }),
    wallTet: CT.mat("kp-wall-tet", { color: "#a4b2b8", emissive: "#424e54" }),
    roof: CT.mat("kp-roof-mat", { color: "#a89484", emissive: "#4a3228", map: kpRoofTex() }),
    roofTet: CT.mat("kp-roof-tet", { color: "#7f6f62", emissive: "#2e2722", map: kpRoofTex() }),
    door: CT.mat("kp-door", { color: "#6d5138", emissive: "#2e241c" }),
    window: CT.mat("kp-window", { color: "#526a78", emissive: "#26343a" }),
    windowLit: CT.mat("kp-window-lit", { color: "#d3ba7c", emissive: "#6b5a34" }),
    frameWhite: CT.mat("kp-frame", { color: "#eee6d4", emissive: "#5d5548" }),
    sack: CT.mat("kp-sack-mat", { color: "#e9dfca", emissive: "#554a3a", map: kpSackTex() }),
    money: CT.mat("kp-money", "#5a6d4c"), moneyAlt: CT.mat("kp-money-alt", "#ae925e"),
    bowl: CT.mat("kp-bowl", { color: "#eceae4", emissive: "#5d5d58" }),
    bowlRim: CT.mat("kp-bowl-rim", { color: "#587482", emissive: "#2c3d44" }),
    broth: CT.mat("kp-broth", { color: "#d8c98f", emissive: "#554a34" }),
    carrot: CT.mat("kp-carrot", { color: "#b27648", emissive: "#4d3424" }),
    goatWhite: CT.mat("kp-goat-white", { color: "#ece7da", emissive: "#5d584e" }),
    goatCream: CT.mat("kp-goat-cream", { color: "#ddd0b2", emissive: "#554a3a" }),
    goatBrown: CT.mat("kp-goat-brown", { color: "#866044", emissive: "#33291f" }),
    goatHorn: CT.mat("kp-goat-horn", { color: "#6f6252", emissive: "#2a251f" }),
    goatNose: CT.mat("kp-goat-nose", { color: "#a98288", emissive: "#423036" }),
    bellGold: CT.mat("kp-bell", { color: "#ad8c52", emissive: "#4d3d28" }),
    chickenWhite: CT.mat("kp-chicken-w", { color: "#eee8d8", emissive: "#5d584e" }),
    chickenBrown: CT.mat("kp-chicken-b", { color: "#8a6548", emissive: "#3a2c22" }),
    combRed: CT.mat("kp-comb", { color: "#a04c42", emissive: "#472824" }),
    beakOrange: CT.mat("kp-beak", { color: "#b38152", emissive: "#4d3a28" }),
    cabbage: CT.mat("kp-cabbage", { color: "#4c6547", emissive: "#35452a" }),
    cabbageDark: CT.mat("kp-cabbage-dark", { color: "#526f4e", emissive: "#2c3828" }),
    chiliRed: CT.mat("kp-chili", { color: "#a04c42", emissive: "#472824" }),
    eye: CT.mat("kp-eye", "#101418"), white: CT.mat("kp-white", "#ffffff"),
    caping: CT.mat("kp-caping", "#b3a37e"),
    cloud: CT.mat("kp-cloud", { color: "#ffffff", emissive: "#77828a" }),
    sun: CT.mat("kp-sun", "#d3ba7c"),
    moon: CT.mat("kp-moon", { color: "#e9e4d2", emissive: "#5d594e" }),
    hill: CT.mat("kp-hill", { color: "#49654c", emissive: "#2e3d30" }),
    hillFar: CT.mat("kp-hill-far", { color: "#60765e", emissive: "#36473a" }),
    treeLeaf: CT.mat("kp-tree-leaf", { color: "#38543a", emissive: "#263528" }),
    treeLeafLight: CT.mat("kp-tree-leaf-light", { color: "#526f4e", emissive: "#2c3828" }),
    trunk: CT.mat("kp-trunk", { color: "#7f6f5a", emissive: "#2e281f", map: kpWoodTex() }),
    tear: new THREE.MeshLambertMaterial({ color: "#7d9aa6", emissive: "#3d4f58", transparent: true, opacity: 0.9 }),
    steam: new THREE.MeshLambertMaterial({ color: "#ffffff", emissive: "#77828a", transparent: true, opacity: 0.38 }),
    firefly: CT.mat("kp-firefly", { color: "#d0bf84", emissive: "#6b5a34" }),
    star: CT.mat("kp-star", "#ffffff"),
  };
  const b = CT.batch();
  // ---- TANAH, jalan, pekarangan, latar bukit/pohon ----
  const ground = new THREE.Mesh(new THREE.BoxGeometry(90, 0.5, 46), M.grass);
  ground.position.set(3, -0.27, -5); ground.receiveShadow = true; st.add(ground);
  const yardD = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.06, 10.2), M.yardDirt);
  yardD.position.set(-1.5, 0.005, -2.25); yardD.receiveShadow = true; st.add(yardD);
  const yardT = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.06, 10.2), M.grassDark);
  yardT.position.set(9.0, 0.005, -2.25); yardT.receiveShadow = true; st.add(yardT);
  const road = new THREE.Mesh(new THREE.BoxGeometry(56, 0.07, 1.9), M.path);
  road.position.set(3, 0.015, 4.55); road.receiveShadow = true; st.add(road);
  for (const [hx, hz, hs, hm] of [[-13, -18, 12, M.hillFar], [3, -20, 15, M.hill], [19, -18, 11, M.hillFar]] as [number, number, number, THREE.Material][])
    b.add(new THREE.SphereGeometry(1, 18, 12), hm, kpMat4(hx, -1.2, hz, hs, hs * 0.34, hs * 0.5));
  for (const [tx, tz, th] of [[-11, -10, 3.8], [-5, -11, 4.4], [5, -11, 4.0], [13, -10.5, 4.2], [18, -8, 3.6], [-14, -5, 3.4]] as [number, number, number][]) {
    b.add(new THREE.CylinderGeometry(0.16, 0.24, th * 0.55, 9), M.trunk, kpMat4(tx, th * 0.27, tz, 1, 1, 1));
    for (let i = 0; i < 5; i++) {
      const a = i * 1.35 + tx;
      b.add(new THREE.SphereGeometry(1, 12, 9), i % 2 ? M.treeLeafLight : M.treeLeaf,
        kpMat4(tx + Math.cos(a) * th * 0.22, th * (0.72 + (i % 2) * 0.16), tz + Math.sin(a) * th * 0.18,
          th * 0.34, th * 0.28, th * 0.30));
    }
  }
  // rumput pekarangan secukupnya (bukan massa hijau menutupi subjek)
  for (let i = 0; i < 46; i++) {
    const x = -5.8 + kpRand(i * 3) * 18.4, z = -6.6 + kpRand(i * 7) * 8.6;
    if (x > 3.4 && x < 4.8) continue;
    b.add(kpLeafletGeo(0.34), i % 2 ? M.grassDark : M.cabbageDark,
      kpEuler4(x, 0.10, z, 0.9, kpRand(i) * 3, 0.4, 1, 1, 1));
  }
  // ---- RUMAH (dinding, atap genteng dua slab + bubungan, pintu/jendela) ----
  const mkHouse = (cx: number, cz: number, wdt: number, dep: number, wallH: number,
    wallM: THREE.Material, roofM: THREE.Material) => {
    const g = new THREE.Group(); st.add(g);
    const walls = new THREE.Mesh(new THREE.BoxGeometry(wdt, wallH, dep), wallM);
    walls.position.set(cx, wallH / 2, cz); walls.castShadow = true; walls.receiveShadow = true; g.add(walls);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(wdt + 0.24, 0.30, dep + 0.24), M.soil);
    plinth.position.set(cx, 0.15, cz); g.add(plinth);
    for (const sgn of [-1, 1]) { // atap genteng miring, bubungan sejajar x
      const slab = new THREE.Mesh(new THREE.BoxGeometry(wdt + 0.9, 0.13, dep * 0.72), roofM);
      slab.position.set(cx, wallH + dep * 0.20, cz + sgn * dep * 0.27);
      slab.rotation.x = sgn * 0.62; slab.castShadow = true; g.add(slab);
    }
    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, wdt + 0.9, 10), roofM);
    ridge.rotation.z = Math.PI / 2; ridge.position.set(cx, wallH + dep * 0.42, cz); g.add(ridge);
    for (const sgn of [-1, 1]) { // segitiga gable ujung atap
      const shape = new THREE.Shape();
      shape.moveTo(-dep / 2, 0); shape.lineTo(dep / 2, 0); shape.lineTo(0, dep * 0.42); shape.closePath();
      const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.10, bevelEnabled: false }), wallM);
      gable.rotation.y = Math.PI / 2;
      gable.position.set(cx + sgn * (wdt / 2 - 0.05), wallH, cz);
      g.add(gable);
    }
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.86, 0.08), M.door);
    door.position.set(cx, 0.95, cz + dep / 2 + 0.03); g.add(door);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 9, 7), M.bellGold);
    knob.position.set(cx + 0.30, 0.98, cz + dep / 2 + 0.09); g.add(knob);
    for (const sgn of [-1, 1]) {
      const winF = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.02, 0.07), M.frameWhite);
      winF.position.set(cx + sgn * wdt * 0.30, 1.62, cz + dep / 2 + 0.03); g.add(winF);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.88, 0.09), M.window);
      win.position.set(cx + sgn * wdt * 0.30, 1.62, cz + dep / 2 + 0.04); g.add(win);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.88, 0.10), M.frameWhite);
      crossV.position.set(cx + sgn * wdt * 0.30, 1.62, cz + dep / 2 + 0.05); g.add(crossV);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.06, 0.10), M.frameWhite);
      crossH.position.set(cx + sgn * wdt * 0.30, 1.62, cz + dep / 2 + 0.05); g.add(crossH);
    }
    return g;
  };
  mkHouse(-1.6, -5.0, 5.8, 3.3, 2.65, M.wallDarto, M.roof);
  mkHouse(9.3, -5.1, 5.0, 3.1, 2.55, M.wallTet, M.roofTet);
  // jendela menyala malam (overlay, hanya panel malam)
  const litWin = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.88, 0.10), M.windowLit);
  litWin.position.set(7.8, 1.62, -3.50); st.add(litWin); KP.litWindow = litWin;
  // teras Darto: lantai, tiang, atap miring ringan (tidak menembus dinding)
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.14, 1.5), M.wood);
  terrace.position.set(-1.6, 0.07, -2.55); terrace.receiveShadow = true; st.add(terrace);
  for (const px of [-4.1, -1.6, 0.9]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 2.35, 9), M.woodDark);
    post.position.set(px, 1.18, -1.92); post.castShadow = true; st.add(post);
  }
  const terraceRoof = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.09, 1.85), M.roof);
  terraceRoof.position.set(-1.6, 2.48, -2.62); terraceRoof.rotation.x = 0.20;
  terraceRoof.castShadow = true; st.add(terraceRoof);
  // ---- PAGAR KELOR DARTO: tepat 20 pohon mengelilingi pekarangan ----
  // depan 6 (celah gerbang bambu di x~1.2), belakang 6, kiri 4, kanan 4.
  let treeSeed = 10;
  const fenceTree = (x: number, z: number, h: number, ls = 1) => {
    kpKelorTree(b, M, x, z, h, treeSeed, ls); treeSeed += 13;
  };
  fenceTree(-5.9, 2.5, 3.05); fenceTree(-4.15, 2.5, 3.30, 1.08); // hero petik/pangkas di -4.15
  fenceTree(-2.4, 2.5, 2.85); fenceTree(-0.65, 2.5, 3.10);
  fenceTree(2.55, 2.5, 2.95); fenceTree(1.95, 2.5, 2.70, 0.92);
  for (let i = 0; i < 6; i++) fenceTree(-5.9 + i * 1.72, -7.0, 2.9 + kpRand(i * 3) * 0.4);
  for (let i = 0; i < 4; i++) fenceTree(-5.9, -5.2 + i * 1.85, 2.85 + kpRand(i * 7) * 0.4);
  for (let i = 0; i < 4; i++) fenceTree(2.9, -5.2 + i * 1.85, 2.85 + kpRand(i * 11) * 0.4);
  // gerbang bambu kecil di celah pagar depan (x 0.35..1.55)
  for (const gx of [0.35, 1.55]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.35, 9), M.bamboo);
    post.position.set(gx, 0.68, 2.5); post.castShadow = true; st.add(post);
  }
  for (let i = 0; i < 5; i++) {
    const slat = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.12, 8), M.bambooGreen);
    slat.position.set(0.55 + i * 0.20, 0.62, 2.5); st.add(slat);
  }
  for (const gy of [0.32, 0.98]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.24, 8), M.bamboo);
    rail.rotation.z = Math.PI / 2; rail.position.set(0.95, gy, 2.54); st.add(rail);
  }
  // daun majemuk HERO close-up: menempel cabang hero menghadap jalan,
  // anak daun oval besar terbaca satu-satu (panel daun/petik/pangkas).
  const heroLeaf = new THREE.Group(); st.add(heroLeaf); KP.heroLeaf = heroLeaf;
  {
    const hb = CT.batch();
    kpBoxSeg(hb, M.kelorTrunk, [-4.15, 2.05, 2.5], [-4.35, 2.42, 3.02], 0.07, 0.07);
    kpCompoundLeaf(hb, M, [-4.35, 2.42, 3.02], Math.PI / 2 - 0.35, 0.30, 1.38, 901);
    kpCompoundLeaf(hb, M, [-4.30, 2.30, 2.95], Math.PI / 2 + 0.55, 0.18, 1.12, 902);
    // polong panjang menjuntai di samping daun hero
    kpBoxSeg(hb, M.kelorPod, [-3.85, 2.45, 3.05], [-3.80, 1.88, 3.10], 0.032, 0.032);
    hb.add(kpOvalGeo, M.kelorPod, kpMat4(-3.80, 1.86, 3.10, 0.024, 0.06, 0.024));
    hb.build(heroLeaf);
  }
  // ---- PAGAR BESI TETANGGA: jeruji abu-abu bertombak, rel atas/bawah ----
  const ironRun = (x0: number, z0: number, x1: number, z1: number) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.max(2, Math.round(len / 0.34));
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = kpLerp(x0, x1, u), z = kpLerp(z0, z1, u);
      const post = i % 6 === 0;
      b.add(new THREE.CylinderGeometry(post ? 0.055 : 0.030, post ? 0.060 : 0.033, post ? 1.92 : 1.72, 8),
        post ? M.ironDark : M.iron, kpMat4(x, (post ? 1.92 : 1.72) / 2, z, 1, 1, 1));
      b.add(new THREE.ConeGeometry(post ? 0.058 : 0.034, 0.13, 8), M.ironDark,
        kpMat4(x, (post ? 1.92 : 1.72) + 0.07, z, 1, 1, 1));
      if (post) b.add(kpOvalGeo, M.ironDark, kpMat4(x, 2.06, z, 0.06, 0.06, 0.06));
    }
    for (const ry of [0.38, 1.52])
      kpBoxSeg(b, M.ironDark, [x0, ry, z0], [x1, ry, z1], 0.055, 0.055);
  };
  // depan: dua ruas besi, celah x 7.1..8.7 ditutup kelor Tetangga
  ironRun(5.0, 2.5, 7.1, 2.5); ironRun(8.7, 2.5, 13.0, 2.5);
  ironRun(5.0, -7.0, 13.0, -7.0);
  ironRun(5.0, 2.5, 5.0, -7.0); ironRun(13.0, 2.5, 13.0, -7.0);
  // segmen kelor Tetangga penutup celah gerbang (dipangkas habis saat twist)
  const tetKelor = new THREE.Group(); st.add(tetKelor); KP.tetKelor = tetKelor;
  for (let i = 0; i < 3; i++) {
    const plant = kpKelorMesh(M, 2.15 + i * 0.16, 500 + i * 17, 0.82);
    plant.position.set(7.38 + i * 0.52, 0, 2.5);
    tetKelor.add(plant);
  }
  // tunggul kering sisa pangkas (muncul saat twist, pagar jadi bolong)
  const stumps = new THREE.Group(); st.add(stumps); KP.stumps = stumps;
  for (let i = 0; i < 3; i++) {
    const sx = 7.38 + i * 0.52;
    const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.10, 0.52 + i * 0.10, 10), M.kelorTrunkDark);
    stump.position.set(sx, 0.26 + i * 0.05, 2.5); stump.castShadow = true; stumps.add(stump);
    const cutTop = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.03, 10), M.wood);
    cutTop.position.set(sx, 0.53 + i * 0.10, 2.5); stumps.add(cutTop);
    const dryTwig = kpSegMesh(M.kelorTrunkDark, [sx, 0.45 + i * 0.10, 2.5], [sx + 0.22, 0.78 + i * 0.08, 2.62], 0.022);
    stumps.add(dryTwig);
  }
  // tumpukan potongan cabang kelor di tanah dekat tunggul
  const cutPile = new THREE.Group(); st.add(cutPile); KP.cutPile = cutPile;
  for (let i = 0; i < 5; i++) {
    const branch = kpKelorMesh(M, 1.15, 700 + i * 19, 0.62);
    branch.position.set(7.15 + i * 0.34, 0.16, 3.15 + (i % 2) * 0.22);
    branch.rotation.set(0, i * 0.8, 1.42 + (i % 3) * 0.10);
    cutPile.add(branch);
  }
  // bahan pagar lain (panel aturan): ikat bambu + papan kayu bersandar
  for (let i = 0; i < 5; i++) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 2.3, 9), i % 2 ? M.bamboo : M.bambooGreen);
    pole.position.set(6.72 + i * 0.11, 1.02, 3.05);
    pole.rotation.z = 0.30; pole.castShadow = true; st.add(pole);
    const node = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.014, 7, 12), M.bamboo);
    node.rotation.x = Math.PI / 2 - 0.30;
    node.position.set(6.72 + i * 0.11 - 0.30, 1.55, 3.05); st.add(node);
  }
  for (let i = 0; i < 3; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.30, 2.05, 0.05), M.wood);
    plank.position.set(10.85 + i * 0.34, 0.92, 3.02);
    plank.rotation.z = -0.26; plank.castShadow = true; st.add(plank);
  }
  // ---- BEDENG SAYUR TETANGGA (segar -> habis dimakan kambing) ----
  const freshVeg = new THREE.Group(); st.add(freshVeg); KP.freshVeg = freshVeg;
  const eatenVeg = new THREE.Group(); st.add(eatenVeg); KP.eatenVeg = eatenVeg;
  for (let bed = 0; bed < 3; bed++) {
    const bx = 6.6 + bed * 2.15, bz = 0.55;
    const soilBed = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.30, 2.5), M.soil);
    soilBed.position.set(bx, 0.15, bz); soilBed.receiveShadow = true; st.add(soilBed);
    const fb = CT.batch(), eb = CT.batch();
    for (let rI = 0; rI < 4; rI++) {
      for (let cI = 0; cI < 3; cI++) {
        const px = bx - 0.55 + cI * 0.55, pz = bz - 0.88 + rI * 0.58;
        if (bed === 1) { // cabai: semak kecil + buah merah
          kpBoxSeg(fb, M.kelorStem, [px, 0.30, pz], [px, 0.72, pz], 0.035, 0.035);
          fb.add(kpOvalGeo, M.cabbageDark, kpMat4(px, 0.86, pz, 0.27, 0.24, 0.27));
          for (let k = 0; k < 5; k++)
            fb.add(kpOvalGeo, M.chiliRed, kpMat4(px + (kpRand(k + rI) - 0.5) * 0.4,
              0.72 + kpRand(k * 3 + cI) * 0.3, pz + 0.20, 0.035, 0.09, 0.035));
        } else { // kubis/sawi: roset daun hijau
          fb.add(kpOvalGeo, M.cabbage, kpMat4(px, 0.48, pz, 0.26, 0.20, 0.26));
          for (let k = 0; k < 6; k++) {
            const a = k * 1.05 + rI;
            fb.add(kpLeafletGeo(0.34), k % 2 ? M.cabbageDark : M.cabbage,
              kpEuler4(px + Math.cos(a) * 0.20, 0.42, pz + Math.sin(a) * 0.20, 0.7, -a, 0.5, 1, 1, 1));
          }
        }
        // sisa dimakan: tunggul batang + daun sobek kecil
        kpBoxSeg(eb, M.kelorStem, [px, 0.30, pz], [px + 0.04, 0.46, pz], 0.030, 0.030);
        eb.add(kpLeafletGeo(0.16), M.cabbageDark, kpEuler4(px + 0.08, 0.44, pz, 1.1, rI, 0.6, 1, 1, 1));
      }
    }
    fb.build(freshVeg); eb.build(eatenVeg);
  }
  // ---- JEMURAN TAMPAH daun kering tetap hijau (teras + pekarangan) ----
  const mkTampahStand = (x: number, z: number, r: number, seed: number, hStand = 0.72) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); st.add(g);
    for (const [lx, lz] of [[-r * 0.7, -r * 0.7], [r * 0.7, -r * 0.7], [-r * 0.7, r * 0.7], [r * 0.7, r * 0.7]] as [number, number][]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, hStand, 8), M.woodDark);
      leg.position.set(lx, hStand / 2, lz); g.add(leg);
    }
    const frame = new THREE.Mesh(new THREE.BoxGeometry(r * 1.7, 0.06, r * 1.7), M.wood);
    frame.position.y = hStand; g.add(frame);
    const tray = kpTampah(M, r, seed, true);
    tray.position.y = hStand + 0.07; g.add(tray);
    return g;
  };
  mkTampahStand(-3.55, -2.45, 0.78, 41, 0.62);   // teras kiri
  mkTampahStand(0.35, -2.45, 0.66, 42, 0.62);    // teras kanan
  mkTampahStand(1.15, -0.55, 0.85, 43, 0.78);    // pekarangan (panel modal)
  // ---- MEJA SAYUR BENING di depan teras: mangkuk + tampah segar ----
  const soupTable = new THREE.Group(); soupTable.position.set(-0.75, 0, -1.35); st.add(soupTable);
  const stTop = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.09, 1.05), M.wood);
  stTop.position.y = 0.92; stTop.castShadow = true; soupTable.add(stTop);
  for (const [lx, lz] of [[-1.0, -0.4], [1.0, -0.4], [-1.0, 0.4], [1.0, 0.4]] as [number, number][]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.92, 0.09), M.woodDark);
    leg.position.set(lx, 0.46, lz); soupTable.add(leg);
  }
  { // mangkuk sayur bening: badan putih, bibir biru, kuah, daun kelor, wortel
    const bowlG = new THREE.Group(); bowlG.position.set(-0.38, 0.97, 0.05); soupTable.add(bowlG);
    const bowlBody = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.24, 0.34, 20), M.bowl);
    bowlBody.position.y = 0.17; bowlBody.castShadow = true; bowlG.add(bowlBody);
    const bowlFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.07, 18), M.bowlRim);
    bowlFoot.position.y = 0.035; bowlG.add(bowlFoot);
    const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.035, 9, 24), M.bowlRim);
    bowlRim.rotation.x = Math.PI / 2; bowlRim.position.y = 0.34; bowlG.add(bowlRim);
    const broth = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.035, 20), M.broth);
    broth.position.y = 0.325; bowlG.add(broth);
    const bb = CT.batch();
    for (let i = 0; i < 26; i++) { // anak daun kelor mengapung di kuah
      const a = kpRand(i * 3 + 60) * Math.PI * 2, rr = Math.sqrt(kpRand(i * 7 + 60)) * 0.34;
      bb.add(kpLeafletGeo(0.15), i % 3 ? M.kelorLeaf : M.kelorLeafLight,
        kpEuler4(Math.cos(a) * rr, 0.35, Math.sin(a) * rr, 0.15, kpRand(i) * 3, 0.1, 1, 1, 1));
    }
    for (let i = 0; i < 7; i++) // irisan wortel oranye
      bb.add(new THREE.CylinderGeometry(0.055, 0.055, 0.025, 11), M.carrot,
        kpMat4((kpRand(i * 11) - 0.5) * 0.55, 0.35, (kpRand(i * 13) - 0.5) * 0.55, 1, 1, 1));
    bb.build(bowlG);
    const ladle = kpSegMesh(M.woodDark, [0.30, 0.38, 0.10], [0.72, 0.72, 0.22], 0.026);
    bowlG.add(ladle);
    const ladleCup = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), M.wood);
    ladleCup.scale.set(1, 0.45, 1); ladleCup.position.set(0.28, 0.37, 0.10); bowlG.add(ladleCup);
  }
  const freshTray = kpTampah(M, 0.52, 44, false); // tampah daun segar di meja
  freshTray.position.set(0.62, 1.01, 0.02); soupTable.add(freshTray);
  KP.steam = [];
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.09 + i * 0.02, 10, 8), M.steam);
    puff.scale.set(0.8, 1.5, 0.8); puff.layers.set(CT.NOINK);
    puff.position.set(-1.13, 1.55 + i * 0.22, -1.30);
    st.add(puff); KP.steam.push(puff);
  }
  // ---- MEJA TIMBANG + karung daun kering + uang (payoff, tanpa papan) ----
  const scaleTable = new THREE.Group(); scaleTable.position.set(-2.05, 0, 0.95); st.add(scaleTable);
  const scTop = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.09, 0.95), M.wood);
  scTop.position.y = 0.92; scTop.castShadow = true; scaleTable.add(scTop);
  for (const [lx, lz] of [[-0.88, -0.36], [0.88, -0.36], [-0.88, 0.36], [0.88, 0.36]] as [number, number][]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.92, 0.09), M.woodDark);
    leg.position.set(lx, 0.46, lz); scaleTable.add(leg);
  }
  const scaleBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.10, 0.34), M.woodDark);
  scaleBase.position.set(-2.05, 1.02, 0.95); st.add(scaleBase);
  const scaleCol = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.80, 9), M.metal);
  scaleCol.position.set(-2.05, 1.46, 0.95); st.add(scaleCol);
  const beam = new THREE.Group(); beam.position.set(-2.05, 1.88, 0.95); st.add(beam); KP.beam = beam;
  beam.add(new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.05, 0.05), M.metal));
  const needle = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 8), M.combRed);
  needle.rotation.x = Math.PI; needle.position.y = -0.10; beam.add(needle);
  for (const sgn of [-1, 1]) {
    const panX = sgn * 0.70;
    for (const dz of [-0.16, 0.16])
      beam.add(kpSegMesh(M.metal, [panX, 0, 0], [panX, -0.42, dz], 0.010));
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.21, 0.08, 16), M.metal);
    pan.position.set(panX, -0.46, 0); beam.add(pan);
  }
  { // daun kering hijau di piring kiri + anak timbangan kanan
    const pb = CT.batch();
    for (let i = 0; i < 60; i++) {
      const a = kpRand(i * 3 + 80) * Math.PI * 2, rr = Math.sqrt(kpRand(i * 7 + 80)) * 0.20;
      pb.add(kpLeafletGeo(0.14), i % 3 ? M.dryLeaf : M.dryLeafLight,
        kpEuler4(-2.75 + Math.cos(a) * rr, 1.50 + (1 - rr * rr * 14) * 0.09, 0.95 + Math.sin(a) * rr,
          kpRand(i) * 0.8, kpRand(i * 3) * 3, 0.3, 1, 1, 1));
    }
    pb.build(st.scene);
  }
  for (let i = 0; i < 3; i++) {
    const wt = new THREE.Mesh(new THREE.CylinderGeometry(0.055 - i * 0.010, 0.07 - i * 0.010, 0.11, 10), M.metalDark);
    wt.position.set(-1.35 + (i % 2) * 0.13, 1.54 + Math.floor(i / 2) * 0.11, 0.95); st.add(wt);
  }
  const mkSack = (sx: number, sz: number, open: boolean) => {
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.42, 15, 12), M.sack);
    sack.scale.set(1, 1.16, 0.88); sack.position.set(sx, 0.45, sz); sack.castShadow = true; st.add(sack);
    if (open) {
      const rimS = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.07, 8, 16), M.sack);
      rimS.rotation.x = Math.PI / 2; rimS.position.set(sx, 0.90, sz); st.add(rimS);
      const sb = CT.batch();
      for (let i = 0; i < 70; i++) {
        const a = kpRand(i * 3 + 90) * Math.PI * 2, rr = Math.sqrt(kpRand(i * 7 + 90)) * 0.24;
        sb.add(kpLeafletGeo(0.14), i % 3 ? M.dryLeaf : M.dryLeafLight,
          kpEuler4(sx + Math.cos(a) * rr, 0.94 - rr * rr * 0.4, sz + Math.sin(a) * rr,
            kpRand(i) * 0.9, kpRand(i * 3) * 3, 0.3, 1, 1, 1));
      }
      sb.build(st.scene);
    } else {
      const tie = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.33, 11), M.sack);
      tie.position.set(sx, 1.04, sz); st.add(tie);
      const rope = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.028, 7, 14), M.woodDark);
      rope.rotation.x = Math.PI / 2; rope.position.set(sx, 0.92, sz); st.add(rope);
    }
  };
  mkSack(-3.55, 0.18, true); mkSack(2.15, -1.65, false);
  const money = new THREE.Group(); st.add(money); KP.money = money;
  for (let i = 0; i < 5; i++) {
    const bill = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.02, 0.26), i % 2 ? M.money : M.moneyAlt);
    bill.position.set((kpRand(i) - 0.5) * 0.05, i * 0.022, (kpRand(i * 3) - 0.5) * 0.04);
    bill.rotation.y = (kpRand(i * 7) - 0.5) * 0.35; money.add(bill);
  }
  // ---- BEDENG STEK: tanah, deretan stek bertunas (timelapse), ikat stek ----
  const stekBed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.26, 1.15), M.soil);
  stekBed.position.set(-4.35, 0.13, 0.55); stekBed.receiveShadow = true; st.add(stekBed);
  const sprouts = new THREE.Group(); st.add(sprouts); KP.sprouts = sprouts;
  for (let i = 0; i < 5; i++) {
    const sx = -5.35 + i * 0.50;
    const cutting = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.62, 10), M.kelorTrunk);
    cutting.position.set(sx, 0.52, 0.55); cutting.castShadow = true; sprouts.add(cutting);
    const cutTop = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.025, 10), M.wood);
    cutTop.position.set(sx, 0.84, 0.55); sprouts.add(cutTop);
    const sb = CT.batch();
    kpCompoundLeaf(sb, M, [sx, 0.78, 0.55], i * 1.25 + 0.4, 0.55, 0.52, 800 + i);
    kpCompoundLeaf(sb, M, [sx, 0.66, 0.55], i * 1.25 + 2.6, 0.42, 0.44, 820 + i);
    sb.build(sprouts);
  }
  const mkStekBundle = (x: number, z: number, lean: number) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.z = lean; st.add(g);
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9, rr = i === 0 ? 0 : 0.085;
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.05, 1.15, 10), M.kelorTrunk);
      stick.position.set(Math.cos(a) * rr, 0.58, Math.sin(a) * rr);
      stick.castShadow = true; g.add(stick);
      const topCut = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.025, 10), M.wood);
      topCut.position.set(Math.cos(a) * rr, 1.16, Math.sin(a) * rr); g.add(topCut);
    }
    const rope = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 8, 16), M.scissorHandle);
    rope.rotation.x = Math.PI / 2; rope.position.y = 0.42; g.add(rope);
    return g;
  };
  mkStekBundle(-5.72, 0.35, 0.16);       // samping bedeng stek
  mkStekBundle(-0.12, 0.88, -0.13);      // foreground panel modal
  const stekHeld = new THREE.Group(); st.add(stekHeld); KP.stekHeld = stekHeld;
  {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.058, 0.72, 10), M.kelorTrunk);
    stick.castShadow = true; stekHeld.add(stick);
    const topCut = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.03, 10), M.wood);
    topCut.position.y = 0.37; stekHeld.add(topCut);
  }
  // keranjang petik daun segar
  const basket = new THREE.Group(); st.add(basket); KP.basket = basket;
  {
    const bodyB = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.30, 0.44, 16), M.tampah);
    bodyB.position.y = 0.22; bodyB.castShadow = true; basket.add(bodyB);
    const rimB = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.04, 8, 20), M.tampahRim);
    rimB.rotation.x = Math.PI / 2; rimB.position.y = 0.44; basket.add(rimB);
    const handleB = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.028, 8, 18, Math.PI), M.tampahRim);
    handleB.position.y = 0.44; basket.add(handleB);
    const bb = CT.batch();
    for (let i = 0; i < 42; i++) {
      const a = kpRand(i * 3 + 110) * Math.PI * 2, rr = Math.sqrt(kpRand(i * 7 + 110)) * 0.30;
      bb.add(kpLeafletGeo(0.17), i % 3 ? M.kelorLeaf : M.kelorLeafLight,
        kpEuler4(Math.cos(a) * rr, 0.47 + kpRand(i) * 0.05, Math.sin(a) * rr,
          kpRand(i * 3) * 0.9, kpRand(i * 5) * 3, 0.3, 1, 1, 1));
    }
    bb.build(basket);
  }
  // gunting + potongan pucuk yang jatuh (panel pangkas, close-up titik potong)
  const scissors = kpScissors(M); st.add(scissors); KP.scissors = scissors;
  const cutPiece = new THREE.Group(); st.add(cutPiece); KP.cutPiece = cutPiece;
  {
    const cb = CT.batch();
    kpBoxSeg(cb, M.kelorTrunk, [0, 0, 0], [0.34, 0.16, 0.05], 0.045, 0.045);
    kpCompoundLeaf(cb, M, [0.34, 0.16, 0.05], 0.5, 0.45, 0.85, 950);
    kpCompoundLeaf(cb, M, [0.20, 0.10, 0.02], 2.4, 0.35, 0.70, 951);
    cb.build(cutPiece);
  }
  // kambing + ayam + kupu-kupu + burung (bumbu kehidupan)
  const goat = kpGoat(M); st.add(goat); KP.goat = goat;
  KP.chickens = [];
  for (let i = 0; i < 2; i++) {
    const hen = kpChicken(M, i === 0); st.add(hen); KP.chickens.push(hen);
  }
  KP.butterflies = [];
  for (let i = 0; i < 3; i++) {
    const bf = new THREE.Group(); st.add(bf); KP.butterflies.push(bf);
    const bfBody = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.028, 0.30, 7), M.eye);
    bfBody.rotation.z = Math.PI / 2; bf.add(bfBody);
    for (const sgn of [-1, 1]) {
      const wing = new THREE.Mesh(kpLeafletGeo(0.34),
        CT.mat(`kp-bfly-${i}`, i % 2 ? "#b38152" : "#a87a86"));
      wing.scale.set(1, 1.6, 1);
      wing.position.set(0, 0.02, sgn * 0.10);
      wing.rotation.y = sgn > 0 ? -0.9 : Math.PI + 0.9;
      bf.add(wing);
    }
  }
  KP.birds = [];
  for (let i = 0; i < 4; i++) {
    const bird = new THREE.Group();
    const bb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 9, 7), M.eye);
    bb.scale.set(1.5, 0.8, 0.8); bird.add(bb);
    for (const sgn of [-1, 1]) {
      const wing = new THREE.Mesh(kpLeafletGeo(0.48), M.eye);
      wing.scale.set(1, 1.4, 1);
      wing.rotation.y = sgn > 0 ? -0.4 : Math.PI + 0.4; wing.rotation.z = sgn * 0.35;
      bird.add(wing);
    }
    st.add(bird); KP.birds.push(bird);
  }
  const caping = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.22, 16), M.caping);
  st.add(caping); KP.caping = caping;
  KP.tears = [];
  for (let i = 0; i < 6; i++) {
    const tear = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 7), M.tear);
    tear.scale.set(0.8, 1.4, 0.8); tear.layers.set(CT.NOINK); st.add(tear); KP.tears.push(tear);
  }
  // matahari + awan siang; bulan + bintang + kunang-kunang malam
  const sun = new THREE.Group(); sun.position.set(-13, 8.8, -14); st.add(sun); KP.sun = sun;
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 12), M.sun));
  for (let i = 0; i < 8; i++) {
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.9, 6), M.sun);
    const a = i * Math.PI / 4;
    ray.position.set(Math.cos(a) * 1.32, Math.sin(a) * 1.32, 0);
    ray.rotation.z = a - Math.PI / 2; sun.add(ray);
  }
  for (const [cx, cy, cz] of [[-6, 9.8, -13], [6, 10.4, -14], [15, 9.4, -12]] as [number, number, number][]) {
    const cloud = new THREE.Group(); cloud.position.set(cx, cy, cz); st.add(cloud);
    for (const [dx, dy, r] of [[0, 0, 1.35], [-1.15, -0.2, 0.95], [1.2, -0.15, 1.05]] as [number, number, number][]) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), M.cloud);
      puff.scale.set(r, r * 0.5, r * 0.75); puff.position.set(dx, dy, 0); cloud.add(puff);
    }
  }
  const moon = new THREE.Group(); moon.position.set(6.6, 7.9, -12); st.add(moon); KP.moon = moon;
  const moonDisc = new THREE.Mesh(new THREE.SphereGeometry(0.85, 18, 14), M.moon);
  moonDisc.scale.set(1, 1, 0.35); moon.add(moonDisc);
  const moonShadow = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 12),
    CT.mat("kp-moon-shadow", { color: "#34495e", emissive: "#1d2c3a" }));
  moonShadow.scale.set(1, 1, 0.36); moonShadow.position.set(0.38, 0.18, 0.06); moon.add(moonShadow);
  KP.stars = [];
  for (let i = 0; i < 26; i++) {
    const star = new THREE.Mesh(new THREE.SphereGeometry(0.055 + kpRand(i) * 0.05, 7, 6), M.star);
    star.position.set(-16 + kpRand(i * 3) * 34, 6.4 + kpRand(i * 7) * 5.2, -14 - kpRand(i * 11) * 3);
    star.layers.set(CT.NOINK); st.add(star); KP.stars.push(star);
  }
  KP.fireflies = [];
  for (let i = 0; i < 10; i++) {
    const ff = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 7), M.firefly);
    ff.layers.set(CT.NOINK); st.add(ff); KP.fireflies.push(ff);
  }
  CT.build(b, st);
  return st;
};

// ---- KAMERA kata pemicu: pose tiba tepat di kata, slide 0,35 ----
const KP_POSES: [number, KpCamPose][] = [
  [0.00, { pos: [-2.2, 3.2, 10.8], tgt: [-2.2, 1.3, -0.5], fov: 46, roll: 0 }],        // 1 hook wide pagar kelor keliling rumah
  [1.94, { pos: [-4.35, 2.55, 6.1], tgt: [-4.35, 2.35, 3.0], fov: 42, roll: 0 }],      // slide CU daun "dimakan"
  [5.75, { pos: [8.9, 2.15, 8.8], tgt: [8.9, 1.0, 2.4], fov: 45, roll: 0 }],           // 2 aturan: besi + kambing di luar + bambu/kayu
  [7.45, { pos: [7.0, 1.85, 7.0], tgt: [6.9, 1.0, 2.9], fov: 43, roll: 0 }],           // slide ikat bambu "bambu"
  [11.65, { pos: [10.3, 2.15, 8.2], tgt: [10.3, 1.05, 2.4], fov: 44, roll: 0 }],        // 3a pagar besi bagus dulu
  [13.83, { pos: [3.9, 3.1, 11.6], tgt: [3.9, 1.15, 0.2], fov: 47, roll: 0 }],        // 3b perbandingan kelor vs besi
  [17.15, { pos: [-3.6, 2.25, 7.7], tgt: [-3.6, 1.3, 1.0], fov: 44, roll: 0 }],
  [21.01, { pos: [-3.55, 1.85, 1.3], tgt: [-3.55, 0.85, -2.45], fov: 43, roll: 0 }],      // slide tampah jemuran teras       // 4 Darto memetik, tampah teras di belakang
  [22.80, { pos: [-1.6, 2.5, 8.7], tgt: [-1.6, 1.35, 1.0], fov: 45, roll: 0 }],        // 5 reveal Darto merentang sepanjang pagar
  [29.07, { pos: [-4.05, 1.85, 5.0], tgt: [-4.10, 0.72, 0.55], fov: 43, roll: 0 }],    // 6 CU stek ditancapkan + deretan tunas
  [35.93, { pos: [-4.40, 2.55, 5.8], tgt: [-4.35, 2.30, 3.02], fov: 42, roll: 0 }],    // 7a CU daun majemuk
  [38.59, { pos: [-3.15, 2.80, 5.6], tgt: [-4.35, 2.30, 3.02], fov: 42, roll: 0 }],    // 7b orbit prop kecil
  [44.30, { pos: [-3.95, 2.15, 6.0], tgt: [-4.00, 1.85, 2.95], fov: 43, roll: 0 }],    // 8 CU gunting pangkas titik potong
  [50.50, { pos: [-0.75, 1.95, 2.15], tgt: [-0.75, 1.05, -1.35], fov: 44, roll: 0 }],  // 9 mangkuk sayur bening + tampah
  [54.10, { pos: [-3.55, 1.85, 1.15], tgt: [-3.55, 0.85, -2.45], fov: 43, roll: 0 }],  // slide tampah jemuran "dijemur"
  [56.62, { pos: [-2.05, 2.15, 7.3], tgt: [-2.05, 1.08, 0.95], fov: 44, roll: 0 }],     // 10 pembeli menimbang daun kering
  [62.07, { pos: [-1.5, 13.5, 11.5], tgt: [-1.5, 0, -2.3], fov: 46, roll: 0 }],         // 11a aerial pagar keliling pekarangan
  [68.58, { pos: [-2.05, 2.35, 7.6], tgt: [-2.05, 1.12, 0.95], fov: 44, roll: 0 }],    // 11b timbangan + uang di tangan
  [72.55, { pos: [0.20, 2.05, 6.4], tgt: [0.20, 1.0, 0.0], fov: 44, roll: 0 }],        // 12 ikat stek modal nol + jemur tampah
  [77.14, { pos: [7.9, 2.2, 8.1], tgt: [7.9, 1.05, 2.35], fov: 44, roll: 0 }],        // 13 twist Tetangga pangkas kelor habis
  [83.64, { pos: [8.30, 2.45, 8.7], tgt: [8.30, 0.9, 0.8], fov: 45, roll: 0 }],          // 14 malam kambing masuk pagar bolong
  [90.11, { pos: [4.6, 2.9, 10.6], tgt: [4.6, 1.15, 0.4], fov: 47, roll: 0 }],         // 15a pagi Tetangga menangis, Darto melambai
  [96.16, { pos: [-1.5, 13.5, 11.5], tgt: [-1.5, 0, -2.3], fov: 46, roll: 0 }],        // 15b aerial penutup bookend
];
const kpCamAt = (t: number): KpCamPose => {
  let cur = KP_POSES[0][1];
  for (let i = 1; i < KP_POSES.length; i++) {
    const [pt, pose] = KP_POSES[i];
    if (t >= pt) { cur = pose; continue; }
    if (t >= pt - 0.35) {
      const u = kpSmooth((t - (pt - 0.35)) / 0.35);
      return { pos: kpLerp3(cur.pos, pose.pos, u), tgt: kpLerp3(cur.tgt, pose.tgt, u),
        fov: kpLerp(cur.fov, pose.fov, u), roll: kpLerp(cur.roll, pose.roll, u) };
    }
    break;
  }
  return cur;
};

const kpFrame = (t: number) => {
  const st = KP.st!;
  const c = kpCamAt(t);
  st.look(c.pos, c.tgt, c.fov, c.roll);
  st.dof(0);
  const night = t >= KP_T.malam && t < KP_T.menangis;
  st.light(night ? "night" : "day");
  if (KP.sky) KP.sky.visible = !night; // malam: langit malam mesin, bukan dome siang
  if (KP.sun) KP.sun.visible = !night;
  if (KP.moon) KP.moon.visible = night;
  KP.stars?.forEach((s) => { s.visible = night; });
  if (KP.litWindow) KP.litWindow.visible = night;
  KP.fireflies?.forEach((ff, i) => {
    ff.visible = night;
    const a = t * (0.5 + i * 0.07) + i * 2.4;
    ff.position.set(8.5 + Math.cos(a) * (1.6 + (i % 3) * 0.7),
      0.9 + 0.45 * Math.sin(t * 1.7 + i * 2), 0.8 + Math.sin(a) * 1.3);
    const s = 0.7 + 0.6 * Math.abs(Math.sin(t * 2.6 + i * 1.9));
    ff.scale.setScalar(s);
  });
  if (KP.beam) KP.beam.rotation.z = t >= KP_T.pembeli && t < KP_T.modal
    ? 0.035 * Math.sin(t * 2.4) : 0.02;
  KP.steam?.forEach((puff, i) => {
    puff.visible = t >= KP_T.sayur && t < KP_T.pembeli;
    const u = ((t * 0.45 + i / 4) % 1);
    puff.position.set(-1.13 + 0.08 * Math.sin(t * 2 + i), 1.48 + u * 0.62, -1.30);
    puff.scale.set(0.7 + u * 0.6, 1.3 + u * 0.8, 0.7 + u * 0.6);
  });
  // segmen kelor Tetangga: utuh -> dipangkas menyusut -> tunggul + bolong
  if (KP.tetKelor) {
    const cutU = kpSmooth((t - KP_T.twist) / 4.2);
    KP.tetKelor.visible = t < KP_T.kelorHabis;
    KP.tetKelor.scale.set(1, 1 - cutU * 0.82, 1);
  }
  if (KP.stumps) KP.stumps.visible = t >= KP_T.twist + 3.8;
  if (KP.cutPile) { KP.cutPile.visible = t >= KP_T.twist + 1.0 && t < KP_T.malam; KP.cutPile.scale.setScalar(0.82); }
  if (KP.freshVeg) KP.freshVeg.visible = t < KP_T.menangis;
  if (KP.eatenVeg) KP.eatenVeg.visible = t >= KP_T.menangis;
  // tunas stek tumbuh timelapse sejak panel stek
  if (KP.sprouts) {
    KP.sprouts.visible = t >= KP_T.stek - 7;
    const u = 0.35 + 0.65 * kpSmooth((t - (KP_T.stek + 1.4)) / 4.4);
    KP.sprouts.scale.set(1, Math.min(1, u), 1);
  }
  if (KP.stekHeld) {
    KP.stekHeld.visible = t >= KP_T.stek && t < KP_T.daun;
    const push = kpSmooth((t - KP_T.stek) / 2.2);
    KP.stekHeld.position.set(-4.62, kpLerp(1.05, 0.72, push) + 0.02 * Math.sin(t * 5), 1.05);
    KP.stekHeld.rotation.z = 0.10 * Math.sin(t * 3.2);
  }
  if (KP.basket) {
    KP.basket.visible = t >= KP_T.petik && t < KP_T.reveal;
    KP.basket.position.set(-2.72, 0, 2.12);
  }
  // gunting: panel pangkas (Darto) dan panel twist (Tetangga)
  if (KP.scissors) {
    if (t >= KP_T.pangkas && t < KP_T.sayur) {
      KP.scissors.visible = true;
      KP.scissors.position.set(-3.92, 2.18 + 0.03 * Math.sin(t * 4), 3.18);
      KP.scissors.rotation.set(0, -0.5, 2.55); KP.scissors.scale.setScalar(0.85);
      const close = t >= KP_T.potong - 0.18 ? 0.04 : 0.30 + 0.16 * Math.sin(t * 7);
      KP.scissorBlades?.forEach((half, i) => { half.rotation.z = (i === 0 ? 1 : -1) * close; });
    } else if (t >= KP_T.twist && t < KP_T.malam) {
      KP.scissors.visible = true;
      KP.scissors.position.set(8.05, 1.55 + 0.10 * Math.sin(t * 8), 2.95);
      KP.scissors.rotation.set(0, -0.4, 2.2 + 0.25 * Math.sin(t * 8));
      const close = 0.10 + 0.22 * Math.abs(Math.sin(t * 8));
      KP.scissorBlades?.forEach((half, i) => { half.rotation.z = (i === 0 ? 1 : -1) * close; });
      KP.scissors.scale.setScalar(1.25);
    } else KP.scissors.visible = false;
    if (t < KP_T.twist) KP.scissors.scale.setScalar(1);
  }
  // potongan pucuk: menempel -> terpotong jatuh ke tanah -> diam di tanah
  if (KP.cutPiece) {
    KP.cutPiece.visible = t >= KP_T.pangkas && t < KP_T.sayur;
    if (t < KP_T.potong) {
      KP.cutPiece.position.set(-4.02, 2.22, 3.05);
      KP.cutPiece.rotation.set(0, 0, 0.12 * Math.sin(t * 3));
    } else {
      const u = kpClamp01((t - KP_T.potong) / 0.85);
      KP.cutPiece.position.set(-4.02 + u * 0.28, kpLerp(2.22, 0.10, u * u), 3.05 + u * 0.35);
      KP.cutPiece.rotation.set(u * 1.9, u * 0.8, u * 1.35);
    }
  }
  if (KP.money) {
    KP.money.visible = (t >= KP_T.pembeli + 4.6 && t < KP_T.modal);
    const mx = t < KP_T.payoff ? -1.15 : -2.72;
    KP.money.position.set(mx, 1.22 + 0.03 * Math.sin(t * 6), t < KP_T.payoff ? 1.80 : 1.85);
    KP.money.scale.setScalar(1.35);
    KP.money.rotation.set(-0.55, 0.25 * Math.sin(t * 2.2), 0);
  }
  KP.tears?.forEach((tear, i) => {
    tear.visible = t >= KP_T.menangis && t < KP_T.end - 0.8;
    const u = ((t * 1.4 + i / 6) % 1);
    tear.position.set(5.78 + (i % 2 ? 0.17 : -0.17), 1.95 - u * 0.55, 2.42);
  });
  // ---- KAMBING: luar pagar besi -> menunggu -> malam masuk bolong makan
  // sayur -> pagi mengunyah di samping Tetangga menangis ----
  if (KP.goat) {
    let gx = 30, gz = -20, gyaw = 0, headDown = 0, walking = 0;
    if (t >= KP_T.aturan && t < KP_T.eskalasi) { // di jalan, menoleh ke pagar besi
      gx = 9.65 + 0.20 * Math.sin(t * 0.9); gz = 3.85; gyaw = Math.PI + 0.35 * Math.sin(t * 1.7);
      headDown = 0.18 + 0.14 * Math.sin(t * 2.6);
    } else if (t >= KP_T.twist && t < KP_T.malam) { // menunggu di luar celah
      gx = 9.30; gz = 3.85; gyaw = Math.PI - 0.4; headDown = 0.25 + 0.18 * Math.sin(t * 3);
    } else if (t >= KP_T.malam && t < KP_T.menangis) { // menyelinap lewat bolong, makan sayur
      const u = kpSmooth((t - (KP_T.malam + 0.6)) / 2.8);
      gx = kpLerp(7.9, 8.38, u); gz = kpLerp(3.7, 1.15, u);
      gyaw = kpLerp(Math.PI, Math.PI * 1.28, u);
      walking = u > 0 && u < 1 ? 1 : 0;
      headDown = u >= 1 ? 0.85 + 0.16 * Math.sin(t * 4.6) : 0.25;
    } else if (t >= KP_T.menangis) { // pagi: mengunyah daun di bedeng gundul
      gx = 6.48; gz = 1.30; gyaw = Math.PI * 1.15; headDown = 0.55 + 0.20 * Math.sin(t * 4.2);
    }
    KP.goat.visible = gx < 20; KP.goat.scale.setScalar(0.92);
    KP.goat.position.set(gx, walking ? 0.045 * Math.abs(Math.sin(t * 9)) : 0, gz);
    KP.goat.rotation.y = gyaw;
    if (KP.goatHead) {
      KP.goatHead.rotation.z = -headDown * 0.85;
      KP.goatHead.rotation.y = 0.14 * Math.sin(t * 2.2);
    }
    KP.goatLegs?.forEach((leg, i) => {
      leg.rotation.z = walking ? 0.55 * Math.sin(t * 9 + (i % 2) * Math.PI + Math.floor(i / 2) * 0.6) : 0;
    });
    if (KP.goatTail) KP.goatTail.rotation.x = 0.5 * Math.sin(t * 7);
  }
  // bumbu kehidupan siang
  KP.butterflies?.forEach((bf, i) => {
    bf.visible = !night;
    const a = t * (0.42 + i * 0.13) + i * 2.2;
    bf.position.set(-2.7 + Math.cos(a) * (1.6 + i * 0.7), 2.55 + 0.30 * Math.sin(t * 2.6 + i), 0.4 + Math.sin(a) * 0.8);
    bf.rotation.y = -a;
    bf.children.forEach((wing, k) => { if (k > 0) wing.rotation.z = 0.55 * Math.sin(t * 14 + i); });
  });
  KP.chickens?.forEach((hen, i) => {
    hen.visible = !night;
    const a = t * 0.16 + i * 2.8;
    hen.position.set(-1.2 + Math.cos(a) * 2.1, 0, -0.3 + Math.sin(a) * 1.15);
    hen.rotation.y = -a + Math.PI / 2;
    hen.rotation.z = 0.16 * Math.max(0, Math.sin(t * 3.4 + i * 2)); // mematuk tanah
  });
  KP.birds?.forEach((bird, i) => {
    bird.visible = !night;
    const bx = -16 + ((t * 0.55 + i * 3.1) % 36);
    bird.position.set(bx, 7.6 + (i % 2) * 0.6 + 0.2 * Math.sin(t * 2 + i), -10.5 - i * 0.5);
    bird.rotation.y = Math.PI / 2;
  });
  const place = (id: number, who: typeof KP_DARTO, at: P3, o: KpFront = {}, hopY = 0) => {
    st.person({
      id, who, at: [at[0], at[1] + hopY, at[2]], scale: o.scale ?? 1,
      walk: o.walk,
      side: { mode: "march", phase: t * 2.3, expr: (o.expr ?? "neutral") as never, stride: 1 },
      front: {
        mode: (o.mode ?? "stand") as never, expr: (o.expr ?? "neutral") as never,
        wave: o.wave, tilt: o.tilt ?? 0, headTilt: o.headTilt ?? 0, look: o.look ?? 0, phase: o.phase ?? 0,
      },
    });
    if (id === 2 && KP.caping) {
      const sc = o.scale ?? 1;
      KP.caping.visible = at[0] < 20 && sc > 0.5;
      KP.caping.position.set(at[0], at[1] + hopY + 1.84 * sc, at[2]);
      KP.caping.rotation.z = 0.06 + 0.04 * Math.sin(t * 2.1) + (o.tilt ?? 0) * 0.012;
      KP.caping.scale.setScalar(sc);
    }
  };
  const hide: P3 = [30, -8, -20];
  // ---- DARTO caping baju hijau ----
  if (t < KP_T.aturan) // hook memetik daun pagar hero
    place(2, KP_DARTO, [-3.05, 0, 1.55], { expr: "grin", wave: kpSweep(t, 5.5, 0.82, 0.16), tilt: 3 * Math.sin(t * 3), headTilt: 6, look: -1 });
  else if (t < KP_T.eskalasi) place(2, KP_DARTO, hide, { scale: 0.01 });
  else if (t < KP_T.petik) // perbandingan: di sisi pagar kelor
    place(2, KP_DARTO, [2.42, 0, 1.60], { expr: "smile", wave: 0.90 + 0.05 * Math.sin(t * 5), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: 1 });
  else if (t < KP_T.reveal) // memetik tangkai, keranjang di kaki
    place(2, KP_DARTO, [-3.55, 0, 1.70], { expr: "smile", wave: kpSweep(t, 6.5, 0.80, 0.18), tilt: 4 * Math.sin(t * 3.4), headTilt: 7, look: -1 });
  else if (t < KP_T.stek) // reveal bangga merentang sepanjang pagar
    place(2, KP_DARTO, [-1.95, 0, 1.55], { expr: "grin", wave: 0.95 + 0.04 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 3), headTilt: 6, look: 0 },
      kpHop(t, KP_T.reveal + 2.6, KP_T.reveal + 3.3, 0.09));
  else if (t < KP_T.daun) // menancapkan stek di bedeng
    place(2, KP_DARTO, [-3.72, 0, 1.20], { expr: "smile", scale: 0.84, wave: kpSweep(t, 5, 0.72, 0.20), tilt: 8 + 2 * Math.sin(t * 3), headTilt: 10, look: -1 });
  else if (t < KP_T.pangkas) // di bawah daun hero, menunjuk anak daun
    place(2, KP_DARTO, [-3.45, 0, 2.10], { expr: "smile", wave: 0.90 + 0.05 * Math.sin(t * 5), tilt: 3 * Math.sin(t * 3), headTilt: 8, look: -1 });
  else if (t < KP_T.sayur) // memangkas pucuk close-up
    place(2, KP_DARTO, [-3.42, 0, 2.20], { expr: "smile", wave: kpSweep(t, 7, 0.84, 0.12), tilt: 4 * Math.sin(t * 3.4), headTilt: 8, look: -1 });
  else if (t < KP_T.pembeli) // di belakang meja sayur bening
    place(2, KP_DARTO, [-0.75, 0, -2.30], { expr: "grin", wave: kpSweep(t, 5.5, 0.78, 0.18), tilt: 3 * Math.sin(t * 3), headTilt: 6, look: 0 });
  else if (t < KP_T.payoff) // melayani pembeli di timbangan
    place(2, KP_DARTO, [-3.08, 0, 1.40], { expr: "smile", wave: kpSweep(t, 6, 0.76, 0.20), tilt: 3 * Math.sin(t * 3), headTilt: 6, look: 1 });
  else if (t < KP_T.modal) // payoff uang di tangan, pagar di belakang
    place(2, KP_DARTO, [-3.10, 0, 1.55], { expr: "grin", wave: kpSweep(t, 7, 0.74, 0.22), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: 1 },
      kpHop(t, KP_T.payoff + 3.4, KP_T.payoff + 4.1, 0.10));
  else if (t < KP_T.twist) // menjemur/membalik daun di tampah pekarangan
    place(2, KP_DARTO, [1.42, 0, -0.30], { expr: "smile", wave: kpSweep(t, 6.5, 0.74, 0.22), tilt: 5 + 2 * Math.sin(t * 3.4), headTilt: 8, look: -1 });
  else if (t < KP_T.menangis) place(2, KP_DARTO, hide, { scale: 0.01 });
  else // penutup melambai sambil memetik di pagarnya
    place(2, KP_DARTO, [3.12, 0, 1.70], { expr: "grin", wave: 0.95 + 0.05 * Math.sin(t * 6), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: 1 });
  // ---- AKU deadpan jaket hijau #15803d ----
  if (t < KP_T.aturan)
    place(1, KP_AKU, [-1.10, 0, 3.95], { expr: "neutral", wave: 0.58 + 0.14 * Math.sin(t * 3.4), headTilt: -5, look: -1 });
  else if (t < KP_T.eskalasi)
    place(1, KP_AKU, [7.60, 0, 4.05], { expr: "neutral", wave: 0.60 + 0.14 * Math.sin(t * 3.4), headTilt: -5, look: 1 });
  else if (t < KP_T.petik)
    place(1, KP_AKU, [3.90, 0, 3.95], { expr: "neutral", wave: 0.58 + 0.14 * Math.sin(t * 3.4), headTilt: -5, look: 1 });
  else if (t < KP_T.reveal)
    place(1, KP_AKU, [-4.55, 0, 1.95], { expr: "neutral", wave: 0.58 + 0.14 * Math.sin(t * 3.4), headTilt: -5, look: -1 });
  else if (t < KP_T.stek)
    place(1, KP_AKU, [-0.55, 0, 1.80], { expr: "neutral", wave: 0.60 + 0.14 * Math.sin(t * 3.4), headTilt: -5, look: -1 });
  else if (t >= KP_T.pembeli && t < KP_T.payoff)
    place(1, KP_AKU, hide, { scale: 0.01 });
  else if (t >= KP_T.modal && t < KP_T.twist)
    place(1, KP_AKU, [-0.58, 0, 1.65], { expr: "neutral", wave: 0.58 + 0.14 * Math.sin(t * 3.4), headTilt: -5, look: 1 });
  else if (t >= KP_T.menangis)
    place(1, KP_AKU, [4.55, 0, 3.95], { expr: "smile_closed", wave: 0.88 + 0.06 * Math.sin(t * 6), headTilt: -4, look: 1 });
  else place(1, KP_AKU, hide, { scale: 0.01 });
  // ---- TETANGGA oranye #a84a24 topi #7a2e22 ----
  if (t >= KP_T.aturan && t < KP_T.eskalasi) // bangga di balik pagar besinya
    place(3, KP_TETANGGA, [8.20, 0, 1.55], { expr: "grin", wave: 0.92 + 0.05 * Math.sin(t * 5), tilt: -4 + 3 * Math.sin(t * 4), headTilt: -6, look: -1 });
  else if (t >= KP_T.eskalasi && t < KP_T.petik) // perbandingan: di sisi pagar besi
    place(3, KP_TETANGGA, [5.45, 0, 1.55], { expr: "grin", wave: 0.92 + 0.05 * Math.sin(t * 5), tilt: -4 + 3 * Math.sin(t * 4), headTilt: -6, look: -1 });
  else if (t >= KP_T.twist && t < KP_T.malam) // memangkas kelornya sampai habis
    place(3, KP_TETANGGA, [8.50, 0, 1.75], { expr: "stern", scale: 0.92, wave: kpSweep(t, 8, 0.82, 0.16), tilt: 7 + 3 * Math.sin(t * 8), headTilt: 8, look: -1 });
  else if (t >= KP_T.menangis) // menangis tangan ke mata, pekarangan gundul
    place(3, KP_TETANGGA, [5.78, 0, 2.05], {
      expr: "shock", wave: 0.94 + 0.04 * Math.sin(t * 13),
      tilt: 5 * Math.sin(t * 9), headTilt: 8, look: 0 },
      kpHop(t, KP_T.menangis + 0.6, KP_T.menangis + 1.3, 0.09));
  else place(3, KP_TETANGGA, hide, { scale: 0.01 });
  // ---- PEMBELI daun kering ----
  if (t >= KP_T.pembeli && t < KP_T.payoff)
    place(4, KP_PEMBELI, [-1.02, 0, 1.40], { expr: "smile", wave: kpSweep(t, 6, 0.72, 0.22), tilt: 3 * Math.sin(t * 3), headTilt: 5, look: -1 });
  else place(4, KP_PEMBELI, hide, { scale: 0.01 });
};
CT.shots([
  { id: "hook" }, { id: "aturan" }, { id: "eskalasi" }, { id: "petik-jemur" },
  { id: "reveal" }, { id: "stek" }, { id: "daun-majemuk" }, { id: "pangkas" },
  { id: "sayur-jemur" }, { id: "pembeli" }, { id: "payoff" }, { id: "modal-nol" },
  { id: "twist-pangkas" }, { id: "kambing-malam" }, { id: "menangis-penutup" },
], kpInit, (t) => { kpFrame(t); });
CT.shots([
  { id: "kp-hook", fn(t: number) { void t; kpFrame(4.34); } },
  { id: "kp-daun", fn(t: number) { void t; kpFrame(46.34); } },
  { id: "kp-sayur", fn(t: number) { void t; kpFrame(60.34); } },
  { id: "kp-payoff", fn(t: number) { void t; kpFrame(74.34); } },
  { id: "kp-kambing", fn(t: number) { void t; kpFrame(95.34); } },
], kpInit, (t, u, shot) => shot.fn(t));
