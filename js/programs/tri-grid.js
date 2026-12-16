(() => {
  let board = [],
    moves = 0,
    won = false,
    level = 1;
  function toggle(i) {
    for (const k of [
      i,
      i % 5 ? i - 1 : -1,
      i % 5 < 4 ? i + 1 : -1,
      i - 5,
      i + 5,
    ])
      if (k >= 0 && k < 25) board[k] = !board[k];
  }
  function start() {
    board = Array(25).fill(false);
    for (let n = 0; n < 5 + level * 2; n++)
      toggle(Math.floor(Math.random() * 25));
    if (board.every((v) => !v)) toggle(12);
    moves = 0;
    won = false;
  }
  start();
  L.register(
    "tri-grid",
    "TRI-GRID",
    "TACTICAL REASONING / RECREATION",
    [
      ["play", "Play"],
      ["instructions", "Rules / record"],
    ],
    (sub) => {
      if (sub === "play")
        L.screen(
          `<div class="grid">${L.panel("Tri-grid matrix", `<div class="tri-grid">${board.map((v, i) => `<button class="${v ? "on" : ""}" data-a="tri-cell" data-cell="${i}" aria-label="Grid cell ${i + 1}, ${v ? "on" : "off"}">${v ? "●" : "·"}</button>`).join("")}</div><div class="actions">${L.btn("NEW GRID", "tri-new")}${L.btn("INCREASE DIFFICULTY", "tri-level")}</div>`, "blue")}${L.panel("Matrix objective", `${L.row("STATUS", won ? "SOLVED" : "IN PROGRESS")}${L.row("MOVES", moves)}${L.row("DIFFICULTY", level)}${L.row("BEST", L.read("tri-best", null) || "NO RECORD")}<p>Deactivate every cell. Each press toggles itself and its orthogonal neighbors. Every generated board is solvable, constructed from legal moves on a blank grid.</p><div class="ring">${board.filter(Boolean).length}</div>`)}</div>`,
        );
      else
        L.screen(
          L.panel(
            "Tri-grid protocols",
            `<p>This original LCARS puzzle is a five-by-five Lights Out variant, not three-dimensional chess. The illuminated cells must all be switched off.</p><p>Buttons work with keyboard Tab and Space/Enter. A short confirm sequence celebrates a solved board. Best move count is stored locally.</p><div class="actions">${L.btn("NEW GRID", "tri-new")}</div>`,
            "blue",
          ),
        );
    },
  );
  L.on("tri-cell", (b) => {
    if (won) return;
    toggle(+b.dataset.cell);
    moves++;
    won = board.every((v) => !v);
    if (won) {
      L.audio.confirm();
      const best = L.read("tri-best", null);
      if (!best || moves < best) L.save("tri-best", moves);
      L.notify("Tri-grid matrix solved in " + moves + " moves.", "GAME");
    }
    L.render();
  });
  L.on("tri-new", () => {
    start();
    L.go("tri-grid/play");
  });
  L.on("tri-level", () => {
    level = (level % 5) + 1;
    start();
    L.render();
  });
})();
