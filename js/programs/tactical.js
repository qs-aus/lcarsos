(() => {
  const { state: S, panel, row, btn, select, input, val } = L;
  let weapon = "Phasers";
  L.register(
    "tactical",
    "TACTICAL",
    "DEFENSIVE SYSTEMS / DECK 01",
    [
      ["main", "Tactical analysis"],
      ["defense", "Defense"],
      ["weapons", "Weapons"],
      ["alerts", "Alert conditions"],
      ["destruct", "Command protocols"],
    ],
    (sub) => {
      if (L.refScreen.show("tactical", sub) && sub === "main") return;
      if (sub === "defense")
        L.screen(
          `<div class="grid">${panel("Tactical situation", `<canvas class="display" id="tactical-scan" aria-label="Simulated tactical radar"></canvas>${row("TARGET LOCK", S.target || "NONE")}<div class="actions">${btn("ACQUIRE TARGET", "target-lock")}${btn("RELEASE LOCK", "target-release")}</div>`, "blue")}${panel("Defensive systems", S.shields.map((n, i) => row(["FORWARD", "AFT", "PORT", "STARBOARD", "DORSAL", "VENTRAL"][i], n + "%") + L.meter(n)).join("") + `<div class="actions">${btn("RAISE SHIELDS", "tactical-shields")}${btn("SHIELD CONTROL", "tactical-control")}</div>`)}</div>`,
        );
      else if (sub === "weapons")
        L.screen(
          `<div class="grid">${panel("Weapons control", `${select("weapon-select", "Weapon system", ["Phasers", "Photon torpedo"], weapon)}${row("PHASER CAPACITOR", S.phaser + "%")}${L.meter(S.phaser)}${row("TORPEDO INVENTORY", S.torpedoes)}${row("TARGET", S.target || "NO TARGET")}<div class="actions">${btn("TARGET LOCK", "target-lock")}${btn("FIRE SIMULATED WEAPON", "weapon-fire", "danger")}${btn("RECHARGE CAPACITORS", "phaser-recharge")}</div>`, "red")}${panel("Training range", `<p>All contacts and weapons are simulated. No real network or hardware is connected. Target lock and fire each require a multi-step authorisation.</p>${L.ship()}${row("FIRING SOLUTION", S.target ? "VALID / SIMULATION" : "LOCK REQUIRED")}`, "blue")}</div>`,
        );
      else if (sub === "alerts")
        L.screen(
          `<div class="grid">${panel("Shipwide alert control", `${row("CURRENT CONDITION", S.alert === "normal" ? "GREEN" : S.alert.toUpperCase())}<div class="actions">${btn("GREEN / STAND DOWN", "alert-green")}${btn("YELLOW ALERT", "alert-yellow")}${btn("RED ALERT", "alert-red", "danger")}${btn("BLUE ALERT", "alert-blue")}</div><p>Red requires level 5; blue requires level 2. Staged conditions are applied only after final authorisation.</p>`, "red")}${panel("Readiness", `${row("SHIELDS", Math.round(S.shields.reduce((a, b) => a + b) / 6) + "%")}${row("CONTAINMENT", S.containment + "%")}${row("WEAPONS", "TRAINING MODE")}${row("CREW", "642 / ACCOUNTED FOR")}${L.numberGrid()}`, "blue")}</div>`,
        );
      else
        L.screen(
          `<div class="grid">${panel("Self-destruct protocol", `${row("STATUS", S.destruct ? "COUNTDOWN ACTIVE" : "INACTIVE")}<p>Fictional training sequence. Three officer codes arm a 60-second countdown. Abort at any time using ABORT-47. No files or data are deleted.</p><div class="actions">${btn("INITIATE SELF-DESTRUCT", "destruct-arm", "danger")}${btn("ABORT COUNTDOWN", "destruct-abort")}</div><div class="readout" id="destruct-clock"></div>`, "red")}${panel("Command safeguards", `${row("COMMAND", "OKAFOR / L5")}${row("ENGINEERING", "RHEE / L3")}${row("MEDICAL", "SATO / L3")}<small>Codes are visible because this is a local training simulator, not real authentication.</small>`)}</div>`,
        );
      if (L.$("#tactical-scan")) L.canvas("tactical-scan", "scan");
      if (L.$("#destruct-clock")) {
        const tick = () => {
          const d = L.$("#destruct-clock");
          if (d)
            d.textContent = S.destruct
              ? Math.max(0, Math.ceil((S.destruct - Date.now()) / 1000)) +
                " SEC"
              : "DISARMED";
        };
        tick();
        const t = setInterval(tick, 250);
        L.cleanup(() => clearInterval(t));
      }
    },
  );
  L.on("target-lock", () =>
    L.sequence(
      "TACTICAL TARGET LOCK",
      [
        {
          label: "Select training contact",
          options: [
            "CT-743 / Drone Alpha",
            "CT-744 / Drone Beta",
            "CT-745 / Drone Gamma",
          ],
        },
        { label: "Confirm sensor correlation and target lock." },
      ],
      (v) => {
        S.target = v[0];
        L.notify("Target locked: " + S.target, "TACT");
        L.render();
      },
      4,
    ),
  );
  L.on("target-release", () => {
    if (!L.guard(4)) return;
    S.target = null;
    L.notify("Target lock released.", "TACT");
    L.render();
  });
  L.on("weapon-fire", () => {
    if (!S.target) throw Error("Acquire a target lock first.");
    weapon = val("weapon-select") || weapon;
    L.sequence(
      "FIRE / " + weapon,
      [
        { label: `Confirm training target: ${S.target}` },
        {
          label: "Weapon release code",
          input: true,
          note: "Training code: FIRE-47",
          validate: (v) => v.toUpperCase() === "FIRE-47",
        },
        { label: "Final confirmation. Fire simulated weapon?" },
      ],
      () => {
        if (weapon === "Phasers") {
          if (S.phaser < 20)
            throw Error("Insufficient phaser charge. Recharge first.");
          S.phaser -= 20;
        } else {
          if (!S.torpedoes) throw Error("No torpedoes remaining.");
          S.torpedoes--;
        }
        L.notify(
          weapon + " fired at " + S.target + ". Training contact hit.",
          "TACT",
        );
        L.render();
      },
      4,
    );
  });
  L.on("phaser-recharge", () => {
    if (!L.guard(4)) return;
    S.phaser = 100;
    L.notify("Phaser capacitors recharged.", "TACT");
    L.render();
  });
  L.on("tactical-shields", () => {
    if (!L.guard(4)) return;
    S.shields.fill(100);
    L.render();
    L.notify("Shields raised.", "TACT");
  });
  L.on("tactical-control", () => L.go("engineering/shields"));
  L.on("alert-red", () => L.alertSequence("red"));
  L.on("alert-blue", () => L.alertSequence("blue"));
  L.on("alert-green", () => {
    L.setAlert("normal");
    L.render();
  });
  L.on("alert-yellow", () =>
    L.sequence(
      "YELLOW ALERT",
      [
        { label: "Confirm heightened readiness condition." },
        { label: "Authorise yellow alert." },
      ],
      () => {
        L.setAlert("yellow");
        L.render();
      },
      3,
    ),
  );
  L.on("destruct-arm", () => {
    if (S.destruct) throw Error("Countdown already active. Abort first.");
    L.sequence(
      "SELF-DESTRUCT / TRAINING",
      [
        {
          label: "Command officer authorisation",
          input: true,
          note: "Imani Okafor: OKAFOR-47",
          validate: (v) => v.toUpperCase() === "OKAFOR-47",
        },
        {
          label: "Chief engineer authorisation",
          input: true,
          note: "Tomas Rhee: RHEE-47",
          validate: (v) => v.toUpperCase() === "RHEE-47",
        },
        {
          label: "Medical officer authorisation",
          input: true,
          note: "Nia Sato: SATO-47",
          validate: (v) => v.toUpperCase() === "SATO-47",
        },
        {
          label:
            "FINAL CONFIRMATION: arm 60-second simulated countdown. Abort code ABORT-47.",
        },
      ],
      () => {
        S.destruct = Date.now() + 60000;
        L.setAlert("red");
        L.notify(
          "Self-destruct training countdown armed. ABORT-47 cancels.",
          "CMD",
        );
        L.render();
      },
      5,
    );
  });
  L.on("destruct-abort", () => {
    if (!S.destruct) throw Error("No active countdown.");
    L.sequence(
      "ABORT SELF-DESTRUCT",
      [
        {
          label: "Enter abort code",
          input: true,
          note: "Abort code: ABORT-47",
          validate: (v) => v.toUpperCase() === "ABORT-47",
        },
      ],
      () => {
        S.destruct = null;
        L.audio.cancel();
        L.notify("Self-destruct countdown aborted.", "CMD");
        L.render();
      },
      5,
    );
  });
})();
