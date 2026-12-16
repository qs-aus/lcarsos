(() => {
  let url = "",
    status = "Enter an HTTPS address. Some websites prohibit embedding.";
  L.register(
    "web-viewer",
    "WEB VIEWER",
    "EXTERNAL NETWORK / SANDBOXED VIEWPORT",
    [
      ["viewer", "Web viewport"],
      ["bookmarks", "Bookmarks"],
    ],
    (sub) => {
      if (sub === "viewer") {
        L.screen(
          L.panel(
            "External viewport",
            `<form id="web-form">${L.input("web-url", "HTTPS address", url || "https://en.wikipedia.org/wiki/Star_Trek")}<div class="actions"><button type="submit">LOAD VIEWPORT</button>${L.btn("OPEN IN NEW TAB", "web-external")}${L.btn("SAVE BOOKMARK", "web-save")}${L.btn("UNLOAD", "web-unload")}</div></form><small id="web-status">${L.esc(status)}</small>${url ? `<iframe title="External web viewport" class="iframe" referrerpolicy="no-referrer" sandbox="allow-scripts allow-forms" src="${L.esc(url)}"></iframe>` : '<div class="terminal">EXTERNAL VIEWPORT STANDBY\nNo external site loaded.</div>'}`,
            "blue",
          ),
        );
        L.$("#web-form").onsubmit = (e) => {
          e.preventDefault();
          url = validate(L.val("web-url"));
          status =
            "External page requested. If blank or refused, the site may block framing; use OPEN IN NEW TAB.";
          L.render();
        };
      } else {
        const bookmarks = L.read("bookmarks", []);
        L.screen(
          L.panel(
            "Personal bookmarks",
            bookmarks
              .map(
                (b, i) =>
                  `<div class="record"><h4>${L.esc(b)}</h4><div class="actions"><button data-a="web-bookmark" data-index="${i}">LOAD BOOKMARK</button><button data-a="web-remove" data-index="${i}">REMOVE</button></div></div>`,
              )
              .join("") || "<p>No bookmarks saved.</p>",
            "blue",
          ),
        );
      }
    },
  );
  function validate(value) {
    const u = new URL(value);
    if (u.protocol !== "https:") throw Error("Only HTTPS pages may be loaded.");
    if (u.username || u.password)
      throw Error("Credentials in URLs are not allowed.");
    return u.href;
  }
  L.on("web-external", () => {
    const u = validate(L.val("web-url"));
    window.open(u, "_blank", "noopener,noreferrer");
  });
  L.on("web-save", () => {
    const u = validate(L.val("web-url")),
      bookmarks = L.read("bookmarks", []);
    if (!bookmarks.includes(u)) bookmarks.push(u);
    L.save("bookmarks", bookmarks);
    L.notify("Bookmark saved.", "WEB");
  });
  L.on("web-unload", () => {
    url = "";
    L.render();
  });
  L.on("web-bookmark", (b) => {
    url = validate(L.read("bookmarks", [])[+b.dataset.index]);
    L.go("web-viewer/viewer");
  });
  L.on("web-remove", (b) => {
    const bs = L.read("bookmarks", []);
    bs.splice(+b.dataset.index, 1);
    L.save("bookmarks", bs);
    L.render();
  });
})();
