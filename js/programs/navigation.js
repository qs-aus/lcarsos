(() => {
  const { state: S, panel, row, btn, input, select, val } = L;
  let buffer = "",
    holo = false;
  L.warpSpeed = (w) => {
    w = Number(w);
    if (w <= 0 || w >= 10) return 0;
    return w <= 9
      ? Math.pow(w, 10 / 3)
      : Math.pow(w, 10 / 3) * Math.pow(1 / (10 - w), 0.25);
  };
  L.travelTime = (ly, w) => {
    const c = L.warpSpeed(w);
    if (!c) return "NO WARP TRANSIT";
    const days = (ly / c) * 365.25;
    return days > 365
      ? `${(days / 365.25).toFixed(2)} YEARS`
      : `${days.toFixed(2)} DAYS`;
  };
  L.courseSequence = () =>
    L.sequence(
      "PLOT / ENGAGE COURSE",
      [
        {
          label: `Plot ${S.destination}: heading ${S.heading} mark ${S.mark}. Distance ${S.distance} LY.`,
        },
        {
          label: `Confirm warp ${S.warp}. Transit estimate ${L.travelTime(S.distance, S.warp)}.`,
        },
        {
          label: "Authorise helm engagement. Training code ENGAGE-47.",
          input: true,
          validate: (v) => v.toUpperCase() === "ENGAGE-47",
        },
      ],
      () => {
        if (!S.coreOnline)
          throw Error("Warp core offline. Restore the simulated core first.");
        S.engaged = true;
        L.notify(
          `Course engaged: ${S.destination}, heading ${S.heading} mark ${S.mark}, warp ${S.warp}.`,
          "NAV",
        );
        L.render();
      },
      3,
    );
  L.register(
    "navigation",
    "NAVIGATION / HELM",
    "FLIGHT CONTROL / DECK 01",
    [
      ["main", "Flight control"],
      ["plot", "Course plot"],
      ["warp", "Warp analysis"],
      ["keypad", "Coordinate keypad"],
    ],
    (sub) => {
      if (L.refScreen.show("navigation", sub) && sub === "main") return;
      if (sub === "plot")
        L.screen(
          `<div class="grid">${panel("Helm chart", `<canvas class="display ${holo ? "holo-preview" : ""}" id="helm-map" aria-label="Helm star chart"></canvas>${row("COURSE", S.engaged ? "ENGAGED" : "AWAITING CONFIRMATION")}${row("HEADING", `${S.heading} MARK ${S.mark}`)}<div class="actions"><button data-a="nav-holo" aria-pressed="${holo}">${holo ? "DISABLE" : "ENABLE"} HOLO-PLOT PREVIEW</button></div>`, "blue")}${panel("Flight plan", `${input("nav-destination", "Destination", S.destination)}${input("nav-distance", "Distance in light-years", S.distance, "number")}<div class="grid equal"><div>${input("nav-heading", "Heading 000–359", S.heading, "number")}</div><div>${input("nav-mark", "Mark −90 to +90", S.mark, "number")}</div></div>${input("nav-warp", "Warp factor 0–9.99", S.warp, "number")}<div class="actions">${btn("PLOT / ENGAGE", "course-engage")}${btn("ALL STOP", "all-stop")}${btn("ASTROMETRICS", "nav-atlas")}</div>`)}</div>`,
        );
      else if (sub === "warp")
        L.screen(
          `<div class="grid">${panel("TNG / Voyager warp scale", `${row("FACTOR", S.warp)}${row("VELOCITY", Math.round(L.warpSpeed(S.warp)).toLocaleString() + " × C")}${row("TRANSIT / " + S.destination, L.travelTime(S.distance, S.warp))}${L.meter(S.warp * 10)}<p>Training approximation: w^(10/3) through warp 9, increasing asymptotically near 10. This is not a canonical engineering calculation.</p>`, "blue")}${panel("Travel calculator", `${input("calc-distance", "Distance / light-years", S.distance, "number")}${input("calc-warp", "Warp factor (less than 10)", S.warp, "number")}<div class="actions">${btn("COMPUTE TRANSIT", "warp-calculate")}</div><div id="warp-result" class="readout"></div>`)}</div>`,
        );
      else
        L.screen(
          `<div class="grid">${panel("Coordinate input", `<div class="readout" id="coordinate-display">${buffer || "000 / 000"}</div><div class="key-grid">${["1", "2", "3", "4", "5", "6", "7", "8", "9", "CLR", "0", "SET"].map((k) => `<button data-a="coordinate-key" data-key="${k}">${k}</button>`).join("")}</div>`, "blue")}${panel(
            "Tactile cursor",
            `<div class="readout" id="cursor-display">X ${S.cursor.x} / Y ${S.cursor.y}</div><div class="dpad">${[
              ["up", "▲"],
              ["left", "◀"],
              ["select", "●"],
              ["right", "▶"],
              ["down", "▼"],
            ]
              .map(
                ([d, n]) =>
                  `<button data-a="nav-direction" data-direction="${d}" aria-label="Move ${d}">${n}</button>`,
              )
              .join(
                "",
              )}</div>${row("INCREMENT", "5 UNITS")}<small>Arrow keys move the cursor when no text field has focus.</small>`,
          )}</div>`,
        );
      if (L.$("#helm-map")) L.canvas("helm-map", "map");
    },
  );
  L.on("course-engage", () => {
    const heading = +val("nav-heading"),
      mark = +val("nav-mark"),
      warp = +val("nav-warp"),
      distance = +val("nav-distance");
    if (
      ![heading, mark, warp, distance].every(Number.isFinite) ||
      !val("nav-destination").trim() ||
      !Number.isFinite(distance) ||
      distance <= 0 ||
      heading < 0 ||
      heading >= 360 ||
      mark < -90 ||
      mark > 90 ||
      warp <= 0 ||
      warp >= 10
    )
      throw Error(
        "Valid course: destination, positive distance, heading 0–359, mark −90–90, warp above 0 and below 10.",
      );
    Object.assign(S, {
      heading,
      mark,
      warp,
      distance,
      destination: val("nav-destination").trim(),
    });
    L.courseSequence();
  });
  L.on("all-stop", () => {
    if (!L.guard(3)) return;
    S.engaged = false;
    S.warp = 0;
    L.notify("All stop. Warp field disengaged.", "NAV");
    L.render();
  });
  L.on("nav-holo", () => {
    holo = !holo;
    L.render();
    L.notify(
      holo
        ? "Holographic chart preview enabled."
        : "Holographic chart preview disabled.",
      "NAV",
    );
  });
  L.on("nav-atlas", () => L.go("astrometrics"));
  L.on("warp-calculate", () => {
    const w = +val("calc-warp"),
      d = +val("calc-distance");
    if (w <= 0 || w >= 10 || !Number.isFinite(d) || d <= 0)
      throw Error("Enter positive distance and warp below 10.");
    L.$("#warp-result").textContent = L.travelTime(d, w);
  });
  L.on("coordinate-key", (b) => {
    const k = b.dataset.key;
    if (k === "CLR") buffer = "";
    else if (k === "SET") {
      if (buffer.length !== 6)
        throw Error("Enter exactly six digits: three for X, three for Y.");
      S.cursor = {
        x: Math.min(100, +buffer.slice(0, 3)),
        y: Math.min(100, +buffer.slice(3)),
      };
      buffer = "";
      L.notify(`Cursor set: ${S.cursor.x}, ${S.cursor.y}.`, "NAV");
      L.render();
    } else if (buffer.length < 6) buffer += k;
    const out = L.$("#coordinate-display");
    if (out) out.textContent = buffer || "000 / 000";
  });
  L.moveCursor = (d) => {
    if (d === "up") S.cursor.y = Math.max(0, S.cursor.y - 5);
    if (d === "down") S.cursor.y = Math.min(100, S.cursor.y + 5);
    if (d === "left") S.cursor.x = Math.max(0, S.cursor.x - 5);
    if (d === "right") S.cursor.x = Math.min(100, S.cursor.x + 5);
    if (d === "select")
      L.notify(`Coordinate ${S.cursor.x}, ${S.cursor.y} selected.`, "NAV");
    const out = L.$("#cursor-display");
    if (out) out.textContent = `X ${S.cursor.x} / Y ${S.cursor.y}`;
  };
  L.on("nav-direction", (b) => L.moveCursor(b.dataset.direction));
  document.addEventListener("keydown", (e) => {
    if (
      L.route.id !== "navigation" ||
      L.route.sub !== "keypad" ||
      e.target.matches("input,textarea,select")
    )
      return;
    const d = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right",
    }[e.key];
    if (d) {
      e.preventDefault();
      L.moveCursor(d);
    }
  });
})();
