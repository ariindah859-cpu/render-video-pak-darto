// Sabut-tempurung: satu rail kamera kontinu (world-cartoon.ts); tiap scene
// hanya mengganti beat. Tanpa papan payoff/diagram, tanpa caption besar.
CT.shots([
  { id: "hook" }, { id: "aturan" }, { id: "eskalasi" }, { id: "reveal" },
  { id: "penjelasan" }, { id: "peringatan" }, { id: "bukti" }, { id: "payoff" },
  { id: "twist" }, { id: "penutup" },
], stInit, (t) => { stFrame(t); });
