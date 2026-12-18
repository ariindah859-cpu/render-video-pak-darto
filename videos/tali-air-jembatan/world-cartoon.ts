// Dunia TALI-AIR-JEMBATAN (STILL sebelum VO): jembatan sungai Dunia
// Kecamatan, GAYA VISUAL SEBELUMNYA (pengguna 18 Des 21:03 balik,
// gaya referensi dibatalkan): karakter revisi hijab benar, warna
// cerah dunia, crew standby luar frame, akting sesuai cerita,
// banjir jelas. Tanpa THREE.Points, dof=0.
// Still TALI PENGUKUR AIR — VERSI 3D BENERAN tampilan 2.5D gaya bebek
// (pengguna 18 Des 21:43 coba 3D): karakter geometri 3D bervolume
// shading standar bergradasi + bayangan, garis tepi tipis, dunia 3D
// cerah, hijab benar, pita terbaca, banjir jelas.
const INK = 0x2b2118;
const gradientMap = (() => {
  const data = new Uint8Array([128, 182, 230, 255]);
  const tex = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter; tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true; return tex;
})();
const matCache = new Map();
function toon(color) {
  const key = String(color); let m = matCache.get(key);
  if (!m) { m = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.68, metalness: 0.0, emissive: new THREE.Color(color), emissiveIntensity: 0.42 }); matCache.set(key, m); }
  return m;
}
const rnd = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function speckleTex(base, dots, n = 900) {
  return canvasTex(256, 256, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < n; i++) {
      g.fillStyle = dots[i % dots.length];
      g.globalAlpha = 0.12 + rnd(i * 3) * 0.25;
      g.beginPath(); g.ellipse(rnd(i) * 256, rnd(i + 99) * 256, 2 + rnd(i + 7) * 5, 1.5 + rnd(i + 13) * 3, rnd(i) * 3, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  });
}
function texMat(tex, rx = 4, ry = 4) {
  const t = tex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.82, metalness: 0.0, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.38 });
}
const grassTex = speckleTex('#579a40', ['#639f4c', '#6aa852', '#5f9c48']); // palet dunia, tidak lebih jenuh
const dirtTex = speckleTex('#d9bd8a', ['#c9a86e', '#ecd9ae', '#b98d55']);
const soilTex = speckleTex('#8a6a44', ['#7a5c38', '#a97e4e', '#6b4a2a']);
const woodTex = canvasTex(256, 256, (g) => {
  g.fillStyle = '#a9743f'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) {
    g.strokeStyle = `rgba(120,76,38,${0.25 + rnd(i) * 0.3})`; g.lineWidth = 1 + rnd(i + 5) * 3;
    const y = rnd(i + 21) * 256; g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(80, y + (rnd(i) - .5) * 16, 170, y + (rnd(i + 3) - .5) * 16, 256, y); g.stroke();
  }
});
// Genteng beralur seperti dunia kecamatan (scene3d.ts drawPattern "genteng"):
// tiap keping lengkung gradasi + garis tepi gelap + bayangan bawah baris,
// kontras cukup supaya alurnya terbaca, bukan bidang merah polos.
const roofTex = canvasTex(256, 256, (g) => {
  g.fillStyle = '#9c5638'; g.fillRect(0, 0, 256, 256); // genteng dunia #b85c3e, grade style menaikkan saturasi
  const rows = 6, cols = 5, rh = 256 / rows, cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    for (let c = -1; c < cols + 1; c++) {
      const x = c * cw + (r % 2 ? cw / 2 : 0), y = r * rh;
      const gr = g.createLinearGradient(x, y, x + cw, y);
      gr.addColorStop(0, '#8f5136'); gr.addColorStop(.42, '#a85f3f'); gr.addColorStop(1, '#7e4630');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x, y + rh);
      g.quadraticCurveTo(x + cw / 2, y - rh * 0.32, x + cw, y + rh); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(70,38,24,.45)'; g.lineWidth = 2.5; g.stroke();
    }
    g.fillStyle = 'rgba(70,38,24,.3)'; g.fillRect(0, (r + 1) * rh - 4, 256, 4);
  }
});
const wallTex = speckleTex('#fdf0d2', ['#f3e5c3', '#fff6da', '#ecd9ae'], 500);
// kulit batang kelapa: cincin RATA di tekstur (torus terbaca pasak)
const barkTex = canvasTex(256, 256, (g) => {
  g.fillStyle = '#a87c4e'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) {
    g.fillStyle = i % 2 ? 'rgba(138,100,60,.35)' : 'rgba(196,154,104,.35)';
    g.fillRect(rnd(i) * 256, rnd(i + 9) * 256, 3 + rnd(i + 3) * 9, 2 + rnd(i + 5) * 4);
  }
  for (let r = 0; r < 4; r++) {
    g.fillStyle = 'rgba(110,76,42,.85)'; g.fillRect(0, r * 64 + 30, 256, 7);
    g.fillStyle = 'rgba(220,180,130,.7)'; g.fillRect(0, r * 64 + 37, 256, 4);
  }
});

