// Dunia BIBIT-PISANG-PESTA (tahap STILL, sebelum VO): syuting di Dunia
// Kecamatan lokasi pesta pernikahan — tenda loreng, pelaminan berbunga,
// pengantin adat, organ tunggal, prasmanan, tamu beramplop/berbuket —
// lalu halaman rumah baru pengantin dan dua halaman pisang penutup.
// Karakter 3D tampilan 2.5D dunia kecamatan (Aku jaket #15803d, Darto
// caping baju #2f7d33, Tetangga oranye #a84a24 topi #7a2e22, pengantin
// adat emas/merah, tamu warna-warni). Sutradara+crew standby di set di
// belakang kamera cerita, di luar frame 15 panel. AKTING FILM EKSPRESIF
// (koreksi pengguna 17 Des 18:09: karakter botol benih diam saja, buat
// seperti akting film bergerak ekspresif): tiap panel momen tengah aksi.
// Pisang bentuk benar: batang semu pelepah berlapis tanpa cincin, daun
// lebar lentur menjuntai, anakan pangkal, tandan sisir bertingkat,
// jantung merah-ungu di ujung. Latar terisi hutan/rumah warga/gunung/
// awan, rumah skala nyata atap pelana utuh, wajah tanpa bintil, palet
// dunia cerah menarik bukan gelap bukan neon, TANPA payoff/papan/
// caption besar. Tanpa THREE.Points, dof=0. Sumber: stills-scene.js +
// char3d.js digabung regen.py.
// Still BIBIT PISANG PESTA PERNIKAHAN — syuting di Dunia Kecamatan lokasi
// pesta (tenda, pelaminan, organ tunggal, prasmanan), karakter 3D tampilan
// 2.5D dunia, sutradara+crew standby di set di luar frame, latar terisi
// hutan/rumah warga/gunung, rumah skala nyata atap pelana utuh, wajah
// tanpa bintil, warna dunia cerah menarik bukan gelap bukan neon,
// TANPA payoff/papan/caption. AKTING FILM EKSPRESIF (koreksi pengguna
// 17 Des 18:09 pada botol benih: karakter diam saja -> bergerak ekspresif):
// tiap panel momen tengah aksi — melangkah memanggul, menunjuk tertawa,
// berbalik terkejut, bangkit menyambut, berjongkok menanam, mengangkat
// tandan, melambai — tidak ada pose berdiri diam.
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
function actFrame(idx, lt) {
  ltGlobal = lt;
  const A = ACTORS, jab = _snap(lt, 0.9), nod = _snap(lt, 1.1, 0.15), shakeNo = _snap(lt, 0.55);
  if (idx === 0) { // hook: Darto MELANGKAH MASUK memanggul bibit; Aku menunjuk bibit; tamu BERBALIK terkejut tangan ke pipi
    const e = _enter(lt, 0, 3.2);
    _act(A[0], { dx: -1.6 * (1 - e), dz: 0.5 * (1 - e), walk: e < 1 ? 1 : 0, walkPhase: lt * 8,
      armLx: _snap(lt, 1.0) * 0.35, headY: 0.3 * _snap(lt, 2.4), lean: 0.05 });
    _act(A[1], { dx: 0.7 * _enter(lt, 0.4, 1.4), walk: lt < 1.8 ? 0.7 : 0, walkPhase: lt * 8,
      armRx: jab * 0.35, headY: 0.35 * _snap(lt, 1.8), bodyZ: jab * 0.05 });
    const turn = _enter(lt, 0.8, 0.7);
    _act(A[2], { turn: -0.85 * turn, armLx: -0.5 * _pulse(lt, 1.2, 2.6), armRx: -0.5 * _pulse(lt, 1.2, 2.6),
      headY: -0.4 * turn, bodyY: _pulse(lt, 0.9, 0.5) * 0.14 });
    _act(A[3], { turn: -0.7 * _enter(lt, 1.1, 0.7), armRx: jab * 0.3, headY: -0.35 * turn,
      bodyY: _pulse(lt, 1.2, 0.5) * 0.12 });
  } else if (idx === 1) { // aturan: tamu antre MEMASUKKAN amplop ke kotak, tamu lain MENYERAHKAN buket, Aku menunjuk keduanya bergantian
    const put = _pulse(lt, 0.6, 1.6) + _pulse(lt, 3.4, 1.6);
    _act(A[0], { dx: -0.55 * put, walk: 0.5, walkPhase: lt * 7, armRx: -0.55 * put, lean: 0.14 * put, headX: 0.18 * put, propDx: -0.35 * put, propDy: 0.25 * put });
    const give = _pulse(lt, 1.6, 1.8) + _pulse(lt, 4.6, 1.8);
    _act(A[1], { dx: -0.5 * give, armLx: -0.5 * give, armRx: -0.4 * give, lean: 0.12 * give, headX: 0.12 * nod, propDx: -0.4 * give, propDy: 0.3 * give });
    _act(A[2], { armRx: _snap(lt, 1.4) * 0.5, armLz: -0.4, headY: _snap(lt, 1.4) * 0.4, bodyY: Math.abs(_snap(lt, 0.7)) * 0.07 });
    const side = _snap(lt, 2.6);
    _act(A[3], { turn: side * 0.5, armRx: jab * 0.32, armRz: side * 0.45, headY: side * 0.45 });
  } else if (idx === 2) { // ejek: Tetangga MENUNJUK Darto sambil tertawa; Darto tetap melangkah memanggul, menggeleng; tamu duduk tertawa menutup mulut
    _act(A[0], { dx: 0.6 * _enter(lt, 0, 1.0), walk: lt < 1 ? 0.8 : 0, walkPhase: lt * 8,
      armRx: jab * 0.45, armLx: _snap(lt, 0.8) * 0.4, headX: -0.18 + Math.sin(lt * 9) * 0.08,
      bodyZ: Math.sin(lt * 9) * 0.07, lean: -0.06 });
    const e = _enter(lt, 0, 4.5);
    _act(A[1], { dx: 1.3 * e, walk: e < 1 ? 0.9 : 0, walkPhase: lt * 7.5, headY: shakeNo * 0.28, armLx: _snap(lt, 1.0) * 0.3 });
    _act(A[2], { armLx: -0.6 * _pulse(lt, 1, 3), armRx: -0.6 * _pulse(lt, 1, 3), headX: -0.15 + Math.sin(lt * 8) * 0.07, bodyZ: Math.sin(lt * 8) * 0.05 });
    _act(A[3], { armRx: -0.6 * _pulse(lt, 1.4, 3), headX: -0.15 + Math.cos(lt * 8) * 0.07, bodyZ: -Math.sin(lt * 8) * 0.05 });
  } else if (idx === 3) { // prasmanan: Darto BERJALAN melewati meja bibit di bahu; penyanyi organ bernyanyi goyang mic; tamu mengambil makanan
    const e = _enter(lt, 0, 5.0);
    _act(A[1], { dx: -1.8 + 3.4 * e, walk: e < 1 ? 1 : 0, walkPhase: lt * 8, armLx: _snap(lt, 1.0) * 0.4, headY: 0.3 * _snap(lt, 2.2) });
    _act(A[0], { bodyZ: _snap(lt, 1.3) * 0.09, armLx: _snap(lt, 1.3) * 0.45, armRx: -_snap(lt, 1.3) * 0.25, headZ: _snap(lt, 1.3) * 0.14, legL: _snap(lt, 1.3) * 0.18, legR: -_snap(lt, 1.3) * 0.18 });
    const scoop = _snap(lt, 1.2);
    _act(A[2], { armRx: scoop * 0.6, lean: 0.12 + scoop * 0.1, headX: 0.2, headY: scoop * 0.3 });
  } else if (idx === 4) { // reveal: Darto MENYERAHKAN bibit ke pengantin; pengantin pria menerima dua tangan membungkuk; wanita tangan terangkat gembira; Aku menunjuk bibit
    const give = _enter(lt, 0.5, 1.6);
    _act(A[0], { dx: 0.55 * give, armRx: -0.5 * give, armLx: -0.45 * give, lean: 0.16 * give, headX: 0.14 * nod, propDx: 0.9 * give, propDy: 0.55 * give });
    const bow = _pulse(lt, 2.4, 1.6) + _pulse(lt, 5.2, 1.6);
    _act(A[1], { dx: -0.5 * give, armLx: -0.55 * give, armRx: -0.55 * give, lean: 0.34 * bow, headX: 0.3 * bow, bodyY: -0.1 * bow });
    _act(A[2], { lift: Math.abs(Math.sin(lt * 4.4)) * 0.13, armLx: _snap(lt, 0.85) * 0.4, armRx: _snap(lt, 0.85, 0.5) * 0.4, headX: -0.14 });
    _act(A[3], { armRx: jab * 0.35, headY: 0.35 * _snap(lt, 1.8), bodyZ: jab * 0.05 });
  } else if (idx === 5) { // menanam: pengantin BERJONGKOK menggali-menekan tanah bergantian, Darto menunjuk lubang memberi arahan
    const dig = _snap(lt, 1.15), dig2 = _snap(lt, 1.15, 0.5);
    _act(A[0], { armRx: dig * 0.7, armLx: -dig * 0.35, lean: 0.14 + dig * 0.13, headX: 0.16 + dig * 0.1, bodyY: -Math.abs(dig) * 0.09 });
    _act(A[1], { armLx: dig2 * 0.7, armRx: -dig2 * 0.35, lean: 0.14 + dig2 * 0.13, headX: 0.16 + dig2 * 0.1, bodyY: -Math.abs(dig2) * 0.09 });
    _act(A[2], { armRx: jab * 0.4, headY: 0.3 * _snap(lt, 2.0), headX: 0.18 * nod, lean: 0.08 });
  } else if (idx === 6) { // beranak: Darto MENGHITUNG anakan menunjuk satu-satu menyusuri rumpun; pengantin mengikuti arah tunjuk
    const step = _enter(lt, 0.2, 4.6);
    _act(A[0], { dx: step * 2.2, walk: lt > 0.2 && lt < 4.8 ? 0.7 : 0, walkPhase: lt * 7.5,
      armRx: jab * 0.35, armRz: _snap(lt, 1.15) * 0.5, headY: _snap(lt, 1.15, 0.1) * 0.45, headX: 0.14 * nod });
    _act(A[1], { turn: _snap(lt, 2.3) * 0.35, armLx: -0.5 * _pulse(lt, 2, 2), headY: _snap(lt, 1.15) * 0.4 });
    _act(A[2], { crouchFix: 0, armRx: jab * 0.3, headY: _snap(lt, 1.15, 0.2) * 0.4, lean: 0.1 * _pulse(lt, 3, 2) });
  } else if (idx === 7) { // keluarga: anak MELAMBAI melompat, orang tua melambai balik, Aku menunjuk anak lalu pisang
    const wave = _snap(lt, 0.75);
    _act(A[2], { lift: Math.abs(Math.sin(lt * 4.6)) * 0.2, armLx: wave * 0.55, armRx: -wave * 0.55, headZ: wave * 0.12 });
    _act(A[0], { armRx: wave * 0.5, headY: 0.25 * _snap(lt, 1.5), bodyZ: Math.sin(lt * 4.4) * 0.04 });
    _act(A[1], { armRx: -wave * 0.5, armLx: wave * 0.3, headY: -0.2 * _snap(lt, 1.5) });
    const side = _snap(lt, 2.4);
    _act(A[3], { turn: side * 0.45, armRx: jab * 0.32, armRz: side * 0.45, headY: side * 0.4 });
  } else if (idx === 8) { // manfaat: wanita MEMBUNGKUS daun di meja, lalu MENYERAHKAN anakan ke tetangga yang menerima membungkuk
    const wrap = _snap(lt, 1.1);
    _act(A[0], { armRx: wrap * 0.55, armLx: -wrap * 0.4, lean: 0.1 + wrap * 0.08, headX: 0.18, headY: wrap * 0.25 });
    const bow = _pulse(lt, 2.6, 1.5) + _pulse(lt, 5.4, 1.5);
    _act(A[1], { dx: -0.45 * _enter(lt, 0.5, 1.2), armLx: -0.5, armRx: -0.45, lean: 0.3 * bow, headX: 0.28 * bow, propDy: 0.18 * bow });
  } else if (idx === 9) { // buket: Tetangga MENGANGKAT buket raksasa tinggi-tinggi bangga berputar; tamu bertepuk; Darto menggeleng pelan
    _act(A[0], { turn: _snap(lt, 3.6) * 0.55, lift: Math.abs(Math.sin(lt * 4.8)) * 0.1,
      armLx: _snap(lt, 0.9) * 0.3, armRx: _snap(lt, 0.9, 0.5) * 0.3, headX: -0.2, propDy: Math.abs(Math.sin(lt * 4.8)) * 0.16 });
    const clap = _snap(lt, 0.6);
    _act(A[1], { armLx: clap * 0.4, armRx: -clap * 0.4, headX: -0.12, bodyY: Math.abs(clap) * 0.05 });
    _act(A[2], { armLx: -clap * 0.4, armRx: clap * 0.4, headX: -0.12, bodyY: Math.abs(clap) * 0.05 });
    _act(A[3], { headY: shakeNo * 0.32, armLz: -0.3, armRz: 0.3, lean: -0.05 });
  } else if (idx === 10) { // layu: Tetangga MENANGIS mengusap mata menunjuk buket layu di tong; Aku menunjuk tong lalu menggeleng
    const wipe = _pulse(lt, 1.2, 1.4) + _pulse(lt, 3.8, 1.4);
    _act(A[0], { armLx: -0.9 * wipe + jab * 0.25 * (1 - wipe), armRx: -0.9 * wipe,
      headX: 0.24 - 0.2 * wipe, headY: shakeNo * 0.2, lean: 0.14, bodyZ: Math.sin(lt * 7.5) * 0.05 });
    _act(A[1], { armRx: jab * 0.35, headY: shakeNo * 0.28, headX: 0.12 * nod });
  } else if (idx === 11) { // jantung: pengantin MENENGADAH menunjuk jantung pisang mengikuti dari tandan ke ujung
    const up = _enter(lt, 0.3, 2.2);
    _act(A[0], { armRx: -0.5 * up + jab * 0.16, headX: -0.3 * up, lean: -0.07 * up, lift: _pulse(lt, 3.2, 0.6) * 0.15 });
    _act(A[1], { armLx: -0.45 * up, armRx: _snap(lt, 0.9) * 0.35, headX: -0.3 * up, lift: _pulse(lt, 3.9, 0.6) * 0.15 });
  } else if (idx === 12) { // tandan pertama: pengantin pria MEMIKUL tandan berjalan, wanita berjalan melambai, Darto menyambut tangan terangkat
    const e = _enter(lt, 0, 4.6);
    _act(A[0], { dx: -1.4 + 2.6 * e, walk: e < 1 ? 1 : 0, walkPhase: lt * 7.5, armLx: _snap(lt, 1.0) * 0.35, lean: 0.06 });
    _act(A[1], { dx: -1.2 + 2.4 * e, walk: e < 1 ? 0.95 : 0, walkPhase: lt * 7.5 + 1, armLx: _snap(lt, 0.8) * 0.5, headY: 0.3 });
    _act(A[2], { lift: Math.abs(Math.sin(lt * 4.4)) * 0.14, armLx: _snap(lt, 0.85) * 0.45, armRx: _snap(lt, 0.85, 0.5) * 0.45, headX: -0.16 });
  } else if (idx === 13) { // menerima: Darto TERTAWA tangan terangkat; pengantin membungkuk menyerahkan; Tetangga berjongkok menunjuk anakan meminta
    _act(A[0], { lift: Math.abs(Math.sin(lt * 4.8)) * 0.15, armLx: _snap(lt, 0.85) * 0.5, armRx: _snap(lt, 0.85, 0.5) * 0.5,
      headX: -0.2 + Math.sin(lt * 9) * 0.08, bodyZ: Math.sin(lt * 9) * 0.06 });
    const bow = _pulse(lt, 1.2, 1.6) + _pulse(lt, 4.6, 1.6);
    _act(A[1], { lean: 0.32 * bow, headX: 0.28 * bow, armRx: -0.45 * bow });
    _act(A[2], { lean: 0.28 * bow, headX: 0.25 * bow, armLx: -0.4 * bow });
    _act(A[3], { dx: 0.7 * _enter(lt, 1.0, 1.6), armRx: jab * 0.45, headY: 0.3, lean: 0.12 });
  } else if (idx === 14) { // penutup: Tetangga MENANAM anakan berjongkok menekan tanah; Darto+pengantin MELAMBAI merayakan
    const dig = _snap(lt, 1.15);
    _act(A[0], { armLx: dig * 0.65, armRx: -dig * 0.35, lean: 0.13 + dig * 0.12, headX: 0.15 + dig * 0.1, bodyY: -Math.abs(dig) * 0.08 });
    const wave = _snap(lt, 0.75);
    _act(A[1], { armRx: wave * 0.55, lift: Math.abs(Math.sin(lt * 4.2)) * 0.13, headY: 0.25 * _snap(lt, 1.8) });
    _act(A[2], { armLx: wave * 0.55, lift: Math.abs(Math.cos(lt * 4.2)) * 0.13 });
    _act(A[3], { armLx: wave * 0.5, armRx: -wave * 0.5, lift: Math.abs(Math.sin(lt * 4.2 + 1)) * 0.13 });
  }
  for (const f of FX) { // kupu-kupu terbang mengepak
    f.obj.position.set(f.x + Math.sin(lt * 0.9 + f.seed) * 0.8, f.y + Math.sin(lt * 2.6 + f.seed) * 0.26, f.z + Math.cos(lt * 0.7 + f.seed) * 0.35);
    f.obj.rotation.y = Math.cos(lt * 0.9 + f.seed) * 0.9;
    const flap = 0.25 + Math.abs(Math.sin(lt * 13 + f.seed)) * 0.85;
    if (f.obj.children[0]) f.obj.children[0].rotation.z = -flap;
    if (f.obj.children[1]) f.obj.children[1].rotation.z = flap;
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
  // penata prop + meja bibit cadangan berlabel
  add(CREW.prop, 5.9, Z + 0.2, { armR: [-1.0, 0.3], armL: [-0.6, -0.4] });
  const pt = table(6.2, Z - 1.5, 2.7); g.add(pt);
  for (let i = 0; i < 3; i++) {
    const b = bananaSeedling(0.62); b.position.set(5.55 + i * 0.72, 1.4, Z - 1.68); g.add(b);
  }
  // crew efek banjir + tangki/selang standby pekarangan Tetangga
  add(CREW.flood, 9.3, Z + 1.2, { armR: flood ? [-1.6, 0.5] : [-0.7, 0.4], armL: [-0.7, -0.4] });
  g.add(cyl(1.05, 1.05, 2.6, toon('#2f7fc4'), 10.6, 1.3, Z + 0.4, 1.02, 18));
  const coil = M(new THREE.TorusGeometry(0.78, 0.17, 8, 24), toon('#2e7d5b'), 9.2, 0.85, Z - 0.6, 1.03);
  coil.rotation.y = 0.5; g.add(coil);
  g.traverse((o) => { o.castShadow = false; }); // bayangan crew tidak jatuh ke subjek
  scene.add(g);
  return g;
}

// ---------- BIBIT PISANG PESTA: prop + set pesta dunia kecamatan ----------
// Pisang bentuk benar terkunci: batang semu berlapis pelepah hijau segar
// melebar di pangkal TANPA cincin mendatar, daun lebar lentur menjuntai
// satu helai utuh, anakan di pangkal, tandan sisir bertingkat rapi,
// jantung pisang merah-ungu menjuntai di ujung tandan.
const PENGANTIN_PRIA = { skin: '#c98a5a', shirt: '#7c2d12', pants: '#451a03', hat: 'peci', hatColor: '#b45309', trim: '#f59e0b' };
const PENGANTIN_WANITA = { skin: '#e0aa72', shirt: '#b91c1c', pants: '#7f1d1d', hat: 'hijab', hatColor: '#d9a441', skirt: true, trim: '#fde68a' };
const TAMU = [
  { skin: '#b87a4e', shirt: '#2563eb', pants: '#1f2937', hat: 'peci', hatColor: '#26221f' },
  { skin: '#e0aa72', shirt: '#db2777', pants: '#831843', hat: 'hijab', hatColor: '#fbcfe8', skirt: true },
  { skin: '#c98a5a', shirt: '#0e7490', pants: '#164e63', hat: 'none', hatColor: '#26221f' },
  { skin: '#a96f42', shirt: '#9333ea', pants: '#581c87', hat: 'hijab', hatColor: '#e9d5ff', skirt: true },
  { skin: '#e0aa72', shirt: '#ea580c', pants: '#431407', hat: 'cap', hatColor: '#1f2937' },
  { skin: '#b87a4e', shirt: '#0891b2', pants: '#083344', hat: 'peci', hatColor: '#f2b33d' },
];
function bananaBlade(len, wid, color = '#4e9b3a') {
  const b = sph(0.5, toon(color), 0, 0, 0, 1.03);
  b.scale.set(len, 0.09, wid);
  const rib = cyl(0.035, 0.05, len * 0.96, toon('#74bc54'), 0, 0.015, 0, 0, 6);
  rib.rotation.z = Math.PI / 2;
  const g = new THREE.Group(); g.add(b, rib); return g;
}
function bananaCrown(s, n = 8) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + rnd(i * 3) * 0.4;
    const holder = new THREE.Group(); holder.rotation.y = -a;
    const blade = bananaBlade((2.15 + rnd(i + 4) * 0.55) * s, 1.02 * s, i % 3 ? '#57aa40' : '#68bc4c');
    blade.position.set(1.15 * s, (0.55 - (i % 3) * 0.22) * s, 0);
    blade.rotation.z = -0.38 - (i % 3) * 0.16; // lentur menjuntai ke bawah
    holder.add(blade); g.add(holder);
  }
  const spear = cyl(0.09 * s, 0.14 * s, 1.5 * s, toon('#68bc4c'), 0, 0.72 * s, 0, 1.06, 10);
  spear.rotation.z = 0.14; g.add(spear); // daun muda menggulung tegak di tengah
  return g;
}
function bananaBunch(s = 1, ripe = true, jantung = true) {
  const g = new THREE.Group();
  const stem = cyl(0.09 * s, 0.13 * s, 2.3 * s, toon('#7a9a3a'), 0, -1.05 * s, 0, 1.05, 10);
  g.add(stem);
  const fruitCol = ripe ? '#f2c14e' : '#8fbf4d';
  for (let tier = 0; tier < 5; tier++) { // sisir bertingkat rapi melingkar
    const ty = (-0.28 - tier * 0.34) * s, n = 7;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + tier * 0.45;
      const banana = M(new THREE.CapsuleGeometry(0.105 * s, 0.42 * s, 4, 10), toon(fruitCol),
        Math.cos(a) * 0.34 * s, ty, Math.sin(a) * 0.34 * s, 1.07);
      banana.rotation.z = Math.cos(a) * 0.85; banana.rotation.x = -Math.sin(a) * 0.85; // ujung menengadah
      g.add(banana);
      const tip = sph(0.055 * s, toon('#5d3a1a'), Math.cos(a) * 0.58 * s, ty + 0.24 * s, Math.sin(a) * 0.58 * s);
      g.add(tip);
    }
  }
  if (jantung) { // jantung pisang merah-ungu menjuntai di ujung tandan
    const j = new THREE.Group(); j.position.set(0, -2.15 * s, 0);
    for (let i = 0; i < 4; i++) {
      const layer = sph((0.34 - i * 0.055) * s, toon(i % 2 ? '#9d2c4a' : '#b83a5a'), 0, -i * 0.24 * s, 0, 1.05);
      layer.scale.set(1, 1.35, 1); j.add(layer);
    }
    const tip = cone(0.16 * s, 0.5 * s, toon('#7e1f3c'), 0, -1.12 * s, 0, 1.06);
    tip.rotation.x = Math.PI; j.add(tip);
    for (let i = 0; i < 6; i++) { // bunga kecil kuning di sela kelopak
      const a = i / 6 * 6.28;
      j.add(sph(0.07 * s, toon('#f7d154'), Math.cos(a) * 0.3 * s, -0.18 * s, Math.sin(a) * 0.3 * s, 1.08));
    }
    g.add(j);
  }
  return g;
}
function bananaTree(x, z, s = 1, opts = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const H = 5.6 * s;
  const baseCone = cyl(0.52 * s, 0.78 * s, 1.1 * s, toon('#6d9a44'), 0, 0.55 * s, 0, 1.04, 14);
  g.add(baseCone); // pangkal melebar
  const stem = cyl(0.34 * s, 0.52 * s, H, toon('#7fae4e'), 0, H / 2 + 0.4 * s, 0, 1.035, 14);
  g.add(stem);
  for (let i = 0; i < 7; i++) { // pelepah berlapis vertikal, TANPA cincin mendatar
    const a = i / 7 * Math.PI * 2;
    const sheath = box(0.3 * s, H * (0.72 + rnd(i + x) * 0.24), 0.07 * s,
      toon(i % 2 ? '#8fbf5a' : '#6d9a44'), Math.cos(a) * 0.42 * s, H * 0.52, Math.sin(a) * 0.42 * s, 1.03);
    sheath.rotation.y = -a + Math.PI / 2; sheath.rotation.z = Math.cos(a) * 0.05;
    g.add(sheath);
  }
  const crown = bananaCrown(s, 9); crown.position.set(0, H + 0.45 * s, 0); g.add(crown);
  if (opts.bunch) {
    const b = bananaBunch(s * 1.05, opts.ripe !== false, opts.jantung !== false);
    b.position.set(0.55 * s, H + 0.25 * s, 0.3 * s); b.rotation.z = 0.22; g.add(b);
  }
  const suckers = opts.suckers ?? 2;
  for (let i = 0; i < suckers; i++) { // anakan di pangkal, tinggi bertingkat
    const a = 0.7 + i * 2.2, ss = s * (0.34 + i * 0.16);
    const pup = new THREE.Group();
    pup.position.set(Math.cos(a) * 0.95 * s, 0, Math.sin(a) * 0.95 * s);
    pup.add(cyl(0.16 * ss * 2, 0.3 * ss * 2, 2.6 * ss, toon('#7fae4e'), 0, 1.3 * ss, 0, 1.05, 10));
    const pc = bananaCrown(ss * 1.15, 5); pc.position.y = 2.7 * ss; pup.add(pc);
    g.add(pup);
  }
  return g;
}
function bananaSeedling(s = 1) {
  const g = new THREE.Group();
  const goni = cyl(0.42 * s, 0.52 * s, 0.85 * s, toon('#c9a86e'), 0, 0.42 * s, 0, 1.05, 12);
  g.add(goni); // bonggol dibungkus karung goni basah
  for (let i = 0; i < 3; i++) {
    const band = M(new THREE.TorusGeometry((0.47 - i * 0.03) * s, 0.035 * s, 6, 16), toon('#a9743f'), 0, (0.2 + i * 0.28) * s, 0);
    band.rotation.x = Math.PI / 2; g.add(band);
  }
  for (let i = 0; i < 9; i++) { // akar serabut menjuntai dari bonggol
    const a = rnd(i * 3) * 6.28;
    const root = cyl(0.02 * s, 0.035 * s, 0.55 * s, toon('#e8d9a8'), Math.cos(a) * 0.34 * s, -0.12 * s, Math.sin(a) * 0.34 * s, 0, 6);
    root.rotation.z = Math.cos(a) * 0.5; root.rotation.x = -Math.sin(a) * 0.5; g.add(root);
  }
  g.add(cyl(0.2 * s, 0.36 * s, 1.7 * s, toon('#7fae4e'), 0, 1.55 * s, 0, 1.05, 12));
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    const sheath = box(0.2 * s, 1.45 * s, 0.06 * s, toon(i % 2 ? '#8fbf5a' : '#6d9a44'),
      Math.cos(a) * 0.26 * s, 1.5 * s, Math.sin(a) * 0.26 * s, 1.03);
    sheath.rotation.y = -a + Math.PI / 2; g.add(sheath);
  }
  const crown = bananaCrown(s * 0.62, 6); crown.position.y = 2.45 * s; g.add(crown);
  return g;
}
function bouquet(s = 1, wilted = false) {
  const g = new THREE.Group();
  const cols = wilted ? ['#a98a5a', '#8a6a42', '#b59a6a'] : ['#e11d63', '#f59e0b', '#ffffff', '#db2777', '#f7d154'];
  const wrap = cone(0.62 * s, 1.15 * s, toon(wilted ? '#b8a888' : '#fbcfe8'), 0, -0.45 * s, 0, 1.04);
  wrap.rotation.x = Math.PI; g.add(wrap);
  const ribbon = M(new THREE.TorusGeometry(0.3 * s, 0.07 * s, 6, 16), toon(wilted ? '#8a6a42' : '#e11d63'), 0, -0.78 * s, 0, 1.06);
  ribbon.rotation.x = Math.PI / 2; g.add(ribbon);
  for (let i = 0; i < 17; i++) {
    const a = rnd(i * 3) * 6.28, r = Math.sqrt(rnd(i + 8)) * 0.62 * s;
    const droop = wilted ? -0.35 - rnd(i) * 0.3 : rnd(i + 4) * 0.3;
    const fl = sph((0.2 + rnd(i + 2) * 0.1) * s, toon(cols[i % cols.length]),
      Math.cos(a) * r, (0.28 + droop) * s, Math.sin(a) * r, 1.07);
    fl.scale.y = 0.8; g.add(fl);
    g.add(sph(0.07 * s, toon(wilted ? '#6e4a2a' : '#f7d154'), Math.cos(a) * r, (0.42 + droop) * s, Math.sin(a) * r));
    const lf = leaf(Math.cos(a) * r * 1.25, (0.05 + droop * 0.6) * s, Math.sin(a) * r * 1.25, s * 0.7,
      wilted ? '#8a7a4a' : '#57aa40', a);
    g.add(lf);
  }
  return g;
}
function envelope(s = 1) {
  const g = new THREE.Group();
  g.add(box(0.95 * s, 0.62 * s, 0.05 * s, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 0, 0, 1.04));
  const flap = box(0.95 * s, 0.34 * s, 0.06 * s, toon('#f3e5c3'), 0, 0.16 * s, 0.01 * s);
  flap.rotation.x = 0.0; g.add(flap);
  g.add(sph(0.09 * s, toon('#e11d63'), 0, 0, 0.06 * s, 1.08));
  return g;
}
function tentSet(scene) {
  const g = new THREE.Group();
  const stripeTex = canvasTex(256, 256, (c) => {
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fdf0d2' : '#d92b20'; c.fillRect(i * 32, 0, 32, 256); }
  });
  for (const px of [-7.6, 7.6]) for (const pz of [-5.6, 3.4])
    g.add(cyl(0.14, 0.16, 7.4, toon('#8a6238'), px, 3.7, pz, 1.04, 10));
  for (const side of [-1, 1]) {
    const roof = box(16.4, 0.22, 5.6, texMat(stripeTex, 6, 2), 0, 8.0, -1.1 + side * 2.35, 1.008);
    roof.rotation.x = side * -0.34; g.add(roof);
    for (let i = 0; i < 15; i++) { // renda terpal bergelombang
      const sc = sph(0.3, toon(i % 2 ? '#e2574c' : '#fff6da'), -7.7 + i * 1.1, 7.18, side > 0 ? 3.55 : -5.75, 1.03);
      sc.scale.set(1.25, 0.62, 0.4); g.add(sc);
    }
  }
  const ridge = cyl(0.22, 0.22, 16.4, toon('#b91c1c'), 0, 8.9, -1.1, 1.03, 10);
  ridge.rotation.z = Math.PI / 2; g.add(ridge);
  for (const px of [-8.6, 8.6]) { // umbul-umbul
    g.add(cyl(0.07, 0.09, 7.6, toon('#c9a86e'), px, 3.8, 3.8, 1.05, 8));
    for (let i = 0; i < 5; i++) {
      const flag = box(0.16, 1.05 - i * 0.14, 0.55, toon(['#e11d63', '#f59e0b', '#2563eb', '#16a34a', '#9333ea'][i]),
        px + 0.32, 7.0 - i * 0.62, 3.8, 1.05);
      flag.rotation.z = 0.35; g.add(flag);
    }
  }
  scene.add(g); return g;
}
function pelaminan(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(box(9.6, 0.5, 3.6, toon('#b91c1c'), 0, 0.25, 0, 1.01)); // panggung
  g.add(box(9.6, 5.6, 0.35, toon('#fdf0d2'), 0, 3.3, -1.65, 1.008)); // latar
  g.add(box(8.6, 4.7, 0.18, toon('#fde8f1'), 0, 3.15, -1.42));
  for (let i = 0; i < 26; i++) { // lengkung bunga di latar
    const a = Math.PI * (i / 25);
    const fl = sph(0.3 + rnd(i) * 0.14, toon(['#e11d63', '#f59e0b', '#ffffff', '#db2777'][i % 4]),
      Math.cos(a) * 3.9, 1.6 + Math.sin(a) * 3.6, -1.25, 1.05);
    g.add(fl);
    g.add(leaf(Math.cos(a) * 4.25, 1.5 + Math.sin(a) * 3.7, -1.3, 0.85, '#57aa40', a));
  }
  const sofa = new THREE.Group(); sofa.position.set(0, 0.5, -0.55);
  sofa.add(box(4.6, 0.85, 1.5, toon('#7c2d12'), 0, 0.75, 0, 1.02));
  sofa.add(box(4.6, 1.9, 0.45, toon('#9a3412'), 0, 1.75, -0.62, 1.02));
  for (const side of [-1, 1]) sofa.add(box(0.55, 1.5, 1.5, toon('#7c2d12'), side * 2.35, 1.15, 0, 1.02));
  for (const cx of [-1.4, 0, 1.4]) sofa.add(box(1.15, 0.35, 1.25, toon('#f59e0b'), cx, 1.28, 0.05, 1.03));
  g.add(sofa);
  for (const side of [-1, 1]) { // tiang bunga sisi pelaminan
    g.add(cyl(0.13, 0.17, 3.4, toon('#8a6238'), side * 4.3, 2.2, 0.4, 1.04, 10));
    const bq = bouquet(1.5); bq.position.set(side * 4.3, 4.35, 0.4); g.add(bq);
  }
  return g;
}
function organSet(x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const kb = box(2.9, 0.32, 0.95, toon('#262b31'), 0, 1.95, 0, 1.02); kb.rotation.x = -0.12; g.add(kb);
  for (let i = 0; i < 14; i++) g.add(box(0.15, 0.06, 0.55, toon('#ffffff'), -1.3 + i * 0.2, 2.13, 0.12));
  for (const side of [-1, 1]) {
    const leg = cyl(0.06, 0.06, 1.9, toon('#333a42'), side * 1.15, 0.95, 0, 0, 8);
    leg.rotation.z = side * 0.22; g.add(leg);
    const spk = box(1.05, 1.7, 0.95, toon('#1f2937'), side * 2.5, 1.55, -0.3, 1.02); g.add(spk);
    const cone1 = cyl(0.36, 0.2, 0.18, toon('#4b5563'), side * 2.5, 1.85, 0.22, 1.05, 16);
    cone1.rotation.x = Math.PI / 2; g.add(cone1);
    const cone2 = cyl(0.22, 0.12, 0.16, toon('#6b7280'), side * 2.5, 1.1, 0.22, 1.05, 14);
    cone2.rotation.x = Math.PI / 2; g.add(cone2);
    g.add(cyl(0.07, 0.07, 0.75, toon('#333a42'), side * 2.5, 0.37, -0.3, 0, 8));
  }
  return g;
}
function prasmanan(x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  g.add(box(6.4, 1.25, 1.7, toon('#ffffff'), 0, 0.72, 0, 1.01)); // taplak putih
  g.add(box(6.4, 0.34, 1.74, toon('#b91c1c'), 0, 1.32, 0, 1.01));
  for (let i = 0; i < 4; i++) { // panci prasmanan berpenutup kubah
    const px = -2.35 + i * 1.55;
    g.add(cyl(0.58, 0.5, 0.42, toon('#c0c8cc'), px, 1.68, 0, 1.04, 16));
    const dome = sph(0.56, toon('#d7dee2'), px, 1.92, 0, 1.04); dome.scale.y = 0.62; g.add(dome);
    g.add(sph(0.11, toon('#8a6238'), px, 2.3, 0, 1.08));
    g.add(cyl(0.3, 0.34, 0.3, toon('#9aa3ab'), px, 1.42, 0, 0, 12));
  }
  for (let i = 0; i < 6; i++) g.add(cyl(0.34, 0.28, 0.07, toon('#ffffff'), 2.85, 1.55 + i * 0.09, 0.35, 1.04, 14));
  const fruit = new THREE.Group(); fruit.position.set(-3.0, 1.5, 0.3);
  fruit.add(cyl(0.55, 0.38, 0.35, toon('#c9a86e'), 0, 0.18, 0, 1.04, 14));
  for (let i = 0; i < 8; i++) {
    const a = rnd(i * 3) * 6.28;
    fruit.add(sph(0.2, toon(['#f59e0b', '#d92b20', '#8fbf4d'][i % 3]), Math.cos(a) * 0.3, 0.48 + rnd(i) * 0.22, Math.sin(a) * 0.3, 1.07));
  }
  g.add(fruit);
  return g;
}
function chair(x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  g.add(box(1.05, 0.14, 1.0, toon('#2563eb'), 0, 1.05, 0, 1.03));
  g.add(box(1.05, 1.5, 0.13, toon('#1d4ed8'), 0, 1.95, -0.46, 1.03));
  for (const px of [-0.42, 0.42]) for (const pz of [-0.4, 0.4])
    g.add(cyl(0.05, 0.05, 1.05, toon('#9aa3ab'), px, 0.52, pz, 0, 8));
  return g;
}
function seatedGuest(style, x, z, heading, pose = {}) {
  const c = person(style, x, z, heading, { crouch: 0.72, legL: -1.25, legR: -1.25, ...pose });
  c.group.position.y = 0.55; if (c._base) c._base.y = 0.55;
  return c;
}
function trashBin(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(cyl(0.72, 0.56, 1.55, toon('#2e7d5b'), 0, 0.78, 0, 1.04, 16));
  const rim = M(new THREE.TorusGeometry(0.72, 0.07, 8, 20), toon('#1f5c42'), 0, 1.56, 0, 1.04);
  rim.rotation.x = Math.PI / 2; g.add(rim);
  g.add(cyl(0.66, 0.66, 0.1, toon('#3a2a1a'), 0, 1.5, 0, 0, 16));
  return g;
}
function shovel(x, y, z, rz = 0.6) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.z = rz;
  g.add(cyl(0.055, 0.055, 2.1, toon('#a9743f'), 0, 0.7, 0, 1.05, 8));
  const blade = box(0.52, 0.85, 0.09, toon('#9aa3ab'), 0, -0.75, 0, 1.05);
  blade.rotation.x = 0.25; g.add(blade);
  return g;
}
function partyBase(s) {
  base(s);
  tentSet(s);
  s.add(pelaminan(0, -6.4));
  const carpet = box(3.4, 0.06, 9.5, toon('#b91c1c'), 0, 0.04, 0.6);
  carpet.castShadow = false; s.add(carpet);
}

