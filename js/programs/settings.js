(() => {
  const { state: S, panel, row, btn, input, select, val } = L;
  const officers = [
    ["Ensign Mira Chen", 1, "CHEN-1"],
    ["Lieutenant Sera Venn", 2, "VENN-2"],
    ["Commander Tomas Rhee", 3, "RHEE-3"],
    ["Doctor Nia Sato", 4, "SATO-4"],
    ["Commander Imani Okafor", 5, "OKAFOR-5"],
  ];
  L.register(
    "settings",
    "STATUS / SETTINGS",
    "OPERATOR / CONSOLE CONFIGURATION",
    [
      ["status", "System status"],
      ["access", "Clearance login"],
      ["preferences", "Preferences"],
      ["about", "About"],
    ],
    (sub) => {
      if (sub === "status")
        L.screen(
          `<div class="grid">${panel("Console status", `${row("INTERFACE", S.theme.toUpperCase())}${row("CLEARANCE", "LEVEL " + S.clearance)}${row("SOUND", S.muted ? "MUTED" : Math.round(S.volume * 100) + "%")}${row("LOCAL RECORDS", S.localRecords.length)}${row("VIRTUAL FILES", Object.keys(S.files).length)}${row("SYSTEM", "LCARS 47 / ONLINE")}<div class="actions">${btn("RUN DIAGNOSTIC", "settings-diagnostic")}${btn("SYSTEM MONITOR", "settings-monitor")}</div>`, "blue")}${panel("Session control", `<div class="actions">${btn("SUSPEND", "suspend")}${btn("FULL SCREEN", "fullscreen")}${btn("SHUTDOWN", "shutdown", "danger")}</div><p>Suspending and shutdown stop microphone listening. Saved notes, files, themes and audio preferences remain in this browser.</p>${L.numberGrid()}`)}</div>`,
        );
      else if (sub === "access")
        L.screen(
          `<div class="grid">${panel(
            "Operator authorisation",
            `${row("ACTIVE LEVEL", S.clearance)}<p>Clearance profiles are training controls, not real authentication. Select an officer, then enter the displayed code in the staged login.</p>${select(
              "access-officer",
              "Officer",
              officers.map(([n, l]) => [String(l), n + " / L" + l]),
              String(S.clearance),
            )}<div class="actions">${btn("BEGIN CLEARANCE LOGIN", "access-login")}${btn("GUEST / LEVEL 1", "access-guest")}</div>`,
            "blue",
          )}${panel("Training code directory", officers.map(([n, l, c]) => row(n, c)).join("") + `<small>Level 2: personnel and scans. Level 3: engineering and power. Level 4: medical and tactical. Level 5: command protocols and red alert.</small>`)}</div>`,
        );
      else if (sub === "preferences")
        L.screen(
          `<div class="grid">${panel("Display preferences", `${row("PALETTE", S.theme.toUpperCase())}<div class="actions">${btn("SWITCH TNG / VOYAGER", "theme")}${btn("ON-SCREEN KEYBOARD", "keyboard")}</div><small>Reduced motion follows your operating-system preference. Theme and audio settings are persisted.</small>`, "blue")}${panel("Audio preferences", `${input("volume", "Volume", Math.round(S.volume * 100), "range")}<div class="actions">${btn("SAVE VOLUME", "save-volume")}${btn(S.muted ? "UNMUTE" : "MUTE", "mute")}${btn("TEST AUDIO", "sound-test")}</div>`)}</div>`,
        );
      else
        L.screen(
          panel(
            "LCARS OS / Wayfarer",
            `<p>An original fan-built, browser-based TNG/Voyager-inspired starship simulation. Not an actual operating system, Starfleet network, or proprietary LCARS47 software reproduction. Ship operations, personnel, clearances and sensors are fictional.</p><p>Live external services: STAPI metadata, Wikipedia summaries, Open-Meteo weather. Queries are sent only when requested. No API keys, tracking or backend.</p><p>Sound files supplied by the repo owner. Antonio typeface by Vernon Adams, licensed under the SIL Open Font License. Star Trek and related names belong to their respective owners. No reference-site code or copyrighted screenshots are used in the interface.</p><div class="actions">${btn("KEYBOARD SHORTCUTS", "settings-shortcuts")}${btn("DATABASE", "settings-database")}</div>`,
            "blue",
          ),
        );
    },
  );
  L.on("access-login", () => {
    const level = +val("access-officer"),
      officer = officers.find((x) => x[1] === level);
    L.sequence(
      "CLEARANCE LOGIN",
      [
        {
          label: "Select officer profile",
          options: [[String(level), officer[0] + " / L" + level]],
        },
        {
          label: "Enter officer authorisation code",
          input: true,
          note: "Training code: " + officer[2],
          validate: (v) => v.toUpperCase() === officer[2],
        },
      ],
      () => {
        S.clearance = level;
        L.save("clearance", level);
        L.$("#clearance-label").textContent = String(level).padStart(2, "0");
        L.notify("Training clearance set to level " + level, "AUTH");
        L.render();
      },
    );
  });
  L.on("access-guest", () => {
    S.clearance = 1;
    L.save("clearance", 1);
    L.$("#clearance-label").textContent = "01";
    L.notify("Guest training profile active.", "AUTH");
    L.render();
  });
  L.on("settings-diagnostic", () => L.command("run diagnostics"));
  L.on("settings-monitor", () => L.go("system-monitor"));
  L.on("settings-shortcuts", () => L.go("access-terminal/shortcuts"));
  L.on("settings-database", () => L.go("database"));
})();
