// Biopori: satu rail kamera kontinu (world-cartoon.ts); tiap scene hanya
// mengganti beat. Tanpa papan payoff/diagram, tanpa caption kata kunci besar.
CT.shots([
  { id: "hook" }, { id: "aturan" }, { id: "eskalasi" }, { id: "reveal" },
  { id: "penjelasan" }, { id: "hujan" }, { id: "peringatan" }, { id: "payoff" },
  { id: "twist" }, { id: "penutup" },
], bpInit, (t) => { bpFrame(t); });
