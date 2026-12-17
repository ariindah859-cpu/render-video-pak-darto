// Dunia BOTOL-BENIH (tahap STILL, sebelum VO): teras Pak Darto rak botol
// kaca berlabel nama orang, kebun kacang panjang/cabai/kenikir, pekarangan
// Tetangga BANJIR, twist benih campur, penutup dua halaman hijau.
// DUNIA BARU (pengguna 16-17 Des): karakter 3D tampilan 2.5D dunia
// kecamatan (Character3D dari ts-spaces/dunia-kecamatan-jelajah scene3d.ts:
// Aku jaket #15803d, Darto caping anyaman baju #2f7d33, Tetangga oranye
// #a84a24 topi #7a2e22) — karakter kartu 2D lama DITINGGALKAN.
// PALET PERSIS DUNIA KECAMATAN (koreksi pengguna 17 Des 01:25: warna
// still beda dengan warna di dunia): rumput #69b354/#5da244, tanah
// pekarangan #d9bd8a, genteng #b85c3e/#a9502f, dinding krem #fdf0d2,
// daun #57aa40/#68bc4c, langit #6fc3f2 horizon #d8f2fc fog #c4e8f7,
// air #4db6e2. ATAP diperbaiki (koreksi pengguna 17 Des 01:34 'bentuk
// atap rumah memang seperti itu?'): pelana prisma padat seperti roofMesh
// 'gable' dunia kecamatan, lisplang kayu keliling menutup sambungan
// atap-dinding, bubungan bulat, gable dinding, atap teras menempel
// dinding — tidak lagi slab melayang bercelah. RUMAH DIPERBESAR skala
// nyata (koreksi pengguna 17 Des 01:43): karakter 3,6 unit=±1,7 m,
// rumah lebar ±6,1 m dinding ±2,7 m bubungan ±4,1 m pintu ±0,85x2,0 m
// jendela ±1,1x1,3 m; rumah digeser mundur, kamera ditarik/diangkat,
// pohon/kelapa diskala mengimbangi. WAJAH TANPA BINTIL (koreksi 01:44):
// pipi merona bulat dihapus dari semua karakter. BANJIR diperbesar (koreksi sama): meluas memenuhi
// pekarangan+jalan, setinggi betis-lutut, hanyut/hancur lebih banyak.
// Warna cerah menarik bukan gelap bukan neon, TANPA payoff/papan/caption
// besar, label nama = tulisan kecil pada prop isi cerita. Aturan banjir
// skill 17 Des 00:14: panel banjir close-up air menggenang-mengalir beriak
// + benda hanyut (botol/kaleng/sandal/ember/ranting) + rusak/hancur
// (pot pecah/terbalik, pagar roboh, bedengan terkikis, benih basah tumpah).
// LATAR BELAKANG diisi (koreksi pengguna 17 Des 02:56: belakang kosong,
// harusnya pepohonan/hutan atau siluet rumah warga): backdrop() di base()
// semua panel — gunung/bukit, hutan berlapis, siluet rumah warga, kelapa,
// awan; tidak ada horizon hijau datar/langit kosong. Crew tetap luar frame.
// Tanpa THREE.Points, dof=0. Sumber adegan: stills-scene.js + char3d.js,
// digabung regen.py menjadi file ini.
// Still BOTOL BENIH — dunia baru: karakter 3D tampilan 2.5D dunia
// kecamatan (Character3D dari scene3d.ts, karakter kartu lama ditinggalkan),
// warna cerah menarik bukan gelap bukan neon, TANPA payoff/papan/caption.
// Aturan banjir (skill, 17 Des 00:14): panel 10 close-up air banjir jelas
// menggenang-mengalir beriak + benda hanyut + yang rusak/hancur terlihat.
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
  if (!m) { m = new THREE.MeshToonMaterial({ color: new THREE.Color(color), gradientMap }); matCache.set(key, m); }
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
  return new THREE.MeshToonMaterial({ map: t, gradientMap });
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

