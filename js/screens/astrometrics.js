(() => {
  // Astrometrics galaxy map: geometry measured from docs/reference/astrometrics.png (629x317).
  const B = "#3191ff",
    INK = "#0b1530",
    PUR = "#9b78c2",
    TAN = "#c39a7c",
    LIL = "#a596b8",
    GRY = "#8f8a9a";
  const QUADS = {
    alpha: { label: "ALPHA QUADRANT", x: 379, y: 84, to: [372, 112] },
    beta: { label: "BETA QUADRANT", x: 154, y: 83, to: [158, 112] },
    gamma: { label: "GAMMA QUADRANT", x: 418, y: 256, to: [401, 204] },
    delta: { label: "DELTA QUADRANT", x: 117, y: 256, to: [189, 259] },
  };
  const ui = { mode: 0, quad: "delta", target: [189, 259] };
  const MODES = ["02-G", "03-L", "04-C"];
  const t = (x, y, s, size, fill, w, anchor = "start", extra = "") =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}"${w ? ` textLength="${w}" lengthAdjust="spacingAndGlyphs"` : ""}${extra}>${s}</text>`;
  const ln = (pts, c = TAN, w = 1, o = 0.8) =>
    `<polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}"/>`;
  const rect = (x, y, w, h, c, o = 0.75, sw = 1) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-opacity="${o}"/>`;
  // Course path from the selected target up to the white survey ellipse.
  function course(to) {
    const [x, y] = to;
    if (ui.quad === "delta")
      return "M189 257 C186 252 183 247 186 242 C190 236 196 231 199 224 C202 217 206 206 205 203 C200 199 199 196 204 190 C210 184 218 180 219 172 C221 164 222 158 226 152 C230 142 236 133 244 123 C250 116 255 112 261 110";
    const mx = (x + 262) / 2 - 18,
      my = (y + 110) / 2 + 6;
    return `M${x} ${y} Q${mx} ${my} 261 110`;
  }
  function globe(rot) {
    // Tilted wireframe sphere, centre (561,219) r 37, axis tilted towards upper right.
    const cx = 561,
      cy = 219,
      r = 37,
      tilt = -0.52,
      ct = Math.cos(tilt),
      st = Math.sin(tilt),
      tx = 0.42;
    const P = (lat, lon) => {
      let x = Math.cos(lat) * Math.sin(lon + rot),
        y = Math.sin(lat),
        z = Math.cos(lat) * Math.cos(lon + rot);
      // tip the pole towards the viewer and to the right
      let y2 = y * Math.cos(tx) - z * Math.sin(tx),
        z2 = y * Math.sin(tx) + z * Math.cos(tx);
      const X = x * ct - y2 * st,
        Y = x * st + y2 * ct;
      return [cx + X * r, cy - Y * r, z2];
    };
    let d = "";
    const seg = (pts) => {
      let pen = false;
      pts.forEach((p) => {
        d += `${pen ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
        pen = true;
      });
    };
    for (let i = -3; i <= 3; i++) {
      const lat = (i * Math.PI) / 8,
        pts = [];
      for (let k = 0; k <= 48; k++) pts.push(P(lat, (k / 48) * Math.PI * 2));
      seg(pts);
    }
    for (let j = 0; j < 9; j++) {
      const lon = (j * Math.PI) / 9,
        pts = [];
      for (let k = 0; k <= 48; k++) pts.push(P((k / 48) * Math.PI * 2, lon));
      seg(pts);
    }
    return d;
  }
  // tiny legend block (top right) rows of 4px pitch
  const LEG = [
    [
      "SECTOR 01",
      "#e9d7c6",
      "#e0a060",
      "MARANGA IV",
      "#e0a060",
      "VELDRAN",
      "#6c78d6",
      "#ece6f4",
      "KESTRL",
      "#b8a8d8",
      "21",
      "#ddd",
    ],
    [
      "ORIBOS",
      "#e8dcd0",
      "#a080d0",
      "TALVATH",
      "#6c78d6",
      "SOLKAN II",
      "#6c78d6",
      "#c8b8ec",
      "",
      "",
      "33",
      "#ddd",
    ],
    [
      "MERIDIA",
      "#efd8b0",
      "#f4e8d8",
      "OKANA",
      "#6c78d6",
      "D1   4400",
      "#ddd",
      "#9a80d0",
      "ANTEDE",
      "#d8d0a0",
      "18",
      "#ddd",
    ],
    [
      "TERAK",
      "#e0d0b8",
      "#e8b070",
      "PELLARIS",
      "#6c78d6",
      "71",
      "#ddd",
      "#e8c8a0",
      "QATAR",
      "#e0d8d8",
      "17",
      "#cdb",
    ],
    [
      "ZELLAN",
      "#7070c0",
      "#f0dcc8",
      "VORAXIS IV",
      "#6c78d6",
      "DREMAN",
      "#6c78d6",
      "#9a80d0",
      "DALVOS",
      "#7c84d8",
      "",
      "",
    ],
    [
      "OKTAR",
      "#7a7ad0",
      "#ece0f8",
      "NERELLA",
      "#6c78d6",
      "41   SITRA",
      "#ddd",
      "#f0ecf8",
      "BOR",
      "#d0c8e8",
      "26",
      "#88a",
    ],
    [
      "HALVEX",
      "#7474c4",
      "#8a7ad8",
      "BETRIX",
      "#e8e0e8",
      "03   RANOK",
      "#ddd",
      "#7c80e0",
      "SOLIX IV",
      "#ddd",
      "09",
      "#ddd",
    ],
    [
      "TORRAN",
      "#6c6cb8",
      "#7c74d0",
      "MIRANDA V",
      "#d8a070",
      "22   VEDRA",
      "#ddd",
      "#8a74d0",
      "KELVAR",
      "#ddd",
      "40",
      "#ddd",
    ],
  ];
  function legend() {
    return LEG.map((r, i) => {
      const y = 53.2 + i * 4;
      return `${t(472, y, r[0], 3.6, r[1], 16)}<circle cx="498.6" cy="${y - 1.3}" r="1.7" fill="${r[2]}"/>${t(503, y, r[3], 3.6, r[4], 17)}${t(532, y, r[5], 3.6, r[6], 15)}<circle cx="563" cy="${y - 1.3}" r="1.7" fill="${r[7]}"/>${r[8] ? t(566, y, r[8], 3.6, r[9], 14) : ""}${r[10] ? t(584.5, y, r[10], 3.6, r[11], 6) : ""}`;
    }).join("");
  }
  function frame() {
    return `
<path d="M4.5 0H59.5V4A8.5 8.5 0 0 0 68 12.5H629V22.5H19A14.5 14.5 0 0 1 4.5 8Z" fill="${B}"/>
<path d="M4.5 151.3V40A12.5 12.5 0 0 1 17 27.5H629V36.5H68.5A9 9 0 0 0 59.5 45.5V151.3Z" fill="${B}"/>
<rect x="4.5" y="153.3" width="55" height="21.5" fill="#0578ff"/>
<rect x="4.5" y="177" width="55" height="104.5" fill="${B}"/>
<rect x="22" y="22.8" width="607" height="4.4" fill="#011550"/><g fill="#001660"><rect x="111.5" y="12.5" width="3" height="24"/><rect x="306.5" y="12.5" width="3" height="24"/><rect x="330.5" y="12.5" width="3" height="6"/><rect x="4.5" y="151.3" width="55" height="2"/><rect x="4.5" y="174.8" width="55" height="2.2"/></g><rect x="329.5" y="18" width="82" height="13.5" fill="#030104"/>
<path d="M471.5 125.5V113A14.5 14.5 0 0 1 486 98.5H581.5V104.5H504A6.5 6.5 0 0 0 497.5 111V125.5Z" fill="${B}"/>
<rect x="583.5" y="98.5" width="34" height="6" fill="${B}"/>
<rect x="471.5" y="125.5" width="26" height="3.3" fill="#00216e"/><rect x="471.5" y="128.8" width="26" height="18.7" fill="${B}"/>
<rect x="502.5" y="129.5" width="105" height="17" fill="${B}"/>
<rect x="610.5" y="129.5" width="7" height="17" rx="1" fill="${B}"/>
<rect x="471.5" y="165.5" width="26" height="19.2" fill="${B}" rx="1"/>
<rect x="471.5" y="184.7" width="26" height="2.8" fill="#00174f"/><rect x="471.5" y="257.7" width="26" height="2" fill="#00174f"/><rect x="471.5" y="187.5" width="26" height="70.2" fill="${B}"/><rect x="517.7" y="275.5" width="2.3" height="6" fill="#00368d"/><rect x="581.8" y="275.5" width="1.8" height="6" fill="#00368d"/><rect x="581.5" y="98.5" width="2" height="6" fill="#00368d"/><rect x="607.5" y="129.5" width="3" height="17" fill="#000c45"/>
<path d="M471.5 259.7H497.5V269A6.5 6.5 0 0 0 504 275.5H517.7V281.5H484A12.5 12.5 0 0 1 471.5 269Z" fill="${B}"/>
<rect x="520" y="275.5" width="61.8" height="6" fill="${B}"/>
<rect x="583.6" y="275.5" width="34" height="6" fill="${B}"/>
<g font-weight="700" fill="${INK}" stroke="${INK}" stroke-width="0.3">
${t(58, 173.4, "MODE SELECT", 9.6, INK, 36, "end", ' id="ast-modesel"')}
${t(58, 186.4, MODES[0], 9.6, INK, 14, "end", ' id="ast-mode"')}
${t(473.2, 144, "485", 6.8, INK, 10.5, "start", ' class="ast-n" data-base="485"')}
${t(505, 144.2, "08 3", 6.8, INK, 12, "start", ' class="ast-n" data-base="08 3"')}
${t(472.4, 183.8, "39 0", 7.4, INK, 12.6, "start", ' class="ast-n" data-base="39 0"')}
${t(474, 255.8, "127", 7.4, INK, 9.2, "start", ' class="ast-n" data-base="127"')}
</g>
<text x="509" y="121.5" font-size="10.2" fill="#5479cc" textLength="102" lengthAdjust="spacingAndGlyphs" style="font-family:'DejaVu Sans',Verdana,sans-serif;font-weight:700">SCAN RESULTS</text>
<g opacity="0.88" filter="url(#ast-soft2)">${legend()}</g><defs><filter id="ast-soft" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="0.35"/></filter><filter id="ast-soft2" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="0.42"/></filter></defs>`;
  }
  function grids() {
    return `
<g id="ast-grid">
<!-- Beta (lilac) -->
${ln(
  [
    [113, 103],
    [262, 103],
  ],
  LIL,
  1,
  0.75,
)}${ln(
      [
        [108, 118.5],
        [262, 118.5],
      ],
      LIL,
      1,
      0.7,
    )}${ln(
      [
        [113, 103],
        [108, 118.5],
      ],
      LIL,
      1,
      0.75,
    )}
${ln(
  [
    [148, 88],
    [262, 88],
  ],
  LIL,
  1,
  0.7,
)}${ln(
      [
        [209, 75.6],
        [262, 75.6],
      ],
      LIL,
      1,
      0.7,
    )}
${ln(
  [
    [150, 86],
    [131, 162],
  ],
  LIL,
  1,
  0.65,
)}${ln(
      [
        [183, 72],
        [165, 163],
      ],
      LIL,
      1,
      0.65,
    )}${ln(
      [
        [209, 74],
        [201, 163],
      ],
      LIL,
      1,
      0.65,
    )}
${[236, 242, 248, 254, 260]
  .map((x) =>
    ln(
      [
        [x, 85],
        [x, 122],
      ],
      TAN,
      0.7,
      0.3,
    ),
  )
  .join("")}
${[94, 100, 106, 112, 118]
  .map((y) =>
    ln(
      [
        [234, y],
        [262, y],
      ],
      TAN,
      0.7,
      0.28,
    ),
  )
  .join("")}
<!-- Alpha (tan) -->
${ln(
  [
    [268, 75],
    [351, 75],
    [358, 89],
  ],
  TAN,
)}${ln(
      [
        [268, 89],
        [385, 89],
        [390, 102],
      ],
      TAN,
    )}
${ln(
  [
    [356, 102],
    [418, 102],
    [424, 119],
  ],
  TAN,
)}${ln(
      [
        [364, 119],
        [423, 119],
      ],
      TAN,
    )}${ln(
      [
        [366, 136],
        [427, 136],
      ],
      TAN,
    )}
${ln(
  [
    [351, 75],
    [372, 140],
  ],
  TAN,
  1,
  0.7,
)}${ln(
      [
        [385, 89],
        [399, 140],
      ],
      TAN,
      1,
      0.7,
    )}${ln(
      [
        [418, 102],
        [428, 140],
      ],
      TAN,
      1,
      0.7,
    )}
${[271, 277, 283, 289, 295, 301, 307, 313, 319, 325, 331]
  .map((x) =>
    ln(
      [
        [x, 75],
        [x, 114],
      ],
      TAN,
      0.8,
      0.42,
    ),
  )
  .join("")}
${[81, 95, 101, 107, 113]
  .map((y) =>
    ln(
      [
        [268, y],
        [334, y],
      ],
      TAN,
      0.8,
      0.42,
    ),
  )
  .join("")}
<!-- core fine grid -->
${[270, 275, 280, 285, 290, 295]
  .map((x) =>
    ln(
      [
        [x, 137],
        [x, 153],
      ],
      LIL,
      0.9,
      0.7,
    ),
  )
  .join("")}
${[141, 145, 149]
  .map((y) =>
    ln(
      [
        [267, y],
        [299, y],
      ],
      LIL,
      0.9,
      0.7,
    ),
  )
  .join("")}
<!-- Delta (tan) -->
${ln(
  [
    [98, 172.5],
    [262, 172.5],
  ],
  TAN,
)}${ln(
      [
        [80, 196],
        [262, 196],
      ],
      TAN,
    )}${ln(
      [
        [98, 172.5],
        [80, 196],
      ],
      TAN,
    )}
${ln(
  [
    [112, 217.5],
    [262, 217.5],
  ],
  TAN,
)}${ln(
      [
        [106, 242],
        [262, 242],
      ],
      TAN,
    )}${ln(
      [
        [96, 271.5],
        [262, 271.5],
      ],
      TAN,
    )}
${ln(
  [
    [128, 160],
    [98, 272],
  ],
  TAN,
  1,
  0.7,
)}${ln(
      [
        [162, 156],
        [139, 272],
      ],
      TAN,
      1,
      0.7,
    )}${ln(
      [
        [205, 160],
        [192, 272],
      ],
      TAN,
      1,
      0.6,
    )}
${rect(185, 200, 42, 22, TAN, 0.45)}${rect(178, 212, 39, 23, TAN, 0.45)}${rect(163, 229, 42, 31, LIL, 0.45)}
<!-- Gamma (grey) -->
${ln(
  [
    [365, 193],
    [446, 193],
    [462, 216],
  ],
  GRY,
)}${ln(
      [
        [270, 216],
        [462, 216],
      ],
      GRY,
    )}${ln(
      [
        [302, 243],
        [428, 243],
      ],
      GRY,
    )}${ln(
      [
        [307, 270],
        [394, 270],
        [385, 243],
      ],
      GRY,
      1,
      0.6,
    )}
${ln(
  [
    [408, 215],
    [428, 243],
  ],
  GRY,
)}${ln(
      [
        [365, 193],
        [385, 243],
      ],
      GRY,
      1,
      0.7,
    )}${ln(
      [
        [304, 150],
        [307, 270],
      ],
      GRY,
      1,
      0.6,
    )}${ln(
      [
        [342, 196],
        [347, 270],
      ],
      GRY,
      1,
      0.5,
    )}
${[199, 205, 210]
  .map((y) =>
    ln(
      [
        [378, y],
        [422, y],
      ],
      GRY,
      0.9,
      0.8,
    ),
  )
  .join("")}
${[383, 390, 397, 404, 411, 418]
  .map((x) =>
    ln(
      [
        [x, 196],
        [x + 3, 216],
      ],
      GRY,
      0.9,
      0.8,
    ),
  )
  .join("")}
${ln(
  [
    [336, 158],
    [390, 196],
  ],
  TAN,
  1,
  0.6,
)}
</g>`;
  }
  function overlay() {
    return `
<g fill="none" stroke="#a07ec8" stroke-width="2.3" stroke-opacity="0.9">
<ellipse cx="266" cy="154" rx="34" ry="19.5"/><ellipse cx="266" cy="155.5" rx="69" ry="38"/><ellipse cx="267" cy="157.5" rx="103" ry="59"/><ellipse cx="265.5" cy="165" rx="139" ry="78.5"/><ellipse cx="265.5" cy="172" rx="176" ry="97"/>
</g>
<g stroke="#a58cc8" stroke-width="2" stroke-opacity="0.9"><line x1="72" y1="153.5" x2="463" y2="153.5"/><line x1="265.5" y1="63" x2="265.5" y2="275"/></g>
<g id="ast-labels" filter="url(#ast-soft)">
${t(135.5, 83.2, "BETA QUADRANT", 8.8, "#9a6cbc", 37.5)}${t(358, 84, "ALPHA QUADRANT", 9.4, "#d89c9c", 42)}
${t(96, 256, "DELTA QUADRANT", 9, "#e8965e", 41)}${t(396, 255.6, "GAMMA QUADRANT", 9, "#ec965a", 44)}
${t(228, 99.5, "VULCAN", 4.5, "#e0a060", 12)}${t(330, 94, "P 1100 HW", 4.5, "#c8d890", 17)}${t(114, 135.5, "SOLKAN III", 4.5, "#9080d0", 16)}
${t(152, 144, "OCCTVS", 5, "#e8d070", 13)}${t(182, 141, "NOCOAL", 4.5, "#e0a060", 16)}${t(132, 160.5, "DELAN", 4.5, "#e0b060", 13)}
${t(337, 147, "DDDD DD", 4.5, "#c0a888", 23)}${t(402, 192, "OUTER NETWORK", 4.2, "#c8e8c8", 26)}
${t(233, 254, "B 11", 4.5, "#e0b080", 7)}${t(245, 263.5, "B 01", 4.5, "#e0b080", 7)}
${[
  ["70", 160],
  ["1 00", 171],
  ["1 00", 190],
  ["1200", 213],
  ["70", 225],
  ["1 300", 241],
  ["1 400", 258],
]
  .map(([s, y]) =>
    t(269, y, s, 4, "#b8a090", s.length * 1.8, "start", ' opacity="0.75"'),
  )
  .join("")}
${t(119, 108, "45", 4, "#a090b8", 4)}${t(151, 93.5, "88", 4, "#a090b8", 4)}${t(278, 108, "21", 4, "#c8c0d8", 4)}
</g>
<rect x="213" y="137" width="36" height="23" fill="none" stroke="#d8303a" stroke-width="1.6"/><path d="M234 160L249 137" stroke="#d8303a" stroke-width="1.2"/>
<path d="M233 162L213 212" stroke="#c84048" stroke-width="0.8" stroke-opacity="0.7"/>
${rect(166.5, 237, 45, 31, "#e2986a", 1, 2)}${rect(172, 242, 33, 15, "#8f8cc8", 0.7, 1)}
<circle cx="174" cy="144.5" r="6" fill="none" stroke="#9a70c0" stroke-width="1.4"/><circle cx="174" cy="144.5" r="3.6" fill="#9a70c0"/>
<circle cx="347" cy="180" r="7" fill="none" stroke="#9a70c0" stroke-width="1.6"/><circle cx="347" cy="180" r="4.5" fill="#a070c8"/>
<g class="ast-mk"><circle cx="226" cy="249" r="6" fill="none" stroke="#a080a8" stroke-width="1.5"/><circle cx="226" cy="249" r="4" fill="#c89088"/>
<circle cx="258" cy="260" r="6.5" fill="none" stroke="#d89070" stroke-width="1.5"/><circle cx="258" cy="260" r="4.4" fill="#c88878"/></g>
<ellipse cx="401" cy="203.5" rx="6" ry="3.6" fill="#e8c8d0"/><path d="M395 203.5H407M401 200V207" stroke="#c04050" stroke-width="0.8"/>
<path id="ast-course" d="${course(ui.target)}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
<ellipse cx="267" cy="107" rx="6.6" ry="3.3" fill="#7a7080" stroke="#fff" stroke-width="1.6"/>
<ellipse id="ast-dest" cx="188.5" cy="259.5" rx="8.5" ry="4.6" fill="#f2c8a4"/>`;
  }
  L.refScreen.define("astrometrics", {
    w: 629,
    h: 317,
    // Data bay: where sub-systems and other functions open (reference px).
    bay: [64, 40, 400, 240],
    bayColors: { frame: "#3191ff", bar: "#5aa8ff", title: "#f2c8a4", text: "#cfe0ff" },
    title: "Astrometrics galaxy map",
    bg: "#000",
    palette: {
      "--orange": "#e89a68",
      "--peach": "#f2c8a4",
      "--lilac": "#9b78c2",
      "--blue": "#3191ff",
      "--tan": "#c39a7c",
      "--red": "#d8303a",
      "--gold": "#e8d070",
      "--text": "#5b80d8",
      "--accent": "#3191ff",
    },
    draw: () => `${frame()}<g id="ast-map">${grids()}${overlay()}</g>
<g transform="translate(0 0)"><g id="ast-globe-deco" fill="none" stroke="#c8c8d8" stroke-width="0.8" stroke-opacity="0.75">
<path d="M510 167H526V188M541 164V173M581 164V172M590 187H612M617 188V265M612 199H619M607 255V270M545 266V276M502 195V260M500 219H514M500 237H518M500 255H514M605 219H620M600 237H620M515 262V272M580 266V275"/></g>
<g fill="none" stroke="#8c86e8"><path d="M567.5 170.4A49.5 49.5 0 0 1 571.8 267.9M565.0 268.9A49.5 49.5 0 0 1 513.1 229.8M512.1 223.0A49.5 49.5 0 0 1 554.6 170.5" stroke-width="2.8" stroke="#7d7cf0"/><path d="M576.9 177.2A45 45 0 0 1 584.0 258.5M553.7 263.8A45 45 0 0 1 519.2 234.9" stroke="#8a8ad0" stroke-width="0.9" stroke-opacity="0.7"/><circle cx="562" cy="166" r="1.3" fill="#c8c8e8" stroke="none"/><ellipse cx="561" cy="219" rx="64" ry="12" transform="rotate(28 561 219)" stroke-width="0.9" stroke="#a8a4e0" stroke-opacity="0.85"/><ellipse cx="561" cy="219" rx="64" ry="12" transform="rotate(-27 561 219)" stroke-width="0.9" stroke="#a8a4e0" stroke-opacity="0.85"/></g>
<path id="ast-globe" d="${globe(0)}" fill="none" stroke="#e4dcae" stroke-width="0.7"/>
<circle cx="582" cy="193" r="9" fill="url(#ast-pole)"/></g>
<defs><radialGradient id="ast-pole"><stop offset="0" stop-color="#ffe95a" stop-opacity=".9"/><stop offset="1" stop-color="#ffe95a" stop-opacity="0"/></radialGradient></defs>`,
    hits: [
      {
        x: 4,
        y: 153,
        w: 56,
        h: 22,
        label: "MODE SELECT",
        a: "astrometrics-mode",
      },
      {
        x: 4,
        y: 177,
        w: 56,
        h: 105,
        label: "Star chart",
        go: "astrometrics/chart",
      },
      {
        x: 4,
        y: 27,
        w: 56,
        h: 124,
        label: "Stellar catalogue",
        go: "astrometrics/catalogue",
      },
      {
        x: 471,
        y: 98,
        w: 147,
        h: 28,
        label: "SCAN RESULTS: scan system",
        a: "star-scan",
      },
      {
        x: 471,
        y: 129,
        w: 27,
        h: 19,
        label: "Course analysis",
        go: "astrometrics/course",
      },
      {
        x: 502,
        y: 129,
        w: 116,
        h: 18,
        label: "Plot course at helm",
        go: "navigation/plot",
      },
      {
        x: 500,
        y: 160,
        w: 118,
        h: 115,
        r: 50,
        label: "Stellar catalogue globe",
        go: "astrometrics/catalogue",
      },
      {
        x: 471,
        y: 165,
        w: 27,
        h: 20,
        label: "Long-range overlay",
        go: "astrometrics/chart",
      },
      {
        x: 471,
        y: 187,
        w: 27,
        h: 95,
        label: "Send course to helm",
        a: "astrometrics-plot",
      },
      {
        x: 130,
        y: 72,
        w: 50,
        h: 14,
        label: "Beta Quadrant",
        a: "astrometrics-quad",
        data: { q: "beta" },
      },
      {
        x: 354,
        y: 72,
        w: 52,
        h: 14,
        label: "Alpha Quadrant",
        a: "astrometrics-quad",
        data: { q: "alpha" },
      },
      {
        x: 92,
        y: 244,
        w: 50,
        h: 15,
        label: "Delta Quadrant",
        a: "astrometrics-quad",
        data: { q: "delta" },
      },
      {
        x: 392,
        y: 244,
        w: 52,
        h: 15,
        label: "Gamma Quadrant",
        a: "astrometrics-quad",
        data: { q: "gamma" },
      },
      {
        x: 213,
        y: 137,
        w: 36,
        h: 23,
        label: "Core sector: course analysis",
        go: "astrometrics/course",
      },
      {
        x: 219,
        y: 242,
        w: 14,
        h: 14,
        r: 7,
        label: "Marker B 11",
        a: "astrometrics-target",
        data: { x: 226, y: 249, n: "B 11" },
      },
      {
        x: 251,
        y: 253,
        w: 14,
        h: 14,
        r: 7,
        label: "Marker B 01",
        a: "astrometrics-target",
        data: { x: 258, y: 260, n: "B 01" },
      },
      {
        x: 167,
        y: 137,
        w: 14,
        h: 14,
        r: 7,
        label: "Marker Occtvs",
        a: "astrometrics-target",
        data: { x: 174, y: 145, n: "Occtvs" },
      },
      {
        x: 339,
        y: 172,
        w: 16,
        h: 16,
        r: 8,
        label: "Marker Kestrel",
        a: "astrometrics-target",
        data: { x: 347, y: 180, n: "Kestrel" },
      },
      {
        x: 394,
        y: 198,
        w: 14,
        h: 11,
        r: 5,
        label: "Outer network marker",
        a: "astrometrics-target",
        data: { x: 401, y: 204, n: "Outer network" },
      },
      {
        x: 260,
        y: 102,
        w: 15,
        h: 10,
        label: "Survey ellipse: plot course",
        a: "astrometrics-plot",
      },
    ],
    mount: (api) => {
      const st = api.stage.firstElementChild;
      const cv = document.createElement("canvas");
      const K = 3;
      cv.width = 629 * K;
      cv.height = 317 * K;
      cv.setAttribute("aria-hidden", "true");
      cv.style.cssText =
        "position:absolute;left:0;top:0;width:629px;height:317px;pointer-events:none";
      st.insertBefore(cv, st.querySelector(".rs-svg"));
      galaxy(cv.getContext("2d"), K);
      const svg = api.$(".rs-svg");
      svg.style.background = "transparent";
      // ensure the SVG sits above the canvas
      const g = api.$("#ast-globe");
      let rot = 0;
      api.frame(() => {
        rot += 0.006;
        g.setAttribute("d", globe(rot));
      });
      const nums = api.$$(".ast-n");
      api.every(1400, () => {
        nums.forEach((n) => {
          const b = n.dataset.base;
          if (Math.random() < 0.5) return;
          n.textContent = b.replace(/\d(?=\D*$)/, () =>
            Math.floor(Math.random() * 10),
          );
        });
      });
      apply(api);
      ui.sync = () => apply(api);
      return () => (ui.sync = null);
    },
  });
  function apply(api) {
    const $ = api
      ? api.$
      : (s) => document.querySelector("#rs-astrometrics " + s);
    const c = $("#ast-course");
    if (!c) return;
    c.setAttribute("d", course(ui.target));
    $("#ast-mode").textContent = MODES[ui.mode];
    const grid = $("#ast-grid"),
      labels = $("#ast-labels");
    grid.style.display = ui.mode === 1 ? "none" : "";
    labels.style.display = ui.mode === 2 ? "none" : "";
    const d = $("#ast-dest");
    d.setAttribute("cx", ui.target[0] - 0.5);
    d.setAttribute("cy", ui.target[1] + 0.5);
  }
  function galaxy(x, K) {
    // Procedural spiral galaxy plate (no image): plate glow, disk, arms, dust, core, stars.
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const blob = (px, py, r, c, a) => {
      const g = x.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, `rgba(${c},${a})`);
      g.addColorStop(1, `rgba(${c},0)`);
      x.fillStyle = g;
      x.fillRect(px - r, py - r, r * 2, r * 2);
    };
    x.setTransform(K, 0, 0, K, 0, 0);
    const plate = () => {
      x.beginPath();
      x.moveTo(100, 165);
      x.quadraticCurveTo(100, 63, 195, 63);
      x.lineTo(424, 63);
      x.quadraticCurveTo(446, 63, 446, 86);
      x.lineTo(446, 250);
      x.quadraticCurveTo(446, 272, 424, 272);
      x.lineTo(124, 272);
      x.quadraticCurveTo(100, 272, 100, 248);
      x.closePath();
    };
    x.save();
    x.filter = "blur(5px)";
    x.fillStyle = "rgb(19,19,12)";
    plate();
    x.fill();
    x.filter = "none";
    x.restore();
    x.save();
    plate();
    x.clip();
    for (let i = 0; i < 320; i++)
      blob(
        105 + rnd() * 340,
        66 + rnd() * 204,
        3 + rnd() * 10,
        `${(44 + rnd() * 26) | 0},${(46 + rnd() * 24) | 0},${(26 + rnd() * 16) | 0}`,
        0.2 + rnd() * 0.25,
      );
    x.restore();
    const cx = 268,
      cy = 158,
      q = 0.47;
    x.save();
    x.translate(cx, cy);
    x.scale(1, q);
    let gr = x.createRadialGradient(0, 0, 0, 0, 0, 178);
    gr.addColorStop(0, "rgba(205,195,215,0.95)");
    gr.addColorStop(0.3, "rgba(148,138,156,0.8)");
    gr.addColorStop(0.55, "rgba(88,80,86,0.5)");
    gr.addColorStop(0.8, "rgba(50,46,38,0.28)");
    gr.addColorStop(1, "rgba(40,36,28,0)");
    x.fillStyle = gr;
    x.beginPath();
    x.arc(0, 0, 178, 0, Math.PI * 2);
    x.fill();
    // arms: two loose logarithmic spirals of clustered star clouds
    for (let arm = 0; arm < 2; arm++)
      for (let i = 0; i < 700; i++) {
        const tt = rnd() * 3.8,
          a = 26 * Math.exp(0.47 * tt);
        if (a > 172) continue;
        const ang = tt * 1.05 + arm * Math.PI + 2.6 + (rnd() - 0.5) * 0.6;
        const rr = a * (1 + (rnd() - 0.5) * 0.12);
        const px = Math.cos(ang) * rr,
          py = Math.sin(ang) * rr;
        const f = 1 - a / 180;
        blob(
          px,
          py,
          1.5 + rnd() * 6,
          rnd() < 0.55 ? "205,205,232" : "212,200,210",
          0.06 + 0.34 * f * rnd(),
        );
      }
    // dust lanes between the arms
    x.filter = "blur(3px)";
    for (let arm = 0; arm < 2; arm++) {
      x.strokeStyle = "rgba(34,26,18,0.55)";
      x.lineWidth = 6;
      x.beginPath();
      for (let tt = 0.2; tt < 4.4; tt += 0.05) {
        const a = 34 * Math.exp(0.42 * tt),
          ang = tt * 1.05 + arm * Math.PI + 4.0;
        if (a > 168) break;
        x[tt < 0.25 ? "moveTo" : "lineTo"](
          Math.cos(ang) * a,
          Math.sin(ang) * a,
        );
      }
      x.stroke();
    }
    x.filter = "none";
    // mottled texture: dark patches and clustered speckle following the disk density
    for (let i = 0; i < 170; i++) {
      const a = 50 + rnd() * 110,
        ang = rnd() * Math.PI * 2;
      blob(
        Math.cos(ang) * a,
        Math.sin(ang) * a,
        4 + rnd() * 8,
        "22,18,12",
        0.25 + rnd() * 0.25,
      );
    }
    for (let i = 0; i < 2600; i++) {
      const a = -Math.log(1 - rnd() * 0.97) * 52,
        ang = rnd() * Math.PI * 2;
      if (a > 175) continue;
      const px = Math.cos(ang) * a,
        py = Math.sin(ang) * a,
        f = Math.exp(-a / 90);
      x.fillStyle = `rgba(${(200 + rnd() * 55) | 0},${(200 + rnd() * 50) | 0},${(225 + rnd() * 30) | 0},${(0.15 + rnd() * 0.5) * f})`;
      x.beginPath();
      x.ellipse(
        px,
        py,
        0.5 + rnd() * 1.1,
        (0.5 + rnd() * 1.1) / q,
        0,
        0,
        Math.PI * 2,
      );
      x.fill();
    }
    // bright elongated core
    gr = x.createRadialGradient(0, 6, 0, 0, 6, 70);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.3, "rgba(255,250,255,0.95)");
    gr.addColorStop(0.55, "rgba(225,212,235,0.65)");
    gr.addColorStop(1, "rgba(170,155,190,0)");
    x.fillStyle = gr;
    x.beginPath();
    x.arc(0, 6, 70, 0, Math.PI * 2);
    x.fill();
    x.restore();
    x.save();
    plate();
    x.clip();
    for (let i = 0; i < 300; i++) {
      const px = 104 + rnd() * 342,
        py = 66 + rnd() * 204,
        b = rnd();
      const r = b > 0.975 ? 1.6 : b > 0.88 ? 1 : 0.55;
      x.fillStyle = `rgba(235,235,${(225 + rnd() * 30) | 0},${0.12 + b * b * 0.8})`;
      x.beginPath();
      x.arc(px, py, r, 0, Math.PI * 2);
      x.fill();
    }
    x.restore();
  }
  L.on("astrometrics-mode", () => {
    ui.mode = (ui.mode + 1) % MODES.length;
    ui.sync?.();
    L.notify(
      `Map mode ${MODES[ui.mode]}: ${["grid and labels", "labels only", "grid only"][ui.mode]}.`,
      "SCI",
    );
  });
  L.on("astrometrics-quad", (b) => {
    const q = QUADS[b.dataset.q];
    if (!q) return;
    ui.quad = b.dataset.q;
    ui.target = q.to;
    ui.sync?.();
    L.state.destination = q.label.replace(/ QUADRANT/, " Quadrant");
    L.notify(`${q.label} selected. Course plot redrawn.`, "NAV");
  });
  L.on("astrometrics-target", (b) => {
    const { x, y, n } = b.dataset;
    ui.quad = n;
    ui.target = [+x, +y];
    ui.sync?.();
    L.state.destination = n;
    L.notify(`${n} selected. Course plot redrawn.`, "NAV");
  });
  L.on("astrometrics-plot", () => {
    if (!L.guard(2)) return;
    L.go("navigation/plot");
    L.notify("Course plot sent to helm. Confirm before engaging.", "NAV");
  });
})();
