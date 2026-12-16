(() => {
  const { state: S, panel, row, btn, select } = L;
  let safety = true;
  const library = [
    ["Orbital observatory", "Interactive stellar observation / 2 participants"],
    ["Dixon Hill / 1941", "Detective narrative / 4 participants"],
    ["Vulcan monastery", "Meditation and spatial reasoning / 1 participant"],
    ["Fair Haven", "Irish village / 12 participants"],
    ["Engineering training", "EPS containment exercises / 6 participants"],
  ];
  L.register(
    "holodeck",
    "HOLODECK",
    "HOLOGRAPHIC SYSTEMS / DECK 06",
    [
      ["library", "Program library"],
      ["matrix", "Holomatrix"],
      ["safety", "Safety protocols"],
    ],
    (sub) => {
      if (sub === "library")
        L.screen(
          `<div class="grid">${panel("Program library", library.map(([n, d], i) => `<article class="record"><h4>${n}</h4><p>${d}</p><button data-a="holo-start" data-program="${i}">LOAD / START PROGRAM</button></article>`).join(""), "blue")}${panel("Holodeck status", `${row("ACTIVE PROGRAM", S.holodeck || "NONE")}${row("SAFETY PROTOCOLS", safety ? "ENABLED" : "DISABLED")}${row("EMITTER COHERENCE", "99.6%")}${row("POWER ALLOCATION", "AUXILIARY BUS")}<div class="actions">${btn("END PROGRAM", "holo-end")}${btn("ARCH", "holo-arch")}</div>${L.numberGrid()}`)}</div>`,
        );
      else if (sub === "matrix")
        L.screen(
          `<div class="grid">${panel("Photonic matrix", `<canvas class="display" id="holo-chart"></canvas>${row("EMITTER NODES", "1248 ONLINE")}${row("PROGRAM", S.holodeck || "IDLE")}`, "blue")}${panel("Matrix operations", `${select("holo-detail", "Resolution", ["Standard", "High", "Ultra"], "High")}<div class="actions">${btn("RECOMPILE MATRIX", "holo-compile")}${btn("PURGE FRAGMENTATION", "holo-purge")}</div><p id="holo-result">Matrix stable.</p>`)}</div>`,
        );
      else
        L.screen(
          `<div class="grid">${panel("Safety interlocks", `${row("SAFETY", safety ? "ENABLED" : "DISABLED")}${row("INJURY PREVENTION", safety ? "ACTIVE" : "TRAINING OVERRIDE")}${row("EMERGENCY EXIT", "AVAILABLE")}<div class="actions">${btn(safety ? "DISABLE SAFETIES" : "RESTORE SAFETIES", "holo-safety")}${btn("EMERGENCY END", "holo-end")}</div>`, "red")}${panel("Operating protocol", `<p>Starting a program confirms the selected environment and safety state before allocating the simulated holomatrix. Safeties default on for every browser session.</p><p>No real environment, force field or hologram is created.</p>`)}</div>`,
        );
      if (L.$("#holo-chart")) L.canvas("holo-chart", "chart");
    },
  );
  L.on("holo-start", (b) => {
    const n = library[+b.dataset.program][0];
    L.sequence(
      "HOLODECK / " + n,
      [
        { label: "Confirm program selection: " + n },
        {
          label:
            "Safety protocols: " +
            (safety ? "ENABLED" : "DISABLED") +
            ". Confirm personnel are clear of emitter grid.",
        },
        { label: "Authorise holomatrix activation." },
      ],
      () => {
        S.holodeck = n;
        L.notify("Holodeck program running: " + n, "HOLO");
        L.render();
      },
      2,
    );
  });
  L.on("holo-end", () => {
    if (!L.guard(2)) return;
    S.holodeck = null;
    L.audio.cancel();
    L.notify("Holodeck program ended. Arch available.", "HOLO");
    L.render();
  });
  L.on("holo-arch", () =>
    L.notify(
      "Holodeck arch summoned. Exit and control interface available.",
      "HOLO",
    ),
  );
  L.on("holo-safety", () => {
    if (!safety) {
      safety = true;
      L.render();
      return;
    }
    L.sequence(
      "SAFETY OVERRIDE",
      [
        {
          label:
            "Disable simulated holodeck safeties? Command clearance required.",
        },
        {
          label: "Authorisation code",
          input: true,
          note: "Training code: HOLO-47",
          validate: (v) => v.toUpperCase() === "HOLO-47",
        },
      ],
      () => {
        safety = false;
        L.notify("Training safety override active.", "HOLO");
        L.render();
      },
      5,
    );
  });
  L.on("holo-compile", () => {
    if (!L.guard(2)) return;
    L.$("#holo-result").textContent =
      "Matrix recompiled at " +
      L.val("holo-detail") +
      " resolution. Coherence 99.9%.";
    L.notify("Holomatrix compiled.", "HOLO");
  });
  L.on("holo-purge", () => {
    if (!L.guard(2)) return;
    L.$("#holo-result").textContent =
      "Fragmentation purged. Emitter memory recovered: 0.8%. EMH matrix unaffected.";
  });
})();