function M(geo, mat, x = 0, y = 0, z = 0, outline = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  if (outline) { const h = new THREE.Mesh(geo, inkMat); h.scale.setScalar(outline); m.add(h); }
  return m;
}
const box = (w, h, d, mat, x, y, z, o = 0) => M(new THREE.BoxGeometry(w, h, d), mat, x, y, z, o);
const cyl = (rt, rb, h, mat, x, y, z, o = 0, seg = 16) => M(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, o);
const sph = (r, mat, x, y, z, o = 0) => M(new THREE.SphereGeometry(r, 16, 12), mat, x, y, z, o);
const cone = (r, h, mat, x, y, z, o = 0) => M(new THREE.ConeGeometry(r, h, 14), mat, x, y, z, o);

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
function coconut(x, z, s = 1) { // acuan still 14: pelepah bulu bertingkat
  s *= 1.75; // skala nyata mengimbangi rumah besar (koreksi 17 Des 01:43)
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const trunk = cyl(0.16 * s, 0.26 * s, 4.6 * s, toon('#a87c4e'), 0, 2.3 * s, 0, 1.05);
  trunk.rotation.z = 0.06; g.add(trunk);
  for (let i = 0; i < 7; i++) {
    const ring = M(new THREE.TorusGeometry(0.2 * s, 0.025 * s, 6, 14), toon('#8a643c'), -0.06 * i * s * 0.4, (0.6 + i * 0.6) * s, 0);
    ring.rotation.x = Math.PI / 2; g.add(ring);
  }
  const top = new THREE.Group(); top.position.set(-0.28 * s, 4.65 * s, 0); g.add(top);
  for (let tier = 0; tier < 3; tier++) for (let i = 0; i < 7; i++) {
    const a = (i / 7 + tier * 0.22) * Math.PI * 2;
    const frond = new THREE.Group(); frond.rotation.y = a;
    const lift = (0.55 - tier * 0.34);
    for (let j = 0; j < 7; j++) {
      const u = j / 6, px = (0.35 + u * 1.7) * s, py = (Math.sin(u * 1.9) * 0.55 + lift * (1 - u)) * s - u * u * 0.75 * s;
      for (const side of [-1, 1]) {
        const lf = leaf(px, py, side * (0.16 + u * 0.1) * s, (0.85 - u * 0.35) * s, tier % 2 ? '#57aa40' : '#68bc4c', side * 0.8, 0.5);
        lf.rotation.z = -0.35 - u * 0.5; frond.add(lf);
      }
    }
    top.add(frond);
  }
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * 6.28;
    top.add(sph(0.21 * s, toon('#7a9a3a'), Math.cos(a) * 0.34 * s, -0.32 * s, Math.sin(a) * 0.34 * s, 1.07));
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
  const glass = new THREE.MeshToonMaterial({ color: 0xd8f2fa, gradientMap, transparent: true, opacity: 0.2 });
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
  FX.push({ kind: 'butterfly', obj: g, x, y, z, seed: x * 1.7 + z });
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
const AKU = { skin: '#e0aa72', shirt: '#15803d', pants: '#334155', hat: 'none', hatColor: '#26221f' };
const DARTO = { skin: '#b87a4e', shirt: '#2f7d33', pants: '#5b4632', hat: 'caping', hatColor: '#e0bd6e' };
const TETANGGA = { skin: '#c98a5a', shirt: '#a84a24', pants: '#263238', hat: 'cap', hatColor: '#7a2e22' };
// ---------- AKTING FILM EKSPRESIF (koreksi pengguna 17 Des 18:09) ----------
// Karakter tidak boleh diam: tiap panel koreografi pose-to-pose cepat
// tegas (aksi 3-5 frame lalu tahan, gestur tangan/kepala/badan, jalan/
// berbalik/menunjuk/mengangkat botol/menanam/menangis/tertawa sesuai
// adegan, mulut tertutup, tidak saling menembus). person() mendaftarkan
// pemeran cerita (crew z>=20 di belakang kamera TIDAK didaftarkan, tetap
// standby luar frame); actFrame(panel, waktu lokal) dipanggil bbFrame
// tiap frame. Benda hanyut banjir, benih beterbangan, dan kupu-kupu juga
// bergerak lewat FX.
let ACTORS = [];
let FX = [];
function person(style, x, z, heading = 0, pose = {}, s = 1) {
  const c = new Character3D(style, 3.6, { heading });
  c.group.position.set(x, 0, z); c.group.scale.setScalar(s);
  c.pose({ armL: [-0.12, -0.18], armR: [-0.12, 0.18], ...pose });
  if (z < 20) {
    c._base = {
      x, z, heading,
      armL: [c.armL.rotation.x, c.armL.rotation.z],
      armR: [c.armR.rotation.x, c.armR.rotation.z],
      legL: c.legL.rotation.x, legR: c.legR.rotation.x,
      head: [c.head.rotation.x, c.head.rotation.y, c.head.rotation.z],
      lean: c.body.rotation.x, bodyY: c.body.position.y,
    };
    ACTORS.push(c);
  }
  return c;
}
function holdProp(actor, prop) {
  actor._prop = prop;
  actor._propBase = { x: prop.position.x, y: prop.position.y, z: prop.position.z,
    rx: prop.rotation.x, ry: prop.rotation.y, rz: prop.rotation.z };
}
const _clamp01 = (v) => Math.max(0, Math.min(1, v));
const _smooth = (v) => { const u = _clamp01(v); return u * u * (3 - 2 * u); };
// gelombang pose-to-pose: transit cepat, tahan di ujung (bukan goyang halus)
const _snap = (lt, period, phase = 0) =>
  Math.tanh(2.4 * Math.sin((lt / period + phase) * Math.PI * 2));
// denyut aksi tegas: naik 0,12 dtk, tahan, turun
const _pulse = (lt, start, dur) =>
  _smooth((lt - start) / 0.12) * (1 - _smooth((lt - start - dur) / 0.18));
// gerak masuk sekali jalan (0->1) dengan easing tegas
const _enter = (lt, start, dur) => _smooth((lt - start) / dur);
// terapkan delta akting ke pemeran di atas pose dasar panel
function _act(c, d = {}) {
  if (!c || !c._base) return;
  const b = c._base;
  const dx = d.dx || 0, dz = d.dz || 0;
  c.group.position.set(b.x + dx, d.lift || 0, b.z + dz);
  c.group.rotation.y = b.heading + (d.turn || 0);
  const walk = d.walk || 0; // amplitudo ayun langkah saat berpindah
  const swing = walk ? Math.sin((d.walkPhase || 0)) * 0.75 : 0;
  c.legL.rotation.x = b.legL - swing + (d.legL || 0);
  c.legR.rotation.x = b.legR + swing + (d.legR || 0);
  c.armL.rotation.x = b.armL[0] + (d.armLx || 0) + swing * 0.55;
  c.armL.rotation.z = b.armL[1] + (d.armLz || 0);
  c.armR.rotation.x = b.armR[0] + (d.armRx || 0) - swing * 0.55;
  c.armR.rotation.z = b.armR[1] + (d.armRz || 0);
  c.head.rotation.x = b.head[0] + (d.headX || 0);
  c.head.rotation.y = b.head[1] + (d.headY || 0);
  c.head.rotation.z = b.head[2] + (d.headZ || 0);
  c.body.rotation.x = b.lean + (d.lean || 0);
  c.body.rotation.z = d.bodyZ || 0;
  c.body.position.y = b.bodyY + (d.bodyY || 0) + (walk ? Math.abs(Math.sin(d.walkPhase || 0)) * 0.09 : 0);
  if (c._prop && c._propBase) {
    const pb = c._propBase, shake = d.propShake || 0;
    c._prop.position.set(
      pb.x + dx + (d.propDx || 0) + (shake ? Math.sin(ltGlobal * 34) * 0.05 * shake : 0),
      pb.y + (d.lift || 0) + (d.propDy || 0) + (shake ? Math.abs(Math.sin(ltGlobal * 27)) * 0.07 * shake : 0),
      pb.z + dz + (d.propDz || 0));
    c._prop.rotation.set(pb.rx, pb.ry + (d.propSpin || 0), pb.rz + (d.propTilt || 0));
  }
}
let ltGlobal = 0;
function actFrame(idx, lt) {
  ltGlobal = lt;
  const A = ACTORS;
  const jab = _snap(lt, 0.9);            // tusukan menunjuk berulang
  const nod = _snap(lt, 1.1, 0.15);
  const shakeNo = _snap(lt, 0.55);       // geleng kepala cepat
  if (idx === 0) { // hook: Aku masuk menunjuk rak, Darto berbalik menyambut
    const e = _enter(lt, 0, 1.1);
    _act(A[0], { dx: -1.05 * (1 - e), walk: e < 1 ? 1 : 0, walkPhase: lt * 9,
      armRx: -0.25 + jab * 0.28, headY: 0.35 * _snap(lt, 2.6), bodyZ: jab * 0.05 });
    const e2 = _enter(lt, 0.7, 0.8);
    _act(A[1], { turn: -0.55 * e2 + 0.3 * _enter(lt, 2.2, 0.7),
      armRx: -0.9 * e2 + _snap(lt, 1.3, 0.3) * 0.35, armRz: 0.5 * e2,
      headY: -0.3 * e2, bodyY: Math.abs(_snap(lt, 1.3, 0.3)) * 0.05 });
  } else if (idx === 1) { // aturan: Aku menyusuri meja menunjuk tiap botol
    const step = _enter(lt, 0.2, 4.6);
    _act(A[0], { dx: step * 2.6, walk: (lt > 0.2 && lt < 4.8) ? 0.8 : 0, walkPhase: lt * 8,
      armRx: jab * 0.3, armRz: _snap(lt, 1.7) * 0.45, headY: _snap(lt, 1.7, 0.1) * 0.4,
      headX: 0.12 * nod, bodyZ: _snap(lt, 1.7) * 0.06 });
  } else if (idx === 2) { // menuduh: Tetangga maju menuding, Darto mundur tangan terangkat
    const e = _enter(lt, 0, 1.0);
    _act(A[0], { dx: 0.85 * e, walk: e < 1 ? 1 : 0, walkPhase: lt * 9,
      armRx: jab * 0.42, armLz: -0.5, lean: 0.14 + jab * 0.05,
      headY: shakeNo * 0.18, bodyZ: jab * 0.07 });
    const back = _enter(lt, 0.5, 0.7);
    _act(A[1], { dx: 0.55 * back, dz: -0.3 * back,
      armLx: -1.5 * back, armRx: -1.5 * back, armLz: -0.7 * back, armRz: 0.7 * back,
      headY: shakeNo * 0.3, lean: -0.1 * back,
      bodyY: _pulse(lt, 0.5, 0.4) * 0.16 });
  } else if (idx === 3) { // menabur: Darto berjalan menabur ayunan lebar, Aku mengikuti
    const travel = _snap(lt, 5.6, 0.05) * 1.15;
    _act(A[0], { dx: travel, dz: 0.85, turn: _snap(lt, 5.6, 0.3) * 0.35,
      walk: 0.75, walkPhase: lt * 7.5,
      armRx: _snap(lt, 1.15) * 0.85, armRz: _snap(lt, 1.15, 0.12) * 0.55,
      armLx: _snap(lt, 1.15, 0.5) * 0.3, lean: 0.1 + _snap(lt, 1.15) * 0.07,
      headY: _snap(lt, 1.15, 0.1) * 0.35, bodyZ: _snap(lt, 1.15) * 0.08,
      propDy: _snap(lt, 1.15, 0.5) * 0.12 });
    _act(A[1], { dx: travel * 0.8, dz: 0.55, walk: 0.7, walkPhase: lt * 7.5 + 1.2,
      armRx: jab * 0.3, headY: _snap(lt, 1.6) * 0.4, headX: 0.15 * nod });
  } else if (idx === 4) { // reveal: Darto mengangkat botol ke kamera, menepuk label
    const e = _enter(lt, 0.2, 0.9);
    _act(A[0], { dz: 0.55 * e, walk: e < 1 ? 0.6 : 0, walkPhase: lt * 8,
      armRx: -0.55 * e, armLx: -0.4 * e + _snap(lt, 0.8) * 0.3,
      headX: -0.12 * e + nod * 0.1, lean: -0.05 * e,
      propDy: 0.85 * e, propDz: 0.5 * e, propSpin: _snap(lt, 2.8) * 0.5 });
  } else if (idx === 5) { // kacang: Darto menunjuk mengikuti rambatan ke atas, bangga
    const up = _enter(lt, 0.3, 2.4);
    _act(A[0], { dx: 0.7 * _enter(lt, 0.3, 2.4), walk: lt < 2.7 ? 0.55 : 0, walkPhase: lt * 7,
      armRx: -1.15 * up + jab * 0.18, headX: -0.42 * up, lean: -0.08 * up,
      armLx: -0.35, propDy: 0.4 * up,
      bodyY: _pulse(lt, 3.2, 0.5) * 0.14 + _pulse(lt, 4.1, 0.5) * 0.14 });
  } else if (idx === 6) { // Bu Tini/Pak Haji: Aku berbalik menunjuk cabai lalu kenikir
    const side = _snap(lt, 2.2);
    _act(A[0], { dx: side * 0.85, turn: side * 0.55, walk: 0.45, walkPhase: lt * 6.5,
      armRx: jab * 0.3, armRz: side * 0.5, headY: side * 0.45,
      bodyY: Math.abs(_snap(lt, 1.1)) * 0.06, lean: 0.06 });
  } else if (idx === 7) { // nama tumbuh: Darto merayakan, lompat kecil berputar tertawa
    const hop = Math.abs(Math.sin(lt * 4.6));
    _act(A[0], { lift: hop * 0.22, turn: _snap(lt, 3.1) * 0.7,
      armLx: _snap(lt, 0.85) * 0.55, armRx: _snap(lt, 0.85, 0.5) * 0.55,
      armLz: -0.4 - hop * 0.3, armRz: 0.4 + hop * 0.3,
      headX: -0.18 + Math.sin(lt * 9) * 0.09, bodyZ: Math.sin(lt * 9) * 0.07,
      legL: hop * 0.35, legR: -hop * 0.3 });
  } else if (idx === 8) { // botol Bapak: Darto memeluk botol, Aku mendekat menunduk
    const e = _enter(lt, 0.4, 1.2);
    _act(A[0], { turn: -0.4 * _pulse(lt, 2.6, 2.2) + 0.25 * _enter(lt, 6.5, 1.2),
      armRx: -0.35 * e, armLx: -0.35 * e, headX: 0.22 * e + nod * 0.06,
      lean: 0.1 * e, bodyZ: Math.sin(lt * 1.7) * 0.045,
      propDy: 0.38 * e, propDz: -0.12 * e });
    const e2 = _enter(lt, 1.2, 1.6);
    _act(A[1], { dx: 0.8 * e2, walk: e2 < 1 ? 0.6 : 0, walkPhase: lt * 7,
      armLx: -0.8 * e2, armRx: -0.8 * e2, headX: 0.3 * e2, lean: 0.12 * e2 });
  } else if (idx === 9) { // BANJIR: Tetangga mengarungi air panik, tangan melambai
    const wade = _enter(lt, 0, 6.5);
    _act(A[0], { dx: -2.6 * wade, dz: 0.9 * wade, turn: 0.5 * wade,
      walk: 1, walkPhase: lt * 6.2,
      legL: Math.max(0, Math.sin(lt * 6.2)) * 0.55, legR: Math.max(0, -Math.sin(lt * 6.2)) * 0.55,
      armLx: _snap(lt, 0.7) * 0.8, armRx: _snap(lt, 0.7, 0.5) * 0.8,
      armLz: -0.55, armRz: 0.55, headY: shakeNo * 0.45, headX: 0.15,
      lean: 0.14, bodyZ: Math.sin(lt * 6.2) * 0.09 });
  } else if (idx === 10) { // benih basah: Tetangga berlutut menyendok, menangis mengusap mata
    const kneel = _enter(lt, 0.2, 0.9);
    const wipe = _pulse(lt, 2.4, 1.1) + _pulse(lt, 4.3, 1.1);
    _act(A[0], { bodyY: -0.55 * kneel, legL: -0.9 * kneel, legR: -0.55 * kneel,
      lean: 0.3 * kneel - 0.12 * wipe,
      armLx: _snap(lt, 1.3) * 0.55 - 1.15 * wipe, armRx: _snap(lt, 1.3, 0.5) * 0.55 - 1.15 * wipe,
      armLz: 0.35 * wipe, armRz: -0.35 * wipe,
      headX: 0.25 * kneel - 0.3 * wipe, headY: shakeNo * 0.22,
      bodyZ: Math.sin(lt * 7.5) * 0.05 });
  } else if (idx === 11) { // membagi: Darto menuang ke tangan Tetangga, Tetangga membungkuk terima kasih
    const pour = _snap(lt, 2.6, 0.1);
    _act(A[0], { dx: 0.45 * _enter(lt, 0.3, 1.0), turn: 0.3,
      armRx: -0.5 + pour * 0.55, armRz: pour * 0.4, armLx: _snap(lt, 1.3) * 0.3,
      headY: 0.25, headX: 0.12 * nod, lean: 0.08 });
    const bow = _pulse(lt, 2.8, 1.4) + _pulse(lt, 6.2, 1.4);
    _act(A[1], { dx: -0.45 * _enter(lt, 0.3, 1.0), turn: -0.3,
      armLx: -0.35 + _snap(lt, 2.6, 0.6) * 0.25, armRx: -0.35 - _snap(lt, 2.6, 0.6) * 0.25,
      lean: 0.38 * bow, headX: 0.35 * bow, bodyY: -0.12 * bow });
  } else if (idx === 12) { // menanam bersama: menggali-menekan tanah bergeser sepanjang bedengan
    const dig = _snap(lt, 1.05);
    const travel = _enter(lt, 0.4, 5.2) * 1.5;
    _act(A[0], { dx: travel, walk: 0.35, walkPhase: lt * 5,
      armRx: dig * 0.75, armLx: -dig * 0.4, lean: 0.16 + dig * 0.14,
      headX: 0.2 + dig * 0.12, bodyY: -Math.abs(dig) * 0.1 });
    const dig2 = _snap(lt, 1.05, 0.5);
    _act(A[1], { dx: travel, walk: 0.35, walkPhase: lt * 5 + 1,
      armLx: dig2 * 0.75, armRx: -dig2 * 0.4, lean: 0.16 + dig2 * 0.14,
      headX: 0.2 + dig2 * 0.12, headY: _pulse(lt, 3.4, 0.9) * -0.5,
      bodyY: -Math.abs(dig2) * 0.1 });
  } else if (idx === 13) { // twist: Tetangga menuang mengguncang botol, tertawa bangga berputar
    const shake = _pulse(lt, 0.4, 3.4) + _pulse(lt, 5.2, 3.0);
    _act(A[0], { turn: _snap(lt, 4.4) * 0.5, lift: Math.abs(Math.sin(lt * 5.2)) * 0.1 * shake,
      armRx: _snap(lt, 0.6) * 0.5, armLx: jab * 0.4, armLz: -0.5,
      headX: -0.3 * shake + Math.sin(lt * 10) * 0.08, bodyZ: Math.sin(lt * 10) * 0.06,
      propShake: shake, propTilt: _snap(lt, 0.6) * 0.22 });
  } else if (idx === 14) { // dua halaman: saling melambai, lompat merayakan ke kamera
    const wave = _snap(lt, 0.75);
    const hop = Math.abs(Math.sin(lt * 4.2));
    _act(A[0], { lift: hop * 0.16, turn: 0.35 * _snap(lt, 2.4),
      armRx: wave * 0.6, armRz: 0.45, armLx: jab * 0.35,
      headY: 0.3 * _snap(lt, 2.4), bodyZ: Math.sin(lt * 8.4) * 0.05 });
    _act(A[1], { lift: Math.abs(Math.cos(lt * 4.2)) * 0.16, turn: -0.35 * _snap(lt, 2.4),
      armLx: -wave * 0.6, armLz: -0.45, armRx: -jab * 0.35,
      headY: -0.3 * _snap(lt, 2.4), bodyZ: -Math.sin(lt * 8.4) * 0.05 });
  }
  // FX bergerak: kupu-kupu terbang, benih jatuh berulang, hanyut banjir
  for (const f of FX) {
    if (f.kind === 'butterfly') {
      f.obj.position.set(f.x + Math.sin(lt * 0.9 + f.seed) * 0.85,
        f.y + Math.sin(lt * 2.6 + f.seed) * 0.28, f.z + Math.cos(lt * 0.7 + f.seed) * 0.4);
      f.obj.rotation.y = Math.cos(lt * 0.9 + f.seed) * 0.9;
      const flap = 0.25 + Math.abs(Math.sin(lt * 13 + f.seed)) * 0.85;
      if (f.obj.children[0]) f.obj.children[0].rotation.z = -flap;
      if (f.obj.children[1]) f.obj.children[1].rotation.z = flap;
    } else if (f.kind === 'seedfall') {
      const u = (lt * f.speed + f.seed) % 1;
      f.obj.position.set(f.x + u * f.dx, f.y - u * f.dy, f.z);
      f.obj.visible = u < 0.92;
    } else if (f.kind === 'drift') {
      const u = ((lt * f.speed + f.seed) % 1.6) - 0.8;
      f.obj.position.set(f.x + u * f.dx, f.y + Math.sin(lt * 2.2 + f.seed * 9) * 0.06, f.z + u * f.dz);
      f.obj.rotation.z = f.rz + Math.sin(lt * 1.8 + f.seed * 7) * 0.14;
      f.obj.rotation.y = f.ry + Math.sin(lt * 0.9 + f.seed * 5) * 0.25;
    }
  }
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
    const r = (i === 6 ? 0 : 0.98 + rnd(i + 3) * 0.48) * s;
    const c = sph((1.22 + rnd(i + 7) * 0.48) * s, toon(tones[i % tones.length]),
      Math.cos(a) * r, (5.6 + rnd(i + 11) * 1.5 + (i === 6 ? 1.15 : 0)) * s, Math.sin(a) * r * 0.55, 0);
    c.scale.y = 0.86; g.add(c);
  }
  return g;
}
function bgCoconut(x, z, s) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const trunk = cyl(0.17 * s, 0.28 * s, 7.6 * s, toon('#a87c4e'), 0, 3.8 * s, 0, 0, 10);
  trunk.rotation.z = 0.05; g.add(trunk);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2;
    const frond = leaf(Math.cos(a) * 1.55 * s, (7.85 - Math.abs(Math.sin(a)) * 0.35) * s,
      Math.sin(a) * 0.8 * s, 2.5 * s, i % 2 ? '#4e9b4a' : '#579a4c', -a, 0.45);
    frond.rotation.z = -0.42; g.add(frond);
  }
  for (let i = 0; i < 4; i++)
    g.add(sph(0.24 * s, toon('#7a9a3a'), Math.cos(i * 1.7) * 0.34 * s, 7.35 * s, Math.sin(i * 1.7) * 0.3 * s));
  return g;
}
function bgHouse(x, z, s, ry, wall, roof) {
  // Siluet rumah warga: badan + atap pelana prisma padat + jendela/pintu,
  // kedalaman dangkal supaya tidak menembus lapisan pohon di depannya.
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const W = 9.6 * s, D = 4.2 * s, wallH = 4.9 * s, roofH = 2.7 * s, over = 0.8 * s;
  g.add(box(W, wallH, D, toon(wall), 0, wallH / 2, 0));
  const tri = new THREE.Shape();
  tri.moveTo(-D / 2 - over, 0); tri.lineTo(D / 2 + over, 0); tri.lineTo(0, roofH); tri.closePath();
  const prismGeo = new THREE.ExtrudeGeometry(tri, { depth: W + over * 2, bevelEnabled: false });
  prismGeo.translate(0, 0, -(W + over * 2) / 2);
  const prism = M(prismGeo, toon(roof), 0, wallH, 0);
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
  for (let i = 0; i < 9; i++)
    g.add(bgTree(-11.2 + i * 2.8, -27 - (i % 2) * 1.6, 1.34 + rnd(i * 7) * 0.3, farTones[i % 3]));
  g.add(bgCoconut(-6.4, -26.2, 1.28), bgCoconut(6.9, -26.6, 1.38));
  // siluet rumah warga (z=-22,5) di antara hutan jauh dan hutan tengah
  g.add(bgHouse(-7.9, -22.5, 1.1, 0.16, '#f3e5c3', '#a9502f'));
  g.add(bgHouse(0.4, -23.4, 1.18, -0.05, '#fdf0d2', '#b85c3e'));
  g.add(bgHouse(8.3, -22.5, 1.13, -0.16, '#f7e8c8', '#9c5638'));
  // hutan tengah (z=-18,5), di depan rumah warga, di belakang set
  for (let i = 0; i < 8; i++)
    g.add(bgTree(-9.8 + i * 2.8, -18.5 - (i % 2) * 1.1, 0.94 + rnd(i * 5 + 2) * 0.26, farTones[(i + 1) % 3]));
  g.add(bgCoconut(-4.9, -17.8, 1.05), bgCoconut(5.2, -18.1, 1.12));
  // pohon sisi dekat (tepi frame) membingkai adegan
  g.add(bgTree(-11.6, -14.5, 1.28, '#579a4c'), bgTree(11.8, -14.8, 1.34, '#4e8f4a'));
  g.add(bgTree(-13.4, -17.5, 1.5, '#478547'), bgTree(13.6, -17.8, 1.55, '#579a4c'));
  // semak/pagar hijau di kaki hutan+rumah warga: mengikat batang ke tanah
  // dan mengisi celah rumput antara pagar set dan latar
  for (let i = 0; i < 15; i++) {
    const bush = sph(0.72 + rnd(i * 3) * 0.3, toon(i % 2 ? '#478547' : '#579a4c'),
      -11.2 + i * 1.6, 0.42, -17.1 - (i % 2) * 0.7);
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
function floodSet(scene) {
  // genangan air banjir: permukaan bergelombang cokelat-biru beriak
  const geo = new THREE.PlaneGeometry(27, 20, 64, 44);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i), py = pos.getY(i);
    pos.setZ(i, Math.sin(px * 1.4 + py * 0.7) * 0.09 + Math.cos(py * 2.2 - px * 0.5) * 0.07);
  }
  geo.computeVertexNormals();
  const water = new THREE.Mesh(geo, new THREE.MeshToonMaterial({
    color: 0x4db6e2, gradientMap, transparent: true, opacity: 0.9,
  }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0.82, 2.6);
  water.receiveShadow = true; scene.add(water);
  // arus: garis buih memanjang searah aliran + cincin riak
  for (let i = 0; i < 44; i++) {
    const fx = -11 + rnd(i * 3) * 22, fz = -4.5 + rnd(i + 51) * 12;
    const foam = sph(0.3, new THREE.MeshBasicMaterial({ color: 0xeaf7fb, transparent: true, opacity: 0.16 }), fx, 0.9, fz);
    foam.scale.set(1.6 + rnd(i) * 1.4, 0.05, 0.3); foam.rotation.y = -0.32 + (rnd(i + 8) - .5) * 0.3;
    foam.castShadow = false; scene.add(foam);
  }
  for (let i = 0; i < 12; i++) {
    const ring = M(new THREE.TorusGeometry(0.32 + rnd(i) * 0.4, 0.028, 6, 26),
      new THREE.MeshBasicMaterial({ color: 0xdff4fa, transparent: true, opacity: 0.35 }),
      -10 + rnd(i * 7) * 20, 0.92, -4 + rnd(i + 33) * 11);
    ring.rotation.x = Math.PI / 2; ring.scale.y = 0.62; ring.castShadow = false; scene.add(ring);
  }
  // HANYUT: botol benih miring, kaleng, sandal, ember terbalik, ranting berdaun
  const fb = bottle('', 'cabai', 0.95, 0.5);
  fb.position.set(-2.7, 0.82, 2.6); fb.rotation.set(1.25, 0.4, 0.5); scene.add(fb);
  const fb2 = bottle('', 'kacang', 0.8, 0.4);
  fb2.position.set(3.9, 0.78, 0.4); fb2.rotation.set(-1.35, -0.3, -0.4); scene.add(fb2);
  const can = cyl(0.3, 0.3, 0.72, toon('#c0c8cc'), 1.15, 0.9, 3.5, 1.06, 16);
  can.rotation.set(Math.PI / 2 - 0.25, 0, 0.7); scene.add(can);
  scene.add(cyl(0.31, 0.31, 0.2, toon('#d92b20'), 1.15, 0.9, 3.5, 0, 16)).children;
  const canBand = scene.children[scene.children.length - 1];
  canBand.rotation.copy(can.rotation);
  const sandal = new THREE.Group(); sandal.position.set(-0.9, 0.9, 4.35); sandal.rotation.y = 0.7;
  const sole = box(0.34, 0.08, 0.92, toon('#2563eb'), 0, 0, 0, 1.06); sandal.add(sole);
  for (const sz of [-0.18, 0.22]) {
    const strap = M(new THREE.TorusGeometry(0.17, 0.045, 6, 14, Math.PI), toon('#f2c14e'), 0, 0.05, sz, 1.08);
    strap.rotation.y = Math.PI / 2; sandal.add(strap);
  }
  scene.add(sandal);
  const ember = new THREE.Group(); ember.position.set(2.9, 0.85, 4.5); ember.rotation.set(0.45, 0.3, 1.05); // miring terbawa arus, badan+bibir+gagang terbaca
  ember.add(cyl(0.56, 0.42, 0.9, toon('#2563eb'), 0, 0, 0, 1.05, 18));
  ember.add(cyl(0.575, 0.575, 0.16, toon('#f7fafc'), 0, 0.18, 0, 0, 18)); // garis putih badan ember
  const emberRim = M(new THREE.TorusGeometry(0.56, 0.06, 8, 22), toon('#1d4ed8'), 0, 0.46, 0, 1.05);
  emberRim.rotation.x = Math.PI / 2; ember.add(emberRim);
  ember.add(cyl(0.5, 0.5, 0.05, toon('#7cc8e2'), 0, 0.44, 0, 0, 18)); // air di mulut ember terbuka
  const handle = M(new THREE.TorusGeometry(0.52, 0.045, 6, 20, Math.PI), toon('#334155'), 0, 0.46, 0);
  ember.add(handle); scene.add(ember);
  const branch = new THREE.Group(); branch.position.set(-4.6, 0.9, 0.6); branch.rotation.y = -0.5;
  const br = cyl(0.07, 0.11, 2.6, toon('#7d5228'), 0, 0, 0, 1.06, 8);
  br.rotation.z = Math.PI / 2 - 0.12; branch.add(br);
  for (let i = 0; i < 8; i++) branch.add(leaf(-1 + i * 0.3, 0.16, (rnd(i) - .5) * 0.6, 0.8, '#63a848', rnd(i) * 3));
  scene.add(branch);
  // HANCUR: pot pecah + pot terbalik, pagar bambu roboh, bedengan terkikis,
  // karung benih basah tumpah
  const brokenPot = new THREE.Group(); brokenPot.position.set(-1.9, 0.78, -0.7);
  for (let i = 0; i < 5; i++) {
    const shard = cone(0.34, 0.55, toon('#b85c3e'), (rnd(i) - .5) * 1.1, 0.1, (rnd(i + 4) - .5) * 0.9, 1.06);
    shard.rotation.set(rnd(i) * 2.4, rnd(i + 2) * 3, rnd(i + 6) * 2); shard.scale.z = 0.4;
    brokenPot.add(shard);
  }
  scene.add(brokenPot);
  const toppled = pot(4.9, 1.0, 2.9, 1, true);
  toppled.rotation.z = 1.85; toppled.rotation.y = 0.5; scene.add(toppled);
  scene.add(fence(-1.5, -3.4, 11, 0.06, true));
  const eroded = bedengan(4.6, -1.9, 4.2, 0.25, false);
  eroded.children[0].scale.y = 0.55; eroded.rotation.z = 0.05; scene.add(eroded);
  for (let i = 0; i < 9; i++) { // gumpalan tanah bedengan hanyut
    const clod = sph(0.2 + rnd(i) * 0.16, texMat(soilTex, 1, 1), 3 + rnd(i * 5) * 3.4, 0.82, -0.6 + rnd(i + 12) * 1.6, 1.05);
    clod.scale.y = 0.55; scene.add(clod);
  }
  const sack = new THREE.Group(); sack.position.set(-4.9, 0.9, 3.6); sack.rotation.set(0.3, 0.8, 1.25);
  const sackBody = sph(0.62, toon('#d9c9a3'), 0, 0, 0, 1.05); sackBody.scale.set(1, 1.25, 0.82); sack.add(sackBody);
  sack.add(cyl(0.2, 0.3, 0.4, toon('#c9b489'), 0, 0.85, 0, 1.06, 10));
  scene.add(sack);
  for (let i = 0; i < 22; i++) { // benih basah tumpah berantakan di air
    const sd = sph(0.06, toon(i % 3 ? '#8a6a42' : '#6e4a2a'), -4.2 + rnd(i * 3) * 1.7, 0.9, 3.1 + rnd(i + 20) * 1.3);
    sd.scale.set(1, 0.6, 1.4); scene.add(sd);
  }
  // JALAN di depan pekarangan ikut terendam (aspal dunia #5b6068, trotoar #9a938a)
  const road = box(27, 0.1, 3.4, toon('#5b6068'), 0, 0.05, 8.6); road.castShadow = false; scene.add(road);
  const curb = box(27, 0.34, 0.5, toon('#9a938a'), 0, 0.17, 6.75); scene.add(curb);
  // HANYUT TAMBAHAN: botol lagi, sandal pasangan, keranjang, papan, gayung, bola
  const fb3 = bottle('', 'kenikir', 0.85, 0.45);
  fb3.position.set(-6.4, 0.8, 5.2); fb3.rotation.set(1.4, 0.2, -0.6); scene.add(fb3);
  const fb4 = bottle('Mak Sari', 'kacang', 0.8, 0.5);
  fb4.position.set(6.8, 0.8, 4.6); fb4.rotation.set(-1.2, 0.9, 0.3); scene.add(fb4);
  const sandal2 = sandal.clone(); sandal2.position.set(0.6, 0.9, 5.9); sandal2.rotation.y = -0.9; scene.add(sandal2);
  const basket = new THREE.Group(); basket.position.set(-7.6, 0.86, 1.8); basket.rotation.set(0.4, 0.5, 2.6);
  basket.add(cyl(0.62, 0.45, 0.7, toon('#c9a86e'), 0, 0, 0, 1.05, 14));
  basket.add(M(new THREE.TorusGeometry(0.62, 0.05, 6, 18), toon('#a9743f'), 0, 0.35, 0)).children;
  basket.children[1].rotation.x = Math.PI / 2; scene.add(basket);
  const plank = box(3.2, 0.12, 0.55, texMat(woodTex, 2, 1), 5.6, 0.9, 6.4, 1.03);
  plank.rotation.y = -0.45; plank.rotation.z = 0.06; scene.add(plank);
  const gayung = new THREE.Group(); gayung.position.set(-3.8, 0.9, 6.2); gayung.rotation.set(0.6, 0.4, 2.4);
  gayung.add(cyl(0.3, 0.24, 0.34, toon('#e2574c'), 0, 0, 0, 1.06, 14));
  const gHandle = cyl(0.035, 0.035, 0.85, toon('#e2574c'), 0.55, 0.12, 0, 0, 8);
  gHandle.rotation.z = Math.PI / 2 - 0.25; gayung.add(gHandle); scene.add(gayung);
  scene.add(sph(0.42, toon('#f2b33d'), 8.3, 0.92, 1.2, 1.05));
  // HANCUR TAMBAHAN: pagar roboh sisi lain, bedengan kedua terkikis, pot pecah kedua
  scene.add(fence(6.4, -3.2, 8, -0.35, true));
  const eroded2 = bedengan(-5.8, -2.2, 4.6, -0.2, false);
  eroded2.children[0].scale.y = 0.45; eroded2.rotation.z = -0.06; scene.add(eroded2);
  const brokenPot2 = brokenPot.clone(); brokenPot2.position.set(7.2, 0.78, -0.9); scene.add(brokenPot2);
  // gelombang kecil berbusa menerjang pagar/bedengan
  for (let i = 0; i < 10; i++) {
    const crest = sph(0.34, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.38 }),
      -8 + i * 1.8 + rnd(i) * 0.7, 0.98, -2.9 + (rnd(i + 5) - .5) * 0.8);
    crest.scale.set(2.2, 0.18, 0.5); crest.castShadow = false; scene.add(crest);
  }
  // benda hanyut benar-benar terbawa arus (aktin film: air hidup)
  for (const [obj, sp] of [[fb, 0.05], [fb2, 0.07], [can, 0.09], [sandal, 0.11],
      [ember, 0.06], [branch, 0.04], [fb3, 0.08], [fb4, 0.05], [sandal2, 0.1],
      [basket, 0.045], [plank, 0.035], [gayung, 0.09]]) {
    FX.push({ kind: 'drift', obj, x: obj.position.x, y: obj.position.y, z: obj.position.z,
      rz: obj.rotation.z, ry: obj.rotation.y, dx: 2.6, dz: 0.8, speed: sp,
      seed: (obj.position.x * 0.37 + obj.position.z * 0.61) % 1 });
  }
}

