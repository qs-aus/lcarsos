(() => {
  // Navigation / Helm main console: flight control. Geometry, colours and
  // labels measured from docs/reference/navigation.png (738 x 390).
  const C = {
    cream: "#EEEFA1",
    blue: "#8DB7DD",
    dk: "#6282B1",
    gold: "#EFD121",
    gold2: "#F3CA16",
    cap: "#D6BB1E",
    grey: "#1E1E1E",
    lilac: "#9299CF",
    plilac: "#CECEE6",
    vlilac: "#C0C0E6",
    green: "#D4EFA0",
    green2: "#E1EFA0",
    peach: "#FFD068",
    tan: "#ECE7BF",
    rust: "#DCA872",
    orange: "#FFB810",
    ink: "#000",
  };
  const rect = (x, y, w, h, f, a = "") =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${a}/>`;
  const pill = (x, y, w, h, f, a = "") =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${f}" ${a}/>`;
  // Half pills: rounded on the left (L) or right (R) end only.
  const halfL = (x, y, w, h, f, a = "") => {
    const r = h / 2;
    return `<path d="M${x + w},${y}H${x + r}A${r},${r} 0 0 0 ${x + r},${y + h}H${x + w}Z" fill="${f}" ${a}/>`;
  };
  const halfR = (x, y, w, h, f, a = "") => {
    const r = h / 2;
    return `<path d="M${x},${y}H${x + w - r}A${r},${r} 0 0 1 ${x + w - r},${y + h}H${x}Z" fill="${f}" ${a}/>`;
  };
  const text = (x, y, s, size, fill, anchor = "start", len = 0, a = "") =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}"${len ? ` textLength="${len}" lengthAdjust="spacingAndGlyphs"` : ""} ${a}>${s}</text>`;
  // Tiny pill/cell legends: condensed to the reference's ~2.5px glyph pitch.
  const small = (x, y, s, anchor = "end") =>
    text(x, y, s, 5, C.ink, anchor, s.length * (/[A-Z]/.test(s) ? 2.3 : 2.6));
  const ROWS = [210, 223.7, 237.6, 251.1, 265];
  const RH = 10.6;
  const pad = (n, d) => String(Math.round(Math.abs(n))).padStart(d, "0");
  let impulse = 0,
    mode = 0,
    tick = 451,
    coordTick = 0;
  const MODES = [
    ["CRUISE", C.peach],
    ["SURVEY", C.gold],
    ["DOCKING", C.blue],
  ];
  // Until helm state changes on this screen, show the reference digits
  // (20 / 008 / 72 / 358); after that the readouts go live.
  let live = false,
    baseKey = null;
  const stateKey = (S) =>
    [S.warp, S.heading, S.mark, S.distance, impulse].join();
  const readouts = (S) =>
    live
      ? liveReadouts(S)
      : {
          warp: "20",
          heading: "008",
          mark: "72",
          distance: "358",
          tick: pad(tick, 3),
        };
  const liveReadouts = (S) => ({
    warp: S.warp > 0 ? pad(S.warp * 10, 2) : pad(impulse * 100, 2).slice(-2),
    heading: pad(S.heading, 3),
    mark: pad(S.mark, 2),
    distance: pad(S.distance * 10, 3),
    tick: pad(tick, 3),
  });

  // Cross-shaped dial: blue disc (cx, cy, r) quartered by a striped cross
  // whose arms are centred on (ax, ay), with gold end caps.
  function dial(id, cx, cy, r, ax, ay, hh) {
    const x0 = ax - 5.4,
      x1 = ax + 5.4,
      y0 = ay - hh,
      y1 = ay + hh,
      w = x1 - x0,
      h = y1 - y0,
      L = 30.2;
    return `<g id="${id}">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.blue}"/>
      ${rect(x0 - 1.1, cy - r - 2, w + 2.1, 2 * r + 4, "#000")}
      ${rect(cx - r - 2, y0 - 0.8, 2 * r + 4, h + 1.6, "#000")}
      ${rect(x0, ay - 30.5, w, 9.2, C.cap, 'class="nv-cap"')}
      ${rect(x0 + 3, ay - 28, 3, 4, "#8a7a10")}${rect(x0 + 7, ay - 27.5, 1.5, 4, "#000")}
      ${rect(x0, ay - 21.3, w, 40.9, C.cream)}
      ${rect(x0, ay - 21.3, w, 0.9, "#111", 'class="nv-stripe"')}${rect(x0, ay - 18.6, w, 0.9, "#222", 'class="nv-stripe"')}
      ${rect(x0, ay - 9.8, w, 0.8, "#5a5a3c", 'class="nv-stripe"')}
      ${rect(ax - L, y0, 10, h, C.cap, 'class="nv-cap"')}
      ${rect(ax - L + 4, y0 + 2.2, 4, 1.5, "#000")}
      ${rect(ax - L + 10.8, y0, 2 * L - 21.6, h, C.cream)}
      ${rect(ax + L - 10, y0, 10, h, C.cap, 'class="nv-cap"')}
      ${rect(ax + L - 7, y0 + 7, 4, 1.5, "#000")}
      ${rect(x0, ay + 9.2, w, 0.9, "#333", 'class="nv-stripe"')}${rect(x0, ay + 15.4, w, 0.9, "#333", 'class="nv-stripe"')}
      ${rect(x0, ay + 12.3, w, 0.8, "#5a5a3c", 'class="nv-stripe"')}
      ${rect(x0, ay + 19.6, w, 1, "#111")}
      ${rect(x0, ay + 20.6, w, 9.1, C.cap, 'class="nv-cap"')}
      ${rect(x0 + 2.5, ay + 22, 1.5, 4, "#000")}
    </g>`;
  }

  // Twinkling contacts on the mini-map: [x, y, colour]
  const DOTS = [
    [28.5, 224, C.orange],
    [37, 222, C.rust],
    [53, 223, C.rust],
    [76, 223, C.rust],
    [25, 232.5, C.rust],
    [70, 233.5, C.rust],
    [72, 238, C.rust],
    [67.5, 242, C.orange],
    [29, 246, C.rust],
    [29, 253, C.rust],
    [44.5, 251.5, C.orange],
    [48, 259, C.orange],
    [77, 261, C.rust],
    [35.5, 263.5, C.rust],
    [24, 264.5, C.orange],
    [53, 264.5, C.orange],
    [66.5, 267, C.orange],
    [76, 267.5, C.orange],
  ];

  function draw(S) {
    const R = readouts(S);
    const g = [];
    // ---- top-left dial
    g.push(dial("nv-dial-a", 62.5, 133, 30, 63.3, 133.25, 5));
    // ---- left column
    g.push(
      rect(58, 179, 10.5, 1.5, C.gold2),
      rect(58, 181.5, 10.5, 4.5, C.gold2),
    );
    g.push(
      text(91, 183, "0568 3873", 4.6, "#9EA0D8", "end", 19.5),
      text(91, 188, "1884 2348", 4.6, "#9EA0D8", "end", 17),
    );
    g.push(`<path d="M16,189.2H56.7V198.5H15Z" fill="${C.plilac}"/>`);
    g.push(
      rect(57.9, 189.2, 10.6, 9.3, C.gold),
      rect(69.3, 189.2, 21.2, 9.3, C.blue),
    );
    g.push(rect(95.3, 189.2, 157, 9.3, C.gold, 'id="nv-cache"'));
    g.push(text(250, 197, "CACHE SELECT", 5.8, C.ink, "end", 23));
    // mini-map frame
    g.push(`<path d="M14.5,210H56.5V219H14Z" fill="${C.tan}"/>`);
    g.push(rect(58, 209.5, 10.5, 15, C.gold2));
    g.push(
      rect(58, 214.5, 10.5, 1, "#8a7410"),
      rect(58, 219.5, 10.5, 1, "#8a7410"),
    );
    g.push(
      `<path d="M70,209.5H91V275.6H70V269.5H83V219.5H70Z" fill="${C.dk}"/>`,
      `<path d="M8,269.5H56.5V275.6H7.5Z" fill="${C.dk}"/>`,
    );
    g.push(
      rect(58, 266, 10.5, 10, C.gold2),
      rect(58, 268.5, 10.5, 1, "#8a7410"),
    );
    g.push(
      `<path d="M31.5,224.5H81V238.5H76V229.5H35V234H31.5Z" fill="${C.gold2}"/>`,
    );
    g.push(rect(31, 251.75, 50, 3, C.rust));
    g.push(
      `<circle cx="45" cy="240" r="3" fill="${C.tan}"/>`,
      `<circle cx="39" cy="246" r="3" fill="${C.tan}"/>`,
      rect(61, 236, 4, 11, C.tan),
      rect(49, 246.25, 9.5, 4.25, C.tan),
    );
    g.push(
      `<g id="nv-dots">${DOTS.map(([x, y, f]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${f}"/>`).join("")}</g>`,
    );
    g.push(`<path d="M8,285H90.5V289.5H7.5Z" fill="${C.tan}"/>`);
    // ---- big elbow: NAVIGATIONAL REFERENCE / FLIGHT CONTROL
    g.push(
      `<path d="M163.6,182.3V130.1A30,30 0 0 1 193.6,100.1H387.3V159.1H264.9A12.5,12.5 0 0 0 252.4,171.6V182.3Z" fill="${C.cream}"/>`,
    );
    g.push(text(187, 180, "NAVIGATIONAL REFERENCE", 7.2, C.ink, "start", 61));
    g.push(text(383, 155, "FLIGHT CONTROL", 8.2, C.ink, "end", 38));
    // ---- left readout grid
    const lp = [
      [C.gold2, "276"],
      [C.grey, "238"],
      [C.blue, "485"],
      [C.gold2, "33"],
      [C.blue, "845"],
    ];
    const lh = [C.grey, C.green, C.blue, C.blue, C.gold2];
    const lr = [
      [C.grey, "47"],
      [C.gold2, "4877"],
      [C.blue, "411"],
      [C.gold2, "205"],
      [C.grey, "6011"],
    ];
    const ls = [C.grey, C.green, C.blue, C.blue, C.green];
    const big = [
      ["GC", C.tan, 12],
      ["", "", 0],
      ["947", C.blue, 12.5],
      ["88", C.gold, 10],
      ["83", C.blue, 10],
    ];
    ROWS.forEach((y, i) => {
      g.push(pill(121.9, y, 25.6, RH, lp[i][0]));
      g.push(small(145, y + 8, lp[i][1]));
      g.push(halfL(153, y, 8.25, RH, lh[i]));
      g.push(rect(163, y, 20.5, RH, lr[i][0]));
      g.push(small(181.5, y + 8, lr[i][1]));
      if (big[i][0])
        g.push(
          text(
            198.5,
            y + RH,
            big[i][0],
            11.6,
            big[i][1],
            "end",
            big[i][2],
            `id="nv-big-${i}"`,
          ),
        );
      g.push(rect(200, y, 5, RH, ls[i]));
    });
    g.push(
      `<path d="M208,209.5H252.4V282A7.5,7.5 0 0 1 244.9,289.5H163V280H183V285H208Z" fill="${C.cream}" id="nv-modepanel"/>`,
    );
    g.push(text(210, 218, "LCARS MODE SELECT", 5.8, C.ink, "start", 37));
    // ---- second elbow: NAVIGATION TO CACHE
    g.push(
      `<path d="M263,281.5V203.2A14,14 0 0 1 277,189.2H387.3V198.6H293.4A5,5 0 0 0 288.4,203.6V284H299.4V289.5H271A8,8 0 0 1 263,281.5Z" fill="${C.cream}"/>`,
    );
    g.push(text(383, 197, "NAVIGATION TO CACHE", 5.8, C.ink, "end", 35));
    g.push(rect(302.3, 285, 85, 4.6, C.gold));
    const ms = [C.grey, C.gold2, C.cream, C.gold2, C.grey];
    const mp = [
      [C.grey, "45"],
      [C.gold2, "NORTH"],
      [C.green2, "07"],
      [C.green2, "EAST"],
      [C.gold2, "SH1"],
    ];
    const ma = [[C.gold2, "83"], null, [C.blue, "48"], null, null];
    const mb = [[C.gold2, "372"], null, [C.blue, "430"], null, [C.blue, "580"]];
    ROWS.forEach((y, i) => {
      g.push(rect(293.2, y, 6.2, RH, ms[i]));
      g.push(halfR(302.7, y, 26.4, RH, mp[i][0]));
      g.push(small(305, y + 8, mp[i][1], "start"));
      if (ma[i]) {
        g.push(pill(332, y, 26, RH, ma[i][0]));
        g.push(small(355.5, y + 8, ma[i][1]));
      }
      if (mb[i]) {
        g.push(pill(361.6, y, 26, RH, mb[i][0]));
        g.push(small(385, y + 8, mb[i][1]));
      }
    });
    // ---- centre: sensor block, coordinates, second dial
    g.push(
      `<path d="M398,100.5H421V115H398Z" fill="${C.blue}"/>`,
      rect(423, 100.5, 10.5, 5, C.blue),
      rect(422.5, 106.25, 11, 5.75, C.gold, 'class="nv-blink"'),
      `<path d="M398,116H422V113.5H433.5V120H398Z" fill="${C.green}"/>`,
      rect(398, 120.5, 35.5, 2.5, "#8383A1"),
      `<path d="M398,128.5H433.5V131.5H421.5V134.5H398Z" fill="${C.vlilac}"/>`,
      rect(422.5, 132.5, 11, 6, C.gold, 'class="nv-blink"'),
      rect(398, 137.5, 23.5, 5, C.green),
      rect(422.5, 141, 11, 4, C.gold),
      `<path d="M398,145.5H413V147.5H421.5V149.5H398Z" fill="${C.green}"/>`,
      rect(422.5, 149.5, 11, 3, C.green),
      rect(398, 152.5, 23.5, 6.75, C.blue),
      `<path d="M422.5,154H434V147.5H458.5V159.25H422.5Z" fill="${C.blue}"/>`,
      rect(422.5, 155.5, 11.5, 1, C.dk),
      rect(434, 100.5, 24.5, 9.25, C.blue),
      rect(434, 111, 24.5, 28.5, C.blue),
      rect(440, 121, 10.5, 10.5, "#000", 'id="nv-scope"'),
      rect(434, 141, 24.5, 1.5, C.dk),
    );
    g.push(
      text(458.5, 166, "N 48 03.337", 5.8, C.tan, "end", 22.5, 'id="nv-lat"'),
      text(458.5, 172, "E 87 40.861", 5.8, C.gold, "end", 20.5, 'id="nv-lon"'),
      text(458.5, 178, "LOCAL", 5.8, C.tan, "end", 11.5),
    );
    g.push(
      rect(397.5, 189.5, 23.5, 9, C.lilac),
      rect(422.5, 185, 11, 13.5, C.gold),
      rect(422.5, 187.5, 11, 1, "#9c8a14"),
      rect(434, 189.5, 24, 9, C.lilac),
    );
    g.push(dial("nv-dial-b", 428.2, 242.8, 30.2, 428.2, 243.4, 5.4));
    g.push(rect(398.5, 285.2, 59.75, 4.3, C.gold));
    // ---- top-right blocks
    g.push(rect(464.9, 100.1, 121.2, 59, C.cream, 'id="nv-warpblock"'));
    g.push(text(583, 155, "WARP DRIVE SYSTEMS", 8.2, C.ink, "end", 52));
    g.push(rect(592, 100.1, 52.5, 59, C.cream, 'id="nv-impblock"'));
    g.push(text(640, 155, "IMPULSE SYSTEMS", 8.2, C.ink, "end", 43));
    g.push(rect(648, 100, 14.5, 59.1, C.grey));
    g.push(
      `<path d="M665.1,100.1H712.2A2.5,2.5 0 0 1 714.7,102.4L719.4,156.4A2.5,2.5 0 0 1 716.9,159.1H665.1Z" fill="${C.cream}" id="nv-emerg"/>`,
    );
    g.push(text(667, 155, "EMERGENCY OVERRIDE", 7.4, C.ink, "start", 46));
    // ---- select row
    g.push(rect(464.9, 189.2, 121.2, 9.3, C.cream));
    g.push(text(582, 197, "OPTION SELECT", 5.8, C.ink, "end", 23));
    g.push(
      `<path d="M592,189.2H618.5V186.2H644.5V198.5H592Z" fill="${C.gold}"/>`,
    );
    g.push(text(641, 197, "MODE SELECT", 5.8, C.ink, "end", 21));
    g.push(rect(647.5, 189.2, 13.75, 9.3, MODES[mode][1], 'id="nv-mode"'));
    g.push(
      `<path d="M665,186.2H690.5V189.2H710.5V198.5H665Z" fill="${C.gold}"/>`,
    );
    g.push(text(709, 197, "HELM / NAVIGATION", 5.8, C.ink, "end", 32));
    g.push(halfR(713.75, 189.2, 8.75, 9.3, C.cream));
    // ---- right readout grid
    const rp = [
      [C.green2, "79"],
      [C.gold2, "9008"],
      [C.grey, "82"],
      [C.blue, "503"],
      [C.grey, "7408"],
    ];
    const rh = [C.grey, C.gold2, C.green2, C.green2, C.gold2];
    const rr = [
      [C.grey, "111"],
      [C.gold2, "358"],
      [C.green2, "98"],
      [C.green2, "188"],
      [C.gold2, "2034"],
    ];
    const rd = [
      [R.warp, C.gold, "nv-warp"],
      [R.heading, C.blue, "nv-heading"],
      [R.mark, C.tan, "nv-markv"],
      [R.distance, C.blue, "nv-dist"],
      [R.tick, C.blue, "nv-tick"],
    ];
    const rs1 = [C.tan, C.tan, C.blue, C.blue, C.blue];
    const rq = [C.green2, C.blue, C.blue, C.tan, C.tan];
    const rs2 = [C.green2, null, C.green2, C.blue, C.tan];
    ROWS.forEach((y, i) => {
      g.push(pill(469.1, y, 25.9, RH, rp[i][0]));
      g.push(small(492.5, y + 8, rp[i][1]));
      g.push(halfL(500.6, y, 7.4, RH, rh[i]));
      g.push(rect(510.5, y, 20, RH, rr[i][0]));
      g.push(small(529, y + 8, rr[i][1]));
      const w = rd[i][0].length > 2 ? 15 : 13;
      g.push(
        text(
          546,
          y + RH,
          rd[i][0],
          11.6,
          rd[i][1],
          "end",
          w,
          `id="${rd[i][2]}"`,
        ),
      );
      g.push(rect(547.5, y, 5, RH, rs1[i]));
      if (i === 3) g.push(rect(556, y, 5.5, RH, C.blue));
      g.push(halfL(569.9, y, 8.6, RH, rq[i]));
      if (rs2[i]) g.push(rect(581.1, y, 5.2, RH, rs2[i]));
    });
    g.push(rect(464.9, 285.2, 121.2, 4.3, C.gold));
    // ---- far right: bracket panels
    g.push(
      `<path d="M592.3,209.8H602.6A3,3 0 0 1 605.6,212.8V250H615V259H605.6V272.4A3,3 0 0 1 602.6,275.4H595A2.7,2.7 0 0 1 592.3,272.7V266H598.3V219H592.3Z" fill="${C.dk}"/>`,
    );
    g.push(rect(618.5, 209.8, 26, 38.1, C.dk));
    g.push(
      rect(618.5, 251.5, 26, 10.5, C.gold2),
      rect(631, 254.5, 9.5, 4.5, "#000"),
    );
    g.push(
      rect(618.5, 265, 26, 10.6, C.dk),
      text(642, 273, "8888", 4.6, "#1c2433", "end", 10),
    );
    [
      [223.75, C.gold2],
      [237.5, C.green2],
      [251.5, C.gold2],
      [265.5, C.green2],
    ].forEach(([y, f]) => g.push(rect(648, y, 5, 10.5, f)));
    g.push(
      rect(657, 209.75, 5, 10.5, C.green2),
      rect(657, 251.5, 5, 10.5, C.gold2),
    );
    g.push(rect(665, 209.8, 26, 38.1, C.dk), rect(677, 227, 10, 4, "#000"));
    g.push(rect(665, 251.5, 26, 10.5, C.gold2));
    g.push(rect(665, 265, 26, 10.6, C.dk), rect(677, 268.5, 10, 3.5, "#000"));
    [
      [209.75, C.gold2],
      [224, C.gold2],
      [237.75, C.blue],
      [251.5, C.gold2],
      [265, C.blue],
    ].forEach(([y, f]) => g.push(rect(692.5, y, 5, 10.5, f)));
    g.push(
      `<path d="M702.5,209.8H725.5L730.5,275.4H702.5V272H726.3L720.6,213.3H702.5Z" fill="${C.blue}"/>`,
    );
    g.push(rect(702.5, 264, 8, 4.5, C.blue));
    g.push(
      rect(591.5, 285.2, 53, 4.3, C.gold),
      rect(664.5, 285.2, 65.5, 4.3, C.gold),
    );
    return `<style>text{text-rendering:geometricPrecision;font-kerning:none;font-variant-ligatures:none}#nv-dots circle{transition:opacity .35s}.nv-cap,.nv-blink{transition:fill .4s}</style>${g.join("")}`;
  }

  const H = (x, y, w, h, label, t, r = 0) => ({ x, y, w, h, r, label, ...t });
  L.refScreen.define("navigation", {
    w: 738,
    h: 390,
    // Data bay: where sub-systems and other functions open (reference px).
    bay: [96, 200, 634, 184],
    bayColors: { frame: "#EEEFA1", bar: "#8DB7DD", title: "#EFD121", text: "#EEEFA1" },
    title: "Navigation / helm flight control",
    bg: "#000",
    palette: {
      "--orange": "#EFD121",
      "--peach": "#FFD068",
      "--lilac": "#9299CF",
      "--blue": "#8DB7DD",
      "--tan": "#EEEFA1",
      "--red": "#DCA872",
      "--gold": "#F3CA16",
      "--text": "#EEEFA1",
      "--accent": "#6282B1",
    },
    draw,
    hits: [
      H(164, 100, 88, 83, "NAVIGATIONAL REFERENCE", { go: "navigation/plot" }),
      H(252, 100, 135, 60, "FLIGHT CONTROL", { go: "navigation/plot" }),
      H(465, 100, 122, 60, "WARP DRIVE SYSTEMS", { go: "navigation/warp" }),
      H(592, 100, 53, 60, "IMPULSE SYSTEMS", { a: "navigation-impulse" }),
      H(665, 100, 55, 60, "EMERGENCY OVERRIDE / ALL STOP", { a: "all-stop" }),
      H(96, 189, 156, 10, "CACHE SELECT", { go: "navigation/keypad" }),
      H(263, 189, 124, 10, "NAVIGATION TO CACHE", { go: "navigation/keypad" }),
      H(263, 199, 27, 86, "CACHE COORDINATE INPUT", {
        go: "navigation/keypad",
      }),
      H(208, 209, 44, 72, "LCARS MODE SELECT", { a: "navigation-mode" }),
      H(465, 189, 122, 10, "OPTION SELECT / ASTROMETRICS", { a: "nav-atlas" }),
      H(592, 186, 53, 13, "MODE SELECT / HOLO-PLOT PREVIEW", { a: "nav-holo" }),
      H(647, 189, 15, 10, "DISPLAY MODE", { a: "navigation-mode" }),
      H(665, 186, 46, 13, "HELM / NAVIGATION: PLOT AND ENGAGE", {
        go: "navigation/plot",
      }),
      H(713, 189, 10, 10, "ENGAGE COURSE PLOT", { go: "navigation/plot" }, 5),
      H(7, 209, 62, 62, "NAVIGATIONAL CHART", { go: "navigation/plot" }),
      // dial A: heading / mark
      H(57, 102, 13, 11, "MARK UP", {
        a: "navigation-dial",
        data: { dial: "course", dir: "up" },
      }),
      H(57, 155, 13, 9, "MARK DOWN", {
        a: "navigation-dial",
        data: { dial: "course", dir: "down" },
      }),
      H(33, 127, 11, 13, "HEADING PORT", {
        a: "navigation-dial",
        data: { dial: "course", dir: "left" },
      }),
      H(84, 127, 11, 13, "HEADING STARBOARD", {
        a: "navigation-dial",
        data: { dial: "course", dir: "right" },
      }),
      H(44, 127, 39, 13, "CONFIRM HEADING", {
        a: "navigation-dial",
        data: { dial: "course", dir: "select" },
      }),
      // dial B: tactile cursor
      H(423, 212, 12, 10, "CURSOR UP", {
        a: "navigation-dial",
        data: { dial: "cursor", dir: "up" },
      }),
      H(423, 264, 12, 10, "CURSOR DOWN", {
        a: "navigation-dial",
        data: { dial: "cursor", dir: "down" },
      }),
      H(398, 237, 11, 13, "CURSOR LEFT", {
        a: "navigation-dial",
        data: { dial: "cursor", dir: "left" },
      }),
      H(449, 237, 11, 13, "CURSOR RIGHT", {
        a: "navigation-dial",
        data: { dial: "cursor", dir: "right" },
      }),
      H(409, 237, 40, 13, "CURSOR SELECT", {
        a: "navigation-dial",
        data: { dial: "cursor", dir: "select" },
      }),
      H(303, 224, 26, 10, "NORTH: MARK UP", {
        a: "navigation-dial",
        data: { dial: "course", dir: "up" },
      }),
      H(303, 251, 26, 10, "EAST: HEADING STARBOARD", {
        a: "navigation-dial",
        data: { dial: "course", dir: "right" },
      }),
      H(469, 251, 26, 10, "ASTROMETRICS", { a: "nav-atlas" }, 5),
      H(530, 210, 18, 10, "WARP FACTOR", { go: "navigation/warp" }),
      H(530, 224, 18, 10, "HEADING", { go: "navigation/plot" }),
      H(530, 238, 18, 10, "MARK", { go: "navigation/plot" }),
      H(530, 252, 18, 10, "DISTANCE", { go: "navigation/warp" }),
    ],
    mount: (api, S) => {
      const $ = api.$;
      const set = (id, v) => {
        const el = $("#" + id);
        if (el && el.textContent !== v) {
          el.textContent = v;
          el.setAttribute("textLength", v.length > 2 ? 15 : 13);
        }
      };
      live = false;
      baseKey = stateKey(S);
      const refresh = () => {
        if (!live && stateKey(S) !== baseKey) live = true;
        const R = readouts(S);
        set("nv-warp", R.warp);
        set("nv-heading", R.heading);
        set("nv-markv", R.mark);
        set("nv-dist", R.distance);
        set("nv-tick", R.tick);
        // status by colour: engaged course lights the helm readouts
        $("#nv-warpblock")?.setAttribute("fill", S.engaged ? C.gold : C.cream);
        $("#nv-impblock")?.setAttribute(
          "fill",
          impulse && !S.warp ? C.gold : C.cream,
        );
        $("#nv-mode")?.setAttribute("fill", MODES[mode][1]);
      };
      refresh();
      api.every(300, refresh);
      // tickers
      api.every(1700, () => {
        tick = tick >= 999 ? 100 : tick + 1;
        coordTick++;
        const lat = (3.337 + ((coordTick * 7) % 400) / 1000)
          .toFixed(3)
          .padStart(6, "0");
        const lon = (40.861 + ((coordTick * 3) % 100) / 1000).toFixed(3);
        const a = $("#nv-lat"),
          b = $("#nv-lon");
        if (a) a.textContent = `N 48 ${lat}`;
        if (b) b.textContent = `E 87 ${lon}`;
        const big = $("#nv-big-2");
        if (big) big.textContent = String(940 + ((coordTick * 3) % 60));
      });
      // mini-map contacts twinkle
      const dots = api.$$("#nv-dots circle");
      api.every(420, () => {
        dots.forEach(
          (d) => (d.style.opacity = Math.random() < 0.16 ? 0.25 : 1),
        );
      });
      // dial caps and sensor block pulse subtly
      const caps = api.$$(".nv-cap");
      const blinks = api.$$(".nv-blink");
      let k = 0;
      api.every(900, () => {
        k++;
        caps.forEach((c, i) =>
          c.setAttribute("fill", i % 4 === k % 4 ? "#E6C928" : C.cap),
        );
        blinks.forEach((b, i) =>
          b.setAttribute("fill", (k + i) % 3 === 0 ? C.blue : C.gold),
        );
      });
    },
  });

  L.on("navigation-dial", (b) => {
    const S = L.state;
    const dir = b.dataset.dir;
    if (b.dataset.dial === "cursor") {
      L.moveCursor(dir);
      if (dir !== "select")
        L.notify(`Tactile cursor X ${S.cursor.x} / Y ${S.cursor.y}.`, "NAV");
      return;
    }
    if (dir === "up") S.mark = Math.min(90, S.mark + 1);
    if (dir === "down") S.mark = Math.max(-90, S.mark - 1);
    if (dir === "left") S.heading = (S.heading + 355) % 360;
    if (dir === "right") S.heading = (S.heading + 5) % 360;
    L.notify(
      dir === "select"
        ? `Heading ${S.heading} mark ${S.mark} confirmed for ${S.destination}.`
        : `Heading ${S.heading} mark ${S.mark}.`,
      "NAV",
    );
  });
  L.on("navigation-impulse", () => {
    if (!L.guard(2)) return;
    const S = L.state;
    impulse = impulse >= 1 ? 0 : impulse + 0.25;
    S.warp = 0;
    S.engaged = false;
    L.notify(
      impulse
        ? `Warp field down. Impulse engines at ${impulse * 100}%.`
        : "Impulse engines at station keeping.",
      "NAV",
    );
  });
  L.on("navigation-mode", () => {
    mode = (mode + 1) % MODES.length;
    L.notify(`Flight control display mode: ${MODES[mode][0]}.`, "NAV");
  });
})();