function M(geo, mat, x = 0, y = 0, z = 0, outline = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  if (outline) { const h = new THREE.Mesh(geo, inkMat); h.scale.setScalar(1 + (outline - 1) * 0.32); m.add(h); }
  return m;
}
const _geoCache = new Map(); // cache geometri daun/pohon berat (pelajaran bambu)
function _geo(key, make) { let g = _geoCache.get(key); if (!g) { g = make(); _geoCache.set(key, g); } return g; }
const box = (w, h, d, mat, x, y, z, o = 0) => M(_geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), mat, x, y, z, o);
const cyl = (rt, rb, h, mat, x, y, z, o = 0, seg = 16) => M(_geo(`c${rt},${rb},${h},${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg)), mat, x, y, z, o);
const sph = (r, mat, x, y, z, o = 0) => M(_geo(`s${r}`, () => new THREE.SphereGeometry(r, 14, 10)), mat, x, y, z, o);
const cone = (r, h, mat, x, y, z, o = 0) => M(_geo(`k${r},${h}`, () => new THREE.ConeGeometry(r, h, 12)), mat, x, y, z, o);

function leaf(x, y, z, s = 1, color = '#57aa40', ry = 0, tilt = 0.7) {
  const l = sph(0.32, toon(color), x, y, z, 1.06);
  l.scale.set(1.5 * s, 0.28 * s, 0.75 * s); l.rotation.set(tilt, ry, 0.25);
  return l;
}
function tree(x, z, s = 1, fruit = null) {
  s *= 1.55; // skala nyata mengimbangi rumah besar (koreksi 17 Des 01:43)
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const trunk = cyl(0.22 * s, 0.34 * s, 2.6 * s, toon('#8a6238'), 0, 1.3 * s, 0, 1.05);
  g.add(trunk);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2, r = (0.7 + rnd(i + x) * 0.9) * s;
    const c = sph((0.75 + rnd(i + 4) * 0.45) * s, toon(i % 3 ? '#68bc4c' : '#74bc54'),
      Math.cos(a) * r, (3.1 + rnd(i + 8) * 0.9) * s, Math.sin(a) * r, 1.04);
    c.scale.y = 0.82; g.add(c);
  }
  if (fruit) for (let i = 0; i < 10; i++) {
    const a = rnd(i + 31) * 6.28;
    g.add(sph(0.14 * s, toon(fruit), Math.cos(a) * 1.35 * s, (2.7 + rnd(i) * 0.9) * s, Math.sin(a) * 1.35 * s, 1.1));
  }
  return g;
}

// Bilah anak daun: lonjong meruncing, diarahkan grup (yaw menyebar V +
// droop menjuntai) supaya pelepah terbaca bulu bertingkat, bukan pagar.
function blade(len, wid, color) {
  const b = sph(0.5, toon(color), len / 2, 0, 0, 1.05);
  b.scale.set(len, wid, wid * 0.5);
  return b;
}
function frond(s, colorA, colorB, lift, opts = {}) {
  // pelepah sepanjang +X: tulang melengkung naik lalu menjuntai,
  // anak daun simetris meruncing renggang bercelah di dua sisi tulang
  const g = new THREE.Group(); g.rotation.z = lift;
  const pairs = opts.pairs || 6, len = (opts.len || 2.15) * s;
  for (let j = 0; j < pairs; j++) {
    const u = j / (pairs - 1);
    const px = (0.22 + u * 0.78) * len;
    const py = (Math.sin(u * 2.1) * 0.34 - u * u * 0.62) * s;
    if (j > 0) { // ruas tulang pelepah
      const pu = (j - 1) / (pairs - 1);
      const qx = (0.22 + pu * 0.78) * len, qy = (Math.sin(pu * 2.1) * 0.34 - pu * pu * 0.62) * s;
      const rib = cyl(0.028 * s, 0.04 * s, Math.hypot(px - qx, py - qy) + 0.06 * s,
        toon('#6d9a44'), (px + qx) / 2, (py + qy) / 2, 0, 0, 6);
      rib.rotation.z = Math.atan2(py - qy, px - qx) - Math.PI / 2; g.add(rib);
    }
    for (const side of [-1, 1]) {
      const eaten = opts.damaged && ((j + side + (opts.seed || 0)) % 3 === 0);
      if (opts.damaged && j === 3 && side > 0) continue; // celah bolong kipas
      const bl = (eaten ? 0.3 : 0.74 - u * 0.34) * s;
      const holder = new THREE.Group();
      holder.position.set(px, py, 0); holder.rotation.order = 'YZX';
      holder.rotation.y = -side * (0.72 - u * 0.18);
      holder.rotation.z = -0.3 - u * 0.65;
      holder.add(blade(bl, 0.13 * s, eaten ? '#a98a4a' : (j % 2 ? colorA : colorB)));
      g.add(holder);
    }
  }
  const tip = new THREE.Group(); // anak daun ujung searah tulang, menjuntai
  tip.position.set(len, (Math.sin(2.1) * 0.34 - 0.62) * s, 0);
  tip.rotation.z = -0.85; tip.add(blade(0.55 * s, 0.1 * s, colorA)); g.add(tip);
  return g;
}
function trunkRings(g, s, h, rTop, rBot, n, y0, dy, lean = 0) {
  // cincin batang RATA permukaan: torus tipis menempel kulit batang,
  // bukan pasak menonjol keluar
  for (let i = 0; i < n; i++) {
    const y = (y0 + i * dy) * s, r = (rBot + (rTop - rBot) * (y / (h * s))) * s;
    const ring = M(new THREE.TorusGeometry(r - 0.008 * s, 0.016 * s, 5, 18),
      toon('#8a643c'), -lean * y, y, 0);
    ring.rotation.x = Math.PI / 2; ring.castShadow = false; g.add(ring);
  }
}
function coconut(x, z, s = 1) { // acuan still 14: pelepah bulu bertingkat
  s *= 1.75; // skala nyata mengimbangi rumah besar (koreksi 17 Des 01:43)
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const trunk = cyl(0.16 * s, 0.26 * s, 4.6 * s, texMat(barkTex, 2, 3), 0, 2.3 * s, 0, 1.03);
  trunk.rotation.z = 0.05; g.add(trunk);
  const top = new THREE.Group(); top.position.set(-0.23 * s, 4.62 * s, 0); g.add(top);
  top.add(sph(0.3 * s, toon('#6d9a44'), 0, -0.05 * s, 0, 1.04)); // pangkal mahkota
  // 3 tingkat pelepah terpisah jelas: atas tegak, tengah mendatar,
  // bawah menjuntai ujung di bawah mahkota; 6 pelepah/tingkat renggang
  const tiers = [[0.88, 0.34], [0.32, 0.1], [-0.28, -0.16]];
  tiers.forEach(([lift, ty], tier) => {
    for (let i = 0; i < 6; i++) {
      const holder = new THREE.Group();
      holder.position.y = ty * s;
      holder.rotation.y = (i / 6 + tier * 0.19) * Math.PI * 2;
      holder.add(frond(s, tier % 2 ? '#4e9b3a' : '#57aa40', '#68bc4c', lift,
        { len: 1.42 - tier * 0.08 }));
      top.add(holder);
    }
  });
  for (let i = 0; i < 5; i++) { // buah menggantung di bawah mahkota
    const a = i / 5 * 6.28;
    top.add(sph(0.2 * s, toon('#7a9a3a'), Math.cos(a) * 0.32 * s, -0.38 * s, Math.sin(a) * 0.32 * s, 1.06));
  }
  return g;
}
function house(x, z, ry = 0, wall = '#fdf0d2') {
  // SKALA NYATA (koreksi pengguna 17 Des 01:43: rumah diperbesar sesuaikan
  // dunia nyata). Karakter 3,6 unit = ±1,7 m, jadi 1 unit = ±0,47 m.
  // Rumah kampung: lebar 13 unit (±6,1 m), dalam 9,5 (±4,5 m), dinding
  // 5,7 (±2,7 m), bubungan ±8,7 (±4,1 m = 2,4x tinggi karakter), pintu
  // 1,8x4,3 (±0,85x2,0 m), jendela 2,3x2,7 dengan ambang ±1 m dari lantai.
  // Rumah lama hanya lebar ±2,6 m/dinding ±1,4 m (rumah boneka).
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const W = 13, D = 9.5, wallH = 5.7, over = 0.95, roofH = 3.0, eaveY = wallH;
  // fondasi/plinth + badan dinding
  g.add(box(W + 0.5, 0.55, D + 0.5, toon('#9a938a'), 0, 0.27, 0, 1.01));
  g.add(box(W, wallH, D, texMat(wallTex, 4, 2), 0, wallH / 2, 0, 1.008));
  // ATAP PELANA UTUH seperti rumah dunia kecamatan (roofMesh "gable"):
  // prisma segitiga padat duduk di puncak dinding, lisplang kayu keliling
  // menutup sambungan atap-dinding, bubungan bulat, gable dinding di ujung.
  g.add(box(W + over * 2 + 0.15, 0.42, D + over * 2 + 0.15, texMat(woodTex, 5, 1), 0, eaveY - 0.14, 0, 1.006));
  const tri = new THREE.Shape();
  tri.moveTo(-D / 2 - over, 0); tri.lineTo(D / 2 + over, 0); tri.lineTo(0, roofH); tri.closePath();
  const prismGeo = new THREE.ExtrudeGeometry(tri, { depth: W + over * 2, bevelEnabled: false });
  prismGeo.translate(0, 0, -(W + over * 2) / 2);
  const prism = M(prismGeo, texMat(roofTex, 0.42, 0.42), 0, eaveY, 0, 1.004);
  prism.rotation.y = Math.PI / 2; g.add(prism);
  for (const side of [-1, 1]) {
    const gTri = new THREE.Shape();
    gTri.moveTo(-D / 2, 0); gTri.lineTo(D / 2, 0);
    gTri.lineTo(0, roofH * (D / 2) / (D / 2 + over)); gTri.closePath();
    const gGeo = new THREE.ExtrudeGeometry(gTri, { depth: 0.22, bevelEnabled: false });
    gGeo.translate(0, 0, -0.11);
    const gable = M(gGeo, texMat(wallTex, 0.35, 0.35), side * (W / 2 - 0.05), eaveY - 0.05, 0);
    gable.rotation.y = Math.PI / 2; g.add(gable);
    // jendela dinding samping
    g.add(box(0.14, 2.5, 2.2, toon('#aed8ee'), side * (W / 2 + 0.04), 3.55, 0, 1.02));
    g.add(box(0.16, 0.14, 2.3, toon('#7d5228'), side * (W / 2 + 0.05), 3.55, 0));
    g.add(box(0.16, 2.6, 0.14, toon('#7d5228'), side * (W / 2 + 0.05), 3.55, 0));
  }
  const ridge = cyl(0.4, 0.4, W + over * 2 + 0.15, texMat(roofTex, 7, 1), 0, eaveY + roofH + 0.03, 0, 1.02, 12);
  ridge.rotation.z = Math.PI / 2; g.add(ridge);
  // teras: lantai ±1,6 m, tiang kayu, atap miring menempel dinding
  const porchD = 3.4, porchZ = D / 2 + porchD / 2;
  g.add(box(W * 0.94, 0.4, porchD + 0.3, texMat(woodTex, 5, 1), 0, 0.2, porchZ, 1.006));
  for (const px of [-5.6, -1.9, 1.9, 5.6])
    g.add(cyl(0.17, 0.19, 4.9, toon('#8a6238'), px, 2.85, D / 2 + porchD - 0.25, 1.04));
  const porchRoof = box(W * 0.98, 0.24, porchD + 0.9, texMat(roofTex, 5, 1.4), 0, 5.62, porchZ + 0.15, 1.008);
  porchRoof.rotation.x = 0.21; g.add(porchRoof);
  g.add(box(W * 0.99, 0.36, 0.22, toon('#8a5a34'), 0, 5.18, D / 2 + porchD + 0.42, 1.02));
  // pintu ±0,85x2,0 m + kusen + gagang
  g.add(box(2.05, 4.55, 0.16, toon('#8a5a34'), -3.4, 2.55, D / 2 + 0.04, 1.015));
  g.add(box(1.8, 4.3, 0.14, toon('#7d5228'), -3.4, 2.45, D / 2 + 0.1, 1.02));
  g.add(box(1.35, 1.7, 0.06, toon('#6e4520'), -3.4, 3.45, D / 2 + 0.19));
  g.add(box(1.35, 1.5, 0.06, toon('#6e4520'), -3.4, 1.35, D / 2 + 0.19));
  g.add(sph(0.11, toon('#f2c14e'), -2.75, 2.45, D / 2 + 0.24));
  // jendela depan ±1,1x1,3 m, ambang ±1 m, kusen + palang
  for (const wx of [0.6, 4.2]) {
    g.add(box(2.55, 2.95, 0.16, toon('#8a5a34'), wx, 3.6, D / 2 + 0.04, 1.015));
    g.add(box(2.3, 2.7, 0.14, toon('#aed8ee'), wx, 3.6, D / 2 + 0.1, 1.02));
    g.add(box(2.3, 0.13, 0.08, toon('#7d5228'), wx, 3.6, D / 2 + 0.19));
    g.add(box(0.13, 2.7, 0.08, toon('#7d5228'), wx, 3.6, D / 2 + 0.19));
  }
  return g;
}
function labelTex(text, bg = '#fff8e6', fg = '#5d3a1a') {
  return canvasTex(512, 300, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#b85c3e'; g.lineWidth = 14; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let size = 118; g.font = `900 ${size}px system-ui, sans-serif`;
    while (g.measureText(text).width > w - 70 && size > 40) { size -= 8; g.font = `900 ${size}px system-ui, sans-serif`; }
    g.fillText(text, w / 2, h / 2 + 4);
  });
}
const SEEDS = { kacang: '#c98a5a', cabai: '#e8d9a8', kenikir: '#6e4a2a', bapak: '#d9b96a', campur: null, jagung: '#f2c14e' };
function bottle(label, seedKind = 'kacang', s = 1, fill = 0.62) {
  const g = new THREE.Group();
  const glass = new THREE.MeshStandardMaterial({ color: 0xd8f2fa, roughness: 0.15, transparent: true, opacity: 0.2 });
  const body = cyl(0.34, 0.37, 0.95, glass, 0, 0.475, 0, 0, 20);
  const shoulder = cyl(0.15, 0.34, 0.28, glass, 0, 1.09, 0, 0, 20);
  const neck = cyl(0.15, 0.15, 0.3, glass, 0, 1.36, 0, 1.06, 16);
  const cork = cyl(0.13, 0.15, 0.22, toon('#c49a68'), 0, 1.56, 0, 1.07, 12);
  g.add(body, shoulder, neck, cork);
  // benih terbaca satu-satu di dalam botol
  const colors = seedKind === 'campur' ? ['#c98a5a', '#e8d9a8', '#6e4a2a', '#f2c14e'] : [SEEDS[seedKind] || '#c98a5a'];
  const n = Math.round(46 * fill);
  for (let i = 0; i < n; i++) {
    const a = rnd(i * 3 + label.length) * 6.28, r = Math.sqrt(rnd(i + 40)) * 0.24;
    const sd = sph(0.075, toon(colors[i % colors.length]), Math.cos(a) * r, 0.09 + rnd(i + 80) * 1.18 * fill, Math.sin(a) * r);
    sd.scale.set(1, 0.72, 1.35); sd.rotation.y = a; g.add(sd);
  }
  if (label) {
    const lab = M(new THREE.PlaneGeometry(0.62, 0.37),
      new THREE.MeshBasicMaterial({ map: labelTex(label) }), 0, 0.5, 0.375);
    lab.castShadow = false; g.add(lab);
  }
  g.scale.setScalar(s);
  return g;
}
function shelf(x, y, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
  const wood = texMat(woodTex, 2, 1);
  for (const px of [-1.7, 1.7]) g.add(box(0.16, 2.5, 0.55, wood, px, 1.25, 0, 1.03));
  for (const py of [0.35, 1.35, 2.35]) g.add(box(3.7, 0.14, 0.62, wood, 0, py, 0, 1.02));
  const rows = [
    [['Mak Sari', 'kacang'], ['Bu Tini', 'cabai'], ['Pak Haji', 'kenikir']],
    [['Bapak', 'bapak'], ['Mak Sari', 'kacang'], ['Bu Tini', 'cabai']],
  ];
  rows.forEach((row, ri) => row.forEach(([lab, kind], ci) => {
    const b = bottle(lab, kind, lab === 'Bapak' ? 0.72 : 0.92);
    b.position.set(-1.15 + ci * 1.15, [0.42, 1.42][ri], 0.02);
    g.add(b);
  }));
  return g;
}
function kacangPlant(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * 6.28;
    const pole = cyl(0.045, 0.055, 3.4 * s, toon('#c9a86e'), Math.cos(a) * 0.42 * s, 1.7 * s, Math.sin(a) * 0.42 * s, 1.08);
    pole.rotation.z = Math.cos(a) * 0.24; pole.rotation.x = -Math.sin(a) * 0.24; g.add(pole);
  }
  for (let i = 0; i < 44; i++) {
    const a = rnd(i + x) * 6.28, h = (0.5 + rnd(i + 9) * 2.6) * s, r = (0.55 - h / (3.4 * s) * 0.3) * s;
    g.add(leaf(Math.cos(a) * r, h, Math.sin(a) * r, s * (0.8 + rnd(i) * 0.5), i % 3 ? '#57aa40' : '#63a848', a));
  }
  for (let i = 0; i < 9; i++) { // polong kacang panjang menjuntai
    const a = rnd(i + 60) * 6.28, h = (1.6 + rnd(i + 3) * 1.4) * s;
    const pod = cyl(0.035, 0.02, 0.85 * s, toon('#68bc4c'), Math.cos(a) * 0.5 * s, h - 0.42 * s, Math.sin(a) * 0.5 * s, 1.1, 8);
    pod.rotation.z = (rnd(i) - .5) * 0.25; g.add(pod);
  }
  return g;
}
function cabaiPlant(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(cyl(0.05, 0.07, 0.9 * s, toon('#6d9a44'), 0, 0.45 * s, 0, 1.08));
  for (let i = 0; i < 22; i++) {
    const a = rnd(i + z) * 6.28, r = (0.25 + rnd(i + 4) * 0.55) * s;
    g.add(leaf(Math.cos(a) * r, (0.8 + rnd(i + 7) * 0.85) * s, Math.sin(a) * r, s * 0.85, i % 3 ? '#4e9b3a' : '#57aa40', a));
  }
  for (let i = 0; i < 11; i++) {
    const a = rnd(i + 44) * 6.28;
    const ch = cone(0.07 * s, 0.34 * s, toon(i % 4 ? '#d92b20' : '#f2a03d'),
      Math.cos(a) * 0.62 * s, (0.85 + rnd(i + 2) * 0.7) * s, Math.sin(a) * 0.62 * s, 1.1);
    ch.rotation.x = Math.PI + (rnd(i) - .5) * 0.7; ch.rotation.z = (rnd(i + 6) - .5) * 0.7; g.add(ch);
  }
  return g;
}
function kenikir(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  for (let i = 0; i < 7; i++) {
    const a = rnd(i + x * 2) * 6.28, h = (0.9 + rnd(i + 5) * 0.6) * s;
    const stem = cyl(0.025, 0.035, h, toon('#5d9440'), Math.cos(a) * 0.22 * s, h / 2, Math.sin(a) * 0.22 * s, 0, 6);
    stem.rotation.z = Math.cos(a) * 0.3; stem.rotation.x = -Math.sin(a) * 0.3; g.add(stem);
    const fx = Math.cos(a) * 0.42 * s, fz = Math.sin(a) * 0.42 * s;
    for (let p = 0; p < 8; p++) {
      const pa = p / 8 * 6.28;
      const petal = sph(0.11 * s, toon(p % 2 ? '#f59e0b' : '#fbbf24'), fx + Math.cos(pa) * 0.15 * s, h, fz + Math.sin(pa) * 0.15 * s, 1.08);
      petal.scale.set(1.25, 0.32, 0.8); petal.rotation.y = -pa; g.add(petal);
    }
    g.add(sph(0.09 * s, toon('#b45309'), fx, h + 0.03 * s, fz, 1.1));
    g.add(leaf(Math.cos(a) * 0.3 * s, h * 0.45, Math.sin(a) * 0.3 * s, s * 0.6, '#63a848', a));
  }
  return g;
}
function bedengan(x, z, w = 4.4, ry = 0, sprouts = true) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const bed = box(w, 0.42, 1.5, texMat(soilTex, 3, 1), 0, 0.21, 0, 1.015); g.add(bed);
  if (sprouts) for (let i = 0; i < Math.floor(w * 2.2); i++) {
    const px = -w / 2 + 0.35 + i * 0.45;
    for (const pz of [-0.38, 0.38]) {
      g.add(cyl(0.025, 0.035, 0.34, toon('#5d9440'), px, 0.58, pz, 0, 6));
      g.add(leaf(px - 0.12, 0.78, pz, 0.5, '#74bc54', rnd(i) * 3));
      g.add(leaf(px + 0.12, 0.82, pz, 0.5, '#68bc4c', rnd(i + 9) * 3));
    }
  }
  return g;
}
function fence(x, z, len = 6, ry = 0, broken = false) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const n = Math.floor(len / 0.55);
  for (let i = 0; i < n; i++) {
    const h = 1.05 + rnd(i + x) * 0.15;
    const p = cyl(0.05, 0.06, h, toon('#c49a68'), -len / 2 + i * 0.55, h / 2, 0, 1.07, 8);
    if (broken && i > n * 0.45) { p.rotation.z = 0.55 + rnd(i) * 0.5; p.position.y = h * 0.32; }
    g.add(p);
  }
  for (const ry2 of [0.35, 0.8]) {
    const rail = cyl(0.035, 0.035, len, toon('#a87c4e'), 0, ry2, 0.07, 0, 8);
    rail.rotation.z = Math.PI / 2; if (broken) rail.rotation.y = 0.18;
    g.add(rail);
  }
  return g;
}
function pot(x, y, z, s = 1, plant = true) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  g.add(cyl(0.42, 0.3, 0.62, toon('#b85c3e'), 0, 0.31, 0, 1.05, 16));
  g.add(cyl(0.46, 0.46, 0.12, toon('#a9502f'), 0, 0.62, 0, 1.05, 16));
  g.add(cyl(0.4, 0.4, 0.06, texMat(soilTex, 1, 1), 0, 0.68, 0, 0, 16));
  if (plant) for (let i = 0; i < 8; i++) {
    const a = rnd(i + x) * 6.28;
    g.add(leaf(Math.cos(a) * 0.22, 0.95 + rnd(i) * 0.3, Math.sin(a) * 0.22, 0.75, '#68bc4c', a));
  }
  g.scale.setScalar(s); return g;
}
// ---------- AKTING SESUAI CERITA (pengguna 17 Des 21:37: gerakan harus
// sesuai, bukan asal gerak gak jelas) ----------
// Tiap gerakan punya alasan narasi: memanggul masuk, tamu berbalik
// terkejut, Tetangga menunjuk mengejek, Darto menyerahkan bibit,
// pengantin menanam, menunjuk jantung pisang, memikul tandan,
// tertawa menerima, Tetangga menanam anakan. Pose-to-pose cepat tegas,
// tahan di ujung, mulut tertutup, prop ikut tangan. Crew z>=20 tidak
// didaftarkan (standby luar frame).
let ACTORS = [];
let FX = [];
function holdProp(actor, prop) {
  actor._prop = prop;
  actor._propBase = { x: prop.position.x, y: prop.position.y, z: prop.position.z,
    rx: prop.rotation.x, ry: prop.rotation.y, rz: prop.rotation.z };
}
const _clamp01 = (v) => Math.max(0, Math.min(1, v));
const _smooth = (v) => { const u = _clamp01(v); return u * u * (3 - 2 * u); };
const _snap = (lt, period, phase = 0) => Math.tanh(2.4 * Math.sin((lt / period + phase) * Math.PI * 2));
const _pulse = (lt, start, dur) => _smooth((lt - start) / 0.12) * (1 - _smooth((lt - start - dur) / 0.18));
const _enter = (lt, start, dur) => _smooth((lt - start) / dur);
let ltGlobal = 0;
function _act(c, d = {}) {
  if (!c || !c._base) return;
  const b = c._base, dx = d.dx || 0, dz = d.dz || 0;
  c.group.position.set(b.x + dx, (b.y || 0) + (d.lift || 0), b.z + dz);
  c.group.rotation.y = b.heading + (d.turn || 0);
  const walk = d.walk || 0, swing = walk ? Math.sin(d.walkPhase || 0) * 0.7 : 0;
  c.legL.rotation.x = b.legL - swing + (d.legL || 0);
  c.legR.rotation.x = b.legR + swing + (d.legR || 0);
  c.armL.rotation.x = b.armL[0] + (d.armLx || 0) + swing * 0.5;
  c.armL.rotation.z = b.armL[1] + (d.armLz || 0);
  c.armR.rotation.x = b.armR[0] + (d.armRx || 0) - swing * 0.5;
  c.armR.rotation.z = b.armR[1] + (d.armRz || 0);
  c.head.rotation.x = b.head[0] + (d.headX || 0);
  c.head.rotation.y = b.head[1] + (d.headY || 0);
  c.head.rotation.z = b.head[2] + (d.headZ || 0);
  c.body.rotation.x = b.lean + (d.lean || 0);
  c.body.rotation.z = d.bodyZ || 0;
  c.body.position.y = b.bodyY + (d.bodyY || 0) + (walk ? Math.abs(Math.sin(d.walkPhase || 0)) * 0.09 : 0);
  if (c._prop && c._propBase) {
    const pb = c._propBase;
    c._prop.position.set(pb.x + dx + (d.propDx || 0), pb.y + (d.lift || 0) + (d.propDy || 0), pb.z + dz + (d.propDz || 0));
    c._prop.rotation.set(pb.rx, pb.ry + (d.propSpin || 0), pb.rz + (d.propTilt || 0));
  }
}
function tears(char, H = 3.6) {
  const g = new THREE.Group();
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    const d = cone(0.055, 0.2, toon('#4db6e2'), side * H * 0.062, H * 0.795 - i * 0.24, H * 0.145, 1.08);
    d.rotation.x = Math.PI; g.add(d);
  }
  char.group.add(g); return g;
}
function butterfly(x, y, z, color = '#f59e0b') {
  const g = new THREE.Group(); g.position.set(x, y, z);
  for (const side of [-1, 1]) {
    const w = sph(0.17, toon(color), side * 0.16, 0, 0, 1.07);
    w.scale.set(1.25, 0.16, 0.85); w.rotation.z = side * 0.55; g.add(w);
  }
  g.add(cyl(0.035, 0.035, 0.34, toon('#3a2a1a'), 0, 0, 0, 0, 8)).children;
  g.children[g.children.length - 1].rotation.x = Math.PI / 2;
  FX.push({ obj: g, x, y, z, seed: x * 1.7 + z });
  return g;
}
function cloud(x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  for (let i = 0; i < 5; i++) {
    const c = sph((0.7 + rnd(i + x) * 0.6) * s, new THREE.MeshBasicMaterial({ color: 0xffffff }),
      (i - 2) * 0.85 * s, rnd(i) * 0.3 * s, 0);
    c.scale.y = 0.55; c.castShadow = false; g.add(c);
  }
  return g;
}
const AKU = { skin: '#e0aa72', shirt: '#15803d', pants: '#1e3a5f', hat: 'none', hatColor: '#26221f', trim: '#ffffff' }; // jaket hijau tua + kaos putih
const DARTO = { skin: '#b87a4e', shirt: '#4c9a3f', pants: '#7a4a26', hat: 'caping', hatColor: '#e0bd6e', trim: '#f2b33d' }; // kemeja hijau muda + sabuk kuning, beda dari Aku
const TETANGGA = { skin: '#c98a5a', shirt: '#a84a24', pants: '#263238', hat: 'cap', hatColor: '#7a2e22', trim: '#fde68a' };
function person(style, x, z, heading = 0, pose = {}, s = 1) {
  const c = new Character3D(style, 3.6, { heading });
  c.group.position.set(x, 0, z); c.group.scale.setScalar(s);
  c.pose({ armL: [-0.12, -0.18], armR: [-0.12, 0.18], ...pose });
  if (z < 20) { // pemeran cerita; crew z>=20 standby luar frame
    c._base = { x, z, y: 0, heading,
      armL: [c.armL.rotation.x, c.armL.rotation.z], armR: [c.armR.rotation.x, c.armR.rotation.z],
      legL: c.legL.rotation.x, legR: c.legR.rotation.x,
      head: [c.head.rotation.x, c.head.rotation.y, c.head.rotation.z],
      lean: c.body.rotation.x, bodyY: c.body.position.y };
    ACTORS.push(c);
  }
  return c;
}
// ---------- LATAR BELAKANG SET DUNIA (koreksi pengguna 17 Des 02:56) ----------
// Bagian belakang tidak boleh kosong: pepohonan/hutan berlapis, siluet
// rumah warga, bukit/gunung, dan awan mengisi horizon + langit di SEMUA
// panel. Lapisan dari belakang: gunung -> hutan jauh -> rumah warga ->
// hutan tengah -> pohon sisi. Warna palet dunia kecamatan, lapisan jauh
// sedikit lebih biru/pucat untuk kedalaman, tetap cerah bukan gelap/neon.
// Semua di belakang set (z <= -14,5), tidak menembus rumah/subjek/crew,
// bayangan dimatikan agar tidak mengotori subjek.
function bgTree(x, z, s, tone) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const trunk = cyl(0.2 * s, 0.34 * s, 4.4 * s, toon('#7d5a36'), 0, 2.2 * s, 0, 0, 10);
  g.add(trunk);
  for (const side of [-1, 1]) {
    const branch = cyl(0.08 * s, 0.13 * s, 1.35 * s, toon('#7d5a36'), side * 0.55 * s, 4.75 * s, 0, 0, 8);
    branch.rotation.z = side * 0.55; g.add(branch);
  }
  const contact = sph(1.05 * s, new THREE.MeshBasicMaterial({ color: 0x2f5d33, transparent: true, opacity: 0.32 }), 0, 0.04, 0);
  contact.scale.set(1.35, 0.05, 0.72); g.add(contact); // batang menempel tanah, tidak melayang
  const tones = [tone, '#4e8f4a', '#579a4c', '#478547'];
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2 + rnd(i + x) * 0.5;
    const r = (i === 6 ? 0 : 0.82 + rnd(i + 3) * 0.4) * s;
    const c = sph((1.02 + rnd(i + 7) * 0.4) * s, toon(tones[i % tones.length]),
      Math.cos(a) * r, (5.6 + rnd(i + 11) * 1.5 + (i === 6 ? 1.15 : 0)) * s, Math.sin(a) * r * 0.55, 0);
    c.scale.y = 0.86; g.add(c);
  }
  return g;
}
function bgCoconut(x, z, s) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const trunk = cyl(0.17 * s, 0.28 * s, 7.6 * s, texMat(barkTex, 2, 4), 0, 3.8 * s, 0, 0, 10);
  trunk.rotation.z = 0.04; g.add(trunk);
  const top = new THREE.Group(); top.position.set(-0.3 * s, 7.65 * s, 0); g.add(top);
  [[0.82, 0.28], [0.28, 0.06], [-0.3, -0.18]].forEach(([lift, ty], tier) => {
    for (let i = 0; i < 5; i++) {
      const holder = new THREE.Group(); holder.position.y = ty * s;
      holder.rotation.y = (i / 5 + tier * 0.22) * Math.PI * 2;
      holder.add(frond(1.55 * s, '#4e9b4a', '#579a4c', lift, { pairs: 5, len: 1.35 }));
      top.add(holder);
    }
  });
  for (let i = 0; i < 4; i++)
    top.add(sph(0.24 * s, toon('#7a9a3a'), Math.cos(i * 1.7) * 0.34 * s, -0.4 * s, Math.sin(i * 1.7) * 0.3 * s));
  return g;
}
function bgHouse(x, z, s, ry, wall, roof) {
  // Siluet rumah warga: badan + atap pelana prisma padat + jendela/pintu,
  // kedalaman dangkal supaya tidak menembus lapisan pohon di depannya.
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const W = 9.6 * s, D = 4.2 * s, wallH = 4.9 * s, roofH = 2.7 * s, over = 0.8 * s;
  g.add(box(W, wallH, D, texMat(wallTex, 3, 2), 0, wallH / 2, 0));
  g.add(box(W + over * 1.6, 0.32 * s, D + over * 1.6, toon('#8a5a34'), 0, wallH - 0.1 * s, 0)); // lisplang
  const tri = new THREE.Shape();
  tri.moveTo(-D / 2 - over, 0); tri.lineTo(D / 2 + over, 0); tri.lineTo(0, roofH); tri.closePath();
  const prismGeo = new THREE.ExtrudeGeometry(tri, { depth: W + over * 2, bevelEnabled: false });
  prismGeo.translate(0, 0, -(W + over * 2) / 2);
  const prism = M(prismGeo, texMat(roofTex, 0.5, 0.5), 0, wallH, 0);
  prism.rotation.y = Math.PI / 2; g.add(prism);
  const ridge = cyl(0.3 * s, 0.3 * s, W + over * 2, toon(roof), 0, wallH + roofH, 0, 0, 10);
  ridge.rotation.z = Math.PI / 2; g.add(ridge);
  g.add(box(1.5 * s, 3.1 * s, 0.14, toon('#6e4520'), -2.4 * s, 1.55 * s, D / 2 + 0.05));
  for (const wx of [0.7, 3.1]) {
    g.add(box(1.7 * s, 1.9 * s, 0.14, toon('#8fc6dd'), wx * s, 3.15 * s, D / 2 + 0.05));
    g.add(box(1.7 * s, 0.12 * s, 0.16, toon('#7d5228'), wx * s, 3.15 * s, D / 2 + 0.06));
    g.add(box(0.12 * s, 1.9 * s, 0.16, toon('#7d5228'), wx * s, 3.15 * s, D / 2 + 0.06));
  }
  return g;
}
function backdrop(scene) {
  const g = new THREE.Group();
  // gunung/bukit jauh di sudut-sudut frame + punggungan hijau di tengah
  for (const [mx, mz, mr, mh, col] of [
    [-13, -38, 15, 19, '#6d9c7d'], [13.5, -39, 16, 20, '#639172'],
    [-3, -44, 18, 16, '#7cab84'], [6, -45, 19, 15, '#84b08a'],
  ]) {
    const mtn = cone(mr, mh, toon(col), mx, mh / 2 - 0.4, mz);
    mtn.scale.z = 0.42; g.add(mtn);
  }
  for (let i = 0; i < 7; i++) { // bukit landai menutup garis horizon datar
    const hill = sph(6.5 + rnd(i * 3) * 2.5, toon(i % 2 ? '#4e8f4a' : '#579a4c'),
      -15 + i * 5, -1.6, -29.5 - rnd(i + 5) * 2);
    hill.scale.set(1.25, 0.52, 0.55); g.add(hill);
  }
  // hutan jauh (z=-27), lebih tinggi, mengintip di atas atap rumah set
  const farTones = ['#437f45', '#4e8f4a', '#3f7a42'];
  for (let i = 0; i < 7; i++)
    g.add(bgTree(-12.6 + i * 4.2, -27.5 - (i % 2) * 1.6, 1.22 + rnd(i * 7) * 0.26, farTones[i % 3]));
  g.add(bgCoconut(-6.4, -26.2, 1.28), bgCoconut(6.9, -26.6, 1.38));
  // siluet rumah warga (z=-22,5) di antara hutan jauh dan hutan tengah
  g.add(bgHouse(-9.4, -23.8, 0.86, 0.32, '#f3e5c3', '#a9502f'));
  g.add(bgHouse(0.2, -24.6, 0.92, -0.04, '#fdf0d2', '#b85c3e'));
  g.add(bgHouse(9.7, -23.8, 0.88, -0.32, '#f7e8c8', '#9c5638'));
  // hutan tengah (z=-18,5), di depan rumah warga, di belakang set
  // pohon tengah hanya di celah antar-rumah + sisi, atap pelana warga
  // tetap terbaca utuh (tidak tertutup pagar daun)
  for (const [tx, tz, ts] of [[-13.2, -18.6, 1.0], [-4.6, -18.9, 0.82], [4.7, -18.7, 0.86], [13.4, -18.8, 1.05]])
    g.add(bgTree(tx, tz, ts, '#4e8f4a'));
  g.add(bgCoconut(-12.4, -17.6, 1.0), bgCoconut(12.6, -17.9, 1.06));
  // pohon sisi dekat (tepi frame) membingkai adegan
  g.add(bgTree(-11.6, -14.5, 1.28, '#579a4c'), bgTree(11.8, -14.8, 1.34, '#4e8f4a'));
  g.add(bgTree(-13.4, -17.5, 1.5, '#478547'), bgTree(13.6, -17.8, 1.55, '#579a4c'));
  // semak/pagar hijau di kaki hutan+rumah warga: mengikat batang ke tanah
  // dan mengisi celah rumput antara pagar set dan latar
  for (let i = 0; i < 10; i++) {
    const bush = sph(0.72 + rnd(i * 3) * 0.3, toon(i % 2 ? '#478547' : '#579a4c'),
      -11.2 + i * 2.45, 0.42, -17.1 - (i % 2) * 0.7);
    bush.scale.set(1.35, 0.62, 0.8); g.add(bush);
  }
  for (let i = 0; i < 11; i++) {
    const bush = sph(0.85 + rnd(i * 5) * 0.35, toon(i % 2 ? '#437f45' : '#4e8f4a'),
      -11 + i * 2.2, 0.5, -20.9 - (i % 2) * 0.8);
    bush.scale.set(1.4, 0.65, 0.85); g.add(bush);
  }
  // awan mengisi langit atas (kecil, tidak mendominasi)
  g.add(cloud(-7.5, 15.8, -32, 1.45), cloud(1.5, 17.4, -34, 1.7), cloud(9.5, 15.4, -32, 1.3));
  g.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
  scene.add(g);
  return g;
}
function base(scene, yard = true) {
  crewStandby(scene, false); // sutradara+crew standby di set, di luar frame
  backdrop(scene); // hutan/rumah warga/gunung/awan: belakang tidak kosong
  const ground = M(new THREE.CircleGeometry(46, 40), texMat(grassTex, 16, 16), 0, -0.02, -6);
  ground.rotation.x = -Math.PI / 2; ground.castShadow = false; scene.add(ground);
  if (yard) {
    const y = M(new THREE.CircleGeometry(9.5, 32), texMat(dirtTex, 7, 7), 0, 0.005, 1.5);
    y.rotation.x = -Math.PI / 2; y.scale.y = 0.72; y.castShadow = false; scene.add(y);
  }
}
function table(x, z, w = 3.4) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(box(w, 0.16, 1.5, texMat(woodTex, 2, 1), 0, 1.32, 0, 1.02));
  for (const px of [-w / 2 + 0.25, w / 2 - 0.25]) for (const pz of [-0.55, 0.55])
    g.add(box(0.16, 1.3, 0.16, toon('#8a6238'), px, 0.65, pz, 1.04));
  return g;
}
// ---------- BANJIR: air jelas + hanyut + hancur ----------

const CREW = {
  director: { skin: '#c98a5a', shirt: '#2563eb', pants: '#1f2937', hat: 'cap', hatColor: '#f2b33d' },
  operator: { skin: '#b87a4e', shirt: '#1f2937', pants: '#374151', hat: 'cap', hatColor: '#dc2626' },
  boom: { skin: '#e0aa72', shirt: '#9333ea', pants: '#1f2937', hat: 'cap', hatColor: '#2563eb' },
  lighting: { skin: '#a96f42', shirt: '#f2b33d', pants: '#374151', hat: 'cap', hatColor: '#1f2937' },
  prop: { skin: '#e0aa72', shirt: '#0e7490', pants: '#1f2937', hat: 'cap', hatColor: '#db2777' },
  flood: { skin: '#c98a5a', shirt: '#dc2626', pants: '#1f2937', hat: 'cap', hatColor: '#0e7490' },
};
function crewStandby(scene, flood = false) {
  const g = new THREE.Group(); const Z = 34; // grup diskala 0.6: z lokal 34 = 20.4 dunia, di belakang semua kamera panel (z maks 16.6)
  const add = (style, x, z, pose = {}) => {
    const c = person(style, x, z, Math.PI, pose); g.add(c.group); return c;
  };
  // sutradara duduk + monitor REC di depannya (menghadap set)
  add(CREW.director, -3.4, Z + 1.6, { crouch: 0.62, armR: [-0.9, 0.3], armL: [-0.9, -0.3] });
  g.add(box(1.55, 0.18, 1.45, toon('#2563eb'), -3.4, 1.22, Z + 1.7, 1.03));
  g.add(box(2.35, 1.5, 0.16, toon('#262b31'), -3.4, 2.95, Z + 0.1, 1.02));
  g.add(cyl(0.09, 0.09, 2.1, toon('#333a42'), -3.4, 1.05, Z + 0.1, 0, 8));
  // operator kamera + kamera tripod lensa ke teras
  add(CREW.operator, 0, Z + 1.4, { armR: [-1.1, 0.25], armL: [-1.1, -0.25] });
  g.add(box(1.15, 0.9, 1.95, toon('#262b31'), 0, 3.05, Z - 0.6, 1.02));
  const lens = cyl(0.34, 0.38, 0.95, toon('#171b1f'), 0, 3.05, Z - 2.0, 1.04, 14);
  lens.rotation.x = Math.PI / 2; g.add(lens);
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * Math.PI * 2 + 0.5;
    const leg = cyl(0.07, 0.07, 2.9, toon('#333a42'), Math.cos(a) * 0.55, 1.25, Z - 0.6 + Math.sin(a) * 0.55, 0, 8);
    leg.rotation.z = Math.cos(a) * 0.42; leg.rotation.x = -Math.sin(a) * 0.42; g.add(leg);
  }
  // boom operator + boom mic (ujung tetap di belakang bidang kamera)
  add(CREW.boom, 2.9, Z + 0.6, { armR: [-2.2, 0.4], armL: [-1.6, -0.3], head: [-0.2, 0, 0] });
  const boomPole = cyl(0.05, 0.05, 5.2, toon('#333a42'), 2.2, 4.3, Z - 1.2, 0, 8);
  boomPole.rotation.x = 1.05; boomPole.rotation.z = 0.25; g.add(boomPole);
  const mic = sph(0.3, toon('#9aa3ab'), 1.55, 5.35, Z - 3.4, 1.05); mic.scale.set(1, 1, 1.9); g.add(mic);
  // lighting + reflektor putih berstand sisi barat
  add(CREW.lighting, -6.2, Z - 0.4, { armR: [-1.2, 0.4] });
  const refl = box(2.7, 3.1, 0.1, toon('#f7fafc'), -5.1, 3.0, Z - 1.6, 1.01);
  refl.rotation.y = 0.55; refl.rotation.x = -0.16; g.add(refl);
  g.add(cyl(0.08, 0.08, 1.8, toon('#333a42'), -5.1, 0.9, Z - 1.6, 0, 8));
  // penata prop + meja jerigen cadangan
  add(CREW.prop, 5.9, Z + 0.2, { armR: [-1.0, 0.3], armL: [-0.6, -0.4] });
  const pt = table(6.2, Z - 1.5, 2.7); g.add(pt);
  for (let i = 0; i < 3; i++) g.add(box(0.55,0.55,0.55,toon(['#16c94c','#ffd21f','#f43f3f'][i]),5.55+i*0.72,1.68,Z-1.68,1.04));
  // crew kebun + tangga bambu cadangan standby
  add(CREW.flood, 9.3, Z + 1.2, { armR: [-0.7, 0.4], armL: [-0.7, -0.4] });
  const sparePole = cyl(0.09,0.09,3.4,toon('#8a6238'),10.4,1.7,Z+0.2,1.05,8); sparePole.rotation.z=0.18; g.add(sparePole);
  g.traverse((o) => { o.castShadow = false; }); // bayangan crew tidak jatuh ke subjek
  scene.add(g);
  return g;
}


// ---------- JERIGEN NANAS KELAPA: prop + set kebun kelapa dunia ----------
// Kelapa acuan still 14 kerja bakti (fungsi coconut di atas): pelepah
// bulu bertingkat, anak daun simetris meruncing renggang bercelah,
// buah di bawah mahkota, batang lurus bercincin. Kelapa muda model
// sama diperkecil; yang terserang daun barunya bolong/notched seperti
// kipas rusak, yang sehat daun tombak utuh tegak.
const pineappleTex = canvasTex(256, 256, (g) => {
  g.fillStyle = '#e8a33d'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(146,90,20,.75)'; g.lineWidth = 5;
  for (let i = -8; i < 16; i++) {
    g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 128, 256); g.stroke();
    g.beginPath(); g.moveTo(i * 32 + 128, 0); g.lineTo(i * 32, 256); g.stroke();
  }
  g.fillStyle = 'rgba(255,214,120,.8)';
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    g.beginPath(); g.ellipse(c * 32 + (r % 2 ? 16 : 0) + 8, r * 32 + 16, 5, 7, 0, 0, 7); g.fill();
  }
});
// ---------- TALI PENGUKUR AIR JEMBATAN SUNGAI (gaya SEBELUMnya) ----------
// Pengguna 18 Des 21:03: "Balik ke gaya visual sebelumnya" — gaya
// referensi kepala bulat putih stick muted DIBATALKAN. Karakter revisi
// (wajah bebas caping, proporsi ramping, tangan oval beribu jari,
// hijab kain bukaan wajah oval, pakaian beda jelas), warna cerah
// menarik bukan gelap bukan neon warna Dunia Kecamatan, syuting di
// lokasi jembatan sungai, sutradara+crew standby luar frame, latar
// hutan/rumah warga/gunung/awan terisi. Akting film ekspresif SESUAI
// cerita. Banjir panel 11 jelas: air menggenang mengalir beriak,
// ranting/sandal/ember hanyut, pagar roboh, pot terbalik.
const BU_SARI = { skin: '#e0aa72', shirt: '#0e7490', pants: '#164e63', hat: 'hijab', hatColor: '#fbcfe8', skirt: true, trim: '#fde68a' };
const PAK_RT = { skin: '#a96f42', shirt: '#2563eb', pants: '#374151', hat: 'cap', hatColor: '#1f2937', trim: '#ffffff' };

function actFrame(idx, lt) {
  ltGlobal = lt;
  const A = ACTORS, jab = _snap(lt, 0.9), nod = _snap(lt, 1.1, 0.15), shakeNo = _snap(lt, 0.55);
  const point = (c, ph=0) => _act(c, { armRx: jab * 0.35, headY: 0.32 * _snap(lt, 1.8, ph), headX: -0.12, bodyZ: jab * 0.05 });
  if (idx === 0) { // hook: Darto MENGIKAT tali berpita di tiang; Aku menunjuk pita; Bu Sari berjalan membawa keranjang
    const tie = _snap(lt, 1.0);
    _act(A[0], { armLx: tie * 0.6, armRx: -tie * 0.6, lean: 0.08, headX: 0.1 + tie * 0.08, headY: 0.35 });
    point(A[1]);
    const e = _enter(lt, 0, 4.2);
    _act(A[2], { dx: 1.3 - 1.45 * e, walk: e < 1 ? 0.9 : 0, walkPhase: lt * 7.5, armLx: _snap(lt, 1.0) * 0.3, headY: -0.3 * _snap(lt, 2.2), propDx: 1.3 - 1.45 * e });
  } else if (idx === 1) { // aturan lama: warga PANIK air masuk halaman; Bu Sari mengangkat karung; Tetangga berlari
    _act(A[0], { dx: -0.9 * _enter(lt, 0.2, 2.6), walk: lt > 0.2 && lt < 2.8 ? 0.9 : 0, walkPhase: lt * 9, armLx: -0.7 * _pulse(lt, 1.0, 2.6), armRx: -0.7 * _pulse(lt, 1.0, 2.6), headX: -0.16, propDx: -0.9 * _enter(lt, 0.2, 2.6), propDy: 0.25 * _pulse(lt, 0.8, 3) });
    const e = _enter(lt, 0, 3.6);
    _act(A[1], { dx: -1.5 + 1.7 * e, walk: e < 1 ? 1 : 0, walkPhase: lt * 10, armLx: _snap(lt, 0.7) * 0.7, armRx: -_snap(lt, 0.7) * 0.7, lean: 0.16, headY: 0.35 * _snap(lt, 1.6) });
    _act(A[2], { armLx: -0.8 * _pulse(lt, 0.8, 3), armRx: -0.8 * _pulse(lt, 0.8, 3), headY: shakeNo * 0.24, bodyZ: Math.sin(lt * 8) * 0.05 });
  } else if (idx === 2) { // Tetangga MENUNJUK pita tertawa (hiasan lomba); Darto mengencangkan ikatan menggeleng; Bu Sari tertawa
    _act(A[0], { dx: 0.5 * _enter(lt, 0, 1.0), walk: lt < 1 ? 0.8 : 0, walkPhase: lt * 8, armRx: jab * 0.45, armLx: _snap(lt, 0.8) * 0.4, headX: -0.24 + Math.sin(lt * 9) * 0.08, bodyZ: Math.sin(lt * 9) * 0.07, lean: -0.08 });
    const tie = _snap(lt, 1.05);
    _act(A[1], { armLx: tie * 0.6, armRx: -tie * 0.6, headY: shakeNo * 0.26, headX: -0.1, lean: 0.06 });
    _act(A[2], { armLx: -0.75 * _pulse(lt, 1.2, 3), armRx: -0.75 * _pulse(lt, 1.2, 3), headX: -0.14 + Math.sin(lt * 8) * 0.07, bodyZ: Math.sin(lt * 8) * 0.05 });
  } else if (idx === 3) { // close ikatan: Darto MELILITKAN tali; Aku menunjuk simpul; Bu Sari memegang ujung tali
    const tie = _snap(lt, 1.0);
    _act(A[0], { armLx: tie * 0.65, armRx: -tie * 0.65, lean: 0.12, headX: 0.16 + tie * 0.08, headY: 0.3 });
    point(A[1], 0.2);
    _act(A[2], { armRx: -0.4 + _snap(lt, 1.3) * 0.15, headX: 0.14 * nod, headY: -0.3, lean: 0.08 });
  } else if (idx === 4) { // reveal: Darto MENUNJUK pita lalu sungai; Tetangga berbalik terkejut; Bu Sari menengadah
    const side = _snap(lt, 2.6);
    _act(A[0], { turn: side * 0.5, armRx: jab * 0.3, armRz: side * 0.5, headY: side * 0.45, headX: -0.1 });
    const turn = _enter(lt, 0.9, 0.7);
    _act(A[1], { turn: -0.8 * turn, armLx: -0.6 * _pulse(lt, 1.4, 2.4), armRx: -0.6 * _pulse(lt, 1.4, 2.4), headY: -0.4 * turn, bodyY: _pulse(lt, 1.1, 0.5) * 0.14 });
    _act(A[2], { armRx: -0.5 * _enter(lt, 1.2, 1.4), headX: -0.3 * _enter(lt, 1.2, 1.4), lean: -0.05 });
  } else if (idx === 5) { // pita HIJAU air biasa: Darto menunjuk pita hijau; Bu Sari berjalan santai; Aku mengangguk
    _act(A[0], { armRx: -0.5 + jab * 0.18, headX: 0.18, headY: 0.35, lean: 0.06 });
    const e = _enter(lt, 0, 4.4);
    _act(A[1], { dx: -1.2 + 1.35 * e, walk: e < 1 ? 0.8 : 0, walkPhase: lt * 7, armRx: _snap(lt, 1.0) * 0.3, headY: 0.28 * _snap(lt, 2.0), propDx: -1.2 + 1.35 * e });
    _act(A[2], { headX: 0.2 * nod, armRx: jab * 0.25, bodyZ: jab * 0.04 });
  } else if (idx === 6) { // pita KUNING waspada: Tetangga+Bu Sari MENGANGKAT karung & kandang ke tempat tinggi; Darto menunjuk kuning
    const heave = _pulse(lt, 0.8, 1.8) + _pulse(lt, 3.8, 1.8);
    _act(A[0], { dx: 0.6 * _enter(lt, 1.0, 3.2), walk: lt > 1 && lt < 4.2 ? 0.7 : 0, walkPhase: lt * 7.5, armLx: -0.15, armRx: -0.15, lean: 0.16 - 0.1 * heave, propDx: 0.6 * _enter(lt, 1.0, 3.2), propDy: 0.4 * heave });
    _act(A[1], { dx: -0.6 * _enter(lt, 1.2, 3.0), walk: lt > 1.2 && lt < 4.2 ? 0.7 : 0, walkPhase: lt * 7.5 + 1, armLx: -0.15, armRx: -0.15, lean: 0.16 - 0.1 * heave, propDx: -0.6 * _enter(lt, 1.2, 3.0), propDy: 0.4 * heave });
    _act(A[2], { armRx: -0.45 + jab * 0.2, headX: 0.05, headY: -0.35 });
  } else if (idx === 7) { // pita MERAH bersiap pergi: warga MEMANGGUL tas berjalan; Darto menunjuk merah; Aku melambai memanggil
    const e = _enter(lt, 0.2, 4.0);
    _act(A[0], { dx: 1.1 - 1.5 * e, walk: e < 1 ? 0.9 : 0, walkPhase: lt * 8.5, armLx: _snap(lt, 0.9) * 0.35, lean: 0.1, headY: -0.3, propDx: 1.1 - 1.5 * e });
    _act(A[1], { armRx: -0.65 + jab * 0.2, headX: -0.06, headY: 0.4, lean: -0.04 });
    const wave = _snap(lt, 0.75);
    _act(A[2], { armRx: wave * 0.55, armLx: -wave * 0.3, lift: Math.abs(Math.sin(lt * 4.2)) * 0.1, headY: 0.3 * _snap(lt, 1.8) });
  } else if (idx === 8) { // hujan hulu air naik sentuh KUNING: Darto menunjuk permukaan air; Tetangga menengadah hujan; Bu Sari memegang payung daun
    _act(A[0], { armRx: -0.35 + jab * 0.2, lean: 0.18, headX: 0.28, headY: 0.35 });
    _act(A[1], { armLx: -0.85 * _pulse(lt, 1.0, 2.8), armRx: -0.85 * _pulse(lt, 1.0, 2.8), headX: -0.38, lean: -0.08 });
    _act(A[2], { armRx: -0.6 + _snap(lt, 1.2) * 0.12, headX: -0.2, headY: -0.3, propTilt: _snap(lt, 1.2) * 0.08 });
  } else if (idx === 9) { // KENTONGAN: Darto MEMUKUL kentongan; warga bergegas angkat karung & kandang ayam
    const hit = _snap(lt, 0.62);
    _act(A[0], { armRx: hit * 0.75, armLx: -0.3, lean: 0.12 + hit * 0.07, headX: 0.12, headY: 0.3, propTilt: hit * 0.35, propDy: -0.28 * Math.max(0, hit) });
    const e = _enter(lt, 0.6, 3.4);
    _act(A[1], { dx: -1.0 + 1.25 * e, walk: e < 1 ? 0.95 : 0, walkPhase: lt * 9, armLx: -0.15, armRx: -0.15, lean: 0.15, propDx: -1.0 + 1.25 * e, propDy: 0.2 * _pulse(lt, 1.4, 2.4) });
    _act(A[2], { dx: 0.9 - 1.1 * e, walk: e < 1 ? 0.9 : 0, walkPhase: lt * 8.5 + 1, armLx: -0.15, armRx: -0.15, lean: 0.15, propDx: 0.9 - 1.1 * e, propDy: 0.2 * _pulse(lt, 1.6, 2.4) });
  } else if (idx === 10) { // BANJIR: Tetangga mengarungi air panik; Darto menunjuk hanyutan; Bu Sari di tempat tinggi memanggil
    const e = _enter(lt, 0, 4.4);
    _act(A[0], { dx: -1.1 + 1.5 * e, walk: e < 1 ? 0.8 : 0, walkPhase: lt * 7, armLx: _snap(lt, 0.8) * 0.75, armRx: -_snap(lt, 0.8) * 0.75, lean: 0.14, headY: 0.35 * _snap(lt, 1.5), lift: -0.02 }); // kaki menapak tanah, air setinggi betis
    _act(A[1], { armRx: jab * 0.4, armRz: 0.4, headY: 0.42, headX: 0.2, lean: 0.1 });
    const wave = _snap(lt, 0.7);
    _act(A[2], { armRx: wave * 0.6, armLx: -wave * 0.35, headY: -0.3, lift: Math.abs(Math.sin(lt * 4.4)) * 0.1 });
  } else if (idx === 11) { // barang SELAMAT di tempat tinggi: Bu Sari menepuk karung lega; Darto menunjuk ayam kering; Aku bertepuk
    _act(A[0], { armRx: _snap(lt, 1.1) * 0.35, headX: 0.14 * nod, headY: 0.3, lean: 0.08 });
    _act(A[1], { armRx: jab * 0.35, headY: -0.35, headX: 0.1 });
    const clap = _snap(lt, 0.6);
    _act(A[2], { armLx: clap * 0.4, armRx: -clap * 0.4, headX: -0.1, bodyY: Math.abs(clap) * 0.05 });
  } else if (idx === 12) { // bukan pengganti peringatan resmi: Darto menjelaskan menunjuk tali lalu warga; Pak RT mengangguk; Aku menunjuk
    const side = _snap(lt, 2.6);
    _act(A[0], { turn: side * 0.45, armRx: jab * 0.3, armRz: side * 0.48, headY: side * 0.42, headX: -0.06 });
    _act(A[1], { headX: 0.22 * nod, armLx: -0.35, armRx: -0.35, lean: 0.05 });
    point(A[2], 0.3);
  } else if (idx === 13) { // cek sore: Darto MEMERIKSA ikatan tali; Tetangga membantu memegang tali; Bu Sari menunjuk pita
    const tug = _pulse(lt, 1.0, 1.4) + _pulse(lt, 3.8, 1.4);
    _act(A[0], { armLx: -0.45 - 0.3 * tug, armRx: -0.45 - 0.3 * tug, lean: 0.14 + 0.1 * tug, headX: 0.2, headY: 0.32 });
    _act(A[1], { armLx: -0.55, armRx: -0.55, lean: -0.06 - 0.08 * tug, headX: 0.1 * nod, headY: -0.35 });
    _act(A[2], { armRx: jab * 0.32, headY: -0.32, headX: 0.08 });
  } else if (idx === 14) { // twist+penutup: Tetangga BINGUNG pita acaknya lalu melambai; Darto menunjuk tiga warna benar; Bu Sari melambai; Aku menunjuk
    const scratch = _pulse(lt, 0.6, 2.2);
    const wave = _snap(lt, 0.75);
    _act(A[0], { armRx: -0.95 * scratch + wave * 0.5 * (1 - scratch), armLx: -0.4 * scratch - wave * 0.35 * (1 - scratch), headZ: 0.22 * scratch, headY: shakeNo * 0.2 * scratch, lean: 0.08 * scratch, lift: Math.abs(Math.sin(lt * 4.2)) * 0.1 * (1 - scratch) });
    _act(A[1], { armRx: -0.5 + jab * 0.18, headY: 0.38, headX: 0.02, lean: -0.03 });
    _act(A[2], { armRx: wave * 0.55, armLx: -wave * 0.4, lift: Math.abs(Math.sin(lt * 4.2 + 1)) * 0.12, headY: -0.28 });
    point(A[3], 0.15);
  }
  for (const f of FX) { // kupu-kupu mengepak; hanyutan banjir terbawa arus menyamping
    if (f.drift) {
      const span = 15, x = ((f.x + lt * f.drift + span / 2) % span) - span / 2;
      f.obj.position.set(x, f.y + Math.sin(lt * 2.4 + f.seed) * 0.07, f.z + Math.sin(lt * 0.8 + f.seed) * 0.22);
      f.obj.rotation.y = f.face || 0; f.obj.rotation.z = Math.sin(lt * 1.7 + f.seed) * 0.14;
    } else {
      f.obj.position.set(f.x + Math.sin(lt * 0.9 + f.seed) * (f.range || 0.8), f.y + Math.sin(lt * 2.6 + f.seed) * 0.26, f.z + Math.cos(lt * 0.7 + f.seed) * 0.35);
      f.obj.rotation.y = Math.cos(lt * 0.9 + f.seed) * 0.9 + (f.face || 0);
      const flap = 0.25 + Math.abs(Math.sin(lt * (f.flapRate || 13) + f.seed)) * 0.85;
      if (f.obj.children[0]) f.obj.children[0].rotation.z = -flap;
      if (f.obj.children[1]) f.obj.children[1].rotation.z = flap;
    }
  }
}

// ---------- prop jembatan sungai ----------
function basket(x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  g.add(cyl(0.62, 0.44, 0.62, texMat(woodTex, 3, 1), 0, 0.31, 0, 1.04, 14));
  g.add(cyl(0.66, 0.66, 0.12, toon('#a87c4e'), 0, 0.64, 0, 1.04, 14));
  for (let i = 0; i < 5; i++) g.add(leaf((rnd(i + x) - .5) * 0.7, 0.82, (rnd(i + 9) - .5) * 0.7, 0.8, '#68bc4c', rnd(i) * 3));
  g.scale.setScalar(s); return g;
}
function sack(x, y, z, s = 1, color = '#e8dcc0') {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const b = sph(0.62, toon(color), 0, 0.55, 0, 1.04); b.scale.set(1, 1.12, 0.9); g.add(b);
  g.add(cyl(0.2, 0.3, 0.34, toon(color), 0, 1.32, 0, 1.05, 10));
  const tie = M(new THREE.TorusGeometry(0.24, 0.055, 8, 16), toon('#b45309'), 0, 1.2, 0, 1.05);
  tie.rotation.x = Math.PI / 2; g.add(tie);
  g.scale.setScalar(s); return g;
}
function coop(x, y, z, s = 1) { // kandang ayam bambu + ayam
  const g = new THREE.Group(); g.position.set(x, y, z);
  g.add(box(1.7, 0.14, 1.15, texMat(woodTex, 2, 1), 0, 0.07, 0, 1.03));
  for (let i = 0; i < 7; i++) for (const pz of [-0.52, 0.52])
    g.add(cyl(0.035, 0.035, 0.95, toon('#c49a68'), -0.78 + i * 0.26, 0.6, pz, 0, 6));
  for (const px of [-0.82, 0.82]) for (let i = 0; i < 4; i++)
    g.add(cyl(0.035, 0.035, 0.95, toon('#c49a68'), px, 0.6, -0.4 + i * 0.27, 0, 6));
  const roof = box(1.95, 0.1, 1.4, toon('#b85c3e'), 0, 1.18, 0, 1.03); roof.rotation.z = 0.1; g.add(roof);
  const hen = sph(0.34, toon('#f7fafc'), 0.1, 0.48, 0, 1.06); hen.scale.set(1.15, 0.95, 0.9); g.add(hen);
  g.add(sph(0.19, toon('#f7fafc'), 0.48, 0.78, 0, 1.07));
  g.add(cone(0.09, 0.22, toon('#f59e0b'), 0.68, 0.74, 0, 1.08)).children;
  g.children[g.children.length - 1].rotation.z = -Math.PI / 2;
  g.add(sph(0.1, toon('#dc2626'), 0.46, 0.97, 0, 1.08));
  g.scale.setScalar(s); return g;
}
function kentongan(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const body = cyl(0.34, 0.4, 1.7, texMat(woodTex, 2, 2), 0, 0, 0, 1.04, 14); g.add(body);
  g.add(cyl(0.36, 0.36, 0.14, toon('#8a6238'), 0, 0.88, 0, 1.05, 14));
  g.add(box(0.16, 0.7, 0.1, toon('#3a2a1a'), 0, 0.1, 0.36, 1.05)); // celah bunyi
  return g;
}
function mallet(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const h = cyl(0.05, 0.05, 0.95, toon('#8a6238'), 0, 0, 0, 1.06, 8); h.rotation.z = 0.7; g.add(h);
  g.add(sph(0.17, toon('#a9743f'), 0.34, 0.36, 0, 1.07));
  return g;
}
function bag(x, y, z, color = '#2563eb') {
  const g = new THREE.Group(); g.position.set(x, y, z);
  g.add(box(0.85, 1.05, 0.5, toon(color), 0, 0.55, 0, 1.04));
  g.add(box(0.87, 0.3, 0.52, toon('#f2b33d'), 0, 0.92, 0, 1.04));
  const strap = M(new THREE.TorusGeometry(0.3, 0.05, 8, 16), toon('#1f2937'), 0, 1.18, 0, 1.05); g.add(strap);
  return g;
}
function sandal(x, y, z, color = '#2563eb') {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const sole = sph(0.42, toon(color), 0, 0, 0, 1.05); sole.scale.set(1.5, 0.22, 0.75); g.add(sole);
  const strap = M(new THREE.TorusGeometry(0.26, 0.06, 8, 14), toon('#ffd21f'), 0.12, 0.1, 0, 1.06);
  strap.rotation.y = Math.PI / 2; g.add(strap);
  return g;
}
function ember(x, y, z, color = '#dc2626') {
  const g = new THREE.Group(); g.position.set(x, y, z);
  g.add(cyl(0.48, 0.36, 0.72, toon(color), 0, 0, 0, 1.04, 16));
  const rim = M(new THREE.TorusGeometry(0.48, 0.06, 8, 20), toon('#991b1b'), 0, 0.36, 0, 1.05);
  rim.rotation.x = Math.PI / 2; g.add(rim);
  return g;
}
function branch(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const log = cyl(0.11, 0.15, 2.6, toon('#7a5c38'), 0, 0, 0, 1.05, 8); log.rotation.z = Math.PI / 2; g.add(log);
  for (let i = 0; i < 6; i++) g.add(leaf(-1 + i * 0.42, 0.22, (rnd(i) - .5) * 0.5, 0.85, i % 2 ? '#57aa40' : '#68bc4c', rnd(i) * 3));
  return g;
}
function rainFx(scene, n = 90) { // hujan garis miring (bukan THREE.Points)
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const drop = cyl(0.016, 0.016, 0.85, new THREE.MeshBasicMaterial({ color: 0xbfe3f5 }),
      -9 + rnd(i * 3) * 18, 2.5 + rnd(i * 7) * 7, -4 + rnd(i * 11) * 9, 0, 5);
    drop.rotation.z = 0.32; drop.castShadow = false; g.add(drop);
  }
  scene.add(g); return g;
}
// Sungai mengalir kiri->kanan di z~-0.6; level = tinggi permukaan air.
function river(scene, level = 0.32, flood = false) {
  const g = new THREE.Group();
  // dasar sungai + tebing tanah
  const bed = box(34, 0.3, 6.4, texMat(soilTex, 10, 2), 0, -0.12, -0.6); bed.castShadow = false; g.add(bed);
  for (const bz of [-4.15, 2.95]) {
    const bank = box(34, 0.85, 1.15, texMat(grassTex, 10, 1), 0, 0.28, bz, 1.01);
    bank.rotation.x = bz < 0 ? 0.32 : -0.32; bank.castShadow = false; g.add(bank);
  }
  const water = box(34, 0.16, flood ? 12.6 : 6.1,
    new THREE.MeshStandardMaterial({ color: new THREE.Color(flood ? '#3d9fd6' : '#4db6e2'), roughness: 0.18, metalness: 0.05, transparent: true, opacity: 0.92 }),
    0, level, flood ? 2.7 : -0.6);
  water.castShadow = false; g.add(water);
  // riak + buih arus mengalir ke kanan
  for (let i = 0; i < 26; i++) {
    const rx = -13 + rnd(i * 5) * 26, rz = (flood ? -2.6 : -3.1) + rnd(i * 9) * (flood ? 6.4 : 5.0);
    const ring = M(new THREE.TorusGeometry(0.32 + rnd(i) * 0.4, 0.035, 6, 18),
      new THREE.MeshBasicMaterial({ color: 0xeaf7fd }), rx, level + 0.1, rz);
    ring.rotation.x = Math.PI / 2; ring.scale.set(1.7, 0.8, 1); ring.castShadow = false; g.add(ring);
    const foam = sph(0.16, new THREE.MeshBasicMaterial({ color: 0xffffff }), rx + 0.9, level + 0.1, rz + 0.3);
    foam.scale.set(2.2, 0.3, 0.7); foam.castShadow = false; g.add(foam);
  }
  scene.add(g); return g;
}
// Jembatan menyeberangi sungai (dek arah z), tiang beton di tepi dekat
// dengan tali berpita hijau-kuning-merah menghadap kamera.
function bridge(scene, opts = {}) {
  const g = new THREE.Group();
  const deckY = 1.55;
  const deck = box(4.3, 0.32, 10.2, texMat(woodTex, 2, 6), 0, deckY, -1.9, 1.015); g.add(deck); // dek berakhir di tebing dekat z=3.2, tidak memotong badan karakter di pekarangan
  for (let i = 0; i < 8; i++) g.add(box(3.55, 0.1, 0.5, toon('#8a6238'), 0, deckY + 0.2, -6.4 + i * 1.35, 1.02));
  for (const px of [-1.55, 1.55]) { // pagar jembatan
    for (let i = 0; i < 6; i++) g.add(cyl(0.07, 0.07, 1.15, toon('#a87c4e'), px, deckY + 0.72, -6.2 + i * 1.85, 1.05, 8));
    for (const ry of [0.55, 1.12]) {
      const rail = cyl(0.055, 0.055, 9.8, toon('#c49a68'), px, deckY + ry, -1.9, 0, 8);
      rail.rotation.x = Math.PI / 2; g.add(rail);
    }
  }
  for (const pz of [-3.4, 2.2]) for (const px of [-1.25, 1.25]) // tiang penyangga ke air
    g.add(cyl(0.3, 0.36, deckY + 0.6, toon('#9aa3ab'), px, (deckY - 0.4) / 2, pz, 1.04, 12));
  // tiang penanda beton di ujung dekat jembatan (subjek utama)
  const post = box(1.1, 4.9, 1.1, toon('#c8ccd0'), 2.75, 2.45, 2.6, 1.03); g.add(post);
  g.add(box(1.32, 0.3, 1.32, toon('#9aa3ab'), 2.75, 5.02, 2.6, 1.03));
  // tali vertikal + pita hijau (bawah) kuning merah (atas) berkibar
  const rope = cyl(0.04, 0.04, 4.1, toon('#5d3a1a'), 2.75, 2.65, 3.2, 0, 6); g.add(rope);
  const ribbons = opts.messy
    ? [['#a855f7', 4.55], ['#f97316', 4.15], ['#ec4899', 3.75], ['#16c94c', 3.35], ['#06b6d4', 2.95], ['#ffd21f', 2.55], ['#f43f3f', 2.15], ['#84cc16', 1.75]]
    : [['#f43f3f', 4.2], ['#ffd21f', 3.15], ['#16c94c', 2.1]];
  for (const [col, ry] of ribbons) {
    const band = box(1.42, 0.58, 1.42, toon(col), 2.75, ry, 2.6, 1.04); g.add(band);
    for (const sgn of [-1, 1]) { // ekor pita besar berkibar ke samping, di depan tiang
      const tail = box(0.62, 0.42, 0.07, toon(col), 2.75 + sgn * 0.95, ry - 0.04, 3.3, 1.05);
      tail.rotation.z = sgn * -0.16; tail.rotation.y = sgn * 0.38; g.add(tail);
      const tip = box(0.55, 0.36, 0.06, toon(col), 2.75 + sgn * 1.42, ry - 0.24, 3.48, 1.05);
      tip.rotation.z = sgn * -0.52; tip.rotation.y = sgn * 0.62; g.add(tip);
    }
  }
  scene.add(g); return g;
}
function riverBase(s, opts = {}) {
  base(s, false);
  // jalan tanah menuju jembatan + pekarangan bantaran
  const path = box(4.6, 0.06, 9, texMat(dirtTex, 2, 4), 0, 0.03, 7.5); path.castShadow = false; s.add(path);
  const yard = M(new THREE.CircleGeometry(10.5, 32), texMat(dirtTex, 7, 7), 0, 0.01, 8.5);
  yard.rotation.x = -Math.PI / 2; yard.scale.y = 0.62; yard.castShadow = false; s.add(yard);
  river(s, opts.level ?? 0.32, !!opts.flood);
  bridge(s, opts);
  // rumah bantaran skala nyata atap pelana utuh + pohon sisi
  // rumah warga dari backdrop (house() skala nyata 13 unit terlalu besar
  // di foreground, menutup jembatan/sungai — audit still v1)
  s.add(tree(-8.8, 0.2, 0.95), tree(9.0, 0.6, 0.88), coconut(-9.6, -4.5, 0.95), coconut(9.8, -5.0, 1.0)); // pohon sisi di luar jangkauan karakter, tajuk tidak menelan badan
  s.add(fence(-7.0, 5.4, 4.6, 0.12, !!opts.flood), fence(7.2, 5.8, 4.4, -0.1, false)); // pagar di luar area akting
  if (!opts.flood) s.add(pot(-5.6, 0, 4.0, 1.0), pot(6.0, 0, 4.2, 0.9)); // pot tidak di dalam rok/badan karakter
}

const PANELS = [
  { id: 'hook-tali-berpita', build(s) { // 1 Darto MENGIKAT tali berpita di tiang jembatan, Aku menunjuk, Bu Sari membawa keranjang
      riverBase(s);
      const darto = person(DARTO, 1.15, 4.6, 0.55, { legL: -0.44, legR: 0.4, armL: [-2.3, -0.4], armR: [-2.1, 0.5], head: [-0.14, 0.45, 0], lean: 0.06 });
      const aku = person(AKU, -2.5, 5.2, 0.6, { legL: -0.42, legR: 0.38, armR: [-1.95, 0.35], armL: [0.45, -0.45], head: [-0.1, 0.5, 0.1] });
      const sari = person(BU_SARI, 4.6, 5.4, -0.6, { legL: 0.5, legR: -0.56, armR: [-1.3, 0.4], armL: [0.5, -0.5], head: [0, -0.45, -0.1], y: 0.1 });
      const bask = basket(0, 0, 0, 0.95); bask.position.set(3.5, 0.95, 6.25); holdProp(sari, bask);
      s.add(darto.group, aku.group, sari.group, bask, butterfly(-3.4, 4.6, 4.2));
    }, cam: [[0.6,4.0,12.6],[1.0,2.7,1.8]] },
  { id: 'warga-panik-air-masuk', build(s) { // 2 warga panik air sudah masuk halaman (cara lama)
      riverBase(s, { level: 0.85, flood: true });
      const sari = person(BU_SARI, -1.6, 6.2, 0.5, { legL: -0.5, legR: 0.46, armL: [-1.9, -0.4], armR: [-1.9, 0.4], head: [-0.16, 0.45, 0], lean: 0.1, y: 0.06 });
      const sk = sack(0, 0, 0, 0.85); sk.position.set(-0.55, 0.9, 7.15); holdProp(sari, sk);
      const tet = person(TETANGGA, 3.4, 6.6, -0.65, { legL: 0.62, legR: -0.68, armL: [-2.2, -0.7], armR: [-0.5, 0.7], head: [-0.1, -0.5, -0.16], lean: 0.18, y: 0.12 });
      const rt = person(PAK_RT, -5.0, 6.8, 0.55, { armL: [-2.4, -0.7], armR: [-2.4, 0.7], head: [-0.14, 0.45, 0.14], legL: -0.36, legR: 0.34 });
      const potT = pot(2.2, 0.32, 4.6, 0.95, false); potT.rotation.z = 1.45;
      s.add(sari.group, sk, tet.group, rt.group, potT);
    }, cam: [[0,7.5,17.5],[0,2.2,1.2]] },
  { id: 'tetangga-hiasan-lomba', build(s) { // 3 Tetangga menunjuk tertawa mengira hiasan lomba, Darto mengencangkan ikatan
      riverBase(s);
      const tet = person(TETANGGA, -2.6, 5.0, 0.7, { armR: [-1.85, 0.2], armL: [-0.4, -0.9], head: [-0.3, 0.5, -0.2], lean: -0.14, legL: -0.4, legR: 0.44, y: 0.1 });
      const darto = person(DARTO, 1.2, 4.7, 0.5, { legL: -0.42, legR: 0.38, armL: [-2.35, -0.4], armR: [-2.15, 0.5], head: [-0.12, 0.4, 0.08], lean: 0.06 });
      const sari = person(BU_SARI, 4.3, 5.6, -0.55, { armL: [-2.3, -0.5], armR: [-2.3, 0.5], head: [-0.16, -0.4, -0.14], legL: -0.3, legR: 0.3 });
      s.add(tet.group, darto.group, sari.group, basket(5.2, 0, 4.6, 0.9));
    }, cam: [[0,3.9,12.8],[0.6,2.8,1.8]] },
  { id: 'mengencangkan-ikatan', build(s) { // 4 close simpul tali: Darto melilitkan, Aku menunjuk, Bu Sari memegang ujung
      riverBase(s);
      const darto = person(DARTO, 0.95, 4.9, 0.55, { legL: -0.44, legR: 0.4, armL: [-2.45, -0.35], armR: [-2.2, 0.55], head: [-0.08, 0.45, 0], lean: 0.1 });
      const aku = person(AKU, -2.1, 5.4, 0.6, { armR: [-2.05, 0.3], armL: [0.45, -0.45], head: [-0.08, 0.5, 0.1], legL: -0.38, legR: 0.34 });
      const sari = person(BU_SARI, 4.15, 5.5, -0.6, { legL: -0.4, legR: 0.36, armR: [-1.85, 0.3], armL: [-0.9, -0.45], head: [0.08, -0.5, 0.1], lean: 0.08 });
      s.add(darto.group, aku.group, sari.group);
    }, cam: [[1.2,3.7,10.8],[1.8,2.9,2.0]] },
  { id: 'reveal-penanda-tinggi-air', build(s) { // 5 Darto menunjuk pita lalu sungai, Tetangga berbalik terkejut
      riverBase(s);
      const darto = person(DARTO, 0.2, 5.2, 0.15, { legL: -0.42, legR: 0.38, armR: [-2.25, 0.4], armL: [-0.7, -0.6], head: [-0.1, 0.35, 0] });
      const tet = person(TETANGGA, -2.9, 5.7, 0.55, { armL: [-2.3, -0.7], armR: [-2.3, 0.7], head: [-0.08, 0.45, 0.16], legL: -0.34, legR: 0.32 });
      const sari = person(BU_SARI, 4.2, 5.5, -0.6, { armR: [-2.5, 0.45], armL: [-0.8, -0.5], head: [-0.34, -0.45, 0], legL: -0.3, legR: 0.3, lean: -0.05 });
      s.add(darto.group, tet.group, sari.group, butterfly(2.6, 5.0, 4.4, '#db2777'));
    }, cam: [[0.2,4.1,13.0],[1.0,2.9,1.6]] },
  { id: 'pita-hijau-air-biasa', build(s) { // 6 pita hijau: air biasa, warga beraktivitas santai
      riverBase(s, { level: 0.3 });
      const darto = person(DARTO, 1.05, 4.8, 0.5, { armR: [-1.9, 0.35], armL: [-0.7, -0.55], head: [0.16, 0.45, 0], legL: -0.4, legR: 0.36, lean: 0.05 });
      const sari = person(BU_SARI, -3.6, 5.6, 0.6, { legL: 0.5, legR: -0.56, armR: [-1.3, 0.4], armL: [0.5, -0.5], head: [0, 0.45, -0.1], y: 0.1 });
      const bask = basket(0, 0, 0, 0.95); bask.position.set(-2.55, 0.95, 6.45); holdProp(sari, bask);
      const aku = person(AKU, -0.55, 6.2, 0.45, { armR: [-1.6, 0.3], armL: [0.4, -0.45], head: [0.1, 0.45, 0.08], legL: -0.36, legR: 0.33 });
      s.add(darto.group, sari.group, bask, aku.group, butterfly(-2.2, 4.8, 4.6));
    }, cam: [[1.2,3.4,11.0],[1.8,2.3,1.8]] },
  { id: 'pita-kuning-waspada', build(s) { // 7 pita kuning: karung & kandang dipindah ke tempat tinggi
      riverBase(s, { level: 1.15 });
      const tet = person(TETANGGA, -2.2, 5.6, 0.55, { legL: -0.5, legR: 0.46, armL: [-1.55, -0.4], armR: [-1.55, 0.4], head: [0.05, 0.45, 0], lean: 0.14, y: 0.07 });
      const sk = sack(0, 0, 0, 0.85); sk.position.set(-1.05, 0.9, 6.55); holdProp(tet, sk);
      const sari = person(BU_SARI, 4.5, 5.8, -0.6, { legL: -0.46, legR: 0.42, armL: [-1.25, -0.4], armR: [-1.25, 0.4], head: [0.05, -0.45, 0], lean: 0.14, y: 0.07 });
      const cp = coop(0, 0, 0, 0.9); cp.position.set(3.7, 0.78, 7.0); cp.rotation.y = -0.6; holdProp(sari, cp);
      const darto = person(DARTO, 0.6, 4.9, 0.4, { armR: [-2.1, 0.35], armL: [-0.7, -0.55], head: [-0.02, 0.4, 0], legL: -0.4, legR: 0.36 });
      s.add(tet.group, sk, sari.group, cp, darto.group, sack(-4.6, 0.75, 6.9, 0.95), coop(5.9, 0.75, 7.1, 0.9));
      s.add(box(2.6, 0.75, 1.8, texMat(woodTex, 2, 1), -4.6, 0.37, 6.9, 1.02), box(2.6, 0.75, 1.8, texMat(woodTex, 2, 1), 5.9, 0.37, 7.1, 1.02));
    }, cam: [[0.4,4.0,12.8],[1.2,2.8,1.8]] },
  { id: 'pita-merah-bersiap-pergi', build(s) { // 8 pita merah: warga memanggul tas bersiap pergi
      riverBase(s, { level: 1.7 });
      const sari = person(BU_SARI, 4.05, 6.0, -0.65, { legL: 0.58, legR: -0.62, armL: [-1.5, -0.5], armR: [0.5, 0.55], head: [-0.06, -0.45, -0.1], lean: 0.12, y: 0.1 });
      const bg = bag(0, 0, 0, '#db2777'); bg.position.set(5.05, 0.95, 6.7); bg.rotation.z = 0.15; holdProp(sari, bg);
      const darto = person(DARTO, 0.7, 5.0, 0.45, { armR: [-2.55, 0.4], armL: [-0.7, -0.55], head: [-0.2, 0.42, 0], legL: -0.42, legR: 0.38, lean: -0.04 });
      const aku = person(AKU, -2.7, 5.8, 0.6, { armR: [-2.7, 0.5], armL: [-0.5, -0.6], head: [-0.14, 0.5, 0.1], legL: -0.4, legR: 0.36, y: 0.08 });
      s.add(sari.group, bg, darto.group, aku.group, bag(-4.3, 0, 6.4, '#2563eb'));
    }, cam: [[0.6,4.2,12.8],[1.4,3.1,1.8]] },
  { id: 'hujan-air-naik-kuning', build(s) { // 9 hujan di hulu, air naik menyentuh pita kuning
      riverBase(s, { level: 1.35 });
      rainFx(s, 110);
      const darto = person(DARTO, 1.0, 4.9, 0.5, { armR: [-1.75, 0.35], armL: [-0.7, -0.55], head: [0.26, 0.45, 0], legL: -0.42, legR: 0.38, lean: 0.16 });
      const tet = person(TETANGGA, -2.6, 5.6, 0.55, { armL: [-2.5, -0.7], armR: [-2.5, 0.7], head: [-0.4, 0.45, 0], legL: -0.36, legR: 0.34, lean: -0.08 });
      const sari = person(BU_SARI, 4.3, 5.7, -0.6, { armR: [-2.45, 0.4], armL: [-0.8, -0.5], head: [-0.22, -0.45, 0], legL: -0.32, legR: 0.3 });
      const umb = new THREE.Group(); umb.position.set(4.72, 0, 6.1);
      umb.add(cone(1.35, 0.5, toon('#57aa40'), 0, 4.8, 0, 1.03));
      const umbPole = cyl(0.045, 0.045, 1.9, toon('#8a6238'), 0.3, 3.75, 0.18, 1.06, 8);
      umbPole.rotation.z = -0.28; umb.add(umbPole); holdProp(sari, umb);
      s.add(darto.group, tet.group, sari.group, umb);
    }, cam: [[0.8,3.8,12.2],[1.6,2.6,1.6]] },
  { id: 'kentongan-warga-bergegas', build(s) { // 10 Darto memukul kentongan, warga angkat karung & kandang
      riverBase(s, { level: 1.2 });
      const post = cyl(0.11, 0.13, 3.6, toon('#8a6238'), -0.55, 1.8, 4.9, 1.05, 10); s.add(post);
      const ken = kentongan(-0.55, 2.55, 4.9); s.add(ken);
      const darto = person(DARTO, 0.45, 5.6, -0.2, { armR: [-2.3, -0.85], armL: [-0.9, -0.5], head: [0.08, 0.42, 0], legL: -0.44, legR: 0.4, lean: 0.1 });
      const mal = mallet(0, 0, 0); mal.position.set(-0.28, 3.0, 5.5); holdProp(darto, mal);
      const tet = person(TETANGGA, -3.9, 6.2, 0.6, { legL: 0.56, legR: -0.6, armL: [-1.55, -0.4], armR: [-1.55, 0.4], head: [0.04, 0.45, 0], lean: 0.14, y: 0.09 });
      const sk = sack(0, 0, 0, 0.85); sk.position.set(-2.85, 0.9, 7.15); holdProp(tet, sk);
      const sari = person(BU_SARI, 4.6, 6.1, -0.62, { legL: -0.52, legR: 0.48, armL: [-1.55, -0.4], armR: [-1.55, 0.4], head: [0.04, -0.45, 0], lean: 0.14, y: 0.08 });
      const cp = coop(0, 0, 0, 0.9); cp.position.set(3.95, 1.0, 7.0); cp.rotation.y = -0.62; holdProp(sari, cp);
      s.add(darto.group, mal, tet.group, sk, sari.group, cp);
    }, cam: [[0,3.9,12.4],[0.2,2.8,2.4]] },
  { id: 'banjir-hanyut-rusak', build(s) { // 11 BANJIR BESAR: air menggenang mengalir, ranting/sandal/ember hanyut, pagar roboh, pot terbalik
      riverBase(s, { level: 0.78, flood: true });
      rainFx(s, 70);
      const tet = person(TETANGGA, -1.7, 5.6, 0.55, { legL: 0.55, legR: -0.6, armL: [-2.45, -0.75], armR: [-0.6, 0.75], head: [-0.08, 0.45, -0.18], lean: 0.16, y: -0.34 });
      const darto = person(DARTO, 1.6, 4.6, 0.45, { armR: [-1.9, 0.4], armL: [-0.8, -0.6], head: [0.18, 0.42, 0], legL: -0.42, legR: 0.38, lean: 0.08, y: 0.88 });
      s.add(box(2.2, 0.88, 1.7, texMat(woodTex, 2, 1), 1.6, 0.44, 4.6, 1.02)); // pijakan tinggi Darto di atas air
      const sari = person(BU_SARI, 4.7, 5.9, -0.6, { armR: [-2.7, 0.5], armL: [-0.6, -0.6], head: [-0.12, -0.45, 0.1], legL: -0.34, legR: 0.32, y: 0.92 });
      s.add(box(2.2, 0.92, 1.8, texMat(woodTex, 2, 1), 4.7, 0.46, 5.9, 1.02));
      const br = branch(-4.6, 0.95, 3.4); br.rotation.y = 0.4;
      const sd = sandal(-1.2, 0.92, 4.9, '#2563eb'); sd.rotation.set(0.25, 0.7, 0.15);
      const em = ember(2.9, 0.95, 3.9, '#dc2626'); em.rotation.z = 1.25;
      const sd2 = sandal(5.6, 0.92, 2.6, '#f59e0b'); sd2.rotation.set(-0.2, -0.5, 0.1);
      FX.push({ obj: br, x: -4.6, y: 0.95, z: 3.4, seed: 1.3, drift: 0.85, face: 0.4 });
      FX.push({ obj: sd, x: -1.2, y: 0.92, z: 4.9, seed: 2.6, drift: 1.05, face: 0.7 });
      FX.push({ obj: em, x: 2.9, y: 0.95, z: 3.9, seed: 4.1, drift: 0.95, face: 0 });
      FX.push({ obj: sd2, x: 5.6, y: 0.92, z: 2.6, seed: 5.4, drift: 1.1, face: -0.5 });
      const potT = pot(-3.6, 0.8, 4.4, 1.0, false); potT.rotation.z = 1.5;
      const potB = pot(0.4, 0.78, 6.3, 0.85, false); potB.rotation.set(0.4, 0, 2.6);
      s.add(tet.group, darto.group, sari.group, br, sd, em, sd2, potT, potB);
    }, cam: [[0.2,4.2,13.0],[0.4,2.0,2.4]] },
  { id: 'barang-selamat-tempat-tinggi', build(s) { // 12 barang selamat, ayam tidak basah kuyup
      riverBase(s, { level: 0.7, flood: true });
      s.add(box(3.4, 0.9, 2.7, texMat(woodTex, 2, 1), -3.4, 0.45, 6.6, 1.02));
      s.add(sack(-4.35, 0.9, 7.25, 0.95), sack(-2.55, 0.9, 7.3, 0.85, '#d9c9a8'), coop(-3.45, 0.9, 5.95, 0.95));
      const sari = person(BU_SARI, -0.9, 6.1, 0.5, { armR: [-1.8, 0.35], armL: [-0.8, -0.5], head: [0.1, 0.45, 0.1], legL: -0.34, legR: 0.32, y: 0.78 });
      s.add(box(1.9, 0.78, 1.6, texMat(woodTex, 2, 1), -0.9, 0.39, 6.1, 1.02));
      const darto = person(DARTO, 2.2, 5.3, 0.3, { armR: [-1.95, 0.35], armL: [-0.7, -0.55], head: [0.06, -0.2, 0], legL: -0.4, legR: 0.36, y: 0.78 });
      s.add(box(1.9, 0.78, 1.6, texMat(woodTex, 2, 1), 2.2, 0.39, 5.3, 1.02));
      const aku = person(AKU, 4.5, 6.2, -0.55, { armL: [-1.9, -0.55], armR: [-1.9, 0.55], head: [-0.1, -0.45, 0.12], legL: -0.32, legR: 0.3, y: 0.78 });
      s.add(box(1.9, 0.78, 1.6, texMat(woodTex, 2, 1), 4.5, 0.39, 6.2, 1.02));
      s.add(sari.group, darto.group, aku.group);
    }, cam: [[-0.2,4.0,13.4],[-0.4,2.5,2.6]] },
  { id: 'bukan-pengganti-resmi', build(s) { // 13 tali bukan pengganti peringatan resmi, membantu melihat tanda lebih awal
      riverBase(s);
      const darto = person(DARTO, 0.4, 5.3, 0.1, { legL: -0.42, legR: 0.38, armR: [-2.2, 0.4], armL: [-0.8, -0.6], head: [-0.06, 0.3, 0] });
      const rt = person(PAK_RT, -2.8, 5.8, 0.55, { armL: [-1.3, -0.45], armR: [-1.3, 0.45], head: [0.14, 0.45, 0], legL: -0.36, legR: 0.34, lean: 0.05 });
      const aku = person(AKU, 3.9, 5.7, -0.58, { armR: [-1.95, 0.32], armL: [0.45, -0.45], head: [-0.08, -0.5, 0.1], legL: -0.38, legR: 0.34 });
      s.add(darto.group, rt.group, aku.group, butterfly(-3.6, 4.9, 4.4, '#f59e0b'));
    }, cam: [[0,4.0,13.0],[0.6,2.9,1.8]] },
  { id: 'cek-tali-setiap-sore', build(s) { // 14 setiap sore tali dicek: Darto memeriksa ikatan, Tetangga membantu
      riverBase(s, { level: 0.5 });
      const darto = person(DARTO, 1.05, 4.8, 0.52, { legL: -0.44, legR: 0.4, armL: [-2.35, -0.4], armR: [-2.35, 0.4], head: [0.14, 0.45, 0], lean: 0.12 });
      const tet = person(TETANGGA, 3.85, 5.3, -0.6, { legL: -0.42, legR: 0.38, armL: [-2.1, -0.4], armR: [-2.1, 0.4], head: [0.06, -0.45, 0], lean: -0.05 });
      const sari = person(BU_SARI, -2.4, 5.7, 0.58, { armR: [-1.95, 0.32], armL: [-0.8, -0.5], head: [0.04, 0.48, 0.08], legL: -0.32, legR: 0.3 });
      s.add(darto.group, tet.group, sari.group, basket(-4.0, 0, 5.0, 0.9));
    }, cam: [[0.8,3.8,11.4],[1.6,2.8,2.0]] },
  { id: 'twist-pita-acak-bingung', build(s) { // 15 twist+penutup: Tetangga bingung pita acaknya, akhirnya tiga warna sama, melambai
      riverBase(s, { level: 0.9, messy: true });
      // tiang benar Darto di kiri sebagai pembanding tiga warna
      const post2 = box(0.8, 4.4, 0.8, toon('#c8ccd0'), -3.3, 2.2, 3.4, 1.03); s.add(post2);
      s.add(box(1.0, 0.26, 1.0, toon('#9aa3ab'), -3.3, 4.52, 3.4, 1.03));
      for (const [col, ry] of [['#f43f3f', 3.7], ['#ffd21f', 2.75], ['#16c94c', 1.8]]) {
        s.add(box(0.9, 0.34, 0.9, toon(col), -3.3, ry, 3.4, 1.03));
        const tail = box(0.8, 0.3, 0.06, toon(col), -2.5, ry - 0.08, 3.82, 1.05);
        tail.rotation.z = -0.28; tail.rotation.y = 0.3; s.add(tail);
      }
      const tet = person(TETANGGA, 3.9, 5.6, -0.55, { armR: [-2.85, 0.55], armL: [-1.2, -0.6], head: [0.1, -0.45, 0.24], legL: -0.38, legR: 0.36, lean: 0.08 });
      tears(tet);
      const darto = person(DARTO, -1.5, 5.2, 0.45, { armR: [-2.3, 0.4], armL: [-0.7, -0.55], head: [-0.04, 0.42, 0], legL: -0.42, legR: 0.38 });
      const sari = person(BU_SARI, 0.9, 6.1, 0.2, { armR: [-2.65, 0.5], armL: [-0.6, -0.6], head: [-0.12, 0.25, 0.1], legL: -0.32, legR: 0.3, y: 0.08 });
      const aku = person(AKU, -4.7, 6.0, 0.62, { armR: [-1.95, 0.32], armL: [0.45, -0.45], head: [-0.08, 0.5, 0.1], legL: -0.38, legR: 0.34 });
      s.add(tet.group, darto.group, sari.group, aku.group, butterfly(2.2, 5.2, 4.6));
    }, cam: [[0,4.6,14.8],[0,2.8,1.8]] },
];

// Model bervolume sungguhan (kepala, badan, lengan, kaki terpisah dan
// beranimasi) dengan gaya kartun video-video Pak Darto: warna flat cerah
// menarik bukan gelap bukan neon, garis tepi hitam (inverted hull),
// shading toon sederhana, proporsi chibi berkepala besar. Terlihat benar
// dari segala sudut kamera — bukan kartu datar yang selalu menghadap kamera.

const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

/** Garis tepi hitam kartun: salinan geometri sedikit lebih besar, sisi belakang saja. */
function outlined(mesh, grow = 1.075) {
  const hull = new THREE.Mesh(mesh.geometry, inkMat);
  hull.scale.setScalar(1 + (grow - 1) * 0.32);
  mesh.add(hull);
  return mesh;
}
function part(geo, mat, x=0,y=0,z=0, outline=0) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  if (outline > 0) outlined(mesh, outline);
  return mesh;
}
function shadeOf(color, f) {
  const n = parseInt(color.slice(1), 16);
  const ch = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

class Character3D {
  group = new THREE.Group();
  body = new THREE.Group();
  head = new THREE.Group();
  armL = new THREE.Group();
  armR = new THREE.Group();
  legL = new THREE.Group();
  legR = new THREE.Group();
  heading = 0;
  targetHeading = 0;
  walkBlend = 0;
  waveBlend = 0;
  phaseSeed = Math.random() * 9;

  constructor(style, height = 3.4, opts = {}) {
    const H = height;
    this.heading = opts.heading ?? 0;
    this.targetHeading = this.heading;
    this.group.rotation.y = this.heading;
    this.group.add(this.body);

    if (opts.shadow !== false) {
      const shadow = new THREE.Mesh(
        new THREE.CircleGeometry(H * 0.3, 20),
        new THREE.MeshBasicMaterial({ color: 0x1a2e1a, transparent: true, opacity: 0.26, depthWrite: false }),
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.04;
      this.group.add(shadow);
    }

    const skin = toon(style.skin);
    const shirt = toon(style.shirt);
    const shirtDark = toon(shadeOf(style.shirt, 0.78));
    const pants = toon(style.pants);
    const hair = toon("#2b2118");
    const hipY = H * 0.4;
    const shoulderY = H * 0.655;

    // ----- kaki (poros di pinggul, berayun saat jalan) -----
    for (const side of [-1, 1]) {
      const leg = side < 0 ? this.legL : this.legR;
      leg.position.set(side * H * 0.088, hipY, 0);
      const legMat = style.skirt ? skin : pants;
      const limb = part(
        new THREE.CapsuleGeometry(H * 0.053, H * 0.23, 4, 10), legMat, 0, -H * 0.165, 0, 1.1,
      );
      leg.add(limb);
      // sandal jepit cokelat + kaki
      const foot = part(new THREE.SphereGeometry(H * 0.052, 10, 8), skin, 0, -hipY + H * 0.045, H * 0.035);
      foot.scale.set(0.95, 0.55, 1.7);
      const sandal = part(
        new THREE.BoxGeometry(H * 0.105, H * 0.032, H * 0.21), toon("#7a4a26"),
        0, -hipY + H * 0.016, H * 0.045, 1.06,
      );
      leg.add(foot, sandal);
      this.body.add(leg);
    }
    // rok / sarung untuk warga perempuan
    if (style.skirt) {
      const skirt = part(
        new THREE.CylinderGeometry(H * 0.165, H * 0.245, H * 0.3, 18), pants, 0, H * 0.335, 0, 1.045,
      );
      skirt.scale.z = 0.82;
      const hem = part(
        new THREE.TorusGeometry(H * 0.245, H * 0.014, 6, 24), toon(shadeOf(style.pants, 0.75)),
        0, H * 0.19, 0,
      );
      hem.rotation.x = Math.PI / 2;
      hem.scale.y = 0.82;
      this.body.add(skirt, hem);
    }

    // ----- badan: kemeja/jaket bervolume, kerah, kancing, saku dada -----
    const torso = part(
      new THREE.CylinderGeometry(H * 0.138, H * 0.158, H * 0.345, 18), shirt, 0, H * 0.535, 0, 1.05,
    );
    torso.scale.z = 0.74;
    const belly = part(new THREE.SphereGeometry(H * 0.15, 18, 12), shirt, 0, H * 0.42, 0, 1.05);
    belly.scale.set(1, 0.72, 0.76);
    const collar = part(
      new THREE.TorusGeometry(H * 0.088, H * 0.026, 8, 20), shirtDark, 0, H * 0.7, 0, 1.12,
    );
    collar.rotation.x = Math.PI / 2 - 0.18;
    collar.scale.y = 0.8;
    // garis kancing depan + kancing + saku
    const placket = part(new THREE.BoxGeometry(H * 0.016, H * 0.24, H * 0.012), shirtDark, 0, H * 0.56, H * 0.122);
    this.body.add(torso, belly, collar, placket);
    for (const by of [0.64, 0.565, 0.49]) {
      const btn = part(new THREE.SphereGeometry(H * 0.014, 8, 6), toon("#241a12"), 0, H * by, H * 0.128);
      this.body.add(btn);
    }
    const pocket = part(
      new THREE.BoxGeometry(H * 0.085, H * 0.095, H * 0.016), shirtDark, H * 0.082, H * 0.585, H * 0.105,
    );
    pocket.rotation.y = 0.35;
    this.body.add(pocket);
    // trim pakaian beda jelas tiap karakter (revisi 17 Des 21:38):
    // panel dada + sabuk warna kontras khas masing-masing
    if (style.trim) {
      const trimMat = toon(style.trim);
      const chest = part(new THREE.BoxGeometry(H * 0.11, H * 0.26, H * 0.014), trimMat, 0, H * 0.565, H * 0.118);
      const belt = part(new THREE.CylinderGeometry(H * 0.165, H * 0.17, H * 0.055, 18), trimMat, 0, H * 0.405, 0, 1.03);
      belt.scale.z = 0.76;
      this.body.add(chest, belt);
    }
    // leher
    this.body.add(part(new THREE.CylinderGeometry(H * 0.05, H * 0.058, H * 0.09, 10), skin, 0, H * 0.705, 0));

    // ----- lengan (poros di bahu, berayun berlawanan dengan kaki) -----
    for (const side of [-1, 1]) {
      const arm = side < 0 ? this.armL : this.armR;
      arm.position.set(side * H * 0.172, shoulderY, 0);
      const sleeve = part(
        new THREE.CapsuleGeometry(H * 0.047, H * 0.19, 4, 10), shirt, 0, -H * 0.135, 0, 1.1,
      );
      const cuff = part(
        new THREE.CylinderGeometry(H * 0.05, H * 0.05, H * 0.045, 10), shirtDark, 0, -H * 0.245, 0,
      );
      const hand = part(new THREE.SphereGeometry(H * 0.05, 12, 10), skin, 0, -H * 0.305, 0, 1.1);
      hand.scale.set(0.82, 1.18, 0.55); // telapak oval rapi, bukan bola
      const thumb = part(new THREE.SphereGeometry(H * 0.02, 8, 6), skin, -side * H * 0.038, -H * 0.295, H * 0.018, 1.1);
      thumb.scale.set(0.7, 1.25, 0.7);
      arm.add(sleeve, cuff, hand, thumb);
      this.body.add(arm);
    }

    // ----- kepala bervolume: wajah terbaca dari depan, rambut/penutup dari segala sisi -----
    this.head.position.set(0, H * 0.7, 0);
    const headR = H * 0.142; // revisi karakter 17 Des 21:38: proporsi rapi
    const headCY = H * 0.145;
    const skull = part(new THREE.SphereGeometry(headR, 24, 18), skin, 0, headCY, 0, 1.045);
    skull.scale.set(0.96, 1.02, 0.94);
    this.head.add(skull);
    for (const side of [-1, 1]) {
      const ear = part(
        new THREE.SphereGeometry(H * 0.038, 10, 8), skin, side * headR * 0.94, headCY - H * 0.01, 0, 1.12,
      );
      ear.scale.set(0.5, 1, 0.8);
      this.head.add(ear);
      // mata + kilau, alis (tanpa pipi merona/bintil wajah — koreksi pengguna 17 Des 01:44)
      const eyeWhite = part(
        new THREE.SphereGeometry(H * 0.03, 12, 10), toon("#ffffff"),
        side * H * 0.054, headCY + H * 0.014, headR * 0.84, 1.06,
      );
      eyeWhite.scale.set(0.9, 1.3, 0.5);
      const eye = part(
        new THREE.SphereGeometry(H * 0.015, 10, 8), toon("#241a12"),
        side * H * 0.054, headCY + H * 0.012, headR * 0.94,
      );
      eye.scale.set(1, 1.35, 0.55);
      this.head.add(eyeWhite);
      const glint = part(
        new THREE.SphereGeometry(H * 0.006, 6, 5), toon("#ffffff"),
        side * H * 0.056 + H * 0.006, headCY + H * 0.022, headR * 0.93,
      );
      const brow = part(
        new THREE.BoxGeometry(H * 0.056, H * 0.016, H * 0.012), hair,
        side * H * 0.057, headCY + H * 0.052, headR * 0.86,
      );
      brow.rotation.z = -side * 0.14;
      brow.rotation.y = side * 0.3;
      this.head.add(eye, glint, brow);
    }
    const nose = part(new THREE.SphereGeometry(H * 0.02, 10, 8), skin, 0, headCY - H * 0.028, headR * 0.95);
    nose.scale.set(0.8, 1.1, 0.8);
    const mouth = part(
      new THREE.TorusGeometry(H * 0.042, H * 0.011, 6, 16, Math.PI), toon("#7c3f2a"),
      0, headCY - H * 0.062, headR * 0.88,
    );
    mouth.rotation.z = Math.PI;
    mouth.rotation.x = -0.15;
    this.head.add(nose, mouth);

    // ----- penutup kepala -----
    if (style.hat === "caping") {
      // caping kecil miring ke belakang sebagai SATU grup (kerucut+rim+
      // cincin anyaman ikut miring bersama, wajah bebas)
      const capGroup = new THREE.Group();
      capGroup.position.set(0, H * 0.30, -H * 0.05);
      capGroup.rotation.x = -0.32;
      const caping = part(
        new THREE.ConeGeometry(H * 0.215, H * 0.15, 28, 1, true),
        toon(style.hatColor), 0, H * 0.035, 0, 1.03,
      );
      caping.material = caping.material.clone();
      caping.material.side = THREE.DoubleSide;
      const rim = part(
        new THREE.TorusGeometry(H * 0.215, H * 0.012, 6, 36), toon(shadeOf(style.hatColor, 0.72)),
        0, -H * 0.038, 0,
      );
      rim.rotation.x = Math.PI / 2;
      capGroup.add(caping, rim);
      for (const [ry, rr] of [[-0.008, 0.162], [0.022, 0.108]]) {
        const ring = part(
          new THREE.TorusGeometry(H * rr, H * 0.007, 5, 32), toon(shadeOf(style.hatColor, 0.8)),
          0, H * ry, 0,
        );
        ring.rotation.x = Math.PI / 2;
        capGroup.add(ring);
      }
      this.head.add(capGroup);
      for (const side of [-1, 1]) { // tali dagu
        const strap = part(
          new THREE.CylinderGeometry(H * 0.006, H * 0.006, H * 0.17, 5), toon("#8a5a34"),
          side * H * 0.13, H * 0.1, H * 0.02,
        );
        strap.rotation.z = side * 0.22;
        this.head.add(strap);
      }
    } else if (style.hat === "peci") {
      const peci = part(
        new THREE.CylinderGeometry(H * 0.118, H * 0.132, H * 0.115, 20), toon(style.hatColor),
        0, headCY + H * 0.118, -H * 0.008, 1.05,
      );
      peci.rotation.x = -0.07;
      const peciBand = part(
        new THREE.CylinderGeometry(H * 0.134, H * 0.136, H * 0.02, 20),
        toon(shadeOf(style.hatColor, 1.5)), 0, headCY + H * 0.068, -H * 0.004,
      );
      this.head.add(peci, peciBand);
    } else if (style.hat === "hijab") {
      // Hijab wajar (koreksi pengguna 17 Des 21:53): kain menutup rambut,
      // telinga, leher, dan dada atas; bukaan wajah oval rapi, bukan bola/
      // silinder yang menelan wajah dan badan. Permukaan parametrik dibuka
      // di depan wajah lalu menutup lagi di bawah dagu menjadi drape dada
      // berlipat halus. Seluruhnya anak grup kepala, jadi mengikuti gerak
      // kepala tanpa menembus wajah.
      const hijabMat = toon(style.hatColor).clone();
      hijabMat.side = THREE.DoubleSide;
      const rows: [number, number, number, number, number][] = [
        [0.158, 0.018, 0.018, 0.00, -0.012],
        [0.140, 0.088, 0.084, 0.34, -0.014],
        [0.105, 0.136, 0.128, 0.60, -0.016],
        [0.055, 0.158, 0.148, 0.76, -0.018],
        [0.000, 0.165, 0.154, 0.82, -0.020],
        [-0.060, 0.168, 0.156, 0.72, -0.020],
        [-0.120, 0.176, 0.160, 0.38, -0.020],
        [-0.180, 0.188, 0.166, 0.08, -0.020],
        [-0.240, 0.198, 0.172, 0.00, -0.020],
        [-0.290, 0.205, 0.176, 0.00, -0.020],
      ];
      const seg = 56;
      const pos: number[] = [];
      const idx: number[] = [];
      rows.forEach(([ry, rx, rz, open, cz], r) => {
        for (let i = 0; i <= seg; i++) {
          const a = open + (Math.PI * 2 - open * 2) * (i / seg);
          const fold = 1 + Math.sin(a * 7 - r * 0.65) * 0.011 * (r / (rows.length - 1));
          pos.push(
            Math.sin(a) * rx * fold * H,
            ry * H,
            (cz + Math.cos(a) * rz * fold) * H,
          );
        }
      });
      for (let r = 0; r < rows.length - 1; r++) {
        for (let i = 0; i < seg; i++) {
          const a = r * (seg + 1) + i;
          const b = a + seg + 1;
          idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
      const hijabGeo = new THREE.BufferGeometry();
      hijabGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      hijabGeo.setIndex(idx);
      hijabGeo.computeVertexNormals();
      const hijab = part(hijabGeo, hijabMat, 0, headCY, 0, 1.022);
      this.head.add(hijab);
      // Tepi bukaan wajah oval: garis kain rapi mengelilingi dahi, pipi, dagu.
      const rimPts: THREE.Vector3[] = [];
      for (let r = 1; r <= 6; r++) {
        const [ry, rx, rz, open, cz] = rows[r]!;
        rimPts.push(new THREE.Vector3(
          Math.sin(open) * rx * H, headCY + ry * H,
          (cz + Math.cos(open) * rz + 0.004) * H,
        ));
      }
      for (let r = 6; r >= 1; r--) {
        const [ry, rx, rz, open, cz] = rows[r]!;
        rimPts.push(new THREE.Vector3(
          -Math.sin(open) * rx * H, headCY + ry * H,
          (cz + Math.cos(open) * rz + 0.004) * H,
        ));
      }
      const faceRim = part(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(rimPts, true), 72, H * 0.009, 7, true,
        ),
        toon(shadeOf(style.hatColor, 0.8)),
      );
      this.head.add(faceRim);
      // Lipatan drape dada: tiga garis kain halus dari bawah dagu ke hem.
      for (const fx of [-0.058, 0, 0.058]) {
        const foldPts = [
          new THREE.Vector3(fx * 0.55 * H, headCY - H * 0.155, H * 0.143),
          new THREE.Vector3(fx * 0.85 * H, headCY - H * 0.225, H * 0.154),
          new THREE.Vector3(fx * 1.15 * H, headCY - H * 0.286, H * 0.157),
        ];
        this.head.add(part(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(foldPts), 16, H * 0.0045, 6),
          toon(shadeOf(style.hatColor, 0.84)),
        ));
      }
      const drapeHem = part(
        new THREE.TorusGeometry(H * 0.205, H * 0.009, 6, 36),
        toon(shadeOf(style.hatColor, 0.8)), 0, headCY - H * 0.29, -H * 0.02,
      );
      drapeHem.rotation.x = Math.PI / 2;
      drapeHem.scale.y = 0.86;
      this.head.add(drapeHem);
    } else if (style.hat === "cap") {
      const capTop = part(
        new THREE.SphereGeometry(H * 0.162, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
        toon(style.hatColor), 0, headCY + H * 0.022, -H * 0.01, 1.04,
      );
      capTop.scale.y = 0.82;
      const brim = part(
        new THREE.CylinderGeometry(H * 0.115, H * 0.125, H * 0.018, 18), toon(shadeOf(style.hatColor, 0.82)),
        0, headCY + H * 0.062, H * 0.16, 1.05,
      );
      brim.scale.set(1, 1, 1.35);
      const button = part(
        new THREE.SphereGeometry(H * 0.02, 8, 6), toon(shadeOf(style.hatColor, 0.75)),
        0, headCY + H * 0.152, -H * 0.01,
      );
      this.head.add(capTop, brim, button);
      // rambut pendek di bawah topi (samping & belakang)
      const hairBack = part(
        new THREE.SphereGeometry(headR * 1.01, 20, 12, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.4),
        hair, 0, headCY + H * 0.01, -H * 0.012,
      );
      this.head.add(hairBack);
    } else {
      // rambut hitam berponi: tempurung atas-belakang + poni bergelombang
      const hairCap = part(
        new THREE.SphereGeometry(headR * 1.045, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
        hair, 0, headCY + H * 0.016, -H * 0.014, 1.03,
      );
      hairCap.rotation.x = -0.32;
      this.head.add(hairCap);
      for (const [fx, fy, fr] of [[-0.085, 0.088, 0.052], [-0.028, 0.104, 0.058], [0.034, 0.1, 0.056], [0.09, 0.082, 0.048]]) {
        const fringe = part(
          new THREE.SphereGeometry(H * fr, 12, 10), hair, H * fx, headCY + H * fy, headR * 0.78,
        );
        fringe.scale.set(1.15, 0.8, 0.7);
        this.head.add(fringe);
      }
      const hairBack = part(
        new THREE.SphereGeometry(headR * 1.02, 20, 12, 0, Math.PI * 2, Math.PI * 0.4, Math.PI * 0.42),
        hair, 0, headCY + H * 0.012, -H * 0.016,
      );
      this.head.add(hairBack);
    }
    this.body.add(this.head);
  }

  /** Arah hadap tujuan (radian, 0 = +Z); putaran dihaluskan di update. */
  faceToward(heading) {
    this.targetHeading = heading;
  }
  snapHeading(heading) {
    this.heading = heading;
    this.targetHeading = heading;
    this.group.rotation.y = heading;
  }

  /**
   * Per frame: posisi dunia, fase jalan, seberapa kencang bergerak (0..1),
   * dan lambaian tangan (0..1, untuk Pak Darto menyapa).
   */
  update(x,z,walkPhase,moving,t,dt,wave=0,calm=false) {
    this.group.position.set(x, 0, z);
    // putar badan ke arah jalan lewat busur terpendek
    let diff = this.targetHeading - this.heading;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    const turn = calm ? 5 : 11;
    this.heading += diff * Math.min(1, dt * turn);
    this.group.rotation.y = this.heading;

    const target = calm ? moving * 0.4 : moving;
    this.walkBlend += (target - this.walkBlend) * Math.min(1, dt * 9);
    this.waveBlend += (wave - this.waveBlend) * Math.min(1, dt * 6);
    const w = this.walkBlend;
    const swing = Math.sin(walkPhase) * 0.68 * w;
    const idleSway = Math.sin(t * 1.9 + this.phaseSeed) * 0.045 * (1 - w);

    this.legL.rotation.x = -swing;
    this.legR.rotation.x = swing;
    this.armL.rotation.x = swing * 0.82 + idleSway;
    this.armL.rotation.z = -0.15 - Math.abs(Math.cos(walkPhase)) * 0.05 * w;
    // lengan kanan: ayun jalan, atau melambai menyapa
    const waveArmX = -0.25 + Math.sin(t * 7.5) * 0.14;
    const waveArmZ = 2.62 + Math.sin(t * 7.5) * 0.38;
    this.armR.rotation.x = (-swing * 0.82 - idleSway) * (1 - this.waveBlend) + waveArmX * this.waveBlend;
    this.armR.rotation.z = (0.15 + Math.abs(Math.cos(walkPhase)) * 0.05 * w) * (1 - this.waveBlend)
      + waveArmZ * this.waveBlend;

    // badan: memantul & bergoyang saat jalan, bernapas saat diam
    const bob = Math.abs(Math.sin(walkPhase)) * 0.14 * w
      + Math.sin(t * 2.1 + this.phaseSeed) * 0.022 * (1 - w);
    this.body.position.y = bob;
    this.body.rotation.z = Math.sin(walkPhase) * 0.055 * w + idleSway * 0.35;
    this.body.rotation.x = 0.09 * w;
    this.head.rotation.y = Math.sin(t * 0.55 + this.phaseSeed) * 0.16 * (1 - w) * (1 - this.waveBlend);
    this.head.rotation.z = Math.sin(walkPhase) * 0.04 * w;
  }

  pose(p={}) {
    if(p.armL){this.armL.rotation.x=p.armL[0];this.armL.rotation.z=p.armL[1];}
    if(p.armR){this.armR.rotation.x=p.armR[0];this.armR.rotation.z=p.armR[1];}
    if(p.legL)this.legL.rotation.x=p.legL;
    if(p.legR)this.legR.rotation.x=p.legR;
    if(p.head){this.head.rotation.x=p.head[0]||0;this.head.rotation.y=p.head[1]||0;this.head.rotation.z=p.head[2]||0;}
    if(p.lean)this.body.rotation.x=p.lean;
    if(p.y)this.body.position.y=p.y;
    if(p.crouch){this.body.position.y=-p.crouch;this.legL.rotation.x=-p.crouch*1.6;this.legR.rotation.x=-p.crouch*1.6;}
  }
  /** Pose duduk di motor: kaki menekuk ke depan, tangan ke setang. */
  updateSeated(t, calmPose = false) {
    this.legL.rotation.x = -1.18;
    this.legR.rotation.x = -1.18;
    const vib = calmPose ? 0.012 : 0.02;
    this.armL.rotation.x = -0.98 + Math.sin(t * (calmPose ? 1.6 : 13)) * vib;
    this.armR.rotation.x = -0.98 + Math.cos(t * (calmPose ? 1.4 : 13)) * vib;
    this.armL.rotation.z = -0.32;
    this.armR.rotation.z = 0.32;
    this.body.position.y = calmPose
      ? Math.sin(t * 1.8 + this.phaseSeed) * 0.02
      : Math.abs(Math.sin(t * 17)) * 0.03;
    this.body.rotation.x = calmPose ? 0.05 : 0.14;
    this.head.rotation.y = Math.sin(t * 0.7 + this.phaseSeed) * 0.22;
  }
}

const BP_T0=[0, 4.74, 9.69, 13.56, 19.04, 23.83, 29.23, 34.43, 38.7, 43.04, 48.34, 54.07, 59.83, 65.52, 72.56];const BP_TRIG=[0.864, 5.853, 11.024, 15.706, 20.462, 24.206, 29.723, 34.695, 39.28, 44.126, 48.638, 57.164, 62.383, 67.168, 72.52];
let taStage: any = null;
let taGroup: any = null;
let taPanel = -1;
function taInit(w: any) {
  taStage = CT.stage(w, { light: "day" });
  return taStage;
}
function taFrame(t: number, u: number, shot: any) {
  const idx = Math.max(0, PANELS.findIndex((p: any) => p.id === shot.id));
  if (idx !== taPanel) {
    taPanel = idx;
    if (taGroup) taStage.scene.remove(taGroup);
    taGroup = new THREE.Group();
    taGroup.scale.setScalar(0.6);
    ACTORS = []; FX = [];
    PANELS[idx].build(taGroup);
    taStage.scene.add(taGroup);
  }
  const cam = PANELS[idx].cam;
  taStage.light("day", { view: [cam[1][0] - cam[0][0], cam[1][2] - cam[0][2]] });
  const skyMesh: any = taStage.scene.children.find((c: any) => c.material && c.material.uniforms && c.material.uniforms.c0);
  if (skyMesh) {
    const u = skyMesh.material.uniforms;
    ["#d8f2fc", "#bfe6f8", "#93d2f4", "#6fc3f2", "#5db4ec"].forEach((h, i) => u["c" + i].value.set(h));
  }
  if (taStage.scene.fog) taStage.scene.fog.color.set("#c4e8f7");
  // Kamera kata pemicu: slide cepat 0,35 dtk tiba tepat di kata pemicu
  // panel lalu tahan. Timing still sementara 7 dtk/panel; trigger
  // disinkron ulang dari VO nyata setelah still disetujui.
  const trig = BP_TRIG[idx];
  const k = Math.max(0, Math.min(1, (t - (trig - 0.35)) / 0.35));
  const e = k * k * (3 - 2 * k);
  const off = 1 - e;
  const pos = [cam[0][0] + off * 2.4, cam[0][1] + off * 0.7, cam[0][2] + off * 3.0];
  actFrame(idx, Math.max(0, t - BP_T0[idx])); // akting sesuai cerita tiap frame
  taStage.look(pos, cam[1], 38);
  taStage.dof(0);
}
