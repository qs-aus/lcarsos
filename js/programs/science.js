(() => {
  let magnification = 1,
    filter = "Optical";
  L.register(
    "science",
    "SCIENCE / VISUAL SENSORS",
    "SENSOR ARRAY / DECK 08",
    [
      ["main", "Science II"],
      ["viewscreen", "Viewscreen"],
      ["spectral", "Spectral analysis"],
      ["survey", "Field survey"],
    ],
    (sub) => {
      if (L.refScreen.show("science", sub) && sub === "main") return;
      if (sub === "viewscreen")
        L.screen(
          `<div class="grid">${L.panel("Forward visual sensors", `<div class="canvas-wrap"><canvas class="display" id="visual-field" aria-label="Animated simulated starfield"></canvas><div class="canvas-caption">FORWARD / ${magnification}× / ${filter.toUpperCase()}</div></div><div class="actions">${L.btn("MAGNIFY +", "visual-plus")}${L.btn("MAGNIFY −", "visual-minus")}${L.btn("CAPTURE FRAME", "visual-capture")}</div>`, "blue")}${L.panel("Sensor controls", `${L.select("visual-filter", "Spectral filter", ["Optical", "Infrared", "Ultraviolet", "Subspace"], filter)}<div class="actions">${L.btn("APPLY FILTER", "visual-filter")}${L.btn("LONG RANGE SCAN", "science-scan")}${L.btn("MOLECULAR ANALYSIS", "science-molecule")}</div>${L.row("RESOLUTION", "4096 × 2160 / SIM")}${L.row("MAGNIFICATION", magnification + "×")}<small>Procedural starfield, not a live camera feed. Captures are stored as local analysis notes.</small>`)}</div>`,
        );
      else if (sub === "spectral")
        L.screen(
          L.panel(
            "Multi-spectral spectrum",
            `<canvas class="display" id="spectral-chart"></canvas>${L.select("spectral-band", "Analysis band", ["Hydrogen alpha", "Subspace variance", "Thermal emission"], "Hydrogen alpha")}<div class="actions">${L.btn("ANALYSE SPECTRUM", "spectral-analyse")}</div><p id="spectrum-output">Awaiting analysis.</p>`,
            "blue",
          ),
        );
      else
        L.screen(
          L.panel(
            "Tricorder field survey",
            `${L.input("survey-location", "Survey location", "Kestrel IV / Landing zone 3")}${L.select("survey-mode", "Sensor mode", ["Environmental", "Biological", "Geological"], "Environmental")}<div class="actions">${L.btn("RUN FIELD SURVEY", "survey-run")}</div><div id="survey-output" class="record-list"></div>`,
            "blue",
          ),
        );
      if (L.$("#visual-field")) {
        L.canvas("visual-field", "starfield");
        L.$("#visual-field").style.filter =
          filter === "Infrared"
            ? "sepia(1) saturate(3)"
            : filter === "Ultraviolet"
              ? "hue-rotate(70deg)"
              : "none";
        L.$("#visual-field").style.transform =
          `scale(${1 + (magnification - 1) * 0.06})`;
      }
      if (L.$("#spectral-chart")) L.canvas("spectral-chart", "chart");
    },
  );
  L.on("visual-plus", () => {
    magnification = Math.min(16, magnification * 2);
    L.render();
  });
  L.on("visual-minus", () => {
    magnification = Math.max(1, magnification / 2);
    L.render();
  });
  L.on("visual-filter", () => {
    filter = L.val("visual-filter");
    L.render();
  });
  L.on("visual-capture", () => {
    L.note(
      "Visual sensor capture",
      `Forward sensor frame / ${magnification}× / ${filter} / SD ${L.sd()}`,
      "scan",
      2,
    );
    L.notify("Frame metadata saved to sensor archive.", "SCI");
  });
  L.on("science-scan", () => L.go("long-range-scan"));
  L.on("science-molecule", () => L.go("molecular"));
  L.on("spectral-analyse", () => {
    if (!L.guard(2)) return;
    const text = `${L.val("spectral-band")}: simulated peak at 656.28 nm; amplitude 0.84; confidence 98.7%.`;
    L.$("#spectrum-output").textContent = text;
    L.note("Spectral analysis", text, "scan", 2);
  });
  L.on("survey-run", () => {
    if (!L.guard(2)) return;
    const loc = L.val("survey-location").trim();
    if (!loc) throw Error("Enter a survey location.");
    const text = `${L.val("survey-mode")} survey at ${loc}: atmosphere breathable, temperature 22.1°C, pressure 101.3 kPa; no hazardous signatures. Simulated record.`;
    L.note("Tricorder survey / " + loc, text, "scan", 2);
    L.$("#survey-output").textContent = text;
    L.notify("Field survey saved.", "SCI");
  });
})();