const PANELS = [
  { id: 'hook-bibit-dipanggul', build(s) { // 1 Darto MELANGKAH memanggul bibit, tamu berbalik terkejut
      partyBase(s);
      const darto = person(DARTO, -0.7, 2.6, 0.35, { legL: -0.62, legR: 0.5, lean: 0.14,
        armR: [-2.75, 0.55], armL: [0.55, -0.5], head: [0, 0.35, 0.1], y: 0.12 });
      const seed = bananaSeedling(0.88); seed.position.set(0.45, 2.95, 2.15); seed.rotation.z = -0.5; seed.rotation.x = 0.25; holdProp(darto, seed);
      const aku = person(AKU, -2.75, 3.4, 0.55, { legL: -0.4, legR: 0.35, armR: [-1.6, 0.3], armL: [-2.2, -0.6], head: [0, 0.55, -0.16], lean: -0.08 });
      const g1 = person(TAMU[0], 2.9, 2.2, -0.85, { armL: [-2.3, -0.7], armR: [-2.3, 0.7], head: [0, -0.5, 0.18], legL: -0.3, legR: 0.28 });
      const g2 = person(TAMU[1], 4.25, 3.3, -0.5, { armR: [-2.5, 0.8], armL: [-0.9, -0.4], head: [0.1, -0.45, -0.2] });
      const env = envelope(1.1); env.position.set(3.55, 2.9, 2.95); env.rotation.z = 0.4; holdProp(g1, env);
      const bq = bouquet(0.95); bq.position.set(4.95, 3.35, 3.75); bq.rotation.z = -0.35; holdProp(g2, bq);
      s.add(darto.group, seed, aku.group, g1.group, g2.group, env, bq,
        chair(-5.2, 1.2, 0.5), chair(5.9, 0.6, -0.5), butterfly(-2.2, 4.6, 3.6));
    }, cam: [[0.4, 4.15, 12.2], [0.4, 2.75, 0.4]] },
  { id: 'aturan-amplop-buket', build(s) { // 2 tamu antre amplop + buket, tangan bergerak
      partyBase(s);
      s.add(table(-2.6, 1.6, 3.2));
      const boxAmplop = box(1.5, 1.7, 1.1, toon('#b91c1c'), -2.6, 2.25, 1.55, 1.03); s.add(boxAmplop);
      s.add(box(1.1, 0.14, 0.2, toon('#451a03'), -2.6, 3.12, 1.55));
      const g1 = person(TAMU[2], -0.7, 2.5, -0.75, { legL: -0.45, legR: 0.4, armR: [-1.7, 0.25], armL: [0.4, -0.45], lean: 0.12, head: [0.15, -0.4, 0] });
      const env = envelope(1.15); env.position.set(-1.75, 3.35, 2.05); env.rotation.set(0.4, 0.3, 0.25); holdProp(g1, env);
      const g2 = person(TAMU[3], 1.9, 3.1, -0.45, { legL: 0.42, legR: -0.48, armL: [-1.35, -0.3], armR: [-1.1, 0.45], head: [0, -0.35, 0.14] });
      const bq = bouquet(1.15); bq.position.set(1.15, 2.75, 3.75); bq.rotation.z = 0.3; holdProp(g2, bq);
      const g3 = person(TAMU[4], 4.3, 2.4, -0.7, { armR: [-2.6, 0.7], armL: [-0.6, -0.5], head: [0, -0.4, -0.15], legL: -0.35, legR: 0.3 });
      const aku = person(AKU, -4.9, 3.2, 0.65, { armR: [-1.45, 0.3], armL: [0.45, -0.4], legL: -0.4, legR: 0.38, head: [0, 0.5, 0.1] });
      s.add(g1.group, env, g2.group, bq, g3.group, aku.group, chair(5.9, 0.8, -0.5));
    }, cam: [[0.2, 4.1, 12.0], [0.2, 2.7, 0.4]] },
  { id: 'tetangga-mengejek', build(s) { // 3 Tetangga menunjuk tertawa perut bergoyang
      partyBase(s);
      const tet = person(TETANGGA, -2.3, 2.7, 0.72, { armR: [-1.65, 0.2], armL: [-0.35, -0.85], head: [-0.28, 0.45, -0.22], lean: -0.14, legL: -0.38, legR: 0.42, y: 0.1 });
      const bq = bouquet(1.5); bq.position.set(-3.55, 2.6, 3.3); bq.rotation.z = 0.55; holdProp(tet, bq);
      const darto = person(DARTO, 1.5, 2.5, -0.3, { legL: -0.58, legR: 0.48, lean: 0.13, armR: [-2.7, 0.5], armL: [0.5, -0.45], head: [0, -0.3, 0.08], y: 0.1 });
      const seed = bananaSeedling(1.0); seed.position.set(2.7, 3.1, 2.05); seed.rotation.z = -0.5; holdProp(darto, seed);
      const g1 = seatedGuest(TAMU[5], 4.9, 1.5, -0.6, { armL: [-2.4, -0.8], armR: [-2.4, 0.8], head: [-0.2, -0.3, 0.15] });
      const g2 = seatedGuest(TAMU[1], -5.1, 1.3, 0.55, { armR: [-2.5, 0.75], armL: [-1.2, -0.5], head: [-0.18, 0.35, -0.14] });
      s.add(tet.group, bq, darto.group, seed, g1.group, g2.group, chair(4.9, 1.35, -0.6), chair(-5.1, 1.15, 0.55));
    }, cam: [[0.1, 4.1, 12.2], [0.1, 2.7, 0.4]] },
  { id: 'darto-melewati-prasmanan', build(s) { // 4 Darto melangkah melewati prasmanan, bibit di bahu
      partyBase(s);
      s.add(prasmanan(-2.9, 0.9, 0.1), organSet(5.6, -1.6, -0.5));
      const singer = person(TAMU[1], 4.35, 0.6, -0.35, { armR: [-2.15, 0.45], armL: [-2.5, -0.75], head: [-0.15, -0.25, 0.16], legL: -0.32, legR: 0.36, y: 0.08 });
      const mic = cyl(0.05, 0.05, 0.75, toon('#262b31'), 3.85, 3.6, 1.05, 1.06, 8); mic.rotation.z = 0.7;
      const darto = person(DARTO, -0.5, 3.1, 0.42, { legL: 0.52, legR: -0.6, lean: 0.15, armR: [-2.8, 0.55], armL: [0.6, -0.55], head: [0.05, 0.4, 0.1], y: 0.13 });
      const seed = bananaSeedling(1.05); seed.position.set(0.8, 3.2, 2.6); seed.rotation.z = -0.52; seed.rotation.x = 0.2; holdProp(darto, seed);
      const g1 = person(TAMU[0], -5.3, 2.9, 0.8, { armL: [-1.5, -0.4], armR: [-0.8, 0.5], head: [0.2, 0.5, 0], legL: -0.3, legR: 0.26 });
      s.add(singer.group, mic, darto.group, seed, g1.group, butterfly(2.6, 4.8, 3.4, '#db2777'));
    }, cam: [[0.3, 4.2, 12.4], [0.3, 2.75, 0.2]] },
  { id: 'reveal-rumah-baru', build(s) { // 5 pengantin bangkit menyambut, Darto menyerahkan bibit tegak
      partyBase(s);
      const darto = person(DARTO, -1.7, 1.9, 0.55, { legL: -0.42, legR: 0.38, lean: 0.16, armR: [-1.55, 0.3], armL: [-1.35, -0.35], head: [0.12, 0.4, 0] });
      const seed = bananaSeedling(0.95); seed.position.set(-0.15, 0.35, 2.85); holdProp(darto, seed);
      const groom = person(PENGANTIN_PRIA, 1.55, 0.7, -0.45, { legL: -0.4, legR: 0.34, armL: [-1.6, -0.3], armR: [-0.9, 0.55], head: [0.1, -0.4, 0.12], lean: 0.1 });
      const bride = person(PENGANTIN_WANITA, 3.3, 0.85, -0.55, { armL: [-2.35, -0.65], armR: [-2.35, 0.65], head: [0, -0.45, -0.16], legL: -0.28, legR: 0.3, y: 0.07 });
      const aku = person(AKU, -4.4, 3.0, 0.7, { armR: [-1.5, 0.3], armL: [-2.1, -0.6], head: [0, 0.55, 0.12], legL: -0.36, legR: 0.34 });
      s.add(darto.group, seed, groom.group, bride.group, aku.group);
    }, cam: [[0.4, 4.05, 11.8], [0.4, 2.75, 0]] },
  { id: 'menanam-di-halaman', build(s) { // 6 menanam bersama berjongkok menggali di halaman rumah baru
      base(s); s.add(house(-1.5, -11.4, 0.05), coconut(8.8, -4.6, 1.05), tree(-9.2, -4.4, 1.1));
      s.add(fence(0, -4.2, 15, 0));
      const hole = cyl(0.95, 0.7, 0.35, texMat(soilTex, 2, 1), 0.4, 0.16, 2.4, 1.03, 18); s.add(hole);
      const seed = bananaSeedling(0.95); seed.position.set(0.4, 0.3, 2.4);
      const groom = person(PENGANTIN_PRIA, -1.6, 3.0, 0.65, { crouch: 0.42, lean: 0.34, armR: [-1.8, 0.3], armL: [-1.2, -0.4], head: [0.3, 0.45, 0] });
      const bride = person(PENGANTIN_WANITA, 2.45, 3.05, -0.65, { crouch: 0.4, lean: 0.32, armL: [-1.8, -0.3], armR: [-1.15, 0.45], head: [0.3, -0.45, 0.1] });
      const darto = person(DARTO, -3.45, 2.2, 0.65, { crouch: 0.3, lean: 0.28, armR: [-2.0, 0.5], armL: [-0.8, -0.4], head: [0.2, 0.5, 0] });
      s.add(seed, groom.group, bride.group, darto.group, shovel(-2.55, 0.95, 3.45, 0.85),
        pot(5.4, 0, 1.2, 1.05), butterfly(3.8, 3.9, 3.2));
    }, cam: [[0.2, 4.0, 12.0], [0.2, 2.6, 0.2]] },
  { id: 'pisang-beranak', build(s) { // 7 rumpun pisang beranak, Darto menghitung menunjuk
      base(s, false); s.add(house(-9.8, -9.8, 0.38), fence(1, -4.0, 14, 0), coconut(9.2, -4.8, 1.05));
      s.add(bananaTree(1.9, -0.6, 1.12, { suckers: 4 }));
      const darto = person(DARTO, -2.4, 2.6, 0.62, { legL: -0.4, legR: 0.36, armR: [-1.7, 0.25], armL: [-2.3, -0.65], head: [0, 0.5, -0.12], lean: 0.06 });
      const groom = person(PENGANTIN_PRIA, -4.7, 3.1, 0.7, { armL: [-2.45, -0.7], armR: [-1.3, 0.4], head: [-0.12, 0.5, 0.14], legL: -0.3, legR: 0.3 });
      const bride = person(PENGANTIN_WANITA, 4.75, 2.7, -0.5, { armR: [-1.65, 0.3], armL: [-0.9, -0.5], head: [0.05, -0.45, 0], crouch: 0.18, lean: 0.18 });
      s.add(darto.group, groom.group, bride.group, butterfly(4.2, 5.2, 2.4, '#9333ea'));
    }, cam: [[0.5, 4.4, 13.0], [0.5, 2.85, -0.4]] },
  { id: 'keluarga-bertambah', build(s) { // 8 keluarga bertambah, anak melambai di bawah pisang
      base(s); s.add(house(1.5, -11.4, -0.05), tree(-8.8, -4.6, 1.1, '#f59e0b'));
      s.add(bananaTree(-4.6, -1.2, 1.18, { suckers: 3, bunch: true, ripe: false }));
      const groom = person(PENGANTIN_PRIA, 0.6, 2.7, 0.3, { legL: -0.38, legR: 0.34, armR: [-2.65, 0.7], armL: [-0.7, -0.45], head: [0, 0.3, 0.1] });
      const bride = person(PENGANTIN_WANITA, 2.75, 2.85, -0.25, { armL: [-1.5, -0.35], armR: [-2.4, 0.65], head: [0, -0.2, -0.14], legL: -0.3, legR: 0.28 });
      const child = person({ skin: '#e0aa72', shirt: '#f2b33d', pants: '#2563eb', hat: 'none', hatColor: '#26221f' },
        1.7, 3.9, 0.1, { armL: [-2.7, -0.8], armR: [-2.7, 0.8], head: [-0.15, 0, 0.18], legL: -0.45, legR: 0.4, y: 0.16 }, 0.58);
      const aku = person(AKU, -2.2, 3.5, 0.55, { armR: [-1.55, 0.3], armL: [0.45, -0.4], head: [0, 0.45, 0.1], legL: -0.36, legR: 0.34 });
      s.add(groom.group, bride.group, child.group, aku.group, pot(5.6, 0, 1.4, 1));
    }, cam: [[0.3, 4.2, 12.6], [0.3, 2.8, 0]] },
  { id: 'daun-buah-anakan', build(s) { // 9 daun membungkus, buah dimakan, anakan dibagikan
      base(s, false); s.add(house(10.5, -10.8, -0.35), fence(-1, -4.0, 13, 0), coconut(-9, -4.6, 1));
      s.add(bananaTree(-4.9, -0.9, 1.08, { suckers: 2, bunch: true, ripe: true }));
      s.add(table(0.6, 2.2, 4.2));
      const wrapLeaf = bananaBlade(2.3, 0.85, '#57aa40'); wrapLeaf.position.set(-0.7, 1.62, 2.35); wrapLeaf.rotation.y = 0.4;
      const parcel = box(0.95, 0.5, 0.8, toon('#68bc4c'), -0.7, 1.78, 2.35, 1.05); parcel.rotation.y = 0.4;
      const bunch = bananaBunch(0.85, true, false); bunch.position.set(1.65, 3.15, 2.2); bunch.rotation.z = 0.5;
      const bride = person(PENGANTIN_WANITA, -2.5, 3.2, 0.6, { armR: [-1.6, 0.3], armL: [-1.25, -0.4], head: [0.22, 0.45, 0], lean: 0.14, legL: -0.34, legR: 0.3 });
      const neighborW = person(TAMU[3], 3.75, 3.0, -0.6, { armL: [-1.55, -0.3], armR: [-1.2, 0.45], head: [0.12, -0.5, 0.12], legL: -0.36, legR: 0.32 });
      const pup = bananaSeedling(0.72); pup.position.set(2.75, 1.05, 3.55); pup.rotation.z = -0.35; holdProp(neighborW, pup);
      s.add(wrapLeaf, parcel, bunch, bride.group, neighborW.group, pup, butterfly(0.4, 4.7, 3.2));
    }, cam: [[0.2, 4.15, 12.2], [0.2, 2.7, 0.2]] },
  { id: 'buket-tetangga', build(s) { // 10 Tetangga mengangkat buket raksasa bangga
      partyBase(s);
      const tet = person(TETANGGA, -0.6, 2.7, 0.25, { armL: [-2.85, -0.55], armR: [-2.85, 0.55], head: [-0.3, 0.2, 0], legL: -0.42, legR: 0.4, y: 0.14, lean: -0.1 });
      const bq = bouquet(1.5); bq.position.set(-0.6, 4.75, 3.3); holdProp(tet, bq);
      const g1 = seatedGuest(TAMU[0], -4.6, 1.6, 0.5, { armL: [-2.5, -0.8], armR: [-2.5, 0.8], head: [-0.2, 0.3, 0.14] });
      const g2 = seatedGuest(TAMU[1], 3.6, 1.7, -0.45, { armR: [-2.6, 0.8], armL: [-1.4, -0.5], head: [-0.18, -0.3, -0.14] });
      const darto = person(DARTO, 5.6, 3.0, -0.65, { armL: [-0.5, -0.7], armR: [-0.5, 0.7], head: [0.15, -0.5, 0.16], legL: -0.34, legR: 0.3 });
      s.add(tet.group, bq, g1.group, g2.group, darto.group, chair(-4.6, 1.45, 0.5), chair(3.6, 1.55, -0.45));
    }, cam: [[0.2, 4.5, 12.8], [0.2, 2.95, 0.2]] },
  { id: 'buket-layu', build(s) { // 11 buket layu di sampah, Tetangga menangis mengusap mata
      base(s); s.add(house(-2.5, -11.4, 0.08), tree(8.8, -4.6, 1.1), fence(0, -4.2, 15, 0));
      s.add(trashBin(1.6, 2.2));
      const wilt = bouquet(1.4, true); wilt.position.set(1.6, 2.2, 2.35); wilt.rotation.z = 0.6; wilt.rotation.x = 0.3;
      for (let i = 0; i < 10; i++) { // kelopak layu berserakan
        const p = sph(0.16, toon(i % 2 ? '#a98a5a' : '#8a6a42'), 0.4 + rnd(i * 3) * 2.6, 0.12, 3.3 + rnd(i + 5) * 1.1, 1.06);
        p.scale.set(1.3, 0.3, 0.9); s.add(p);
      }
      const tet = person(TETANGGA, -1.5, 3.0, 0.25, { armL: [-2.2, -0.35], armR: [-2.2, 0.35], head: [0.38, 0.35, 0], crouch: 0.14, lean: 0.18 });
      tears(tet);
      const aku = person(AKU, -4.3, 3.4, 0.65, { armR: [-1.5, 0.3], armL: [-0.6, -0.6], head: [0.12, 0.5, 0.14], legL: -0.36, legR: 0.34 });
      s.add(wilt, tet.group, aku.group, pot(5.2, 0, 1.3, 1));
    }, cam: [[0.1, 4.05, 12.0], [0.1, 2.65, 0.3]] },
  { id: 'jantung-pisang', build(s) { // 12 close-up tandan + jantung pisang, pengantin menengadah menunjuk
      base(s, false); s.add(house(-10, -10, 0.4), fence(1, -4.0, 14, 0), tree(9.2, -4.6, 1.05));
      s.add(bananaTree(1.4, -0.7, 1.22, { suckers: 3, bunch: true, ripe: false, jantung: true }));
      const groom = person(PENGANTIN_PRIA, -2.2, 2.9, 0.6, { armR: [-2.9, 0.45], armL: [-0.7, -0.55], head: [-0.42, 0.45, 0], legL: -0.38, legR: 0.34, y: 0.1 });
      const bride = person(PENGANTIN_WANITA, 4.9, 2.8, -0.55, { armL: [-2.85, -0.5], armR: [-2.2, 0.7], head: [-0.4, -0.4, -0.12], legL: -0.32, legR: 0.3, y: 0.09 });
      s.add(groom.group, bride.group, butterfly(-0.6, 5.6, 2.6, '#db2777'));
    }, cam: [[0.6, 4.6, 13.4], [0.6, 3.1, -0.5]] },
  { id: 'tandan-pertama', build(s) { // 13 pengantin memikul setandan pisang ke rumah Darto
      base(s); s.add(house(0.5, -11.4, -0.04), coconut(-8.8, -4.6, 1.05), tree(9, -4.6, 1.05, '#f59e0b'));
      const groom = person(PENGANTIN_PRIA, -1.9, 2.8, 0.45, { legL: -0.62, legR: 0.52, lean: 0.16, armR: [-2.8, 0.5], armL: [0.55, -0.5], head: [0, 0.4, 0.1], y: 0.12 });
      const bunch = bananaBunch(0.95, true, true); bunch.position.set(-0.75, 4.85, 2.5); bunch.rotation.z = 1.05; holdProp(groom, bunch);
      const bride = person(PENGANTIN_WANITA, 1.35, 3.15, -0.3, { legL: 0.5, legR: -0.58, armL: [-2.55, -0.7], armR: [-1.2, 0.45], head: [0, -0.25, -0.14], y: 0.11 });
      const darto = person(DARTO, 4.6, 2.2, -0.7, { armL: [-2.6, -0.75], armR: [-2.6, 0.75], head: [-0.18, -0.5, 0.14], legL: -0.36, legR: 0.34, y: 0.09 });
      s.add(groom.group, bunch, bride.group, darto.group, pot(-5.2, 0, 1.2, 1.05));
    }, cam: [[0.4, 4.35, 12.8], [0.4, 2.9, 0.2]] },
  { id: 'darto-menerima', build(s) { // 14 Darto tertawa tangan terangkat, tandan di meja teras
      base(s); s.add(house(-0.8, -11.2, 0.05), coconut(8.8, -4.6, 1));
      s.add(table(0.4, 1.9, 4.4));
      const bunch = bananaBunch(0.9, true, true); bunch.position.set(0.4, 3.25, 2.1); bunch.rotation.z = 1.25;
      const darto = person(DARTO, -2.9, 2.9, 0.6, { armL: [-2.75, -0.8], armR: [-2.75, 0.8], head: [-0.3, 0.45, -0.16], legL: -0.4, legR: 0.38, y: 0.13, lean: -0.1 });
      const groom = person(PENGANTIN_PRIA, 3.4, 2.8, -0.6, { armR: [-2.5, 0.7], armL: [-1.1, -0.5], head: [-0.15, -0.45, 0.12], legL: -0.36, legR: 0.34 });
      const bride = person(PENGANTIN_WANITA, 5.15, 3.3, -0.5, { armL: [-2.6, -0.75], armR: [-2.6, 0.75], head: [-0.2, -0.35, -0.14], legL: -0.3, legR: 0.3, y: 0.08 });
      const tet = person(TETANGGA, -4.95, 3.4, 0.65, { crouch: 0.2, lean: 0.3, armR: [-1.9, 0.35], armL: [-0.8, -0.45], head: [0.25, 0.55, 0] });
      s.add(bunch, darto.group, groom.group, bride.group, tet.group);
    }, cam: [[0.3, 4.25, 12.6], [0.3, 2.8, 0.2]] },
  { id: 'dua-halaman-pisang', build(s) { // 15 twist+penutup: Tetangga menanam anakan, semua melambai
      base(s, false);
      s.add(house(-9.6, -11.4, 0.3), house(9.8, -11.4, -0.3), coconut(-7.4, -2.6, 0.85), tree(9.8, -4, 1));
      s.add(bananaTree(-5.6, -0.8, 1.15, { suckers: 3, bunch: true, ripe: true }));
      s.add(bananaTree(6.4, -1.1, 0.72, { suckers: 1 }));
      s.add(fence(0.4, -0.6, 3.4, Math.PI / 2));
      const tet = person(TETANGGA, 3.6, 2.9, -0.35, { crouch: 0.4, lean: 0.36, armL: [-1.85, -0.3], armR: [-1.3, 0.45], head: [0.32, -0.25, 0] });
      const pup = bananaSeedling(0.85); pup.position.set(2.55, 0.25, 3.6);
      const darto = person(DARTO, -1.8, 3.5, 0.3, { armR: [-2.85, 0.75], armL: [-0.6, -0.5], head: [0, 0.3, -0.12], legL: -0.38, legR: 0.36, y: 0.08 });
      const groom = person(PENGANTIN_PRIA, -3.9, 3.7, 0.45, { armL: [-2.8, -0.75], armR: [-1.2, 0.45], head: [0, 0.4, 0.12], legL: -0.34, legR: 0.32 });
      const bride = person(PENGANTIN_WANITA, 0.35, 3.8, 0.05, { armL: [-2.8, -0.8], armR: [-2.8, 0.8], head: [-0.12, 0, -0.14], legL: -0.3, legR: 0.3, y: 0.09 });
      s.add(tet.group, pup, shovel(4.6, 1.0, 3.9, -0.8), darto.group, groom.group, bride.group,
        butterfly(-2.8, 5.4, 3, '#db2777'), butterfly(5.2, 4.6, 2.6));
    }, cam: [[0.4, 5.4, 15.0], [0.4, 2.7, -0.6]] },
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
      // caping anyaman bambu: kerucut lebar bertekstur anyaman + cincin rusuk
      const caping = part(
        new THREE.ConeGeometry(H * 0.30, H * 0.16, 28, 1, true),
        toon(style.hatColor), 0, H * 0.315, -H * 0.035, 1.03,
      );
      caping.material = (caping.material as THREE.MeshToonMaterial).clone();
      (caping.material as THREE.MeshToonMaterial).side = THREE.DoubleSide;
      const rim = part(
        new THREE.TorusGeometry(H * 0.30, H * 0.013, 6, 36), toon(shadeOf(style.hatColor, 0.72)),
        0, H * 0.238, -H * 0.035,
      );
      rim.rotation.x = Math.PI / 2;
      this.head.add(caping, rim);
      for (const [ry, rr] of [[0.272, 0.225], [0.30, 0.15]]) {
        const ring = part(
          new THREE.TorusGeometry(H * rr, H * 0.007, 5, 32), toon(shadeOf(style.hatColor, 0.8)),
          0, H * ry, -H * 0.035,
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
      caping.rotation.x = -0.16; rim.rotation.x = Math.PI / 2 - 0.16; // tepi depan terangkat, wajah bebas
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

const BP_T0=[0, 5.87, 12.63, 18.84, 26.51, 30.32, 35.73, 42.66, 47.78, 53.28, 59.34, 64.79, 71.14, 77.62, 88.741];const BP_TRIG=[3.312, 7.502, 13.66, 22.475, 29.103, 31.473, 38.907, 44.117, 47.82, 53.774, 61.984, 66.955, 74.329, 82.394, 89.867];
let bpStage: any = null;
let bpGroup: any = null;
let bpPanel = -1;
function bpInit(w: any) {
  bpStage = CT.stage(w, { light: "day" });
  return bpStage;
}
function bpFrame(t: number, u: number, shot: any) {
  const idx = Math.max(0, PANELS.findIndex((p: any) => p.id === shot.id));
  if (idx !== bpPanel) {
    bpPanel = idx;
    if (bpGroup) bpStage.scene.remove(bpGroup);
    bpGroup = new THREE.Group();
    bpGroup.scale.setScalar(0.6);
    ACTORS = []; FX = [];
    PANELS[idx].build(bpGroup);
    bpStage.scene.add(bpGroup);
  }
  const cam = PANELS[idx].cam;
  bpStage.light("day", { view: [cam[1][0] - cam[0][0], cam[1][2] - cam[0][2]] });
  const skyMesh: any = bpStage.scene.children.find((c: any) => c.material && c.material.uniforms && c.material.uniforms.c0);
  if (skyMesh) {
    const u = skyMesh.material.uniforms;
    ["#d8f2fc", "#bfe6f8", "#93d2f4", "#6fc3f2", "#5db4ec"].forEach((h, i) => u["c" + i].value.set(h));
  }
  if (bpStage.scene.fog) bpStage.scene.fog.color.set("#c4e8f7");
  // Kamera kata pemicu: slide cepat 0,35 dtk tiba tepat di kata pemicu
  // panel lalu tahan. Timing still sementara 7 dtk/panel; trigger
  // disinkron ulang dari VO nyata setelah still disetujui.
  const trig = BP_TRIG[idx];
  const k = Math.max(0, Math.min(1, (t - (trig - 0.35)) / 0.35));
  const e = k * k * (3 - 2 * k);
  const off = 1 - e;
  const pos = [cam[0][0] + off * 2.4, cam[0][1] + off * 0.7, cam[0][2] + off * 3.0];
  actFrame(idx, Math.max(0, t - BP_T0[idx])); // akting sesuai cerita tiap frame
  bpStage.look(pos, cam[1], 38);
  bpStage.dof(0);
}
