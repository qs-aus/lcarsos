/* Bootstrap only. Programs live in js/programs; classic scripts deliberately support file://. */
(() => {
  const { state: S, on } = L;
  document.body.dataset.theme = S.theme;
  const primary = [
    ["home", "MAIN DISPLAY"],
    ["engineering", "ENGINEERING"],
    ["computer", "COMPUTER"],
    ["astrometrics", "ASTROMETRICS"],
    ["navigation", "NAVIGATION"],
    ["tactical", "TACTICAL"],
    ["medical", "SICKBAY"],
    ["database", "DATABASE"],
    ["communications", "COMMS"],
    ["science", "SCIENCE"],
    ["files", "FILES"],
    ["terminal", "TERMINAL"],
  ];
  L.$("#rail-nav").innerHTML = primary
    .filter(([id]) => L.programs[id])
    .map(
      ([id, n], i) =>
        `<button data-go="${id}"><b>${String(i + 1).padStart(2, "0")}</b>${n}</button>`,
    )
    .join("");
  const update = () => {
    const d = new Date();
    L.$("#header-time").textContent =
      `${d.toLocaleTimeString("en-GB", { hour12: false })} · ${d.toLocaleDateString("en-GB").toUpperCase()} · SD ${L.sd(d)} · NX-74209 · DECK 1`;
    L.$("#clearance-label").textContent = String(S.clearance).padStart(2, "0");
    L.$(".standby-clock").textContent = d.toLocaleTimeString("en-GB", {
      hour12: false,
    });
    if (S.destruct) {
      const remaining = Math.max(
        0,
        Math.ceil((S.destruct - Date.now()) / 1000),
      );
      L.$("#ticker").textContent =
        `SELF-DESTRUCT SIMULATION / ${remaining} SECONDS / ABORT CODE: ABORT-47`;
      if (remaining === 0) {
        S.destruct = null;
        S.coreOnline = false;
        L.notify(
          "Self-destruct simulation completed. Reset core in Engineering.",
          "SIM",
        );
        L.go("engineering/warp-core");
      } else if (remaining < 11) L.audio.chirp(3);
    }
  };
  update();
  setInterval(update, 1000);
  L.$("#initialise").onclick = async () => {
    const b = L.$("#initialise");
    b.disabled = true;
    L.$("#boot").classList.add("booting");
    L.$("#boot-text").textContent =
      "INITIALISING CORE · RESTORING PERSONAL RECORDS · LINKING STATIONS";
    await L.audio.init();
    L.audio.boot();
    setTimeout(() => {
      L.$("#boot").hidden = true;
      L.render();
      L.log("Command network online. Local starship simulation ready.", "BOOT");
    }, 1400);
  };
  L.$("#command-form").onsubmit = async (e) => {
    e.preventDefault();
    const v = L.val("command-input");
    L.$("#command-input").value = "";
    try {
      await L.command(v);
    } catch (err) {
      L.reply(err.message);
    }
  };
  on("theme", () => {
    S.theme = S.theme === "tng" ? "voyager" : "tng";
    document.body.dataset.theme = S.theme;
    L.save("theme", S.theme);
    L.notify(S.theme.toUpperCase() + " interface palette selected.");
  });
  on("fullscreen", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      L.notify("Fullscreen unavailable in this browser context.");
    }
  });
  on("suspend", () => {
    L.stopVoice();
    L.$("#standby").hidden = false;
    L.log("Console suspended. Microphone closed.", "SYS");
  });
  on("resume", () => {
    L.$("#standby").hidden = true;
    L.audio.confirm();
  });
  on("menu", () => {
    const open = L.$(".rail").classList.toggle("open");
    L.$(".mobile-menu").setAttribute("aria-expanded", String(open));
  });
  on("shutdown", () =>
    L.sequence(
      "SHUT DOWN CONSOLE",
      [
        {
          label:
            "Close shipboard console? Your saved files and records will be retained.",
        },
      ],
      () => {
        L.stopVoice();
        L.audio.cancel();
        L.$("#boot").hidden = false;
        L.$("#initialise").disabled = false;
        L.$("#initialise").textContent = "TOUCH TO REINITIALISE";
        L.$("#boot-text").textContent =
          "COMPUTER TERMINATED · RECORDS RETAINED";
      },
    ),
  );
  window.addEventListener("hashchange", L.render);
  document.addEventListener("keydown", (e) => {
    const typing = e.target.matches("input,textarea,select");
    if (e.key === "Escape") {
      L.$("#keyboard-panel").hidden = true;
      if (!L.$("#standby").hidden) L.$("#standby").hidden = true;
    }
    if (typing || L.$("#sequence").open || !L.$("#boot").hidden) return;
    if (e.key === "/") {
      e.preventDefault();
      L.$("#command-input").focus();
    }
    if (e.altKey) {
      const map = {
        h: "home",
        e: "engineering",
        c: "computer",
        n: "navigation",
        d: "database",
        s: "settings",
      };
      if (map[e.key.toLowerCase()]) {
        e.preventDefault();
        L.go(map[e.key.toLowerCase()]);
      }
    }
    if (e.key === " " && L.route.id === "standby") {
      e.preventDefault();
      L.$("#standby").hidden = true;
      L.go("home");
    }
  });
  L.render();
})();
