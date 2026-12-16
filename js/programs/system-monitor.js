(() => {
  const { panel, row, btn } = L;
  let frames = 0,
    last = performance.now(),
    fps = 0;
  const samples = [];
  L.register(
    "system-monitor",
    "SYSTEM MONITOR",
    "BROWSER TELEMETRY / REAL MEASUREMENTS",
    [
      ["overview", "Live telemetry"],
      ["capabilities", "Capabilities"],
      ["operations", "Operations log"],
    ],
    (sub) => {
      if (sub === "overview") {
        L.screen(
          `<div class="grid">${panel("Browser performance", `<div id="browser-metrics"></div><canvas class="display" id="performance-chart" style="height:190px" aria-label="Measured FPS, heap and network history"></canvas><small>Measured history: blue FPS (0–120), orange heap fraction, lilac downlink (0–10 Mbps). One sample/second; unavailable series are omitted.</small>`, "blue")}${panel("Hardware / network", `<div id="hardware-metrics"></div><div class="actions">${btn("REFRESH MEASUREMENTS", "monitor-refresh")}${btn("BATTERY TELEMETRY", "monitor-battery")}</div><div id="battery-metrics"></div><small>Unavailable APIs are reported as unavailable; CPU utilisation and total disk capacity are not exposed by browsers.</small>`)}</div>`,
        );
        let run = true,
          raf;
        function tick(now) {
          if (!run) return;
          frames++;
          if (now - last > 1000) {
            fps = Math.round((frames * 1000) / (now - last));
            frames = 0;
            last = now;
          }
          raf = requestAnimationFrame(tick);
        }
        raf = requestAnimationFrame(tick);
        L.cleanup(() => {
          run = false;
          cancelAnimationFrame(raf);
        });
        const update = () => {
          const mem = performance.memory,
            con = navigator.connection;
          samples.push([
            fps / 120,
            mem ? mem.usedJSHeapSize / mem.jsHeapSizeLimit : null,
            con?.downlink != null ? con.downlink / 10 : null,
          ]);
          if (samples.length > 60) samples.shift();
          L.$("#browser-metrics").innerHTML =
            row("FRAME RATE", fps ? fps + " FPS" : "SAMPLING") +
            row(
              "JS HEAP USED",
              mem
                ? Math.round(mem.usedJSHeapSize / 1048576) + " MB"
                : "UNAVAILABLE",
            ) +
            row(
              "JS HEAP LIMIT",
              mem
                ? Math.round(mem.jsHeapSizeLimit / 1048576) + " MB"
                : "UNAVAILABLE",
            ) +
            row("UPTIME", Math.round(performance.now() / 1000) + " SEC");
          L.$("#hardware-metrics").innerHTML =
            row(
              "LOGICAL CPU CORES",
              navigator.hardwareConcurrency || "UNAVAILABLE",
            ) +
            row(
              "DEVICE MEMORY",
              navigator.deviceMemory
                ? navigator.deviceMemory + " GB / APPROX."
                : "UNAVAILABLE",
            ) +
            row("NETWORK", con?.effectiveType || "UNAVAILABLE") +
            row(
              "DOWNLINK",
              con?.downlink ? con.downlink + " MBPS / ESTIMATE" : "UNAVAILABLE",
            ) +
            row(
              "CONNECTIVITY",
              navigator.onLine ? "BROWSER ONLINE SIGNAL" : "OFFLINE",
            ) +
            row("DISPLAY", `${screen.width} × ${screen.height}`);
        };
        update();
        const t = setInterval(update, 1000);
        L.cleanup(() => clearInterval(t));
        L.canvas("performance-chart", "telemetry", { samples: () => samples });
      } else if (sub === "capabilities")
        L.screen(
          panel(
            "Browser capability inventory",
            `${row("WEB AUDIO", window.AudioContext ? "AVAILABLE" : "UNAVAILABLE")}${row("SPEECH RECOGNITION", window.SpeechRecognition || window.webkitSpeechRecognition ? "AVAILABLE / PERMISSION REQUIRED" : "UNAVAILABLE")}${row("SPEECH SYNTHESIS", "speechSynthesis" in window ? "AVAILABLE" : "UNAVAILABLE")}${row("FULLSCREEN", document.fullscreenEnabled ? "AVAILABLE" : "UNAVAILABLE")}${row("BATTERY", "getBattery" in navigator ? "AVAILABLE / PERMISSION DEPENDENT" : "UNAVAILABLE")}${row("CANVAS", "AVAILABLE")}${row("STORAGE", navigator.cookieEnabled ? "LOCAL BROWSER PROFILE" : "MAY BE RESTRICTED")}<small>No fingerprint or metrics are sent to any server.</small>`,
            "blue",
          ),
        );
      else
        L.screen(
          panel(
            "Shipwide operations log",
            `<div class="actions">${btn("CLEAR OPERATIONS LOG", "ops-clear")}${btn("EXPORT LOG", "ops-export")}</div><div class="logbook">${L.state.logs.map((x) => `<p><b>${L.esc(x.time)} / ${L.esc(x.tag)}</b>${L.esc(x.text)}</p>`).join("") || "No operations recorded."}</div>`,
            "blue",
          ),
        );
    },
  );
  L.on("monitor-refresh", () => L.render());
  L.on("monitor-battery", async () => {
    const out = L.$("#battery-metrics");
    if (!navigator.getBattery) {
      out.textContent = "Battery API unavailable.";
      return;
    }
    try {
      const b = await navigator.getBattery();
      if (out.isConnected)
        out.innerHTML =
          row("BATTERY", Math.round(b.level * 100) + "%") +
          row("POWER SOURCE", b.charging ? "CHARGING / AC" : "BATTERY");
    } catch {
      if (out.isConnected)
        out.textContent = "Battery telemetry denied by browser.";
    }
  });
  L.on("ops-clear", () => {
    L.state.logs = [];
    L.render();
    L.notify("Operations log cleared.", "SYS");
  });
  L.on("ops-export", () =>
    L.download(
      "lcars-operations.json",
      JSON.stringify(L.state.logs, null, 2),
      "application/json",
    ),
  );
})();
