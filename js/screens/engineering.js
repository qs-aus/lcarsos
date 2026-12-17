(() => {
  // USS Plymouth NCC-1865 engineering console, drawn in the reference
  // image's own 580x325 pixel space (docs/reference/engineering.png).
  const TAN = "#f1df6f",
    BLUE = "#9acefe",
    YEL = "#fffe33",
    CRM = "#ffffcf",
    WHT = "#ffffff",
    ORG = "#f8a20a",
    ICE = "#afdaee",
    INK = "#000";
  const CAP = 0.86; // Antonio cap height / font-size
  // Text fitted to a measured ink box: x0..x1 (left/right ink pixels), y0..y1 (cap top/baseline row).
  const T = (x0, x1, y0, y1, s, fill = INK, id = "") => {
    const fs = (y1 - y0 + 1) / CAP,
      pad = fs * 0.05;
    return `<text${id ? ` id="${id}"` : ""} x="${(x0 - pad).toFixed(2)}" y="${y1 + 1}" font-size="${fs.toFixed(2)}" fill="${fill}" textLength="${(x1 - x0 + 1 + 2 * pad).toFixed(2)}" lengthAdjust="spacingAndGlyphs" stroke="${fill}" stroke-width="${(fs * 0.025).toFixed(2)}">${s}</text>`;
  };
  const R = (x, y, w, h, fill, extra = "") =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
  // Pill with a rounded left or right end (radius = half height).
  const capL = (x0, y0, x1, y1, fill, extra = "") => {
    const r = (y1 - y0) / 2;
    return `<path${extra} fill="${fill}" d="M${x1},${y0}V${y1}H${x0 + r}A${r},${r} 0 0 1 ${x0 + r},${y0}Z"/>`;
  };
  const capR = (x0, y0, x1, y1, fill, extra = "") => {
    const r = (y1 - y0) / 2;
    return `<path${extra} fill="${fill}" d="M${x0},${y0}H${x1 - r}A${r},${r} 0 0 1 ${x1 - r},${y1}H${x0}Z"/>`;
  };

  const GRID = [
    ["531600", "5262510", "100095"],
    ["209001", "3463429", "450120"],
    ["976750", "1715015", "421210"],
    ["617915", "2745084", "698467"],
    ["14408", "2621748", "487098"],
    ["202060", "6762661", "756120"],
    ["976750", "1715015", "421210"],
    ["100015", "0106290", "290400"],
    ["988070", "6348213", "13101"],
    ["202098", "6762661", "756120"],
    ["453558", "7574248", "719317"],
    ["572613", "6463526", "586501"],
  ];
  const GRID_BASE = [
    115, 123, 131, 139, 150, 159, 167, 175, 186, 194, 202, 210,
  ];
  const GRID_COLS = [
    [164, 176],
    [180, 194],
    [198, 210],
  ];
  // Row colours per display mode (CHANGE MODE cycles them).
  const MODES = [
    ["w", "i", "i", "i", "w", "o", "o", "o", "w", "i", "i", "i"],
    ["w", "o", "o", "o", "w", "i", "i", "i", "w", "o", "o", "o"],
    ["w", "w", "w", "w", "o", "o", "o", "o", "i", "i", "i", "i"],
  ];
  const MODE_FILL = { w: WHT, i: ICE, o: ORG };
  const grid = (mode) =>
    GRID.map((row, r) =>
      row
        .map((n, c) => {
          const [a, b] = GRID_COLS[c];
          const full = c === 1 ? 7 : 6;
          const x1 =
            n.length < full
              ? a + Math.round(((b - a + 1) * n.length) / full) - 1
              : b;
          return T(
            a,
            x1,
            GRID_BASE[r] - 5,
            GRID_BASE[r],
            n,
            MODE_FILL[MODES[mode][r]],
            `eng-g${r}-${c}`,
          );
        })
        .join(""),
    ).join("");

  // Warp core segments: [top, bottom, white?]
  const SEGS = [
    [106.8, 115.6, 0],
    [115.6, 124.6, 0],
    [125.6, 133.6, 0],
    [134.6, 142.8, 0],
    [143.6, 152.6, 1],
    [171.6, 180.4, 1],
    [181.6, 189.6, 0],
    [190.6, 198.6, 0],
    [199.6, 208.2, 0],
    [208.6, 217.6, 0],
  ];
  const core = () => {
    const stripes = (y0, y1, light) =>
      Array.from({ length: y1 - y0 + 1 }, (_, i) => y0 + i)
        .map((y) => R(240, y, 56, 1, light.includes(y) ? "#adadad" : "#7d7d7d"))
        .join("");
    return `<g id="eng-core">
<clipPath id="eng-cone-t"><path d="M245.5,92.5H289.5L283.5,105.5H251.5Z"/></clipPath>
<clipPath id="eng-cone-b"><path d="M252.5,218.5H282.5L289.5,231.5H245.5Z"/></clipPath>
${R(262.5, 89.5, 10, 3, "#8a8a8a")}${R(262.5, 231.5, 10, 3, "#8a8a8a")}
<g clip-path="url(#eng-cone-t)">${stripes(92, 105, [94, 95, 98, 101, 104])}</g>
<g clip-path="url(#eng-cone-b)">${stripes(218, 231, [220, 223, 226, 229, 230])}</g>
${SEGS.map(([a, b, w], i) => `<rect class="eng-seg" data-i="${i}" x="250.5" y="${a}" width="34" height="${(b - a - 0.9).toFixed(1)}" rx="5" ry="4.2" fill="${w ? WHT : ICE}"/>`).join("")}
${R(264, 106, 1, 112, INK)}${R(270, 106, 1, 112, INK)}
<rect x="249.5" y="153.5" width="36" height="17" rx="3.5" fill="#9a9a9a"/>
${R(251, 154.2, 33, 1.6, "#7b7b7b")}${R(251, 168.2, 33, 1.6, "#7b7b7b")}
${[252.5, 255, 257.5, 277, 279.5, 282].map((x) => R(x, 157, 1.2, 10, "#858585")).join("")}
<circle cx="267.5" cy="162" r="8.6" fill="${INK}"/><circle id="eng-core-eye" cx="267.5" cy="162" r="6.8" fill="#a8a8a8"/>
</g>`;
  };

  const PODX = [432.5, 445.5, 459.5, 472.5, 486.5, 499.5, 513.5, 526.5];
  // Horizontal pods: capsules split by a dark seam (gray rims around a black gap).
  const pods = (y) =>
    PODX.map((x, i) => {
      const end = i === 0 || i === 7,
        w = end ? 11 : 12;
      return `<g><rect class="eng-pod" data-i="${i}" x="${x}" y="${y}" width="${w}" height="21" rx="5.6" ry="5.5" fill="${end ? WHT : ICE}"/>${R(x, y + 7.5, w, 2, "#5b6a6e")}${R(x, y + 9.5, w, 3, INK)}${R(x, y + 12.5, w, 2.5, "#5b6a6e")}</g>`;
    }).join("") +
    R(427.5, y + 5, 3.5, 11, WHT) +
    R(541.5, y + 5, 3, 11, WHT);

  const pad2 = (n) => String(n).padStart(2, "0");
  const clock = () => {
    const d = new Date();
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  };
  const S0 = () => {
    const S = L.state;
    if (typeof S.engPower !== "number") S.engPower = 11;
    if (typeof S.engMode !== "number") S.engMode = 0;
    return S;
  };

  L.refScreen.define("engineering", {
    w: 580,
    h: 325,
    // Data bay: where sub-systems and other functions open (reference px).
    bay: [156, 90, 252, 145],
    bayColors: { frame: "#f1df6f", bar: "#9acefe", title: "#f8a20a", text: "#ffffcf" },
    title: "Engineering / USS Plymouth NCC-1865 warp core console",
    bg: "#000",
    palette: {
      "--orange": "#f8a20a",
      "--peach": "#f1df6f",
      "--lilac": "#9acefe",
      "--blue": "#9acefe",
      "--tan": "#f1df6f",
      "--red": "#ff6a3d",
      "--gold": "#fffe33",
      "--text": "#ffffcf",
      "--accent": "#f8a20a",
    },
    draw: () => {
      const S = S0();
      const on = S.coreOnline;
      return `<style>#rs-engineering text{text-rendering:geometricPrecision;font-kerning:none;font-feature-settings:"kern" 0}</style>
<!-- frame: left column -->
<path fill="${TAN}" d="M8.5,54.5V38.5A30,30 0 0 1 38.5,8.5H146.5V31.5H86.5A9,9 0 0 0 77.5,40.5V54.5Z"/>
${R(8.5, 57.5, 69, 22.5, TAN)}${R(8.5, 82.5, 69, 24, YEL)}${R(8.5, 108.5, 69, 25, CRM)}${R(8.5, 135.5, 69, 27, BLUE)}
${R(8.5, 164.5, 69, 25, YEL)}${R(8.5, 191.5, 69, 25, CRM)}${R(8.5, 218.5, 69, 25, BLUE)}${R(8.5, 245.5, 69, 22, CRM)}
<path fill="${TAN}" d="M8.5,269.5H77.5V284.5A9,9 0 0 0 86.5,293.5H146.5V316.5H38.5A30,30 0 0 1 8.5,286.5Z"/>
${T(20, 61, 40, 48, "CHANGE MODE")}${T(54, 72, 65, 75, "HOME")}${T(38, 72, 93, 102, "SYS ALLOC")}${T(34, 72, 119, 128, "WARP CORE")}
${T(54, 72, 148, 157, "CONN")}${T(42, 73, 175, 185, "TACTICAL")}${T(33, 72, 202, 211, "TRANSPORT")}${T(40, 72, 229, 238, "11-41983")}
${T(35, 72, 253, 263, "SIMULATOR")}${T(22, 59, 277, 286, "CONFIGURE")}
<!-- header -->
${R(148.5, 8.5, 242.5, 23, TAN)}${capR(547.5, 8.5, 571.5, 31.5, TAN)}
${T(396, 413, 12, 26, "USS", ORG)}${T(418, 467, 12, 26, "PLYMOUTH", ORG)}<circle cx="481" cy="18.2" r="2.6" fill="${ORG}"/>${T(496, 544, 12, 26, "NCC-1865", ORG)}
${capL(91.5, 43.5, 111.5, 60.5, BLUE)}${T(116, 164, 47, 56, "ENGINEERING " + (S.engMode + 1), ORG, "eng-mode")}${R(170.5, 43.5, 366.5, 17, TAN)}${capR(539.5, 43.5, 558.5, 60.5, BLUE)}
<!-- inner frame -->
<path fill="${TAN}" d="M90.5,109V98.5A32,32 0 0 1 122.5,66.5H218V88H162.5A8,8 0 0 0 154.5,96V109Z"/>
<path fill="${TAN}" d="M90.5,215.5H154.5V227.5A9,9 0 0 0 163.5,236.5H218V258H122.5A32,32 0 0 1 90.5,226Z"/>
${R(221, 66.5, 93.5, 22, BLUE)}${T(280, 302, 75, 83, "388456")}
<path fill="${TAN}" d="M316.5,66.5H343.5A30,30 0 0 1 373.5,96.5V108.5H345.5V102.5A16,14 0 0 0 329.5,88.5H316.5Z"/>
<path fill="${TAN}" d="M378.5,108.5V96.5A30,30 0 0 1 408.5,66.5H432V88.5H421.5A16,14 0 0 0 405.5,102.5V108.5Z"/>
${R(434.5, 66.5, 97, 22, CRM)}${T(495, 518, 75, 83, "4567-63")}${capR(533.5, 66.5, 556.5, 88.5, TAN)}
${T(352, 361, 99, 104, "787-2")}${T(384, 393, 99, 104, "505-8")}
${R(345.5, 111.5, 28, 20, BLUE)}${R(378.5, 111.5, 27, 20, CRM)}${T(353, 365, 124, 128, "2050-2")}${T(385, 396, 124, 128, "2060-2")}
${R(345.5, 134.5, 28, 20, TAN)}${R(378.5, 134.5, 27, 20, YEL)}${T(353, 366, 146, 150, "0835-23")}${T(385, 397, 146, 150, "0835-23")}
${R(302.5, 158.5, 103, 8, ICE)}${R(407.5, 158.5, 27, 8, ICE)}
<path fill="${WHT}" d="M475.5,141.5H496.5V160.5A6,6 0 0 1 490.5,166.5H436.5V158.5H475.5Z"/>
${R(345.5, 171.5, 28, 17, BLUE)}${T(354, 364, 180, 185, "783-1")}${R(345.5, 191.5, 28, 30, YEL)}${T(353, 366, 214, 218, "07604-8")}
${pods(89.5)}${pods(117.8)}
<!-- labelled pills -->
${R(90.5, 113.5, 47, 13, CRM)}${R(90.5, 130.5, 47, 13, BLUE)}${R(90.5, 147.5, 47, 13, YEL)}${R(90.5, 164.5, 47, 13, CRM)}${R(90.5, 181.5, 47, 13, BLUE)}${R(90.5, 198.5, 47, 13, YEL)}
${T(109, 127, 117, 122, "PRESSURE")}${T(117, 128, 134, 139, "SPEED")}${T(114, 128, 151, 156, "MATTER")}${T(104, 128, 168, 173, "ANTIMATTER")}${T(108, 128, 185, 190, "74504-45")}${T(112, 128, 202, 207, "2063-44")}
${T(143, 147, 116, 123, "8", ORG)}${T(142, 148, 133, 140, "01", ORG)}${T(142, 148, 150, 157, "01", ORG)}${T(142, 148, 167, 174, "01", ORG)}${T(142, 148, 184, 191, "67", ORG)}${T(142, 148, 201, 208, "72", ORG)}
<g id="eng-grid">${grid(S.engMode)}</g>
${core()}
<!-- power controls -->
${capL(411.5, 177.5, 446.5, 194.5, BLUE)}${T(419, 436, 183, 188, "POWER +")}${T(451, 457, 180, 189, pad2(S.engPower), ORG, "eng-power")}${R(463.5, 177.5, 12, 17, BLUE)}
${R(478.5, 177.5, 5, 51, TAN)}${capR(486.5, 177.5, 549.5, 194.5, CRM)}${T(508, 537, 182, 189, "SHUTDOWN")}
${capL(411.5, 211.5, 446.5, 228.5, YEL)}${T(421, 434, 216, 222, "Power -")}${T(450, 457, 214, 223, pad2(Math.max(0, S.engPower - 10)), ORG, "eng-reserve")}${R(463.5, 211.5, 12, 17, YEL)}
${capR(485.5, 211.5, 549.5, 228.5, BLUE)}${T(522, 537, 216, 223, "EJECT")}
<!-- lower bars -->
${R(221, 236.5, 93.5, 22, BLUE)}${T(279, 302, 245, 253, "1436-78")}${R(316.5, 236.5, 115, 22, YEL)}${T(392, 419, 245, 253, "53452-21")}
${R(434.5, 236.5, 97, 22, BLUE)}${T(495, 518, 245, 253, "RESTART")}${capR(533.5, 236.5, 556.5, 258.5, TAN)}
${capL(91.5, 263.5, 111.5, 280.5, BLUE)}${R(113.5, 263.5, 333.5, 17, TAN)}
${T(454, 486, 268, 276, "WARP CORE", ORG)}<circle cx="498" cy="273.4" r="2.6" fill="${ORG}"/>${T(510, on ? 530 : 534, 268, 276, on ? "ONLINE" : "OFFLINE", ORG, "eng-status")}
${capR(540.5, 263.5, 557.5, 280.5, BLUE)}
${T(153, 202, 297, 310, "STARDATE:", ORG)}${T(207, 248, 297, 310, "67770.4", ORG, "eng-sd")}<circle cx="264" cy="302.6" r="2.6" fill="${ORG}"/>${T(279, 304, 297, 310, "TIME:", ORG)}${T(315, 341, 297, 310, "14:41", ORG, "eng-time")}
${R(353.5, 293, 97, 23.5, TAN)}${T(420, 437, 303, 311, "ALERT:")}${R(452, 293, 45.5, 23.5, BLUE)}${T(465, 486, 303, 311, "CANCEL")}${R(499.5, 293, 46, 23.5, YEL)}${T(524, 533, 303, 311, "RED")}${capR(547.5, 293, 571.5, 316.5, TAN)}`;
    },
    hits: [
      {
        x: 9,
        y: 33,
        w: 68,
        h: 22,
        label: "CHANGE MODE — cycle display mode",
        a: "engineering-mode",
      },
      { x: 9, y: 58, w: 68, h: 22, label: "HOME", go: "home" },
      {
        x: 9,
        y: 83,
        w: 68,
        h: 24,
        label: "SYS ALLOC — power / EPS allocation",
        go: "engineering/power",
      },
      {
        x: 9,
        y: 109,
        w: 68,
        h: 25,
        label: "WARP CORE",
        go: "engineering/warp-core",
      },
      {
        x: 9,
        y: 136,
        w: 68,
        h: 27,
        label: "CONN — navigation",
        go: "navigation",
      },
      { x: 9, y: 165, w: 68, h: 25, label: "TACTICAL", go: "tactical" },
      {
        x: 9,
        y: 192,
        w: 68,
        h: 25,
        label: "TRANSPORT — communications",
        go: "communications",
      },
      {
        x: 9,
        y: 219,
        w: 68,
        h: 25,
        label: "11-41983 — diagnostics",
        go: "engineering/diagnostics",
      },
      {
        x: 9,
        y: 246,
        w: 68,
        h: 22,
        label: "SIMULATOR — holodeck",
        go: "holodeck",
      },
      {
        x: 9,
        y: 270,
        w: 68,
        h: 22,
        label: "CONFIGURE — settings",
        go: "settings",
      },
      {
        x: 91,
        y: 114,
        w: 47,
        h: 13,
        label: "PRESSURE — structural integrity",
        go: "engineering/structural",
      },
      {
        x: 91,
        y: 131,
        w: 47,
        h: 13,
        label: "SPEED — navigational deflector",
        go: "engineering/deflector",
      },
      {
        x: 91,
        y: 148,
        w: 47,
        h: 13,
        label: "MATTER — shields",
        go: "engineering/shields",
      },
      {
        x: 91,
        y: 165,
        w: 47,
        h: 13,
        label: "ANTIMATTER — warp core",
        go: "engineering/warp-core",
      },
      {
        x: 91,
        y: 182,
        w: 47,
        h: 13,
        label: "74504-45 — bio-neural network",
        go: "engineering/bio-neural",
      },
      {
        x: 91,
        y: 199,
        w: 47,
        h: 13,
        label: "2063-44 — damage control",
        go: "engineering/damage-control",
      },
      {
        x: 221,
        y: 67,
        w: 94,
        h: 22,
        label: "388456 — power / EPS",
        go: "engineering/power",
      },
      {
        x: 250,
        y: 89,
        w: 36,
        h: 146,
        label: "Warp core",
        go: "engineering/warp-core",
      },
      {
        x: 221,
        y: 237,
        w: 94,
        h: 22,
        label: "1436-78 — diagnostics",
        go: "engineering/diagnostics",
      },
      {
        x: 435,
        y: 67,
        w: 97,
        h: 22,
        label: "4567-63 — damage control",
        go: "engineering/damage-control",
      },
      {
        x: 412,
        y: 178,
        w: 35,
        h: 17,
        r: 8,
        label: "POWER + — raise warp power level",
        a: "engineering-power-up",
      },
      {
        x: 412,
        y: 212,
        w: 35,
        h: 17,
        r: 8,
        label: "Power - — lower warp power level",
        a: "engineering-power-down",
      },
      {
        x: 487,
        y: 178,
        w: 63,
        h: 17,
        r: 8,
        label: "SHUTDOWN — take warp core offline",
        a: "engineering-shutdown",
      },
      {
        x: 486,
        y: 212,
        w: 64,
        h: 17,
        r: 8,
        label: "EJECT — warp core ejection",
        a: "eject",
      },
      {
        x: 435,
        y: 237,
        w: 97,
        h: 22,
        label: "RESTART — restore warp core",
        a: "restore-core",
      },
      {
        x: 452,
        y: 293,
        w: 46,
        h: 24,
        label: "ALERT: CANCEL — condition green",
        a: "alert-green",
      },
      {
        x: 500,
        y: 293,
        w: 46,
        h: 24,
        label: "ALERT: RED — red alert",
        a: "alert-red",
      },
    ],
    mount: (api, S) => {
      S0();
      const $ = api.$,
        set = (id, v) => {
          const el = $("#" + id);
          if (el && el.textContent !== v) el.textContent = v;
        };
      const segs = api.$$(".eng-seg"),
        podEls = api.$$(".eng-pod");
      const paintCore = (lit) => {
        segs.forEach((el, i) => {
          const base = SEGS[i][2] ? WHT : ICE;
          el.setAttribute(
            "fill",
            !S.coreOnline ? "#4d5a60" : lit.includes(i) ? WHT : base,
          );
        });
        const eye = $("#eng-core-eye");
        if (eye) eye.setAttribute("fill", S.coreOnline ? "#a8a8a8" : "#5a5a5a");
        podEls.forEach((el, i) => {
          const end = i % 8 === 0 || i % 8 === 7;
          if (!S.coreOnline) el.setAttribute("fill", "#4d5a60");
          else el.setAttribute("fill", end ? WHT : ICE);
        });
      };
      const tick = () => {
        set("eng-sd", L.sd());
        set("eng-time", clock());
      };
      tick();
      api.every(1000, tick);
      paintCore([]);
      // Core pulse: light travels from both ends into the reaction chamber.
      let step = 0;
      const start = Date.now();
      api.every(220, () => {
        if (!S.coreOnline) return paintCore([]);
        if (Date.now() - start < 2500) return;
        step = (step + 1) % 6;
        const lit = step < 4 ? [step, 9 - step] : [];
        paintCore(lit);
        if (step === 5) {
          const p = podEls[1 + (((Date.now() / 1320) | 0) % 6)];
          if (p) p.setAttribute("fill", WHT);
        }
      });
      // Number grid ticker.
      api.every(700, () => {
        if (Date.now() - start < 2500) return;
        for (let k = 0; k < 3; k++) {
          const r = (Math.random() * GRID.length) | 0,
            c = (Math.random() * 3) | 0;
          const el = $(`#eng-g${r}-${c}`);
          if (!el) continue;
          const t = el.textContent.split("");
          t[(Math.random() * t.length) | 0] = String((Math.random() * 10) | 0);
          el.textContent = t.join("");
        }
      });
    },
  });

  const refresh = () => {
    if (L.route.id === "engineering" && (L.route.sub || "main") === "main")
      L.render();
  };
  L.on("engineering-mode", () => {
    const S = S0();
    S.engMode = (S.engMode + 1) % MODES.length;
    L.notify(`Engineering display mode ${S.engMode + 1}.`, "ENG");
    refresh();
  });
  const power = (d) => {
    const S = S0();
    if (!L.guard(3)) return;
    if (!S.coreOnline)
      throw Error(
        "Warp core offline. Restart the core before adjusting power.",
      );
    const n = S.engPower + d;
    if (n < 1 || n > 15)
      throw Error("Warp power level must stay between 01 and 15.");
    S.engPower = n;
    L.notify(
      `Warp power level ${pad2(n)}${n > 10 ? ` — ${pad2(n - 10)} reserve bank${n > 11 ? "s" : ""} engaged` : ""}.`,
      "ENG",
    );
    refresh();
  };
  L.on("engineering-power-up", () => power(1));
  L.on("engineering-power-down", () => power(-1));
  L.on("engineering-shutdown", () =>
    L.sequence(
      "WARP CORE SHUTDOWN",
      [
        {
          label: "Select shutdown procedure",
          options: ["CONTROLLED SHUTDOWN"],
        },
        {
          label:
            "Confirm: reduce intermix to zero and disengage the magnetic constrictors.",
        },
        {
          label: "Enter chief engineer authorisation code",
          input: true,
          note: "Training code: RHEE-47",
          validate: (v) => v.toUpperCase() === "RHEE-47",
        },
      ],
      () => {
        const S = L.state;
        S.coreOnline = false;
        S.engaged = false;
        S.warp = 0;
        L.notify(
          "Warp core offline. Controlled shutdown complete; auxiliary power active.",
          "ENG",
        );
        L.render();
      },
      4,
    ),
  );
})();
