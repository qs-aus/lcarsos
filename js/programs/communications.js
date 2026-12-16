(() => {
  const { state: S, panel, row, btn, input, field, select, val, esc } = L;
  let freq = 47.1,
    relay = "Kestrel relay 01",
    hail = false;
  L.register(
    "communications",
    "COMMUNICATIONS",
    "SUBSPACE / DECK 06",
    [
      ["channels", "Hailing frequencies"],
      ["queue", "Message queue"],
      ["combadge", "Combadge"],
      ["relay", "Subspace relay"],
    ],
    (sub) => {
      if (sub === "channels")
        L.screen(
          `<div class="grid">${panel("Hailing control", `${L.wave()}${input("hailing-frequency", "Subspace frequency / MHz", freq, "number")}${select("hailing-recipient", "Recipient", ["Starfleet Command", "Kestrel station", "Unknown vessel", "Away team"], "Starfleet Command")}<div class="actions">${btn(hail ? "CLOSE HAIL" : "OPEN HAIL", "hail-toggle")}${btn("SEND IDENTIFICATION", "hail-id")}</div>${row("CHANNEL", hail ? "OPEN / SIMULATED" : "CLOSED")}${row("ENCRYPTION", "SIMULATED / NOT A REAL LINK")}`, "blue")}${panel("Subspace traffic", `${row("RELAY", relay)}${row("MESSAGE QUEUE", S.messages.filter((m) => m.status === "QUEUED").length)}${row("COMBADGE", S.channel || "CLOSED")}<small>All ship communication is local simulation. No message is transmitted to any external recipient.</small>${L.numberGrid()}`)}</div>`,
        );
      else if (sub === "queue")
        L.screen(
          `<div class="grid">${panel("Compose transmission", `${input("message-to", "Recipient", "STARFLEET COMMAND")}${field("message-body", "Message")}<div class="actions">${btn("QUEUE TRANSMISSION", "message-queue")}${btn("PROCESS QUEUE", "message-process")}</div>`, "blue")}${panel("Outgoing message queue", `<div class="record-list">${S.messages.map((m) => `<article class="record"><h4>${esc(m.to)}</h4><small>${esc(m.status)} / ${esc(m.time)}</small><p>${esc(m.body)}</p></article>`).join("") || "<p>No queued messages.</p>"}</div>`)}</div>`,
        );
      else if (sub === "combadge")
        L.screen(
          `<div class="grid">${panel("Routed voice / data", `${select("combadge-speaker", "Speaker identity", ["Command officer", "Science officer", "Engineering officer", "Away-team tricorder"], "Command officer")}${select("combadge-recipient", "Destination", ["Bridge command", "Engineering", "Science station", "Medical bay", "Away team", "Ship computer"], S.channel || "Bridge command")}<div class="actions">${btn(S.channel ? "END COMBADGE CHANNEL" : "TAP COMBADGE / OPEN CHANNEL", "combadge-toggle")}${btn("ENABLE / STOP VOICE", "voice")}</div>${row("CHANNEL", S.channel || "CLOSED")}`, "blue")}${panel("Text data channel", `${input("combadge-message", "Message")}<div class="actions">${btn("TRANSMIT TO CHANNEL", "combadge-send")}</div><small>A channel must be explicitly opened. “Ship computer” routes commands; other destinations create local messages only. Voice input must be separately enabled.</small>`)}</div>`,
        );
      else
        L.screen(
          `<div class="grid">${panel("Relay topology", `${row("UPLINK", "WAYFARER → " + relay)}${row("LATENCY", "4.7 SEC / SIM")}${row("SIGNAL", "99.7%")}${L.meter(99.7)}${select("relay-select", "Relay node", ["Kestrel relay 01", "Kestrel relay 02", "Deep Space 9 / training"], "Kestrel relay 01")}<div class="actions">${btn("SWITCH RELAY", "relay-switch")}${btn("CALIBRATE", "relay-calibrate")}</div>`, "blue")}${panel("Relay diagnostic", `<div class="terminal" id="relay-log">LOCAL SIMULATION\nNo external Starfleet network is connected.</div>`)}</div>`,
        );
    },
  );
  L.on("hail-toggle", () => {
    freq = +val("hailing-frequency");
    if (!Number.isFinite(freq) || freq <= 0)
      throw Error("Enter a positive frequency.");
    hail = !hail;
    L.notify(
      hail
        ? "Hailing frequencies open at " + freq + " MHz."
        : "Hailing channel closed.",
      "COMMS",
    );
    L.render();
  });
  L.on("hail-id", () => {
    if (!hail) throw Error("Open hailing frequencies first.");
    L.notify(
      "USS Wayfarer identification transmitted on simulated channel.",
      "COMMS",
    );
  });
  L.on("message-queue", () => {
    const to = val("message-to").trim(),
      body = val("message-body").trim();
    if (!to || !body) throw Error("Recipient and message required.");
    if (S.messages.length >= 200) throw Error("Queue full (200 messages).");
    S.messages.unshift({
      to,
      body,
      status: "QUEUED",
      time: new Date().toISOString(),
    });
    L.save("messages", S.messages);
    L.notify("Transmission queued locally.", "COMMS");
    L.render();
  });
  L.on("message-process", () => {
    S.messages.forEach((m) => {
      if (m.status === "QUEUED") m.status = "SIMULATED DELIVERY";
    });
    L.save("messages", S.messages);
    L.notify("Queue processed. Simulated delivery only.", "COMMS");
    L.render();
  });
  L.on("combadge-toggle", () => {
    S.channel = S.channel ? null : val("combadge-recipient");
    L.notify(
      S.channel
        ? "Combadge channel open to " + S.channel
        : "Combadge channel closed.",
      "COMMS",
    );
    L.render();
  });
  L.on("combadge-send", async () => {
    if (!S.channel) throw Error("Open a combadge channel first.");
    const text = val("combadge-message").trim();
    if (!text) throw Error("Enter a message.");
    if (S.channel === "Ship computer") await L.command(text);
    else {
      S.messages.unshift({
        to: S.channel,
        body: val("combadge-speaker") + ": " + text,
        status: "CHANNEL ROUTED",
        time: new Date().toISOString(),
      });
      L.save("messages", S.messages);
      L.notify("Data routed to " + S.channel, "COMMS");
    }
    L.render();
  });
  L.on("relay-switch", () => {
    relay = val("relay-select");
    L.notify("Relay switched to " + relay, "COMMS");
    L.render();
  });
  L.on("relay-calibrate", () => {
    L.$("#relay-log").textContent =
      `LOCAL RELAY CALIBRATION\nNode ${relay}\nPhase correction +0.02\nSignal integrity 99.7%\nHAND-OFF READY`;
    L.notify("Relay calibration complete.", "COMMS");
  });
})();
