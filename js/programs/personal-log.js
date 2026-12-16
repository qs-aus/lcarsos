(() => {
  const { state: S, panel, input, field, btn, val, esc } = L;
  L.register(
    "personal-log",
    "PERSONAL LOG",
    "COMMAND DIARY / LOCAL RECORDS",
    [
      ["record", "Record entry"],
      ["entries", "Log archive"],
    ],
    (sub) => {
      if (sub === "record")
        L.screen(
          `<div class="grid">${panel("New log entry", `${input("log-title", "Entry title", "Personal log / SD " + L.sd())}${field("log-body", "Log entry")}<div class="actions">${btn("RECORD LOG", "log-record")}${btn("DICTATE ENTRY", "log-dictate")}</div><small>Dictation requires an explicit microphone permission. Only the final transcript is added to the editor; save the entry explicitly.</small>`, "blue")}${panel("Stardate", `<div class="readout">${L.sd()}</div>${L.row("ENTRIES", S.personal.length)}${L.row("STORAGE", "THIS BROWSER ONLY")}<div class="actions">${btn("EXPORT LOGS", "log-export")}</div>`)}</div>`,
        );
      else
        L.screen(
          panel(
            "Personal log archive",
            `<div class="actions">${btn("EXPORT LOGS", "log-export")}</div><div class="record-list">${
              S.personal
                .filter((x) => (x.clearance || 1) <= S.clearance)
                .map(
                  (x, i) =>
                    `<article class="record"><h4>${esc(x.title)}</h4><small>SD ${esc(x.sd)} / ${esc(x.date)}</small><p>${esc(x.body)}</p><button data-a="log-delete" data-id="${esc(x.id)}">DELETE ENTRY</button></article>`,
                )
                .join("") || "<p>No accessible personal log entries.</p>"
            }</div>`,
            "blue",
          ),
        );
    },
  );
  L.on("log-record", () => {
    const title = val("log-title").trim(),
      body = val("log-body").trim();
    if (!title || !body) throw Error("Log title and content required.");
    if (body.length > 100000 || S.personal.length >= 500)
      throw Error("Log limit reached. Export important entries.");
    S.personal.unshift({
      id: String(Date.now()),
      title,
      body,
      sd: L.sd(),
      date: new Date().toISOString(),
      clearance: S.clearance,
    });
    L.save("personal", S.personal);
    L.audio.confirm();
    L.notify("Personal log recorded.", "LOG");
    L.go("personal-log/entries");
  });
  L.on("log-dictate", () =>
    L.voice(false, (text) => {
      const out = L.$("#log-body");
      if (out) out.value += (out.value ? " " : "") + text;
      else L.notify("Dictation complete; editor is no longer open.", "LOG");
    }),
  );
  L.on("log-export", () =>
    L.download(
      "lcars-personal-logs.json",
      JSON.stringify(S.personal, null, 2),
      "application/json",
    ),
  );
  L.on("log-delete", (b) => {
    const id = b.dataset.id;
    L.sequence(
      "DELETE LOG ENTRY",
      [
        { label: "Delete this personal log entry?" },
        { label: "Confirm permanent removal from this browser." },
      ],
      () => {
        S.personal = S.personal.filter((x) => x.id !== id);
        L.save("personal", S.personal);
        L.render();
      },
    );
  });
})();
