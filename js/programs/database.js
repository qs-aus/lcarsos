(() => {
  const { state: S, panel, btn, input, select, val, esc } = L;
  let query = "",
    source = "all",
    live = [],
    kind = "character";
  const sources = [
    "all",
    "core",
    "crew",
    "medical",
    "systems",
    "mission",
    "facilities",
    "external",
    "encyclopedia",
    "scan",
  ];
  function list() {
    const out = L.$("#database-results");
    if (!out) return;
    const rs = L.search(query, source);
    out.innerHTML =
      rs
        .map((r) => {
          const locked = r.clearance > S.clearance;
          return `<article class="record"><h4>${locked ? "RESTRICTED RECORD" : esc(r.title)}</h4><small>${esc(r.id)} / ${esc(r.source.toUpperCase())} / LEVEL ${r.clearance}</small><p>${locked ? "Access requires clearance level " + r.clearance : esc(r.summary)}</p>${locked ? "" : `<button data-a="record-open" data-record="${esc(r.id)}">OPEN RECORD →</button>`}</article>`;
        })
        .join("") || "<p>No matching local records.</p>";
    L.$("#record-count").textContent = rs.length + " INDEXED RECORDS";
  }
  L.register(
    "database",
    "LCARS DATABASE",
    "LIBRARY COMPUTER ACCESS / RETRIEVAL",
    [
      ["index", "Local indexes"],
      ["stapi", "STAPI live"],
      ["notes", "Computer-core notes"],
      ["archive", "Import / export"],
    ],
    (sub) => {
      if (sub === "index")
        L.screen(
          `<div class="grid">${panel("Library retrieval", `${input("database-query", "Keywords / record identifier", query)}${select("database-source", "Index", sources, source)}<div class="actions">${btn("RETRIEVE RECORDS", "database-search")}${btn("CLEAR QUERY", "database-clear")}</div><small id="record-count"></small><div class="record-list" id="database-results"></div>`, "blue", "20 / CORE")}${panel("Record viewer", `<div id="record-view"><div class="emblem" style="margin:40px auto;color:var(--blue)"><svg viewBox="0 0 200 200" aria-label="Original exploration emblem"><circle cx="100" cy="100" r="82" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="6 8"/><path d="M100 28 156 164 100 128 44 164Z" fill="none" stroke="currentColor" stroke-width="5"/></svg></div><h4>THE LCARS COMPUTER NETWORK</h4><small>AUTHORISED ACCESS ONLY / TRAINING CLEARANCE ${S.clearance}</small><p>Select an indexed record to retrieve its contents.</p></div>${L.numberGrid()}`, "", "47 / RECORD")}</div>`,
        );
      else if (sub === "stapi") {
        L.screen(
          `<div class="grid">${panel("Public Star Trek reference", `<p>Live STAPI metadata. A real HTTPS POST request is sent only when you search. Results are not saved automatically.</p>${select("stapi-kind", "Record type", ["character", "episode", "series"], kind)}${input("stapi-query", "Name / title", "Voyager")}<div class="actions">${btn("QUERY STAPI LIVE", "stapi-query")}</div><p id="stapi-status" aria-live="polite">READY / NO QUERY SENT</p>`, "blue")}${panel("Live results", `<div id="stapi-results" class="record-list">${liveHTML()}</div>`, "lilac")}</div>`,
        );
      } else if (sub === "notes")
        L.screen(
          `<div class="grid">${panel("Create local record", `${input("note-title", "Title")}${L.field("note-body", "Content")}<div class="actions">${btn("STORE IN COMPUTER CORE", "note-store")}</div><small>Stored in this browser at your current clearance. Export records for backup.</small>`, "blue")}${panel(
            "Personal computer-core notes",
            `<div class="record-list">${
              S.localRecords
                .filter(
                  (r) => r.source === "core" && r.clearance <= S.clearance,
                )
                .map(
                  (r) =>
                    `<div class="record"><h4>${esc(r.title)}</h4><p>${esc(r.body)}</p></div>`,
                )
                .join("") || "<p>No notes stored.</p>"
            }</div>`,
          )}</div>`,
        );
      else
        L.screen(
          `<div class="grid">${panel("Archive transfer", `${L.row("LOCAL RECORDS", S.localRecords.length + " / 1000")}${L.row("MAXIMUM IMPORT", "2 MB / 1000 RECORDS")}<div class="actions">${btn("EXPORT JSON ARCHIVE", "archive-export")}${btn("IMPORT JSON ARCHIVE", "archive-import")}</div><input type="file" id="archive-file" accept=".json,application/json" hidden><p id="archive-result">Validated local records only; duplicate IDs are ignored. Combined archive cannot exceed 1,000 records.</p>`, "blue")}${panel("Data integrity", `<p>Imports are validated before any state changes: supported source, bounded strings, clearance 1–5, tag lengths, unique identifiers, total size and total count. Imports cannot overwrite built-in records.</p><p>Clearance is a training feature, not encryption or security. Exported JSON contains stored records, including restricted fictional records.</p>`)}</div>`,
        );
      if (sub === "index") list();
      const file = L.$("#archive-file");
      if (file)
        file.onchange = async () => {
          try {
            const f = file.files[0];
            if (!f) return;
            if (f.size > 2000000) throw Error("Import limited to 2 MB.");
            const count = L.importArchive(await f.text());
            L.$("#archive-result").textContent =
              `${count} new records imported.`;
            L.notify(count + " archive records imported.", "DATA");
          } catch (e) {
            L.audio.deny();
            L.$("#archive-result").textContent =
              "Import rejected: " + e.message;
          } finally {
            file.value = "";
          }
        };
    },
  );
  function liveHTML() {
    return (
      live
        .map(
          (r, i) =>
            `<article class="record"><h4>${esc(r.name || r.title || "Untitled record")}</h4><p>${esc([r.gender, r.series?.title, r.usAirDate, r.abbreviation, r.episodesCount ? r.episodesCount + " episodes" : "", r.uid].filter(Boolean).join(" / "))}</p><button data-a="stapi-save" data-index="${i}">SAVE METADATA TO ARCHIVE</button></article>`,
        )
        .join("") || "No live results."
    );
  }
  L.importArchive = (text) => {
    const data = JSON.parse(text),
      rs = Array.isArray(data) ? data : data?.records;
    if (!Array.isArray(rs) || rs.length > 1000)
      throw Error("Expected at most 1,000 records.");
    const seen = new Set(L.records().map((r) => r.id)),
      add = [];
    for (const r of rs) {
      if (
        !r ||
        typeof r.id !== "string" ||
        !r.id ||
        r.id.length > 80 ||
        typeof r.title !== "string" ||
        !r.title.trim() ||
        r.title.length > 100 ||
        !sources.slice(1).includes(r.source) ||
        !Number.isInteger(r.clearance) ||
        r.clearance < 1 ||
        r.clearance > 5 ||
        !["date", "summary", "body"].every(
          (k) => typeof r[k] === "string" && r[k].length < 100000,
        ) ||
        !Array.isArray(r.tags) ||
        r.tags.length > 20 ||
        r.tags.some((t) => typeof t !== "string" || t.length > 50)
      )
        throw Error("Invalid record format.");
      if (!seen.has(r.id)) {
        seen.add(r.id);
        add.push({
          id: r.id,
          title: r.title,
          source: r.source,
          date: r.date,
          summary: r.summary,
          body: r.body,
          clearance: r.clearance,
          tags: r.tags,
        });
      }
    }
    if (add.length + S.localRecords.length > 1000)
      throw Error("Combined archive exceeds 1,000 records.");
    const next = [...add, ...S.localRecords];
    if (!L.save("archive", next))
      throw Error("Storage unavailable. No import applied.");
    S.localRecords = next;
    return add.length;
  };
  L.on("database-search", () => {
    query = val("database-query");
    source = val("database-source");
    list();
  });
  L.on("database-clear", () => {
    query = "";
    source = "all";
    L.render();
  });
  L.on("record-open", (b) => {
    const r = L.records().find((r) => r.id === b.dataset.record);
    if (!r || !L.guard(r.clearance)) return;
    L.$("#record-view").innerHTML =
      `<h3>${esc(r.title)}</h3><small>${esc(r.date)} / LEVEL ${r.clearance}</small><div class="record"><pre>${esc(r.body)}</pre></div>`;
    L.log("Retrieved " + r.id, "DATA");
  });
  L.on("note-store", () => {
    const title = val("note-title").trim(),
      body = val("note-body").trim();
    if (!title || !body) throw Error("Title and content required.");
    if (title.length > 100 || body.length > 100000)
      throw Error("Note too long.");
    L.note(title, body);
    L.notify("Personal note saved in this browser.", "DATA");
    L.render();
  });
  L.on("archive-export", () =>
    L.download(
      "lcars-archive.json",
      JSON.stringify(
        {
          format: "lcars47-local-archive",
          version: 1,
          exportedAt: new Date().toISOString(),
          records: S.localRecords,
        },
        null,
        2,
      ),
      "application/json",
    ),
  );
  L.on("archive-import", () => L.$("#archive-file").click());
  L.on("stapi-query", async (b) => {
    const q = val("stapi-query").trim();
    if (!q) throw Error("Enter a name or title.");
    kind = val("stapi-kind");
    b.disabled = true;
    L.$("#stapi-status").textContent = "QUERYING STAPI…";
    try {
      live = await L.stapi(kind, q);
      if (L.$("#stapi-status")) {
        L.$("#stapi-status").textContent =
          live.length + " LIVE RECORDS RETURNED";
        L.$("#stapi-results").innerHTML = liveHTML();
      }
    } catch (e) {
      if (L.$("#stapi-status"))
        L.$("#stapi-status").textContent = "Service unavailable: " + e.message;
    } finally {
      b.disabled = false;
    }
  });
  L.on("stapi-save", (b) => {
    const r = live[+b.dataset.index];
    if (!r) return;
    const id = "STAPI-" + (r.uid || Date.now());
    if (L.records().some((x) => x.id === id)) throw Error("Already saved.");
    L.addRecord({
      id,
      source: "external",
      title: String(r.name || r.title).slice(0, 100),
      date: new Date().toISOString(),
      summary: "STAPI live " + kind + " metadata",
      body: JSON.stringify(r, null, 2),
      clearance: 1,
      tags: ["stapi", kind],
    });
    L.notify("STAPI metadata saved locally.", "DATA");
  });
})();
