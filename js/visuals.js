/* Canvas instruments are local simulations. Each renderer releases its animation on navigation. */
(() => {
  const { state: S, cleanup } = L;
  L.ship = () =>
    `<svg class="ship-svg" viewBox="0 0 600 180" role="img" aria-label="Wayfarer deck systems cross-section"><path class="outline" d="M32 90Q40 38 156 32Q254 28 282 65L448 72 472 46 565 46 578 56 494 62 479 78 564 81 580 90 564 99 479 102 494 118 578 124 565 134 472 134 448 108 282 115Q254 152 156 148Q40 142 32 90Z"/><path d="M80 90H565M156 43V137M248 53V127M282 78H448M282 102H448" fill="none" stroke="currentColor" opacity=".5"/>${Array.from({ length: 15 }, (_, i) => `<rect class="deck" data-a="deck" data-deck="${i + 1}" x="${76 + i * 25}" y="${i < 8 ? 70 : 80}" width="16" height="${i < 8 ? 40 : 20}" rx="3"/>`).join("")}<text x="40" y="173">NX-74209 / INTREPID-TYPE EXPLORER</text><text x="410" y="173">15 DECKS / ONLINE</text></svg>`;
  L.numberGrid = () =>
    `<div class="data-grid numberflow">${Array.from({ length: 60 }, (_, i) => `<span>${(74209 + i * 731) % 99999}</span>`).join("")}</div>`;
  L.wave = () =>
    `<div class="wave" aria-label="Simulated audio processing visualisation">${Array.from({ length: 40 }, (_, i) => `<i style="animation-delay:-${i * 0.13}s"></i>`).join("")}</div>`;
  L.stars = [
    {
      name: "Kestrel",
      x: 0.48,
      y: 0.45,
      class: "G2 V",
      distance: 12.4,
      pop: "4.2 million",
      planets: 4,
    },
    {
      name: "Sol",
      x: 0.16,
      y: 0.62,
      class: "G2 V",
      distance: 70000,
      pop: "9.8 billion",
      planets: 8,
    },
    {
      name: "Vulcan",
      x: 0.3,
      y: 0.23,
      class: "K1 V",
      distance: 69983,
      pop: "4.9 billion",
      planets: 3,
    },
    {
      name: "Deneb",
      x: 0.74,
      y: 0.2,
      class: "A2 Ia",
      distance: 1530,
      pop: "Uninhabited",
      planets: 2,
    },
    {
      name: "Bajor",
      x: 0.79,
      y: 0.72,
      class: "G4 V",
      distance: 52000,
      pop: "3.8 billion",
      planets: 14,
    },
    {
      name: "Sirius",
      x: 0.1,
      y: 0.18,
      class: "A1 V",
      distance: 8.6,
      pop: "2.1 million",
      planets: 5,
    },
    {
      name: "Procyon",
      x: 0.6,
      y: 0.85,
      class: "F5 IV",
      distance: 11.5,
      pop: "340,000",
      planets: 6,
    },
  ];
  L.canvas = (id, kind, options = {}) => {
    const canvas = L.$("#" + id);
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let running = true,
      frame = 0,
      raf = 0,
      t = 0,
      pan = { x: 0, y: 0 },
      zoom = 1,
      drag = null,
      selected = 0,
      rotating = true;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function size() {
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(r.width * devicePixelRatio));
      canvas.height = Math.max(1, Math.floor(r.height * devicePixelRatio));
    }
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    size();
    function draw() {
      if (!running) return;
      const w = canvas.width / devicePixelRatio,
        h = canvas.height / devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      ctx.fillStyle = kind === "molecule" ? "#000" : "#030507";
      ctx.fillRect(0, 0, w, h);
      t += reduced ? 0 : 0.012;
      frame++;
      if (kind === "map" || kind === "scan") {
        ctx.strokeStyle = "#212333";
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 42) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 0; y < h; y += 42) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
      }
      if (["map", "scan", "starfield"].includes(kind)) {
        for (let i = 0; i < 120; i++) {
          let x =
              (((Math.sin(i * 74.31) + 1) / 2) * w +
                (kind === "starfield" ? t * ((i % 5) + 1) * 12 : 0)) %
              w,
            y = ((Math.cos(i * 12.73) + 1) / 2) * h;
          ctx.fillStyle = i % 3 ? "#575f7c" : "#bcbbe2";
          ctx.fillRect(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2);
        }
      }
      if (kind === "map" && options.overlay) {
        ctx.strokeStyle = "#ff996655";
        for (let i = 1; i <= 3; i++) {
          ctx.beginPath();
          ctx.arc(w / 2, h / 2, (Math.min(w, h) * i) / 7, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.font = "12px Antonio";
        ctx.fillStyle = "#ff9966";
        ctx.fillText("LONG RANGE SENSOR OVERLAY / 12.4 LY", 14, 22);
      }
      if (kind === "map") {
        L.stars.forEach((s, i) => {
          const x = (s.x * w - w / 2) * zoom + w / 2 + pan.x,
            y = (s.y * h - h / 2) * zoom + h / 2 + pan.y;
          ctx.fillStyle = i === selected ? "#ffcc66" : "#9999ff";
          ctx.beginPath();
          ctx.arc(x, y, i === selected ? 5 : 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = "12px Antonio, sans-serif";
          ctx.fillText(s.name.toUpperCase(), x + 10, y - 8);
          if (i === selected) {
            ctx.strokeStyle = "#ff9966";
            ctx.strokeRect(x - 13, y - 13, 26, 26);
          }
        });
      }
      if (kind === "scan") {
        const cx = w / 2,
          cy = h / 2,
          r = Math.min(w, h) * 0.43;
        ctx.strokeStyle = "#575d8c";
        for (let a = 1; a < 5; a++) {
          ctx.beginPath();
          ctx.arc(cx, cy, (r * a) / 4, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 1.4);
        const g = ctx.createConicGradient(-0.7, 0, 0);
        g.addColorStop(0, "#9999ff00");
        g.addColorStop(0.11, "#9999ff55");
        g.addColorStop(0.12, "#9999ff00");
        g.addColorStop(1, "#9999ff00");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffcc99";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
        ctx.restore();
        L.stars.slice(0, 5).forEach((s, i) => {
          ctx.fillStyle = i === 2 ? "#cc6666" : "#ffcc66";
          ctx.fillRect(s.x * w, s.y * h, 5, 5);
          ctx.font = "11px monospace";
          ctx.fillText("CT-" + (741 + i), s.x * w + 8, s.y * h);
        });
      }

      if (kind === "telemetry") {
        const samples = options.samples?.() || [];
        ctx.strokeStyle = "#242032";
        for (let y = 20; y < h; y += 35) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
        ["#9999ff", "#ff9966", "#cc99cc"].forEach((color, k) => {
          ctx.beginPath();
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          let active = false;
          samples.forEach((s, i) => {
            if (s[k] == null) {
              active = false;
              return;
            }
            const x = 12 + (i / 59) * (w - 24),
              y = h - 18 - Math.min(1, Math.max(0, s[k])) * (h - 40);
            active ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
            active = true;
          });
          ctx.stroke();
        });
        ctx.font = "11px Antonio";
        ctx.fillStyle = "#bba88b";
        ctx.fillText("60 SECOND WINDOW / MEASURED BROWSER SAMPLES", 12, 14);
      }
      if (kind === "biobed" || kind === "chart") {
        ctx.strokeStyle = "#242032";
        for (let y = 20; y < h; y += 35) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
        const colors = ["#9999ff", "#ff9966", "#cc99cc"];
        for (let k = 0; k < (kind === "chart" ? 3 : 1); k++) {
          ctx.beginPath();
          ctx.strokeStyle = colors[k];
          ctx.lineWidth = 2;
          for (let x = 0; x < w; x++) {
            let y;
            if (kind === "biobed") {
              const p = ((x / w) * 4 + t * 0.5) % 1;
              y =
                h * 0.55 +
                Math.sin(p * 6.28) * 3 -
                (p > 0.4 && p < 0.44
                  ? Math.sin(((p - 0.4) / 0.04) * Math.PI) * h * 0.36
                  : 0) +
                (p > 0.45 && p < 0.48
                  ? Math.sin(((p - 0.45) / 0.03) * Math.PI) * h * 0.16
                  : 0);
            } else
              y =
                h * (0.25 + k * 0.22) +
                Math.sin(x * 0.022 + t * (k + 1)) * h * 0.06 +
                Math.sin(x * 0.11 + t) * 8;
            x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          }
          ctx.stroke();
        }
      }
      if (kind === "molecule") {
        const compound = options.compound || "water",
          atoms =
            compound === "water"
              ? [
                  ["O", 0, 0, 0],
                  ["H", -65, 45, 10],
                  ["H", 65, 45, 10],
                ]
              : compound === "methane"
                ? [
                    ["C", 0, 0, 0],
                    ["H", 65, 50, 50],
                    ["H", -65, -50, 50],
                    ["H", 65, -50, -50],
                    ["H", -65, 50, -50],
                  ]
                : compound === "carbon-dioxide"
                  ? [
                      ["C", 0, 0, 0],
                      ["O", -95, 0, 0],
                      ["O", 95, 0, 0],
                    ]
                  : Array.from({ length: 12 }, (_, i) => [
                      i < 6 ? "C" : "H",
                      Math.cos(((i % 6) * Math.PI) / 3) * (i < 6 ? 75 : 126),
                      Math.sin(((i % 6) * Math.PI) / 3) * (i < 6 ? 75 : 126),
                      0,
                    ]);
        const scale =
          compound === "water"
            ? 1.65
            : compound === "methane"
              ? 1.4
              : compound === "carbon-dioxide"
                ? 1.45
                : 1.05;
        atoms.forEach((a) => {
          a[1] *= scale;
          a[2] *= scale;
          a[3] *= scale;
        });
        const a = rotating ? t * 0.6 : 0,
          ps = atoms.map(([e, x, y, z]) => ({
            e,
            x: w / 2 + x * Math.cos(a) + z * Math.sin(a),
            y: h / 2 + y * 0.85 + (x * Math.sin(a) - z * Math.cos(a)) * 0.3,
            z: x * Math.sin(a) - z * Math.cos(a),
          }));
        ctx.strokeStyle = "#bb9988";
        ctx.lineWidth = 8;
        ps.forEach((p, i) => {
          if (i) {
            const q = ps[compound === "benzene" ? (i < 6 ? i - 1 : i - 6) : 0];
            ctx.beginPath();
            ctx.moveTo(q.x, q.y);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          }
        });
        if (compound === "benzene") {
          ctx.beginPath();
          ctx.moveTo(ps[0].x, ps[0].y);
          ctx.lineTo(ps[5].x, ps[5].y);
          ctx.stroke();
        }
        ps.sort((a, b) => a.z - b.z).forEach((p) => {
          let r = p.e === "H" ? 20 : 32;
          const g = ctx.createRadialGradient(
            p.x - r * 0.3,
            p.y - r * 0.4,
            1,
            p.x,
            p.y,
            r,
          );
          g.addColorStop(0, "#fff");
          g.addColorStop(
            0.2,
            p.e === "O" ? "#cc6666" : p.e === "C" ? "#cc9966" : "#9999ff",
          );
          g.addColorStop(1, "#171018");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#000";
          ctx.font = "18px Antonio";
          ctx.fillText(p.e, p.x - 5, p.y + 6);
        });
      }
      raf = requestAnimationFrame(draw);
    }
    draw();
    if (kind === "map") {
      canvas.onwheel = (e) => {
        e.preventDefault();
        zoom = Math.max(0.6, Math.min(4, zoom * (e.deltaY > 0 ? 0.9 : 1.1)));
      };
      canvas.onpointerdown = (e) => {
        drag = { x: e.offsetX, y: e.offsetY, px: pan.x, py: pan.y };
        canvas.setPointerCapture(e.pointerId);
      };
      canvas.onpointermove = (e) => {
        if (drag) {
          pan.x = drag.px + e.offsetX - drag.x;
          pan.y = drag.py + e.offsetY - drag.y;
        }
      };
      canvas.onpointerup = (e) => {
        if (drag && Math.hypot(e.offsetX - drag.x, e.offsetY - drag.y) < 8) {
          const w = canvas.clientWidth,
            h = canvas.clientHeight;
          let best = Infinity;
          L.stars.forEach((s, i) => {
            let d = Math.hypot(
              (s.x * w - w / 2) * zoom + w / 2 + pan.x - e.offsetX,
              (s.y * h - h / 2) * zoom + h / 2 + pan.y - e.offsetY,
            );
            if (d < best) {
              best = d;
              selected = i;
            }
          });
          options.select?.(L.stars[selected]);
        }
        drag = null;
      };
    }
    cleanup(() => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
    });
    return {
      zoom: (factor) => {
        zoom = Math.max(0.6, Math.min(4, zoom * factor));
      },
      reset: () => {
        zoom = 1;
        pan = { x: 0, y: 0 };
      },
      toggle: () => {
        rotating = !rotating;
      },
      overlay: () => {
        options.overlay = !options.overlay;
      },
    };
  };
  L.on("deck", (b) =>
    L.notify(
      `Deck ${b.dataset.deck} selected. ${+b.dataset.deck === 7 ? "Sickbay" : +b.dataset.deck === 11 ? "Main Engineering" : "All compartments nominal"}.`,
      "MSD",
    ),
  );
})();
