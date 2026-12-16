(() => {
  const { state: S, panel, btn, input, row } = L;
  let source = "auto",
    busy = false;
  L.register(
    "computer",
    "COMPUTER",
    "MAIN COMPUTER / CORE 01",
    [
      ["interface", "Interface"],
      ["uplinks", "Remote uplinks"],
      ["voice", "Voice / audio"],
    ],
    (sub) => {
      if (sub === "interface")
        L.screen(
          `<div class="grid">${panel(
            "Request / response",
            `<div class="sources">${["auto", "stapi", "wikipedia", "weather"].map((x) => `<button data-a="computer-source" data-source="${x}" class="${source === x ? "active" : ""}">${x === "stapi" ? "Memory Alpha / STAPI" : x}</button>`).join("")}</div><div class="chat-history" id="chat-history">${S.chat
              .slice(-12)
              .map(
                (m) =>
                  `<div class="chat-entry ${m.who === "OPERATOR" ? "user" : ""}"><b>${m.who}</b>${L.esc(m.text)}</div>`,
              )
              .join(
                "",
              )}</div><form id="computer-form">${input("computer-query", "Ask the computer", "", "text")}<div class="actions"><button type="submit" ${busy ? "disabled" : ""}>TRANSMIT REQUEST</button>${btn("MICROPHONE", "voice")}${btn(S.speech ? "SPEAKER ON" : "SPEAKER OFF", "speech")}</div></form><p id="computer-response" aria-live="polite">${L.esc(S.lastResponse || "Awaiting a request.")}</p>`,
            "blue",
          )}${panel("Audio processing", `${L.wave()}${row("INPUT", "WAKE WORD: COMPUTER")}${row("RECOGNITION", "OPT-IN / BROWSER API")}${row("VOICE OUTPUT", S.speech ? "ENABLED" : "DISABLED")}${row("SOURCE", source.toUpperCase())}<div class="actions">${btn("CHECK UPLINKS", "open-uplinks")}${btn("VOICE CONTROLS", "open-voice")}</div><small>Waveform is a simulation, not microphone capture. External requests send your query to the selected public service.</small>`, "lilac")}</div>`,
        );
      else if (sub === "uplinks")
        L.screen(
          `<div class="grid">${panel("Remote reference network", `${row("STAPI", "NOT CHECKED")}${row("WIKIPEDIA", "NOT CHECKED")}${row("OPEN-METEO", "NOT CHECKED")}<div class="actions">${btn("TEST REACHABILITY", "uplink-check")}</div><div id="uplink-results" class="record-list"></div>`, "blue")}${panel("Provenance", `<p>STAPI provides Star Trek metadata, not a generative Memory Alpha assistant. Wikipedia returns article summaries. Open-Meteo provides current terrestrial weather after city geocoding. No API keys or ship connections.</p><p>Checks make real CORS requests with a 12-second timeout. Offline and unavailable services are reported without substituting fabricated answers.</p>`)}</div>`,
        );
      else
        L.screen(
          `<div class="grid">${panel("Voice interface", `${L.wave()}<p>Enable listening explicitly, then say “Computer” at the start of a request. A wake word alone arms the next complete utterance for eight seconds. Interim recognition results never execute commands.</p><div class="actions">${btn("ENABLE / STOP WAKE LISTENING", "voice")}${btn("SINGLE COMMAND", "voice-once")}${btn("STOP MICROPHONE", "voice-stop")}${btn(S.speech ? "SPEAKER ON" : "SPEAKER OFF", "speech")}</div>`, "blue")}${panel("Audio controls", `${input("volume", "Interface volume", Math.round(S.volume * 100), "range")}<div class="actions">${btn("SAVE VOLUME", "save-volume")}${btn(S.muted ? "UNMUTE" : "MUTE", "mute")}${btn("TEST CONFIRM CHORD", "sound-test")}</div><small>Browser microphone access may send audio to your browser vendor. This app stores no audio recordings.</small>`)}</div>`,
        );
      const form = L.$("#computer-form");
      if (form)
        form.onsubmit = async (e) => {
          e.preventDefault();
          const q = L.val("computer-query").trim();
          if (!q || busy) return;
          busy = true;
          L.$("#computer-response").textContent = "Querying " + source + "…";
          try {
            if (source === "auto") await L.command(q);
            else {
              S.chat.push({ who: "OPERATOR", text: q });
              let answer;
              if (source === "stapi") {
                const rs = await L.stapi("character", q);
                answer =
                  "STAPI: " +
                  (rs
                    .map(
                      (r) =>
                        `${r.name} · ${r.gender || "gender unspecified"} · UID ${r.uid}`,
                    )
                    .join("; ") || "No matching character metadata.");
              } else if (source === "wikipedia") {
                const r = await L.jsonFetch(
                  "https://en.wikipedia.org/api/rest_v1/page/summary/" +
                    encodeURIComponent(q),
                );
                answer = "Wikipedia: " + (r.extract || "No summary available.");
              } else {
                const g = await L.jsonFetch(
                  "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" +
                    encodeURIComponent(q),
                );
                const city = g.results?.[0];
                if (!city) throw Error("City not found. Enter a city name.");
                const r = await L.jsonFetch(
                  `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,wind_speed_10m,weather_code`,
                );
                answer = `Open-Meteo · ${city.name}, ${city.country} · ${r.current.time}: ${r.current.temperature_2m}°C; wind ${r.current.wind_speed_10m} km/h; WMO code ${r.current.weather_code}.`;
              }
              L.reply(answer);
            }
          } catch (err) {
            L.reply(
              `External source unavailable: ${err.message}. No cached answer substituted.`,
            );
          } finally {
            busy = false;
            if (L.route.id === "computer") L.render();
          }
        };
      const history = L.$("#chat-history");
      if (history) history.scrollTop = history.scrollHeight;
    },
  );
  L.on("computer-source", (b) => {
    source = b.dataset.source;
    L.render();
  });
  L.on("open-uplinks", () => L.go("computer/uplinks"));
  L.on("open-voice", () => L.go("computer/voice"));
  L.on("speech", () => {
    S.speech = !S.speech;
    if (!S.speech && "speechSynthesis" in window) speechSynthesis.cancel();
    L.notify(
      S.speech ? "Spoken responses enabled." : "Spoken responses disabled.",
    );
    L.render();
  });
  L.on("voice", () => L.voice(true));
  L.on("voice-once", () => L.voice(false));
  L.on("voice-stop", () => {
    L.stopVoice();
    L.notify("Microphone and channels closed.");
  });
  L.on("sound-test", () => L.audio.confirm());
  L.on("save-volume", () => {
    S.volume = +L.val("volume") / 100;
    L.save("volume", S.volume);
    L.audio.confirm();
    L.notify("Volume saved.");
  });
  L.on("mute", () => {
    S.muted = !S.muted;
    L.save("muted", S.muted);
    L.render();
  });
  L.on("uplink-check", async () => {
    const out = L.$("#uplink-results");
    out.textContent = "Testing actual CORS reachability…";
    const checks = await Promise.all(
      [
        ["STAPI", () => L.stapi("series", "Voyager")],
        [
          "WIKIPEDIA",
          () =>
            L.jsonFetch(
              "https://en.wikipedia.org/api/rest_v1/page/summary/Star_Trek",
            ),
        ],
        [
          "OPEN-METEO",
          () =>
            L.jsonFetch(
              "https://geocoding-api.open-meteo.com/v1/search?name=Paris&count=1",
            ),
        ],
      ].map(async ([name, fn]) => {
        const start = performance.now();
        try {
          await fn();
          return `${name}: REACHABLE · ${Math.round(performance.now() - start)}ms`;
        } catch (e) {
          return `${name}: UNAVAILABLE · ${e.message}`;
        }
      }),
    );
    if (out.isConnected)
      out.innerHTML = checks
        .map((x) => `<div class="record">${L.esc(x)}</div>`)
        .join("");
  });
})();
