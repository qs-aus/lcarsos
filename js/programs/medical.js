(() => {
  const { state: S, panel, row, btn, select, esc } = L;
  let patient = "Sera Venn";
  L.register(
    "medical",
    "SICKBAY / MEDICAL",
    "MEDICAL OPERATIONS / DECK 07",
    [
      ["main", "Biomedical scan"],
      ["biobed", "Biobed"],
      ["records", "Medical records"],
      ["emh", "EMH matrix"],
    ],
    (sub) => {
      if (L.refScreen.show("medical", sub) && sub === "main") return;
      if (sub === "biobed") {
        const authorized = S.clearance >= 4;
        L.screen(
          `<div class="grid">${panel("Biobed telemetry", `${select("medical-patient", "Patient", ["Sera Venn", "Tomas Rhee"], patient)}${authorized ? `<div class="vitals"><div><strong>${patient === "Sera Venn" ? 68 : 72}</strong><small>PULSE / BPM</small></div><div><strong>${patient === "Sera Venn" ? "112/74" : "118/78"}</strong><small>BP / MMHG</small></div><div><strong>${patient === "Sera Venn" ? 99 : 98}</strong><small>O₂ / %</small></div></div><canvas class="display" id="biobed" style="height:190px" aria-label="Simulated biobed ECG"></canvas>` : "<h3>ACCESS RESTRICTED</h3><p>Individual vital signs require medical clearance level 4.</p>"}<div class="actions">${btn("SELECT PATIENT", "patient-select")}${btn("RETRIEVE VITALS", "patient-vitals")}</div>`, "blue")}${panel("Medical readiness", `${row("CREW ABOARD", "642")}${S.clearance >= 3 ? row("FIT FOR DUTY", "631") + row("OFF DUTY / AWAY", "8") + row("ROUTINE OBSERVATION", "3") : "<p>Medical readiness summary requires clearance level 3.</p>"}${row("BIOBED STATUS", authorized ? "MONITORING" : "LOCKED")}<small>Fictional training records. Animated ECG is illustrative, not measured clinical data.</small>`)}</div>`,
        );
        if (authorized) L.canvas("biobed", "biobed");
      } else if (sub === "records")
        L.screen(
          panel(
            "Protected clinical records",
            `<div class="record-list">${L.search("", "medical")
              .map(
                (r) =>
                  `<article class="record"><h4>${r.clearance <= S.clearance ? esc(r.title) : "RESTRICTED MEDICAL RECORD"}</h4><small>LEVEL ${r.clearance}</small><p>${r.clearance <= S.clearance ? esc(r.body) : "Medical or command clearance required."}</p></article>`,
              )
              .join("")}</div>`,
            "blue",
          ),
        );
      else
        L.screen(
          `<div class="grid">${panel("Emergency medical hologram", `<div class="ring">${S.emh ? "ON" : "OFF"}</div>${row("MATRIX", S.emh ? "ACTIVE" : "STANDBY")}${row("PHOTONIC COHERENCE", "99.8%")}${row("MEDICAL LIBRARY", "LOADED")}<div class="actions">${btn(S.emh ? "DEACTIVATE EMH" : "ACTIVATE EMH", "emh-toggle")}${btn("RUN MATRIX DIAGNOSTIC", "emh-diagnostic")}</div>`, "blue")}${panel("Consultation", `<p id="emh-response">${S.emh ? "Please state the nature of the medical emergency. This is a fictional simulation; no medical advice is provided." : "Activate the EMH to begin a simulated consultation."}</p>${select("emh-protocol", "Protocol", ["Triage readiness", "Biobed calibration", "Medical inventory"], "Triage readiness")}<div class="actions">${btn("RUN PROTOCOL", "emh-protocol")}</div>`)}</div>`,
        );
    },
  );
  L.on("patient-select", () => {
    patient = L.val("medical-patient");
    L.render();
  });
  L.on("patient-vitals", () =>
    L.command(`Computer, what are ${patient}'s vital signs?`),
  );
  L.on("emh-toggle", () => {
    if (!L.guard(3)) return;
    S.emh = !S.emh;
    L.notify(S.emh ? "EMH activated." : "EMH deactivated.", "MED");
    L.render();
  });
  L.on("emh-diagnostic", () => {
    if (!L.guard(3)) return;
    L.notify(
      "EMH matrix diagnostic complete. No fragmentation detected.",
      "MED",
    );
  });
  L.on("emh-protocol", () => {
    if (!L.guard(3)) return;
    if (!S.emh) throw Error("Activate the EMH first.");
    L.$("#emh-response").textContent =
      L.val("emh-protocol") + " complete. All simulated systems ready.";
  });
})();
