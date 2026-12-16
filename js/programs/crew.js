(() => {
  L.register(
    "crew",
    "CREW MANIFEST",
    "PERSONNEL / OPERATIONS",
    [
      ["manifest", "Manifest"],
      ["assignments", "Duty assignments"],
    ],
    (sub) => {
      const rs = L.search("", "crew").filter(
        (r) => r.clearance <= L.state.clearance,
      );
      L.screen(
        L.panel(
          sub === "manifest"
            ? "Ship personnel directory"
            : "Department watch assignments",
          `${L.row("SHIP COMPLEMENT", "642")}${L.input("crew-filter", "Filter personnel")}<div class="actions">${L.btn("SEARCH MANIFEST", "crew-filter")}</div><div class="record-list" id="crew-results">${rs.map((r) => `<article class="record"><h4>${L.esc(r.title)}</h4><small>${L.esc(r.date)}</small><p>${L.esc(sub === "manifest" ? r.summary : r.body)}</p></article>`).join("")}</div>`,
          "blue",
        ),
      );
    },
  );
  L.on("crew-filter", () => {
    const rs = L.search(L.val("crew-filter"), "crew").filter(
      (r) => r.clearance <= L.state.clearance,
    );
    L.$("#crew-results").innerHTML =
      rs
        .map(
          (r) =>
            `<article class="record"><h4>${L.esc(r.title)}</h4><p>${L.esc(r.body)}</p></article>`,
        )
        .join("") || "No accessible personnel records.";
  });
})();
