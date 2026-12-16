(() => {
  const { state: S, panel, row, btn, select, val } = L;
  L.register(
    "stations",
    "COMMAND NETWORK",
    "STATION ROUTING / LOCAL SIMULATION",
    [
      ["routing", "Route commands"],
      ["configuration", "Console profiles"],
    ],
    (sub) => {
      L.screen(
        `<div class="grid">${panel("Connected endpoints", LCARS_DEVICES.map((d) => row(d.name, `L${d.clearance} / ${S.clearance >= d.clearance ? "ONLINE" : "LOCKED"}`)).join(""), "blue")}${panel(
          sub === "routing" ? "Command router" : "Configure endpoint",
          `${select(
            "station-device",
            "Endpoint",
            LCARS_DEVICES.map((d) => [d.id, d.name]),
            S.stations.activeTarget || "helm",
          )}${
            sub === "configuration"
              ? select(
                  "station-profile",
                  "Console profile",
                  LCARS_PROFILES.map((p) => [
                    p.id,
                    `${p.name} / L${p.clearance}`,
                  ]),
                  "operations",
                )
              : select(
                  "station-command",
                  "Command",
                  ["status", "scan", "diagnostic", "shields"],
                  "status",
                )
          }<div class="actions">${btn(sub === "routing" ? "DISPATCH COMMAND" : "APPLY CONFIGURATION", sub === "routing" ? "station-route" : "station-configure")}</div><div id="station-output" class="record">Select a station. Endpoint and command clearance are checked independently.</div>`,
        )}</div>`,
      );
    },
  );
  L.on("station-route", () =>
    L.command(`route ${val("station-command")} to ${val("station-device")}`),
  );
  L.on("station-configure", () => {
    const d = LCARS_DEVICES.find((d) => d.id === val("station-device")),
      p = LCARS_PROFILES.find((p) => p.id === val("station-profile"));
    if (!L.guard(Math.max(d.clearance, p.clearance))) return;
    S.stations[d.id] = p.id;
    S.stations.activeTarget = d.id;
    L.save("stations", S.stations);
    L.$("#station-output").textContent = `${d.name} configured for ${p.name}.`;
    L.notify("Console configuration saved.", "ROUTE");
  });
})();
