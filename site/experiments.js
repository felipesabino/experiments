// The catalog. One entry per folder in site/, newest first.
// A plain script (not JSON + fetch) so index.html also works when opened from disk.
// Fields: slug (= folder name), title, blurb (one line), date (YYYY-MM-DD),
// tags (optional list), thumb (optional file name inside the folder, e.g. "thumb.webp").
window.EXPERIMENTS = [
  { slug: "simulation", title: "Simulation", blurb: "A lab for complex systems. Module 01: can tolerant people build a segregated city?", date: "2026-12-09", tags: ["simulation", "science"], thumb: "thumb.webp" },
  { slug: "world-debt-map", title: "Who owes whom", blurb: "Who developing countries owe money to, 1970–2024, on a world map.", date: "2026-12-02", tags: ["map", "data"], thumb: "thumb.webp" },
];
