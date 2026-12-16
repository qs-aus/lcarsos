(() => {
  const { panel, row, btn, state: S } = L;
  L.register(
    "home",
    "MASTER SITUATION DISPLAY",
    "COMMAND / DECK 01",
    [],
    () => {
      const menu = Object.entries(L.programs).filter(
        ([id]) =>
          ![
            "home",
            "standby",
            "settings",
            "crew",
            "personal-log",
            "access-terminal",
            "stations",
          ].includes(id),
      );
      L.screen(
        `<div class="clock-row"><div><small>SHIPBOARD TIME / LOCAL</small><div class="big-clock" id="home-clock"></div></div><div class="clock-date"><span id="home-day"></span><strong id="home-date"></strong><small id="home-stardate"></small></div></div><div class="home-grid"><div class="home-left">${panel("LCARS resource monitor", `<div class="resource-bars">${["CPU", "RAM", "DISK", "POWER", "NET"].map((x, i) => `<div class="resource"><span id="res-${i}">${[24, 38, 12, 93, 99][i]}%</span><div class="track"><i id="bar-${i}" style="height:${[24, 38, 12, 93, 99][i]}%"></i></div><span>${x}</span></div>`).join("")}</div><small>SIMULATED SHIP LOAD · REAL BROWSER DATA IN SYSTEM MONITOR</small>`, "blue", "01 / SYSTEMS")}${panel("Ship systems overview", `${L.ship()}<div class="grid equal"><div>${row("CORE", S.coreOnline ? "ONLINE" : "OFFLINE")}${row("DEFLECTORS", Math.round(S.shields.reduce((a, b) => a + b) / 6) + "%")}</div><div>${row("LIFE SUPPORT", "NOMINAL")}${row("ALERT", S.alert === "normal" ? "GREEN" : S.alert.toUpperCase())}</div></div>`, "", "02 / MSD")}</div>${panel("Program access", `<div class="program-menu">${menu.map(([id, p], i) => `<button data-go="${id}">${p.name.replace(" / HELM", "")} <b>${String(i + 1).padStart(2, "0")}</b></button>`).join("")}</div>`, "lilac", "DIRECT ACCESS / " + menu.length)}</div><div class="actions">${btn("CREW MANIFEST", "home-crew")}${btn("PERSONAL LOG", "home-log")}${btn("COMMAND ROUTING", "home-stations")}${btn("ACCESS TERMINAL", "home-access")}</div>`,
      );
      const tick = () => {
        const d = new Date();
        L.$("#home-clock").textContent = d.toLocaleTimeString("en-GB", {
          hour12: false,
        });
        L.$("#home-day").textContent = d
          .toLocaleDateString("en-GB", { weekday: "long" })
          .toUpperCase();
        L.$("#home-date").textContent = d
          .toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
          .toUpperCase();
        L.$("#home-stardate").textContent = "STARDATE " + L.sd(d);
        [24, 38, 12, 93, 99].forEach((n, i) => {
          let v = Math.min(
            100,
            Math.max(0, Math.round(n + Math.random() * 4 - 2)),
          );
          L.$("#res-" + i).textContent = v + "%";
          L.$("#bar-" + i).style.height = v + "%";
        });
      };
      tick();
      const t = setInterval(tick, 1000);
      L.cleanup(() => clearInterval(t));
    },
  );
  L.on("home-access", () => L.go("access-terminal"));
  L.on("home-crew", () => L.go("crew"));
  L.on("home-log", () => L.go("personal-log"));
  L.on("home-stations", () => L.go("stations"));
})();
