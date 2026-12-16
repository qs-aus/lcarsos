(() => {
  const { state: S, panel, btn, input, field, val, esc } = L;
  let selected = Object.keys(S.files)[0] || "",
    current = "";
  L.safePath = (p) => {
    p = p.trim();
    if (!p) throw Error("Enter a file path.");
    if (!p.startsWith("/")) p = "/notes/" + p;
    if (
      !/^\/[a-zA-Z0-9_\-/. ]+$/.test(p) ||
      p.includes("..") ||
      p.endsWith("/") ||
      p.length > 120
    )
      throw Error(
        "Use an absolute text-file path; no parent traversal. Maximum 120 characters.",
      );
    return p;
  };
  L.persistFiles = () => L.save("files", S.files);
  L.register(
    "files",
    "FILES",
    "PERSONAL COMPUTER CORE / LOCAL STORAGE",
    [
      ["browser", "File browser"],
      ["editor", "Text editor"],
    ],
    (sub) => {
      if (sub === "browser")
        L.screen(
          `<div class="grid">${panel(
            "Virtual filesystem",
            `<div class="record-list">${
              Object.entries(S.files)
                .map(
                  ([p, t]) =>
                    `<div class="record"><h4>${esc(p)}</h4><small>${t.length} CHARACTERS / TEXT</small><button data-a="file-open" data-path="${esc(p)}">OPEN FILE</button></div>`,
                )
                .join("") || "No files. Create a text file to begin."
            }</div>`,
            "blue",
          )}${panel("File operations", `${input("file-new-path", "New file path", "/notes/untitled.txt")}<div class="actions">${btn("CREATE FILE", "file-create")}</div>${input("file-selected", "Selected file", selected)}${input("file-rename-path", "Rename to", "/notes/renamed.txt")}<div class="actions">${btn("RENAME", "file-rename")}${btn("DELETE FILE", "file-delete", "danger")}${btn("EXPORT FILE", "file-export")}</div><small>Virtual files are stored locally and never access your computer filesystem. Delete is a staged command.</small>`)}</div>`,
        );
      else {
        current = S.files[selected] ?? "";
        L.screen(
          panel(
            "Text editor",
            `${input("editor-path", "File path", selected || "/notes/untitled.txt")}${field("editor-content", "UTF-8 text", current)}<div class="actions">${btn("SAVE FILE", "file-save")}${btn("FILES", "file-browser")}${btn("DOWNLOAD TEXT", "file-download")}</div><small>Save explicitly before navigating. Browser-local files should be exported for backup.</small>`,
            "blue",
          ),
        );
      }
    },
  );
  L.on("file-open", (b) => {
    selected = b.dataset.path;
    L.go("files/editor");
  });
  L.on("file-create", () => {
    const p = L.safePath(val("file-new-path"));
    if (Object.hasOwn(S.files, p)) throw Error("File already exists.");
    if (Object.keys(S.files).length >= 200)
      throw Error("Virtual filesystem limit: 200 files.");
    S.files[p] = "";
    selected = p;
    L.persistFiles();
    L.go("files/editor");
  });
  L.on("file-save", () => {
    const p = L.safePath(val("editor-path")),
      text = val("editor-content");
    if (text.length > 100000)
      throw Error("Text limited to 100,000 characters.");
    if (!Object.hasOwn(S.files, p) && Object.keys(S.files).length >= 200)
      throw Error("Virtual filesystem limit: 200 files.");
    S.files[p] = text;
    selected = p;
    L.persistFiles();
    L.notify("File saved: " + p, "FILE");
  });
  L.on("file-rename", () => {
    const p = val("file-selected"),
      next = L.safePath(val("file-rename-path"));
    if (!Object.hasOwn(S.files, p)) throw Error("Select an existing file.");
    if (Object.hasOwn(S.files, next))
      throw Error("Destination already exists.");
    S.files[next] = S.files[p];
    delete S.files[p];
    selected = next;
    L.persistFiles();
    L.notify("File renamed.", "FILE");
    L.render();
  });
  L.on("file-delete", () => {
    const p = val("file-selected");
    if (!Object.hasOwn(S.files, p)) throw Error("Select an existing file.");
    L.sequence(
      "DELETE LOCAL FILE",
      [
        { label: "Select deletion target", options: [p] },
        {
          label: `Permanently delete ${p} from this browser? Export a copy first if needed.`,
        },
      ],
      () => {
        delete S.files[p];
        selected = Object.keys(S.files)[0] || "";
        L.persistFiles();
        L.notify("File deleted: " + p, "FILE");
        L.render();
      },
    );
  });
  L.on("file-export", () => {
    const p = val("file-selected");
    if (!Object.hasOwn(S.files, p)) throw Error("Select an existing file.");
    L.download(p.split("/").pop(), S.files[p]);
  });
  L.on("file-download", () =>
    L.download(
      val("editor-path").split("/").pop() || "note.txt",
      val("editor-content"),
    ),
  );
  L.on("file-browser", () => L.go("files/browser"));
})();
