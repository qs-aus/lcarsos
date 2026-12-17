(() => {
  // Sickbay main console, drawn in the reference image's own 565x353 pixel space.
  const C = {
    med: "#3465ff",
    pale: "#cdddfe",
    deep: "#0211ed",
    light: "#5598fd",
    tan: "#baaa55",
    navy: "#010088",
    red: "#bd4410",
    cyan: "#64cffc",
    teal: "#0098d4",
    cream: "#fafecc",
    grid: "#004a73",
    frame: "#0b5285",
    num: "#3a54d8",
    numRed: "#a83a20",
    head: "#dde6f8",
    sub: "#5a92f0",
    axBlue: "#0d0dec",
    logo: "#2f6cf6",
    ink: "#000",
  };
  // Text with a forced measured width: x = left edge, y = baseline, cap height -> size.
  const T = (s, x, y, w, cap, fill, extra = "", sw = 0.32) =>
    `<text x="${x}" y="${y}" font-size="${(cap / 0.86).toFixed(2)}" fill="${fill}" stroke="${fill}" stroke-width="${sw}" textLength="${w}" lengthAdjust="spacingAndGlyphs"${extra}>${s}</text>`;
  const R = (x, y, w, h, fill, extra = "") =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
  // Pill halves: rounded left end, rounded right end, or both.
  const pillL = (x, y, w, h, fill) => {
    const r = h / 2;
    return `<path d="M${x + r} ${y}H${x + w}V${y + h}H${x + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z" fill="${fill}"/>`;
  };
  const pillR = (x, y, w, h, fill) => {
    const r = h / 2;
    return `<path d="M${x} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x}Z" fill="${fill}"/>`;
  };
  const pill = (x, y, w, h, fill) => R(x, y, w, h, fill, ` rx="${h / 2}"`);

  // Number grids (top right and left), text right edges / left edges as measured.
  const TR_ROWS = [
    [
      "032547792",
      "325497321",
      "32143854477985498568",
      "2189",
      "32448",
      "31548751",
      "3154",
      "3215",
      "3154",
      "323",
    ],
    [
      "058745214",
      "325487",
      "321548798848554163",
      "3578",
      "854",
      "32154875",
      "534",
      "1248",
      "32",
      "487",
    ],
    [
      "285487547",
      "32154",
      "8841258879888",
      "3527",
      "887",
      "32154875",
      "835",
      "7485",
      "831",
      "831",
    ],
    [
      "315789548",
      "36889754",
      "58887488789484818383",
      "8578",
      "35487",
      "32154870",
      "2",
      "8322",
      "31231",
      "457",
    ],
    [
      "032154788",
      "322818",
      "3857898488874837",
      "8979",
      "82548",
      "32881548",
      "8574",
      "2881",
      "32198",
      "894",
    ],
    [
      "215487187",
      "2587458",
      "385748843574",
      "5878",
      "8548",
      "85748585",
      "221",
      "2814",
      "854",
      "318",
    ],
  ];
  // [anchor x, align] per column: "s" left edge, "e" right edge
  const TR_COLS = [
    [216, "s"],
    [271, "e"],
    [276, "s"],
    [335, "s"],
    [351, "s"],
    [370, "s"],
    [408, "e"],
    [412.5, "s"],
    [428, "s"],
    [447, "s"],
  ];
  const TR_BASE = [34, 44, 54, 64.5, 75, 85];
  const L_ROWS = [
    ["85557900", "587", "124844", "587", "4805", "548"],
    ["40840840", "456", "6740", "887", "65074", "487"],
    ["85400810", "415", "5435", "708", "587", "808"],
    ["40071035", "707", "777086", "708", "40087", "555"],
    ["47580843", "454", "6584", "808", "8700", "758"],
    ["77455110", "888", "74008", "557", "78", "220"],
  ];
  const L_COLS = [
    [4, "s"],
    [31, "s"],
    [44, "s"],
    [65, "s"],
    [91.5, "e"],
    [96, "s"],
  ];
  const L_BASE = [187, 198, 208, 218, 228, 238];
  const DW = 2.76; // digit advance in the reference's condensed face
  const cell = (s, ax, al, y, id, fill) => {
    const w = +(s.length * DW - 0.3).toFixed(2);
    const x = al === "s" ? ax : +(ax - w).toFixed(2);
    return T(
      s,
      x,
      y,
      w,
      7,
      fill,
      ` data-al="${al}" data-ax="${ax}" id="${id}"`,
    );
  };
  const grids = () =>
    TR_ROWS.map((row, r) =>
      row
        .map((s, c) =>
          cell(
            s,
            TR_COLS[c][0],
            TR_COLS[c][1],
            TR_BASE[r],
            `mtr${r}-${c}`,
            C.num,
          ),
        )
        .join(""),
    ).join("") +
    L_ROWS.map((row, r) =>
      row
        .map((s, c) =>
          cell(
            s,
            L_COLS[c][0],
            L_COLS[c][1],
            L_BASE[r],
            `mtl${r}-${c}`,
            r === 3 ? C.numRed : C.num,
          ),
        )
        .join(""),
    ).join("");

  // Top-left bracket frame with its segmented side rails.
  const bracket = () => {
    const seg = (x, w, list) =>
      list.map(([y0, y1, f]) => R(x, y0, w, y1 - y0, f)).join("");
    return (
      // left bracket: top/bottom hooks
      `<path d="M10 3H16V8H13A3 3 0 0 0 10 11V15H3V10A7 7 0 0 1 10 3Z" fill="${C.cyan}"/>` +
      `<path d="M3 76H10V80A3 3 0 0 0 13 83H16V88H10A7 7 0 0 1 3 81Z" fill="${C.cyan}"/>` +
      seg(2.5, 3.5, [
        [16, 35.5, C.teal],
        [37, 53, C.teal],
        [55, 75.5, C.teal],
      ]) +
      seg(7, 3, [
        [15.5, 19, C.cyan],
        [22, 30, "#0534e0"],
        [32, 36, "#0569fa"],
        [37, 50.5, C.cream],
        [50.5, 58.5, "#0569fa"],
        [60, 76, C.cyan],
      ]) +
      // right bracket
      `<path d="M92 3H98A7 7 0 0 1 105 10V15H98V11A3 3 0 0 0 95 8H92Z" fill="${C.cyan}"/>` +
      `<path d="M98 76H105V81A7 7 0 0 1 98 88H92V83H95A3 3 0 0 0 98 80Z" fill="${C.cyan}"/>` +
      seg(98, 3, [
        [16, 24, "#0040cd"],
        [24, 35.5, "#0c30cf"],
        [37, 53, "#0c6aff"],
        [55.5, 76, "#0c35d0"],
      ]) +
      seg(102, 3, [
        [15.5, 19, C.cyan],
        [21, 30, C.cyan],
        [32, 48, "#00a5df"],
        [48, 53, C.cream],
        [53, 58.5, "#009de0"],
        [60, 76, C.cyan],
      ])
    );
  };

  // Elbows joining the right-hand column to the header bar and the scan display frame.
  const elbows = () =>
    `<path d="M163 90H213V103A8 8 0 0 0 221 111H339V121H185A22 22 0 0 1 163 99Z" fill="${C.deep}"/>` +
    `<path d="M183 123H233V133H221A8 8 0 0 0 213 141V175H163V143A20 20 0 0 1 183 123Z" fill="${C.light}"/>`;

  const bars = () =>
    R(341, 111, 34, 10, C.pale) +
    R(376, 116, 69, 5, C.pale) +
    R(447, 111, 105, 10, C.med, ' id="mbar-a"') +
    R(554, 111, 9, 10, C.red) +
    [
      [234.5, 34, C.tan, "03"],
      [270, 34, C.med, "05"],
      [305, 34, C.tan, "07"],
      [340.5, 33.5, C.tan, "08"],
      [375.5, 34, C.deep, "11"],
      [410.5, 34, C.deep, "12"],
      [446.5, 34, C.med, "15"],
      [481.5, 34.5, C.pale, "17"],
      [516.5, 34.5, C.pale, "18"],
    ]
      .map(
        ([x, w, f, n], i) =>
          R(x, 123, w, 10, f, ` id="mseg${i}"`) +
          T(n, x + w - 8.2, 131, 5.5, 6, C.ink),
      )
      .join("") +
    R(552.5, 123, 10.5, 10, C.red);

  const blocks = () =>
    // left directory column
    R(109, 3, 50, 85, C.med) +
    R(109, 90, 50, 20, C.light) +
    R(109, 112, 50, 19.5, C.pale) +
    R(109, 134, 50, 41, C.med) +
    R(109, 178, 50, 85, C.pale) +
    R(109, 265, 50, 19.5, C.light) +
    R(109, 287, 50, 63, C.med) +
    // right column
    R(163, 3, 50, 63, C.tan) +
    R(163, 68, 50, 20, C.light) +
    R(163, 178, 50, 41, C.deep) +
    R(163, 221, 50, 42, C.pale) +
    R(163, 265, 50, 41, C.med) +
    R(163, 309, 50, 41, C.deep) +
    // left pill grid
    pillL(3, 90, 50, 20, C.deep) +
    R(55, 90, 50, 20, C.red) +
    pillL(3, 112, 50, 19.5, C.light) +
    R(55, 112, 50, 19.5, C.pale) +
    pillL(3, 134, 50, 19.5, C.pale) +
    R(55, 134, 50, 19.5, C.light) +
    pillL(3, 156, 50, 19.5, C.deep) +
    R(55, 156, 50, 19.5, C.deep) +
    pillL(3, 243, 50, 20, C.tan) +
    pillR(55, 243, 50, 20, C.deep) +
    pillL(3, 265, 50, 19.5, C.navy) +
    pillR(55, 265, 50, 19.5, C.light) +
    pillL(3, 287, 50, 19.5, C.deep) +
    pillR(55, 287, 50, 19.5, C.med) +
    pillL(3, 309, 50, 19.5, C.light) +
    pillR(55, 309, 50, 19.5, C.deep) +
    // right pills
    pill(512, 25, 50, 19, C.med) +
    pill(460, 47, 50, 19, C.pale) +
    pill(512, 69, 50, 19, C.deep);

  const labels = () =>
    [
      ["05-097117", 24, 108, 24],
      ["03-587842", 77, 108, 24],
      ["03-589885", 25, 130, 23],
      ["23-545428", 77, 129.5, 23],
      ["14-478852", 25, 152, 22],
      ["03-547741", 77, 151.5, 20],
      ["23-881468", 24, 173.5, 24],
      ["05-235698", 76, 173.5, 24],
      ["LCARS", 35, 262, 13],
      ["MODE SEL", 73, 261.5, 22],
      ["LOCK", 37, 283.5, 11],
      ["SYS INFO", 76, 283, 18],
      ["SYS TIME", 29, 305, 19],
      ["SETTINGS", 75, 305, 19],
      ["DEACTIVATE", 24, 327, 24],
      ["ONLINE", 80, 327, 15],
      ["SYS DIRECTORY", 123, 86, 31],
      ["AUX DIRECTORY", 123, 107, 31],
      ["MED DIRECTORY", 122, 129.5, 32],
      ["COMMUNICATIONS", 116, 173, 38],
      ["STELLAR CART", 125, 260, 25],
      ["MISSION OPS", 127, 282, 27],
      ["DATABASE", 134, 295, 19],
      ["03-258745", 185, 64, 23],
      ["06-354675", 185, 85.3, 23],
      ["05-874230", 184, 217, 24],
      ["34-789883", 185, 260.5, 23],
      ["71-083082", 185, 304, 23],
      ["84-752147", 184, 318, 24],
      ["STANDBY", 531, 41, 19],
      ["51-2047", 481, 63.5, 17],
      ["88-4568", 531, 85, 20],
    ]
      .map(([s, x, y, w]) => T(s, x, y, w, /\d/.test(s) ? 6.5 : 6.2, C.ink))
      .join("");

  // Scan display: four graph strips with their grid lines.
  const STRIPS = [
    { y0: 178, y1: 218, rows: [188, 197.5, 207], step: 10.24 },
    { y0: 222, y1: 261, rows: [241], step: 21.75 },
    {
      y0: 265,
      y1: 305,
      rows: [275.5, 285.5, 295],
      xs: [249, 283, 328, 361, 395, 429, 476, 509, 532],
    },
    { y0: 310, y1: 348, rows: [319.5, 329, 338.5], step: 10.24, xmax: 456 },
  ];
  const strips = () =>
    STRIPS.map((s) => {
      const xs =
        s.xs ||
        Array.from(
          { length: Math.round(348 / s.step) - 1 },
          (_, i) => +(214 + s.step * (i + 1)).toFixed(2),
        );
      return (
        xs
          .filter((x) => x < (s.xmax || 562))
          .map((x) => `<line x1="${x}" y1="${s.y0}" x2="${x}" y2="${s.y1}"/>`)
          .join("") +
        s.rows
          .map((y) => `<line x1="214" y1="${y}" x2="562" y2="${y}"/>`)
          .join("") +
        `<rect x="214" y="${s.y0}" width="348" height="${s.y1 - s.y0}" fill="none" stroke="${C.frame}"/>`
      );
    }).join("");

  const AXIS = [
    220, 240, 261, 281, 302, 322, 344, 364, 385, 405, 424, 445, 465, 486, 506,
    526, 547,
  ];
  const axis = () =>
    AXIS.map((x, i) => {
      const n = String(i * 20).padStart(3, "0");
      return T(n, x, 172, 12.5, 11, i % 5 === 0 ? C.tan : C.axBlue);
    }).join("");

  const logo = () =>
    T("LCARS 47", 462, 345, 97.5, 28, C.logo, "", 0) +
    // Starfleet emblem over the A
    `<path d="M493 316.5L497.5 323L506.5 324.5L508 333.5L504.5 338L500.5 346L493 341L485.5 346L481.5 338L478 333.5L479.5 324.5L488.5 323Z" fill="#0b2a8a" stroke="#e9e6c4" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path d="M493 320.5C496 327 498.5 333 500.5 339.5C497.5 337.5 495 336.8 493 336.8C491 336.8 488.5 337.5 485.5 339.5C487.5 333 490 327 493 320.5Z" fill="#06144e" stroke="#e9e6c4" stroke-width="1.1" stroke-linejoin="round"/>`;

  const draw = (S) =>
    `<style>#rs-medical .mgrid line{stroke:${C.grid};stroke-width:1}#rs-medical text{font-family:Antonio,"Arial Narrow",sans-serif;letter-spacing:-0.03em;word-spacing:0.12em}</style>` +
    bracket() +
    blocks() +
    elbows() +
    bars() +
    labels() +
    grids() +
    T("PATIENT", 368, 19, 41, 15, C.head) +
    T("BIOMEDICAL", 413, 19, 59, 15, C.head) +
    T("SCAN", 475, 19, 28, 15, C.head) +
    T("10-524876", 507, 19, 56, 15, C.head) +
    T("SCAN", 458, 104, 18, 10, C.sub) +
    T("PARAMETERS:", 479, 104, 44, 10, C.sub) +
    T("54787304", 527, 104, 34, 10, C.sub, ' id="mscan"') +
    T("REALTIME", 397, 149, 31, 10, C.sub) +
    T("VITAL", 431, 149, 17, 10, C.sub) +
    T("SCAN", 451, 149, 18, 10, C.sub) +
    T("DISPLAY", 472, 149, 26, 10, C.sub) +
    `<circle cx="504" cy="143" r="1.9" fill="${C.sub}"/>` +
    (S.emh
      ? T("EMH ACTIVE", 511, 149, 50, 10, C.sub, ' id="mmode"')
      : T("STANDBY MODE", 511, 149, 50, 10, C.sub, ' id="mmode"')) +
    axis() +
    `<g class="mgrid">${strips()}</g>` +
    logo();

  // ---- live traces ----
  const BASE = [197.8, 241.6, 285.5];
  // ECG complex keyed on the R spike (d = x - spike x), height above baseline.
  const BEAT = [
    [-10, 0],
    [-8, 0.8],
    [-6, 1],
    [-4, 0.2],
    [-1.2, 0],
    [-0.5, 6],
    [0, 15.5],
    [0.4, 10],
    [1.2, -13.5],
    [2.6, -13],
    [3.4, -2.5],
    [4.5, -0.5],
    [6.5, 0.6],
    [9, 2.4],
    [12.5, 4.6],
    [14.5, 3.4],
    [16.5, 1],
    [18, 0],
  ];
  const beat = (d, amp) => {
    if (d <= BEAT[0][0] || d >= 18) return 0;
    for (let i = 1; i < BEAT.length; i++)
      if (d <= BEAT[i][0]) {
        const [a, ya] = BEAT[i - 1];
        const [b, yb] = BEAT[i];
        return (ya + ((yb - ya) * (d - a)) / (b - a)) * amp;
      }
    return 0;
  };
  const ecg = (x, off, amp) => {
    const p = 58.83;
    let d = (((x - off) % p) + p) % p;
    if (d > p - 12) d -= p;
    return beat(d, amp);
  };
  // Seeded noise for the respiration bursts.
  const rnd = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const burstEnv = (x) => {
    const m = (((x - 261) % 200) + 200) % 200;
    const d = Math.abs((m > 100 ? m - 200 : m) - 11);
    return 4.5 + 8 * Math.min(1, Math.max(0, (d - 5) / 14));
  };
  // Square-ish pressure pulse (period 174 px).
  const PULSE = [
    [0, 319],
    [3, 319],
    [4, 328],
    [6, 335],
    [8, 338],
    [11, 338],
    [16, 335],
    [22, 332],
    [29, 330],
    [36, 331],
    [44, 330.5],
    [49, 331.5],
    [53, 333.5],
    [58, 333],
    [61, 329],
    [64, 320],
    [66, 316.5],
    [67.5, 319],
    [68.5, 323],
    [69.5, 320],
    [71, 316.5],
    [79, 316.5],
    [86, 316.5],
    [88, 320],
    [91, 330],
    [94, 338.5],
    [97, 337.5],
    [103, 334],
    [108, 332.5],
    [125, 330],
    [140, 324],
    [160, 319.5],
    [174, 319],
  ];
  const pulse = (x) => {
    const m = (((x - 274) % 174) + 174) % 174;
    for (let i = 1; i < PULSE.length; i++) {
      const [a, ya] = PULSE[i - 1];
      const [b, yb] = PULSE[i];
      if (m <= b) return ya + ((yb - ya) * (m - a)) / (b - a);
    }
    return 319;
  };
  // Sweep write-heads per strip [head x at rest, visible tail length, fade length].
  const HEADS = [
    [
      [258.5, 44.5, 1],
      [496.5, 128, 26],
    ],
    [
      [258.5, 44.5, 1],
      [496.5, 112, 24],
    ],
    [
      [298.5, 84.5, 1],
      [536.5, 124, 30],
    ],
    [[381.5, 118, 20]],
  ];
  const X0 = 214;
  const X1 = 562;
  const SPAN = X1 - X0;

  function drawTraces(ctx, k, shift, pass) {
    ctx.setTransform(k, 0, 0, k, -X0 * k, -176 * k);
    ctx.clearRect(X0, 176, SPAN, 176);
    ctx.lineJoin = "round";
    HEADS.forEach((heads, s) => {
      heads.forEach(([h0, len, fade]) => {
        const head = X0 + ((((h0 - X0 + shift) % SPAN) + SPAN) % SPAN);
        for (let x = Math.ceil((head - len) * 2) / 2; x < head; x += 0.5) {
          const xs = x >= X1 ? x - SPAN : x;
          if (xs < X0 || xs > X1 - 1) continue;
          const age = x - (head - len);
          const a = Math.min(1, age / fade);
          ctx.strokeStyle = `rgba(226,229,236,${a.toFixed(3)})`;
          ctx.fillStyle = ctx.strokeStyle;
          if (s < 2) {
            const off = s === 0 ? 236.9 : 241.6;
            const amp = s === 0 ? 1 : 0.72;
            const base = BASE[s];
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(xs, base - ecg(xs, off, amp));
            ctx.lineTo(xs + 0.5, base - ecg(xs + 0.5, off, amp));
            ctx.stroke();
          } else if (s === 2) {
            const xi = Math.floor(xs);
            ctx.fillRect(xs, BASE[2] - 0.6, 0.5, 1.2);
            const m5 = (xi - X0) % 5;
            if ((m5 === 0 || m5 === 3) && x === Math.floor(x)) {
              const e = Math.max(
                2.5,
                burstEnv(xi) * (0.62 + 0.42 * rnd(xi + pass * 7.1)),
              );
              ctx.fillStyle = `rgba(222,224,228,${a.toFixed(3)})`;
              ctx.fillRect(xi, BASE[2] - e, 1.3, e * 2);
            }
          } else {
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(xs, pulse(xs));
            ctx.lineTo(xs + 0.5, pulse(xs + 0.5));
            ctx.stroke();
          }
        }
      });
    });
  }

  L.refScreen.define("medical", {
    w: 565,
    h: 353,
    // Data bay: where sub-systems and other functions open (reference px).
    bay: [214, 178, 348, 127],
    bayColors: { frame: "#3465ff", bar: "#5598fd", title: "#cdddfe", text: "#cdddfe" },
    title: "Sickbay / Patient biomedical scan 10-524876",
    bg: "#000",
    palette: {
      "--orange": C.light,
      "--peach": C.pale,
      "--lilac": C.med,
      "--blue": C.deep,
      "--tan": C.tan,
      "--red": C.red,
      "--gold": C.tan,
      "--text": C.pale,
      "--accent": C.light,
    },
    draw,
    hits: [
      {
        x: 109,
        y: 3,
        w: 50,
        h: 85,
        label: "SYS DIRECTORY",
        go: "system-monitor",
      },
      { x: 109, y: 90, w: 50, h: 20, label: "AUX DIRECTORY", go: "files" },
      {
        x: 109,
        y: 112,
        w: 50,
        h: 19.5,
        label: "MED DIRECTORY",
        go: "medical/records",
      },
      {
        x: 109,
        y: 134,
        w: 50,
        h: 41,
        label: "COMMUNICATIONS",
        go: "communications",
      },
      {
        x: 109,
        y: 178,
        w: 50,
        h: 85,
        label: "STELLAR CART",
        go: "astrometrics",
      },
      { x: 109, y: 265, w: 50, h: 19.5, label: "MISSION OPS", go: "stations" },
      { x: 109, y: 287, w: 50, h: 63, label: "DATABASE", go: "database" },
      {
        x: 3,
        y: 90,
        w: 50,
        h: 20,
        r: 10,
        label: "05-097117 BIOBED TELEMETRY",
        go: "medical/biobed",
      },
      {
        x: 55,
        y: 90,
        w: 50,
        h: 20,
        label: "03-587842 RETRIEVE PATIENT VITALS",
        a: "patient-vitals",
      },
      {
        x: 3,
        y: 112,
        w: 50,
        h: 19.5,
        r: 10,
        label: "03-589885 EMH MATRIX",
        go: "medical/emh",
      },
      {
        x: 55,
        y: 112,
        w: 50,
        h: 19.5,
        label: "23-545428 MEDICAL RECORDS",
        go: "medical/records",
      },
      {
        x: 3,
        y: 134,
        w: 50,
        h: 19.5,
        r: 10,
        label: "14-478852 EMH MATRIX DIAGNOSTIC",
        a: "emh-diagnostic",
      },
      {
        x: 55,
        y: 134,
        w: 50,
        h: 19.5,
        label: "03-547741 CREW MANIFEST",
        go: "crew",
      },
      {
        x: 3,
        y: 156,
        w: 50,
        h: 19.5,
        r: 10,
        label: "23-881468 MOLECULAR ANALYSIS",
        go: "molecular",
      },
      {
        x: 55,
        y: 156,
        w: 50,
        h: 19.5,
        label: "05-235698 RESCAN PATIENT",
        a: "medical-rescan",
      },
      { x: 3, y: 243, w: 50, h: 20, r: 10, label: "LCARS", go: "home" },
      {
        x: 55,
        y: 243,
        w: 50,
        h: 20,
        r: 10,
        label: "MODE SEL: BIOBED",
        go: "medical/biobed",
      },
      {
        x: 3,
        y: 265,
        w: 50,
        h: 19.5,
        r: 10,
        label: "LOCK: ACCESS TERMINAL",
        go: "access-terminal",
      },
      {
        x: 55,
        y: 265,
        w: 50,
        h: 19.5,
        r: 10,
        label: "SYS INFO",
        go: "settings",
      },
      {
        x: 3,
        y: 287,
        w: 50,
        h: 19.5,
        r: 10,
        label: "SYS TIME",
        go: "chronometer",
      },
      {
        x: 55,
        y: 287,
        w: 50,
        h: 19.5,
        r: 10,
        label: "SETTINGS",
        go: "settings",
      },
      {
        x: 3,
        y: 309,
        w: 50,
        h: 19.5,
        r: 10,
        label: "DEACTIVATE EMH",
        a: "medical-deactivate",
      },
      {
        x: 55,
        y: 309,
        w: 50,
        h: 19.5,
        r: 10,
        label: "ONLINE: EMH MATRIX",
        go: "medical/emh",
      },
      { x: 512, y: 25, w: 50, h: 19, r: 9.5, label: "STANDBY", a: "suspend" },
      {
        x: 460,
        y: 47,
        w: 50,
        h: 19,
        r: 9.5,
        label: "51-2047 PATIENT VITALS",
        a: "patient-vitals",
      },
      {
        x: 512,
        y: 69,
        w: 50,
        h: 19,
        r: 9.5,
        label: "88-4568 BIOBED",
        go: "medical/biobed",
      },
      {
        x: 214,
        y: 178,
        w: 348,
        h: 127,
        label: "REALTIME VITAL SCAN DISPLAY: BIOBED",
        go: "medical/biobed",
      },
      {
        x: 455,
        y: 312,
        w: 108,
        h: 37,
        label: "LCARS 47 SYSTEM",
        go: "settings",
      },
    ],
    mount: (api, S) => {
      const box = api.stage.firstElementChild;
      const cv = document.createElement("canvas");
      const K = 4;
      cv.width = SPAN * K;
      cv.height = 176 * K;
      cv.setAttribute("aria-hidden", "true");
      cv.style.cssText = `position:absolute;left:${X0}px;top:176px;width:${SPAN}px;height:176px;pointer-events:none`;
      box.insertBefore(cv, box.querySelector(".rs-hit"));
      const ctx = cv.getContext("2d");
      const reduce = window.matchMedia?.(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const t0 = performance.now();
      const HOLD = 1600; // display settles on the acquired scan before sweeping
      const V = 34; // px per second
      let last = -1;
      api.frame((t) => {
        const run = reduce ? 0 : Math.max(0, t - t0 - HOLD) / 1000;
        const shift = Math.round(run * V * 2) / 2;
        if (shift === last) return;
        last = shift;
        drawTraces(ctx, K, shift, Math.floor((shift + 40) / SPAN));
      });
      // Number grids ticker: digits roll, lengths and alignment stay fixed.
      const cells = api.$$("text[id^='mtr'],text[id^='mtl']");
      api.every(260, () => {
        if (performance.now() - t0 < HOLD) return;
        for (let n = 0; n < 3; n++) {
          const el = cells[(Math.random() * cells.length) | 0];
          const s = el.textContent;
          const i = (Math.random() * s.length) | 0;
          el.textContent =
            s.slice(0, i) + ((Math.random() * 10) | 0) + s.slice(i + 1);
        }
      });
      const scan = api.$("#mscan");
      api.every(1400, () => {
        if (performance.now() - t0 < HOLD) return;
        scan.textContent = String(
          54787304 + ((Math.random() * 900) | 0),
        ).padStart(8, "0");
      });
      // Segment bar shimmer: one cell briefly flashes pale, as in LCARS activity lights.
      const segs = api.$$("rect[id^='mseg']");
      api.every(900, () => {
        if (performance.now() - t0 < HOLD) return;
        const el = segs[(Math.random() * segs.length) | 0];
        const f = el.getAttribute("fill");
        el.setAttribute("fill", C.pale);
        setTimeout(() => el.setAttribute("fill", f), 220);
      });
      const mode = api.$("#mmode");
      mode.setAttribute("fill", S.emh ? C.tan : C.sub);
    },
  });
  L.on("medical-deactivate", () => {
    if (!L.state.emh) {
      L.notify("EMH matrix already in standby. Opening EMH controls.", "MED");
      L.go("medical/emh");
      return;
    }
    if (!L.guard(3)) return;
    L.state.emh = false;
    L.notify("EMH deactivated.", "MED");
    L.render();
  });
  L.on("medical-rescan", () => {
    L.sequence(
      "PATIENT BIOMEDICAL RESCAN",
      [
        { label: "Align biobed sensor cluster to patient 10-524876" },
        {
          label: "Select scan profile",
          options: ["Full biomedical", "Cardiac / respiratory", "Neural"],
        },
      ],
      () => {
        L.notify(
          "Biomedical scan 10-524876 complete. Simulated readings nominal.",
          "MED",
        );
        L.render();
      },
      2,
    );
  });
})();
