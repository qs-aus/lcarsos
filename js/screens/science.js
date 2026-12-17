(() => {
  // SCIENCE II / LONG RANGE SENSOR SCAN 3882, rebuilt from docs/reference/science.png
  // in the reference's own 550x360 pixel space.
  const C = {
    peach: "#d8a66b",
    gold: "#f0c414",
    cream: "#ede6c6",
    blue: "#a8c0e0",
    sky: "#a8bcd6",
    lilac: "#d8d8ec",
    tan: "#dcbc82",
    dig: "#cfd2e2",
    bdig: "#b4c4da",
    cdig: "#ece6cf",
    ink: "#1a1206",
    curve: "#b8a27e",
    band: "#6a3862",
    edge: "#c48cb4",
    bar: "#b496d8",
    grid: "#16163e",
  };
  const CAP = 0.859; // Antonio cap height / em
  const T = (x, y, s, h, fill, w, anchor = "start", extra = "") =>
    `<text x="${x}" y="${y}" font-size="${(h / CAP).toFixed(2)}" fill="${fill}"${w ? ` textLength="${w}" lengthAdjust="spacingAndGlyphs"` : ""}${anchor !== "start" ? ` text-anchor="${anchor}"` : ""}${extra}>${s}</text>`;
  const R = (x, y, w, h, fill, extra = "") =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
  // half pill: flat left edge, round right
  const capR = (x, y, w, h, fill) => {
    const r = h / 2;
    return `<path d="M${x},${y}H${x + w - r}A${r},${r} 0 0 1 ${x + w - r},${y + h}H${x}Z" fill="${fill}"/>`;
  };
  const capL = (x, y, w, h, fill) => {
    const r = h / 2;
    return `<path d="M${x + w},${y}H${x + r}A${r},${r} 0 0 0 ${x + r},${y + h}H${x + w}Z" fill="${fill}"/>`;
  };
  // Catmull-Rom spline through points -> cubic bezier path
  const spline = (p) => {
    let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i],
        b = p[i],
        c = p[i + 1],
        e = p[i + 2] || c;
      d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)},${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)},${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`;
    }
    return d;
  };
  const UP = [
    [158, 187],
    [170, 192.5],
    [180, 190.5],
    [190, 182.5],
    [198, 181],
    [206, 184.5],
    [215, 195],
    [225, 200.5],
    [233, 195.5],
    [242, 182],
    [250, 171],
    [256, 170.5],
    [263, 175.5],
    [272, 185.5],
    [280, 191],
    [286, 192.5],
    [293, 190],
    [301, 182],
    [310, 170],
    [318, 163],
    [326, 160],
  ];
  const LO = [
    [158, 212],
    [165, 222.5],
    [171, 227],
    [178, 229],
    [184, 229],
    [190, 225],
    [196, 222.5],
    [203, 222.5],
    [210, 224],
    [216, 227.5],
    [221, 234],
    [226, 239],
    [230, 241],
    [235, 239],
    [240, 232.5],
    [245, 224],
    [251, 211],
    [256, 210],
    [264, 214],
    [270, 220],
    [276, 227.5],
    [282.5, 234],
    [290, 234],
    [295, 231],
    [300, 226],
    [305, 217.5],
    [310, 210],
    [317.5, 202.5],
    [325, 199],
  ];
  const BU = [
    [158, 197],
    [175, 199],
    [190, 194],
    [200, 193.5],
    [210, 197],
    [220, 208],
    [230, 211],
    [240, 199],
    [248, 185],
    [256, 183],
    [263, 188],
    [270, 196],
    [278, 203],
    [285, 206],
    [292, 204],
    [300, 195],
    [305, 188],
    [312, 179],
    [320, 172.5],
    [327, 170],
  ];
  const BL = [
    [158, 207],
    [175, 210],
    [190, 205],
    [200, 203],
    [210, 208],
    [220, 216],
    [230, 218],
    [240, 210],
    [248, 200],
    [256, 197],
    [263, 199],
    [270, 205],
    [280, 211],
    [290, 212],
    [298, 209],
    [305, 202],
    [312, 193],
    [320, 186],
    [327, 184],
  ];
  const BARS = [
    [164.4, 190, 222],
    [172.5, 197, 236],
    [182, 179, 233],
    [189.8, 187, 228],
    [204.4, 181, 226],
    [213.8, 188, 220],
    [227.5, 197, 237],
    [235.6, 190, 225],
    [243.8, 176, 212],
    [251.9, 175, 212],
    [261, 187, 225],
    [268, 178, 212],
    [275, 191, 228],
    [283.8, 192, 236],
    [298.8, 188, 230],
    [309.4, 166, 218],
  ];
  const TAGS = [
    [161, 201],
    [169, 204],
    [184, 202],
    [203, 187],
    [218, 207],
    [226, 214],
    [242, 199],
    [249, 200],
    [260, 199],
    [268, 201],
    [282, 204],
    [296, 202],
    [308, 184],
  ];
  const drift = (pts, t, amp) =>
    pts.map(([x, y]) => [
      x,
      y + amp * (Math.sin(t + x / 23) - Math.sin(x / 23)),
    ]);
  const band = (t) => {
    const u = drift(BU, t, 2.2),
      l = drift(BL, t * 1.1, 2.2).reverse();
    return `${spline(u)}L${l[0][0]},${l[0][1].toFixed(1)}${spline(l).slice(spline(l).indexOf("C"))}Z`;
  };

  // Left number column: [y, cap, n1, c1, n2, c2, box, label]
  const LEFT = [
    [106, "gold", "703", C.tan, "678", C.tan, "lilac", "JI 40X"],
    [121, null, "917", C.tan, "8808", C.tan, null, ""],
    [135, null, "178", C.tan, "36", C.tan, "blue", "PE LAU"],
    [150, "lilac", "337", C.bdig, "970", C.tan, null, ""],
    [165, "lilac", "450", C.bdig, "626", C.bdig, "blue", "86 63H"],
    [179, null, "897", C.tan, "115", C.tan, "gold", "LA CAN"],
    [194, "gold", "686", C.cdig, "513", C.cdig, "cream", "65 MOD"],
    [209, "cream", "", "", "", "", null, ""],
    [223, "gold", "009", C.tan, "16", C.dig, "gold", "65 LEB"],
    [238, "gold", "473", C.tan, "874", C.tan, "blue", "53 COD"],
  ];
  const TABLE = [
    [
      "4278",
      "8848",
      "9858",
      "356 879 357 908",
      "358 684 295 478",
      "673 984 875 345",
      1,
      "45869575",
      1,
      "377 488 457 984",
      "7835",
    ],
    [
      "3487",
      "6767",
      "67468",
      "885 674 357 578",
      "358 684 258 983",
      "357 984 895 458",
      1,
      "47853584",
      2,
      "873 985 985 458",
      "8844",
    ],
    [
      "6083",
      "24578",
      "32548",
      "885 674 967 248",
      "488 268 984 384",
      "873 348 698 248",
      1,
      "958073687",
      2,
      "357 468 358 984",
      "8236",
    ],
    [
      "4296",
      "34789",
      "46575",
      "486 435 679 248",
      "836 893 245 983",
      "387 349 857 983",
      1,
      "48687355",
      2,
      "885 488 358 782",
      "8727",
    ],
    [
      "4284",
      "5478",
      "38489",
      "484 357 898 675",
      "487 357 784 984",
      "485 762 158 574",
      1,
      "35897568",
      2,
      "385 754 345 783",
      "8833",
    ],
  ];
  const RNUM = [
    "2840",
    "1957",
    "3305",
    "8812",
    "4471",
    "0938",
    "6624",
    "5190",
    "7746",
    "3051",
    "9283",
    "1408",
    "6672",
    "2219",
    "8835",
  ];
  const ink = (x, y, s, w, anchor) =>
    T(x, y, s, 3.9, C.ink, w, anchor, ' class="sc-ink"');
  const lbl = (s) => Math.max(6, s.length * 1.62);

  function draw() {
    let s = `<style>
      #rs-science .sc-ink{stroke:#1a1206;stroke-width:.2px}
      #rs-science.sc-threshold .sc-curve{stroke:#e8604c}
      #rs-science.sc-threshold .sc-band{fill:#7a3040}
      #rs-science.sc-threshold .sc-anl{opacity:.45}
      #rs-science:not(.sc-threshold) .sc-thr{opacity:1}
    </style>`;
    // ---- top ----
    s += R(40, 12.3, 473, 4.6, C.sky);
    s += capL(22, 45.5, 11, 12, C.peach);
    s += `<path d="M40,45H91A7,7 0 0 1 98,52V65H74V61Q74,58 71,58H40Z" fill="${C.peach}"/>`;
    s += ink(76, 62.2, "DE PG", 8);
    s += `<path d="M131,53A22,22 0 0 1 153,31H441V57H340Q336,57 336,61V65H131Z" fill="${C.peach}"/>`;
    s += T(445.5, 56.5, "SCIENCE II", 25, C.gold, 68);
    s += capR(519, 31, 23.5, 26, C.peach);
    // ---- left number column ----
    LEFT.forEach(([y, cap, n1, c1, n2, c2, box, label], i) => {
      if (cap) s += capL(22, y, 11, 12, C[cap]);
      if (n1)
        s += T(
          50,
          y + 12,
          n1,
          12,
          c1,
          n1.length * 5,
          "end",
          ` class="sc-dig" data-l="${i}a"`,
        );
      if (n2)
        s += T(
          72.8,
          y + 12,
          n2,
          12,
          c2,
          n2.length * 5,
          "end",
          ` class="sc-dig" data-l="${i}b"`,
        );
      if (box) {
        s += R(75, y, 23, 12, C[box]);
        s += ink(76.5, y + 9.2, label, 10.5);
      }
    });
    // ---- graph frame column + bar ----
    s += R(131, 106, 26, 19.6, C.cream);
    s += `<path d="M131,126.6H157V141Q157,146 162,146H334V151.4H139A8,8 0 0 1 131,143.4Z" fill="${C.gold}"/>`;
    s += `<path d="M131,160.5A8,8 0 0 1 139,152.5H334V157.5H162Q157,157.5 157,162.5V229.4H131Z" fill="${C.peach}"/>`;
    s += R(131, 176.6, 26, 1, "#3a2410");
    s += R(131, 230.6, 26, 20, C.cream);
    [169, 265, 289].forEach((x) => (s += R(x, 146, 0.9, 11.5, "#2a1c08")));
    s += R(196.3, 146, 0.8, 5.4, "#2a1c08");
    s += ink(156, 124.6, "12655 6546", 13.5, "end");
    s += ink(156, 131.2, "35455", 9, "end");
    s += ink(156, 176, "11455", 9, "end");
    s += ink(156, 228.4, "27 0950", 10.5, "end");
    s += ink(156, 234.6, "06 1950", 10.5, "end");
    s += ink(186.5, 150.8, "NE 383", 9);
    s += ink(198, 150.8, "METRY", 8);
    s += ink(266.5, 150.8, "RANGE", 7);
    s += ink(290.5, 150.8, "HIGH SELECT", 13);
    s += ink(186.5, 156.6, "SHT 383 STAR LIN", 24);
    s += ink(266.5, 156.6, "SHIPMENT", 10);
    s += ink(290.5, 156.6, "SECTOR SELECT", 14);
    // ---- title + table ----
    s += T(241, 114, "LONG RANGE SENSOR SCAN 3882", 9, C.gold, 93.5);
    TABLE.forEach((r, i) => {
      const y = 123.6 + i * 5,
        t = (x, v, c, w, a = "end") =>
          T(x, y, v, 4.6, c, w, a, ` class="sc-dig sc-tb"`);
      s += t(174.6, r[0], "#d2bc82", 5.6);
      s += t(185.6, r[1], "#d2bc82", r[1].length * 1.6 + 1);
      s += t(195.6, r[2], "#d2bc82", r[2].length * 1.6 + 0.4);
      s += t(217.6, r[3], "#c4c8d8", 19.5);
      s += t(241.6, r[4], "#c4c8d8", 19.5);
      s += t(263.6, r[5], "#c4c8d8", 19.5);
      s += R(267, y - 3.3, 2.2, 2.4, "#e8e8f0");
      s += t(287.6, r[7], "#d2bc82", r[7].length * 1.95);
      s += R(292, y - 3.3, 2.2, 2.4, "#e8e8f0");
      if (r[8] > 1) s += R(296, y - 3.3, 2.2, 2.4, "#e8e8f0");
      s += t(319.6, r[9], "#c4c8d8", 19.5);
      s += R(324, y - 3.3, 2.2, 2.4, "#e8e8f0");
      s += t(333.8, r[10], "#e0dccb", 5.6);
    });
    // ---- graph ----
    [171, 178.5, 184.5, 196, 203, 217.5, 227, 234.5].forEach(
      (y) => (s += R(160, y - 0.5, 167, 1, C.grid)),
    );
    [173.5, 204, 236, 266, 299].forEach(
      (x) => (s += R(x - 0.5, 160, 1, 85, C.grid)),
    );
    s += `<path class="sc-band" d="${band(0)}" fill="${C.band}" opacity=".95"/>`;
    s += `<path class="sc-bu sc-edge" d="${spline(BU)}" fill="none" stroke="${C.edge}" stroke-width="1"/>`;
    s += `<path class="sc-bl sc-edge" d="${spline(BL)}" fill="none" stroke="${C.edge}" stroke-width="1"/>`;
    s += `<path class="sc-curve sc-up" d="${spline(UP)}" fill="none" stroke="${C.curve}" stroke-width="1.2"/>`;
    s += `<path class="sc-curve sc-lo" d="${spline(LO)}" fill="none" stroke="${C.curve}" stroke-width="1.2"/>`;
    BARS.forEach(
      ([x, a, b], i) =>
        (s += `<rect class="sc-vb" data-i="${i}" x="${x - 1}" y="${a}" width="2" height="${b - a}" rx="1" fill="${C.bar}"/>`),
    );
    TAGS.forEach(
      ([x, y]) => (s += R(x, y, 5, 2.4, "#9cc0e8", ' class="sc-tag"')),
    );
    s += `<rect class="sc-cursor" x="160" y="160" width="1" height="85" fill="#8c8cf0" opacity="0"/>`;
    s += R(327, 171, 6.5, 70, "#1e1f4b");
    RNUM.forEach(
      (v, i) =>
        (s += T(
          333,
          175 + i * 4.6,
          v,
          2.8,
          "#c8cce0",
          5.5,
          "end",
          ` class="sc-dig sc-rn"`,
        )),
    );
    [
      [165, 248.6, "08797"],
      [196, 248.6, "13727"],
      [228, 248.6, "08797"],
      [260, 248.6, "06797"],
      [290.5, 240.4, "07797"],
    ].forEach(([x, y, v]) => (s += T(x, y, v, 3.2, "#b6bac6", 8)));
    s += T(
      273.8,
      251.6,
      "DATA ANALYSIS MODE",
      9.6,
      C.gold,
      60.5,
      "start",
      ' class="sc-mode"',
    );
    // ---- right top panel ----
    s += `<path d="M366,117A11,11 0 0 1 377,106H512V115.4H418.6V117.6H405V115.4H386Q381,115.4 381,120.4V120.6H366Z" fill="${C.gold}"/>`;
    s += ink(406.2, 116.6, "LCARS", 11);
    s += capR(516, 105, 7.6, 9.6, "#e8c050");
    const ROWS = [
      [
        124,
        "gold",
        "HI FIE",
        [],
        "lilac",
        null,
        ["lilac", "LIBRARY ALPHA"],
        ["gold", "HI KUL"],
      ],
      [
        136,
        "cream",
        "JL MAT",
        [["412", 404.6, C.tan]],
        "gold",
        "gold",
        ["gold", "LIBRARY BETA"],
        ["gold", "NA OAA"],
      ],
      [
        148,
        "cream",
        "HO MIL",
        [["215", 404.6, C.cdig]],
        "cream",
        null,
        ["gold", "LIBRARY GAMMA"],
        ["lilac", "HO CSA"],
      ],
      [
        160,
        "gold",
        "EX DNE",
        [
          ["56", 392.6, C.dig],
          ["67", 404.4, C.dig],
        ],
        null,
        "gold",
        null,
        ["cream", "EX DAA"],
      ],
      [
        196,
        "gold",
        "CL KUL",
        [
          ["21", 392, "#d8cfbe"],
          ["7", 404.6, "#d8cfbe"],
        ],
        null,
        "cream",
        ["cream", "SYSTEMS CONFIG"],
        ["cream", "ST CRA"],
      ],
      [
        208,
        "cream",
        "GA PER",
        [["101", 404.6, "#dcc480"]],
        null,
        "#e0b060",
        ["gold", "TRICORDER DUMP"],
        ["cream", "CA CRA"],
      ],
      [220, null, "", [["301", 404.6, C.cdig]], "blue", "#e0b060", null, null],
      [
        232,
        null,
        "",
        [["390", 404.6, C.bdig]],
        "blue",
        null,
        ["blue", "IMAGE RECORD"],
        ["blue", "GA LIB"],
      ],
    ];
    ROWS.forEach(([y, lb, lt, nums, sq, thin, pill, rb], i) => {
      if (lb) {
        s += R(366, y, 15, 9, C[lb]);
        s += ink(367.6, y + 7, lt, lbl(lt) * 0.95);
      }
      nums.forEach(
        ([v, x, c], j) =>
          (s += T(
            x,
            y + 9,
            v,
            9,
            c,
            v.length * 3.9,
            "end",
            ` class="sc-dig" data-r="${i}${j}"`,
          )),
      );
      if (sq) s += R(405, y, 8.5, 9, C[sq]);
      if (thin) s += R(415, y, 3.5, 9, C[thin] || thin);
      if (pill) {
        s += R(420, y, 67.5, 9, C[pill[0]], ` class="sc-pill"`);
        s += ink(421.8, y + 7, pill[1], pill[1].length * 1.66);
      }
      if (rb) {
        s += R(490, y, 22, 9, C[rb[0]]);
        s += ink(491.2, y + 7, rb[1], 9.2);
      }
    });
    s += `<path d="M366,232H381V238.4Q381,243.4 386,243.4H512V253.2H378A12,12 0 0 1 366,241.2Z" fill="${C.cream}"/>`;
    s += capR(516, 244, 7.6, 9.4, C.cream);
    // ---- bottom left ----
    s += `<path d="M32,320V349H18A11,11 0 0 1 7,338V329A9,9 0 0 1 16,320Z" fill="${C.blue}"/>`;
    s += `<path d="M40,320H98V327A23,22 0 0 1 75,349H40Z" fill="${C.blue}"/>`;
    s += ink(42, 327, "NON-DECEPTION", 25);
    s += `<path d="M74,304H98V316H69Q73,312 74,304Z" fill="${C.gold}"/>`;
    s += ink(76, 311, "INTRASHIP", 14);
    s += `<path class="sc-anl" d="M131,304H335Q336,314 340,316.5H131Z" fill="${C.cream}"/>`;
    s += ink(132.4, 311, "DATA ANALYSIS", 21);
    s += `<path class="sc-thr" d="M131,320H351V349H160A29,27 0 0 1 131,322Z" fill="${C.gold}"/>`;
    s += ink(132.4, 327, "THRESHOLD MODE", 24);
    // ---- bottom right ----
    const BR = [
      [
        320,
        "lilac",
        ["451", C.dig],
        ["1", C.dig],
        ["97275260030", C.dig],
        ["lilac", "DEVICE INPUT"],
        ["blue", "ST DEX"],
        "blue",
      ],
      [
        330,
        "gold",
        ["970", "#d8bc70"],
        ["7", "#d8bc70"],
        ["502258958", "#d8bc70"],
        ["gold", "LIBRARY 6"],
        ["gold", "ST NET"],
        null,
      ],
      [
        341,
        null,
        ["098", "#d8b868"],
        ["5", "#d8c89a"],
        ["382589177537", C.dig],
        null,
        ["lilac", "ST DEX"],
        "lilac",
      ],
    ];
    BR.forEach(([y, sq, a, b, big, p1, p2, cap], i) => {
      if (sq) s += R(355, y, 4.5, 8.5, C[sq]);
      s += T(370.6, y + 8.5, a[0], 8.5, a[1], 10, "end", ` class="sc-dig"`);
      s += T(377, y + 8.5, b[0], 8.5, b[1], 3, "end", ` class="sc-dig"`);
      s += T(
        416.6,
        y + 8.5,
        big[0],
        8.5,
        big[1],
        big[0].length * 3.08,
        "end",
        ` class="sc-dig" data-b="${i}"`,
      );
      if (p1) {
        s += R(420, y, 35.5, 8.5, C[p1[0]]);
        s += ink(453.6, y + 6.5, p1[1], p1[1].length * 1.6, "end");
      }
      if (p2) {
        s += R(457, y, 55, 8.5, C[p2[0]]);
        s += ink(510.4, y + 6.5, p2[1], 9, "end");
      }
      if (cap) s += capR(517, y, 6.5, 8.5, C[cap]);
    });
    return s;
  }

  let mode = "analysis";
  L.refScreen.define("science", {
    w: 550,
    h: 360,
    // Data bay: where sub-systems and other functions open (reference px).
    bay: [131, 100, 212, 156],
    bayColors: { frame: "#d8a66b", bar: "#a8c0e0", title: "#f0c414", text: "#ede6c6" },
    title: "Science II / Long range sensor scan 3882",
    bg: "#000",
    palette: {
      "--orange": "#d8a66b",
      "--peach": "#e2c283",
      "--lilac": "#d8d8ec",
      "--blue": "#a8c0e0",
      "--tan": "#ede6c6",
      "--red": "#c8505a",
      "--gold": "#f0c414",
      "--text": "#ede6c6",
      "--accent": "#f0c414",
    },
    draw,
    hits: [
      {
        x: 131,
        y: 31,
        w: 310,
        h: 34,
        r: 0,
        label: "VISUAL SENSORS / VIEWSCREEN",
        go: "science/viewscreen",
      },
      {
        x: 441,
        y: 31,
        w: 101,
        h: 26,
        r: 13,
        label: "SCIENCE II",
        go: "science/main",
      },
      {
        x: 22,
        y: 45,
        w: 76,
        h: 20,
        r: 6,
        label: "DE PG / DATABASE ARCHIVE",
        go: "database/archive",
      },
      ...LEFT.filter((r) => r[6]).map((r) => ({
        x: 22,
        y: r[0],
        w: 76,
        h: 12,
        r: 6,
        label: `${r[7]} READOUT`,
        a: "science-readout",
        data: { row: LEFT.indexOf(r) },
      })),
      {
        x: 131,
        y: 106,
        w: 26,
        h: 46,
        r: 0,
        label: "SPECTRAL ANALYSIS",
        a: "science-analyse",
      },
      {
        x: 131,
        y: 152,
        w: 26,
        h: 99,
        r: 0,
        label: "SENSOR CONTACTS",
        go: "long-range-scan/contacts",
      },
      {
        x: 239,
        y: 103,
        w: 97,
        h: 13,
        r: 0,
        label: "LONG RANGE SENSOR SCAN 3882",
        go: "long-range-scan/sweep",
      },
      {
        x: 166,
        y: 117,
        w: 170,
        h: 28,
        r: 0,
        label: "INITIATE SENSOR SWEEP",
        a: "sensor-scan",
      },
      {
        x: 157,
        y: 146,
        w: 177,
        h: 12,
        r: 0,
        label: "SENSOR ANALYSIS RECORDS",
        go: "long-range-scan/analysis",
      },
      {
        x: 160,
        y: 159,
        w: 166,
        h: 81,
        r: 0,
        label: "SPECTRAL ANALYSIS GRAPH",
        go: "science/spectral",
      },
      {
        x: 326,
        y: 170,
        w: 10,
        h: 71,
        r: 0,
        label: "CALIBRATE SENSORS",
        a: "sensor-calibrate",
      },
      {
        x: 272,
        y: 241,
        w: 64,
        h: 12,
        r: 0,
        label: "TOGGLE DATA ANALYSIS MODE",
        a: "science-mode",
      },
      {
        x: 366,
        y: 106,
        w: 158,
        h: 15,
        r: 6,
        label: "LCARS LIBRARY INDEX",
        go: "database/index",
      },
      {
        x: 420,
        y: 124,
        w: 92,
        h: 9,
        r: 0,
        label: "LIBRARY ALPHA",
        go: "database/index",
      },
      {
        x: 420,
        y: 136,
        w: 92,
        h: 9,
        r: 0,
        label: "LIBRARY BETA",
        go: "database/stapi",
      },
      {
        x: 420,
        y: 148,
        w: 92,
        h: 9,
        r: 0,
        label: "LIBRARY GAMMA",
        go: "database/notes",
      },
      {
        x: 420,
        y: 196,
        w: 92,
        h: 9,
        r: 0,
        label: "SYSTEMS CONFIG",
        go: "science/viewscreen",
      },
      {
        x: 420,
        y: 208,
        w: 92,
        h: 9,
        r: 0,
        label: "TRICORDER DUMP",
        go: "science/survey",
      },
      {
        x: 420,
        y: 232,
        w: 92,
        h: 9,
        r: 0,
        label: "IMAGE RECORD",
        a: "visual-capture",
      },
      {
        x: 366,
        y: 243,
        w: 158,
        h: 11,
        r: 5,
        label: "MOLECULAR ANALYSIS",
        go: "molecular/model",
      },
      {
        x: 69,
        y: 304,
        w: 29,
        h: 12,
        r: 0,
        label: "INTRASHIP / SENSOR CONTACTS",
        go: "long-range-scan/contacts",
      },
      {
        x: 7,
        y: 320,
        w: 91,
        h: 29,
        r: 10,
        label: "NON-DECEPTION DEEP SCAN",
        a: "science-deep-scan",
      },
      {
        x: 131,
        y: 304,
        w: 208,
        h: 12,
        r: 0,
        label: "DATA ANALYSIS MODE",
        a: "science-mode",
        data: { mode: "analysis" },
      },
      {
        x: 131,
        y: 320,
        w: 220,
        h: 29,
        r: 12,
        label: "THRESHOLD MODE",
        a: "science-mode",
        data: { mode: "threshold" },
      },
      {
        x: 420,
        y: 320,
        w: 36,
        h: 9,
        r: 0,
        label: "DEVICE INPUT / MOLECULAR MODEL",
        go: "molecular/model",
      },
      {
        x: 420,
        y: 330,
        w: 36,
        h: 9,
        r: 0,
        label: "LIBRARY 6 / IMPORT EXPORT",
        go: "database/archive",
      },
      {
        x: 457,
        y: 320,
        w: 67,
        h: 9,
        r: 0,
        label: "ST DEX / COMPOSITION",
        go: "molecular/composition",
      },
      {
        x: 457,
        y: 330,
        w: 55,
        h: 9,
        r: 0,
        label: "ST NET / SPECTROSCOPIC ANALYSIS",
        go: "molecular/analysis",
      },
      {
        x: 457,
        y: 341,
        w: 67,
        h: 9,
        r: 0,
        label: "ST DEX / FIELD SURVEY",
        go: "science/survey",
      },
    ],
    mount(api) {
      const root = api.stage,
        $$ = api.$$;
      root.classList.toggle("sc-threshold", mode === "threshold");
      const bandEl = api.$(".sc-band"),
        bu = api.$(".sc-bu"),
        bl = api.$(".sc-bl"),
        up = api.$(".sc-up"),
        lo = api.$(".sc-lo"),
        cur = api.$(".sc-cursor"),
        bars = $$(".sc-vb"),
        modeText = api.$(".sc-mode");
      modeText.textContent =
        mode === "threshold" ? "THRESHOLD MODE" : "DATA ANALYSIS MODE";
      if (mode === "threshold") modeText.setAttribute("textLength", "44");
      let t0 = null;
      api.frame((now) => {
        if (t0 === null) t0 = now;
        const t = (now - t0) / 1000,
          w = t * 0.35;
        bandEl.setAttribute("d", band(w));
        bu.setAttribute("d", spline(drift(BU, w, 2.2)));
        bl.setAttribute("d", spline(drift(BL, w * 1.1, 2.2)));
        up.setAttribute("d", spline(drift(UP, w * 0.8, 1.6)));
        lo.setAttribute("d", spline(drift(LO, w * 0.9, 1.6)));
        bars.forEach((b, i) => {
          const [, a, z] = BARS[i],
            k = 1.5 * (Math.sin(w * 1.3 + i) - Math.sin(i));
          b.setAttribute("y", (a - k).toFixed(1));
          b.setAttribute("height", (z - a + 2 * k).toFixed(1));
        });
        // scan cursor: sweeps left->right every 6 s after a short delay
        const p = ((t - 2) % 6) / 6;
        if (t > 2) {
          cur.setAttribute("x", (160 + p * 166).toFixed(1));
          cur.setAttribute(
            "opacity",
            (0.55 * Math.sin(Math.PI * p)).toFixed(2),
          );
        }
      });
      const rnd = (n) =>
        Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join(
          "",
        );
      const tick = (el) => {
        const v = el.textContent;
        el.textContent = v.replace(/\d/g, () => Math.floor(Math.random() * 10));
      };
      let ticks = 0;
      api.every(1400, () => {
        ticks++;
        if (ticks < 2) return; // hold the reference state briefly after mount
        $$("[data-l]").forEach((el) => Math.random() < 0.3 && tick(el));
        $$(".sc-tb").forEach((el) => Math.random() < 0.15 && tick(el));
        $$("[data-r],[data-b]").forEach(
          (el) => Math.random() < 0.35 && tick(el),
        );
      });
      api.every(450, () => {
        const rn = $$(".sc-rn");
        if (ticks < 2) return;
        for (let i = rn.length - 1; i > 0; i--)
          rn[i].textContent = rn[i - 1].textContent;
        rn[0].textContent = rnd(4);
      });
    },
  });

  L.on("science-mode", (b) => {
    const want =
      b?.dataset?.mode || (mode === "analysis" ? "threshold" : "analysis");
    if (want === "threshold" && mode !== "threshold" && !L.guard(2)) return;
    mode = want;
    const st = L.$("#rs-science");
    if (st) {
      st.classList.toggle("sc-threshold", mode === "threshold");
      const m = st.querySelector(".sc-mode");
      m.textContent =
        mode === "threshold" ? "THRESHOLD MODE" : "DATA ANALYSIS MODE";
      m.setAttribute("textLength", mode === "threshold" ? "44" : "60.5");
    }
    L.notify(
      mode === "threshold"
        ? "Threshold mode engaged. Sensor envelope limits highlighted."
        : "Data analysis mode engaged.",
      "SCI",
    );
  });
  L.on("science-readout", (b) => {
    const r = LEFT[Number(b.dataset.row)];
    const st = L.$("#rs-science");
    const a =
        st?.querySelector(`[data-l="${b.dataset.row}a"]`)?.textContent || r[2],
      z =
        st?.querySelector(`[data-l="${b.dataset.row}b"]`)?.textContent || r[4];
    L.notify(`${r[7]} sensor channel: ${a} / ${z}.`, "SCI");
  });
  L.on("science-analyse", () => {
    if (!L.guard(2)) return;
    const text = `Long range sensor scan 3882 / Hydrogen alpha: simulated peak at 656.28 nm; amplitude 0.84; confidence 98.7%.`;
    L.note("Spectral analysis", text, "scan", 2);
    L.notify("Spectral analysis saved to sensor archive.", "SCI");
  });
  L.on("science-deep-scan", () =>
    L.sequence(
      "NON-DECEPTION DEEP SCAN",
      [
        {
          label: "Select sensor band for the non-deception sweep",
          options: ["Subspace variance", "Thermal emission", "Hydrogen alpha"],
        },
        { label: "Confirm: active deep scan of sector 001.7 will be logged." },
      ],
      ([band]) => {
        const r = L.scan();
        if (r) {
          r.body += " Non-deception band: " + band + ".";
          L.save("archive", L.state.localRecords);
        }
      },
      2,
    ),
  );
})();
