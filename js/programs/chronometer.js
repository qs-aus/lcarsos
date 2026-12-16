(() => {
  const { panel, row, btn, input, val } = L;
  const timers = [];
  let timerId = 0;
  setInterval(() => {
    const now = Date.now();
    for (const t of timers)
      if (!t.fired && t.end <= now) {
        t.fired = true;
        L.audio.confirm();
        L.notify("ALARM: " + t.label, "TIME");
      }
  }, 500);
  L.register(
    "chronometer",
    "CHRONOMETER",
    "TEMPORAL OPERATIONS",
    [
      ["clocks", "World clocks"],
      ["converter", "Stardate converter"],
      ["timers", "Timers / alarms"],
    ],
    (sub) => {
      if (sub === "clocks") {
        L.screen(
          `<div class="grid">${panel("Shipboard chronometer", `<div class="big-clock" id="chrono-clock"></div><div class="readout" id="chrono-sd"></div>${row("TIMEBASE", "LOCAL BROWSER CLOCK")}`, "blue")}${panel("Terrestrial time zones", `<div id="world-clocks"></div><small>World clocks use IANA zones and browser Intl formatting, including daylight saving time.</small>`)}</div>`,
        );
        const tick = () => {
          const d = new Date();
          L.$("#chrono-clock").textContent = d.toLocaleTimeString("en-GB", {
            hour12: false,
          });
          L.$("#chrono-sd").textContent = "SD " + L.sd(d);
          L.$("#world-clocks").innerHTML = [
            ["UTC", "UTC"],
            ["San Francisco", "America/Los_Angeles"],
            ["Paris", "Europe/Paris"],
            ["Tokyo", "Asia/Tokyo"],
            ["Sydney", "Australia/Sydney"],
          ]
            .map(([n, z]) =>
              row(
                n,
                d.toLocaleTimeString("en-GB", { timeZone: z, hour12: false }),
              ),
            )
            .join("");
        };
        tick();
        const t = setInterval(tick, 1000);
        L.cleanup(() => clearInterval(t));
      } else if (sub === "converter")
        L.screen(
          `<div class="grid">${panel("Date → stardate", `${input("stardate-date", "UTC date / time", new Date().toISOString().slice(0, 16), "datetime-local")}<div class="actions">${btn("CONVERT DATE", "stardate-convert")}</div><div id="stardate-result" class="readout"></div><small>Consistent simulator convention: SD 41000 at 1987-01-01 UTC; 1,000 units per Julian year. Not a unique canonical Star Trek dating system.</small>`, "blue")}${panel("Stardate → date", `${input("stardate-number", "Stardate", L.sd(), "number")}<div class="actions">${btn("CONVERT STARDATE", "date-convert")}</div><p id="date-result"></p>`)}</div>`,
        );
      else {
        L.screen(
          `<div class="grid">${panel("Countdown timer", `${input("timer-label", "Alarm label", "Bridge watch")}${input("timer-seconds", "Duration / seconds", 60, "number")}<div class="actions">${btn("START TIMER", "timer-start")}</div>${input("alarm-time", "Alarm / local time", "", "datetime-local")}<div class="actions">${btn("SET ALARM", "alarm-set")}</div><small>Timers continue while changing programs, but require this browser tab to remain open. Background tabs can delay alarms.</small>`, "blue")}${panel("Active timers", `<div id="timers-list"></div>`)}</div>`,
        );
        const tick = () => {
          const out = L.$("#timers-list");
          if (out)
            out.innerHTML =
              timers
                .map(
                  (t) =>
                    `<div class="alarm-item"><span>${L.esc(t.label)} / ${t.fired ? "COMPLETE" : Math.max(0, Math.ceil((t.end - Date.now()) / 1000)) + "s"}</span><button data-a="timer-remove" data-id="${t.id}">REMOVE</button></div>`,
                )
                .join("") || "No timers.";
        };
        tick();
        const t = setInterval(tick, 500);
        L.cleanup(() => clearInterval(t));
      }
    },
  );
  L.on("stardate-convert", () => {
    const d = new Date(val("stardate-date") + "Z");
    if (!Number.isFinite(d.getTime())) throw Error("Enter a valid UTC date.");
    L.$("#stardate-result").textContent = "SD " + L.sd(d);
  });
  L.on("date-convert", () => {
    const n = +val("stardate-number"),
      d = new Date(Date.UTC(1987, 0, 1) + (n - 41000) * 31557600);
    if (!Number.isFinite(d.getTime())) throw Error("Invalid stardate.");
    L.$("#date-result").textContent = d.toISOString();
  });
  L.on("timer-start", () => {
    const s = +val("timer-seconds");
    if (!Number.isFinite(s) || s < 1 || s > 86400)
      throw Error("Timer duration must be 1–86,400 seconds.");
    timers.push({
      id: ++timerId,
      label: val("timer-label") || "Timer",
      end: Date.now() + s * 1000,
      fired: false,
    });
    L.audio.chirp(1);
    L.render();
  });
  L.on("alarm-set", () => {
    const end = new Date(val("alarm-time")).getTime();
    if (!Number.isFinite(end) || end <= Date.now())
      throw Error("Choose a future alarm time.");
    timers.push({
      id: ++timerId,
      label: val("timer-label") || "Alarm",
      end,
      fired: false,
    });
    L.render();
  });
  L.on("timer-remove", (b) => {
    const i = timers.findIndex((t) => t.id === +b.dataset.id);
    if (i >= 0) timers.splice(i, 1);
    L.audio.cancel();
    L.render();
  });
})();
