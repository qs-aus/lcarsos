/* Engineering sub-system compositions (USS Plymouth console, 580x325 px).
 * Each sub-system redraws only the console's data region: the warp-core well
 * (x156-408, y89-236) and the pod bank above the power controls
 * (x408-557, y89-167). Frame, header, elbows and button columns stay. */
(() => {
  const TAN = "#f1df6f",
    BLUE = "#9acefe",
    YEL = "#fffe33",
    CRM = "#ffffcf",
    WHT = "#ffffff",
    ORG = "#f8a20a",
    ICE = "#afdaee",
    RED = "#ff6a3d",
    G1 = "#7d7d7d",
    G2 = "#adadad",
    DIM = "#3a4448",
    INK = "#000";
  const S = () => L.state;
  const pct = (n) => `${Math.round(n)}`;
  // Header row inside the well, like "ENGINEERING 1": cap, orange title, bar.
  const head = (B, title, code) => {
    const tw = title.length * 9.5 * 0.47;
    B.svg(
      B.pill(158, 92, 16, 10, BLUE, "l"),
      B.txt(177, 100.6, title, { size: 9.5, fill: ORG }),
      B.R(180 + tw, 92, 392 - 180 - tw, 10, TAN),
      B.txt(389, 100, code, { size: 6.3, anchor: "end" }),
      B.pill(394, 92, 12, 10, BLUE, "r"),
    );
  };
  // Pod-bank panel (top right): label column + MAIN pill at its foot.
  const bank = (B, label, code) => {
    B.svg(
      B.R(410, 91, 44, 10, CRM),
      B.txt(452, 99, label, { size: 6.3, anchor: "end" }),
      B.R(456, 91, 86, 10, TAN),
      B.txt(539, 99, code, { size: 6.3, anchor: "end" }),
      B.pill(544, 91, 12, 10, TAN, "r"),
    );
    B.main(512, 151, 44, 13, BLUE, { size: 7 });
  };
  // Labelled pill + orange numeral, the reference's PRESSURE / SPEED rows.
  const tag = (B, x, y, label, value, fill, id, w = 40) =>
    B.svg(
      B.R(x, y, w, 11, fill),
      B.txt(x + w - 2, y + 8.6, label, { size: 6.2, anchor: "end" }),
      B.txt(x + w + 4, y + 9.4, value, { size: 9, fill: ORG, id }),
    );
  // Action pills (two per row) at the reference's 11-13 px control height.
  const act = (B, x, y, w, label, fill, a, ends = "both") =>
    B.button(x, y, w, 12, label, fill, a, { size: 6.6, ends });
  // Generic number field (white / ice / orange rows like the core grid).
  const field = (B, x, y, cols, rows, seed, lh = 7.6, size = 6.3, idp = "") => {
    const fills = [WHT, ICE, ICE, ORG];
    const r = Array.from({ length: rows }, (_, i) => cols.map((c, j) => B.digits(seed + i * 7 + j * 13, c[1])));
    B.svg(B.grid(cols.map((c) => c[0]), y, lh, r, { size, fills: (i) => fills[i % 4], idp }));
  };
  // Ticker: change a few digits of a field every 700ms.
  const ticker = (B, idp, rows, cols) =>
    B.mount((api) =>
      api.every(700, () => {
        for (let k = 0; k < 2; k++) {
          const el = api.$(`#${idp}${(Math.random() * rows) | 0}-${(Math.random() * cols) | 0}`);
          if (!el) continue;
          const t = el.textContent.split("");
          t[(Math.random() * t.length) | 0] = String((Math.random() * 10) | 0);
          el.textContent = t.join("");
        }
      }),
    );
  const level = (n) => (n >= 67 ? ICE : n >= 34 ? YEL : n > 0 ? ORG : DIM);

  // ---------- WARP CORE ----------
  function warpCore(_, B) {
    const s = S(),
      on = s.coreOnline;
    head(B, "MATTER / ANTIMATTER REACTION", "47-009");
    // Left: reaction readouts (reference pill rows).
    tag(B, 160, 108, "CORE OUTPUT", on ? "92.8" : "00.0", CRM, "ec-out");
    tag(B, 160, 122, "CONTAINMENT", s.containment.toFixed(1), BLUE, "ec-cont");
    tag(B, 160, 136, "DILITHIUM", "99.2", YEL);
    tag(B, 160, 150, "FUEL RESERVE", "78.4", CRM);
    tag(B, 160, 164, "FIELD", s.containment > 95 ? "STBL" : "DEGR", BLUE);
    tag(B, 160, 178, "CHAMBER", on ? "CNTD" : "EJCT", YEL);
    // Centre: the core well, larger, with containment field rings.
    const cx = 262;
    const segs = [];
    for (let i = 0; i < 12; i++) {
      const y = 108 + i * 10.4 + (i >= 6 ? 14 : 0);
      segs.push(`<rect class="ec-seg" data-i="${i}" x="${cx - 19}" y="${y}" width="38" height="9.2" rx="5" fill="${!on ? DIM : i === 5 || i === 6 ? WHT : ICE}"/>`);
    }
    B.svg(
      `<path d="M${cx - 26},104H${cx + 26}L${cx + 20},107H${cx - 20}Z" fill="${G2}"/>`,
      `<path d="M${cx - 20},${108 + 12 * 10.4 + 14}H${cx + 20}L${cx + 26},${111 + 12 * 10.4 + 14}H${cx - 26}Z" fill="${G2}"/>`,
      ...segs,
      B.R(cx - 4, 106, 1, 142, INK),
      B.R(cx + 3, 106, 1, 142, INK),
      `<rect x="${cx - 21}" y="${170.4}" width="42" height="13" rx="3.5" fill="#9a9a9a"/>`,
      `<circle cx="${cx}" cy="177" r="7.5" fill="${INK}"/><circle id="ec-eye" cx="${cx}" cy="177" r="5.8" fill="${on ? G2 : DIM}"/>`,
      // magnetic constrictor brackets
      ...[0, 1, 2, 3].map((i) => {
        const y = 112 + i * 15 + (i > 1 ? 70 : 0) - (i > 1 ? 30 : 0);
        return B.R(cx - 27, y, 4, 7, TAN) + B.R(cx + 23, y, 4, 7, TAN);
      }),
    );
    // Right of core: matter / antimatter intermix stacks.
    const mx = 296;
    B.svg(
      B.txt(mx, 113, "MATTER", { size: 6.2, fill: CRM }),
      B.txt(mx + 34, 113, "ANTIMATTER", { size: 6.2, fill: CRM }),
      B.bars(mx, 117, 12, 64, 16, Math.round(s.intermix / 6.25), { fill: ICE, off: DIM, gap: 1 }),
      B.bars(mx + 34, 117, 12, 64, 16, Math.round((100 - s.intermix) / 6.25), { fill: ORG, off: DIM, gap: 1 }),
      B.txt(mx + 15, 181, String(s.intermix), { size: 11, fill: ORG }),
      B.txt(mx + 49, 181, String(100 - s.intermix), { size: 11, fill: ORG }),
    );
    B.svg(B.R(mx + 70, 108, 40, 11, TAN), B.txt(mx + 108, 116.6, "INTERMIX", { size: 6.2, anchor: "end" }));
    B.stepper("intermix", s.intermix, mx + 66, 121, 44, 11, { pw: 10,  min: 30, max: 70, step: 1, cap: BLUE, ink: ORG, name: "M/AM intermix ratio" });
    act(B, mx + 70, 135, 40, "APPLY", YEL, "intermix");
    act(B, mx + 70, 149, 40, "FLUCTUATE", BLUE, "fluctuate");
    act(B, mx + 70, 163, 40, "RESTORE", CRM, "restore-core");
    act(B, mx + 70, 177, 40, "EJECT CORE", RED, "eject");
    // Lower strip: containment field trace.
    const pts = Array.from({ length: 60 }, (_, i) => `${296 + i * 1.8},${214 + Math.sin(i / 3) * (s.containment > 95 ? 3 : 7) * (on ? 1 : 0.1)}`).join(" ");
    B.svg(
      B.R(296, 196, 110, 2, BLUE),
      B.txt(296, 205, "MAGNETIC CONTAINMENT", { size: 6.2, fill: CRM }),
      `<polyline id="ec-trace" points="${pts}" fill="none" stroke="${ICE}" stroke-width="1.1"/>`,
      B.R(296, 228, 110, 2, BLUE),
      B.txt(160, 205, "EJECTION PORT", { size: 6.2, fill: CRM }),
      B.txt(160, 216, "ARMED / LOCKED", { size: 9, fill: ORG }),
      B.txt(160, 228, "3 CONFIRMATIONS", { size: 6.2, fill: ICE }),
    );
    // Pod bank: containment ring "47".
    bank(B, "CONTAINMENT", "02-SAFETY");
    const rcx = 445,
      rcy = 131,
      ring = [];
    for (let i = 0; i < 24; i++) {
      const a0 = (i / 24) * Math.PI * 2,
        a1 = a0 + (Math.PI * 2) / 24 - 0.07;
      const p = (a, r) => `${(rcx + Math.cos(a) * r).toFixed(2)},${(rcy + Math.sin(a) * r).toFixed(2)}`;
      ring.push(`<path class="ec-ring" data-i="${i}" d="M${p(a0, 22)}A22,22 0 0 1 ${p(a1, 22)}L${p(a1, 15)}A15,15 0 0 0 ${p(a0, 15)}Z" fill="${!on ? DIM : i % 6 === 0 ? WHT : BLUE}"/>`);
    }
    B.svg(...ring, B.txt(rcx, rcy + 5, "47", { size: 14, fill: ORG, anchor: "middle" }));
    B.svg(
      B.txt(475, 113, "FIELD", { size: 6.2, fill: CRM }),
      B.txt(475, 124, s.containment > 95 ? "STABLE" : "DEGRADED", { size: 9, fill: s.containment > 95 ? ORG : RED }),
      B.txt(475, 134, "REACTION", { size: 6.2, fill: CRM }),
      B.txt(475, 145, on ? "CONTAINED" : "EJECTED", { size: 9, fill: ORG }),
    );
    B.mount((api) => {
      const segEls = api.$$(".ec-seg"),
        ringEls = api.$$(".ec-ring");
      let k = 0;
      api.every(200, () => {
        if (!L.state.coreOnline) return;
        k++;
        const st = k % 7;
        segEls.forEach((el, i) => el.setAttribute("fill", i === st || 11 - i === st || i === 5 || i === 6 ? WHT : ICE));
        ringEls.forEach((el, i) => el.setAttribute("fill", (i + k) % 6 === 0 ? WHT : BLUE));
        const t = api.$("#ec-trace");
        if (t) t.setAttribute("points", Array.from({ length: 60 }, (_, i) => `${296 + i * 1.8},${(214 + Math.sin(i / 3 + k / 2) * (L.state.containment > 95 ? 3 : 7)).toFixed(2)}`).join(" "));
      });
    });
  }

  // ---------- POWER / EPS ----------
  const BUS = [
    ["propulsion", "PROPULSION", ICE],
    ["shields", "SHIELDS", BLUE],
    ["sensors", "SENSORS", CRM],
    ["lifeSupport", "LIFE SUPP", YEL],
    ["auxiliary", "AUXILIARY", TAN],
  ];
  function power(_, B) {
    const p = S().power;
    head(B, "EPS DISTRIBUTION", "388-456");
    BUS.forEach(([k, n, c], i) => {
      const x = 162 + i * 27;
      B.svg(
        B.txt(x + 11, 113, pct(p[k]), { size: 10, fill: ORG, anchor: "middle" }),
        B.bars(x + 3, 117, 16, 84, 20, Math.round(p[k] / 5), { fill: c, off: DIM, gap: 1, hot: k === "lifeSupport" ? null : null }),
        B.R(x, 205, 23, 11, c),
        B.txt(x + 21.5, 213.4, ["PROP", "SHLD", "SENS", "LIFE", "AUX"][i], { size: 6, anchor: "end" }),
      );
    });
    // life support floor marker (20% minimum)
    const fy = 117 + 84 - (84 * 4) / 20;
    B.svg(B.R(242, fy - 0.6, 26, 1.2, RED));
    const total = Object.values(p).reduce((a, b) => a + b, 0);
    B.svg(B.R(160, 220, 135, 11, CRM), B.txt(293, 228.6, `TOTAL ${total}% · ATOMIC TRANSFER`, { size: 6.2, anchor: "end" }));
    // Transfer control.
    const x = 302;
    B.svg(B.R(x, 108, 104, 11, TAN), B.txt(x + 102, 116.6, "RECEIVING SUBSYSTEM", { size: 6.2, anchor: "end" }));
    B.stepper("power-target", "shields", x, 122, 104, 13, { opts: ["shields", "propulsion", "sensors", "lifeSupport"], labels: ["SHIELDS", "PROPULSION", "SENSORS", "LIFE SUPPORT"], cap: BLUE, ink: ORG, name: "Receiving subsystem" });
    B.svg(B.R(x, 140, 104, 11, TAN), B.txt(x + 102, 148.6, "TRANSFER AMOUNT %", { size: 6.2, anchor: "end" }));
    B.stepper("power-amount", 5, x, 154, 104, 13, { min: 1, max: 20, step: 1, cap: YEL, ink: ORG, name: "Transfer amount" });
    act(B, x, 174, 104, "BEGIN POWER TRANSFER", YEL, "power-transfer");
    act(B, x, 189, 104, "EPS DIAGNOSTIC", BLUE, "eps-diag");
    field(B, x, 212, [[x + 22, 6], [x + 52, 7], [x + 78, 6], [x + 104, 6]], 3, 21, 7, 6, "ep-g");
    ticker(B, "ep-g", 3, 4);
    bank(B, "EPS GRID", "NODE 11-47");
    field(B, 410, 112, [[432, 6], [462, 7], [488, 6], [514, 6], [540, 5]], 6, 61, 7.4, 6, "ep-n");
    ticker(B, "ep-n", 6, 5);
  }

  // ---------- SHIELDS ----------
  const FACES = ["forward", "aft", "port", "starboard", "dorsal", "ventral"];
  function shields(_, B) {
    const sh = S().shields;
    head(B, "SIX-SECTOR DEFLECTOR GRID", "47-110");
    const cols = [CRM, BLUE, YEL, CRM, BLUE, YEL];
    FACES.forEach((f, i) => {
      const y = 108 + i * 15;
      B.svg(
        B.R(160, y, 40, 12, cols[i]),
        B.txt(198, y + 9, f.toUpperCase(), { size: 6.2, anchor: "end" }),
        B.txt(204, y + 10, pct(sh[i]), { size: 9.5, fill: ORG }),
        B.bars(222, y + 2, 52, 8, 10, Math.round(sh[i] / 10), { fill: level(sh[i]), off: DIM, gap: 1, dir: "right" }),
      );
    });
    // Top view: saucer + hull with four sector arcs.
    const cx = 330,
      cy = 150;
    const arc = (a0, a1, r, c, w = 3) => {
      const p = (a) => `${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r * 0.82).toFixed(2)}`;
      return `<path d="M${p(a0)}A${r},${r * 0.82} 0 0 1 ${p(a1)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    };
    const d = Math.PI / 180;
    B.svg(
      `<g fill="none" stroke="${WHT}" stroke-width=".8"><ellipse cx="${cx}" cy="${cy - 14}" rx="17" ry="13"/><path d="M${cx - 5},${cy - 2}V${cy + 22}H${cx + 5}V${cy - 2}"/><path d="M${cx - 5},${cy + 8}H${cx - 21}V${cy + 30}M${cx + 5},${cy + 8}H${cx + 21}V${cy + 30}"/><ellipse cx="${cx}" cy="${cy - 14}" rx="7" ry="5" stroke="${ICE}"/></g>`,
      arc(-130 * d, -50 * d, 44, level(sh[0])),
      arc(50 * d, 130 * d, 44, level(sh[1])),
      arc(140 * d, 220 * d, 44, level(sh[2])),
      arc(-40 * d, 40 * d, 44, level(sh[3])),
      B.txt(cx, cy - 39, "FWD", { size: 5.6, fill: CRM, anchor: "middle" }),
      B.txt(cx, cy + 44, "AFT", { size: 5.6, fill: CRM, anchor: "middle" }),
      B.txt(cx - 50, cy + 2, "P", { size: 5.6, fill: CRM, anchor: "middle" }),
      B.txt(cx + 50, cy + 2, "S", { size: 5.6, fill: CRM, anchor: "middle" }),
    );
    // Controls under the grid.
    B.stepper("shield-facing", "all", 160, 200, 72, 12, { opts: ["all", ...FACES], cap: BLUE, ink: ORG, name: "Facing" });
    B.stepper("shield-level", 100, 236, 200, 50, 12, { min: 0, max: 100, step: 5, cap: YEL, ink: ORG, name: "Strength" });
    act(B, 290, 200, 116, "APPLY STRENGTH", YEL, "shield-apply");
    act(B, 160, 216, 60, "RAISE ALL", CRM, "shield-raise");
    act(B, 223, 216, 60, "LOWER ALL", BLUE, "shield-lower");
    act(B, 290, 216, 116, "RECHARGE", TAN, "shield-raise");
    // Pod bank: side view with dorsal / ventral arcs.
    bank(B, "PROFILE", "D / V");
    const sx = 470,
      sy = 128;
    B.svg(
      `<g fill="none" stroke="${WHT}" stroke-width=".8"><path d="M${sx - 40},${sy}Q${sx - 30},${sy - 9} ${sx - 6},${sy - 7}L${sx + 10},${sy - 2}H${sx + 36}L${sx + 40},${sy + 3}H${sx + 6}L${sx - 10},${sy + 6}Q${sx - 32},${sy + 8} ${sx - 40},${sy}Z"/><path d="M${sx + 6},${sy + 3}L${sx + 2},${sy + 12}H${sx + 30}"/></g>`,
      `<path d="M${sx - 46},${sy - 6}Q${sx},${sy - 34} ${sx + 46},${sy - 6}" fill="none" stroke="${level(sh[4])}" stroke-width="3" stroke-linecap="round"/>`,
      `<path d="M${sx - 46},${sy + 12}Q${sx},${sy + 38} ${sx + 46},${sy + 12}" fill="none" stroke="${level(sh[5])}" stroke-width="3" stroke-linecap="round"/>`,
      B.txt(414, 112, "DORSAL", { size: 5.6, fill: CRM }),
      B.txt(414, 160, "VENTRAL", { size: 5.6, fill: CRM }),
    );
  }

  // ---------- DEFLECTOR / STRUCTURAL / BIO-NEURAL ----------
  const SYS = {
    deflector: ["NAVIGATIONAL DEFLECTOR", "RESONANCE", "12.7 MHZ", "EMITTER ALIGN", "08-355"],
    structural: ["STRUCTURAL INTEGRITY FIELD", "SIF STRENGTH", "98.4%", "INERTIAL DAMP", "14-778"],
    "bio-neural": ["BIO-NEURAL GEL NETWORK", "GEL PACK HEALTH", "99.1%", "NEURAL LATENCY", "74-504"],
  };
  // Shared control deck for the three field systems (right column).
  function sysControls(B, sub) {
    const s = S(),
      c = SYS[sub],
      x = 330;
    B.svg(B.R(x, 108, 76, 11, TAN), B.txt(x + 74, 116.6, "INTENSITY %", { size: 6.2, anchor: "end" }));
    B.stepper("system-level", s[sub + "-level"] || 85, x, 122, 76, 13, { min: 0, max: 100, step: 5, cap: BLUE, ink: ORG, name: "Field / processing intensity" });
    B.svg(B.R(x, 140, 76, 11, TAN), B.txt(x + 74, 148.6, "OPERATING MODE", { size: 6.2, anchor: "end" }));
    B.stepper("system-mode", "Automatic", x, 154, 76, 13, { opts: ["Automatic", "Manual", "Maintenance"], cap: YEL, ink: ORG, name: "Operating mode" });
    act(B, x, 172, 76, "APPLY PARAMETERS", YEL, "system-apply");
    act(B, x, 187, 37, "CALIBRATE", BLUE, "system-calibrate");
    act(B, x + 39, 187, 37, "ISOLATE", CRM, "system-isolate");
    B.svg(B.R(160, 205, 246, 1.5, BLUE), B.txt(160, 214, c[1], { size: 6.2, fill: CRM }), B.txt(160 + c[1].length * 2.6 + 6, 214.5, s[sub + "-value"] || c[2], { size: 9, fill: ORG }), B.txt(300, 214, c[3], { size: 6.2, fill: CRM }), B.txt(406, 214.5, "NOMINAL", { size: 9, fill: ORG, anchor: "end" }));
    B.out("system-result", 160, 218, 246, 16, "Select an operating mode and apply parameters. Simulated readings.", { size: 6, fill: ICE });
  }
  function deflector(_, B) {
    const s = S();
    head(B, SYS.deflector[0], SYS.deflector[4]);
    // Deflector dish: concentric ellipses with emitter spokes.
    const cx = 240,
      cy = 154;
    const lvl = (s["deflector-level"] || 85) / 100;
    const rings = [44, 36, 28, 20, 12].map((r, i) => `<ellipse class="df-ring" data-i="${i}" cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.9}" fill="none" stroke="${i % 2 ? BLUE : ICE}" stroke-width="${i === 0 ? 3 : 1.2}"/>`);
    const spokes = Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      return `<line x1="${(cx + Math.cos(a) * 14).toFixed(2)}" y1="${(cy + Math.sin(a) * 12.6).toFixed(2)}" x2="${(cx + Math.cos(a) * 44).toFixed(2)}" y2="${(cy + Math.sin(a) * 39.6).toFixed(2)}" stroke="${DIM}" stroke-width=".7"/>`;
    });
    B.svg(...spokes, ...rings, `<circle id="df-core" cx="${cx}" cy="${cy}" r="7" fill="${ORG}" opacity="${0.4 + lvl * 0.6}"/>`);
    B.svg(B.txt(160, 113, "EMITTER", { size: 6.2, fill: CRM }), B.txt(160, 124, "ARRAY 1", { size: 9, fill: ORG }), B.txt(160, 192, "FIELD", { size: 6.2, fill: CRM }), B.txt(160, 202, `${Math.round(lvl * 100)}%`, { size: 9, fill: ORG }));
    B.svg(B.bars(162, 130, 10, 52, 10, Math.round(lvl * 10), { fill: ICE, off: DIM }), B.bars(176, 130, 10, 52, 10, Math.round(lvl * 9), { fill: BLUE, off: DIM }));
    // Resonance trace in the pod bank.
    bank(B, "RESONANCE", "12.7 MHZ");
    B.svg(B.R(410, 104, 146, 1, DIM), B.R(410, 146, 146, 1, DIM), ...[0, 1, 2, 3, 4, 5].map((i) => B.R(410 + i * 24, 104, 0.6, 43, DIM)));
    B.svg(`<polyline id="df-wave" fill="none" stroke="${ICE}" stroke-width="1.2" points=""/>`, `<polyline id="df-wave2" fill="none" stroke="${ORG}" stroke-width=".8" points=""/>`);
    sysControls(B, "deflector");
    B.mount((api) => {
      let t = 0;
      const rs = api.$$(".df-ring");
      api.every(120, () => {
        t++;
        rs.forEach((r, i) => r.setAttribute("stroke", (t >> 1) % 5 === i ? WHT : i % 2 ? BLUE : ICE));
        const w = (ph, amp, k) => Array.from({ length: 74 }, (_, i) => `${410 + i * 2},${(125 + Math.sin(i / k + ph) * amp).toFixed(2)}`).join(" ");
        api.$("#df-wave")?.setAttribute("points", w(t / 3, 14 * lvl, 4));
        api.$("#df-wave2")?.setAttribute("points", w(-t / 5, 6, 2.2));
      });
    });
  }
  function structural(_, B) {
    const s = S();
    head(B, SYS.structural[0], SYS.structural[4]);
    const lvl = (s["structural-level"] || 85) / 100;
    // Hull profile wireframe with SIF field lines.
    const hull = "M162,150Q166,124 200,121Q236,119 246,132L300,134L308,124H326L328,128L310,136L306,140H322L326,146L306,150L310,154L328,160L326,164H308L300,154L246,156Q236,169 200,167Q166,164 162,150Z";
    B.svg(
      `<clipPath id="st-clip"><path d="${hull}"/></clipPath>`,
      `<g clip-path="url(#st-clip)">${Array.from({ length: 12 }, (_, i) => B.R(160, 118 + i * 4.4, 170, 2.2, i % 3 ? BLUE : ICE, 0, ` class="st-line" data-i="${i}" opacity="${0.35 + lvl * 0.6}"`)).join("")}</g>`,
      `<path d="${hull}" fill="none" stroke="${WHT}" stroke-width=".9"/>`,
      ...[190, 220, 250, 280].map((x) => B.R(x, 118, 0.7, 52, DIM)),
    );
    // Frame stress columns.
    B.svg(B.txt(160, 182, "FRAME STRESS / SECTION", { size: 6.2, fill: CRM }));
    for (let i = 0; i < 8; i++) {
      const v = 3 + ((i * 37) % 6);
      B.svg(B.R(162 + i * 20, 186, 16, 9, i % 2 ? BLUE : CRM), B.txt(176 + i * 20, 193, `${String(i + 1).padStart(2, "0")}`, { size: 5.6, anchor: "end" }), B.txt(170 + i * 20, 203, `0.${v}`, { size: 6.2, fill: ORG, anchor: "middle" }));
    }
    bank(B, "SIF GRID", "INERTIAL");
    field(B, 410, 112, [[432, 6], [462, 7], [488, 6], [514, 6], [540, 5]], 6, 141, 7.4, 6, "st-n");
    ticker(B, "st-n", 6, 5);
    sysControls(B, "structural");
    B.mount((api) => {
      let t = 0;
      const ls = api.$$(".st-line");
      api.every(160, () => {
        t++;
        ls.forEach((l, i) => l.setAttribute("fill", i === t % 12 ? WHT : i % 3 ? BLUE : ICE));
      });
    });
  }
  function bioNeural(_, B) {
    const s = S();
    head(B, SYS["bio-neural"][0], SYS["bio-neural"][4]);
    const lvl = (s["bio-neural-level"] || 85) / 100;
    // Gel pack grid: capsules like the pod bank, 7 x 6.
    for (let r = 0; r < 6; r++)
      for (let c = 0; c < 7; c++) {
        const x = 162 + c * 23,
          y = 108 + r * 13;
        const i = r * 7 + c;
        B.svg(`<rect class="bn-pack" data-i="${i}" x="${x}" y="${y}" width="20" height="10" rx="5" fill="${i === 17 ? YEL : (r + c) % 5 === 0 ? WHT : ICE}"/>`, B.R(x, y + 4, 20, 2, INK));
      }
    B.svg(B.txt(160, 192, "PACKS 47 / 47 ONLINE", { size: 6.2, fill: CRM }), B.txt(244, 192, "17 ROUTED", { size: 6.2, fill: YEL }), B.txt(160, 202, `SYNAPTIC LOAD ${Math.round(lvl * 100)}%`, { size: 9, fill: ORG }));
    bank(B, "LATENCY", "0.04 MS");
    B.svg(B.R(410, 104, 146, 1, DIM), B.R(410, 146, 146, 1, DIM), `<polyline id="bn-trace" fill="none" stroke="${ICE}" stroke-width="1" points=""/>`);
    sysControls(B, "bio-neural");
    B.mount((api) => {
      let t = 0;
      const ps = api.$$(".bn-pack");
      const buf = Array.from({ length: 73 }, () => 125);
      api.every(110, () => {
        t++;
        ps.forEach((p, i) => p.setAttribute("fill", i === 17 ? YEL : (i * 7 + t) % 23 === 0 ? WHT : ICE));
        buf.shift();
        buf.push(125 + (t % 9 === 0 ? -16 : t % 9 === 1 ? 10 : (Math.random() - 0.5) * 4));
        api.$("#bn-trace")?.setAttribute("points", buf.map((y, i) => `${410 + i * 2},${y.toFixed(1)}`).join(" "));
      });
    });
  }

  // ---------- DAMAGE CONTROL ----------
  const TEAMS = ["ALPHA", "BETA", "GAMMA"];
  const DECKS = ["Deck 5 EPS junction", "Deck 7 environmental", "Deck 11 containment"];
  function damage(_, B) {
    const dmg = S().damage;
    head(B, "DAMAGE CONTROL TEAMS", "45-063");
    // Deck cross-section: 15 decks as stacked bars, team markers.
    const deckOf = (t) => (dmg[t] ? +(/Deck (\d+)/.exec(dmg[t]) || [0, 0])[1] : 0);
    const busy = TEAMS.map((_, i) => deckOf(i));
    for (let d = 1; d <= 15; d++) {
      const y = 106 + (d - 1) * 8.2;
      const w = d < 9 ? 120 - Math.abs(d - 5) * 9 : 90 - (d - 9) * 4;
      const x = 228 - w / 2;
      const hit = busy.includes(d);
      B.svg(B.R(x, y, w, 6.4, hit ? YEL : [5, 7, 11].includes(d) ? BLUE : DIM, 0, hit ? ` class="dc-hot"` : ""), B.txt(x - 3, y + 5.6, String(d).padStart(2, "0"), { size: 5.6, fill: hit ? YEL : CRM, anchor: "end" }));
    }
    // Team status rows.
    TEAMS.forEach((t, i) => {
      const y = 108 + i * 22;
      const on = !!dmg[i];
      B.svg(B.R(302, y, 36, 12, [CRM, BLUE, YEL][i]), B.txt(336, y + 9, t, { size: 6.4, anchor: "end" }), B.txt(342, y + 9.6, on ? "DISPATCHED" : "AVAILABLE", { size: 8.5, fill: on ? YEL : ORG }), B.txt(302, y + 19, on ? dmg[i].toUpperCase() : "STANDING BY · DECK 11", { size: 5.6, fill: ICE }));
    });
    B.svg(B.R(302, 175, 104, 1.5, BLUE));
    B.stepper("damage-team", "0", 302, 180, 104, 12, { opts: ["0", "1", "2"], labels: TEAMS, cap: BLUE, ink: ORG, name: "Team" });
    B.stepper("damage-deck", DECKS[0], 302, 195, 104, 12, { opts: DECKS, labels: ["DECK 05 EPS JUNCTION", "DECK 07 ENVIRONMENTAL", "DECK 11 CONTAINMENT"], cap: YEL, ink: ORG, size: 7, name: "Assignment" });
    act(B, 302, 212, 62, "DISPATCH", YEL, "dispatch-team");
    act(B, 367, 212, 39, "RECALL ALL", CRM, "recall-teams");
    bank(B, "REPAIR LOG", "SD " + L.sd().split(".")[0]);
    field(B, 410, 112, [[432, 6], [462, 7], [488, 6], [514, 6], [540, 5]], 6, 211, 7.4, 6, "dc-n");
    ticker(B, "dc-n", 6, 5);
    B.mount((api) => {
      let t = 0;
      api.every(400, () => {
        t++;
        api.$$(".dc-hot").forEach((e) => e.setAttribute("fill", t % 2 ? ORG : YEL));
      });
    });
  }

  // ---------- DIAGNOSTICS ----------
  function diagnostics(_, B) {
    const s = S();
    head(B, "LEVEL 3 SYSTEMS DIAGNOSTIC", "11-41983");
    const eps = Object.values(s.power).reduce((a, b) => a + b, 0);
    const rows = [
      ["PROPULSION", s.coreOnline ? "PASS" : "OFFLINE", CRM],
      ["LIFE SUPPORT", "PASS", BLUE],
      ["EPS CONSERV", eps + "%", YEL],
      ["CONTAINMENT", s.containment + "%", CRM],
      ["COMPUTER CORE", "PASS", BLUE],
      ["SENSOR ARRAY", "PASS", YEL],
    ];
    rows.forEach(([n, v, c], i) => {
      const y = 108 + i * 14;
      B.svg(B.R(160, y, 46, 11, c), B.txt(204, y + 8.6, n, { size: 6.2, anchor: "end" }), B.txt(210, y + 9.4, v, { size: 9, fill: v === "OFFLINE" ? RED : ORG }), B.bars(250, y + 2, 34, 7, 8, 8, { fill: v === "OFFLINE" ? RED : ICE, off: DIM, gap: 1, dir: "right", cls: "dg-bar" }));
    });
    act(B, 160, 196, 124, "RUN DIAGNOSTIC", YEL, "diagnostic");
    B.svg(B.R(160, 214, 124, 11, BLUE), B.txt(282, 222.6, "LEVEL 3 · AUTOMATED", { size: 6.2, anchor: "end" }));
    // Trace output column.
    B.svg(B.elbow(290, 106, 116, 128, TAN, { c: "tl", col: 6, bar: 6, r: 12, ri: 6 }), B.txt(302, 120, "DIAGNOSTIC TRACE", { size: 6.2, fill: CRM }));
    B.out("diagnostic-trace", 302, 124, 104, 108, "READY\nAWAITING OPERATOR REQUEST.", { size: 7, fill: ICE, lh: 1.32 });
    bank(B, "SCAN BUS", "L3-47");
    field(B, 410, 112, [[432, 6], [462, 7], [488, 6], [514, 6], [540, 5]], 6, 311, 7.4, 6, "dg-n");
    ticker(B, "dg-n", 6, 5);
    B.svg(B.R(410, 104, 2, 44, ORG, 0, ` id="dg-sweep"`));
    B.mount((api) => {
      let t = 0;
      api.every(60, () => {
        t = (t + 2) % 146;
        api.$("#dg-sweep")?.setAttribute("x", 410 + t);
      });
    });
  }

  L.refScreen.compose("engineering", {
    region: [
      [155, 89, 253, 147],
      [408, 89, 149, 78],
    ],
    // Keeps the inner frame's rounded elbows at the well's left corners.
    path: "M162.5,89H557V167H408V236H163.5A8.5,8.5 0 0 1 155,227.5V96.5A7.5,7.5 0 0 1 162.5,89Z",
    subs: {
      "warp-core": warpCore,
      power,
      shields,
      deflector,
      structural,
      "bio-neural": bioNeural,
      "damage-control": damage,
      diagnostics,
    },
  });
})();
