(() => {
  const { state: S, panel, row, btn, select } = L;
  let selected = L.stars[0],
    map;
  L.register(
    "astrometrics",
    "ASTROMETRICS",
    "STELLAR CARTOGRAPHY / DECK 08",
    [
      ["main", "Galaxy map"],
      ["chart", "Star chart"],
      ["catalogue", "Stellar catalogue"],
      ["course", "Course analysis"],
    ],
    (sub) => {
      if (L.refScreen.show("astrometrics", sub) && sub === "main") return;
      if (sub === "chart")
        L.screen(
          `<div class="grid">${panel("Local stellar cartography", `<div class="canvas-wrap"><canvas class="display" id="star-map" aria-label="Pannable star chart"></canvas><div class="canvas-caption">DRAG TO PAN / SCROLL TO ZOOM / TAP TO SELECT</div></div><div class="actions">${btn("ZOOM +", "map-in")}${btn("ZOOM −", "map-out")}${btn("RECENTRE", "map-reset")}${btn("LONG-RANGE OVERLAY", "map-scan")}</div>`, "blue", "01 / STELLAR")}${panel("Selected stellar system", `<div id="star-detail"></div><div class="actions">${btn("PLOT COURSE", "star-course")}${btn("SCAN SYSTEM", "star-scan")}</div>`, "lilac", "02 / SPECTROGRAPH")}</div>`,
        );
      else if (sub === "catalogue")
        L.screen(
          panel(
            "Federation stellar atlas",
            `${select(
              "star-select",
              "Stellar system",
              L.stars.map((s) => [s.name, `${s.name} / ${s.class}`]),
              selected.name,
            )}<div id="star-detail"></div><div class="actions">${btn("SELECT SYSTEM", "star-select")}${btn("PLOT COURSE", "star-course")}</div>`,
            "blue",
          ),
        );
      else
        L.screen(
          `<div class="grid">${panel("Route analysis", `${row("DESTINATION", S.destination)}${row("RANGE", S.distance.toLocaleString() + " LY")}${row("WARP", S.warp)}${row("ESTIMATED TRANSIT", L.travelTime ? L.travelTime(S.distance, S.warp) : "AVAILABLE AT HELM")}${row("HAZARDS", "CORRIDOR CLEAR")}<div class="actions">${btn("OPEN HELM", "open-helm")}${btn("PLOT SELECTED STAR", "star-course")}</div>`, "blue")}${panel("Gravimetric resolution", `${L.numberGrid()}${L.meter(92)}<p>Star positions and distances are a fictional training atlas. Drag and zoom never change real navigation.</p>`)}</div>`,
        );
      if (L.$("#star-map"))
        map = L.canvas("star-map", "map", {
          select: (s) => {
            selected = s;
            detail();
            L.audio.chirp();
          },
        });
      detail();
    },
  );
  function detail() {
    const d = L.$("#star-detail");
    if (!d) return;
    d.innerHTML = `<h4>${selected.name.toUpperCase()}</h4><div class="planet"></div>${row("SPECTRAL CLASS", selected.class)}${row("DISTANCE", selected.distance.toLocaleString() + " LY")}${row("POPULATION", selected.pop)}${row("PLANETS", selected.planets)}${row("SCAN RESOLUTION", "92.4%")}${L.meter(92)}`;
  }
  L.on("map-in", () => map?.zoom(1.2));
  L.on("map-out", () => map?.zoom(0.8));
  L.on("map-reset", () => map?.reset());
  L.on("map-scan", () => {
    map?.overlay();
    L.notify("Long-range sensor overlay toggled.", "SCI");
  });
  L.on("star-select", () => {
    selected = L.stars.find((s) => s.name === L.val("star-select")) || selected;
    detail();
  });
  L.on("star-scan", () => {
    const r = L.scan();
    if (r)
      L.notify(
        `${selected.name}: ${selected.planets} planets resolved. Detailed record saved.`,
        "SCI",
      );
  });
  L.on("star-course", () => {
    S.destination = selected.name;
    S.distance = selected.distance;
    L.go("navigation/plot");
    L.notify(
      "Stellar coordinates sent to helm. Confirm course before engaging.",
      "NAV",
    );
  });
  L.on("open-helm", () => L.go("navigation"));
})();
