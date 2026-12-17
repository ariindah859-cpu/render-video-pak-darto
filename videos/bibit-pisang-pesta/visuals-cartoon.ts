// Bibit-pisang-pesta: 15 panel still syuting dunia lokasi pesta; tiap scene mengganti panel.
CT.shots([
  { id: "hook-bibit-dipanggul" }, { id: "aturan-amplop-buket" }, { id: "tetangga-mengejek" },
  { id: "darto-melewati-prasmanan" }, { id: "reveal-rumah-baru" }, { id: "menanam-di-halaman" },
  { id: "pisang-beranak" }, { id: "keluarga-bertambah" }, { id: "daun-buah-anakan" },
  { id: "buket-tetangga" }, { id: "buket-layu" }, { id: "jantung-pisang" },
  { id: "tandan-pertama" }, { id: "darto-menerima" }, { id: "dua-halaman-pisang" },
], bpInit, (t: number, u: number, shot: any) => { bpFrame(t, u, shot); });
