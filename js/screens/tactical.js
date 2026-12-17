/* Tactical main console: STARFLEET TACTICAL INTELLIGANCE ANALYSIS.
 * Hand-built SVG in the reference image's pixel space (649 x 472).
 * Geometry, colours and text extents measured from docs/reference/tactical.png.
 */
(() => {
  const YEL = "#efc413";
  const LIL = "#d9d9ff";
  const PNK = "#ffaec9";
  const GLD = "#f3a80e";
  const BLU = "#7e7ef0";
  const RED = "#eb121d";
  const GRY = "#353535";
  const CAP = 1760 / 2048; // Antonio cap height / em
  const fs = (cap) => +(cap / CAP).toFixed(2);
  // text: x is start (anchor start) or end (anchor end), y baseline.
  const T = (x, y, s, cap, fill, len, anchor = "start", extra = "") =>
    `<text x="${x}" y="${y}" font-size="${fs(cap)}" fill="${fill}" text-anchor="${anchor}" textLength="${len}" lengthAdjust="spacingAndGlyphs"${cap < 19 ? ` stroke="${fill}" stroke-width="${cap < 7 ? 0.2 : 0.3}"` : ""}${extra}>${s}</text>`;

  // Six rows of data, 12 columns: [right edge, text] (column 1 is left aligned).
  const COLS = [
    [131, 202, 268, 288, 306, 336, 385, 428, 474, 555, 599, 613],
    [131, 201, 268, 288, 306, 336, 385, 427, 473, 554, 599, 613],
    [132, 203, 268, 289, 307, 337, 386, 429, 475, 556, 600, 614],
    [132, 202, 268, 289, 307, 336, 386, 428, 474, 555, 600, 614],
    [132, 203, 268, 289, 307, 337, 386, 429, 475, 556, 600, 614],
    [132, 202, 268, 289, 307, 336, 386, 428, 474, 555, 600, 614],
  ];
  const ROWS = [
    "032 724658765727650 16387478374531705 000 000 474 4268694826 264620250 2496408264 420865062085802 2460656400042 000",
    "000 264875273777271 84653257534733331 000 000 781 14508315465 47771 4563797777 1473764763791656 35086533987415 000",
    "032 8765727650 78374531705 000 000 474 4826 620250 408264 420865962085802 60656400042 000",
    "000 5273777271 653257534733331 000 000 781 8315465 689747771 797777 473764763791656 86533987415 000",
    "032 724658765727650 16387478374531705 000 000 474 4268694826 4620250 408264 5962085802 2460656400042 000",
    "000 264875273777271 84653257534733331 000 000 781 14508315465 689747771 4563797777 4763791656 3987415 000",
  ].map((r) => r.split(" "));
  // measured left edges per row (for textLength)
  const LEFT = [
    [131, 159, 221, 280, 298, 326, 356, 403, 445, 513, 561, 605],
    [131, 159, 220, 280, 298, 329, 356, 413, 444, 510, 560, 605],
    [132, 175, 238, 281, 299, 327, 374, 413, 458, 514, 568, 606],
    [132, 175, 227, 281, 299, 330, 365, 404, 457, 512, 568, 606],
    [132, 160, 222, 281, 299, 327, 357, 409, 457, 528, 562, 606],
    [132, 160, 221, 281, 299, 330, 357, 404, 445, 527, 579, 606],
  ];
  const RIGHT = [
    [138, 201, 267, 287, 305, 335, 384, 427, 473, 554, 598, 612],
    [138, 200, 267, 287, 305, 335, 384, 426, 472, 553, 598, 612],
    [139, 202, 267, 288, 306, 336, 385, 428, 474, 555, 599, 613],
    [139, 201, 267, 288, 306, 335, 385, 427, 473, 554, 599, 613],
    [139, 202, 267, 288, 306, 336, 385, 428, 474, 555, 599, 613],
    [139, 201, 267, 288, 306, 335, 385, 427, 473, 554, 599, 613],
  ];

  // Row baselines per column group (the reference's rows rise to the right).
  const BASE = [
    [60, 71, 83, 93, 104, 115],
    [60, 70, 82, 92, 104, 114],
    [58, 68, 80, 90, 102, 112],
    [57, 67, 79, 89, 101, 111],
  ];

  // Map stars [x, y, r] measured from the reference.
  const STARS = [
    [489.9, 189.0, 2.6],
    [312.1, 202.1, 2.6],
    [576.4, 209.5, 2.6],
    [281.6, 212.8, 2.6],
    [159.5, 217.0, 1.3],
    [565.0, 218.9, 2.6],
    [216.0, 224.5, 0.8],
    [277.0, 233.5, 0.8],
    [446.4, 242.8, 2.6],
    [320.0, 245.5, 0.8],
    [255.7, 248.8, 1.3],
    [184.9, 251.0, 2.6],
    [484.0, 249.5, 0.8],
    [496.0, 250.5, 0.8],
    [320.4, 252.3, 1.3],
    [601.7, 253.8, 1.3],
    [359.7, 255.8, 1.3],
    [606.0, 256.5, 0.8],
    [189.5, 258.0, 1.3],
    [491.0, 258.5, 0.8],
    [548.0, 266.5, 0.8],
    [497.0, 268.5, 0.8],
    [426.0, 269.5, 0.8],
    [432.0, 271.5, 0.8],
    [351.0, 272.5, 0.8],
    [325.0, 275.5, 0.8],
    [502.8, 276.8, 2.6],
    [526.0, 276.5, 0.8],
    [371.8, 280.2, 2.6],
    [317.7, 281.8, 1.3],
    [409.0, 281.5, 0.8],
    [499.0, 285.0, 0.8],
    [134.5, 286.5, 1.3],
    [302.0, 289.0, 0.8],
    [580.0, 289.0, 0.8],
    [417.9, 297.1, 2.6],
    [481.0, 301.6, 0.8],
    [194.2, 308.3, 1.3],
    [250.8, 311.0, 2.6],
    [340.4, 315.7, 1.3],
    [589.5, 317.1, 1.3],
    [278.9, 319.7, 2.6],
    [545.3, 321.1, 2.6],
    [244.5, 320.0, 0.8],
    [131.5, 324.0, 0.8],
    [486.0, 324.0, 0.8],
    [313.0, 327.5, 0.8],
    [482.1, 329.0, 1.3],
    [203.6, 331.7, 1.3],
    [322.0, 331.5, 0.8],
    [327.6, 333.7, 1.3],
    [575.5, 334.1, 1.3],
    [193.3, 338.5, 2.6],
    [259.0, 340.4, 0.8],
    [569.0, 340.0, 0.8],
    [127.5, 343.0, 0.8],
    [179.5, 345.5, 1.3],
    [127.5, 346.0, 0.8],
    [349.5, 347.5, 1.3],
    [386.9, 349.2, 2.6],
    [177.0, 349.5, 0.8],
    [508.0, 349.0, 0.8],
    [202.6, 352.7, 1.3],
    [299.4, 353.2, 1.3],
    [329.0, 363.0, 0.8],
    [546.0, 365.0, 0.8],
    [306.0, 367.0, 0.8],
    [601.0, 369.0, 0.8],
    [537.0, 373.0, 0.8],
    [596.0, 373.0, 0.8],
    [430.0, 375.0, 0.8],
    [153.0, 376.0, 0.8],
    [244.5, 378.0, 1.3],
    [491.0, 380.0, 0.8],
    [302.5, 382.0, 1.3],
    [312.0, 383.0, 0.8],
    [499.0, 384.0, 0.8],
    [149.1, 386.1, 1.3],
    [236.0, 385.0, 0.8],
    [503.9, 390.0, 1.3],
    [576.0, 390.0, 0.8],
    [404.5, 392.5, 1.3],
    [463.0, 394.0, 0.8],
  ];

  // Selectable contacts. k: marker kind (ring, dot, tri), [mx,my] marker,
  // label [x0, x1, baseline, cap].
  const TARGETS = [
    {
      n: "084758",
      k: "dot",
      m: [237.8, 227.9],
      b: 231,
      c: 6,
      w: [[243, 257, "084758"]],
    },
    {
      n: "MOORE'S STAR",
      k: "ring",
      m: [394.5, 227.5],
      b: 231,
      c: 7,
      w: [
        [400, 420, "MOORE'S"],
        [423, 434, "STAR"],
      ],
    },
    {
      n: "THETA CUBBY",
      k: "dim",
      m: [379, 243.5],
      b: 248,
      c: 8,
      w: [
        [384, 397, "THETA"],
        [401, 415, "CUBBY"],
      ],
    },
    {
      n: "4024458",
      k: "sring",
      m: [364.6, 292.6],
      b: 296,
      c: 6,
      w: [[369, 385, "4024458"]],
    },
    {
      n: "SIGMA NELVANA",
      k: "ring",
      m: [287.6, 296.6],
      b: 301,
      c: 8,
      w: [
        [293, 306, "SIGMA"],
        [310, 330, "NELVANA"],
      ],
    },
    {
      n: "12197034",
      k: "dot",
      m: [545.8, 247.2],
      b: 251,
      c: 7,
      w: [[550, 566, "12197034"]],
    },
    {
      n: "BETA HUTZEL",
      k: "ring",
      m: [541, 256.6],
      b: 261,
      c: 8,
      w: [
        [547, 558, "BETA"],
        [562, 578, "HUTZEL"],
      ],
    },
    {
      n: "EPSILON LEGATO",
      k: "ring",
      m: [472.6, 366.4],
      b: 370,
      c: 7,
      w: [
        [479, 497, "EPSILON"],
        [500, 517, "LEGATO"],
      ],
    },
    {
      n: "GAMMA HYDRA",
      k: "ring",
      m: [182, 369],
      b: 373,
      c: 7,
      w: [
        [189, 205, "GAMMA"],
        [209, 223, "HYDRA"],
      ],
    },
    {
      n: "479338",
      k: "dot",
      m: [421.8, 388],
      b: 391,
      c: 6,
      w: [[428, 441, "479338"]],
    },
    {
      n: "OUTPOST 6",
      k: "tri",
      m: [146.9, 257.2],
      b: 269,
      c: 7,
      w: [
        [135, 155, "OUTPOST"],
        [159, 161, "6"],
      ],
    },
    {
      n: "OUTPOST 5",
      k: "tri",
      m: [180.6, 307.2],
      b: 319,
      c: 7,
      w: [
        [170, 189, "OUTPOST"],
        [193, 195, "5"],
      ],
    },
    {
      n: "OUTPOST 4",
      k: "tri",
      m: [236.6, 340.2],
      b: 352,
      c: 7,
      w: [
        [225, 245, "OUTPOST"],
        [249, 251, "4"],
      ],
    },
    {
      n: "OUTPOST 3",
      k: "tri",
      m: [314.1, 392.2],
      b: 404,
      c: 7,
      w: [
        [303, 322, "OUTPOST"],
        [326, 327, "3"],
      ],
    },
  ];

  const VX = [124.6, 212.8, 300, 386.8, 473.9, 560.8];
  const HY = [182, 216, 264, 311.8, 359.8, 407.6];
  const LEFT_CURVE =
    "M170.75,182C170.85,182.7 171.15,184.7 171.35,186C171.55,187.3 171.55,188.7 171.75,190C171.95,191.3 172.25,192.7 172.45,194C172.65,195.3 172.95,196.7 173.15,198C173.45,199.3 173.65,200.7 173.95,202C174.25,203.3 174.55,204.5 175.05,206C175.45,207.5 176.05,209.3 176.65,211.2C177.25,213.1 178.05,215.5 178.75,217.6C179.45,219.7 180.35,222.3 181.05,224C181.75,225.7 182.15,226.7 182.75,228C183.35,229.3 183.95,230.7 184.55,232C185.15,233.3 185.75,234.7 186.45,236C187.15,237.3 187.85,238.7 188.55,240C189.25,241.3 190.05,242.7 190.75,244C191.45,245.3 192.15,246.7 192.95,248C193.75,249.3 194.55,250.7 195.35,252C196.15,253.3 196.85,254.3 198.05,256C199.25,257.7 200.85,260.1 202.20,262.4C203.90,264.7 206.00,267.5 208.00,270C210.00,272.5 212.20,275.3 214.20,277.6C216.20,279.9 218.30,282.3 219.90,284C221.50,285.7 222.30,286.7 223.60,288C224.90,289.3 226.20,290.7 227.60,292C229.00,293.3 230.40,294.7 231.80,296C233.20,297.3 234.70,298.7 236.20,300C237.70,301.3 238.70,302.3 240.80,304C242.90,305.7 246.00,308.3 248.70,310.4C251.40,312.5 254.40,314.9 257.00,316.8C259.60,318.7 261.90,320.5 264.10,322C266.30,323.5 268.00,324.7 270.00,326C272.00,327.3 273.90,328.7 276.00,330C278.10,331.3 280.20,332.7 282.40,334C284.60,335.3 286.60,336.5 289.10,338C291.60,339.5 294.50,341.5 297.40,343.1C300.30,344.8 303.40,346.4 306.40,347.9C309.30,349.4 311.30,350.5 315.10,352.3C318.90,354.1 324.20,356.6 329.00,358.7C333.80,360.8 338.50,363 343.70,365.1C348.90,367.2 355.10,369.7 360.30,371.6C365.50,373.6 370.30,375.2 375.00,376.8C379.70,378.4 384.30,380.1 388.40,381.5C392.50,382.9 395.10,383.7 399.60,385C404.10,386.3 410.30,388.1 415.60,389.5C420.90,390.9 426.30,392.2 431.60,393.5C436.90,394.8 442.00,396.1 447.60,397.4C453.20,398.7 460.40,400.1 465.20,401.1C470.00,402.1 472.60,402.7 476.40,403.3C480.20,403.9 484.70,404.3 488.00,404.8C491.30,405.3 493.50,405.9 496.00,406.4C498.50,406.9 501.80,407.4 503.00,407.6";
  const RIGHT_CURVE =
    "M413.5,182.0C413.9,182.6 414.6,183.5 416.0,185.4C417.4,187.3 420.0,190.7 422.0,193.2C424.0,195.7 426.0,198.0 428.0,200.2C430.0,202.4 431.6,204.0 434.0,206.2C436.4,208.4 439.6,211.0 442.4,213.2C445.2,215.4 448.2,217.7 450.8,219.5C453.4,221.3 455.8,222.7 458.0,224.1C460.2,225.5 461.6,226.3 464.0,227.7C466.4,229.1 469.6,230.8 472.4,232.3C475.2,233.8 478.2,235.3 480.8,236.6C483.4,237.9 485.8,239.0 488.0,240.0C490.2,241.0 492.0,241.8 494.0,242.6C496.0,243.4 498.0,244.3 500.0,245.1C502.0,245.9 504.0,246.7 506.0,247.5C508.0,248.3 510.0,249.0 512.0,249.8C514.0,250.6 516.0,251.4 518.0,252.2C520.0,253.0 522.0,253.7 524.0,254.4C526.0,255.1 528.0,255.6 530.0,256.2C532.0,256.8 534.0,257.2 536.0,257.8C538.0,258.4 540.0,259.2 542.0,259.8C544.0,260.4 544.9,260.4 548.0,261.3C551.1,262.2 557.7,264.2 560.7,265.0C563.7,265.8 564.1,265.8 566.0,266.2C567.9,266.6 570.0,267.1 572.0,267.5C574.0,267.9 576.0,268.2 578.0,268.5C580.0,268.8 582.0,269.2 584.0,269.5C586.0,269.8 588.0,270.2 590.0,270.5C592.0,270.8 594.0,271.2 596.0,271.5C598.0,271.8 600.0,272.2 602.0,272.5C604.0,272.8 606.1,273.2 608.0,273.5C609.9,273.8 612.6,274.2 613.5,274.3";
  // Neutral zone (blue grid): right of the left curve and below the right one.
  const ZONE_A = `M170.3,180L${LEFT_CURVE.slice(1)}L500,410L614,410L614,180Z`;
  const ZONE_B = `M124,410L124,180L413.5,180L${RIGHT_CURVE.slice(1)}L614,274.3L614,410Z`;

  function marker(t) {
    const [x, y] = t.m;
    if (t.k === "ring")
      return `<circle class="mk" cx="${x}" cy="${y}" r="3" fill="none" stroke="${GLD}" stroke-width="1"/><circle class="mf" cx="${x}" cy="${y}" r="1.1" fill="${GLD}"/>`;
    if (t.k === "sring")
      return `<circle class="mk" cx="${x}" cy="${y}" r="2.2" fill="none" stroke="#9c6b09" stroke-width="0.9"/><circle class="mf" cx="${x}" cy="${y}" r="0.8" fill="#9c6b09"/>`;
    if (t.k === "dim")
      return `<circle class="mf" cx="${x}" cy="${y}" r="2.2" fill="#7a5507"/>`;
    if (t.k === "dot")
      return `<circle class="mf" cx="${x}" cy="${y}" r="1.4" fill="${GLD}"/>`;
    return `<path class="mf" d="M${x - 2.9},${y + 2.6}L${x},${y - 2.6}L${x + 2.9},${y + 2.6}Z" fill="${RED}"/>`;
  }

  const draw = (S) => {
    const lilacElbow = `M18.7,81.75H110.3V121.8A9,9 0 0 0 119.3,130.8H613.6V142.8H42.7A24,24 0 0 1 18.7,118.8Z`;
    const pinkElbow = `M18.7,283.8V172.4A24,24 0 0 1 42.7,148.4H613.6V160.7H119.3A9,9 0 0 0 110.3,169.7V283.8Z`;
    const data = ROWS.map((row, r) =>
      row
        .map((s, c) => {
          const y = BASE[c < 6 ? 0 : c < 8 ? 1 : c < 9 ? 2 : 3][r];
          const cap = c < 8 ? 7.5 : 7;
          const len = RIGHT[r][c] - LEFT[r][c] + 1;
          return c === 0
            ? T(
                LEFT[r][c],
                y,
                s,
                cap,
                BLU,
                len,
                "start",
                ` class="tz-d" data-r="${r}" data-c="${c}"`,
              )
            : T(
                RIGHT[r][c] + 1,
                y,
                s,
                cap,
                BLU,
                len,
                "end",
                ` class="tz-d" data-r="${r}" data-c="${c}"`,
              );
        })
        .join(""),
    ).join("");
    const grey =
      VX.map(
        (x) =>
          `<line x1="${x}" y1="181.5" x2="${x}" y2="408" stroke="${GRY}" stroke-width="1.3"/>`,
      ).join("") +
      HY.map(
        (y) =>
          `<line x1="124" y1="${y}" x2="613.5" y2="${y}" stroke="${GRY}" stroke-width="1.4"/>`,
      ).join("");
    const blue =
      VX.slice(1)
        .map(
          (x) =>
            `<line x1="${x}" y1="181" x2="${x}" y2="408.5" stroke="${BLU}" stroke-width="1.7"/>`,
        )
        .join("") +
      HY.map(
        (y) =>
          `<line x1="124" y1="${y}" x2="613.5" y2="${y}" stroke="${BLU}" stroke-width="1.7"/>`,
      ).join("");
    const stars = STARS.map(
      ([x, y, r], i) =>
        `<circle class="tz-s${r < 2 && i % 2 === 0 ? " tw" : ""}" style="animation-delay:-${(i * 0.73) % 5}s" cx="${x}" cy="${y}" r="${r}" fill="${GLD}"/>`,
    ).join("");
    const targets = TARGETS.map((t) => {
      const fill = t.k === "tri" ? RED : GLD;
      const words = t.w
        .map(([x0, x1, w]) => T(x0, t.b, L.esc(w), t.c, fill, x1 - x0 + 1))
        .join("");
      return `<g class="tz-t${S.target === t.n ? " on" : ""}" data-t="${L.esc(t.n)}">${marker(t)}${words}</g>`;
    }).join("");
    const grid = [
      [187, 209, 186, 212, "03-9033"],
      [275, 297, 272, 299, "03-9035"],
      [362, 383, 359, 386, "03-9039"],
      [450, 471, 447, 474, "03-9052"],
      [536, 557, 533, 560, "03-9055"],
    ]
      .map(
        ([a, b, c, d, s]) =>
          T(a, 415, "0000000000", 3, "#55559a", b - a + 1) +
          T(c, 428, s, 12, "#9d9dff", d - c + 1),
      )
      .join("");
    return `<style>
#rs-tactical text{text-rendering:geometricPrecision}
#rs-tactical .tw{animation:tz-tw 4.6s ease-in-out infinite}
@keyframes tz-tw{0%,80%,100%{opacity:1}90%{opacity:.4}}
#rs-tactical .tz-t.on text{fill:#ffffff}
#rs-tactical .tz-t.on .mk{stroke:#ffffff}
#rs-tactical .tz-t.on .mf{fill:#ffffff}
@media (prefers-reduced-motion: reduce){#rs-tactical .tw{animation:none}}
</style>
<defs><clipPath id="tz-za"><path d="${ZONE_A}"/></clipPath><clipPath id="tz-zb"><path d="${ZONE_B}"/></clipPath></defs>
<rect x="18.7" y="21.6" width="91.6" height="56.2" fill="${YEL}" class="tz-b1"/>
<path d="${lilacElbow}" fill="${LIL}"/>
<path d="${pinkElbow}" fill="${PNK}"/>
<rect x="18.7" y="288.5" width="91.6" height="54.1" fill="${YEL}" class="tz-b4"/>
<rect x="18.7" y="351.5" width="91.6" height="99.4" fill="${PNK}"/>
<rect x="247.9" y="128" width="4.1" height="36" fill="#000"/>
<rect x="305.35" y="128" width="5.75" height="36" fill="#000"/>
<rect x="311" y="136.6" width="66.6" height="16.9" fill="#000"/>
<rect x="311" y="122.3" width="66.6" height="6.2" fill="${GLD}" class="tz-g"/>
<rect x="311" y="162.4" width="66.6" height="6.4" fill="${GLD}" class="tz-g"/>
${T(97, 69, "LCARS 40278", 10, "#000", 49, "end")}
${T(97, 98, "82-3386941", 10, "#000", 42, "end")}
${T(99, 196, "63-141582", 9, "#000", 36, "end")}
${T(100, 277, "84-107894", 9, "#000", 38, "end")}
${T(101, 320, "05-2211865", 10, "#000", 39, "end")}
${T(101, 369, "86-188343", 10, "#000", 38, "end")}
${T(288, 39, "STARFLEET", 19, "#e4e4ff", 77)}
${T(373, 39, "TACTICAL", 19, "#e4e4ff", 65)}
${T(445, 39, "INTELLIGANCE", 19, "#e4e4ff", 94)}
${T(547, 39, "ANALYSIS", 19, "#e4e4ff", 65)}
${data}
<g>${grey}</g>
<g clip-path="url(#tz-za)"><g clip-path="url(#tz-zb)">${blue}</g></g>
<path d="${LEFT_CURVE}" fill="none" stroke="${BLU}" stroke-width="1.7"/>
<path d="${RIGHT_CURVE}" fill="none" stroke="${BLU}" stroke-width="1.7"/>
<line x1="500" y1="407.6" x2="613.5" y2="407.6" stroke="${BLU}" stroke-width="1.7"/>
${stars}
${targets}
${T(556, 208, "ROMULAN", 15, "#f7f7ff", 49)}
${T(535, 232, "STAR", 15, "#f7f7ff", 26)}
${T(567, 232, "EMPIRE", 15, "#f7f7ff", 38)}
${T(376, 333, "NEUTRAL", 15, "#f7f7ff", 47)}
${T(429, 333, "ZONE", 15, "#f7f7ff", 26)}
${grid}`;
  };

  const targetHits = TARGETS.map((t) => {
    const x0 = t.w[0][0];
    const x1 = t.w[t.w.length - 1][1];
    const b = t.b;
    const cap = t.c;
    const xs = Math.min(x0, t.m[0] - 4);
    const top = Math.min(b - cap, t.m[1] - 4);
    return {
      x: Math.floor(xs - 1),
      y: Math.floor(top - 1),
      w: Math.ceil(x1 - xs + 3),
      h: Math.ceil(Math.max(b, t.m[1] + 4) - top + 2),
      r: 2,
      label: "Target " + t.n,
      a: "tactical-target",
      data: { target: t.n },
    };
  });

  L.refScreen.define("tactical", {
    w: 649,
    h: 472,
    // Data bay: where sub-systems and other functions open (reference px).
    bay: [124, 182, 490, 226],
    bayColors: { frame: "var(--peach)", bar: "var(--lilac)", title: "var(--lilac)", text: "#eaeaff" },
    title: "Starfleet tactical intelligance analysis",
    bg: "#000",
    palette: {
      "--orange": GLD,
      "--peach": PNK,
      "--lilac": LIL,
      "--blue": BLU,
      "--tan": YEL,
      "--red": RED,
      "--gold": YEL,
      "--text": "#eaeaff",
      "--accent": PNK,
    },
    draw,
    hits: [
      {
        x: 18,
        y: 21,
        w: 93,
        h: 57,
        label: "LCARS 40278 / Bridge overview",
        go: "home",
      },
      {
        x: 18,
        y: 81,
        w: 93,
        h: 62,
        r: 6,
        label: "82-3386941 / Defense",
        go: "tactical/defense",
      },
      {
        x: 18,
        y: 148,
        w: 93,
        h: 68,
        r: 6,
        label: "63-141582 / Weapons",
        go: "tactical/weapons",
      },
      {
        x: 18,
        y: 216,
        w: 93,
        h: 68,
        label: "84-107894 / Alert conditions",
        go: "tactical/alerts",
      },
      {
        x: 18,
        y: 288,
        w: 93,
        h: 54,
        label: "05-2211865 / Command protocols",
        go: "tactical/destruct",
      },
      {
        x: 18,
        y: 351,
        w: 93,
        h: 100,
        label: "86-188343 / Acquire target lock",
        a: "target-lock",
      },
      { x: 311, y: 122, w: 67, h: 7, label: "Yellow alert", a: "alert-yellow" },
      { x: 311, y: 162, w: 67, h: 7, label: "Red alert", a: "alert-red" },
      {
        x: 378,
        y: 131,
        w: 236,
        h: 12,
        label: "Raise shields",
        a: "tactical-shields",
      },
      {
        x: 378,
        y: 148,
        w: 236,
        h: 13,
        label: "Fire simulated weapon",
        a: "weapon-fire",
      },
      ...targetHits,
    ],
    mount: (api, S) => {
      // Data columns: a few digits change on each tick.
      const cells = api.$$(".tz-d").filter((t) => t.textContent.length > 4);
      api.every(650, () => {
        for (let i = 0; i < 3; i++) {
          const t = cells[(Math.random() * cells.length) | 0];
          const s = t.textContent.split("");
          const k = (Math.random() * s.length) | 0;
          s[k] = String((Math.random() * 10) | 0);
          t.textContent = s.join("");
        }
      });
      // Alert condition shown on the gold bars; self-destruct on 05-2211865.
      const bars = api.$$(".tz-g");
      const b4 = api.$(".tz-b4");
      let on = false;
      api.every(450, () => {
        on = !on;
        const c =
          S.alert === "red"
            ? on
              ? RED
              : GLD
            : S.alert === "yellow"
              ? on
                ? YEL
                : GLD
              : S.alert === "blue"
                ? on
                  ? BLU
                  : GLD
                : GLD;
        bars.forEach((b) => b.setAttribute("fill", c));
        b4.setAttribute("fill", S.destruct && on ? RED : YEL);
      });
      const sync = () =>
        api
          .$$(".tz-t")
          .forEach((g) => g.classList.toggle("on", g.dataset.t === S.target));
      sync();
      api.stage.addEventListener("tactical-sync", sync);
    },
  });

  L.on("tactical-target", (b) => {
    if (!L.guard(4)) return;
    const S = L.state;
    const name = b.dataset.target;
    if (S.target === name) {
      S.target = null;
      L.notify("Target lock released: " + name, "TACT");
    } else {
      S.target = name;
      L.notify("Target locked: " + name, "TACT");
    }
    b.closest(".rs-stage")?.dispatchEvent(new Event("tactical-sync"));
  });
})();