// ---------- SYUTING DI SET DUNIA KECAMATAN (17 Des 2026) ----------
// Adegan berjangkar koordinat set dunia: rumah Pak Darto (124,47),
// rak botol teras (128.15,53.55), rumah/pekarangan Tetangga (142.5,47),
// kebun di sebelahnya (Kebun Cabai 100,52 + bedengan pekarangan).
// Sutradara + crew ADA di set pada posisi standby pekarangan dunia
// (sutradara 120.6,62.3 + monitor 120.6,60.8; operator kamera 124,60.7
// + kamera tripod 124,59.3; boom 126.8,58.6; lighting/reflektor
// 118.2,58.6 + reflektor 119.3,57.2; penata prop 129.9,58.4 + meja
// prop 130.2,56.8; crew efek banjir 145.4,59.9 + tangki 147.2,61.3),
// diterjemahkan ke ruang panel di BELAKANG kamera cerita (z besar =
// selatan pekarangan, kamera menghadap utara ke teras): di luar frame
// 15 panel, bayangan dimatikan agar tidak jatuh ke subjek, tidak
// menembus apa pun, tidak di jalan/bedengan. Rig kamera kata pemicu:
// slide cepat close-up objek yang disebut narator, tanpa zoom in
// perlahan, fov 38, dof=0, tanpa papan payoff/caption besar.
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
  // penata prop + meja botol cadangan berlabel
  add(CREW.prop, 5.9, Z + 0.2, { armR: [-1.0, 0.3], armL: [-0.6, -0.4] });
  const pt = table(6.2, Z - 1.5, 2.7); g.add(pt);
  [['Mak Sari', 'kacang'], ['Bu Tini', 'cabai'], ['Pak Haji', 'kenikir'], ['Bapak', 'bapak']].forEach(([lab, kind], i) => {
    const b = bottle(lab, kind, 0.85); b.position.set(5.25 + i * 0.63, 1.4, Z - 1.68); b.rotation.y = Math.PI; g.add(b);
  });
  // crew efek banjir + tangki/selang standby pekarangan Tetangga
  add(CREW.flood, 9.3, Z + 1.2, { armR: flood ? [-1.6, 0.5] : [-0.7, 0.4], armL: [-0.7, -0.4] });
  g.add(cyl(1.05, 1.05, 2.6, toon('#2f7fc4'), 10.6, 1.3, Z + 0.4, 1.02, 18));
  const coil = M(new THREE.TorusGeometry(0.78, 0.17, 8, 24), toon('#2e7d5b'), 9.2, 0.85, Z - 0.6, 1.03);
  coil.rotation.y = 0.5; g.add(coil);
  g.traverse((o) => { o.castShadow = false; }); // bayangan crew tidak jatuh ke subjek
  scene.add(g);
  return g;
}

