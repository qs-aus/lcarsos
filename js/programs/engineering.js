(() => {
  const { state: S, panel, row, meter, btn, input, select, val } = L;
  const tabs = [
    ["main", "Main console"],
    ["warp-core", "Warp core"],
    ["power", "Power / EPS"],
    ["shields", "Shields"],
    ["deflector", "Deflector"],
    ["structural", "Structure"],
    ["bio-neural", "Bio-neural"],
    ["damage-control", "Damage control"],
    ["diagnostics", "Diagnostics"],
  ];
  L.register(
    "engineering",
    "ENGINEERING",
    "PROPULSION / DECK 11",
    tabs,
    (sub) => {
      if (L.refScreen.show("engineering", sub) && sub === "main") return;
      if (sub === "warp-core")
        L.screen(
          `<div class="grid">${panel("Matter / antimatter reaction", `<div class="core-layout ${S.coreOnline ? "" : "offline"}"><div class="warp-core"></div><div>${row("CORE OUTPUT", S.coreOnline ? "92.8%" : "OFFLINE")}${row("MAGNETIC CONTAINMENT", S.containment.toFixed(1) + "%")}${meter(S.containment)}${input("intermix", "M/AM intermix ratio (%)", S.intermix, "range")}${row("MATTER / ANTIMATTER", S.intermix + " / " + (100 - S.intermix))}${row("DILITHIUM MATRIX", "99.2% INTEGRITY")}${row("FUEL RESERVE", "78.4%")}</div></div><div class="actions">${btn("APPLY INTERMIX", "intermix")}${btn("SIMULATE FLUCTUATION", "fluctuate")}</div>`, "blue", "01 / CORE")}${panel("Containment control", `<div class="ring animate">47</div>${row("FIELD STATUS", S.containment > 95 ? "STABLE" : "DEGRADED")}${row("REACTION CHAMBER", S.coreOnline ? "CONTAINED" : "EJECTED")}${row("EJECTION PORT", "ARMED / LOCKED")}<p>Simulation only. Ejection takes three explicit confirmations. Training code is displayed during authorisation.</p><div class="actions">${btn("EJECT WARP CORE", "eject", "danger")}${btn("RESTORE SIMULATION", "restore-core")}</div>`, "red", "02 / SAFETY")}</div>`,
        );
      else if (sub === "power")
        L.screen(
          `<div class="grid">${panel(
            "EPS distribution",
            Object.entries(S.power)
              .map(
                ([k, v]) =>
                  row(k.replace("lifeSupport", "LIFE SUPPORT"), v + "%") +
                  meter(v),
              )
              .join("") +
              `<small>TOTAL 100% · LIFE SUPPORT PROTECTED AT 20% MINIMUM</small>`,
            "blue",
          )}${panel("Transfer control", `<p>Transfers are atomic: reserve capacity and donor operating margins are checked before any value changes.</p>${select("power-target", "Receiving subsystem", ["shields", "propulsion", "sensors", "lifeSupport"], "shields")}${input("power-amount", "Transfer amount 1–20 percent", 5, "number")}<div class="actions">${btn("BEGIN POWER TRANSFER", "power-transfer")}${btn("EPS DIAGNOSTIC", "eps-diag")}</div>${L.numberGrid()}`)}</div>`,
        );
      else if (sub === "shields")
        L.screen(
          `<div class="grid">${panel("Six-sector deflector grid", S.shields.map((n, i) => row(["Forward", "Aft", "Port", "Starboard", "Dorsal", "Ventral"][i], n + "%") + meter(n)).join(""), "blue")}${panel("Shield control", `${select("shield-facing", "Facing", ["all", "forward", "aft", "port", "starboard", "dorsal", "ventral"], "all")}${input("shield-level", "Strength", 100, "range")}<div class="actions">${btn("APPLY STRENGTH", "shield-apply")}${btn("RAISE ALL", "shield-raise")}${btn("LOWER ALL", "shield-lower")}${btn("RECHARGE", "shield-raise")}</div>`)}</div>`,
        );
      else if (sub === "damage-control")
        L.screen(
          `<div class="grid">${panel("Damage control teams", ["Alpha / Deck 5", "Beta / Deck 7", "Gamma / Deck 11"].map((x, i) => row(x, S.damage[i] || "AVAILABLE")).join(""), "blue")}${panel(
            "Dispatch team",
            `${select(
              "damage-team",
              "Team",
              [
                ["0", "Alpha"],
                ["1", "Beta"],
                ["2", "Gamma"],
              ],
              "0",
            )}${select("damage-deck", "Assignment", ["Deck 5 EPS junction", "Deck 7 environmental", "Deck 11 containment"], "Deck 5 EPS junction")}<div class="actions">${btn("DISPATCH", "dispatch-team")}${btn("RECALL ALL", "recall-teams")}</div>`,
          )}</div>`,
        );
      else if (sub === "diagnostics")
        L.screen(
          `<div class="grid">${panel("Level 3 systems diagnostic", `${row("PROPULSION", S.coreOnline ? "PASS" : "OFFLINE")}${row("LIFE SUPPORT", "PASS")}${row("EPS CONSERVATION", Object.values(S.power).reduce((a, b) => a + b, 0) + "%")}${row("CONTAINMENT", S.containment + "%")}${row("COMPUTER CORE", "PASS")}<div class="actions">${btn("RUN DIAGNOSTIC", "diagnostic")}</div>`, "blue")}${panel("Diagnostic trace", `<div id="diagnostic-trace" class="terminal">READY\nAwaiting operator request.</div>`)}</div>`,
        );
      else {
        const config = {
          deflector: [
            "Navigational deflector",
            "Deflector resonance",
            "12.7 MHz",
            "Emitter alignment",
          ],
          structural: [
            "Structural integrity field",
            "SIF strength",
            "98.4%",
            "Inertial damping",
          ],
          "bio-neural": [
            "Bio-neural gel network",
            "Gel pack health",
            "99.1%",
            "Neural latency",
          ],
        }[sub];
        L.screen(
          `<div class="grid">${panel(config[0], `${L.ship()}${row(config[1], S[sub + "-value"] || config[2])}${row(config[3], "NOMINAL")}${meter(98)}${L.numberGrid()}`, "blue")}${panel("Subsystem controls", `${input("system-level", "Field / processing intensity", S[sub + "-level"] || 85, "range")}${select("system-mode", "Operating mode", ["Automatic", "Manual", "Maintenance"], "Automatic")}<div class="actions">${btn("APPLY PARAMETERS", "system-apply")}${btn("CALIBRATE", "system-calibrate")}${btn("ISOLATE FAULT", "system-isolate")}</div><p id="system-result">Select an operating mode and apply parameters. All readings are simulated.</p>`)}</div>`,
        );
      }
    },
  );
  L.on("power-transfer", () =>
    L.powerSequence(val("power-target"), +val("power-amount")),
  );
  L.on("eps-diag", () =>
    L.notify(
      "EPS node scan complete. Distribution 100%; no plasma leaks.",
      "ENG",
    ),
  );
  L.on("intermix", () => {
    if (!L.guard(3)) return;
    const n = +val("intermix");
    if (n < 40 || n > 60) throw Error("Unsafe intermix. Maintain 40–60%.");
    S.intermix = n;
    L.notify(`Intermix set to ${n}/${100 - n}.`, "ENG");
    L.render();
  });
  L.on("fluctuate", () => {
    if (!L.guard(3)) return;
    S.containment = 94 + Math.random() * 3;
    L.setAlert("blue");
    L.notify(
      "Containment fluctuation injected. Calibrate or restore the training simulation.",
      "ENG",
    );
    L.render();
  });
  L.on("restore-core", () => {
    if (!L.guard(5)) return;
    S.coreOnline = true;
    S.containment = 99.8;
    L.notify("Training core restored. Containment nominal.", "ENG");
    L.render();
  });
  L.on("eject", () =>
    L.sequence(
      "WARP CORE EJECTION",
      [
        {
          label: "Enter chief engineer authorisation code",
          input: true,
          note: "Training code: RHEE-47",
          validate: (v) => v.toUpperCase() === "RHEE-47",
        },
        {
          label:
            "Confirm: propulsion will be disabled and warp core marked ejected.",
        },
        { label: "FINAL CONFIRMATION — eject the simulated core?" },
      ],
      () => {
        S.coreOnline = false;
        S.engaged = false;
        S.warp = 0;
        L.setAlert("red");
        L.notify("Warp core ejected. Vessel on auxiliary power.", "ENG");
        L.render();
      },
      5,
    ),
  );
  const shields = (n) => {
    if (!L.guard(4)) return;
    S.shields.fill(n);
    L.notify(`All shields set to ${n}%.`, "TACT");
    L.render();
  };
  L.on("shield-raise", () => shields(100));
  L.on("shield-lower", () => shields(0));
  L.on("shield-apply", () => {
    if (!L.guard(4)) return;
    let n = +val("shield-level"),
      f = val("shield-facing");
    if (f === "all") S.shields.fill(n);
    else
      S.shields[
        ["forward", "aft", "port", "starboard", "dorsal", "ventral"].indexOf(f)
      ] = n;
    L.notify("Shield configuration applied.", "TACT");
    L.render();
  });
  L.on("dispatch-team", () => {
    if (!L.guard(3)) return;
    S.damage[val("damage-team")] = val("damage-deck");
    L.notify("Damage control team dispatched.", "ENG");
    L.render();
  });
  L.on("recall-teams", () => {
    if (!L.guard(3)) return;
    S.damage = {};
    L.render();
    L.notify("All teams recalled.", "ENG");
  });
  L.on("diagnostic", () => {
    if (!L.guard(3)) return;
    L.$("#diagnostic-trace").textContent =
      `SD ${L.sd()}\nEPS... PASS / 100%\nENVIRONMENT... PASS\nWARP CORE... ${S.coreOnline ? "PASS" : "OFFLINE"}\nCONTAINMENT... ${S.containment}%\nDIAGNOSTIC COMPLETE`;
    L.notify("Primary systems diagnostic complete.", "ENG");
  });
  L.on("system-apply", () => {
    if (!L.guard(3)) return;
    const sub = L.route.sub;
    S[sub + "-level"] = +val("system-level");
    S[sub + "-value"] = val("system-mode") + " / " + val("system-level") + "%";
    L.notify("Subsystem parameters applied.", "ENG");
    L.render();
  });
  L.on("system-calibrate", () => {
    if (!L.guard(3)) return;
    S.containment = 99.8;
    L.$("#system-result").textContent =
      "Calibration complete. Field alignment 99.8%; no faults.";
    L.notify("Calibration complete.", "ENG");
  });
  L.on("system-isolate", () => {
    if (!L.guard(3)) return;
    L.$("#system-result").textContent =
      "Faulty node isolated. Redundant pathway online at 85% throughput.";
    L.notify("Node isolated; redundant pathway active.", "ENG");
  });
})();
