(() => {
  let target = null,
    caps = false,
    caretStart = 0,
    caretEnd = 0;
  function rememberCaret() {
    if (target) {
      caretStart = target.selectionStart ?? target.value.length;
      caretEnd = target.selectionEnd ?? caretStart;
    }
  }
  function setCaret(n) {
    caretStart = caretEnd = n;
    try {
      target.setSelectionRange(n, n);
    } catch {}
  }
  for (const event of ["pointerup", "keyup"])
    document.addEventListener(event, (e) => {
      if (e.target === target) rememberCaret();
    });
  document.addEventListener("focusin", (e) => {
    if (
      e.target.matches("input,textarea") &&
      !e.target.closest("#keyboard-panel,dialog")
    ) {
      target = e.target;
      rememberCaret();
      const label = L.$("#keyboard-target");
      if (label) label.textContent = "TARGET / " + (target.id || "TEXT FIELD");
    }
  });
  const rows = [
    [
      "ESC",
      "F1",
      "F2",
      "F3",
      "F4",
      "F5",
      "F6",
      "F7",
      "F8",
      "F9",
      "F10",
      "F11",
      "F12",
    ],
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "BACK"],
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]"],
    ["CAPS", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "ENTER"],
    ["Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "←", "↑", "↓", "→"],
    ["CLOSE", "SPACE", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
  ];
  function keys() {
    return `<div class="keyboard-top"><strong>LCARS COMPUTER ACCESS TERMINAL</strong><span id="keyboard-target">INPUT READY</span><button data-a="keyboard-close">CLOSE ×</button></div>${rows.map((row) => `<div class="keyboard-row">${row.map((k) => `<button class="${k === "SPACE" ? "wide" : ""}" data-a="keyboard-key" data-key="${L.esc(k)}">${L.esc(k)}</button>`).join("")}</div>`).join("")}`;
  }
  function open() {
    target = L.focused;
    if (!target?.isConnected) target = L.$("#command-input");
    rememberCaret();
    const panel = L.$("#keyboard-panel");
    panel.innerHTML = keys();
    panel.hidden = false;
    L.$("#keyboard-target").textContent =
      "TARGET / " + (target.id || "TEXT FIELD");
  }
  L.register(
    "access-terminal",
    "ACCESS TERMINAL",
    "COMPUTER INPUT / TACTILE KEYBOARD",
    [
      ["keyboard", "Keyboard"],
      ["shortcuts", "Keyboard shortcuts"],
    ],
    (sub) => {
      if (sub === "keyboard")
        L.screen(
          L.panel(
            "LCARS keyboard terminal",
            `${L.input("keyboard-demo", "Terminal input / tap to focus", "")}<div class="actions">${L.btn("OPEN TACTILE KEYBOARD", "keyboard")}${L.btn("EXECUTE AS COMMAND", "keyboard-execute")}</div><p>Focus any text input, then open KEYS from the command dock. The keyboard retains the target input while keys are pressed. Includes function keys, numeric keys, cursor movement, Backspace and Enter.</p><small>On-screen keys are an accessibility alternative, not an operating-system keyboard.</small>`,
            "blue",
          ),
        );
      else
        L.screen(
          L.panel(
            "Console key assignments",
            `${L.row("/", "FOCUS COMPUTER COMMAND")}${L.row("ALT + H", "MAIN DISPLAY")}${L.row("ALT + E", "ENGINEERING")}${L.row("ALT + C", "COMPUTER")}${L.row("ALT + N", "NAVIGATION")}${L.row("ALT + D", "DATABASE")}${L.row("ALT + S", "SETTINGS")}${L.row("ESCAPE", "CANCEL SEQUENCE / CLOSE KEYBOARD")}${L.row("ARROW KEYS", "NAVIGATION CURSOR / KEYPAD SCREEN")}${L.row("TAB / ENTER / SPACE", "STANDARD CONTROL NAVIGATION")}`,
            "blue",
          ),
        );
    },
  );
  L.on("keyboard", open);
  L.on("keyboard-close", () => (L.$("#keyboard-panel").hidden = true));
  L.on("keyboard-execute", () => L.command(L.val("keyboard-demo")));
  L.on("keyboard-key", (b) => {
    const k = b.dataset.key;
    if (k === "CLOSE" || k === "ESC") {
      L.$("#keyboard-panel").hidden = true;
      return;
    }
    if (/^F\d+$/.test(k)) {
      const route = [
        "home",
        "engineering",
        "computer",
        "astrometrics",
        "navigation",
        "tactical",
        "medical",
        "database",
        "communications",
        "science",
        "files",
        "settings",
      ][+k.slice(1) - 1];
      L.$("#keyboard-panel").hidden = true;
      L.go(route);
      return;
    }
    if (k === "CAPS") {
      caps = !caps;
      b.textContent = caps ? "CAPS ON" : "CAPS";
      return;
    }
    if (!target?.isConnected) target = L.$("#command-input");
    if (target.readOnly || target.disabled) return;
    if (target.type === "range" || target.type === "checkbox") {
      L.notify("Select a text or numeric editor before opening the keyboard.");
      return;
    }
    if (k === "ENTER") {
      if (target.tagName === "TEXTAREA") {
        insert("\n");
        return;
      }
      const form = target.closest("form");
      if (form) {
        L.$("#keyboard-panel").hidden = true;
        form.requestSubmit();
      } else
        target.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
        );
      return;
    }
    let start = caretStart,
      end = caretEnd;
    if (["←", "→", "↑", "↓"].includes(k)) {
      const n = Math.max(
        0,
        Math.min(
          target.value.length,
          start + (k === "←" ? -1 : k === "→" ? 1 : k === "↑" ? -20 : 20),
        ),
      );
      setCaret(n);
      return;
    }
    if (k === "BACK") {
      if (start === end) start = Math.max(0, start - 1);
      target.value = target.value.slice(0, start) + target.value.slice(end);
      setCaret(start);
      target.dispatchEvent(new Event("input", { bubbles: true }));
      return;
    }
    insert(k === "SPACE" ? " " : caps ? k : k.toLowerCase());
  });
  function insert(text) {
    const start = caretStart,
      end = caretEnd;
    target.value =
      target.value.slice(0, start) + text + target.value.slice(end);
    setCaret(start + text.length);
    target.dispatchEvent(new Event("input", { bubbles: true }));
  }
  // Prevent keyboard buttons from stealing the caret from the selected input.
  document.addEventListener("pointerdown", (e) => {
    if (e.target.closest("#keyboard-panel button")) e.preventDefault();
  });
})();
