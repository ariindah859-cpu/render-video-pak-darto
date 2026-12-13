// Kerja Bakti Subuh: one continuous camera rail (world-cartoon.ts); each scene only
// changes the beat. No payoff board/diagram, no big keyword captions (aturan tetap).
CT.shots([
  { id: "hook" }, { id: "aturan" }, { id: "eskalasi" }, { id: "subuh" },
  { id: "kerja" }, { id: "luapan" }, { id: "reveal" }, { id: "payoff" },
  { id: "twist" }, { id: "penutup" },
], kbInit, (t) => { kbFrame(t); });
