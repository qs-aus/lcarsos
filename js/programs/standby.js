(() => {
  const { panel, btn } = L;
  L.register(
    "standby",
    "STANDBY",
    "CONSOLE POWER MANAGEMENT",
    [["standby", "Standby"]],
    () =>
      L.screen(
        panel(
          "Console standby",
          `<div class="big-clock">LCARS</div><p>Suspend the console to display a slowly drifting clock. Listening will stop. Resume with the on-screen control or Escape.</p><div class="actions">${btn("ENTER STANDBY", "suspend")}${btn("RETURN TO MAIN", "standby-main")}</div>`,
          "blue",
        ),
      ),
  );
  L.on("standby-main", () => L.go("home"));
})();