const PANELS = [
  { id: 'hook-rak-botol', build(s) { // 1 Aku: label nama orang di rak teras
      base(s); s.add(house(-0.6, -10.8, 0.06), coconut(-8.6, -4.2, 1.05), tree(8.6, -4.6, 1.1, '#f59e0b'));
      const rack1 = shelf(0.55, 0.05, -0.8, -0.12); rack1.scale.setScalar(1.18); s.add(rack1);
      const aku = person(AKU, -2.2, 2.2, 0.5, { armR: [-1.45, 0.35], head: [0, 0.45, 0.1] });
      const darto = person(DARTO, 4.15, 1.9, -0.55, { armR: [-0.9, 0.5], head: [0, -0.3, 0] });
      s.add(aku.group, darto.group, pot(-4.3, 0, 0.6, 1.1), pot(5.9, 0, 0.2, 0.95), butterfly(-0.6, 3.4, 2.6));
    }, cam: [[0.7, 4.7, 13.2], [0.7, 2.55, -1]] },
  { id: 'aturan-label-tanaman', build(s) { // 2 biasanya label jagung/kacang/cabai
      base(s); s.add(house(0, -11.2, 0), tree(-8.8, -4.4, 1.15), coconut(8.8, -4.6, 1));
      s.add(table(0, 0.6, 4.6));
      [['JAGUNG', 'jagung', -1.55], ['KACANG', 'kacang', 0], ['CABAI', 'cabai', 1.55]].forEach(([lab, kind, bx]) => {
        const b = bottle(lab, kind, 1.25); b.position.set(bx, 1.4, 0.55); s.add(b);
      });
      const aku = person(AKU, -2.9, 1.9, 0.55, { armR: [-1.3, 0.3], head: [0.12, 0.4, 0] });
      s.add(aku.group, bedengan(3.9, 2.6, 3.6, -0.3), butterfly(2.2, 3.8, 2.2, '#db2777'));
    }, cam: [[0, 4.6, 12.4], [0, 2.5, 0]] },
  { id: 'tetangga-menuduh', build(s) { // 3 Tetangga: pasti lupa! Mak Sari isinya apa?
      base(s); s.add(house(-0.8, -10.8, 0.06), tree(8.6, -4.6, 1.1));
      s.add(shelf(1.35, 0.05, -0.7, -0.14));
      const tet = person(TETANGGA, -2.0, 2.3, 0.65, { armR: [-1.55, 0.25], armL: [-0.5, -0.7], head: [0, 0.4, -0.14], lean: 0.08 });
      const darto = person(DARTO, 3.55, 1.5, -0.7, { armL: [-0.7, -0.4], armR: [-0.7, 0.4], head: [0, -0.35, 0.12] });
      s.add(tet.group, darto.group, pot(-4.6, 0, 0.4, 1));
    }, cam: [[0.5, 4.7, 13.2], [0.5, 2.55, -1]] },
  { id: 'ambil-tepat-menabur', build(s) { // 4 selalu tepat, tersenyum menabur
      base(s, false); s.add(house(-9.6, -9.6, 0.35), coconut(8.8, -4.6, 1.1), tree(-9.2, -3.4, 1));
      s.add(bedengan(-1.8, 1.9, 5.2, 0.12), bedengan(3.4, -0.6, 4.6, 0.12), fence(0, -3.6, 13, 0));
      const darto = person(DARTO, 0.4, 1.15, 0.25, { armR: [-1.5, 0.75], armL: [-0.85, -0.25], head: [0.22, 0.25, 0], lean: 0.1 });
      const held = bottle('Mak Sari', 'kacang', 0.8); held.position.set(0.25, 2.0, 2.25); held.rotation.z = 0.5;
      holdProp(darto, held); s.add(darto.group, held);
      for (let i = 0; i < 16; i++) { // benih beterbangan dari tangan, jatuh berulang
        const sd = sph(0.05, toon('#c98a5a'), 1.1 + rnd(i * 3) * 1.9, 2.5 - rnd(i + 4) * 1.5, 1.9 + (rnd(i + 9) - .5) * 0.9);
        FX.push({ kind: 'seedfall', obj: sd, x: 0.9 + rnd(i * 3) * 0.8, y: 2.7, z: sd.position.z,
          dx: 1.5 + rnd(i) * 0.9, dy: 2.2, speed: 0.85, seed: rnd(i * 7) });
        s.add(sd);
      }
      const aku = person(AKU, -2.3, 2.9, 0.6, { armR: [-0.9, 0.4], head: [0.1, 0.45, 0.08] });
      s.add(aku.group, butterfly(3.2, 3.2, 2.4));
    }, cam: [[0, 4.5, 11.8], [0, 2.3, 0]] },
  { id: 'reveal-label-pemberi', build(s) { // 5 label mengingat tangan pemberinya
      base(s); s.add(house(0.4, -11, -0.05), coconut(-8.6, -4.4, 1.05));
      s.add(shelf(3.9, 0.05, -1.9, -0.3));
      const darto = person(DARTO, -0.7, 1.9, 0.18, { armR: [-1.35, 0.15], armL: [-1.15, -0.55], head: [0.18, 0.1, 0] });
      const held = bottle('Mak Sari', 'kacang', 1.05); held.position.set(0.15, 1.85, 2.75);
      holdProp(darto, held); s.add(darto.group, held, pot(-3.6, 0, 1, 1.1), kenikir(4.9, 2.2, 1.15));
    }, cam: [[0.2, 4.4, 11.9], [0.2, 2.5, 0]] },
  { id: 'mak-sari-kacang', build(s) { // 6 botol Mak Sari = kacang panjang
      base(s, false); s.add(house(-9.8, -9.4, 0.4), fence(1, -3.8, 12, 0), tree(9, -4.4, 1.05));
      s.add(kacangPlant(2.6, 0.2, 1.25), kacangPlant(5.1, -1.4, 1.05), bedengan(3.6, 1.8, 5.4, 0.05));
      const darto = person(DARTO, -1.15, 2, 0.45, { armR: [-1.4, 0.3], head: [0, 0.4, 0] });
      const held = bottle('Mak Sari', 'kacang', 1); held.position.set(0.05, 2.1, 2.75);
      holdProp(darto, held); s.add(darto.group, held, butterfly(4.4, 4.3, 1.8));
    }, cam: [[0.6, 4.6, 12.0], [0.8, 2.35, 0]] },
  { id: 'bu-tini-pak-haji', build(s) { // 7 Bu Tini cabai, Pak Haji kenikir
      base(s, false); s.add(house(11, -10.6, -0.35), fence(-1, -3.8, 12, 0), coconut(-8.8, -4.6, 1));
      s.add(cabaiPlant(-2.55, 0.6, 1.5), cabaiPlant(-5, -0.8, 1.15), kenikir(2.65, 0.7, 1.5), kenikir(5.3, -0.7, 1.2));
      s.add(table(0.1, 2.3, 3.6));
      const b1 = bottle('Bu Tini', 'cabai', 1.15); b1.position.set(-0.85, 1.4, 2.25); s.add(b1);
      const b2 = bottle('Pak Haji', 'kenikir', 1.15); b2.position.set(1.05, 1.4, 2.25); s.add(b2);
      const aku = person(AKU, -2.15, 3.1, 0.35, { armR: [-1.2, 0.35], head: [0.1, 0.3, 0] });
      s.add(aku.group, butterfly(3.6, 3.4, 2.4, '#9333ea'));
    }, cam: [[0, 4.6, 12.0], [0, 2.35, 0]] },
  { id: 'nama-tumbuh-lagi', build(s) { // 8 setiap musim nama tumbuh lagi
      base(s, false); s.add(house(-10, -9.6, 0.42), fence(0.5, -4, 14, 0), coconut(9, -4.8, 1.1));
      s.add(kacangPlant(-4.2, -0.6, 1.2), cabaiPlant(-0.6, 0.9, 1.45), kenikir(2.9, 0.4, 1.45), kacangPlant(5.8, -1, 1.1));
      s.add(bedengan(0.6, 2.7, 7.5, 0.03));
      const darto = person(DARTO, 1.2, 2.2, 0.1, { armL: [-2.5, -0.7], armR: [-2.5, 0.7], head: [-0.12, 0, 0] });
      s.add(darto.group, butterfly(-2.4, 4, 2, '#db2777'), butterfly(4.6, 3.6, 2.2));
    }, cam: [[0.3, 4.9, 12.6], [0.3, 2.4, 0]] },
  { id: 'botol-bapak-disisakan', build(s) { // 9-10 botol terkecil Bapak, tak ditanam habis
      base(s); s.add(house(0.6, -11, -0.04), tree(-8.8, -4.6, 1.1, '#f59e0b'));
      s.add(shelf(4.0, 0.05, -1.8, -0.32));
      const darto = person(DARTO, -0.9, 2.1, 0.22, { armR: [-1.3, 0.1], armL: [-1.25, -0.5], head: [0.3, 0.05, 0.1] });
      const held = bottle('Bapak', 'bapak', 0.95, 0.4); held.position.set(0.05, 1.95, 2.95);
      holdProp(darto, held);
      const aku = person(AKU, -2.6, 2.7, 0.55, { armL: [-0.55, -0.35], armR: [-0.55, 0.35], head: [0.18, 0.4, 0.12] });
      s.add(darto.group, held, aku.group, pot(5.6, 0, 1.6, 1));
    }, cam: [[-0.3, 4.4, 11.9], [-0.2, 2.5, 0]] },
  { id: 'banjir-closeup', build(s) { // 11 BANJIR: air + hanyut + hancur JELAS
      base(s, false);
      s.add(house(-8.2, -11.2, 0.3), tree(8.8, -5, 1.05), coconut(-9.4, -4.8, 1));
      floodSet(s); crewStandby(s, true);
      const tet = person(TETANGGA, 2.3, 3.4, -0.5, { armL: [-2.7, -0.8], armR: [-2.7, 0.8], head: [0.25, -0.3, 0], legL: -0.35, legR: 0.3 });
      tet.group.position.y = 0; tears(tet);
      s.add(tet.group);
    }, cam: [[-0.4, 6.2, 15.4], [-0.2, 1.15, 0.5]] },
  { id: 'tetangga-benih-basah', build(s) { // 12 benihku basah semua
      base(s, false); s.add(house(8.4, -11, -0.3), fence(-2, -3.6, 11, 0.04, true), tree(-8.8, -4.6, 1.05));
      floodSet(s); crewStandby(s, true);
      const tet = person(TETANGGA, -1.5, 3.2, 0.35, { armL: [-2.15, -0.35], armR: [-2.15, 0.35], head: [0.32, 0.15, 0] });
      tet.group.position.y = 0; tears(tet);
      const wet = bottle('', 'campur', 0.9, 0.35); wet.position.set(-0.55, 0.9, 4.5); wet.rotation.z = 1.5;
      s.add(tet.group, wet);
    }, cam: [[-0.6, 5.6, 14.2], [-0.6, 1.45, 0.5]] },
  { id: 'membuka-membagi', build(s) { // 13-14 membuka tiga botol, membagi tangan ke tangan
      base(s); s.add(house(-0.4, -11, 0.05), coconut(8.8, -4.6, 1.05));
      s.add(table(0, 1.1, 4.4));
      [['Mak Sari', 'kacang', -1.5], ['Bu Tini', 'cabai', -0.5], ['Bapak', 'bapak', 0.55]].forEach(([lab, kind, bx]) => {
        const b = bottle(lab, kind, lab === 'Bapak' ? 0.85 : 1.05); b.position.set(bx, 1.4, 0.95); s.add(b);
      });
      const darto = person(DARTO, -2.05, 2.6, 0.75, { armR: [-1.5, 0.15], armL: [-1.1, -0.3], head: [0.15, 0.45, 0] });
      const tet = person(TETANGGA, 2.15, 2.7, -0.75, { armL: [-1.45, -0.15], armR: [-1.1, 0.3], head: [0.2, -0.45, 0] });
      // benih berpindah tangan ke tangan di tengah
      for (let i = 0; i < 10; i++) {
        const sd = sph(0.055, toon('#d9b96a'), (rnd(i) - .5) * 0.7, 2.55 - rnd(i + 3) * 0.35, 3.35 + (rnd(i + 7) - .5) * 0.4);
        FX.push({ kind: 'seedfall', obj: sd, x: -0.55 + (rnd(i) - .5) * 0.3, y: 2.75, z: sd.position.z,
          dx: 1.15, dy: 0.55, speed: 0.55, seed: rnd(i * 11) });
        s.add(sd);
      }
      s.add(darto.group, tet.group, pot(-4.8, 0, 0.8, 1.05));
    }, cam: [[0, 4.6, 12.5], [0, 2.5, 0.2]] },
  { id: 'menanam-bersama', build(s) { // 15 menanam benih ayah bersama di tanah basah
      base(s, false); s.add(house(-9.6, -9.8, 0.38), fence(1, -3.8, 13, 0), tree(9, -4.6, 1.1));
      const wet = M(new THREE.CircleGeometry(6.4, 30), texMat(speckleTex('#7a5230', ['#5d3d22', '#96703f']), 6, 6), 0.6, 0.02, 1.6);
      wet.rotation.x = -Math.PI / 2; wet.scale.y = 0.68; s.add(wet);
      s.add(bedengan(-1.6, 1.7, 5.4, 0.08), bedengan(3.8, 0.2, 4.4, 0.08));
      const darto = person(DARTO, -1.55, 2.45, 0.3, { crouch: 0.32, armR: [-1.65, 0.25], armL: [-0.7, -0.3], head: [0.18, 0.2, 0], lean: 0.16 });
      const tet = person(TETANGGA, 2.2, 2.45, -0.35, { crouch: 0.32, armL: [-1.65, -0.25], armR: [-0.7, 0.3], head: [0.18, -0.2, 0], lean: 0.16 });
      const b = bottle('Bapak', 'bapak', 0.8, 0.3); b.position.set(1.05, 0.45, 3.6);
      s.add(darto.group, tet.group, b, butterfly(4.2, 3.4, 2.6));
    }, cam: [[0.3, 4.0, 14.8], [0.3, 2.1, 0.2]] },
  { id: 'twist-campur', build(s) { // 16-17 semua dicampur label namanya, kebun campur aduk
      base(s, false); s.add(house(11, -10.8, -0.38), fence(-1, -3.8, 12, 0), coconut(-9, -4.6, 1));
      s.add(kacangPlant(-4.6, 0.2, 1.15), cabaiPlant(-2.2, 1.1, 1.3), kenikir(4.7, 0.6, 1.35), cabaiPlant(6.2, -0.9, 1.05), kenikir(-6.1, -1, 1.1));
      s.add(table(0.4, 2.2, 3.8));
      const big = bottle('TETANGGA', 'campur', 1.35, 0.85); big.position.set(0.9, 1.4, 2.15); s.add(big);
      const pour = bottle('Mak Sari', 'kacang', 0.95); pour.position.set(-0.35, 3.35, 2.3); pour.rotation.z = 2.2; s.add(pour);
      // prop dipegang Tetangga (dibuat sesudah baris ini) — didaftarkan di bawah
      for (let i = 0; i < 12; i++) {
        const sd = sph(0.05, toon(['#c98a5a', '#e8d9a8', '#6e4a2a'][i % 3]), 0.55 + (rnd(i) - .5) * 0.35, 3.15 - i * 0.09, 2.25);
        FX.push({ kind: 'seedfall', obj: sd, x: 0.55 + (rnd(i) - .5) * 0.3, y: 3.2, z: 2.25,
          dx: 0.15, dy: 1.25, speed: 1.15, seed: i / 12 });
        s.add(sd);
      }
      const tet = person(TETANGGA, -1.85, 3, 0.5, { armR: [-2.9, 0.55], armL: [-0.8, -0.4], head: [0.1, 0.35, -0.18] });
      holdProp(tet, pour); s.add(tet.group);
    }, cam: [[0.2, 4.8, 12.3], [0.2, 2.4, 0]] },
  { id: 'dua-halaman-hijau', build(s) { // 18 nama Bapak tumbuh hijau di dua halaman
      base(s, false);
      s.add(house(-9.3, -11.4, 0.3), house(9.5, -11.4, -0.3), coconut(-7.6, -2.8, 0.85), tree(-9.6, -4, 1.05), tree(9.8, -4, 1));
      s.add(fence(0.3, -0.9, 3.2, Math.PI / 2));
      s.add(bedengan(-3.4, 1.9, 5.6, 0.06), bedengan(4.1, 1.9, 5.6, -0.06));
      s.add(kacangPlant(-6.2, 0.2, 1.05), kenikir(-1.2, 0.5, 1.2), cabaiPlant(2.2, 0.6, 1.25), kenikir(6.6, 0.3, 1.15));
      const darto = person(DARTO, -1.9, 3.6, 0.3, { armR: [-2.6, 0.65], armL: [-0.5, -0.4], head: [0, 0.3, 0] });
      const tet = person(TETANGGA, 2.4, 3.6, -0.3, { armL: [-2.6, -0.65], armR: [-0.5, 0.4], head: [0, -0.3, 0] });
      s.add(darto.group, tet.group, butterfly(0.2, 4.6, 3, '#db2777'), butterfly(-4.4, 4, 2.4));
    }, cam: [[0.3, 6.8, 16.6], [0.3, 2.3, -1]] },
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
  hull.scale.setScalar(grow);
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
        new THREE.CapsuleGeometry(H * 0.06, H * 0.23, 4, 10), legMat, 0, -H * 0.165, 0, 1.1,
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
      new THREE.CylinderGeometry(H * 0.148, H * 0.17, H * 0.345, 18), shirt, 0, H * 0.535, 0, 1.05,
    );
    torso.scale.z = 0.74;
    const belly = part(new THREE.SphereGeometry(H * 0.165, 18, 12), shirt, 0, H * 0.42, 0, 1.05);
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
    // leher
    this.body.add(part(new THREE.CylinderGeometry(H * 0.05, H * 0.058, H * 0.09, 10), skin, 0, H * 0.705, 0));

    // ----- lengan (poros di bahu, berayun berlawanan dengan kaki) -----
    for (const side of [-1, 1]) {
      const arm = side < 0 ? this.armL : this.armR;
      arm.position.set(side * H * 0.172, shoulderY, 0);
      const sleeve = part(
        new THREE.CapsuleGeometry(H * 0.054, H * 0.19, 4, 10), shirt, 0, -H * 0.135, 0, 1.1,
      );
      const cuff = part(
        new THREE.CylinderGeometry(H * 0.058, H * 0.058, H * 0.045, 10), shirtDark, 0, -H * 0.245, 0,
      );
      const hand = part(new THREE.SphereGeometry(H * 0.056, 12, 10), skin, 0, -H * 0.305, 0, 1.1);
      arm.add(sleeve, cuff, hand);
      this.body.add(arm);
    }

    // ----- kepala bervolume: wajah terbaca dari depan, rambut/penutup dari segala sisi -----
    this.head.position.set(0, H * 0.7, 0);
    const headR = H * 0.155;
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
      const eye = part(
        new THREE.SphereGeometry(H * 0.0175, 10, 8), toon("#241a12"),
        side * H * 0.056, headCY + H * 0.012, headR * 0.88,
      );
      eye.scale.set(1, 1.35, 0.55);
      const glint = part(
        new THREE.SphereGeometry(H * 0.006, 6, 5), toon("#ffffff"),
        side * H * 0.056 + H * 0.006, headCY + H * 0.022, headR * 0.93,
      );
      const brow = part(
        new THREE.BoxGeometry(H * 0.052, H * 0.011, H * 0.01), hair,
        side * H * 0.057, headCY + H * 0.052, headR * 0.86,
      );
      brow.rotation.z = -side * 0.14;
      brow.rotation.y = side * 0.3;
      this.head.add(eye, glint, brow);
    }
    const nose = part(new THREE.SphereGeometry(H * 0.02, 10, 8), skin, 0, headCY - H * 0.028, headR * 0.95);
    nose.scale.set(0.8, 1.1, 0.8);
    const mouth = part(
      new THREE.TorusGeometry(H * 0.034, H * 0.0085, 6, 16, Math.PI), toon("#7c3f2a"),
      0, headCY - H * 0.062, headR * 0.88,
    );
    mouth.rotation.z = Math.PI;
    mouth.rotation.x = -0.15;
    this.head.add(nose, mouth);

    // ----- penutup kepala -----
    if (style.hat === "caping") {
      // caping anyaman bambu: kerucut lebar bertekstur anyaman + cincin rusuk
      const caping = part(
        new THREE.ConeGeometry(H * 0.365, H * 0.175, 28, 1, true),
        toon(style.hatColor), 0, H * 0.272, 0, 1.03,
      );
      caping.material = (caping.material as THREE.MeshToonMaterial).clone();
      (caping.material as THREE.MeshToonMaterial).side = THREE.DoubleSide;
      const rim = part(
        new THREE.TorusGeometry(H * 0.365, H * 0.013, 6, 36), toon(shadeOf(style.hatColor, 0.72)),
        0, H * 0.185, 0,
      );
      rim.rotation.x = Math.PI / 2;
      this.head.add(caping, rim);
      for (const [ry, rr] of [[0.222, 0.275], [0.255, 0.185]]) {
        const ring = part(
          new THREE.TorusGeometry(H * rr, H * 0.007, 5, 32), toon(shadeOf(style.hatColor, 0.8)),
          0, H * ry, 0,
        );
        ring.rotation.x = Math.PI / 2;
        this.head.add(ring);
      }
      // tali dagu
      for (const side of [-1, 1]) {
        const strap = part(
          new THREE.CylinderGeometry(H * 0.006, H * 0.006, H * 0.17, 5), toon("#8a5a34"),
          side * H * 0.13, H * 0.1, H * 0.02,
        );
        strap.rotation.z = side * 0.22;
        this.head.add(strap);
      }
      this.head.rotation.x = 0.05;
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
      const hijabMat = toon(style.hatColor);
      const wrap = part(new THREE.SphereGeometry(H * 0.176, 24, 18), hijabMat, 0, headCY + H * 0.008, -H * 0.038, 1.04);
      wrap.scale.set(0.98, 1.1, 0.98);
      const drape = part(
        new THREE.CylinderGeometry(H * 0.15, H * 0.245, H * 0.32, 20), hijabMat, 0, -H * 0.085, -H * 0.02, 1.04,
      );
      drape.scale.z = 0.86;
      const drapeHem = part(
        new THREE.TorusGeometry(H * 0.245, H * 0.013, 6, 28), toon(shadeOf(style.hatColor, 0.78)),
        0, -H * 0.24, -H * 0.02,
      );
      drapeHem.rotation.x = Math.PI / 2;
      drapeHem.scale.y = 0.86;
      this.head.add(wrap, drape, drapeHem);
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

let bbStage: any = null;
let bbGroup: any = null;
let bbPanel = -1;
function bbInit(w: any) {
  bbStage = CT.stage(w, { light: "day" });
  return bbStage;
}
function bbFrame(t: number, u: number, shot: any) {
  const idx = Math.max(0, PANELS.findIndex((p: any) => p.id === shot.id));
  if (idx !== bbPanel) {
    bbPanel = idx;
    if (bbGroup) bbStage.scene.remove(bbGroup);
    bbGroup = new THREE.Group();
    bbGroup.scale.setScalar(0.6);
    ACTORS = []; FX = [];
    PANELS[idx].build(bbGroup);
    bbStage.scene.add(bbGroup);
  }
  const cam = PANELS[idx].cam;
  bbStage.light("day", { view: [cam[1][0] - cam[0][0], cam[1][2] - cam[0][2]] });
  // PALET LANGIT/KABUT PERSIS DUNIA KECAMATAN siang (scene3d.ts):
  // sky #6fc3f2, horizon #d8f2fc, fog #c4e8f7 — menimpa langit style.
  const skyMesh: any = bbStage.scene.children.find((c: any) => c.material && c.material.uniforms && c.material.uniforms.c0);
  if (skyMesh) {
    const u = skyMesh.material.uniforms;
    ["#d8f2fc", "#bfe6f8", "#93d2f4", "#6fc3f2", "#5db4ec"].forEach((h, i) => u["c" + i].value.set(h));
  }
  if (bbStage.scene.fog) bbStage.scene.fog.color.set("#c4e8f7");
  // KAMERA kata pemicu VO nyata 102,96 dtk: slide cepat 0,35 dtk dari
  // wide-offset tiba tepat di kata pemicu panel, lalu tahan.
  const BB_TRIG = [0.402,7.266,12.674,18.317,22.58,30.098,35.28,40.831,45.512,58.114,65.696,71.575,84.075,90.191,101.594];
  const trig = BB_TRIG[idx];
  const k = Math.max(0, Math.min(1, (t - (trig - 0.35)) / 0.35));
  const e = k * k * (3 - 2 * k);
  const off = 1 - e;
  const pos = [cam[0][0] + off * 2.4, cam[0][1] + off * 0.7, cam[0][2] + off * 3.0];
  // AKTING FILM EKSPRESIF (koreksi pengguna 17 Des 18:09): karakter
  // bergerak pose-to-pose tiap frame, tidak diam seperti still.
  const BB_T0 = [0,5.58,11.47,16.34,22.63,28.43,33.88,38.87,45.0,57.01,65.18,71.0,81.66,87.92,98.52];
  actFrame(idx, Math.max(0, t - BB_T0[idx]));
  bbStage.look(pos, cam[1], 38);
  bbStage.dof(0);
}
