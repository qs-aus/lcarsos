(() => {
  const { panel, row, btn, state: S } = L;
  L.register(
    "long-range-scan",
    "LONG RANGE SCAN",
    "SENSOR OPERATIONS / DECK 08",
    [
      ["sweep", "Sensor sweep"],
      ["contacts", "Contacts"],
      ["analysis", "Analysis records"],
    ],
    (sub) => {
      if (sub === "sweep")
        L.screen(
          `<div class="grid">${panel("Long-range sensor array", `<canvas class="display" id="sensor-sweep" aria-label="Simulated rotating sensor sweep"></canvas><div class="actions">${btn("INITIATE SWEEP", "sensor-scan")}${btn("CALIBRATE ARRAY", "sensor-calibrate")}</div>`, "blue")}${panel("Scan parameters", `${L.select("scan-mode", "Scan mode", ["Passive", "Active"], "Passive")}${L.input("scan-range", "Range / light-years", 12.4, "number")}${row("RESOLUTION", "HIGH")}${row("SENSOR POWER", S.power.sensors + "%")}${row("SAVED ANALYSES", L.search("", "scan").length)}<small>Active mode is simulated and emits no real signals. Each scan creates an archive record.</small><p id="scan-output"></p>`)}</div>`,
        );
      else if (sub === "contacts")
        L.screen(
          panel(
            "Resolved contacts",
            L.stars
              .slice(0, 5)
              .map(
                (s, i) =>
                  `<div class="record"><h4>CT-${741 + i} / ${s.name}</h4>${row("RANGE", s.distance + " LY")}${row("CLASS", s.class)}${btn("ANALYSE CONTACT", "contact-analyse")}<small>SIMULATED TRAINING CONTACT</small></div>`,
              )
              .join(""),
            "blue",
          ),
        );
      else
        L.screen(
          panel(
            "Sensor analysis archive",
            `<div class="actions">${btn("RUN NEW SWEEP", "sensor-scan")}</div><div class="record-list">${
              L.search("", "scan")
                .filter((r) => r.clearance <= S.clearance)
                .map(
                  (r) =>
                    `<article class="record"><h4>${L.esc(r.title)}</h4><small>${L.esc(r.date)}</small><p>${L.esc(r.body)}</p></article>`,
                )
                .join("") ||
              "<p>No scans yet. Initiate a sweep to create an analysis record.</p>"
            }</div>`,
            "blue",
          ),
        );
      if (L.$("#sensor-sweep")) L.canvas("sensor-sweep", "scan");
    },
  );
  L.on("sensor-scan", () => {
    const mode = L.val("scan-mode") || "Passive",
      range = Number(L.val("scan-range") || 12.4);
    if (!Number.isFinite(range) || range <= 0 || range > 100)
      throw Error("Scan range must be above 0 and at most 100 light-years.");
    const r = L.scan();
    if (r) {
      r.body += " Scan mode: " + mode + ". Selected range: " + range + " LY.";
      L.save("archive", L.state.localRecords);
      const out = L.$("#scan-output");
      if (out) out.textContent = r.body;
      else L.render();
    }
  });
  L.on("sensor-calibrate", () => {
    if (L.guard(2))
      L.notify("Sensor phase alignment calibrated. Resolution 99.4%.", "SCI");
  });
  L.on("contact-analyse", (b) => {
    const name = b.closest(".record").querySelector("h4").textContent;
    L.note(
      name + " analysis",
      "Spectral analysis complete. Stellar contact; no tactical signature.",
      "scan",
      2,
    );
    L.notify(name + " analysis saved.", "SCI");
  });
})();
